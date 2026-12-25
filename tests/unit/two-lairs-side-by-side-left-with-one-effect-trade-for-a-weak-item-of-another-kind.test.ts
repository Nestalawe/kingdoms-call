// R-511: when the stocking leaves two lairs side by side (in one province, or in two that touch) with one effect, and
// no item of the same kind is there to trade (the repair R-052 was built with), one of them trades its item for a Weak
// item of another kind held by a lair further off, so the two differ while any Weak item is left. A lair of its own
// region is asked first, so that each realm's neighbourhood keeps its count of each kind. Where no other Weak item is
// left the repeat stays, as R-052 allows.
//
// Level 1 (unit): the stocking (ensureAllLairHoards) called on a staged map one row high, whose treasury is cut down to
// the three or four items the case names (every other name is marked as handed out), so the case holds whatever the
// content's tables hold. Not lower: the repair is the last pass of the one function, on the lairs it has just stocked.
// The simulation test (tests/simulation/no-two-lairs-near-each-other-hold-an-item-with-the-same-effect-on-any-map-size.test.ts)
// checks the same on whole worlds, where only some seeds run the Weak items low.
//
// The dice: the stocking shuffles the lairs with them, and each case fixes them (kcRng.use). The first case runs on
// each of four fixed dice, and what it checks must hold on all of them, whichever lair is stocked first: on three of
// the four the stocking itself leaves the repeat (one of the pair, then Thornwood, then the other), on the fourth it
// doesn't. Which kind the stocking gives first is steered as a running game steers it, by the kinds already handed out.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { kcRng } from '../../src/engine/rng.ts';
import { ensureAllLairHoards } from '../../src/engine/items/lair-items.ts';
import { itemEffectKey, itemHoardCategory } from '../../src/engine/items/tiers-and-hoards.ts';
import { ALL_MAGIC_ITEMS_P } from '../../src/content/kingdoms-call-data.ts';
import { isLegendaryItem } from '../../src/engine/rules-on-plain-values/items-slots-races-and-who-may-use-them.ts';

type Obj = Record<string, unknown>;
type AnItem = (typeof ALL_MAGIC_ITEMS_P)[number];

function withDice<T>(value: number, fn: () => T): T {
  const was = kcRng.use(() => value);
  try {
    return fn();
  } finally {
    kcRng.use(was);
  }
}
const everyNameBut = (kept: readonly (AnItem | undefined)[]) => {
  const names = new Set(kept.map((it) => it?.name));
  return ALL_MAGIC_ITEMS_P.map((it) => it.name).filter((n) => !names.has(n));
};
/** A thousand more finds of `kind`, handed out before the stocking, none of them `kept`: the stocking gives that kind
 *  last. */
const aThousandHandedOutOf = (kind: string, kept: readonly (AnItem | undefined)[]) => {
  const one = ALL_MAGIC_ITEMS_P.find((it) => itemHoardCategory(it) === kind && !kept.includes(it));
  return Array.from({ length: 1000 }, () => String(one?.name));
};
const aLair = (name: string, power = 'Weak'): Obj => ({
  name,
  monster: { power },
  cleared: false,
  discovered: false,
  treasure: 0,
});
/** A map one row high and `cols` wide (it wraps round), a lair in each column `lairs` names. */
const aRow = (cols: number, lairs: ReadonlyMap<number, Obj>) =>
  Array.from({ length: cols }, (_, i) => ({ id: i, row: 0, col: i, tax: 1, features: [lairs.get(i)].filter(Boolean) }));
const theItem = (lair: Obj | undefined) => {
  const items = lair?.['hoardItems'];
  if (!Array.isArray(items) || items.length !== 1) throw new Error('the lair does not hold exactly one item');
  return items[0] as AnItem;
};
const effectOf = (lair: Obj | undefined) => itemEffectKey(theItem(lair));
const nameOf = (lair: Obj | undefined) => theItem(lair).name;

const weak = ALL_MAGIC_ITEMS_P.filter((it) => it.tier === 1 && !isLegendaryItem(it));
/** A Weak design held under two names, and the kind they are. */
const [first, second] = (() => {
  const byDesign = new Map<string, AnItem[]>();
  weak.forEach((it) => {
    const k = `${itemHoardCategory(it)}|${itemEffectKey(it)}`;
    byDesign.set(k, [...(byDesign.get(k) ?? []), it]);
  });
  return [...byDesign.values()].find((l) => l.length >= 2) ?? [];
})();
const theirKind = itemHoardCategory(first);
/** Weak items of other kinds, each of an effect of its own. */
const ofAnotherKind = weak.filter(
  (it) => itemHoardCategory(it) !== theirKind && itemEffectKey(it) !== itemEffectKey(first),
);
const other = ofAnotherKind[0];
const aThird = ofAnotherKind.find((it) => itemEffectKey(it) !== itemEffectKey(other));
/** A Moderate item that is no Weak lair's to hold while anything else is left, of an effect of its own. */
const aModerateItem = ALL_MAGIC_ITEMS_P.find(
  (it) => it.tier === 2 && !isLegendaryItem(it) && itemEffectKey(it) !== itemEffectKey(first),
);

test('the content holds what the cases stage', () => {
  expect([first, second, other, aThird, aModerateItem].every(Boolean)).toBe(true);
  expect(itemEffectKey(second)).toBe(itemEffectKey(first));
});

describe('Ashfell Barrow and Wendmeadow Den side by side, Thornwood Lair five provinces off; the treasury: one effect under two names, and a Weak item of another kind', () => {
  test.each([0, 0.3, 0.6, 0.99])(
    'on the dice %s: Ashfell and Wendmeadow hold different effects, and every item is held',
    (dice) => {
      const [ash, wend, thorn] = [aLair('Ashfell Barrow'), aLair('Wendmeadow Den'), aLair('Thornwood Lair')];
      const G: Obj = {
        players: [],
        world: {
          provinces: aRow(
            12,
            new Map([
              [0, ash],
              [1, wend],
              [6, thorn],
            ]),
          ),
          cols: 12,
          rows: 1,
        },
        // the other kind has been handed out most, so the first lair stocked takes the effect held under two names
        _awardedItems: [
          ...everyNameBut([first, second, other]),
          ...aThousandHandedOutOf(itemHoardCategory(other), [other]),
        ],
      };
      withDice(dice, () => {
        ensureAllLairHoards(G);
      });
      expect([ash, wend, thorn].map(nameOf).sort()).toEqual([first?.name, second?.name, other?.name].sort());
      expect(effectOf(ash)).not.toBe(effectOf(wend));
    },
  );
});

test("a lair of its own region is asked first: the trade is with Thornwood, of Esterhold's country too, not with Varn's Greywater, further off", () => {
  // A map 30 wide that wraps round: Ashfell (column 0) and Wendmeadow (29) side by side, Thornwood (5) and Greywater
  // (14). Esterhold's home in column 2 is nearest Ashfell, Wendmeadow and Thornwood; Varn's in column 16, Greywater.
  // Greywater is further from the pair (14 and 15 provinces) than Thornwood (5 and 6).
  const [ash, thorn, grey, wend] = [
    aLair('Ashfell Barrow'),
    aLair('Thornwood Lair'),
    aLair('Greywater Hollow'),
    aLair('Wendmeadow Den'),
  ];
  const kept = [first, second, other, aThird];
  const G: Obj = {
    players: [
      { name: 'Esterhold', homeProvinceId: 2 },
      { name: 'Varn', homeProvinceId: 16 },
    ],
    world: {
      provinces: aRow(
        30,
        new Map([
          [0, ash],
          [5, thorn],
          [14, grey],
          [29, wend],
        ]),
      ),
      cols: 30,
      rows: 1,
    },
    // the pair's kind has been handed out most, so Thornwood and Greywater, stocked first, take the two other kinds,
    // and the pair is left the one effect under its two names
    _awardedItems: [...everyNameBut(kept), ...aThousandHandedOutOf(theirKind, kept)],
  };
  withDice(0, () => {
    ensureAllLairHoards(G);
  });
  expect([ash, thorn, grey, wend].map(nameOf).sort()).toEqual(kept.map((it) => it?.name).sort());
  expect(effectOf(ash)).not.toBe(effectOf(wend));
  // Greywater keeps the item of another kind the stocking gave it: the trade was Thornwood's
  expect(itemHoardCategory(theItem(grey))).not.toBe(theirKind);
  expect(itemHoardCategory(theItem(thorn))).toBe(theirKind);
});

test('no Weak item of another kind is left (Thornwood, a Moderate lair, holds a Moderate item): the repeat stays', () => {
  const [ash, wend, thorn] = [aLair('Ashfell Barrow'), aLair('Wendmeadow Den'), aLair('Thornwood Lair', 'Moderate')];
  const G: Obj = {
    players: [],
    world: {
      provinces: aRow(
        12,
        new Map([
          [0, ash],
          [1, wend],
          [6, thorn],
        ]),
      ),
      cols: 12,
      rows: 1,
    },
    _awardedItems: everyNameBut([first, second, aModerateItem]),
  };
  withDice(0, () => {
    ensureAllLairHoards(G);
  });
  expect(nameOf(thorn)).toBe(aModerateItem?.name);
  expect(effectOf(ash)).toBe(effectOf(wend));
});
