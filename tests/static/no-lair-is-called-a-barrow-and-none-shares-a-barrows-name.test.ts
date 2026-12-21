// Batch E, item 10 (R-496): no lair is called a Barrow, so a player never mistakes a lair for one of an Undead realm's
// barrows (R-331 to R-334). Every name a lair or a feature can be given (the category pools, land and sea, the great
// powers' own names, and the terrain's feature pools) is free of "Barrow", in any case; and none equals a name a barrow
// is given by lot. The guardians and items whose names say "Barrow" keep them (R-496); running games keep their lairs'
// names (R-497), so the old save fixtures are not read here.
//
// Level 0 (static): the pools are plain data, imported with the whole engine loaded (tests/lib/the-whole-engine.ts);
// nothing runs. The claim is about names in tables, so no lower level holds it.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// `LAIR_POOLS_CAT_P`, `LAIR_POOLS_MONSTER_P` and `FEATURE_POOLS_P` hold no name with "barrow" in any case, and none of
// their names is one of `THE_BARROWS.theirNames`.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import { LAIR_POOLS_CAT_P, LAIR_POOLS_MONSTER_P } from '../../src/content/kingdoms-call-data.ts';
import { THE_BARROWS } from '../../src/content/the-worlds-making-its-numbers-by-stage-the-sea-the-capitals-the-taxes-the-lairs-the-seas-the-homes-and-the-heroes.ts';
import { FEATURE_POOLS_P } from '../../src/engine/items/tiers-and-hoards.ts';

/** Every name in `value` (a pool, or a table of pools), with where it is. */
function namesIn(value: unknown, where: string, out: [string, string][]): [string, string][] {
  if (typeof value === 'string') out.push([where, value]);
  else if (Array.isArray(value)) value.forEach((v, i) => namesIn(v, `${where}[${String(i)}]`, out));
  else if (value !== null && typeof value === 'object')
    for (const [k, v] of Object.entries(value)) namesIn(v, `${where}.${k}`, out);
  return out;
}

const theLairAndFeatureNames = [
  ...namesIn(LAIR_POOLS_CAT_P, 'LAIR_POOLS_CAT_P', []),
  ...namesIn(LAIR_POOLS_MONSTER_P, 'LAIR_POOLS_MONSTER_P', []),
  ...namesIn(FEATURE_POOLS_P, 'FEATURE_POOLS_P', []),
];

test('no lair or feature name in any pool says "Barrow", in any case', () => {
  expect(theLairAndFeatureNames.length, 'the pools hold names').toBeGreaterThan(200);
  expect(theLairAndFeatureNames.filter(([, name]) => /barrow/i.test(name))).toEqual([]);
});

test("no lair or feature name equals a barrow's name", () => {
  const theBarrowsNames = new Set<string>(THE_BARROWS.theirNames);
  expect(theBarrowsNames.size, 'a barrow is given a name').toBeGreaterThan(0);
  expect(theLairAndFeatureNames.filter(([, name]) => theBarrowsNames.has(name))).toEqual([]);
});
