// One of the league's worker processes (league-run.ts starts one per core, through sides.ts): it plays the league games
// it is sent, one at a time, each in a fresh vm with the engine (tests/lib/scenario-in-the-vm.ts: the bundle the run
// built, KC_ENGINE_BUNDLE), as the matrix's vm half plays its games but with no report for every realm, and sends back
// each game's figures by version, or its error.
import { newWorldOf, PAGE_DRAWS_AS_IT_LOADS } from '../../tests/lib/matrix-game.ts';
import { scenarioInTheVm } from '../../tests/lib/scenario-in-the-vm.ts';
import {
  playALeagueGame,
  type ABotVersion,
  type ABotVersionsWeights,
  type ALeagueGame,
  type ALeagueGamesResult,
} from './the-league-an-old-and-a-new-bot-version-played-seat-for-seat.ts';

/** A league game to play: the game, both versions' weights, and the turns it may run to. */
export interface ALeagueJob {
  game: ALeagueGame;
  versions: Record<ABotVersion, ABotVersionsWeights>;
  turns: number;
}
export type ALeagueReply = { ok: true; result: ALeagueGamesResult } | { ok: false; id: string; error: string };

/** Plays `job` in a fresh vm seeded with the game's seed, its world made as the matrix's vm half makes it. */
export function playALeagueGameInTheVm(job: ALeagueJob): ALeagueGamesResult {
  const sc = scenarioInTheVm({ seed: job.game.seed });
  sc.recordTheEvents();
  for (let i = 0; i < PAGE_DRAWS_AS_IT_LOADS; i++) sc.W.eval('kcRng()');
  return playALeagueGame(
    {
      newWorld: (spec) => newWorldOf(sc.engine, spec),
      play: (state, rows, seats) => sc.play(state, rows, seats),
    },
    job.game,
    job.versions,
    job.turns,
  );
}

const reply = (r: ALeagueReply) => process.send?.(r);
process.on('message', (job: ALeagueJob) => {
  try {
    reply({ ok: true, result: playALeagueGameInTheVm(job) });
  } catch (e: unknown) {
    reply({ ok: false, id: job.game.id, error: e instanceof Error ? (e.stack ?? e.message) : String(e) });
  }
});
