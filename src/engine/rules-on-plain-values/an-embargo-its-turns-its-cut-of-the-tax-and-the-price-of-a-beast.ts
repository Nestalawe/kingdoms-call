// ── AN EMBARGO: ITS TURNS, ITS CUT OF THE TAX AND THE PRICE OF A BEAST (B-09k item 9; R-391, R-392) ──
// Embargo (a Neutral king's order: orders/alignment/embargo-a-neutral-kings-order-against-a-realm-his-crown-has-met.ts)
// names a realm his crown has met, for its price. The realm named keeps the last turn whose Early Winter the Embargo
// covers (`_embargoedUntil`): the turn it is laid and the next ones, its row's turns in all. A new Embargo on the same
// realm starts the turns again, and two on one realm don't stack: the later end counts (R-391). While it lasts the realm
// collects its row's share less of its province tax income, rounded down (the figure Markets reads), and its Creature
// and Monster companies cost its row's factor to recruit; their wages don't change (R-392). The turn, the report, the
// order form and the bots read these.
// The engine's rules of plain values live in this folder (src/engine/rules-on-plain-values/): its files import only
// src/content and each other.
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { CREATURE_ARMIES, MONSTER_ARMIES } from './units-that-fly-sail-or-can-be-carried-through-the-air.ts';

const THE_ROW = THE_ALIGNMENT_ORDERS.embargo.theNumbers;

/** A realm as an Embargo reads it: the last turn one covers, if any. */
export interface ARealmAsAnEmbargoReadsIt {
  readonly _embargoedUntil?: number | null | undefined;
}

/** Whether a realm is under an Embargo in the turn given (its Early Winter, its recruits). */
export function isARealmUnderAnEmbargo(realm: ARealmAsAnEmbargoReadsIt | null | undefined, theTurn: number): boolean {
  const until = realm?._embargoedUntil;
  return until != null && until >= theTurn;
}

/** The last turn an Embargo laid in `theTurn` covers, kept with the end of one laid before if that is later (R-391). */
export function theTurnAnEmbargoEndsIn(theTurn: number, theEndAlready: number | null | undefined): number {
  return Math.max(theTurn + THE_ROW.theTurns.value - 1, theEndAlready ?? -Infinity);
}

/** The gold an Embargo cuts from a province income: its share, rounded down (integer maths, as Markets'). */
export function theTaxAnEmbargoCuts(theProvinceIncome: number): number {
  return Math.floor((Math.max(0, theProvinceIncome) * THE_ROW.theShareOfTheTax.value) / 100);
}

/** The price a realm under an Embargo pays to recruit a company of a type: a Creature's or a Monster's times the row's
 *  factor; any other's as it is. */
export function thePriceOfACompanyUnderAnEmbargo(thePrice: number, theType: string): number {
  return CREATURE_ARMIES.has(theType) || MONSTER_ARMIES.has(theType)
    ? thePrice * THE_ROW.theFactorOnABeastsPrice.value
    : thePrice;
}

/** The Embargo's price, in gold. */
export const THE_PRICE_OF_AN_EMBARGO = THE_ROW.thePrice.value;

/** Why a king may not lay an Embargo on the realm named, or none. Each fact is asked only once the checks before it
 *  have passed. */
export function whyAKingMayNotLayAnEmbargo(facts: {
  /** The realm named, or null for none (or a realm the game doesn't hold). */
  readonly theRealm: number | null;
  readonly hisRealm: number;
  readonly hasHisCrownMetIt: () => boolean;
  readonly theTreasury: () => number;
}):
  | { readonly refused: 'it names no other realm' }
  | { readonly refused: 'his crown has not met it' }
  | { readonly refused: 'the treasury cannot pay' }
  | { readonly refused: null } {
  if (facts.theRealm === null || facts.theRealm === facts.hisRealm) return { refused: 'it names no other realm' };
  if (!facts.hasHisCrownMetIt()) return { refused: 'his crown has not met it' };
  if (facts.theTreasury() < THE_PRICE_OF_AN_EMBARGO) return { refused: 'the treasury cannot pay' };
  return { refused: null };
}
