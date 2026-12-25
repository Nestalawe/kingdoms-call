// The world of the balance matrix's scripted-05 (lib/matrix-game.ts's GAME), made on the engine's modules, fresh: for
// a test that plays its turn on the modules (tests/page/turn-shell.test.ts, tests/unit/the-turns-own-dice-from-its-
// seed.test.ts). In a file of its own, apart from lib/matrix-game.ts: the balance's tools (tools/balance/every-
// realm.ts, tools/proof/the-gm-logs-worker.ts) import that file outside the test runner, where Vitest can't be
// loaded, and they play on the engine's bundle, not on its modules.
// The whole engine is imported as this file loads, so that no test's time holds the engine's first load (seconds,
// while Vite makes each file ready); the fresh modules each call then asks for load fast
// (tests/static/every-test-on-the-engines-modules-loads-the-whole-engine.test.ts).
import './the-whole-engine.ts';
import { vi } from 'vitest';
import { MAP_SIZES } from '../../tools/the-seeded-games-their-setup-and-their-figures/matrix.ts';
import { GAME, setupsOf } from './matrix-game.ts';

/** A new world for GAME made on the engine's modules, fresh (vi.resetModules, then the whole engine imported again)
 *  with their dice seeded `seed`: the world `newWorld(loadEngine({ seed }))` makes in the vm, byte for byte. A world
 *  made in a module set that has made one already differs (the name pools move on), so each call starts afresh; a
 *  module the caller imports after it is of the same fresh set. */
export async function newWorldOnFreshEngineModules(seed: number): Promise<string> {
  vi.resetModules();
  await import('./the-whole-engine.ts');
  const { kcRng } = await import('../../src/engine/rng.ts');
  const { generateNewGame } = await import('../../src/engine/world/generate.ts');
  kcRng.seed(seed);
  // (each realm's race and alignment, read from the spec's lists by index, are there: the vm was handed them as JSON)
  const setups = setupsOf(GAME).map((realm) => {
    const { race, alignment } = realm;
    if (race === undefined || alignment === undefined)
      throw new Error(`realm ${String(realm.id)} has no race or alignment`);
    return { ...realm, race, alignment };
  });
  const size = MAP_SIZES[GAME.realms];
  if (!size) throw new Error(`the balance matrix has no map size for ${String(GAME.realms)} realms`);
  const world = generateNewGame(setups, size, 0, { seaPct: GAME.seaPct });
  return JSON.stringify(
    Object.assign(world, {
      turnMode: { mode: 'manual', time: '20:00', everyDays: 1, nextDeadlineAt: null, turnRanAt: null },
      botDifficulty: 'hard',
      botDiplomacy: GAME.diplomacy,
    }),
  );
}
