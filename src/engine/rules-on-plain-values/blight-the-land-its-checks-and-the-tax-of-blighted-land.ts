// ── BLIGHT THE LAND: ITS CHECKS AND THE TAX OF BLIGHTED LAND (R-338 to R-340) ────
// The engine's rules of a hero, an army, an item, a level or a number, never the world, live in this folder
// (src/engine/rules-on-plain-values/): its files import only src/content and each other, so the player portal can
// share them. The resolver, the bots and the order form ask the same checks.
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';

const BLIGHT = THE_ALIGNMENT_ORDERS['blight-the-land'];

/** Why a hero may not blight the province he stands in, each check in the turn's order, or (refused: null) its price. */
export type WhyAHeroMayNotBlightAProvince =
  | { readonly refused: 'it is not a province of his realm' }
  | { readonly refused: 'it is a capital' }
  | { readonly refused: 'it is the sea' }
  | { readonly refused: 'it is blighted already' }
  | { readonly refused: 'the treasury cannot pay'; readonly thePrice: number }
  | { readonly refused: null; readonly thePrice: number };
/** The facts Blight the Land's checks read, each asked only once the checks before it have passed. */
export interface TheFactsABlightsChecksRead {
  readonly itIsHisRealms: boolean;
  /** Whether it is any realm's founding capital. */
  readonly isItACapital: () => boolean;
  /** Whether it is a sea province (the sea is never blighted; every land province may be, the wild's too: R-529). */
  readonly isItSea: () => boolean;
  readonly isItBlightedAlready: () => boolean;
  readonly theTreasury: () => number;
}
/** Why a hero may not blight the province he stands in, or (refused: null) that he may (R-338, R-529): it must be his
 *  realm's; never the sea; never a capital; never blighted already; and the treasury must hold the row's price. Any
 *  land may be blighted, a people's or the wild's (Creature and Monster land). */
export function whyAHeroMayNotBlightAProvince(facts: TheFactsABlightsChecksRead): WhyAHeroMayNotBlightAProvince {
  const thePrice = BLIGHT.theNumbers.thePrice.value;
  if (!facts.itIsHisRealms) return { refused: 'it is not a province of his realm' };
  if (facts.isItSea()) return { refused: 'it is the sea' };
  if (facts.isItACapital()) return { refused: 'it is a capital' };
  if (facts.isItBlightedAlready()) return { refused: 'it is blighted already' };
  if (facts.theTreasury() < thePrice) return { refused: 'the treasury cannot pay', thePrice };
  return { refused: null, thePrice };
}

/** A province's tax on blighted land: the row's, whatever would add to it (R-339); elsewhere as it is. */
export function theTaxOfAProvinceOnBlightedLand(o: { readonly theTax: number; readonly isItBlighted: boolean }) {
  return o.isItBlighted ? BLIGHT.theNumbers.theTaxOfBlightedLand.value : o.theTax;
}
