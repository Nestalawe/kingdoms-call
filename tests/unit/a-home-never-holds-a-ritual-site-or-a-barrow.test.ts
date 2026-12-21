// A home never holds a ritual site or a barrow (batch E, item 17, R-500). "Home" is a realm's capital (question 439):
// the Pagan home's own neighbour site (R-227) lies beside it, not in it, and the barrow near the Undead capital lies
// one or two hexes from it (R-334).
// Staged on worlds made by the engine from fixed seeds, of three to six bot realms (one Pagan and one Undead, so both
// ritual sites and barrows are placed), on four map sizes (one too cramped for capitals four hexes apart, where an
// earlier Pagan home's neighbour site could reach a later capital), four seeds each: no realm's capital holds either.
// A "never": it holds by construction, whatever the dice.
// Level 1 (unit): world generation called directly, no turn played. Not lower: where the sites fall is worked out inside
// the world's making, across its stages. Not higher: no turn is needed.
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { kcRng } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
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

const THE_CREEDS = ['Pagan', 'Undead', 'Good', 'Neutral', 'Druidic', 'Evil'];
/** Realms, columns and rows. */
const SIZES = [
  [3, 10, 8],
  [4, 14, 10],
  [6, 20, 12],
  [6, 7, 6],
] as const;

/** A world of `realms` bot realms from `seed`, realm 0 Pagan and realm 1 Undead. */
function aWorld(seed: number, realms: number, cols: number, rows: number): GameState {
  kcRng.seed(seed);
  const G: unknown = generateNewGame(
    generateBotSetups([], realms, 0).map((b, i) => ({
      ...b,
      alignment: THE_CREEDS[i] ?? 'Neutral',
      gamePlayerId: 'gp' + String(b.id),
      name: b.kingdomName,
    })),
    { cols, rows },
    999,
    { seaPct: 20 },
  );
  return JSON.parse(JSON.stringify(G)) as GameState;
}

describe('a new world with a Pagan and an Undead realm', () => {
  for (const [realms, cols, rows] of SIZES)
    for (const seed of [1, 2, 3, 4])
      test(`${String(realms)} realms on ${String(cols)}×${String(rows)}, seed ${String(seed)}: no capital holds a ritual site or a barrow`, () => {
        const G = aWorld(seed, realms, cols, rows);
        const capitals = G.players.map((pl) => G.world.provinces[pl.homeProvinceId]);
        const whatEachHolds = capitals.map((p) => ({
          capital: p?.id,
          ritualSites: p?.features.filter((f) => f.ritualSite).length,
          barrows: p?.features.filter((f) => (f as { barrow?: boolean }).barrow).length,
        }));
        expect(whatEachHolds).toEqual(capitals.map((p) => ({ capital: p?.id, ritualSites: 0, barrows: 0 })));
        // the world still has both kinds, so the case is not empty
        const holding = (kind: 'ritualSite' | 'barrow') =>
          G.world.provinces.filter((p) => p.features.some((f) => (f as Record<string, unknown>)[kind])).length;
        expect(holding('ritualSite')).toBeGreaterThan(0);
        expect(holding('barrow')).toBeGreaterThan(0);
      });
});
