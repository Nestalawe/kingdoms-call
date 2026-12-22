// The bands come to the League (B-09k item 7, R-390): when the mercenary bands move at the turn's end, a land band that
// does not retire steps one province along the shortest way over land toward the nearest held capital of a Neutral
// realm, and waits there to be hired, by anyone. Two capitals as near go to the realm listed first, two provinces on
// as short a way to the lower id: no die. With no Neutral realm, no way over land, or a band at sea, it takes the
// random step as before. The 25% retire roll stays everywhere, the capital too (R-390).
// Called directly: the rule of the step on a map drawn by the test (rules-on-plain-values/), the registry's runner of
// which realms draw the bands, and the turn's end (7f) through the new turn's cases
// (tests/lib/new-turn-war-academy-to-the-final-reconcile-cases.ts, the mercenary bands).
// Level 1 (unit): plain values and the stage's function called directly. Not lower: the step is a function of a map
// no static check can run. Not higher: a whole turn adds nothing the turn's end doesn't read (its cases play it whole
// too, in tests/scenario/).
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import {
  theStepAMercenaryBandTakesTowardTheLeague,
  type TheMapAsTheBandsWayReadsIt,
} from '../../src/engine/rules-on-plain-values/the-step-a-mercenary-band-takes-toward-the-nearest-capital-of-the-league.ts';
import { doesARealmsAlignmentDrawTheBandsToItsCapital } from '../../src/engine/rules/the-registry-of-alignment-abilities.ts';

/** The province the band steps to (null: none to reach). */
const step = (map: TheMapAsTheBandsWayReadsIt, where: number, theCapitals: number[]) =>
  theStepAMercenaryBandTakesTowardTheLeague(map, where, theCapitals)?.theProvince ?? null;

/** One row of `terrains.length` provinces, id = column (the map wraps east to west). */
const aRow = (...terrains: string[]): TheMapAsTheBandsWayReadsIt => ({
  cols: terrains.length,
  rows: 1,
  provinces: terrains.map((terrain, col) => ({ id: col, row: 0, col, terrain })),
});

describe('the step', () => {
  const land7 = aRow('plain', 'plain', 'plain', 'plain', 'plain', 'plain', 'plain');
  test('a band three provinces from the capital steps one nearer, the short way round', () => {
    // from 3 to 0: west is 3 steps (2, 1, 0), east is 4 (4, 5, 6, 0)
    expect(step(land7, 3, [0])).toBe(2);
    expect(step(land7, 5, [0])).toBe(6);
  });
  test('a band in the capital stays there', () => {
    expect(step(land7, 0, [0])).toBe(0);
  });
  test('two capitals as near: the realm listed first draws it', () => {
    // 3 is two from 1 and two from 5
    expect(step(land7, 3, [5, 1])).toBe(4);
    expect(step(land7, 3, [1, 5])).toBe(2);
  });
  test('the nearer capital draws it, whatever the order, and is named', () => {
    expect(step(land7, 3, [0, 4])).toBe(4);
    expect(theStepAMercenaryBandTakesTowardTheLeague(land7, 3, [4, 0])).toEqual({ theProvince: 4, theCapital: 4 });
  });
  test('two provinces on as short a way: the lower id', () => {
    // a ring of 6 land provinces: from 3 to 0 is 3 steps either way, by 2 or by 4
    expect(step(aRow('plain', 'plain', 'plain', 'plain', 'plain', 'plain'), 3, [0])).toBe(2);
  });
  test('the way is over land only: around the sea, or none', () => {
    // 1 is sea: from 2 to 0 the way runs east round the ring (3, 4, 0)
    expect(step(aRow('plain', 'sea', 'plain', 'plain', 'plain'), 2, [0])).toBe(3);
    // 1 and 3 are sea: 2 can reach no capital over land
    expect(step(aRow('plain', 'sea', 'plain', 'sea', 'plain'), 2, [0])).toBeNull();
  });
  test('no capital draws it: none to step to', () => {
    expect(step(land7, 3, [])).toBeNull();
  });
});

describe('the realms that draw the bands, by the registry', () => {
  test('a Neutral realm’s capital draws them; no other creed’s, nor a realm of none', () => {
    expect(
      ['Neutral', 'Divine', 'Good', 'Druidic', 'Pagan', 'Evil', 'Undead', ''].map((a) =>
        doesARealmsAlignmentDrawTheBandsToItsCapital(a),
      ),
    ).toEqual([true, false, false, false, false, false, false, false]);
  });
});
