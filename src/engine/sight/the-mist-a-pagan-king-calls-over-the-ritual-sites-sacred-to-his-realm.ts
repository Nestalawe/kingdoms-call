// The mist a Pagan king calls (B-09j item 10; R-382, R-383). Call the Mist marks his realm (`_mistThisTurn`) from the
// order to the turn's end and its views; the turn's start lifts it. While it holds, the mist covers every woken ritual
// site sacred to his realm, whoever holds it, and each province beside one. Every hero, host and garrison there is hidden
// from the sight of any realm but his and its allies (the border, the watch-fires, a hero beside him, a Spy on the
// province, and an ally's shared sight unless the realm it shares with is his ally too): Clairvoyance alone still sees
// (the sight's rule: heroes-in-sight-…ts; the garrison: what-each-realm-may-see-…ts), and a realm always sees what
// stands in a province it holds. No host on Defend of a realm but his and its allies rides out into a province it
// covers, even into its own (defend-ride-outs-…ts).
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { relOfReport } from '../heroes/fame-and-consecration.ts';
import { getNeighborsP } from '../world/map-helpers.ts';
import type { GameState } from '../../schemas/saved-game-state.ts';

/** The world as the mist's rules read it: the realms, their relations, and the map. */
type TheWorldTheMistReads = Pick<GameState, 'players' | 'relations' | 'world'>;

/** The provinces realm `realm`'s mist covers now (R-383): none unless its king called the mist this turn and it is of
 *  the order's creed; else each province holding a woken ritual site sacred to it, and each province beside one. */
export function theProvincesTheMistCovers(gs: TheWorldTheMistReads, realm: number): ReadonlySet<number> {
  const theRealm = gs.players[realm];
  const covered = new Set<number>();
  if (theRealm?._mistThisTurn !== true || theRealm.alignment !== THE_ALIGNMENT_ORDERS['call-the-mist'].alignment)
    return covered;
  const W = gs.world;
  for (const p of W.provinces) {
    if (!(asItsGuardReadsIt(p.features) ?? []).some((f) => !!f.ritualSite && f.sacredTo === realm)) continue;
    covered.add(p.id);
    for (const n of getNeighborsP(p, W.cols, W.rows, W.provinces)) covered.add(n.id);
  }
  return covered;
}

/** The realms whose mist covers province `provId` now, each one that is neither realm `viewer` nor its ally. */
function theRivalsMistsOver(gs: TheWorldTheMistReads, viewer: number, provId: number): boolean {
  return gs.players.some(
    (_, realm) =>
      realm !== viewer &&
      relOfReport(gs, viewer, realm) !== THE_STATES_TWO_REALMS_STAND_IN.allied &&
      theProvincesTheMistCovers(gs, realm).has(provId),
  );
}

/** Whether a mist hides what stands in province `provId` from realm `viewer` (R-382): its heroes and hosts of other
 *  realms, and its garrison. A mist of a realm neither the viewer nor its ally covers the province, and the viewer
 *  doesn't hold it (a realm always sees what stands in its own land). */
export function theMistHidesWhatStandsThereFrom(gs: TheWorldTheMistReads, viewer: number, provId: number): boolean {
  return gs.world.provinces[provId]?.owner !== viewer && theRivalsMistsOver(gs, viewer, provId);
}

/** Whether a mist hides a hero of realm `hisRealm` in province `provId` from realm `viewer` (R-382): it hides what
 *  stands there from the viewer, and the hero isn't the viewer's own. */
export function theMistHidesHimFrom(
  gs: TheWorldTheMistReads,
  viewer: number,
  hisRealm: number | null | undefined,
  provId: number,
): boolean {
  return hisRealm !== viewer && theMistHidesWhatStandsThereFrom(gs, viewer, provId);
}

/** Whether a mist keeps a host on Defend of realm `host` from riding out into province `provId` (R-382): a mist of a
 *  realm neither his nor his ally's covers it. */
export function theMistKeepsADefendOut(
  gs: TheWorldTheMistReads,
  host: number | null | undefined,
  provId: number,
): boolean {
  return host != null && theRivalsMistsOver(gs, host, provId);
}
