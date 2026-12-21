// ── THE FALLEN RISE UNDEAD: A HERO OF AN UNDEAD REALM RAISES THE FALLEN IN ITS CREED (batch C item 8, R-489) ──
// A fallen hero raised by Resurrect cast by any hero serving a realm of this row's alignment rises in that creed, his
// own creed changed whatever it was; a caster of any other realm leaves it as it was. Read from its row
// (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts); Resurrect, the bots' raising and the
// realm's report ask it. It draws no die. Its files import only src/content and each other, so the player portal can
// share them (P1-11a).
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';

/** Whether a hero of a realm of this alignment raises the fallen in its creed: it is the row's. */
export const doesAHeroOfARealmOfThisAlignmentRaiseTheFallenInItsCreed = (theAlignment: unknown): boolean =>
  theAlignment === ALIGNMENT_ABILITIES['the-fallen-rise-undead'].alignment;

/** The creed a fallen hero rises in when a hero of a realm of this alignment raises him (R-489): the row's realm raises
 *  him in its own creed, whatever his was; any other realm, in his own. */
export function theCreedAFallenHeroRisesIn(theRaisingRealmsAlignment: string, hisCreed: string): string {
  return doesAHeroOfARealmOfThisAlignmentRaiseTheFallenInItsCreed(theRaisingRealmsAlignment)
    ? theRaisingRealmsAlignment
    : hisCreed;
}
