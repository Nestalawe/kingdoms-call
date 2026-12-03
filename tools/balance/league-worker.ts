// One of the league's worker processes (league-run.ts starts one per core, through sides.ts): it plays the league games
// it is sent, one at a time, each in a fresh vm with the engine (tests/lib/scenario-in-the-vm.ts: the bundle the run
// built, KC_ENGINE_BUNDLE), as the matrix's vm half plays its games but with no report for every realm, and sends back
// each game's figures by version, or its error. A recording's game (B-17ai) boots the player portal's form once a
// worker (jsdom, about 2 s; site/ built) to judge the recorded realm's orders on its report each turn.
import { newWorldOf, PAGE_DRAWS_AS_IT_LOADS } from '../../tests/lib/matrix-game.ts';
import { scenarioInTheVm } from '../../tests/lib/scenario-in-the-vm.ts';
import { theBootedOrderForm } from '../claudes-turns/the-orders-the-booted-form-offers-a-realms-heroes.ts';
import {
  aRecordedTurnAsTheChangedGameAllowsIt,
  theOrdersPastARecordingsLastTurn,
  type ARecordedTurnTheLeaguePlays,
} from './the-leagues-outside-seats-the-scripted-realm-and-a-recorded-realm.ts';
import {
  playALeagueGame,
  type ABotVersion,
  type ARecordedRealmsOrders,
  type ABotVersionsWeights,
  type ALeagueGame,
  type ALeagueGamesResult,
} from './the-league-an-old-and-a-new-bot-version-played-seat-for-seat.ts';

/** A league game to play: the game, both versions' weights, the turns it may run to, and for a recording's game the
 *  realm it holds and its turns. */
export interface ALeagueJob {
  game: ALeagueGame;
  versions: Record<ABotVersion, ABotVersionsWeights>;
  turns: number;
  recording?: { realm: number; turns: ARecordedTurnTheLeaguePlays[] };
}
export type ALeagueReply = { ok: true; result: ALeagueGamesResult } | { ok: false; id: string; error: string };

/** The booted form, once a worker, at its first recording's game. */
let theForm: ReturnType<typeof theBootedOrderForm> | undefined;

/** The recorded realm's orders, turn by turn: on turn 1 as recorded (the world is the recorded game's own), then as
 *  the booted form allows them on the realm's report, and past the recording's last turn every hero Defends. */
function theRecordedRealmsOrders(recording: NonNullable<ALeagueJob['recording']>, file: string): ARecordedRealmsOrders {
  let orders = 0;
  let refusedOrders = 0;
  let turnsPastItsLast = 0;
  return {
    realm: recording.realm,
    async ordersFor(turn, report) {
      const kept = recording.turns[turn - 1];
      if (kept && turn === 1) {
        orders += Object.values(kept.chose.orders)
          .flat()
          .filter((o) => o !== null).length;
        return kept.sent;
      }
      if (!report)
        throw new Error(`the recorded realm ${String(recording.realm)} has no report for turn ${String(turn)}`);
      if (!kept) {
        turnsPastItsLast++;
        return theOrdersPastARecordingsLastTurn(report, turn);
      }
      theForm ??= theBootedOrderForm();
      const played = await aRecordedTurnAsTheChangedGameAllowsIt(await theForm, report, kept);
      orders += played.orders;
      refusedOrders += played.refusedOrders;
      return played.sent;
    },
    whatItDid: () => ({ seat: 'recording', realm: recording.realm, file, orders, refusedOrders, turnsPastItsLast }),
  };
}

/** Plays `job` in a fresh vm seeded with the game's seed, its world made as the matrix's vm half makes it. */
export function playALeagueGameInTheVm(job: ALeagueJob): Promise<ALeagueGamesResult> {
  const sc = scenarioInTheVm({ seed: job.game.seed });
  sc.recordTheEvents();
  for (let i = 0; i < PAGE_DRAWS_AS_IT_LOADS; i++) sc.W.eval('kcRng()');
  const { outside } = job.game;
  return playALeagueGame(
    {
      newWorld: (spec) => newWorldOf(sc.engine, spec),
      play: (state, rows, seats) => sc.play(state, rows, seats),
    },
    job.game,
    job.versions,
    job.turns,
    job.recording && outside?.seat === 'recording' ? theRecordedRealmsOrders(job.recording, outside.file) : undefined,
  );
}

const reply = (r: ALeagueReply) => process.send?.(r);
// the booted form keeps the page's timers alive: close it, and end, once the league sends no more games
process.on('disconnect', () => {
  if (theForm)
    void theForm.then((form) => {
      form.close();
      process.exit(0);
    });
});
process.on('message', (job: ALeagueJob) => {
  playALeagueGameInTheVm(job).then(
    (result) => reply({ ok: true, result }),
    (e: unknown) =>
      reply({ ok: false, id: job.game.id, error: e instanceof Error ? (e.stack ?? e.message) : String(e) }),
  );
});
