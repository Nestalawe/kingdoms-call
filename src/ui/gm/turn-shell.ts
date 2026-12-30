import { kcHtml } from '../shared/kc-safe.ts';
import { kcRng } from '../../engine/rng.ts';
import { kcClock } from '../../engine/clock.ts';
import { thePagesDb } from './config.ts';
import { loadGames } from './game-list.ts';
import { openGame } from './game-detail.ts';
import { normalizeTurnMode } from './startup.ts';
import { metaPatch } from './turn-mode.ts';
import { writeTurnTelemetry } from './hall-of-fame.ts';
import { computeNextDeadline } from './turn-mode.ts';
import { resolveTurn } from '../../engine/run-turn.ts';
import { THE_NAME_THE_LEAGUE_HANDS_THE_PAGE_THE_SEATS_UNDER } from './the-name-the-league-hands-the-page-the-seats-under.ts';
import {
  whatTheSavesCheckFoundInWords,
  whyTheSavesCheckStoppedTheTurnInWords,
} from '../../views/prose/what-the-saves-check-found-in-words.ts';
import { whatTheSavesCheckFindsBeforeTheTurn } from '../../engine/saves/the-saves-check-before-a-turn-and-the-known-leaks-it-lets-through.ts';
import { buildReports } from '../../views/every-realms-report-and-the-lines-each-realm-reads.ts';
import { runningBuildStamp, setAutoTurnStatus } from './sign-in.ts';
import { theGameOpenNow } from './game-detail.ts';
import { theField } from '../shared/a-value-of-any-kind-read-as-javascript-reads-it.ts';
import { asItsGuardReadsIt } from '../../engine/rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import type { KcSafeHtml } from '../shared/kc-safe.ts';
import type { AGame, ARealmAsTheTurnRunsIt, ATurnKept, ATurnsSave } from '../../db/the-db-interface-and-its-areas.ts';
import type { GameState } from '../../schemas/saved-game-state.ts';
import type { TheGamesSlotRow } from '../../engine/turn/context.ts';
import {
  theRecordOfThisTurn,
  whatThisTurnIsPlayedFrom,
} from './the-record-of-a-turn-its-world-its-orders-and-its-seed.ts';
import { theListOrObjectAsJsonWritesIt } from '../../db/a-value-as-json-writes-it.ts';

/** A game as the shell runs its turn: its id, its turn and its name (a game of the GM's list, or the game open). */
type AGameAsTheShellRunsIt = Pick<AGame, 'id' | 'turn' | 'name'>;
/** What the shell is handed: nothing from the Resolve Turn button; from the watcher, the game and why its turn is due. */
interface WhatTheTurnIsRunWith {
  readonly auto?: boolean | undefined;
  readonly game?: AGameAsTheShellRunsIt | null | undefined;
  readonly reason?: string | undefined;
}
/** Where the shell writes how the run is going, and never reads it back: the game screen's message, or the watcher's
 *  stand-in for it, which takes the marked HTML as it is (the screen's element writes it by its words). */
interface TheMessageOfTheRun {
  innerHTML: KcSafeHtml | string;
}
/** The seats the page holds, taken only as plain data: an object whose prototype is the plain object's, or none;
 *  anything else is no seats. */
function theSeatsAsPlainData(handed: unknown): object | undefined {
  if (typeof handed !== 'object' || handed === null) return undefined;
  const itsPrototype: unknown = Object.getPrototypeOf(handed);
  return itsPrototype === Object.prototype || itsPrototype === null ? handed : undefined;
}

/** The world as the turn left it, as the shell reads it to save it (parsed from the words resolveTurn hands back). */
type TheWorldAsTheShellSavesIt = Pick<GameState, 'turn' | 'maxTurns' | 'gameOver'> & {
  readonly maxTurnsHardStop?: unknown;
  turnMode?: unknown;
};
/** The world resolveTurn hands back in words, parsed: an object, as the words of a game's state always are; its fields
 *  are read as its type claims (a maintainer's answer, 14 November). */
function isTheWorldAsTheShellSavesIt(world: unknown): world is TheWorldAsTheShellSavesIt {
  return typeof world === 'object' && world !== null;
}
/** The world the turn left, parsed from its words: one that is no object (never: the words are a game's state) throws a
 *  TypeError, as reading or writing its turn mode did. */
function theWorldTheTurnLeft(words: string): TheWorldAsTheShellSavesIt {
  const world: unknown = JSON.parse(words);
  if (isTheWorldAsTheShellSavesIt(world)) return world;
  throw new TypeError(`Cannot read properties of ${String(world)} (reading 'turnMode')`);
}
/** The game to run, where the code reads it unguarded: none throws the TypeError reading its turn threw. */
function theGameToRun(game: AGameAsTheShellRunsIt | null): AGameAsTheShellRunsIt {
  if (game === null) throw new TypeError("Cannot read properties of null (reading 'turn')");
  return game;
}
/** The realms as loaded: none throws the TypeError filtering them threw. */
function theRealmsAsLoaded(realms: ARealmAsTheTurnRunsIt[] | null): ARealmAsTheTurnRunsIt[] {
  if (realms === null) throw new TypeError("Cannot read properties of null (reading 'filter')");
  return realms;
}
/** The realm's row as loaded, for the slot row a report is for: the turn keeps the rows it is handed as they are, so the
 *  report's row is one of them (none throws). */
function theLoadedRowOf(realms: readonly ARealmAsTheTurnRunsIt[], slot: TheGamesSlotRow): ARealmAsTheTurnRunsIt {
  const row = realms.find((r) => r === slot);
  if (row === undefined) throw new TypeError('the report is for a realm the turn was not handed');
  return row;
}
/** What a telemetry write threw, in the words the game list shows: its message, else itself in words. */
function theTelemetrysFailureInWords(e: unknown): unknown {
  const message: unknown = e ? Reflect.get(Object(e), 'message') : e;
  if (message) return message;
  return String(e);
}

/** What became of a turn's save: saved with its record kept, saved without one, or not saved, as the game had moved on. */
type WhatBecameOfTheSave = 'kept' | 'not_kept' | 'moved_on';
/** Saves the turn `turn` of the game `game` while it is still on it, and keeps its record (P2-01), in one step in the
 *  database. A database without that step (its migration not yet applied) answers that there is no such function, and
 *  has changed nothing: the turn is then saved as it was before turns were kept, with no record. An error, or an
 *  answer it doesn't know, throws: the catch reads the turn again, as neither proves the save failed. */
async function saveTheTurnAndKeepIt(
  game: string,
  turn: number,
  save: ATurnsSave,
  kept: ATurnKept,
): Promise<WhatBecameOfTheSave> {
  const theTurn = thePagesDb.theTurnAsTheGameMasterRunsIt;
  const { data, error, status } = await theTurn.saveThisTurnAndKeepIt(game, turn, save, kept);
  if (error && status === 404) {
    const before = await theTurn.saveThisGameWhileOnThisTurnAndAnswerItsId(game, turn, {
      game_state: save.game_state,
      ...(save.meta === undefined ? {} : { meta: save.meta }),
      turn: turn + 1,
      status: save.status,
    });
    if (before.error) throw new Error(`Error saving: ${before.error.message}`);
    return before.data ? 'not_kept' : 'moved_on';
  }
  if (error) throw new Error(`Error saving: ${error.message}`);
  if (data === 'kept' || data === 'not_kept' || data === 'moved_on') return data;
  throw new Error(`Error saving: the database answered ${String(data)}`);
}

// ── THE TURN SHELL ────
// runTurn runs one turn of a game for the GM: from the Resolve Turn button, or from the auto-turn watcher (auto-turn.ts).
// It does the turn's database and screen work, around the engine's resolveTurn (src/engine/run-turn.ts), in this order:
// confirm, load the game and its slots, check the turn, check the save on a copy (the stop), clear the orders, resolveTurn, save the world (only if the game
// is still on that turn) and keep the turn's record (P2-01), then roll the Spy stealth, have the views build every realm's report (buildReports, from what
// resolveTurn hands over for them) and write each one, the GM's log and the telemetry. It always returns {ok, committed, conflict, error} (and `turn` when it worked); docs/traps.md,
// "Post-commit work in runTurn".
// Once the turn has started it returns its `seed` too: the turn's dice ("The turn's dice" below).
export async function runTurn(optsHanded?: WhatTheTurnIsRunWith | null) {
  const opts = optsHanded ?? {};
  const auto = !!opts.auto;
  const gameRow = opts.game ?? currentGame;
  const viewing = currentGame != null && currentGame.id === gameRow?.id;
  const _detailMsg = document.getElementById('detail-msg');
  // In auto mode the detail panel may be showing another game (or not at all) — route status to the
  // watcher banner, and mirror it into the detail panel only when the GM is looking at this very
  // game.
  const theWatchersMessage: TheMessageOfTheRun = {
    set innerHTML(v: KcSafeHtml | string) {
      if (v)
        setAutoTurnStatus(
          kcHtml`<strong>⚙️ Auto-turn watcher</strong> · ${theGame.name || ''} (${(opts.reason ?? '') || 'auto'})<br>${v}`,
        );
      if (viewing && _detailMsg) _detailMsg.innerHTML = String(v);
    },
  };
  const msg: TheMessageOfTheRun = !auto && _detailMsg ? _detailMsg : theWatchersMessage;

  // Confirm before running — prevent accidental double-runs
  const theGame = theGameToRun(gameRow);
  const expectedTurnToRun = theGame.turn;
  if (
    !auto &&
    !confirm(
      `Run Turn ${String(expectedTurnToRun)}? This will resolve all submitted orders and advance the game. This cannot be undone.`,
    )
  ) {
    msg.innerHTML = '';
    return { ok: false, committed: false, error: 'cancelled' };
  }

  msg.innerHTML = kcHtml`<div class="msg-info">⏳ Loading game state and player orders…</div>`;

  // ── ONE FAILURE PATH ────
  // Everything from the load to the save sits in the one try below, so every failure reaches the one
  // catch at the end of runTurn, and runTurn always RETURNS {ok, committed, conflict, error}: it never
  // throws and never returns nothing. ordersSnapshot is what a failed run may put back; the four flags
  // say how far the run got, which decides whether it may.
  let ordersSnapshot: { id: string; orders: ARealmAsTheTurnRunsIt['orders']; submitted: boolean }[] = []; // each submitted row's orders as loaded: what a failed run puts back
  let _ordersCleared = false; // the orders were cleared in the database: a failure before the save restores them
  let _saveSent = false; // the save was sent: a failure from here re-reads the turn before restoring anything
  let _saveConflict = false; // set if the conditional state save finds the turn already advanced elsewhere
  // ── RUNAWAY-TURN GUARD (2026-09-27) ────
  // Set the moment the new world state is committed. Everything after that point — reports,
  // turn_logs, telemetry — is post-commit work, and a throw there must NOT put the orders back:
  // the turn they belonged to has already been resolved and the game has advanced past it.
  // Restoring them re-flagged every realm as "orders in", so the auto-turn watcher ran the NEXT
  // turn a minute later, and the next, and the next — games resolving themselves turn after turn
  // with nobody submitting anything. (The trigger was a TypeError in buildTurnReport: SEA_UNIT_TYPES
  // is a Set and was being called with .includes.)
  let _turnCommitted = false;
  let G: TheWorldAsTheShellSavesIt;
  let seed: number | null = null; // the turn's seed, once drawn (below): returned on success, and from the catch
  let theWarnings: KcSafeHtml | string = ''; // what the save's check found and a turn not kept, in words (below), kept on screen after the refresh

  try {
    // 1. Load fresh data
    const { data: freshGame, error: gErr } = await thePagesDb.theTurnAsTheGameMasterRunsIt.thisGameEveryColumn(
      theGame.id,
    );
    const { data: freshPlayers, error: pErr } = await thePagesDb.theTurnAsTheGameMasterRunsIt.everyRealmOfThisGame(
      theGame.id,
    );
    if (gErr || pErr || !freshGame) {
      msg.innerHTML = kcHtml`<div class="msg-error">Could not load game: ${(gErr?.message ?? '') || pErr?.message}</div>`;
      return { ok: false, committed: false, error: 'could not load game' };
    }

    // Verify the turn hasn't already advanced (double-run protection)
    if (freshGame.turn !== expectedTurnToRun) {
      msg.innerHTML = kcHtml`<div class="msg-error">⚠ Turn mismatch: expected Turn ${expectedTurnToRun} but game is now on Turn ${freshGame.turn}. The turn may have already been run. Reload the page.</div>`;
      return { ok: false, committed: false, conflict: true, error: 'turn mismatch' };
    }

    // 1b. THE STOP: the save upgraded and checked on a copy, before anything changes
    // (src/engine/saves/the-saves-check-before-a-turn-and-the-known-leaks-it-lets-through.ts). A place the check names
    // that isn't on its short known list (the Parked leaks of a battle's marks) stops the turn here: nothing is written,
    // the orders stay in, and the message names each place by its path and kind, never a value. A known place lets the
    // turn run, and the GM is told below, as the GM's log tells it. The copy draws none of the page's dice.
    const theStop = whatTheSavesCheckFindsBeforeTheTurn(freshGame.game_state).placesThatStopTheTurn;
    if (theStop.length) {
      msg.innerHTML = kcHtml`<div class="msg-error">⚠ Turn ${expectedTurnToRun}: ${whyTheSavesCheckStoppedTheTurnInWords(theStop)}<br><small>Nothing was changed, and the orders are still in.</small></div>`;
      return { ok: false, committed: false, conflict: false, error: whyTheSavesCheckStoppedTheTurnInWords(theStop) };
    }

    // 2a. Snapshot the orders, then clear them in the database — ONCE, here, before the save is upgraded
    // and the orders are merged. The upgrades and the merge below only change this run's copy
    // in memory, so nothing but a failure notices that the clear comes first; and the clear has to come
    // before them, because they are engine work and the engine runs as one step (resolveTurn) with no
    // database writes inside it. Not after resolution: a second GM tab could then wipe the
    // NEXT turn's orders, every realm would read "orders in" while the turn ran, and a late declaration
    // or concession would be lost.
    // The snapshot carries each row's ORIGINAL orders_submitted flag, so a failed run puts a merely
    // SAVED DRAFT back as a draft, never as a submitted turn.
    const realmsLoaded = theRealmsAsLoaded(freshPlayers);
    ordersSnapshot = realmsLoaded
      .filter((p) => p.user_id && p.orders)
      .map((p) => ({ id: p.id, orders: p.orders, submitted: Boolean(asItsGuardReadsIt(p.orders_submitted)) }));
    const { error: clearErr } = await thePagesDb.theTurnAsTheGameMasterRunsIt.clearTheOrdersOfEveryRealmOfThisGame(
      theGame.id,
    );
    if (clearErr) {
      // Nothing was cleared (one update, all or nothing), so nothing needs putting back. Stop before the
      // turn runs: a turn saved over orders still marked "in" would let the watcher run the next turn at
      // once.
      msg.innerHTML = kcHtml`<div class="msg-error">Could not start Turn ${expectedTurnToRun}: the submitted orders could not be cleared (${clearErr.message}). Nothing was changed, and the orders are still in. Try again.</div>`;
      return { ok: false, committed: false, conflict: false, error: 'could not clear orders' };
    }
    _ordersCleared = true;

    // The turn itself (src/engine/run-turn.ts): resolveTurn brings the save up to date, merges the orders and resolves
    // the turn, with no database and no screen. It is synchronous, between the clear and the save.
    const playersWithOrders = realmsLoaded.filter((p) => p.user_id && p.orders).length;
    msg.innerHTML = kcHtml`<div class="msg-info">⏳ Loaded orders from ${playersWithOrders} player${playersWithOrders !== 1 ? 's' : ''}. Resolving 5 phases…</div>`;
    msg.innerHTML = kcHtml`<div class="msg-info">⏳ Resolving 5 phases…</div>`;
    // ── THE TURN'S DICE ────
    // Each turn plays from its own seed: one number drawn from the page's dice, as a 32-bit integer (kcRngStream reads
    // 0 as 1, so 0 becomes 1 here and the seed returned is the one that played). resolveTurn takes the seed and lends
    // itself the dice made from it (src/engine/run-turn.ts), and lends them again to the Spy-stealth step, whose rolls
    // are the turn's too; it gives the page its own dice back after each, so the turn's are never lent across an
    // await, and nothing else the page runs meanwhile (another game's turn, the watcher) draws from them. The reports
    // draw no dice. runTurn returns the seed.
    seed = Math.floor(kcRng() * 2 ** 32) || 1;
    const playedFrom = whatThisTurnIsPlayedFrom(freshGame.game_state, realmsLoaded); // for the turn's record
    // The seats: only the league's set-up hands the page each bot realm's weights, under
    // THE_NAME_THE_LEAGUE_HANDS_THE_PAGE_THE_SEATS_UNDER, as a test hands it its database; a live page has none, so the
    // shell calls resolveTurn without seats and its bots play the newest weights. Only plain data is taken.
    const theSeats = theSeatsAsPlainData(Reflect.get(globalThis, THE_NAME_THE_LEAGUE_HANDS_THE_PAGE_THE_SEATS_UNDER));
    const resolved =
      theSeats === undefined
        ? resolveTurn(freshGame.game_state, realmsLoaded, expectedTurnToRun, seed)
        : resolveTurn(freshGame.game_state, realmsLoaded, expectedTurnToRun, seed, theSeats);

    // 9. Save updated game state
    msg.innerHTML = kcHtml`<div class="msg-info">⏳ Saving game state…</div>`;
    G = theWorldTheTurnLeft(resolved.state);
    // Turn-running clock: stamp the run and, in deadline mode, schedule the next fixed-clock deadline
    // from now
    // (an early "all orders in" run also resets the clock, so the next deadline is always relative to the last run).
    {
      const _tm = normalizeTurnMode(G.turnMode);
      _tm.turnRanAt = kcClock.date().toISOString();
      _tm.nextDeadlineAt = _tm.mode === 'deadline' ? computeNextDeadline(_tm, kcClock.date()) : null;
      G.turnMode = _tm;
    }
    // Conditional save (.eq turn): if another GM tab / device already advanced this turn, 0 rows
    // match and we abort WITHOUT restoring orders (the other run consumed them) — the double-run
    // guard for automatic modes.
    // The turn's record goes with the save, in one step (saveTheTurnAndKeepIt, above): a turn that can't be kept is
    // saved all the same, and the GM is told.
    const theRecord = await theRecordOfThisTurn(playedFrom, seed, runningBuildStamp(), resolved.state);
    _saveSent = true;
    const theSave = await saveTheTurnAndKeepIt(
      theGame.id,
      expectedTurnToRun,
      {
        game_state: JSON.stringify(G),
        ...metaPatch(G),
        // Victory (#7): no turn limit. The game is complete only when decided by the Reckoning or by
        // elimination (G.gameOver). max_turns is retained only as an optional GM hard-backstop below.
        status:
          G.gameOver || (G.maxTurns && G.maxTurns > 0 && G.turn > G.maxTurns && G.maxTurnsHardStop)
            ? 'complete'
            : 'active',
      },
      theRecord,
    );
    if (theSave === 'moved_on') {
      _saveConflict = true;
      throw new Error(
        `Turn ${String(expectedTurnToRun)} was already run elsewhere (another GM tab or device) — this run was discarded.`,
      );
    }
    _turnCommitted = true; // from here on the turn is resolved and saved: never put the orders back

    // 10. Generate and push new turn reports to each player
    msg.innerHTML = kcHtml`<div class="msg-info">⏳ Generating turn reports…</div>`;
    // The Spy stealth is rolled first, on the working copy (an engine step); then the views build the reports
    // from what the turn hands over for them, writing nothing.
    resolved.spyStealthAndInvisibilityStampedForTheReports();
    const { reports, tel, gmLog } = buildReports(resolved.whatTheReportsRead());
    const reportErrors: string[] = [];
    for (const { gp, report } of reports) {
      const theReportStamped: { engineStamp: string | null } = report;
      theReportStamped.engineStamp = runningBuildStamp(); // which GM build wrote it: the page's to know, not the engine's
      const { error: rErr } = await thePagesDb.theTurnAsTheGameMasterRunsIt.giveThisRealmItsTurnReport(
        theLoadedRowOf(realmsLoaded, gp).id,
        JSON.stringify(report),
      );
      if (rErr) reportErrors.push(String(gp.player_index) + ': ' + rErr.message);

      // Save a per-player snapshot of this report so the player portal can render the correct MAP and
      // chronicle for this turn later. Keyed by the RESOLVED turn number (G.turn-1), matching the
      // "Turn N results" the player sees. Stored as a separate turn_logs row
      // (player_index = this player) — the GM full log uses player_index = -1.
      // The snapshot also keeps the orders the realm gave for the turn just run, as its row held them (sent, or a
      // draft the turn played), so the player portal can show a past turn's orders read only (R-514): the realm's own
      // row is cleared each turn. They were given while the realm read the report before this one, which is where the
      // portal shows them. A realm that gave none has none there, which reads "no orders were sent"; a snapshot written
      // before the orders were kept has no such field at all.
      try {
        const theRealmsRow = theLoadedRowOf(realmsLoaded, gp).id;
        const given = ordersSnapshot.find((snap) => snap.id === theRealmsRow)?.orders;
        await thePagesDb.theTurnAsTheGameMasterRunsIt.writeThisLog({
          game_id: theGame.id,
          player_index: gp.player_index,
          turn: G.turn - 1,
          entries: theListOrObjectAsJsonWritesIt({ ...report, ordersGiven: given ?? null }),
        });
      } catch {
        /* snapshot is best-effort — never block the turn on it */
      }
    }

    // 11. Save full log to turn_logs table: the turn's lines in words, as the views wrote them, in the form
    // the GM log is stored in.
    await thePagesDb.theTurnAsTheGameMasterRunsIt.writeThisLog({
      game_id: theGame.id,
      player_index: -1, // -1 = full GM log
      turn: G.turn - 1,
      entries: theListOrObjectAsJsonWritesIt(gmLog),
    });

    // 12. TELEMETRY (2026-09-25): one turn_events row per realm, and game_results when the game ended.
    // Best-effort: a failure is shown on the game list, never thrown, and the turn is already saved.
    try {
      await writeTurnTelemetry(tel.gs, theGame, realmsLoaded, tel.collected, G.turn - 1);
    } catch (_te) {
      _kcTelLastErr = theTelemetrysFailureInWords(_te);
      console.warn('telemetry:', _te);
    }

    // Orders and flags already cleared in step 2a, before the save was upgraded

    // What the save's check found: after the stop (above), only known places, on which the turn ran
    // as the save was; the GM is told here as in the GM's log, each place by its path and kind, never a value.
    const theSavesCheck = resolved.whereTheSaveDiffersFromThisBuildsSchema.length
      ? kcHtml`<div class="msg-error">⚠ ${whatTheSavesCheckFoundInWords(resolved.whereTheSaveDiffersFromThisBuildsSchema)}</div>`
      : '';
    const kept = theSave === 'kept';
    theWarnings = kept
      ? theSavesCheck
      : kcHtml`<div class="msg-error">⚠ Turn ${G.turn - 1} ran, but was not kept: it can't be opened or played again later. The game goes on as usual.</div>${theSavesCheck}`;
    if (reportErrors.length > 0) {
      msg.innerHTML = kcHtml`<div class="msg-error">Turn resolved but some reports failed: ${reportErrors.join('; ')}</div>${theWarnings}`;
    } else {
      msg.innerHTML = kcHtml`<div class="msg-success">
      ✅ Turn ${G.turn - 1} resolved! New turn reports pushed to ${reports.length} players.<br>
      <strong>Turn ${G.turn} is now open for orders.</strong> 
      ${G.gameOver ? kcHtml`<strong>Game is complete!</strong>` : ''}
      ${kept ? kcHtml`<br>Turn ${G.turn - 1} was kept.` : ''}
    </div>${theWarnings}`;
    }
  } catch (e) {
    // Every failure from the load to the save ends here, and only ONE kind puts the orders
    // back. _saveConflict: another tab resolved this turn, nothing here was changed.
    // _turnCommitted: THIS run resolved and saved the turn, then something after the save failed —
    // the turn stands, the orders belonged to it and are spent, and re-arming them would make the
    // auto-turn watcher resolve the following turn on them a minute later (see the runaway-turn
    // guard above). Not yet _ordersCleared: the run stopped before it touched anything. Otherwise:
    // resolution failed before anything was saved, so the orders are genuinely unspent and go back
    // exactly as they were.
    console.error('runTurn error:', e);
    // A save that answered with an error (or never answered) may still have landed: a request can
    // time out after the database committed it. So before anything is put back, read the game's turn
    // again. Moved on: the save went through, the turn counts as committed and its orders stay spent.
    // Can't be read: put nothing back either, since orders restored onto a saved turn would set every
    // realm to "orders in" and the watcher would run the next turn on them at once.
    let _savedAnyway = false,
      _saveUnknown = false;
    if (_saveSent && !_turnCommitted && !_saveConflict) {
      let _turnNow: number | null = null;
      try {
        const { data: _g, error: _gErr } = await thePagesDb.theTurnAsTheGameMasterRunsIt.theTurnOfThisGameIfItIsThere(
          theGame.id,
        );
        if (!_gErr && _g) _turnNow = _g.turn;
      } catch {
        /* unknown: handled below */
      }
      if (_turnNow == null) _saveUnknown = true;
      else if (_turnNow !== expectedTurnToRun) {
        _turnCommitted = true;
        _savedAnyway = true;
      }
    }
    // Restore orders to DB so players don't lose their submissions — unless another run already
    // consumed them, or this run already committed the turn they belonged to.
    let _restoreFailed = false;
    if (_ordersCleared && !_saveConflict && !_turnCommitted && !_saveUnknown && ordersSnapshot.length > 0) {
      try {
        const _res = await Promise.all(
          ordersSnapshot.map((snap) =>
            thePagesDb.theTurnAsTheGameMasterRunsIt.putBackThisRealmsOrders(snap.id, snap.orders, snap.submitted),
          ),
        );
        _restoreFailed = _res.some((r) => asItsGuardReadsIt(r) && r.error);
      } catch {
        _restoreFailed = true;
      }
    }
    const _why = _saveConflict
      ? 'Nothing was changed by this run.'
      : _savedAnyway
        ? `The save answered with an error, but the game has moved on: Turn ${String(expectedTurnToRun)} WAS saved. The orders for that turn are spent and have not been restored. No turn reports were sent; re-push reports or check the browser console (F12).`
        : _turnCommitted
          ? `Turn ${String(expectedTurnToRun)} WAS resolved and saved — the failure came after the save, while writing reports. The orders for that turn are spent and have not been restored. Players may be missing this turn's report; re-push reports or check the browser console (F12).`
          : _saveUnknown
            ? `The save may or may not have gone through, and the game could not be read again to tell. The orders have NOT been restored, so the turn can't run twice. Reload the page: if the game is on Turn ${String(expectedTurnToRun + 1)}, the turn was saved; if it is still on Turn ${String(expectedTurnToRun)}, ask the players to send their orders again.`
            : !_ordersCleared
              ? 'Nothing was changed by this run.'
              : _restoreFailed
                ? 'Check browser console (F12) for full details. The orders could NOT all be restored: ask the players to send theirs again.'
                : 'Check browser console (F12) for full details. Your orders have been restored.';
    msg.innerHTML = kcHtml`<div class="msg-error">⚠ Resolution error: ${theField(e, 'message')}<br><small>${_why}</small></div>`;
    return { ok: false, committed: _turnCommitted, conflict: _saveConflict, error: theField(e, 'message'), seed };
  }

  // Refresh UI (only the game the GM is looking at; a watcher run of another game just refreshes
  // the list)
  if (viewing) {
    const theGameOpen = theGameOpenNow("set properties of null (setting 'turn')");
    theGameOpen.turn = G.turn;
    theGameOpen.status = G.gameOver ? 'complete' : 'active';
    // the refresh empties the message: the warnings (the save's check, a turn not kept) are shown again once it is done
    setTimeout(() => {
      void openGame(theGameOpenNow("read properties of null (reading 'id')").id).then(() => {
        const shown = document.getElementById('detail-msg');
        if (theWarnings && shown && !shown.innerHTML) shown.innerHTML = String(theWarnings);
      });
    }, 2000);
  } else if (auto && document.getElementById('sec-games')?.classList.contains('section-active')) {
    void loadGames();
  }
  return { ok: true, committed: true, turn: G.turn, seed };
}
