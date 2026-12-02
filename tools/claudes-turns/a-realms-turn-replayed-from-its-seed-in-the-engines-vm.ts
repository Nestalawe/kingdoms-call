// A realm's turn replayed from its seed (B-17aj, BOT-C1): a balance matrix game played in the engine's bare vm (no
// page), as tools/balance/every-realm.ts plays it, up to the turn before the one asked for. What comes out is what the
// realm reads to give its orders for that turn: the report the last turn wrote for it, and the view of the world the
// report was built from (playerView's output, caught in the vm as buildReports hands it over: nothing in the engine is
// changed). For a bot realm the tool plays the asked turn too, and keeps the orders the realm gave on it (from the turn's
// statistics, as the telemetry keeps them) and what the bots wrote of their own choices (B-17b's record): the record
// opens where a page asks for it (`window.__botChoices`, src/engine/bots/economy.ts), so for that one turn the vm is
// given a window holding only the list. The report and the view are caught a turn earlier, so neither can depend on it.
// For the realm a person plays, the asked turn can then be played on an orders file's choices (B-17ak1, BOT-C2), and
// the next turn's report and view caught the same way. The replay's saved state stays in memory: nothing here returns
// it (R-043, BOT-C6).
import {
  newWorldOf,
  PAGE_DRAWS_AS_IT_LOADS,
  setupsOf,
  slotRowsJsonOf,
  stampedAsTheShellSaves,
} from '../../tests/lib/matrix-game.ts';
import { scenarioInTheVm } from '../../tests/lib/scenario-in-the-vm.ts';
import { matrix, type GameSpec } from '../balance/matrix.ts';
import { theOrdersThePlayerPortalSends } from '../balance/the-orders-the-player-portal-sends.ts';
import { OrdersARealmSubmitsSchema, type OrdersARealmSubmits } from '../../src/schemas/orders-a-realm-submits.ts';
import type {
  StateTheFormReads,
  WhatTheRealmChose,
} from '../../src/schemas/what-a-realm-chooses-in-the-orders-form-and-the-parts-of-the-saved-state-the-form-reads.ts';

/** What a realm reads for its orders of one turn, from a replayed game: never the saved state. */
export interface ARealmsTurnAsItReadsIt {
  game: string;
  seed: number;
  realm: number;
  turn: number;
  /** Whether the realm is a bot's (every realm of a 'bots' game; all but realm 0 of a 'scripted' one). */
  isBot: boolean;
  /** The report the turn before wrote for the realm, as the realm's slot holds it. */
  report: Record<string, unknown>;
  /** What the realm may see of the world after the turn before (playerView's output, before the report reads it). */
  view: Record<string, unknown>;
  /** For a bot realm: the orders it gave on the asked turn, as the turn's statistics keep them (each hero's five
   *  phases and the plans), and what the bots kept of its choices (B-17b's record); null for another realm. */
  theOrdersTheBotGave: unknown;
  theBotsRecord: unknown;
  /** How long the replay took, in milliseconds. */
  ms: number;
}

/** The matrix's game `id` (set A, then set B), its seed replaced by `seed` when one is given (the same set-up, other
 *  dice). */
export function theGameToReplay(id: string, seed?: number): GameSpec {
  const spec = [...matrix('A'), ...matrix('B')].find((g) => g.id === id);
  if (!spec) throw new Error(`the balance matrix has no game ${id} (ids are bots-00 to bots-47, scripted-00 to -11)`);
  return seed === undefined ? spec : { ...spec, seed };
}

/** Replays `spec` from its seed up to turn `turn` - 1 and returns what realm `realm` reads for its orders of turn
 *  `turn` (2 or later: the first turn's report is written as the game is made, by no turn). */
export function aRealmsTurnReplayed(spec: GameSpec, realm: number, turn: number): ARealmsTurnAsItReadsIt {
  return aReplayedGame(spec, realm, turn).read;
}

/** A game replayed as aRealmsTurnReplayed replays it, held in memory: `read` is what the realm reads for turn `turn`;
 *  for the realm a person plays (realm 0 of a scripted game), `playTheTurn(chose)` plays turn `turn` on its choices
 *  (B-17ak1): the payload built from them as the player portal's form builds it (theOrdersThePlayerPortalSends, held
 *  to the portal by its page test), parsed as the payload a realm submits, sent through the realm's slot row as the
 *  matrix's scripted orders are; it returns the payload and what the realm reads for the next turn. Once only. */
export function aReplayedGame(
  spec: GameSpec,
  realm: number,
  turn: number,
): {
  read: ARealmsTurnAsItReadsIt;
  playTheTurn: (chose: WhatTheRealmChose) => { payload: OrdersARealmSubmits; next: ARealmsTurnAsItReadsIt };
} {
  const t0 = performance.now();
  const setup = setupsOf(spec)[realm];
  if (!setup) throw new Error(`${spec.id} has realms 0 to ${String(spec.realms - 1)}, not ${String(realm)}`);
  if (!Number.isInteger(turn) || turn < 2) throw new Error(`the turn must be 2 or later, not ${String(turn)}`);
  const sc = scenarioInTheVm({ seed: spec.seed });
  sc.reportEveryRealm();
  // playerView stood in, in the vm: each realm's view kept as buildReports hands it to the realm's report
  sc.W.eval(
    '{ const seeIt=playerView; globalThis.__kcViews={}; playerView=function(G,pi,...rest){ const v=seeIt(G,pi,...rest); globalThis.__kcViews[pi]=JSON.stringify(v); return v; }; }',
  );
  for (let i = 0; i < PAGE_DRAWS_AS_IT_LOADS; i++) sc.W.eval('kcRng()');
  let state = newWorldOf(sc.engine, spec);
  let report: Record<string, unknown> | null = null;
  let view: Record<string, unknown> | null = null;
  let theBotsRecord: unknown = null;
  let theOrdersTheBotGave: unknown = null;
  /** Plays the turn the state is at, on the matrix's orders or on `sent` for the realm a person plays. */
  const playOne = (sent?: OrdersARealmSubmits) => {
    const before = JSON.parse(state) as { turn: number };
    sc.W.eval('globalThis.__kcViews={}');
    const rows = JSON.parse(slotRowsJsonOf(spec, state, before.turn, sent)) as unknown[];
    const played = sc.play(state, rows, spec.seats);
    state = stampedAsTheShellSaves(JSON.stringify(played.S2));
    const seen = (sc.W.eval('globalThis.__kcViews') as Record<number, string | undefined>)[realm];
    return {
      played,
      report: played.reports[realm] ?? null,
      view: seen === undefined ? null : (JSON.parse(seen) as Record<string, unknown>),
    };
  };
  const lastTurn = setup.isBot ? turn : turn - 1;
  for (let t = 1; t <= lastTurn; t++) {
    const before = JSON.parse(state) as { gameOver?: unknown };
    if (before.gameOver) throw new Error(`${spec.id} ends before turn ${String(turn)} (at turn ${String(t)})`);
    const lastOne = t === lastTurn && setup.isBot;
    // the bots' record (B-17b) is kept only when asked, as the matrix's page half asks for it
    if (lastOne) sc.W.eval('globalThis.window={__botChoices:[]}');
    const one = playOne();
    if (t === turn - 1) ({ report, view } = one);
    if (lastOne) {
      const kept = JSON.parse(String(sc.W.eval('JSON.stringify(window.__botChoices)'))) as { realm?: number }[];
      theBotsRecord = kept.filter((r) => r.realm === realm);
      const { orders } = one.played.collected as { orders?: Record<string, unknown> };
      theOrdersTheBotGave = orders?.[String(realm)] ?? null;
    }
  }
  if (!report || !view) throw new Error(`no report or view for realm ${String(realm)} after turn ${String(turn - 1)}`);
  const read: ARealmsTurnAsItReadsIt = {
    game: spec.id,
    seed: spec.seed,
    realm,
    turn,
    isBot: setup.isBot,
    report,
    view,
    theOrdersTheBotGave,
    theBotsRecord,
    ms: Math.round(performance.now() - t0),
  };
  let played = false;
  const playTheTurn = (chose: WhatTheRealmChose) => {
    if (setup.isBot)
      throw new Error(
        `realm ${String(realm)} of ${spec.id} is a bot's: only realm 0 of a scripted game takes an orders file`,
      );
    if (played) throw new Error('the turn is played already');
    played = true;
    const t1 = performance.now();
    const S = JSON.parse(state) as StateTheFormReads & { gameOver?: unknown };
    if (S.gameOver) throw new Error(`${spec.id} ends before turn ${String(turn)}`);
    const payload = OrdersARealmSubmitsSchema.parse(theOrdersThePlayerPortalSends(S, realm, turn, chose));
    const one = playOne(payload);
    if (!one.report || !one.view)
      throw new Error(`no report or view for realm ${String(realm)} after turn ${String(turn)}`);
    const next: ARealmsTurnAsItReadsIt = {
      ...read,
      turn: turn + 1,
      report: one.report,
      view: one.view,
      ms: Math.round(performance.now() - t1),
    };
    return { payload, next };
  };
  return { read, playTheTurn };
}
