// The tax items' texts say the gold the turn gives (R-152, which names four of them; this checks every tax item):
// each item that adds to the realm's tax in Early Winter says "+Ng collected each tax season" in its desc and
// "+N gold" in its lore, N read from the tax code's own runner of "a hero's items add to the realm's tax"
// (A_HEROS_ITEMS_ADD_TO_THE_REALMS_TAX, which reads the copy's own bonus), and none says "Tax income +N%". Before
// P1-23z four of them (the Ring of the Assessor, the Coif of the Ledger-Keeper, the Tally-Sticks of the Reeve and the
// Plain Wedding-Band) said "Tax income +3%" and gave 3 gold. A copy already in a running game takes its row's words at
// the turn's start (the path R-153 built, its list of effects now naming the tax items'); a September Plain
// Wedding-Band, made then from the Siege Master's Ring, keeps its own (the true-copy rule, #902).
//
// Level 1 (unit): the tax runner and the rows on plain values, then migrateItemTiers, the save's upgrade pass that
// re-stamps the items by name at the head of every turn (src/engine/saves/upgrade-a-saved-game-and-check-it.ts), on a
// staged state holding old copies (each as it was dealt: its effect, desc, lore and tier) in a hero's items and a
// lair's hoard. Not lower: the runner, the rows and the pass are the rule, the texts and the re-stamp. No dice.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { ALL_MAGIC_ITEMS_P } from '../../src/content/kingdoms-call-data.ts';
import { migrateItemTiers } from '../../src/engine/items/equipment.ts';
import { A_HEROS_ITEMS_ADD_TO_THE_REALMS_TAX } from '../../src/engine/rules/magic-items/a-heros-items-in-the-realms-tax-and-in-his-orders.ts';
import { theEffectsAnItemCarries } from '../../src/engine/rules-on-plain-values/the-effects-a-held-item-carries.ts';

/** The items in play that add flat gold to the realm's tax. */
const THE_TAX_ITEMS = ALL_MAGIC_ITEMS_P.filter((item) => theEffectsAnItemCarries(item).includes('tax-bonus'));

/** The gold the turn's tax gives for one copy, read from the tax code's runner. */
function theGoldItGives(item: (typeof THE_TAX_ITEMS)[number]) {
  return A_HEROS_ITEMS_ADD_TO_THE_REALMS_TAX['tax-bonus'](item).gold;
}

const THE_FOUR = [
  'Ring of the Assessor',
  'Coif of the Ledger-Keeper',
  'Tally-Sticks of the Reeve',
  'Plain Wedding-Band',
];

describe('the tax items in play', () => {
  test('the four that said +3% are among them, each giving 3 gold', () => {
    for (const name of THE_FOUR)
      expect(
        THE_TAX_ITEMS.filter((it) => it.name === name).map(theGoldItGives),
        `${name} adds 3 gold to the realm's tax`,
      ).toEqual([3]);
  });
});

describe("each tax item's texts say the gold it gives each tax season", () => {
  test.for(THE_TAX_ITEMS.map((item) => item.name))('%s', (name) => {
    const item = THE_TAX_ITEMS.find((it) => it.name === name);
    if (!item) throw new Error(`${name} is not in play`);
    const gold = String(theGoldItGives(item));
    expect(item.desc, `${name}'s desc`).toContain(`+${gold}g collected each tax season`);
    expect(item.lore, `${name}'s lore`).toContain(`+${gold} gold`);
    for (const text of [item.desc, item.lore])
      expect(text, `${name} promises no share of the tax`).not.toMatch(/tax income \+\d+%/i);
  });
});

/** Each of the four as a copy dealt before P1-23z carried it (its effect, desc and lore; its slot and tier in play). */
const OLD_DESC = 'Tax income +3% (capped with all bonus tax at 5% of base).';
const THE_OLD_COPIES = [
  {
    name: 'Ring of the Assessor',
    desc: OLD_DESC,
    lore: "Nothing in the realm is worth quite what its owner says, and the ring knows it. Tax income +3%, under the realm's ceiling on bonus gold.",
    effect: { stat: 'taxBonus', bonus: 3 },
    slot: 'ring',
    tier: 1,
  },
  {
    name: 'Coif of the Ledger-Keeper',
    desc: OLD_DESC,
    lore: "Worn by the reeve who counted every sheaf twice. Tax income +3%, under the realm's ceiling on bonus gold.",
    effect: { stat: 'taxBonus', bonus: 3 },
    slot: 'helm',
    tier: 2,
  },
  {
    name: 'Tally-Sticks of the Reeve',
    desc: OLD_DESC,
    lore: "Notched hazel; nobody has ever successfully argued with them. Tax income +3%, under the realm's ceiling on bonus gold.",
    effect: { stat: 'taxBonus', bonus: 3 },
    tier: 1,
  },
  // made from the Ring of the Assessor from 25 September 2026
  {
    name: 'Plain Wedding-Band',
    desc: OLD_DESC,
    lore: "Nothing in the realm is worth quite what its owner says, and the ring knows it. Tax income +3%, under the realm's ceiling on bonus gold.",
    effect: { stat: 'taxBonus', bonus: 3 },
    slot: 'ring',
    tier: 1,
    _variantOf: 'Ring of the Assessor',
  },
];

/** A Plain Wedding-Band as build 5006bd41 (15 September 2026) dealt it: made from the Siege Master's Ring, not a true
 *  copy of the Wedding-Band's row today. */
const A_SEPTEMBER_WEDDING_BAND = {
  name: 'Plain Wedding-Band',
  slot: 'ring',
  desc: 'Province defence bonuses reduced by half when you attack',
  lore: "The signet of the engineer who cracked the Ninefold Gate. When you attack, the defenders' province and fortification bonuses are halved.",
  effect: { stat: 'siegeBonus', bonus: 1 },
  tier: 1,
  _variantOf: "Siege Master's Ring",
};

/** An item's row in play. */
function theRow(name: string) {
  const row = ALL_MAGIC_ITEMS_P.find((it) => it.name === name);
  if (!row) throw new Error(`${name} is not in play`);
  return row;
}

/** A state holding one copy, in a hero's items or a lair's hoard. */
function aStateHolding(copy: { name: string }, where: "a hero's items" | "a lair's hoard") {
  return where === "a hero's items"
    ? { characters: [{ items: [copy] }] }
    : { world: { provinces: [{ features: [{ hoardItems: [copy] }] }] } };
}

describe('an old copy of each of the four', () => {
  test.for(THE_OLD_COPIES.map((old) => old.name))(
    '%s: its row in play differs from the old copy (the case has something to re-stamp)',
    (name) => {
      const old = THE_OLD_COPIES.find((copy) => copy.name === name);
      expect([theRow(name).desc, theRow(name).lore], name).not.toEqual([old?.desc, old?.lore]);
      expect([theRow(name).effect, theRow(name).tier], name).toEqual([old?.effect, old?.tier]);
    },
  );
  for (const where of ["a hero's items", "a lair's hoard"] as const) {
    test.for(THE_OLD_COPIES.map((old) => old.name))(
      `%s, in ${where}: the turn's start gives it the row's effect, desc, lore and tier`,
      (name) => {
        const copy = structuredClone(THE_OLD_COPIES.find((old) => old.name === name));
        if (!copy) throw new Error(`no old copy of ${name}`);
        migrateItemTiers(aStateHolding(copy, where));
        expect({ effect: copy.effect, desc: copy.desc, lore: copy.lore, tier: copy.tier }, name).toEqual({
          effect: theRow(name).effect,
          desc: theRow(name).desc,
          lore: theRow(name).lore,
          tier: theRow(name).tier,
        });
      },
    );
    test(`a September Plain Wedding-Band, in ${where}: keeps the siege ring's effect and words`, () => {
      const copy = structuredClone(A_SEPTEMBER_WEDDING_BAND);
      migrateItemTiers(aStateHolding(copy, where));
      expect({ effect: copy.effect, desc: copy.desc, lore: copy.lore, tier: copy.tier }).toEqual({
        effect: A_SEPTEMBER_WEDDING_BAND.effect,
        desc: A_SEPTEMBER_WEDDING_BAND.desc,
        lore: A_SEPTEMBER_WEDDING_BAND.lore,
        tier: theRow('Plain Wedding-Band').tier,
      });
    });
  }
});
