// The creeds that war without warning (plan P1-19's alignment abilities family, row P1-19ax2; a broken alliance's war
// and the conquest doctrine went in B-09f, R-305), and the creeds that may not ally (B-09c2 item 8, R-275): each reads
// its abilities' rows (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts), not the registry's
// runner, since the player portal shares this file (src/shared/: the march's forecast, the diplomacy card) and it may
// import only src/content. Their registry entries have no stage (the registry's unit test lists them).
import {
  ALIGNMENT_ABILITIES,
  type AlignmentAbilitySlug,
} from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';

/** Whether a row of the list is of the alignment (as the old lists' `includes`: an alignment no row holds, or none,
 *  is not). */
const anAbilityOfTheListIsOf = (theList: readonly AlignmentAbilitySlug[], theAlignment: unknown): boolean =>
  theList.some((slug) => ALIGNMENT_ABILITIES[slug].alignment === theAlignment);

/** Whether a realm of the alignment declares war without warning: its declaration on a realm it has met stands from
 *  the turn's first phase (the turn's start, and the march's forecast). */
export const doesAnAlignmentDeclareWarWithoutWarning = (theAlignment: unknown): boolean =>
  anAbilityOfTheListIsOf(
    ['war-without-warning-of-an-evil-realm', 'war-without-warning-of-an-undead-realm'],
    theAlignment,
  );

/** Whether a declaration of war by a realm of the alignment stands from the turn's first phase, on a realm its own
 *  stands with as `theStateThePairStandsIn`: its creed wars without warning, and the pair isn't allied (R-305: a
 *  declaration on an ally only breaks the alliance, at the turn's end, into peace, as any realm's). Asked by the
 *  turn's start, the march's forecast and the computer realms' own view. */
export const doesADeclarationOfWarStandFromTheFirstPhase = (
  theAlignment: unknown,
  theStateThePairStandsIn: unknown,
): boolean =>
  doesAnAlignmentDeclareWarWithoutWarning(theAlignment) &&
  theStateThePairStandsIn !== THE_STATES_TWO_REALMS_STAND_IN.allied;

/** Whether a realm of the alignment declares war without warning as the dead do (the Undead's row, P1-19bb5): the
 *  line's words ("the dead keep no truce", not "the wicked keep no faith"). */
export const doesAnAlignmentDeclareWarWithoutWarningAsTheDead = (theAlignment: unknown): boolean =>
  anAbilityOfTheListIsOf(['war-without-warning-of-an-undead-realm'], theAlignment);

/** Whether realms of the two alignments may be allied (R-275: a Good realm allies with no Evil or Undead realm, whichever
 *  of the pair it is): a Treat that would ally them is refused, an alliance between them that stands ends in peace as
 *  the next turn begins, the bots offer none, and the diplomacy card offers none. A realm of none, or of a creed no row
 *  names, may ally with any. */
export const mayRealmsOfTheseAlignmentsBeAllied = (theOne: unknown, theOther: unknown): boolean => {
  const theRow = ALIGNMENT_ABILITIES['a-good-realm-allies-with-no-evil-or-undead-realm'];
  const theCreeds: readonly unknown[] = theRow.theCreedsItActsAgainst;
  const barsTheAlliance = (it: unknown, theRival: unknown) => it === theRow.alignment && theCreeds.includes(theRival);
  return !barsTheAlliance(theOne, theOther) && !barsTheAlliance(theOther, theOne);
};
