// ── TRADE PACT: ITS CHECKS (B-09l items 2-3, R-398) ────
// The engine's rules of a hero, an army, an item, a level or a number, never the world, live in this folder
// (src/engine/rules-on-plain-values/): its files import only src/content and each other, so the player portal can
// share them (P1-11a). The resolver, the bots and the order form ask the same checks.
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { KC_HUMANOID_RACES } from '../../content/kingdoms-call-data.ts';

const PACT = THE_ALIGNMENT_ORDERS['trade-pact'];

/** Why a hero may not make a Trade Pact for the province he stands in, each check in the turn's order, or (refused:
 *  null) its price. */
export type WhyAHeroMayNotMakeATradePact =
  | { readonly refused: 'it is held' }
  | { readonly refused: 'its people are not humanoid' }
  | { readonly refused: 'the treasury cannot pay'; readonly thePrice: number }
  | { readonly refused: null; readonly thePrice: number };
/** The facts a Trade Pact's checks read: the province he stands in, and his realm's treasury (asked last). */
export interface TheFactsATradePactsChecksRead {
  /** The realm that holds the province, or null for none. */
  readonly theOwner: number | null;
  readonly itIsSea: boolean;
  /** Its people: a humanoid race, 'Primal:<kind>' for creatures or monsters, none for the sea. */
  readonly theRace: string | null | undefined;
  readonly theTax: number;
  readonly theTreasury: () => number;
}

/** Whether a province's people are humanoid (Human, Elven, Dwarven or Orcish). */
export function areAProvincesPeopleHumanoid(theRace: string | null | undefined): boolean {
  return KC_HUMANOID_RACES.some((r) => r === theRace);
}

/** Why a hero may not make a Trade Pact for the province he stands in, or (refused: null) that he may: no realm holds
 *  it; it is land whose people are humanoid; and the treasury holds its price, the row's gold for each point of its
 *  tax (R-398: no other limit). */
export function whyAHeroMayNotMakeATradePact(facts: TheFactsATradePactsChecksRead): WhyAHeroMayNotMakeATradePact {
  if (facts.theOwner !== null) return { refused: 'it is held' };
  if (facts.itIsSea || !areAProvincesPeopleHumanoid(facts.theRace)) return { refused: 'its people are not humanoid' };
  const thePrice = PACT.theNumbers.thePriceOfAPointOfTaxOfUnclaimedLand.value * Math.max(0, facts.theTax);
  if (facts.theTreasury() < thePrice) return { refused: 'the treasury cannot pay', thePrice };
  return { refused: null, thePrice };
}
