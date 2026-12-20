// ── THE SOUL TAKEN: A DIVINE HERO AN UNDEAD HERO SLAYS IS BOUND UNTIL THE UNDEAD KING FALLS (B-09h item 8, R-344-R-348) ──
// A hero of a realm whose creed returns its fallen (Divine Grace) slain by the blow or spell of a hero of a realm of
// this row's alignment has his soul bound to the slayer's realm: Divine Grace does not return him and no realm's
// Resurrect reaches him. Any death of that realm's king frees every soul it bound; they return by Divine Grace as if just
// fallen in the turn they are freed, at the start of the second turn after it (R-492). A bound king is succeeded;
// freed, he returns as a hero of his realm. And Divine Grace never reaches a hero slain on blighted land. Read from its row (src/content/alignment-abilities-their-keys-names-
// numbers-and-words.ts); the hero's death, the new turn and Resurrect ask it. It draws no die. Its files import only
// src/content and each other, so the player portal can share them (P1-11a).
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';

/** Whether a hero of a realm of this alignment binds the souls of the Divine heroes he slays: it is the row's. */
export const doesAHeroOfThisAlignmentTakeTheSoulsHeSlays = (theAlignment: unknown): boolean =>
  theAlignment === ALIGNMENT_ABILITIES['the-soul-is-taken'].alignment;

/** A hero's death as the soul taken reads it. */
export interface ADeathAsTheSoulTakenReadsIt {
  /** Whether the fallen hero's realm's creed returns its fallen (Divine Grace). */
  readonly theFallensRealmRaisesItsFallen: boolean;
  /** The slayer's realm's alignment; none when no hero of a realm slew him (a lair's guardian, a wanderer). */
  readonly theSlayersAlignment: unknown;
  /** Whether the slayer serves another realm than the fallen. */
  readonly theSlayerServesAnotherRealm: boolean;
}

/** Whether the fallen hero's soul is taken (R-344): a hero of a realm that raises its fallen, slain by a hero of
 *  another realm of the row's alignment. */
export const isTheSoulOfTheFallenTaken = (d: ADeathAsTheSoulTakenReadsIt): boolean =>
  d.theFallensRealmRaisesItsFallen &&
  d.theSlayerServesAnotherRealm &&
  doesAHeroOfThisAlignmentTakeTheSoulsHeSlays(d.theSlayersAlignment);

/** Whether Divine Grace reaches a hero slain in a province: never one slain on blighted land. */
export const doesDivineGraceReachAHeroSlainThere = (itIsBlighted: boolean): boolean => !itIsBlighted;

/** The turn a fallen hero's return is counted from (R-346): the turn he fell, or, a freed soul, the turn he was freed
 *  (as if just fallen). */
export const theTurnAReturnIsCountedFrom = (killedOnTurn: number, freedOnTurn: number | null | undefined): number =>
  Math.max(killedOnTurn, freedOnTurn ?? killedOnTurn);
