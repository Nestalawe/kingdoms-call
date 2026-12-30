// ── THE PROVINCES A REALM HAS IN SIGHT NOW, AND THOSE IT HAS VISITED ────
// One sight rule, read by the turn's report (playerView, src/engine/sight/what-each-realm-may-see-of-the-world.ts) and by the
// bots (botIntel, src/engine/bots/intel.ts): the sets both copies read. Each copy hands in its own three sets
// (`owned`, `heroesThere`, `spied`). The test that holds the two copies together:
// tests/unit/the-reports-copy-of-the-sight-rule-gives-what-it-gave-before-and-the-bots-read-the-view-it-makes.test.ts.
import {
  nearSpiedProvIds,
  theProvincesNextToTheLandARealmHolds,
  theProvincesTheWatchFiresReach,
  type SightContext,
  type TheSightOfAnAllyItShares,
} from './heroes-in-sight-features-discovered-and-army-size-bands.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { isAHeroHeldCaptive } from '../rules-on-plain-values/ransom-who-may-be-taken-captive-and-the-province-nearest-a-realms-home.ts';
import { theAlliesWhoseSightARealmShares } from '../rules-on-plain-values/a-good-realm-and-its-ally-share-their-sight-of-the-realms-both-are-at-war-with-and-have-met.ts';
import { theProvincesTheAncestorsWatch } from './the-ancestors-watch-a-pagan-realm-keeps-where-its-heroes-fell.ts';
import {
  THE_PARTS_OF_THE_VIEW_ONLY_SOME_CREEDS_READ,
  type APartOfTheViewOnlySomeCreedsReadsSlug,
} from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import type { GameState } from '../../schemas/saved-game-state.ts';

/** A realm's three sources of the sight rule, as the copy that asks hands them in. */
export interface TheThreeSourcesOfARealmsSight {
  owned: Set<number>;
  heroesThere: Set<number>;
  spied: Set<number>;
}

/** An ally's sight as the realm that shares it hands it in (R-276): the ally, its three sources, the provinces
 *  its watch-fires reach (none: it reads none), and the realms whose heroes it shows. */
export interface TheSourcesOfAnAllysSight {
  ally: number;
  sources: TheThreeSourcesOfARealmsSight;
  withinTheWatchFires: Set<number>;
  theRealmsItShows: readonly number[];
}

/** The sight rule's context (enemyCharVisibleTo's): the three sources, the same sets, and `nearSpied`. */
export interface TheSightContextOfARealm extends SightContext {
  nearSpied: Set<number>;
  nextToOwned: Set<number>;
}

/** Whether a realm of the alignment reads a part of the view only the realms of some creeds read: the part's
 *  row (THE_PARTS_OF_THE_VIEW_ONLY_SOME_CREEDS_READ) holds the alignment; one no row holds, or none, doesn't. The view,
 *  the turn's report and an ally's sight (below) ask it. */
export const doesARealmOfTheAlignmentReadThePart = (
  thePart: APartOfTheViewOnlySomeCreedsReadsSlug,
  theAlignment: unknown,
): boolean =>
  THE_PARTS_OF_THE_VIEW_ONLY_SOME_CREEDS_READ[thePart].theCreedsWhoseRealmsReadIt.some(
    (theCreed) => theCreed === theAlignment,
  );

/** The provinces realm `realm`'s watch-fires reach (R-274), by the land it holds and its memory: none for a realm whose
 *  creed reads none. */
export function theProvincesARealmsOwnWatchFiresReach(state: GameState, realm: number): Set<number> {
  const theRealm = state.players[realm];
  return theRealm && doesARealmOfTheAlignmentReadThePart('the-watch-fires', theRealm.alignment)
    ? theProvincesTheWatchFiresReach(
        state,
        new Set(theRealm.provinces),
        new Set(Object.keys(theRealm._provMemory ?? {}).map(Number)),
      )
    : new Set();
}

/** The sight of each ally whose sight realm `realm` shares (R-276), each by its own sources, as the ally's own view
 *  reads them: its land, where its heroes stand (not one held captive: he is not his realm's eyes), the provinces it
 *  spied this turn, and its watch-fires. The provinces its ancestors watch (R-384) count as ones its heroes stand in
 *  where `theAncestorsWatchCounts`. */
export function theSightEachAllyShares(
  state: GameState,
  realm: number,
  theAncestorsWatchCounts: boolean,
): TheSourcesOfAnAllysSight[] {
  return theAlliesWhoseSightARealmShares(state, realm).map(({ ally, theRealmsItShows }) => {
    const theAlly = state.players[ally];
    const itsLand = new Set<number>(theAlly?.provinces ?? []);
    return {
      ally,
      sources: {
        owned: itsLand,
        heroesThere: new Set<number>([
          ...state.characters
            .filter((c) => c.alive && c.player === ally && !isAHeroHeldCaptive(c))
            .map((c) => c.location),
          ...(theAncestorsWatchCounts ? theProvincesTheAncestorsWatch(state, ally) : []),
        ]),
        spied: new Set<number>(theAlly?._spiedProvincesThisTurn ?? []),
      },
      withinTheWatchFires: theProvincesARealmsOwnWatchFiresReach(state, ally),
      theRealmsItShows,
    };
  });
}

/** The three sources together, each province once, in the order `owned`, `heroesThere`, `spied`. */
export function theProvincesInSightNow(sources: TheThreeSourcesOfARealmsSight): Set<number> {
  return new Set([...sources.owned, ...sources.heroesThere, ...sources.spied]);
}

/** The sight rule's context from a realm's three sources (the same sets), with nearSpiedProvIds of `spied`, and the
 *  provinces next to `owned` that it doesn't hold (a hero leading armies there is seen). */
export function theSightContextOfARealm(
  state: GameState,
  sources: TheThreeSourcesOfARealmsSight,
  theAlliesItSharesSightWith: readonly TheSourcesOfAnAllysSight[] = [],
): TheSightContextOfARealm {
  return {
    ownedProvIds: sources.owned,
    ownCharLocs: sources.heroesThere,
    spiedThisTurn: sources.spied,
    nearSpied: nearSpiedProvIds(state, sources.spied),
    nextToOwned: theProvincesNextToTheLandARealmHolds(state, sources.owned),
    // the allies' sight it shares (R-276), each by the ally's own sources alone: none where it shares none
    ...(theAlliesItSharesSightWith.length > 0
      ? { theAlliesSight: theAlliesItSharesSightWith.map((a) => theSightOfAnAlly(state, a)) }
      : {}),
  };
}

/** A realm's sight as the turn runs, at a phase's end (R-182: the warnings of heroes in its land, and the record of the
 *  heroes it has seen and so of the realms it has met, follow the map's sight rule): from the land it holds, where its
 *  heroes stand (not one held captive: he is not his realm's eyes), the provinces it has spied this turn so far, its
 *  watch-fires (R-274), and the sight each ally shares with it (R-276). The provinces the ancestors watch, its own and
 *  such an ally's (R-384), count for the warnings (`theAncestorsWatchCounts`), never for the record of heroes seen
 *  (R-510). The spotting roll is made for the report's turn, the turn to come (R-428), as the report makes it, an ally's
 *  too. */
export function theSightContextOfARealmAsTheTurnRuns(
  state: GameState,
  realm: number,
  { theAncestorsWatchCounts }: { readonly theAncestorsWatchCounts: boolean },
): TheSightContextOfARealm {
  const theRealm = state.players[realm];
  const heroesThere = new Set<number>();
  (asItsGuardReadsIt(state.characters) ?? []).forEach((c) => {
    if (c.alive && c.player === realm && !isAHeroHeldCaptive(c) && asItsGuardReadsIt(c.location) != null)
      heroesThere.add(c.location);
  });
  if (theAncestorsWatchCounts) theProvincesTheAncestorsWatch(state, realm).forEach((id) => heroesThere.add(id));
  const sources = {
    owned: new Set<number>(theRealm?.provinces ?? []),
    heroesThere,
    spied: new Set<number>(theRealm?._spiedProvincesThisTurn ?? []),
  };
  const theTurnTheSpottingRollIsFor = state.turn + 1;
  const itsSight = theSightContextOfARealm(
    state,
    sources,
    theSightEachAllyShares(state, realm, theAncestorsWatchCounts),
  );
  return {
    ...itsSight,
    withinTheWatchFires: theProvincesARealmsOwnWatchFiresReach(state, realm),
    theAlliesSight: itsSight.theAlliesSight?.map((a) => ({
      ...a,
      sight: { ...a.sight, theTurnTheSpottingRollIsFor },
    })),
    theTurnTheSpottingRollIsFor,
  };
}

/** An ally's sight as the rule reads it (R-276): its own context, its watch-fires', and the realms it shows. */
function theSightOfAnAlly(state: GameState, a: TheSourcesOfAnAllysSight): TheSightOfAnAllyItShares {
  return {
    ally: a.ally,
    sight: { ...theSightContextOfARealm(state, a.sources), withinTheWatchFires: a.withinTheWatchFires },
    theRealmsItShows: a.theRealmsItShows,
  };
}

/** The provinces an ally's sight the realm shares reaches (R-276): each it has in sight now, those next to a province
 *  it spied, those next to its land and those its watch-fires reach. There the realm's map shows the heroes that sight
 *  shows. */
export function theProvincesAnAllysSightReaches(sight: SightContext): Set<number> {
  return new Set([
    ...sight.ownedProvIds,
    ...sight.ownCharLocs,
    ...sight.spiedThisTurn,
    ...(sight.nearSpied ?? []),
    ...(sight.nextToOwned ?? []),
    ...(sight.withinTheWatchFires ?? []),
  ]);
}

/** The provinces whose `visitedBy` names the realm, in the world's order. */
export function theProvincesARealmHasVisited(state: GameState, realm: number): Set<number> {
  const visited = new Set<number>();
  (asItsGuardReadsIt(state.world.provinces) ?? []).forEach((p) => {
    if (asItsGuardReadsIt(p) && (asItsGuardReadsIt(p.visitedBy) ?? []).includes(realm)) visited.add(p.id);
  });
  return visited;
}
