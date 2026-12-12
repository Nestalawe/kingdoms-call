// Casting down the altars (B-09f item 9, R-045's note): when an Evil realm's column takes a consecrated province, one
// of its companies, drawn by lot from those that can rise, rises one quality tier. Read from its row
// (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts); the capture (breakConsecrationOnCapture)
// asks it and draws the die from kcRng.
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';

/** Whether a realm of this alignment casts down the altars: it is the row's. */
export const doesARealmOfThisAlignmentCastDownTheAltars = (theAlignment: unknown): boolean =>
  theAlignment === ALIGNMENT_ABILITIES['casting-down-the-altars'].alignment;

/** The company the lot draws from those that can rise, on a die in [0, 1): each as likely; none from none. */
export function theCompanyTheLotDraws<TheCompany>(
  theCompaniesThatCanRise: readonly TheCompany[],
  theDie: number,
): TheCompany | undefined {
  const n = theCompaniesThatCanRise.length;
  return n === 0 ? undefined : theCompaniesThatCanRise[Math.min(n - 1, Math.floor(theDie * n))];
}
