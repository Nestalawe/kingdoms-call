// A new world's wild beasts are dealt the least dealt first (R-252): the dealer every stage of the world's making calls
// when it gives a province a wild beast (src/engine/world/the-worlds-making/the-wild-beasts-dealt-the-least-dealt-first.ts),
// called directly on plain values. Of the beasts a province's terrain allows, it takes the one the fewest provinces hold
// so far, whatever the other beasts' counts; a tie is broken by the die (drawn only for a tie, and each tied beast is
// reachable by it); the beast dealt is counted onto the map, and one taken off the map is counted off, so it is dealt
// next. Dealt into one terrain's beasts, every beast appears before any appears twice and the counts never differ by
// more than one, whatever the dice: the ruling's own example, five wild mountain provinces, is a case below.
// Level 1 (unit): one function of plain values and a die the test hands it. The whole worlds' deal is
// tests/unit/a-new-worlds-wild-beasts-are-dealt-from-one-count-the-least-dealt-first.test.ts.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import { THE_WILD_CREATURES_BY_TERRAIN } from '../../src/content/the-worlds-making-its-name-pools-sea-features-wild-beasts-fleets-skill-pools-and-the-bots-realms.ts';
import {
  noWildBeastOnTheMapYet,
  theBeastDealtLeastSoFar,
  theBeastTakenOffTheMap,
} from '../../src/engine/world/the-worlds-making/the-wild-beasts-dealt-the-least-dealt-first.ts';

/** A die that must not be drawn: the deal had no tie. */
const noDie = () => {
  throw new Error('a die was drawn with no tie to break');
};
/** A die that always shows `face` (from 0 to just under 1). */
const aDieShowing = (face: number) => () => face;

test('the beast the fewest provinces hold is dealt, whatever order the terrain lists them in, and no die is drawn', () => {
  const onTheMap = new Map([
    ['Stone Giants', 2],
    ['Crimson Rocs', 0],
    ['Thunderbirds', 1],
  ]);
  expect(theBeastDealtLeastSoFar(['Stone Giants', 'Crimson Rocs', 'Thunderbirds'], onTheMap, noDie)).toBe(
    'Crimson Rocs',
  );
  expect(onTheMap.get('Crimson Rocs'), 'the beast dealt is counted onto the map').toBe(1);
  expect(onTheMap.get('Stone Giants'), 'the others are not').toBe(2);
});

test('a beast the terrain does not allow is never dealt, however few hold it', () => {
  const onTheMap = new Map([
    ['Forest Ents', 0],
    ['Stone Giants', 3],
    ['Thunderbirds', 2],
  ]);
  expect(theBeastDealtLeastSoFar(['Stone Giants', 'Thunderbirds'], onTheMap, noDie)).toBe('Thunderbirds');
  expect(onTheMap.get('Forest Ents')).toBe(0);
});

test('a beast none holds yet counts as none, and is dealt before one already on the map', () => {
  const onTheMap = new Map([['Stone Giants', 1]]);
  expect(theBeastDealtLeastSoFar(['Stone Giants', 'Great Bears'], onTheMap, noDie)).toBe('Great Bears');
});

test('a tie is broken by the die, and every beast tied is one the die can deal', () => {
  const allowed = ['Stone Giants', 'Crimson Rocs', 'Thunderbirds', 'Great Bears'];
  const dealtOn = (face: number) => {
    const onTheMap = new Map([['Unicorn Herd', 0]]);
    return theBeastDealtLeastSoFar(allowed, onTheMap, aDieShowing(face));
  };
  expect([0, 0.25, 0.5, 0.75, 0.999].map(dealtOn)).toEqual([
    'Stone Giants',
    'Crimson Rocs',
    'Thunderbirds',
    'Great Bears',
    'Great Bears',
  ]);
  // only the beasts tied at the least are the die's: one already ahead is never dealt
  const onTheMap = new Map([['Stone Giants', 1]]);
  expect(theBeastDealtLeastSoFar(allowed, onTheMap, aDieShowing(0))).toBe('Crimson Rocs');
});

test("the ruling's example: five wild mountain provinces deal the four mountain Creatures before any of them twice", () => {
  const mountain = THE_WILD_CREATURES_BY_TERRAIN.mountain;
  expect([...mountain].sort()).toEqual(['Crimson Rocs', 'Great Bears', 'Stone Giants', 'Thunderbirds']);
  for (const face of [0, 0.5, 0.999]) {
    const onTheMap = noWildBeastOnTheMapYet();
    const dealt = Array.from({ length: 5 }, () => theBeastDealtLeastSoFar(mountain, onTheMap, aDieShowing(face)));
    expect(new Set(dealt.slice(0, 4)).size, `the first four, the die showing ${String(face)}`).toBe(4);
    expect(mountain).toContain(dealt[4]);
  }
});

test('dealt into one terrain, every beast appears before any twice and the counts never differ by more than one', () => {
  for (const terrain of ['plain', 'desert', 'forest', 'jungle', 'mountain'] as const) {
    const allowed = THE_WILD_CREATURES_BY_TERRAIN[terrain];
    // a die that moves on each draw, so the tie-breaks differ from one deal to the next
    let draws = 0;
    const aTurningDie = () => (draws++ * 0.37) % 1;
    const onTheMap = noWildBeastOnTheMapYet();
    for (let dealt = 1; dealt <= 3 * allowed.length + 1; dealt++) {
      theBeastDealtLeastSoFar(allowed, onTheMap, aTurningDie);
      const counts = allowed.map((beast) => onTheMap.get(beast) ?? 0);
      expect(Math.max(...counts) - Math.min(...counts), `${terrain}, after ${String(dealt)} dealt`).toBeLessThanOrEqual(
        1,
      );
      expect(
        counts.reduce((sum, n) => sum + n, 0),
        `${terrain}: each deal counts one beast`,
      ).toBe(dealt);
    }
  }
});

test('a beast taken off the map is counted off, so it is dealt next; a province of a people takes nothing off', () => {
  const onTheMap = new Map([
    ['Cave Trolls', 1],
    ['Elder Dragons', 1],
  ]);
  theBeastTakenOffTheMap({ race: 'Primal:Elder Dragon', armyTypes: ['Elder Dragons'] }, onTheMap);
  expect(onTheMap.get('Elder Dragons')).toBe(0);
  expect(theBeastDealtLeastSoFar(['Cave Trolls', 'Elder Dragons'], onTheMap, noDie)).toBe('Elder Dragons');
  theBeastTakenOffTheMap({ race: 'Human', armyTypes: ['Cave Trolls'] }, onTheMap);
  theBeastTakenOffTheMap({ race: null, armyTypes: [] }, onTheMap);
  expect(onTheMap.get('Cave Trolls'), "a people's province holds no beast").toBe(1);
  theBeastTakenOffTheMap({ race: 'Primal:Basilisk', armyTypes: ['Basilisk Brood'] }, onTheMap);
  expect(onTheMap.get('Basilisk Brood') ?? 0, 'a count never falls below none').toBe(0);
});

test('a province whose terrain allows no beast is refused, not dealt nothing', () => {
  expect(() => theBeastDealtLeastSoFar([], noWildBeastOnTheMapYet(), noDie)).toThrow(TypeError);
});
