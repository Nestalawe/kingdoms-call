// The league's outside seats (B-17ai, BOT-L8): besides the two bot versions it judges, a league may seat a realm no
// bot version plays, so a version is judged against more than copies of itself. A seat is named in one of three ways:
// - a bot version: a weights file, or `newest` (league-run.ts's --old and --new take only this kind);
// - `scripted`: the balance matrix's scripted realm (tools/the-seeded-games-their-setup-and-their-figures/scripted.ts, `scriptedOrders`) takes realm 0 of
//   every deal. It reads the whole saved game, not only what its realm may see, so it is a fixed opponent, never a
//   model of a player;
// - `recording <file>`: a game recorded turn by turn (B-17ak2) takes the realm it holds in its own game (its matrix
//   game and its seed), and the league adds that game as one more deal. On turn 1 its orders are sent as recorded: the
//   world is made from the seed alone, so nothing yet differs from the recorded game. From turn 2 each recorded order
//   is given to the player portal's booted form on the realm's report (B-17ak1's judging: nothing here copies the
//   form's rules), and an order the changed game no longer allows is played as Defend and counted (Claude's tools'
//   fork 3, option 1). Past its last turn the realm Defends with every hero, so the game still runs to its end and its
//   figures at turns 10 and 20 and its winner are read as in every other deal.
// An outside seat plays the same in both games of a deal; the bot versions swap seats between them as ever, so with
// one version on both sides the league still comes out exactly even. No outside realm's figures count for either
// version; the report gives the share of recorded orders refused beside the verdict.
// What doesn't need the vm or the page is here, so the tests reach it without the engine's loader.
import type { OrdersARealmSubmits, PhaseOrder } from '../../src/schemas/orders-a-realm-submits.ts';
import {
  theHeroesRefused,
  thePhasesRefused,
  type AnOrdersFile,
  type ARefusal,
} from '../claudes-turns/an-orders-file-checked-as-the-player-portals-form-would.ts';
import type { TheFormsVerdict } from '../claudes-turns/the-orders-the-booted-form-offers-a-realms-heroes.ts';

/** A seat of the league, as named on its command line. */
export type ALeagueSeat =
  { kind: 'a bot version'; named: string } | { kind: 'scripted' } | { kind: 'recording'; file: string };

/** The seat `text` names: `scripted`, `recording <file>`, or else a bot version (a weights file, or `newest`). */
export function theSeatNamed(text: string): ALeagueSeat {
  const named = text.trim();
  if (named === 'scripted') return { kind: 'scripted' };
  if (named === 'recording' || named.startsWith('recording ')) {
    const file = named.slice('recording'.length).trim();
    if (!file) throw new Error('a recording seat names its file: "recording <file>"');
    return { kind: 'recording', file };
  }
  if (!named) throw new Error('a seat is a weights file, `newest`, `scripted` or "recording <file>"');
  return { kind: 'a bot version', named };
}

/** The phase the turn plays for a phase left unchosen, as the player portal sends it. */
export const DEFEND: PhaseOrder = { action: 'Defend', target: '', extra: '', desc: 'Defend' };

/** One recorded turn as the league reads it: the choices (with each hero's name) and the payload sent. */
export interface ARecordedTurnTheLeaguePlays {
  turn: number;
  chose: AnOrdersFile;
  sent: unknown;
}

/** What a recorded turn plays in a changed game: the payload sent, the orders the recording gave that turn, and those
 *  the game no longer allows (each played as Defend, or dropped with its hero when he is no longer the realm's). */
export interface ARecordedTurnAsTheChangedGameAllowsIt {
  sent: OrdersARealmSubmits;
  orders: number;
  refused: ARefusal[];
  refusedOrders: number;
}

/** The orders a recorded turn's choices give: each phase chosen, of each hero. */
const theOrdersGiven = (chose: AnOrdersFile, ids?: ReadonlySet<string>): number =>
  Object.entries(chose.orders)
    .filter(([id]) => !ids || ids.has(id))
    .reduce((n, [, phases]) => n + phases.filter((o) => o !== null).length, 0);

/** A hero the report lists as the realm's and alive. */
function isTheRealmsLivingHero(report: Record<string, unknown>, id: string): boolean {
  const heroes = Array.isArray(report['characters']) ? (report['characters'] as Record<string, unknown>[]) : [];
  return heroes.some((c) => String(c['id']) === id && c['alive'] !== false);
}

/** A recorded turn checked against the realm's report on the booted form (`form.judge`, B-17ak1) and played as the
 *  changed game allows: each phase the form refuses is sent as Defend; a hero refused whole (no longer the realm's,
 *  fallen, or his id now another man's) gives no order: one who is still the realm's Defends in every phase, keeping
 *  the plan for a fight the recording sent; any other is left out with his plan and an heir's points. The orders the
 *  form takes are sent as recorded. A hero hired, raised or charmed this turn (`hired_…`, `resurrect_…`, `charm_…`) is
 *  sent as recorded: the turn's merge judges his orders when he lands. */
export async function aRecordedTurnAsTheChangedGameAllowsIt(
  form: {
    judge: (
      report: Record<string, unknown>,
      turn: number,
      orders: AnOrdersFile['orders'],
    ) => Promise<Record<string, TheFormsVerdict[]>>;
  },
  report: Record<string, unknown>,
  recorded: ARecordedTurnTheLeaguePlays,
): Promise<ARecordedTurnAsTheChangedGameAllowsIt> {
  const { chose, turn } = recorded;
  const sent = structuredClone(recorded.sent) as OrdersARealmSubmits;
  const heroes = theHeroesRefused(report, chose).filter((r) => !/^(hired|resurrect|charm)_/.test(r.hero));
  const out = new Set(heroes.map((r) => r.hero));
  const asked = Object.fromEntries(
    Object.entries(chose.orders).filter(([id]) => !out.has(id) && !/^(hired|resurrect|charm)_/.test(id)),
  );
  const verdicts = await form.judge(report, turn, asked);
  // only what the form refuses: an order it takes is sent as recorded, so the copy's gaps (KD-599) don't matter here
  const phases = thePhasesRefused(chose, verdicts).filter(
    (r) => r.phase !== undefined && verdicts[r.hero]?.[r.phase] !== 'taken',
  );
  const gone = new Set([...out].filter((id) => !isTheRealmsLivingHero(report, id)));
  const without = <T>(rec: Record<string, T>) =>
    Object.fromEntries(Object.entries(rec).filter(([id]) => !gone.has(id)));
  sent.orders = without(sent.orders);
  sent.encounterPlans = without(sent.encounterPlans);
  if (sent.kingSkills) sent.kingSkills = without(sent.kingSkills);
  for (const id of out) if (!gone.has(id)) sent.orders[id] = [DEFEND, DEFEND, DEFEND, DEFEND, DEFEND];
  for (const r of phases) {
    const theirs = sent.orders[r.hero];
    if (theirs && r.phase !== undefined) theirs[r.phase] = DEFEND;
  }
  return {
    sent,
    orders: theOrdersGiven(chose),
    refused: [...heroes, ...phases],
    refusedOrders: theOrdersGiven(chose, out) + phases.length,
  };
}

/** The orders a recording's realm sends past its last turn: every hero the report lists as the realm's, alive,
 *  Defends in all five phases; no plan, stance or heir's points is changed. */
export function theOrdersPastARecordingsLastTurn(report: Record<string, unknown>, turn: number): OrdersARealmSubmits {
  const heroes = Array.isArray(report['characters']) ? (report['characters'] as Record<string, unknown>[]) : [];
  const orders: OrdersARealmSubmits['orders'] = {};
  for (const c of heroes) {
    const id = c['id'];
    if (c['alive'] !== false && (typeof id === 'number' || typeof id === 'string'))
      orders[String(id)] = [DEFEND, DEFEND, DEFEND, DEFEND, DEFEND];
  }
  return { orders, encounterPlans: {}, forTurn: turn, diplomacy: {} };
}

/** A recorded realm's orders for each turn, given what its realm read after the turn before (no report on turn 1):
 *  the payload, and what the league reports of the seat when the game is done. */
export interface ARecordedRealmsOrders {
  realm: number;
  ordersFor(turn: number, report: Record<string, unknown> | null): Promise<unknown>;
  whatItDid(): AnOutsideSeatsGame;
}

/** What judges a recorded turn: the booted form's `judge` (league-worker.ts boots one a worker, at its first need). */
type AJudge = Parameters<typeof aRecordedTurnAsTheChangedGameAllowsIt>[0];

/** A recording's realm in one league game, turn by turn: on turn 1 its orders as recorded (the world is made from the
 *  seed alone, so it is the recorded game's own), and the form isn't asked; from turn 2 each recorded turn as the
 *  form allows it on the realm's report; past the recording's last turn every hero Defends. It counts the orders
 *  recorded, those refused and the turns past its last, for the report. */
export function theRecordedRealmsOrders(
  recording: { realm: number; turns: readonly ARecordedTurnTheLeaguePlays[] },
  file: string,
  theForm: () => Promise<AJudge>,
): ARecordedRealmsOrders {
  let orders = 0;
  let refusedOrders = 0;
  let turnsPastItsLast = 0;
  return {
    realm: recording.realm,
    async ordersFor(turn, report) {
      const kept = recording.turns[turn - 1];
      if (kept && turn === 1) {
        orders += theOrdersGiven(kept.chose);
        return kept.sent;
      }
      if (!report)
        throw new Error(`the recorded realm ${String(recording.realm)} has no report for turn ${String(turn)}`);
      if (!kept) {
        turnsPastItsLast++;
        return theOrdersPastARecordingsLastTurn(report, turn);
      }
      const played = await aRecordedTurnAsTheChangedGameAllowsIt(await theForm(), report, kept);
      orders += played.orders;
      refusedOrders += played.refusedOrders;
      return played.sent;
    },
    whatItDid: () => ({ seat: 'recording', realm: recording.realm, file, orders, refusedOrders, turnsPastItsLast }),
  };
}

/** What an outside seat did in one league game: which seat, its realm, and for a recording the orders it gave on the
 *  turns it holds, those refused as the changed game no longer allows them, and the turns played past its last. */
export interface AnOutsideSeatsGame {
  seat: 'scripted' | 'recording';
  realm: number;
  file?: string;
  orders?: number;
  refusedOrders?: number;
  turnsPastItsLast?: number;
}

/** Each outside seat summed over the league's games: its games, and for a recording its orders and the refused. */
export interface AnOutsideSeatInTheLeague {
  seat: 'scripted' | 'recording';
  file?: string;
  games: number;
  orders: number;
  refusedOrders: number;
  turnsPastItsLast: number;
}

/** The outside seats of the league's games, each summed (a recording by its file), in the order first met. */
export function theOutsideSeatsOfTheLeague(
  games: readonly { outside?: AnOutsideSeatsGame | undefined }[],
): AnOutsideSeatInTheLeague[] {
  const seats = new Map<string, AnOutsideSeatInTheLeague>();
  for (const { outside } of games) {
    if (!outside) continue;
    const key = `${outside.seat} ${outside.file ?? ''}`;
    const s = seats.get(key) ?? {
      seat: outside.seat,
      ...(outside.file === undefined ? {} : { file: outside.file }),
      games: 0,
      orders: 0,
      refusedOrders: 0,
      turnsPastItsLast: 0,
    };
    s.games++;
    s.orders += outside.orders ?? 0;
    s.refusedOrders += outside.refusedOrders ?? 0;
    s.turnsPastItsLast += outside.turnsPastItsLast ?? 0;
    seats.set(key, s);
  }
  return [...seats.values()];
}

/** The report's lines on the outside seats, beside its verdict: none when the league seated none. */
export function theOutsideSeatsInLines(seats: readonly AnOutsideSeatInTheLeague[]): string[] {
  return seats.map((s) =>
    s.seat === 'scripted'
      ? `- The scripted realm held realm 0 in ${String(s.games)} games. It reads the whole saved game, not only what its realm may see: a fixed opponent, not a model of a player. Its realms count for neither version.`
      : `- The recording ${s.file ?? ''} held its realm in ${String(s.games)} games, playing ${String(s.orders)} recorded orders in all (each game plays them afresh): the changed game no longer allowed ${String(s.refusedOrders)} (${s.orders ? String(Math.round((100 * s.refusedOrders) / s.orders)) : '-'} in 100), each played as Defend; past its last turn it Defended for ${String(s.turnsPastItsLast)} turns. Its realm counts for neither version.`,
  );
}
