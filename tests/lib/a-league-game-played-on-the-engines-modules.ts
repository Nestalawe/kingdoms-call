// One league game played through the league's own loop (playALeagueGame) on fresh engine modules seeded with the
// game's seed (a-staged-turn-on-the-engines-modules.ts), not the vm the league's command plays in, so no test that uses
// it reaches the vm's loader. Its worlds are made on the modules without the page's draw before the world that the
// tool's vm makes, so they are not the tool's games for the same deal. The engine's console lines are kept quiet.
import { vi } from 'vitest';
import { aStagedTurnOnTheEnginesModules } from './a-staged-turn-on-the-engines-modules.ts';
import { setupsOf } from './matrix-game.ts';
import {
  MAP_SIZES,
  MAX_TURNS,
  type GameSpec,
} from '../../tools/the-seeded-games-their-setup-and-their-figures/matrix.ts';
import {
  playALeagueGame,
  type ABotVersion,
  type ABotVersionsWeights,
  type ALeagueGame,
  type ALeagueGamesResult,
  type AnEngineALeagueGameIsPlayedOn,
} from '../../tools/the-league/the-league-an-old-and-a-new-bot-version-played-seat-for-seat.ts';

/** Plays `game` to its end or `turns` turns, each realm on its version's weights, and returns the league's result. */
export async function aLeagueGamePlayedOnTheEnginesModules(
  game: ALeagueGame,
  versions: Readonly<Record<ABotVersion, ABotVersionsWeights>>,
  turns = MAX_TURNS,
): Promise<ALeagueGamesResult> {
  const sc = await aStagedTurnOnTheEnginesModules({ seed: game.seed });
  sc.recordTheEvents();
  const { generateNewGame } = await import('../../src/engine/world/generate.ts');
  const engine: AnEngineALeagueGameIsPlayedOn = {
    newWorld(spec: GameSpec) {
      const setups = setupsOf(spec).map((realm) => ({
        ...realm,
        race: realm.race ?? 'Human',
        alignment: realm.alignment ?? 'Neutral',
      }));
      const size = MAP_SIZES[spec.realms];
      if (!size) throw new Error(`no map for ${String(spec.realms)} realms`);
      const world = generateNewGame(setups, size, 0, { seaPct: spec.seaPct });
      return JSON.stringify(
        Object.assign(world, {
          turnMode: { mode: 'manual', time: '20:00', everyDays: 1, nextDeadlineAt: null, turnRanAt: null },
          botDifficulty: 'hard',
          botDiplomacy: spec.diplomacy,
        }),
      );
    },
    play: (state, rows, seats) => sc.play(state, rows, seats),
  };
  const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  try {
    return await playALeagueGame(engine, game, versions, turns);
  } finally {
    log.mockRestore();
    warn.mockRestore();
  }
}
