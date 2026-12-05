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
import { relKeyOf } from '../rules-on-plain-values/how-two-realms-stand-the-key-of-the-pair-and-the-state-its-entry-holds.ts';
import type { GameState } from '../../schemas/saved-game-state.ts';

/** The copy kept for one turn's state, and each realm's view of it once read, with the realms its own wars of the turn
 *  laid over it then; and, once the turn's start has kept the declarations, where each realm's own wars of this turn in
 *  force are read from (B-17cd). */
interface TheWorldKeptForATurn {
  readonly turn: number;
  readonly world: GameState;
  readonly theViewOfARealm: (world: GameState, realm: number) => PlayerView;
  readonly views: Map<number, { readonly itsOwnWarsLaidOver: string; readonly view: PlayerView }>;
  theOwnWarsOfTheTurn: { readonly of: (realm: number) => readonly number[]; readonly atWar: string } | null;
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
  theWorldKeptAsTheLastTurnEnded.set(G, {
    turn: G.turn,
    world,
    theViewOfARealm,
    views: new Map(),
    theOwnWarsOfTheTurn: null,
  });
}

/** Lays each realm's own wars of this turn over the relations of the world its view is worked out from (B-17cd, a
 *  maintainer's answer of 4 December): a realm knows at once the war it declared without warning, as its player would.
 *  `theOwnWarsOf(realm)` names the realms that realm is at war with by its own declaration this turn, in force at once;
 *  it is asked each time a view is read, since the bots declare after the turn's start keeps the declarations. Only a
 *  realm it has met counts, as the turn's war step skips one it hasn't. Nothing where no turn kept a copy of `G`. */
export function layTheRealmsOwnWarsOfTheTurnOverItsView(
  G: object & { readonly turn?: number | undefined },
  theOwnWarsOf: (realm: number) => readonly number[],
  atWar: string,
): void {
  const kept = theWorldKeptAsTheLastTurnEnded.get(G);
  if (!kept || kept.turn !== G.turn) return;
  kept.theOwnWarsOfTheTurn = { of: theOwnWarsOf, atWar };
}

/** The realms realm `pi` is at war with by its own declaration this turn, in force at once, among those it has met as
 *  the last turn ended (B-17cd). */
function theRealmsOwnWarsOfTheTurnAsItsViewIsRead(kept: TheWorldKeptForATurn, pi: number): readonly number[] {
  if (!kept.theOwnWarsOfTheTurn) return [];
  const met: readonly number[] = kept.world.players[pi]?._encountered ?? [];
  return kept.theOwnWarsOfTheTurn.of(pi).filter((b) => met.includes(b));
}

/** Realm `pi`'s view of the world it plans from: of the copy the turn kept of `G` this turn, worked out once a turn and
 *  realm (again when its own wars of the turn change), without the turn's lines; null when no turn kept one of `G`
 *  this turn. */
export function theViewAComputerRealmPlansFrom(
  G: object & { readonly turn?: number | undefined },
  pi: number,
): PlayerView | null {
  const kept = theWorldKeptAsTheLastTurnEnded.get(G);
  if (!kept) return null; // none kept (a world with no turn counter too)
  if (kept.turn !== G.turn) return null;
  const itsOwnWars = theRealmsOwnWarsOfTheTurnAsItsViewIsRead(kept, pi);
  const itsOwnWarsLaidOver = itsOwnWars.join(',');
  const already = kept.views.get(pi);
  if (already?.itsOwnWarsLaidOver === itsOwnWarsLaidOver) return already.view;
  const relations: Record<string, string> = { ...kept.world.relations };
  if (kept.theOwnWarsOfTheTurn) for (const b of itsOwnWars) relations[relKeyOf(pi, b)] = kept.theOwnWarsOfTheTurn.atWar;
  const view = kept.theViewOfARealm(itsOwnWars.length ? { ...kept.world, relations } : kept.world, pi);
  kept.views.set(pi, { itsOwnWarsLaidOver, view });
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
