// Seas, and land provinces of Creatures and Monsters, are made with their defenders and no local chieftain to lead
// them; an unclaimed province of a people keeps its chieftain (R-521; the batch of 26 December 2026, item 3: fewer
// heroes in the game). Before it every unclaimed land province and every defended sea was made with a chieftain.
// On worlds made by the engine from fixed seeds (three sizes, four seeds each):
// - no hero of no realm stands in a sea or in Creature or Monster land;
// - such a province still holds its defenders, and is marked as held by defenders with no commander
//   (`_leaderlessDefenders`), so a host that marches in fights them (the move order reads the mark:
//   tests/unit/move-order-called-directly.test.ts) and never claims the province without a battle;
// - each unclaimed province of a people has its one chieftain, leading its defenders;
// - Garreth the Independent is made, a chieftain in a province of a people;
// - fewer heroes of no realm are made than there are unclaimed provinces to guard.
// A "never" and an "always": they hold by construction, whatever the dice.
// Level 1 (unit): the world's making called directly, no turn played. Not lower: who guards a province is worked out
// inside the world's making. Not higher: no turn is needed.
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { kcRng } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { isTheRaceTheWildsOrOneOfItsSubRaces } from '../../src/engine/rules-on-plain-values/whether-a-race-is-the-wilds-or-one-of-its-sub-races.ts';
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
  for (const [realms, cols, rows] of SIZES)
    for (const seed of [1, 2, 3, 4])
      test(`${String(realms)} realms on ${String(cols)}×${String(rows)}, seed ${String(seed)}: seas and wild land hold defenders and no chieftain; a people's land keeps its chieftain`, () => {
        const G = aWorld(seed, realms, cols, rows);
        const unclaimed = G.world.provinces.filter((p) => p.owner === null);
        const heroesOfNoRealmIn = (id: number) =>
          G.characters.filter((c) => c.player === null && c.alive && c.location === id);
        const isSeaOrWild = (p: (typeof unclaimed)[number]) =>
          p.terrain === 'sea' || isTheRaceTheWildsOrOneOfItsSubRaces(p.race);
        const seasAndWildLand = unclaimed.filter(isSeaOrWild);
        const thePeoplesLand = unclaimed.filter((p) => !isSeaOrWild(p));
        // the cases aren't empty: wild land, a defended sea and a people's land are all on the map
        expect(seasAndWildLand.filter((p) => p.terrain !== 'sea').length).toBeGreaterThan(0);
        expect(
          seasAndWildLand.filter((p) => p.terrain === 'sea' && p.neutralDefenders.length > 0).length,
        ).toBeGreaterThan(0);
        expect(thePeoplesLand.length).toBeGreaterThan(0);

        // seas and wild land: no hero, the defenders kept, the mark set where defenders stand
        expect(
          seasAndWildLand.map((p) => ({
            province: p.id,
            heroes: heroesOfNoRealmIn(p.id).length,
            listed: p.characters.length,
            marked: p._leaderlessDefenders === true,
          })),
        ).toEqual(
          seasAndWildLand.map((p) => ({
            province: p.id,
            heroes: 0,
            listed: 0,
            marked: p.neutralDefenders.length > 0,
          })),
        );
        // every Creature or Monster land province is defended
        expect(seasAndWildLand.filter((p) => p.terrain !== 'sea' && p.neutralDefenders.length === 0)).toEqual([]);

        // a people's land: its one chieftain, leading its defenders, and no mark
        expect(
          thePeoplesLand.map((p) => {
            const there = heroesOfNoRealmIn(p.id);
            return {
              province: p.id,
              chieftains: there.filter((c) => c._isNeutralGuard).length,
              leads: there[0]?.armies.length,
              marked: p._leaderlessDefenders === true,
            };
          }),
        ).toEqual(
          thePeoplesLand.map((p) => ({
            province: p.id,
            chieftains: 1,
            leads: p.neutralDefenders.length,
            marked: false,
          })),
        );

        // Garreth the Independent is made, a chieftain in a people's land
        const garreth = G.characters.filter((c) => c.name === 'Garreth the Independent');
        expect(garreth.length).toBe(1);
        expect(garreth[0]?._isNeutralGuard).toBe(true);
        expect(thePeoplesLand.map((p) => p.id)).toContain(garreth[0]?.location);

        // fewer heroes: one for each unclaimed province of a people, none for the rest
        expect(G.characters.filter((c) => c.player === null).length).toBe(thePeoplesLand.length);
      });
});
