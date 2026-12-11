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
import { doesADeclarationOfWarStandFromTheFirstPhase } from '../rules-on-plain-values/the-creeds-that-war-without-warning-and-the-creeds-that-may-not-ally.ts';
import { THE_DIPLOMACY_LADDER } from '../../content/the-diplomacy-ladder-a-mutual-treats-step-a-wars-step-the-overtures-kind-and-the-small-games-alliance-limit.ts';
import {
  theKeyOfTheGameTheBotsKeepTheirMemoryBy,
  type TheKeyOfAGameTheBotsKeepTheirMemoryBy,
} from './the-key-of-a-game-the-bots-keep-their-memory-of-a-turn-by.ts';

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

// ── THE LOREMASTER'S BOARD, AS THE BOTS KEEP IT (B-17av, R-043) ────
// No report tells a realm another realm's discoveries, but the Loremaster's board (and a Spy's theft): written as the
// last turn ended, for its holder's realm alone, it lists every discovery each realm his crown has met holds. The bots
// keep what it listed once a turn, as their diplomacy call begins (theBotsKeepWhatTheLoremastersBoardListedAtTheTurnsEnd,
// in the bots' plan of the turn, which asks the standings; the plan asks it too, for a plan run alone), in memory kept
// by the game's key like the bots' intel, never saved; the bots read it through their input's key
// (theDiscoveriesTheLoremastersBoardListedOfARival, intel).
/** What the Loremaster's board listed as the last turn ended: its holder's seat (none: no board), and each met rival's
 *  discoveries' ids by its seat. */
export interface WhatTheLoremastersBoardListed {
  readonly turn: number | undefined;
  readonly theHolder: number | null;
  readonly theDiscoveriesOfEachMetRival: ReadonlyMap<number, ReadonlySet<string>>;
}
const theLoremastersBoardThisTurn = new WeakMap<TheKeyOfAGameTheBotsKeepTheirMemoryBy, WhatTheLoremastersBoardListed>();
/** Keeps what the Loremaster's board listed as the last turn ended, for this turn's plan. */
export function theBotsKeepWhatTheLoremastersBoardListed(
  G: object & { readonly turn?: number | undefined },
  theHolder: number | null,
  theDiscoveriesOfEachMetRival: ReadonlyMap<number, ReadonlySet<string>>,
) {
  theLoremastersBoardThisTurn.set(theKeyOfTheGameTheBotsKeepTheirMemoryBy(G), {
    turn: G.turn,
    theHolder,
    theDiscoveriesOfEachMetRival,
  });
}
/** Whether the bots kept what the Loremaster's board listed this turn already (the first keep stands). */
export function theBotsKeptTheLoremastersBoardThisTurn(G: object & { readonly turn?: number | undefined }) {
  return theLoremastersBoardThisTurn.get(theKeyOfTheGameTheBotsKeepTheirMemoryBy(G))?.turn === G.turn;
}
/** What the board listed, as kept by the game's key (an input carries it), or none. */
export function whatTheLoremastersBoardListedThisTurn(
  theGamesKey: TheKeyOfAGameTheBotsKeepTheirMemoryBy,
): WhatTheLoremastersBoardListed | undefined {
  return theLoremastersBoardThisTurn.get(theGamesKey);
}
/** A realm as the viewer's realm knows its discoveries (R-043): its own realm (or any, with no viewer named) as it
 *  is; a rival with only the discoveries the viewer's Loremaster's board listed of it, when the viewer's realm holds
 *  the board and its crown has met him; none otherwise (no realm, or no list kept this turn). The duel forecast asks it
 *  for its hunter with the turn's context, where no realm's input is at hand (B-17cg). */
export function aRealmAsTheViewerKnowsItsDiscoveries<
  R extends object & { readonly discoveries?: readonly ({ readonly id: string } | null | undefined)[] | undefined },
>(
  G: object & {
    readonly players?: readonly (R | null | undefined)[] | null | undefined;
    readonly turn?: number | undefined;
  },
  seat: number,
  viewerPi: number | null | undefined,
): R | null {
  const theRealm = (G.players ?? [])[seat];
  if (!theRealm) return null;
  if (viewerPi == null || seat === viewerPi) return theRealm;
  const kept = theLoremastersBoardThisTurn.get(theKeyOfTheGameTheBotsKeepTheirMemoryBy(G));
  if (!kept || kept.turn !== G.turn || kept.theHolder !== viewerPi) return null;
  const listed = kept.theDiscoveriesOfEachMetRival.get(seat);
  if (!listed) return null;
  return { ...theRealm, discoveries: (theRealm.discoveries ?? []).filter((d) => d != null && listed.has(d.id)) };
}

// ── THE RELATIONS AS THE TURN BEGAN (B-17h2, R-043) ────
// A war without warning (an Evil or Undead realm's) is put in force before the bots plan, but its victim learns of it
// only at the turn's end, from its report. So the bots' diplomacy call, which runs before that war is put in
// force, keeps the relations as they stood when the turn began, with the turn's declarations (kept in memory, by the
// game's key like the bots' intel, never saved); botRelationRaw (intel) reads a pair from them, but where the realm
// asking (its first realm) declared war on the other this turn and the turn put it in force at once (its creed wars
// without warning, and the other is no ally of it: R-305): it knows its own war is in force.
/** The relations as the turn began, its declarations, and each realm's creed (by its seat). */
export interface TheRelationsKeptAsTheTurnBegan {
  readonly turn: number;
  readonly relations: Readonly<Partial<Record<string, string>>>;
  readonly declarationsOfTheTurn: Readonly<Partial<Record<number, Readonly<Partial<Record<string, string>>>>>>;
  readonly theCreedsOfTheRealms: readonly unknown[];
}
const theRelationsAsTheTurnBegan = new WeakMap<TheKeyOfAGameTheBotsKeepTheirMemoryBy, TheRelationsKeptAsTheTurnBegan>();
/** The relations kept as the turn began, by the game's key (an input carries it), or none. */
export function theRelationsKeptAsTheTurnBegan(
  theGamesKey: TheKeyOfAGameTheBotsKeepTheirMemoryBy,
): TheRelationsKeptAsTheTurnBegan | undefined {
  return theRelationsAsTheTurnBegan.get(theGamesKey);
}
/** Whether realm `a`'s own war on `b`, declared this turn, is in force as the plan runs (the turn's start's rule:
 *  its creed wars without warning and `b` is no ally of it), as the turn's start kept it. */
export function itsOwnWarOfTheTurnIsInForce(kept: TheRelationsKeptAsTheTurnBegan, a: number, b: number) {
  return (
    kept.declarationsOfTheTurn[a]?.[String(b)] === THE_DIPLOMACY_LADDER.aWarIsDeclaredAs &&
    doesADeclarationOfWarStandFromTheFirstPhase(
      kept.theCreedsOfTheRealms[a],
      theStateThePairsEntryHolds(kept.relations, a, b),
    )
  );
}
/** Keeps the relations as they stand now as the turn's start for the bots' reads, once a turn: if the same turn's
 *  state is seen a second time, after the war without warning has acted, the first keep stands. */
export function theBotsKeepTheRelationsAsTheTurnBegan(turnContext: {
  readonly G: object & {
    readonly relations?: Readonly<Partial<Record<string, string>>> | null | undefined;
    readonly turn: number;
    readonly players?: readonly ({ readonly alignment?: string | undefined } | null | undefined)[] | undefined;
  };
  readonly diploDeclarations: Readonly<Partial<Record<number, Readonly<Partial<Record<string, string>>>>>>;
}) {
  const { G, diploDeclarations } = turnContext;
  const theGamesKey = theKeyOfTheGameTheBotsKeepTheirMemoryBy(G);
  if (theRelationsAsTheTurnBegan.get(theGamesKey)?.turn === G.turn) return;
  const kept: TheRelationsKeptAsTheTurnBegan = {
    turn: G.turn,
    relations: { ...(asItsGuardReadsIt(G.relations) ?? {}) },
    declarationsOfTheTurn: diploDeclarations,
    theCreedsOfTheRealms: (asItsGuardReadsIt(G.players) ?? []).map((p) => p?.alignment),
  };
  theRelationsAsTheTurnBegan.set(theGamesKey, kept);
  // each realm's own wars of the turn, in force at once, laid over the view it plans from (B-17cd): read from the
  // turn's declarations each time its view is read, since the computer realms declare theirs after this keep; only
  // its own declarations, never one made on it (R-043)
  layTheRealmsOwnWarsOfTheTurnOverItsView(
    G,
    (pi) =>
      Object.keys(kept.declarationsOfTheTurn[pi] ?? {})
        .map(Number)
        .filter((b) => itsOwnWarOfTheTurnIsInForce(kept, pi, b)),
    THE_STATES_TWO_REALMS_STAND_IN.atWar,
  );
}
