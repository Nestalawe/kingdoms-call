// ── THE WORLD A COMPUTER REALM PLANS FROM, KEPT AS THE LAST TURN ENDED (B-17bh, BOT-V1) ────
// R-043: a computer realm plans from the world as the last turn ended, which is the world its last report was built
// from. By the time the bots plan, the turn's start has acted (a war declared without warning, the spies' sets moved
// aside, the Clairvoyance cleared, the orders merged), so the turn keeps a copy of the world as it loaded it (through
// JSON, as it was saved), before it changes anything, and each computer realm's view (playerView) is worked out from
// that copy, at most once a turn and realm.
// The copy is held in memory beside the turn's state and never saved. The view is read without the turn's lines: a
// province or a battle the realm knew of only from a line of its last report counts as unseen (R-043 says so; B-17cc
// keeps it: a battle is news to a realm only if it fought in it, botHeardBattle).
// A world no turn kept aside this turn (a test that calls the bots on a world it staged, often lacking the lists a view
// reads) has no such view: the bots read it as it stands, as they did before.
// The turn hands in playerView with the copy: this file can't import it, as the view's file imports the bots' intel
// (through the titles), which reads this file.
import type { PlayerView } from '../sight/what-each-realm-may-see-of-the-world.ts';
import { anInvisibilityCastInTheTurnJustPlayedCarriedIntoTheReportsTurn } from '../rules-on-plain-values/whether-a-heros-invisibility-hides-him-now.ts';
import { aCopyMadeThroughJson } from '../rules-on-plain-values/a-copy-made-through-json-and-typed-as-its-original.ts';
import type { GameState } from '../../schemas/saved-game-state.ts';

/** The copy kept for one turn's state, and each realm's view of it once read. */
interface TheWorldKeptForATurn {
  readonly turn: number;
  readonly world: GameState;
  readonly theViewOfARealm: (world: GameState, realm: number) => PlayerView;
  readonly views: Map<number, PlayerView>;
}
const theWorldKeptAsTheLastTurnEnded = new WeakMap<object, TheWorldKeptForATurn>();

/** Keeps a copy of `theWorld` (the state itself unless given: a test hands the world its report showed) as the world
 *  the computer realms plan from in `G`'s turn, with playerView: the turn calls it once, as it loads the save, before
 *  anything changes it. On the copy only, an Invisibility cast in the turn just played is carried into this turn, as
 *  the report step carries it on the world its reports read. A second copy for one turn's state is refused. */
export function keepTheWorldTheComputerRealmsPlanFrom(
  G: GameState,
  theViewOfARealm: (world: GameState, realm: number) => PlayerView,
  theWorld: GameState = G,
): void {
  if (theWorldKeptAsTheLastTurnEnded.get(G)?.turn === G.turn)
    throw new Error(`a copy of turn ${String(G.turn)}'s world is already kept`);
  const world = aCopyMadeThroughJson(theWorld);
  world.characters.forEach((c) => {
    if (c.alive) anInvisibilityCastInTheTurnJustPlayedCarriedIntoTheReportsTurn(c, world.turn);
  });
  theWorldKeptAsTheLastTurnEnded.set(G, { turn: G.turn, world, theViewOfARealm, views: new Map() });
}

/** Realm `pi`'s view of the world it plans from: of the copy the turn kept of `G` this turn, worked out once a turn and
 *  realm, without the turn's lines; null when no turn kept one of `G` this turn. */
export function theViewAComputerRealmPlansFrom(
  G: object & { readonly turn?: number | undefined },
  pi: number,
): PlayerView | null {
  const kept = theWorldKeptAsTheLastTurnEnded.get(G);
  if (!kept) return null; // none kept (a world with no turn counter too)
  if (kept.turn !== G.turn) return null;
  const already = kept.views.get(pi);
  if (already) return already;
  const view = kept.theViewOfARealm(kept.world, pi);
  kept.views.set(pi, view);
  return view;
}

/** Whether realm `pi` holds province `P`: by its own list of provinces in the view it plans from (B-17bl), or by the
 *  province's holder where no turn kept the world. */
export function whetherTheRealmHoldsTheProvinceAsItsViewShows<
  P extends { readonly id: number; readonly owner?: unknown },
>(G: object & { readonly turn?: number | undefined }, pi: number, province: P | null | undefined): province is P {
  if (province == null) return false;
  const view = theViewAComputerRealmPlansFrom(G, pi);
  return view ? view.sight.owned.has(province.id) : province.owner === pi;
}
