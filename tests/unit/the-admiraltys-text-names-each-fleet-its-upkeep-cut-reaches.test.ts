// The Admiralty discovery's text names each fleet its upkeep cut reaches (R-147): the Galleon Fleets, and the old
// Corsair Fleets raised before the Corsair Fleet was retired (R-109), which keep the cut. Before P1-23bn its text named
// only the Galleons, though the turn cut the old Corsairs' wage too. The fleets are found as the turn finds them: a
// company of each unit type the content prices, its wage handed to Early Winter's own cut (discUpkeepWage, which reads
// the discoveries' registry and Admiralty's row), so a type added to or dropped from the row's list is read here too.
//
// Level 1 (unit): the turn's cut on plain values, a staged Human realm holding Admiralty alone, every company's wage
// 3 gold and the ceiling wide, then the row's text. Not lower: a static test can't run the cut, and the cut is the rule
// the text must follow. No dice.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { KC_EACH_UNIT_TYPES_PRICE_AND_WAGE, SAGE_DISCOVERIES_P } from '../../src/content/kingdoms-call-data.ts';
import { THE_CORSAIR_FLEET_RETIRED_FROM_THE_POOLS } from '../../src/content/the-corsair-fleet-retired-from-the-pools-and-the-unit-in-its-place.ts';
import { discUpkeepWage } from '../../src/engine/discoveries.ts';

const ADMIRALTY = SAGE_DISCOVERIES_P.find((d) => d.name === 'Admiralty');
const aHumanRealmWithAdmiraltyAlone = { race: 'Human', discoveries: [{ id: ADMIRALTY?.id ?? '' }] };

/** The wage a company of the type draws in Early Winter, from 3 gold, under a ceiling no cut reaches. */
const theWageOfACompanyOf = (type: string) =>
  discUpkeepWage(aHumanRealmWithAdmiraltyAlone, { type, quality: 'Average' }, 3, new Map(), 99);

/** The unit types whose wage the turn cuts under Admiralty. */
const THE_TYPES_THE_CUT_REACHES = Object.keys(KC_EACH_UNIT_TYPES_PRICE_AND_WAGE).filter(
  (type) => theWageOfACompanyOf(type) < 3,
);

/** How the text names a company of the type: "Galleon Fleets", and a retired unit as "old Corsair Fleets". */
const asTheTextNamesIt = (type: string) =>
  type === THE_CORSAIR_FLEET_RETIRED_FROM_THE_POOLS.retired ? `old ${type}s` : `${type}s`;

describe("Admiralty's text names each fleet its upkeep cut reaches", () => {
  test('the turn cuts 1 gold from a Galleon Fleet and from an old Corsair Fleet, and from no other company', () => {
    expect(ADMIRALTY, 'the Admiralty discovery').toBeDefined();
    expect([...THE_TYPES_THE_CUT_REACHES].sort()).toEqual(['Corsair Fleet', 'Galleon Fleet']);
    expect(THE_TYPES_THE_CUT_REACHES.map(theWageOfACompanyOf)).toEqual([2, 2]);
  });

  test.each(THE_TYPES_THE_CUT_REACHES)('the text names the %s', (type) => {
    expect(ADMIRALTY?.desc).toContain(asTheTextNamesIt(type));
  });

  test('the text says 1g less a unit, never below 1g, and at most 5% of the base tax income a turn', () => {
    expect(ADMIRALTY?.desc).toMatch(/cost 1g less upkeep each turn \(never below 1g a unit\)/);
    expect(ADMIRALTY?.desc).toMatch(/at most 5% of your realm's base tax income a turn in all/);
  });
});
