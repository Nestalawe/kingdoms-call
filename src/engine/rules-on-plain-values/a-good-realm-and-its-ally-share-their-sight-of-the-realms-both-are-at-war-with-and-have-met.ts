// ── A Good realm and its ally share their sight of the realms both are at war with and have met (B-09c2 item 9) ────
// R-276: a Good realm and its ally each see what the other sees of a realm both are at war with (its heroes, the hosts
// they lead and its garrisons), and only of a realm both have met (R-046 holds: a realm never met stays unnamed). It
// reads its ability's row (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts), not the registry's
// runner, as its neighbours in this folder do: the view (src/engine/sight/what-each-realm-may-see-of-the-world.ts)
// asks it for each realm, and the count of the abilities' use (tools/the-seeded-games-…) asks it of the saved world.
// Its registry entry has no stage (the registry's unit test lists it).
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { theStateThePairsEntryHolds } from './how-two-realms-stand-the-key-of-the-pair-and-the-state-its-entry-holds.ts';

/** The world as shared sight reads it: each realm's alignment and the realms it has met, and the relations. */
export interface TheWorldAsSharedSightReadsIt {
  readonly players: readonly (
    { readonly alignment?: unknown; readonly _encountered?: readonly number[] | null | undefined } | null | undefined
  )[];
  readonly relations?: Readonly<Partial<Record<string, string>>> | null | undefined;
}

/** Whether two allied realms of these alignments share their sight (R-276): one of them is of the row's alignment. */
export const doAlliesOfTheseAlignmentsShareTheirSight = (theOne: unknown, theOther: unknown): boolean => {
  const theRow = ALIGNMENT_ABILITIES['a-good-realm-and-its-ally-share-their-sight-of-a-common-enemy'];
  return theOne === theRow.alignment || theOther === theRow.alignment;
};

/** The realms whose heroes, hosts and garrisons realm `ally`'s sight shows realm `viewer` (R-276), in seat order: none
 *  unless the two are allied and share their sight; else each other realm at war with both that both have met. */
export function theRealmsAnAllysSightShows(
  world: TheWorldAsSharedSightReadsIt,
  viewer: number,
  ally: number,
): number[] {
  const theViewer = world.players[viewer];
  const theAlly = world.players[ally];
  if (!theViewer || !theAlly || viewer === ally) return [];
  const stand = (a: number, b: number) => theStateThePairsEntryHolds(world.relations, a, b);
  if (stand(viewer, ally) !== THE_STATES_TWO_REALMS_STAND_IN.allied) return [];
  if (!doAlliesOfTheseAlignmentsShareTheirSight(theViewer.alignment, theAlly.alignment)) return [];
  const hasMet = (r: typeof theViewer, other: number) => (r._encountered ?? []).includes(other);
  return world.players.flatMap((_, other) =>
    other !== viewer &&
    other !== ally &&
    stand(viewer, other) === THE_STATES_TWO_REALMS_STAND_IN.atWar &&
    stand(ally, other) === THE_STATES_TWO_REALMS_STAND_IN.atWar &&
    hasMet(theViewer, other) &&
    hasMet(theAlly, other)
      ? [other]
      : [],
  );
}

/** The allies whose sight realm `viewer` shares (R-276), in seat order, each with the realms its sight shows: only
 *  those whose sight shows at least one. */
export function theAlliesWhoseSightARealmShares(
  world: TheWorldAsSharedSightReadsIt,
  viewer: number,
): { ally: number; theRealmsItShows: number[] }[] {
  return world.players.flatMap((_, ally) => {
    const theRealmsItShows = theRealmsAnAllysSightShows(world, viewer, ally);
    return theRealmsItShows.length > 0 ? [{ ally, theRealmsItShows }] : [];
  });
}
