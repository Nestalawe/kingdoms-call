// The wage a company pays on its realm's own ground under the Shield of the Realm (B-09b): a Good realm's company
// standing in a province it owns, led by a hero or not, pays the row's share of its wage, the half golds carried from
// company to company, never below the row's least wage. One helper, which the alignment abilities' registry's effect
// (Early Winter's wages, the report's forecast, the bots' upkeep, through its runner) and the order form's ledger and
// army card read (through src/shared, on the report's word that the realm's companies there are cut: P1-11a's door).
// Its numbers are its row's (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts). No die.
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';

/** A company's wage, and the half golds carried from the realm's companies before it on its own ground. */
export interface AWageAndTheHalfGoldsCarried {
  readonly theWage: number;
  readonly theHalfGoldsCarried: number;
}

/** The wage a company pays on its realm's own ground under the Shield of the Realm, and the carry it hands on: its
 *  row's share of the wage, rounded down, the half gold it leaves added to the half golds carried; once they hold a
 *  whole gold (to within 1e-9) the company pays it and the carry gives it up, so across the realm's companies there the
 *  total is half (rounded down), as the Orcish war-spoils' half is reckoned. A company whose share falls below the
 *  row's least wage pays the least wage (never more than its wage), and neither banks a half gold nor spends one. */
export function theWageACompanyPaysUnderTheShieldOfTheRealm(
  facts: AWageAndTheHalfGoldsCarried,
): AWageAndTheHalfGoldsCarried {
  const { theShareOfTheWagePaid, theLeastWage } = ALIGNMENT_ABILITIES['shield-of-the-realm'].theNumbers;
  const theShare = facts.theWage * theShareOfTheWagePaid.value;
  const theWholeGolds = Math.floor(theShare);
  if (theWholeGolds < theLeastWage.value)
    return { theWage: Math.min(facts.theWage, theLeastWage.value), theHalfGoldsCarried: facts.theHalfGoldsCarried };
  const theCarry = facts.theHalfGoldsCarried + (theShare - theWholeGolds);
  return theCarry >= 1 - 1e-9
    ? { theWage: theWholeGolds + 1, theHalfGoldsCarried: theCarry - 1 }
    : { theWage: theWholeGolds, theHalfGoldsCarried: theCarry };
}
