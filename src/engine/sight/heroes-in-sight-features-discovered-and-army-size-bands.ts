import { isAHeroHeldCaptive } from '../rules-on-plain-values/ransom-who-may-be-taken-captive-and-the-province-nearest-a-realms-home.ts';
// ── THE SIGHT RULES ────
// Who sees another realm's hero where he stands, the provinces next to a spied one, a host's size at a glance, why a
// seen hero can't be encountered, and which realm knows a province's feature. Pure: the engine asks them as it resolves
// (the bots, Move, Explore, world generation, a spy's findings, the warnings, the report's filter), and perception in
// src/views applies them. The engine may not import src/views, so they live here, in one copy.
import { theHerosInvisibilityHidesHimNow } from '../rules-on-plain-values/whether-a-heros-invisibility-hides-him-now.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import {
  THE_MOST_UNITS_EACH_BAND_OF_AN_ARMYS_SIZE_NAMES,
  THE_PROVINCES_FROM_ITS_LAND_A_GOOD_REALMS_WATCH_FIRES_REACH,
  THE_WORDS_OF_EACH_BAND_OF_AN_ARMYS_SIZE,
  type TheBandOfAnArmysSize,
} from '../../content/the-sight-rules-numbers-an-armys-size-band-spotting-an-enemy-in-an-owned-province-and-a-spys-success.ts';
import { relOfReport, spotEnemyInOwnedProvince } from '../heroes/fame-and-consecration.ts';
import { activeItems } from '../items/equipment.ts';
import { theHerosItemsHideHisFace } from '../rules/the-registry-of-magic-item-effects.ts';
import { getNeighborsP } from '../world/map-helpers.ts';
import { theMistHidesHimFrom } from './the-mist-a-pagan-king-calls-over-the-ritual-sites-sacred-to-his-realm.ts';
import type { Character, GameState, ProvinceFeature } from '../../schemas/saved-game-state.ts';

// ── ONE visibility rule for non-own characters ────
// ctx: {ownedProvIds:Set, ownCharLocs:Set, spiedThisTurn:Set, nearSpied?:Set} — all keyed by province id.
// Returns true when viewer `viewerPi` can see character `c` where it stands right now.
export interface SightContext {
  ownedProvIds: Set<number>;
  ownCharLocs: Set<number>;
  spiedThisTurn: Set<number>;
  nearSpied?: Set<number> | undefined;
  /** The provinces next to land the realm holds, not its own (there it sees another realm's hero who leads
   *  armies); none: the question doesn't ask it (the hiring list's, the province intelligence's). */
  nextToOwned?: Set<number> | undefined;
  /** The provinces its watch-fires reach (R-274: theProvincesTheWatchFiresReach), where it sees any
   *  other realm's hero, and any local chieftain, who leads companies (R-570); none: the realm reads no watch-fires, or
   *  the question doesn't ask it. */
  withinTheWatchFires?: Set<number> | undefined;
  /** The sight of each ally whose sight it shares (R-276: theAlliesWhoseSightARealmShares): the ally, its own
   *  context (with no ally's sight of its own: sight is shared one step, never on), and the realms whose heroes it
   *  shows; none: it shares no ally's sight, or the question doesn't ask it. */
  theAlliesSight?: readonly TheSightOfAnAllyItShares[] | undefined;
  /** The turn the sight is for: a lone lurker's spotting roll in the realm's land is made for it (R-428), and a
   *  wanderer's cloak is read for it: the report's turn. None: the
   *  world's turn, as the report reads it once the counter has moved on. Inside the turn (the warnings, the record of
   *  heroes seen: R-182) it is the turn to come, so all of them follow one roll. */
  theTurnTheSpottingRollIsFor?: number | undefined;
}
/** An ally's sight a realm shares (R-276): the ally, its own context, and the realms whose heroes it shows (each at war
 *  with both and met by both). */
export interface TheSightOfAnAllyItShares {
  ally: number;
  sight: SightContext;
  theRealmsItShows: readonly number[];
}
// The provinces next to those spied this turn (not the spied ones themselves).
export function nearSpiedProvIds(gs: GameState, spiedIds: Set<number>) {
  const out = new Set<number>(),
    W = gs.world,
    P = asItsGuardReadsIt(W.provinces) ?? [];
  spiedIds.forEach((id) => {
    const p = P[id];
    if (!p) return;
    getNeighborsP(p, W.cols, W.rows, P).forEach((n) => {
      if (!spiedIds.has(n.id)) out.add(n.id);
    });
  });
  return out;
}
// The provinces next to the land a realm holds (`owned`), not its own: there it sees another realm's hero who
// leads armies (enemyCharVisibleTo).
export function theProvincesNextToTheLandARealmHolds(gs: GameState, owned: Set<number>) {
  const out = new Set<number>(),
    W = gs.world,
    P = W.provinces;
  owned.forEach((id) => {
    const p = P[id];
    if (!p) return;
    getNeighborsP(p, W.cols, W.rows, P).forEach((n) => {
      if (!owned.has(n.id)) out.add(n.id);
    });
  });
  return out;
}
// R-274: the provinces a realm's watch-fires reach: within THE_PROVINCES_FROM_ITS_LAND_A_GOOD_REALMS_WATCH_FIRES_REACH
// of the land it holds (`owned`), not its own, and only those it has seen before (`remembered`: its `_provMemory`). The
// view asks it for a realm whose creed reads the watch-fires (its part 'the-watch-fires').
export function theProvincesTheWatchFiresReach(gs: GameState, owned: Set<number>, remembered: Set<number>) {
  const W = gs.world,
    P = W.provinces;
  const reached = new Set<number>(owned);
  let frontier = [...owned];
  for (let step = 0; step < THE_PROVINCES_FROM_ITS_LAND_A_GOOD_REALMS_WATCH_FIRES_REACH; step++) {
    const next: number[] = [];
    frontier.forEach((id) => {
      const p = P[id];
      if (!p) return;
      getNeighborsP(p, W.cols, W.rows, P).forEach((n) => {
        if (reached.has(n.id)) return;
        reached.add(n.id);
        next.push(n.id);
      });
    });
    frontier = next;
  }
  return new Set([...reached].filter((id) => !owned.has(id) && remembered.has(id)));
}
/** Whether Hidden Paths hides hero `c` (R-361, R-362): he is the king of a realm of its row's creed that took the
 *  hidden paths this turn (its mark, which the turn's start lifts), and he stands in forest or jungle. It hides him
 *  only from the sight of a realm's border and from the watch-fires, never in a province the realm holds, beside its
 *  own hero, or from a spell. */
export function theHiddenPathsHideHim(gs: GameState, c: Character): boolean {
  if (!c.isKing || c.player == null) return false;
  const hisRealm = gs.players[c.player];
  const theGround = gs.world.provinces[c.location]?.terrain;
  return (
    hisRealm?._hiddenPathsThisTurn === true &&
    hisRealm.alignment === THE_ALIGNMENT_ORDERS['hidden-paths'].alignment &&
    (theGround === 'forest' || theGround === 'jungle')
  );
}
/** A rule that hides a hero from another realm's watch-fires (the seam each such rule hides him through). */
type ARuleThatHidesAHeroFromTheWatchFires = (gs: GameState, viewerPi: number, c: Character) => boolean;
const THE_RULES_THAT_HIDE_A_HERO_FROM_THE_WATCH_FIRES: readonly ARuleThatHidesAHeroFromTheWatchFires[] = [
  // Hidden Paths (R-361)
  (gs, _viewerPi, c) => theHiddenPathsHideHim(gs, c),
  // Call the Mist (R-382)
  (gs, viewerPi, c) => theMistHidesHimFrom(gs, viewerPi, c.player, c.location),
];
/** Whether realm `viewerPi`'s watch-fires show hero `c` (R-274, R-570): he serves another realm, at war with it or not,
 *  or is a local chieftain (never a wanderer), leads companies, and stands in a province they reach (the context's
 *  `withinTheWatchFires`), and no rule hides him from them. Invisibility hides none who leads companies (R-158). */
export function theWatchFiresShowHim(gs: GameState, viewerPi: number, c: Character, ctx: SightContext): boolean {
  return (
    !!ctx.withinTheWatchFires?.has(c.location) &&
    c.player !== viewerPi &&
    (c.player != null || c._isNeutralGuard === true) &&
    (asItsGuardReadsIt(c.armies) ?? []).length > 0 &&
    !THE_RULES_THAT_HIDE_A_HERO_FROM_THE_WATCH_FIRES.some((rule) => rule(gs, viewerPi, c))
  );
}
// How big a force a hero you have not spied leads, as a glance across the field
// gives it — never the exact count. One wording for the map, the hero sightings and the intrusion alerts.
// Its bands' figures and words are content's rows (THE_MOST_UNITS_EACH_BAND_OF_AN_ARMYS_SIZE_NAMES,
// THE_WORDS_OF_EACH_BAND_OF_AN_ARMYS_SIZE); theBandOfAnArmysSize gives the band's key, armySizeBand its words.
export function theBandOfAnArmysSize(n: number): TheBandOfAnArmysSize {
  const band = THE_MOST_UNITS_EACH_BAND_OF_AN_ARMYS_SIZE_NAMES;
  return n <= 0
    ? 'none'
    : n <= band.aSmallEscort
      ? 'aSmallEscort'
      : n <= band.aModestBand
        ? 'aModestBand'
        : n <= band.aSizeableHost
          ? 'aSizeableHost'
          : n <= band.aLargeHost
            ? 'aLargeHost'
            : 'aVastHost';
}
export function armySizeBand(n: number) {
  return THE_WORDS_OF_EACH_BAND_OF_AN_ARMYS_SIZE[theBandOfAnArmysSize(n)];
}
/** Whether realm `viewerPi` sees hero `c` where he stands, by its own sight (`ctx`) or by an ally's it shares
 *  (R-276: theSightOfItsAllyShowsHim). */
export function enemyCharVisibleTo(
  gs: GameState,
  viewerPi: number,
  c: Character | null | undefined,
  ctx: SightContext,
) {
  return theHeroItsOwnSightShows(gs, viewerPi, c, ctx) || theSightOfItsAllyShowsHim(gs, viewerPi, c, ctx);
}
/** R-276: whether an ally's sight realm `viewerPi` shares (the context's `theAlliesSight`) shows hero `c`: he
 *  serves a realm that sight shows, the ally's own sight shows him, and Invisibility doesn't hide him (it hides him from
 *  the realm even where the ally's Clairvoyance pierces it: the mind-link is the caster's alone), nor a mist that hides
 *  him from the realm itself (R-382: an ally passes on nothing a mist hides unless the realm is the caller's ally
 *  too). */
export function theSightOfItsAllyShowsHim(
  gs: GameState,
  viewerPi: number,
  c: Character | null | undefined,
  ctx: SightContext,
) {
  if (!c?.alive || c.player == null || theHerosInvisibilityHidesHimNow(c, gs.turn)) return false;
  if (theMistHidesHimFrom(gs, viewerPi, c.player, c.location)) return false;
  const hisRealm = c.player;
  return (ctx.theAlliesSight ?? []).some(
    (s) => s.theRealmsItShows.includes(hisRealm) && theHeroItsOwnSightShows(gs, s.ally, c, s.sight),
  );
}
function theHeroItsOwnSightShows(gs: GameState, viewerPi: number, c: Character | null | undefined, ctx: SightContext) {
  if (!c?.alive) return false;
  if (c.player === viewerPi) return true;
  const p = gs.world.provinces[c.location];
  if (!p) return false;
  // a character this realm watches with Clairvoyance is seen wherever they stand — as if spied on —
  // and, unlike a Spy, the mind-link pierces Invisibility and every stealth cloak.
  {
    const _vp = asItsGuardReadsIt(gs.players)?.[viewerPi];
    if (_vp?._clairCharThisTurn != null && _vp._clairCharThisTurn === c.id) return true;
  }
  // R-382: a Pagan king's mist hides every hero and host where it lies from a realm not his realm's ally, from
  // its border, its watch-fires, its hero beside him and its Spy on the province (Clairvoyance alone sees: above),
  // never in a province the realm holds
  if (theMistHidesHimFrom(gs, viewerPi, c.player, p.id)) return false;
  // A province next to one spied this turn is seen as if a hero of yours stood there.
  const coLoc = ctx.ownCharLocs.has(p.id) || !!ctx.nearSpied?.has(p.id),
    ownHere = ctx.ownedProvIds.has(p.id),
    spied = ctx.spiedThisTurn.has(p.id);
  // Another realm's hero who leads armies next to land the realm holds is seen there, with his host's rough size
  // (a hero travelling alone is not seen so; Invisibility, below, hides none who leads armies: R-158), unless Hidden
  // Paths hides him there (R-361); and so is a local chieftain leading his host there, on land or sea, whatever
  // his chance to slip by (R-477). A wandering hero of no realm is not.
  const leadingArmiesBesideItsLand =
    !!ctx.nextToOwned?.has(p.id) &&
    (c.player != null || c._isNeutralGuard === true) &&
    (asItsGuardReadsIt(c.armies) ?? []).length > 0 &&
    !theHiddenPathsHideHim(gs, c);
  // A realm's watch-fires show another realm's hero, or a local chieftain, leading companies where they reach (R-274,
  // R-570)
  const seenByItsWatchFires = theWatchFiresShowHim(gs, viewerPi, c, ctx);
  if (!coLoc && !ownHere && !spied && !leadingArmiesBesideItsLand && !seenByItsWatchFires) return false; // no line of sight at all
  if (theHerosInvisibilityHidesHimNow(c, gs.turn)) return false; // Invisibility beats even a spy
  if (spied) return true; // a deliberate Spy pierces stealth
  // Another realm's hero beside one of yours at the end of the turn is always
  // seen; their Spy cannot slip them past your hero (only Invisibility, above, still can). Wandering
  // heroes and local chieftains keep their small chance to slip by (the cloak below).
  if (coLoc && c.player != null) return true;
  if (leadingArmiesBesideItsLand || seenByItsWatchFires) return true;
  const isEnemy = c.player != null && relOfReport(gs, viewerPi, c.player) === THE_STATES_TWO_REALMS_STAND_IN.atWar;
  if (isEnemy && ownHere && !coLoc) {
    // Lurking in land you own with none of your characters present: Spy contest (a column can't
    // hide).
    if ((asItsGuardReadsIt(c.armies) ?? []).length > 0) return true;
    return spotEnemyInOwnedProvince(gs, viewerPi, p, c, ctx.theTurnTheSpottingRollIsFor);
  }
  if (c.player == null || !ownHere) {
    if (c._unspottedTurn === (ctx.theTurnTheSpottingRollIsFor ?? gs.turn)) return false; // flat unspotted cloak
  }
  return true;
}
// Why a VISIBLE character still cannot be the target of an Encounter Character order (null = can).
export function encounterUntargetableReason(c: Character | null | undefined) {
  // a hero held captive can't be hunted (Ransom): the order forms say why
  if (isAHeroHeldCaptive(c)) return 'captive';
  // the items' registry
  if (c && theHerosItemsHideHisFace(activeItems(c))) return 'faceless';
  return null;
}

// ── Per-player feature discovery ────
// f.discovered remains the engine-internal "discovered by ANYONE" flag; player-facing views must
// instead ask featDiscovered(f, playerIndex). Legacy saves (features with discovered:true but no
// discoveredBy array) are grandfathered as visible to everyone who could already see them
// (_legacyAll, by the save's upgrade), so upgrading mid-game never takes knowledge away from a player.
export function featDiscovered(f: ProvinceFeature | null | undefined, pi: number | null | undefined) {
  if (!f) return false;
  if (pi == null) return f.discovered; // engine-internal: anyone
  if (f._legacyAll) return true; // pre-upgrade discovery: everyone keeps it
  if (Array.isArray(f.discoveredBy)) return f.discoveredBy.includes(pi);
  return f.discovered; // legacy save, array never created yet
}
export function discoverFeat(f: ProvinceFeature | null | undefined, pi: number | null | undefined) {
  if (!f) return false;
  const wasKnown = featDiscovered(f, pi);
  if (pi != null) {
    // a feature no realm has discovered yet holds no list (an older save's discovered one: the upgrade grandfathers it)
    if (!Array.isArray(f.discoveredBy)) f.discoveredBy = [];
    if (!f.discoveredBy.includes(pi)) f.discoveredBy.push(pi);
  }
  f.discovered = true;
  return !wasKnown;
}
