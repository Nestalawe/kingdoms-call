// A barrow's graves never rot, and an Undead realm tops them up each turn (R-336, R-337). Graves never rot
// in a province that holds a barrow, whoever holds it. At the new turn each barrow a realm of the Undead creed holds
// tops its graves up to the row's count (3 in a humanoid province, 1 in a creature or monster one), never taking any
// away: each new grave an Average company of a kind drawn by lot from those its province recruits (garrisons and
// fleets left out), of the province's race, named as a battle's dead are.
// The rule on plain values (doTheGravesOfAProvinceRot, theGravesOfTheBarrowsRefilled) called with staged provinces
// and a fixed die; the rot step's loop asks the first, so the rule is the step's.
// Level 1 (unit): plain functions on staged values. Not higher: a turn adds only the rot's dice, which the rule skips.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { ALIGNMENT_ABILITIES } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import {
  doTheGravesOfAProvinceRot,
  theGravesOfTheBarrowsRefilled,
} from '../../src/engine/world/the-barrow-dead-graves-that-keep-and-fill-in-a-barrow.ts';

const THE_ROW = ALIGNMENT_ABILITIES['the-barrow-dead'];
const aGrave = (type: string) => ({ type, quality: 'Veteran', race: 'Human', unitName: 'Old Company' });
/** A province of Barrowmere's kind: its race, what it recruits, its holder, a barrow or not, its graves. */
const aProvince = (o: {
  id?: number;
  race?: string;
  owner: number | null;
  barrow?: boolean;
  graves?: number;
  armyTypes?: string[];
}) => ({
  id: o.id ?? 4,
  name: 'Barrowmere',
  race: o.race ?? 'Human',
  owner: o.owner,
  armyTypes: o.armyTypes ?? ['Shieldwall Levies', 'Yeoman Longbows', 'Human Garrison'],
  features: o.barrow === false ? [] : [{ name: 'Barrow of the Old Kings', barrow: true }],
  battleGraves: Array.from({ length: o.graves ?? 0 }, () => aGrave('Men-at-Arms')),
});
const REALMS = [{ alignment: 'Undead' }, { alignment: 'Divine' }];
/** A die that falls on 0 first, then near 1, by turns: the first kind, then the second. */
const aDie = () => {
  let i = 0;
  return () => (i++ % 2 === 0 ? 0 : 0.99);
};

describe('the graves of a barrow province never rot (R-337)', () => {
  test("whoever holds it: Grimholt's, Esterhold's, no realm's; a province with no barrow rots", () => {
    expect([
      doTheGravesOfAProvinceRot(aProvince({ owner: 0 })),
      doTheGravesOfAProvinceRot(aProvince({ owner: 1 })),
      doTheGravesOfAProvinceRot(aProvince({ owner: null })),
      doTheGravesOfAProvinceRot(aProvince({ owner: 0, barrow: false })),
    ]).toEqual([false, false, false, true]);
  });
});

/** Every barrow's holder has found it (an unfound barrow fills none: R-532, in
 *  a-barrow-or-ritual-site-gives-its-holder-nothing-until-found-and-holding-shows-neither.test.ts). */
const FOUND = () => true;

describe('an Undead realm tops up the graves of each barrow it holds (R-336)', () => {
  test('a humanoid barrow with 1 grave gains 2, each Average, of a kind it recruits by lot, garrisons left out', () => {
    const p = aProvince({ owner: 0, graves: 1 });
    const told = theGravesOfTheBarrowsRefilled([p], REALMS, aDie(), FOUND);
    expect(p.battleGraves.slice(1)).toMatchObject([
      { type: 'Shieldwall Levies', quality: THE_ROW.theQualityOfItsDead, race: 'Human' },
      { type: 'Yeoman Longbows', quality: THE_ROW.theQualityOfItsDead, race: 'Human' },
    ]);
    expect(p.battleGraves.every((g) => g.unitName.length > 0)).toBe(true);
    expect(told).toEqual([{ provinceId: 4, realm: 0, theGravesAdded: 2 }]);
  });
  test('one with 4 graves gains none, and loses none', () => {
    const p = aProvince({ owner: 0, graves: 4 });
    expect([theGravesOfTheBarrowsRefilled([p], REALMS, aDie(), FOUND), p.battleGraves.length]).toEqual([[], 4]);
  });
  test('a creature barrow tops up to 1, of its beasts', () => {
    const p = aProvince({ owner: 0, race: 'Primal:Wolf', armyTypes: ['Dire Wolves'] });
    theGravesOfTheBarrowsRefilled([p], REALMS, aDie(), FOUND);
    expect(p.battleGraves.map((g) => g.type)).toEqual(
      Array.from({ length: THE_ROW.theNumbers.theGravesOfAWildBarrow.value }, () => 'Dire Wolves'),
    );
  });
  test("the row's counts: a humanoid barrow's 3, a wild one's 1", () => {
    const p = aProvince({ owner: 0 });
    theGravesOfTheBarrowsRefilled([p], REALMS, aDie(), FOUND);
    expect([p.battleGraves.length, THE_ROW.theNumbers.theGravesOfAHumanoidBarrow.value]).toEqual([3, 3]);
  });
  test("a barrow Esterhold holds, or no realm, gains none; nor a province of Grimholt's with no barrow", () => {
    const ps = [aProvince({ owner: 1 }), aProvince({ owner: null }), aProvince({ owner: 0, barrow: false })];
    expect([theGravesOfTheBarrowsRefilled(ps, REALMS, aDie(), FOUND), ps.map((p) => p.battleGraves.length)]).toEqual([
      [],
      [0, 0, 0],
    ]);
  });
});
