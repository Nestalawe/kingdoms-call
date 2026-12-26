// No home offers a flying unit, and no king starts with one (R-514; the batch of 26 December 2026, item 2: fewer
// flyers in the game). Before it a home offered its race's flyer with the rest of its list, and a king could start
// with a company of them.
// - The draw (`theLandTypesAHomeOffers`, on dice handed in): never a flyer (`KC_UNIT_CLASS.flying`), whatever the
//   dice, and every other land type of the race can be drawn.
// - A new world (the world's making called on fixed seeds, three sizes): no home offers a flyer and no king leads
//   one; ordinary provinces still do (they stay as built: half their flyer offers survive), so the case isn't empty.
// A "never": it holds by construction, whatever the dice.
// Level 1 (unit): the draw is a function on plain values, and the world's making is called directly, no turn played.
// Not lower: what a home offers is worked out inside the world's making. Not higher: no turn is needed.
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { KC_UNIT_CLASS } from '../../src/content/kingdoms-call-data.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { fullRaceLandRoster, theLandTypesAHomeOffers } from '../../src/engine/world/tables.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';

const consoleLog = console.log;
const consoleWarn = console.warn;
beforeAll(() => {
  console.log = () => undefined;
  console.warn = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
  console.warn = consoleWarn;
});

const RACES = ['Human', 'Elven', 'Dwarven', 'Orcish'] as const;
const FLYERS: readonly string[] = KC_UNIT_CLASS.flying;
const isAFlyer = (type: string) => FLYERS.includes(type);
const isAGarrison = (type: string) => type.toLowerCase().includes('garrison');

/** Dice that give the same numbers in the same order every time, from `start` (mulberry32). */
function diceFrom(start: number): () => number {
  let n = start * 2654435761;
  return () => {
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('the draw of the land types a home offers', () => {
  for (const race of RACES)
    test(`${race}: never a flyer, and every other land type of the race can be drawn`, () => {
      // each race has one flyer in its whole list, so the case isn't empty
      expect(fullRaceLandRoster(race).filter(isAFlyer).length).toBe(1);
      const everyDraw = Array.from({ length: 200 }, (_, i) => theLandTypesAHomeOffers(race, diceFrom(i + 1)));
      expect(everyDraw.flat().filter(isAFlyer)).toEqual([]);
      expect([...new Set(everyDraw.flat())].sort()).toEqual(
        fullRaceLandRoster(race)
          .filter((t) => !isAFlyer(t))
          .sort(),
      );
      for (const drawn of everyDraw) expect(drawn.filter((t) => !isAGarrison(t)).length).toBe(3);
    });
});

/** Realms, columns and rows. */
const SIZES = [
  [3, 10, 8],
  [4, 14, 10],
  [6, 20, 12],
] as const;

/** A world of `realms` bot realms from `seed`. */
function aWorld(seed: number, realms: number, cols: number, rows: number): GameState {
  kcRng.seed(seed);
  const G: unknown = generateNewGame(
    generateBotSetups([], realms, 0).map((b) => ({ ...b, gamePlayerId: 'gp' + String(b.id), name: b.kingdomName })),
    { cols, rows },
    999,
    { seaPct: 30 },
  );
  return JSON.parse(JSON.stringify(G)) as GameState;
}

describe('a new world', () => {
  let flyerOffersElsewhere = 0;
  for (const [realms, cols, rows] of SIZES)
    for (const seed of [1, 2, 3, 4])
      test(`${String(realms)} realms on ${String(cols)}×${String(rows)}, seed ${String(seed)}: no home offers a flyer, and no king leads one`, () => {
        const G = aWorld(seed, realms, cols, rows);
        const homes = new Set(G.players.map((realm) => realm.homeProvinceId));
        const whatEachHomeAndKingHolds = G.players.map((realm) => ({
          realm: realm.id,
          flyersOffered: (G.world.provinces[realm.homeProvinceId]?.armyTypes ?? []).filter(isAFlyer),
          flyersLed: (G.characters[realm.king]?.armies ?? []).map((a) => a.type).filter(isAFlyer),
        }));
        expect(whatEachHomeAndKingHolds).toEqual(
          G.players.map((realm) => ({ realm: realm.id, flyersOffered: [], flyersLed: [] })),
        );
        flyerOffersElsewhere += G.world.provinces.filter((p) => !homes.has(p.id) && p.armyTypes.some(isAFlyer)).length;
      });
  test('ordinary provinces of those worlds still offer flyers', () => {
    expect(flyerOffersElsewhere).toBeGreaterThan(0);
  });
});
