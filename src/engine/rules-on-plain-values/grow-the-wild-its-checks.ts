// ── GROW THE WILD: ITS CHECKS (B-09i item 11, R-363, R-364) ────
// The engine's rules of a hero, an army, an item, a level or a number, never the world, live in this folder
// (src/engine/rules-on-plain-values/): its files import only src/content and each other, so the player portal can
// share them (P1-11a). The resolver, the bots and the order form ask the same checks.
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';

const GROW = THE_ALIGNMENT_ORDERS['grow-the-wild'];

/** The two grounds the wild grows (R-363: the order names one). */
export const THE_GROUNDS_THE_WILD_GROWS = ['forest', 'jungle'] as const;
export type AGroundTheWildGrows = (typeof THE_GROUNDS_THE_WILD_GROWS)[number];
/** The two grounds the wild grows over (R-364): plains (the terrain tables' 'plain') and desert. */
export const THE_GROUNDS_THE_WILD_GROWS_OVER: readonly string[] = ['plain', 'desert'];

/** The ground an order names, or null when it names neither forest nor jungle (its case and spaces ignored). */
export function theGroundTheOrderNames(what: string | null | undefined): AGroundTheWildGrows | null {
  const asWritten = (what ?? '').trim().toLowerCase();
  return THE_GROUNDS_THE_WILD_GROWS.find((g) => g === asWritten) ?? null;
}

/** The ground a province will have at the turn's end, which Grow the Wild reads and writes: under a Flood, the land
 *  beneath the water; on a parted sea, the sea; else its ground. */
export function theGroundBeneath(p: {
  readonly terrain: string;
  readonly _flood?: { readonly orig: string } | undefined;
  readonly _partSea?: { readonly orig: string } | undefined;
}): string {
  return p._flood?.orig ?? p._partSea?.orig ?? p.terrain;
}

/** Why a hero may not grow the wild where he stands, each check in the turn's order, or (refused: null) its price. */
export type WhyAHeroMayNotGrowTheWild =
  | { readonly refused: 'it names neither forest nor jungle' }
  | { readonly refused: 'it is not a province of his realm' }
  | { readonly refused: 'it is not plains or desert' }
  | { readonly refused: 'he lacks the Druid'; readonly theLeastDruid: number }
  | { readonly refused: 'the treasury cannot pay'; readonly thePrice: number }
  | { readonly refused: null; readonly thePrice: number; readonly theGround: AGroundTheWildGrows };
/** The facts Grow the Wild's checks read, each asked only once the checks before it have passed. */
export interface TheFactsGrowTheWildsChecksRead {
  /** What the order names (its target). */
  readonly whatTheOrderNames: string | null | undefined;
  readonly itIsHisRealms: boolean;
  /** The ground the province will have at the turn's end (theGroundBeneath). */
  readonly theGroundBeneath: () => string;
  /** His Druid as a mastery reads it (R-356). */
  readonly theDruidHeCounts: () => number;
  readonly theTreasury: () => number;
}
/** Why a hero may not grow the wild in the province he stands in, or (refused: null) that he may (R-363, R-364): the
 *  order names forest or jungle; the province is his realm's; its ground is plains or desert; his Druid counts the
 *  row's least; and the treasury holds the row's price. */
export function whyAHeroMayNotGrowTheWild(facts: TheFactsGrowTheWildsChecksRead): WhyAHeroMayNotGrowTheWild {
  const thePrice = GROW.theNumbers.thePrice.value;
  const theLeastDruid = GROW.theNumbers.theLeastDruid.value;
  const theGround = theGroundTheOrderNames(facts.whatTheOrderNames);
  if (theGround === null) return { refused: 'it names neither forest nor jungle' };
  if (!facts.itIsHisRealms) return { refused: 'it is not a province of his realm' };
  if (!THE_GROUNDS_THE_WILD_GROWS_OVER.includes(facts.theGroundBeneath()))
    return { refused: 'it is not plains or desert' };
  if (facts.theDruidHeCounts() < theLeastDruid) return { refused: 'he lacks the Druid', theLeastDruid };
  if (facts.theTreasury() < thePrice) return { refused: 'the treasury cannot pay', thePrice };
  return { refused: null, thePrice, theGround };
}
