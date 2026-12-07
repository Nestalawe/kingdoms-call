// ── THE WORLD A COMPUTER REALM PLANS FROM, KEPT AS THE LAST TURN ENDED (B-17bh, BOT-V1) ────
// R-043: a computer realm plans from the world as the last turn ended, which is the world its last report was built
// from. By the time the bots plan, the turn's start has acted (a war declared without warning, the spies' sets moved
// aside, the Clairvoyance cleared, the orders merged), so the turn keeps a copy of the world as it loaded it (through
// JSON, as it was saved), before it changes anything, and each computer realm's view (playerView) is worked out from
// that copy, at most once a turn and realm.
// The copy is held in memory beside the turn's state and never saved. The view is read without the turn's lines: a
// province or a battle the realm knew of only from a line of its last report counts as unseen (R-043 says so; B-17cc
// keeps it: a battle is news to a realm only if it fought in it, botHeardBattle).
// A world no turn kept aside this turn (a test that calls the bots on a world it staged) has no such view: the realm's
// input makes one on the spot, from a copy of the world as it stands when first asked (a maintainer's answer of 7
// December), so the bots read only what the realm sees there too.
// The turn hands in playerView with the copy: this file can't import it, as the view's file imports the bots' intel
// (through the titles), which reads this file.
import type { PlayerView } from '../sight/what-each-realm-may-see-of-the-world.ts';
import { anInvisibilityCastInTheTurnJustPlayedCarriedIntoTheReportsTurn } from '../rules-on-plain-values/whether-a-heros-invisibility-hides-him-now.ts';
import { aCopyMadeThroughJson } from '../rules-on-plain-values/a-copy-made-through-json-and-typed-as-its-original.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import {
  relKeyOf,
  theStateThePairsEntryHolds,
} from '../rules-on-plain-values/how-two-realms-stand-the-key-of-the-pair-and-the-state-its-entry-holds.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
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
  const world = theCopyOfAWorldTheComputerRealmsPlanFrom(theWorld);
  theWorldKeptAsTheLastTurnEnded.set(G, {
    turn: G.turn,
    world,
    theViewOfARealm,
    views: new Map(),
    theOwnWarsOfTheTurn: null,
  });
}

/** A copy of `theWorld` as the computer realms plan from it. On the copy only, an Invisibility cast in the turn just
 *  played is carried into this turn, as the report step carries it on the world its reports read; and a list a saved
 *  game always holds and a world a test stages may leave out is filled as a save holds it: the map's provinces, the
 *  realms and the heroes as none; a realm's land as the provinces it owns (a save keeps the two in step); the realms it
 *  has met as those it stands with in a pair not Neutral (a realm declares a Treat or war only on a realm it has met,
 *  realmHasMet); a gap in a list of heroes, companies, items or graves as no entry, in a province's features (whose places
 *  the lairs are named by) as a feature of nothing, undiscovered, and in the map as a province of nothing; and a seat the planning realm
 *  (`theSeatThatPlans`), a hero or a province names, where no realm stands in it, as a realm with no record but those
 *  lists. A saved game holds every one of them, with no gap, so its copy is filled with nothing. */
function theCopyOfAWorldTheComputerRealmsPlanFrom(theWorld: GameState, theSeatThatPlans?: number): GameState {
  const world = aCopyMadeThroughJson(theWorld);
  const theMap = asItsGuardReadsIt(world.world);
  world.world = {
    ...theMap,
    cols: theMap?.cols ?? 0,
    rows: theMap?.rows ?? 0,
    seaPct: theMap?.seaPct ?? 0,
    provinces: asItsGuardReadsIt(theMap?.provinces) ?? [],
  };
  // a gap in a list (a hero, a hero's company or item, a province's feature) as no entry, as a save holds none
  world.characters = (asItsGuardReadsIt(world.characters) ?? []).flatMap((c) =>
    asItsGuardReadsIt(c)
      ? [
          {
            ...c,
            ...(asItsGuardReadsIt(c.armies) ? { armies: c.armies.filter((a) => asItsGuardReadsIt(a)) } : {}),
            ...(asItsGuardReadsIt(c.items) ? { items: c.items.filter((x) => asItsGuardReadsIt(x)) } : {}),
          },
        ]
      : [],
  );
  // a gap in the graveyard as no grave, as a save holds none
  world.heroGraveyard = (asItsGuardReadsIt(world.heroGraveyard) ?? []).filter((g) => asItsGuardReadsIt(g));
  world.world.provinces = world.world.provinces.map((q, id) =>
    !asItsGuardReadsIt(q)
      ? aProvinceOfNothingInAGap(id, world.world.cols)
      : asItsGuardReadsIt(q.features)
        ? { ...q, features: q.features.map((f) => asItsGuardReadsIt(f) ?? aFeatureOfNothingInAGap()) }
        : q,
  );
  // every seat the planning realm, a hero or a province names holds a realm, as in a save
  const theRealms = [...(asItsGuardReadsIt(world.players) ?? [])];
  const theSeatsNamed = [
    theSeatThatPlans ?? -1,
    ...world.characters.map((c) => c.player ?? -1),
    ...world.world.provinces.map((q) => asItsGuardReadsIt(q)?.owner ?? -1),
  ];
  for (let seat = 0; seat <= Math.max(-1, ...theSeatsNamed); seat++) {
    const aRealmOfNothing: unknown = {};
    if (!theRealms[seat] && aRealmsRecordForTheViewOfAStagedWorld(aRealmOfNothing)) theRealms[seat] = aRealmOfNothing;
  }
  const itsLand = (seat: number) =>
    world.world.provinces.flatMap((q) => (asItsGuardReadsIt(q)?.owner === seat ? [q.id] : []));
  const theRealmsItHasMet = (seat: number) =>
    theRealms.flatMap((_, j) =>
      j !== seat &&
      theStateThePairsEntryHolds(asItsGuardReadsIt(world.relations), seat, j) !== THE_STATES_TWO_REALMS_STAND_IN.neutral
        ? [j]
        : [],
    );
  world.players = theRealms.map((p, seat) =>
    asItsGuardReadsIt(p)
      ? {
          ...p,
          provinces: asItsGuardReadsIt(p.provinces) ?? itsLand(seat),
          _encountered: asItsGuardReadsIt(p._encountered) ?? theRealmsItHasMet(seat),
        }
      : p,
  );
  world.characters.forEach((c) => {
    if (c.alive) anInvisibilityCastInTheTurnJustPlayedCarriedIntoTheReportsTurn(c, world.turn);
  });
  return world;
}

/** A realm's record as the view of a staged world reads it: any object (a realm of nothing, which the view reads only
 *  for its lists, filled on the copy). */
function aRealmsRecordForTheViewOfAStagedWorld(record: unknown): record is GameState['players'][number] {
  return typeof record === 'object' && record !== null;
}

/** A province as the view of a staged world reads one: any object. */
function aProvinceForTheViewOfAStagedWorld(province: unknown): province is GameState['world']['provinces'][number] {
  return typeof province === 'object' && province !== null;
}
/** A province of nothing in a gap of a staged map, in the gap's place: no land, holder or wealth, which no realm sees;
 *  its id no province's (below 0), so nothing that names a province by its id names it. */
function aProvinceOfNothingInAGap(place: number, cols: number) {
  const aProvince: unknown = {
    id: -1 - place,
    row: cols > 0 ? Math.floor(place / cols) : 0,
    col: cols > 0 ? place % cols : place,
    owner: null,
    features: [],
    characters: [],
  };
  if (!aProvinceForTheViewOfAStagedWorld(aProvince)) throw new Error('a province of nothing is an object');
  return aProvince;
}
/** A feature as the view of a staged world reads one: any object. */
function aFeatureForTheViewOfAStagedWorld(
  feature: unknown,
): feature is GameState['world']['provinces'][number]['features'][number] {
  return typeof feature === 'object' && feature !== null;
}
/** A feature of nothing, undiscovered, in a gap of a staged province's features: the view shows nothing of it. */
function aFeatureOfNothingInAGap() {
  const aFeature: unknown = { discovered: false };
  if (!aFeatureForTheViewOfAStagedWorld(aFeature)) throw new Error('a feature of nothing is an object');
  return aFeature;
}

/** Realm `pi`'s view of `G` made on the spot, for a world no turn kept (a test that stages one): worked out with
 *  playerView (`theViewOfARealm`) from a copy of `G` as it stands now (theCopyOfAWorldTheComputerRealmsPlanFrom), as
 *  the turn works one out from the copy it keeps (a maintainer's answer of 7 December). */
export function theViewOfAWorldNoTurnKeptMadeOnTheSpot(
  G: GameState,
  pi: number,
  theViewOfARealm: (world: GameState, realm: number) => PlayerView,
): PlayerView {
  return theViewOfARealm(theCopyOfAWorldTheComputerRealmsPlanFrom(G, pi), pi);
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
