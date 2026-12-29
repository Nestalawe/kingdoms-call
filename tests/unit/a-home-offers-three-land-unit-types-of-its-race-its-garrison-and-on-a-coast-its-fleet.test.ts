// A home offers three land unit types of its race, its garrison and, on a coast, its fleet (R-519; the batch of
// 26 December 2026, item 1). Before it a home offered every land unit of its race, and each turn's start filled a
// running game's home up to that whole list again.
// - The draw (`theLandTypesAHomeOffers`, on dice handed in): three different types of the race's whole land list,
//   whatever the home's terrain, then the race's garrison; another roll gives another three, and every type of the
//   list can be drawn.
// - A new world (the world's making called on fixed seeds, three sizes): each home offers exactly three land types
//   of its race, its garrison, and a fleet where it touches the sea; the king's two companies of his race are of two
//   of the three.
// - A running game (`giveACoastalHomeItsMissingFleet`, the pass at each turn's start): a home keeps the types it holds, three or
//   the whole list of an older world; a coastal home with no fleet is still given its race's.
// Level 1 (unit): the draw and the pass are functions on plain values, and the world's making is called directly, no
// turn played. Not lower: what a home offers is worked out inside the world's making. Not higher: no turn is needed
// (the pass is the turn's first step, called here on its own).
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { KC_UNIT_CLASS } from '../../src/content/kingdoms-call-data.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import {
  SEA_TYPES_GEN,
  giveACoastalHomeItsMissingFleet,
  fullRaceLandRoster,
  theLandTypesAHomeOffers,
} from '../../src/engine/world/tables.ts';
import { THE_HOMES } from '../../src/content/the-worlds-making-its-numbers-by-stage-the-sea-the-capitals-the-taxes-the-lairs-the-seas-the-homes-and-the-heroes.ts';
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
const isAGarrison = (type: string) => type.toLowerCase().includes('garrison');
const isAFleet = (type: string) => SEA_TYPES_GEN.has(type);
const theLandTypesOf = (types: readonly string[]) => types.filter((t) => !isAGarrison(t) && !isAFleet(t));
/** The race's whole land list without its garrison and its flyer (R-520): what a home's three are drawn from. */
const FLYERS: readonly string[] = KC_UNIT_CLASS.flying;
const theWholeListOf = (race: string) => theLandTypesOf(fullRaceLandRoster(race)).filter((t) => !FLYERS.includes(t));

/** Dice that give the same numbers in the same order every time, from `start`. */
function diceFrom(start: number): () => number {
  let n = start * 2654435761;
  return () => {
    // (mulberry32: small starts give well-spread first numbers)
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('the draw: three land types of the race, then its garrison', () => {
  test('the number a home offers is three', () => {
    expect(THE_HOMES.theLandUnitTypesAHomeOffers).toBe(3);
  });
  for (const race of RACES)
    test(`${race}: three different types of the race's whole list, then its garrison`, () => {
      for (let start = 1; start <= 40; start++) {
        const drawn = theLandTypesAHomeOffers(race, diceFrom(start));
        const three = theLandTypesOf(drawn);
        expect(three.length).toBe(3);
        expect(new Set(three).size).toBe(3);
        for (const type of three) expect(theWholeListOf(race)).toContain(type);
        // the garrison comes last, as in every province's list
        expect(drawn.slice(3)).toEqual(fullRaceLandRoster(race).filter(isAGarrison));
        expect(drawn.slice(3).length).toBe(1);
      }
    });
  for (const race of RACES)
    test(`${race}: the dice decide, and every type of the list can be drawn`, () => {
      const everyDraw = Array.from({ length: 200 }, (_, i) =>
        theLandTypesOf(theLandTypesAHomeOffers(race, diceFrom(i + 1))),
      );
      expect(new Set(everyDraw.map((three) => three.join())).size).toBeGreaterThan(1);
      expect([...new Set(everyDraw.flat())].sort()).toEqual([...theWholeListOf(race)].sort());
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
const touchesTheSea = (G: GameState, id: number) => {
  const { cols, rows, provinces } = G.world;
  const p = provinces[id];
  if (!p) return false;
  const offsets =
    p.row % 2 === 0
      ? [
          [-1, -1],
          [-1, 0],
          [0, -1],
          [0, 1],
          [1, -1],
          [1, 0],
        ]
      : [
          [-1, 0],
          [-1, 1],
          [0, -1],
          [0, 1],
          [1, 0],
          [1, 1],
        ];
  return offsets.some(([dr = 0, dc = 0]) => {
    const r = p.row + dr;
    if (r < 0 || r >= rows) return false;
    return provinces[r * cols + ((((p.col + dc) % cols) + cols) % cols)]?.terrain === 'sea';
  });
};

describe('a new world', () => {
  for (const [realms, cols, rows] of SIZES)
    for (const seed of [1, 2, 3, 4])
      test(`${String(realms)} realms on ${String(cols)}×${String(rows)}, seed ${String(seed)}: each home offers three land types of its race, its garrison, and a fleet on a coast`, () => {
        const G = aWorld(seed, realms, cols, rows);
        for (const realm of G.players) {
          const home = G.world.provinces[realm.homeProvinceId];
          const offered = home?.armyTypes ?? [];
          const three = theLandTypesOf(offered);
          expect(three.length, `${realm.race} home offers ${offered.join(', ')}`).toBe(3);
          expect(new Set(three).size).toBe(3);
          for (const type of three) expect(theWholeListOf(realm.race)).toContain(type);
          expect(offered.filter(isAGarrison)).toEqual(fullRaceLandRoster(realm.race).filter(isAGarrison));
          // a coastal home offers its race's fleet, as before; a home offers no more than one
          const fleets = offered.filter(isAFleet);
          expect(fleets.length).toBeLessThanOrEqual(1);
          expect(fleets.length).toBeGreaterThanOrEqual(touchesTheSea(G, realm.homeProvinceId) ? 1 : 0);
          // the king's two companies of his race are of two of his home's three (a king who leads only skeletal
          // companies has none of his race: R-523)
          const king = G.characters[realm.king];
          const hisOwn = (king?.armies ?? []).filter((a) => !a._isSkeletal);
          const leadsOnlyTheDead = (king?.armies ?? []).length > 0 && hisOwn.length === 0;
          expect(hisOwn.length).toBe(leadsOnlyTheDead ? 0 : 2);
          for (const company of hisOwn) expect(three).toContain(company.type);
          expect(new Set(hisOwn.map((a) => a.type)).size).toBe(hisOwn.length);
        }
      });
});

describe("a running game's home at the turn's start", () => {
  const theStateWith = (race: string, armyTypes: string[], coastal: boolean) => ({
    players: [{ race, homeProvinceId: 0, provinces: [0] }],
    characters: [],
    world: {
      cols: 2,
      rows: 1,
      provinces: [
        { id: 0, race, terrain: 'plain', row: 0, col: 0, tax: 10, armyTypes },
        { id: 1, race: null, terrain: coastal ? 'sea' : 'plain', row: 0, col: 1, tax: 2, armyTypes: [] },
      ],
    },
  });
  for (const race of RACES) {
    test(`${race}: a home that offers three keeps its three`, () => {
      const three = theLandTypesAHomeOffers(race, diceFrom(7));
      const state = theStateWith(race, three.slice(), false);
      giveACoastalHomeItsMissingFleet(state);
      expect(state.world.provinces[0]?.armyTypes).toEqual(three);
    });
    test(`${race}: a home of an older world keeps the whole list it holds`, () => {
      const whole = fullRaceLandRoster(race);
      const state = theStateWith(race, whole.slice(), false);
      giveACoastalHomeItsMissingFleet(state);
      expect(state.world.provinces[0]?.armyTypes).toEqual(whole);
    });
  }
  test("a coastal home with no fleet is given its race's, and its land types stay", () => {
    const three = theLandTypesAHomeOffers('Elven', diceFrom(7));
    const state = theStateWith('Elven', three.slice(), true);
    giveACoastalHomeItsMissingFleet(state);
    expect(state.world.provinces[0]?.armyTypes).toEqual([...three, 'Elven Galleys']);
  });
});
