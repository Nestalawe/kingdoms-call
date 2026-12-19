// A minted item is named for its shape (R-458): the load-time pass fills a short band of the treasury with copies of an
// item under new names, and boots and gloves sit in the armour's kind, so their copies were named from the body
// armour's words ("Riveted Hauberk") while keeping the boots' story ("these boots eat the miles"). A copy of boots is
// named as boots ("Riveted Striders"), a copy of gloves or gauntlets as gloves ("Blackened Gauntlets"); the copies'
// powers and words are their seeds', as before. Only the copies of worlds made from now on change: a running game's copy
// keeps its older name, which is read as the row it was minted from (its power, tier and words, R-457).
//
// Level 1 (unit): the treasury after the load-time pass (src/engine/items/equipment.ts), read directly, and the lookups that find an item by its name. Not lower: the
// pass makes the names when the engine loads. No dice.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import { ALL_MAGIC_ITEMS_P, _VARIANT_BANK } from '../../src/content/kingdoms-call-data.ts';
import { migrateItemTiers } from '../../src/engine/items/equipment.ts';
import { awardedEffectSet, itemEffectKey, theNameAnItemIsFoundUnder } from '../../src/engine/items/tiers-and-hoards.ts';
import { _ITEM_ALT_BASE } from '../../src/engine/rules-on-plain-values/items-slots-races-and-who-may-use-them.ts';

/** The treasury's items as their names and words are read here. */
const theTreasury: readonly { name: string; lore?: string; desc?: string; _variantOf?: string }[] = ALL_MAGIC_ITEMS_P;
const minted = theTreasury.filter((it) => it._variantOf);
const endsWithOneOf = (name: string, nouns: readonly string[]) =>
  nouns.some((n) => name.endsWith(' ' + n) || name.startsWith(n + ' '));

test('the treasury holds minted copies of boots and of gloves (the case has something to check)', () => {
  expect(minted.some((it) => /\bboots\b/i.test(it.lore ?? ''))).toBe(true);
  expect(minted.some((it) => /\bgloves\b/i.test(it.lore ?? ''))).toBe(true);
});

test("a minted copy whose seed's story is of boots is named as boots, and of gloves or gauntlets as gloves", () => {
  const misnamed = minted
    .filter((it) => {
      const lore = it.lore ?? '';
      if (/\bboots\b/i.test(lore)) return !endsWithOneOf(it.name, _VARIANT_BANK.armour.boots);
      if (/\b(gloves|gauntlets)\b/i.test(lore)) return !endsWithOneOf(it.name, _VARIANT_BANK.armour.gloves);
      return false;
    })
    .map((it) => `${it.name} (from ${it._variantOf ?? ''})`);
  expect(misnamed).toEqual([]);
});

test('no minted name is the name of a catalogue item or an older name of one', () => {
  const altNames = new Set(Object.keys(_ITEM_ALT_BASE));
  const rows = theTreasury.filter((it) => !it._variantOf).map((it) => it.name);
  expect(minted.filter((it) => altNames.has(it.name) || rows.includes(it.name)).map((it) => it.name)).toEqual([]);
});

test("a running game's copy of boots minted under a body armour's name keeps its name, power, tier and words", () => {
  // as a lair dealt it before R-458: the Boots of the Wind's copy, named from the body armour's words
  const oldCopy = {
    name: 'Riveted Hauberk',
    desc: 'March +2',
    lore: 'Light as a feather and always dry, these boots eat the miles beneath them. March skill counts as 2 levels higher, so you move further each turn.',
    effect: { stat: 'march', bonus: 2 },
    slot: 'armour',
    tier: 1,
    _variantOf: 'Boots of the Wind',
  };
  expect(theTreasury.some((it) => it.name === oldCopy.name)).toBe(false);
  const copy = structuredClone(oldCopy);
  migrateItemTiers({ characters: [{ items: [copy] }] });
  expect(copy).toEqual(oldCopy);
});

// The four body armour's names the copies of boots and gloves were minted under before R-458, each with the row it was
// minted from (the treasury of 18 December 2026: the same in every world, as the pass runs when the engine loads).
const THE_OLDER_NAMES: readonly (readonly [string, string])[] = [
  ['Riveted Hauberk', 'Boots of the Wind'],
  ['Riveted Cuirass', 'Gloves of the Nightcrawler'],
  ['Riveted Brigandine', 'Striders of the Gale'],
  ['Riveted Harness', 'Seven-League Boots'],
];
const theRow = (name: string) => {
  const row = ALL_MAGIC_ITEMS_P.find((it) => it.name === name);
  if (!row) throw new Error(`no row named ${name}`);
  return row;
};

test("an older name of a minted copy is read as the row it was minted from: a running game's power is not dealt twice", () => {
  for (const [older, seed] of THE_OLDER_NAMES) {
    const row = theRow(seed);
    // the stocking's effect check: the copy a lair dealt under its older name has spent its power
    expect(awardedEffectSet({ _awardedItems: [older] }).has(itemEffectKey(row)), older).toBe(true);
    expect(theNameAnItemIsFoundUnder(older), older).toBe(seed);
  }
  expect(theNameAnItemIsFoundUnder('Riveted Striders')).toBe('Riveted Striders');
});

test("a running game's copy under an older name is re-stamped from its row, as every true copy is (R-457)", () => {
  for (const [older, seed] of THE_OLDER_NAMES) {
    const row = theRow(seed);
    const copy = {
      name: older,
      desc: 'older words',
      lore: 'an older story',
      effect: structuredClone(row.effect),
      slot: 'armour',
      tier: 2,
      _variantOf: seed,
    };
    migrateItemTiers({ characters: [{ items: [copy] }] });
    expect(copy, older).toEqual({ ...copy, name: older, tier: row.tier, desc: row.desc, lore: row.lore });
    expect(copy.effect, older).toEqual(row.effect);
  }
});
