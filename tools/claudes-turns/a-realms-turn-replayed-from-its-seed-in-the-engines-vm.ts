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
// it, only its hash (R-043, BOT-C6).
// A game is recorded turn by turn (B-17ak2, BOT-C5): for the realm a person plays, each turn's orders as sent, the
// choices they were sent from with each hero's name, and a line saying why; the matrix's scripted orders are kept the
// same way for the turns nobody gave. Given a recording, the replay sends its orders for those turns instead of the
// scripted ones (a-played-game-recorded-turn-by-turn-and-replayed-exactly.ts).
import {
  newWorldOf,
  PAGE_DRAWS_AS_IT_LOADS,
  setupsOf,
  slotRowsJsonOf,
  stampedAsTheShellSaves,
} from '../../tests/lib/matrix-game.ts';
import { scenarioInTheVm } from '../../tests/lib/scenario-in-the-vm.ts';
import { playHash, proseHash } from '../the-seeded-games-their-setup-and-their-figures/hash.ts';
import { matrix, type GameSpec } from '../the-seeded-games-their-setup-and-their-figures/matrix.ts';
import { scriptedChoices, type Plan, type State } from '../the-seeded-games-their-setup-and-their-figures/scripted.ts';
import { theOrdersThePlayerPortalSends } from '../the-seeded-games-their-setup-and-their-figures/the-orders-the-player-portal-sends.ts';
import { OrdersARealmSubmitsSchema, type OrdersARealmSubmits } from '../../src/schemas/orders-a-realm-submits.ts';
import type {
  StateTheFormReads,
  WhatTheRealmChose,
} from '../../src/schemas/what-a-realm-chooses-in-the-orders-form-and-the-parts-of-the-saved-state-the-form-reads.ts';
import type { AnOrdersFile } from './an-orders-file-checked-as-the-player-portals-form-would.ts';

/** One turn of the realm a person plays, as a recording keeps it: the orders the turn played, as the player portal
 *  sends them; the choices they were built from, with each hero's name beside his id; and a line saying why. */
export interface ARecordedTurn {
  turn: number;
  reason: string;
  chose: AnOrdersFile;
  sent: unknown;
}

/** The saved game's hash, its play and its words apart (tools/the-seeded-games-their-setup-and-their-figures/hash.ts): a replay that ends on the same hash
 *  ended on the same game. */
export function theSavedGamesHash(state: string): string {
  const parsed: unknown = JSON.parse(state);
  return `${playHash(parsed)}/${proseHash(parsed)}`;
}

/** Each hero the choices name, by id, with his name in the game (a hire card's id names no hero yet). */
export function theNamesOfTheHeroesChosenFor(S: State, chose: WhatTheRealmChose): Record<string, string> {
  const ids = new Set([...Object.keys(chose.orders), ...Object.keys(chose.plans), ...Object.keys(chose.heirPoints)]);
  const names: Record<string, string> = {};
  for (const id of [...ids].sort((a, b) => Number(a) - Number(b))) {
    const name = S.characters.find((c) => String(c.id) === id)?.name;
    if (name !== undefined) names[id] = name;
  }
  return names;
}

/** Why the matrix's scripted realm gave its orders, in a line. */
function theScriptedRealmsReason(chose: WhatTheRealmChose, plan: Plan): string {
  const ordered = Object.values(chose.orders).filter((phases) => phases.some((o) => o !== null)).length;
  const parts = [`the matrix's scripted realm, a stand-in: ${String(ordered)} heroes given an order`];
  if (plan.chaser) parts.push(`hero ${String(plan.chaser.heroId)} hunts hero ${String(plan.chaser.quarryId)}`);
  for (const [foe, stance] of Object.entries(chose.diplomacy)) parts.push(`${stance} of realm ${foe}`);
  return parts.join('; ');
}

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
 *  `recorded` (a recording's turns, from turn 1 on) gives the orders of the realm a person plays for the turns it
 *  holds, the scripted orders the rest; `played` is each turn that realm played before `turn`, as a recording keeps it;
 *  `misfits`, each recorded hero whose name is not his name in the replayed game, turn by turn; `savedGameHash`, the
 *  saved game's hash after the last turn played (the replay keeps the game itself to itself);
 *  for the realm a person plays (realm 0 of a scripted game), `playTheTurn(chose)` plays turn `turn` on its choices
 *  (B-17ak1): the payload built from them as the player portal's form builds it (theOrdersThePlayerPortalSends, held
 *  to the portal by its page test), parsed as the payload a realm submits, sent through the realm's slot row as the
 *  matrix's scripted orders are; it returns the payload and what the realm reads for the next turn. Once only. */
export function aReplayedGame(
  spec: GameSpec,
  realm: number,
  turn: number,
  recorded: readonly ARecordedTurn[] = [],
): {
  read: ARealmsTurnAsItReadsIt;
  played: ARecordedTurn[];
  misfits: string[];
  savedGameHash: string;
  playTheTurn: (chose: WhatTheRealmChose) => {
    payload: OrdersARealmSubmits;
    next: ARealmsTurnAsItReadsIt;
    savedGameHash: string;
  };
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
  const person = setupsOf(spec).find((s) => !s.isBot)?.id;
  const personsTurns: ARecordedTurn[] = [];
  const misfits: string[] = [];
  /** The orders the realm a person plays sends for turn `t`: the recording's, else the matrix's scripted ones. */
  const thePersonsOrders = (t: number): unknown => {
    if (person === undefined) return undefined;
    const S = JSON.parse(state) as State;
    const kept = recorded[t - 1];
    if (kept) {
      if (kept.turn !== t) throw new Error(`the recording's turn ${String(t)} says it is turn ${String(kept.turn)}`);
      for (const [id, name] of Object.entries(kept.chose.names)) {
        const hero = S.characters.find((c) => String(c.id) === id);
        if (hero?.name !== name)
          misfits.push(
            `turn ${String(t)}: the recording names hero ${id} ${name}, but ${hero ? `he is ${String(hero.name)}` : 'the game has no such hero'}`,
          );
      }
      personsTurns.push(kept);
      return kept.sent;
    }
    const { chose, plan } = scriptedChoices(S, person, t);
    const sent = theOrdersThePlayerPortalSends(S, person, t, chose);
    const names = theNamesOfTheHeroesChosenFor(S, chose);
    personsTurns.push({ turn: t, reason: theScriptedRealmsReason(chose, plan), chose: { names, ...chose }, sent });
    return sent;
  };
  /** Plays the turn the state is at, on the matrix's orders or on `sent` for the realm a person plays. */
  const playOne = (sent?: unknown) => {
    const before = JSON.parse(state) as { turn: number };
    sc.W.eval('globalThis.__kcViews={}');
    const rows = JSON.parse(
      slotRowsJsonOf(spec, state, before.turn, sent ?? thePersonsOrders(before.turn)),
    ) as unknown[];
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
  const savedGameHash = theSavedGamesHash(state);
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
  let turnPlayed = false;
  const playTheTurn = (chose: WhatTheRealmChose) => {
    if (setup.isBot)
      throw new Error(
        `realm ${String(realm)} of ${spec.id} is a bot's: only realm 0 of a scripted game takes an orders file`,
      );
    if (turnPlayed) throw new Error('the turn is played already');
    turnPlayed = true;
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
    return { payload, next, savedGameHash: theSavedGamesHash(state) };
  };
  return { read, played: personsTurns, misfits, savedGameHash, playTheTurn };
}
