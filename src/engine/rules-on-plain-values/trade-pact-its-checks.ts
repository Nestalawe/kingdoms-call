// ── TRADE PACT: ITS CHECKS (B-09l items 2-3, R-395..R-398) ────
// The engine's rules of a hero, an army, an item, a level or a number, never the world, live in this folder
// (src/engine/rules-on-plain-values/): its files import only src/content and each other, so the player portal can
// share them (P1-11a). The resolver, the bots and the order form ask the same checks.
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { KC_HUMANOID_RACES } from '../../content/kingdoms-call-data.ts';

const PACT = THE_ALIGNMENT_ORDERS['trade-pact'];

/** Why a hero may not make a Trade Pact for the province he stands in, each check in the turn's order, or (refused:
 *  null) its price and the holder's share of it. */
export type WhyAHeroMayNotMakeATradePact =
  | { readonly refused: 'it is his own realm’s' }
  | { readonly refused: 'its people are not humanoid' }
  | { readonly refused: 'it is a home province' }
  | { readonly refused: 'a battle there is unresolved' }
  | { readonly refused: 'its holder’s companies stand there' }
  | { readonly refused: 'the treasury cannot pay'; readonly thePrice: number }
  | { readonly refused: null; readonly thePrice: number; readonly theHoldersShare: number };
/** The facts a Trade Pact's checks read: the province he stands in, his realm, and its treasury (asked last). */
export interface TheFactsATradePactsChecksRead {
  /** The realm that holds the province, or null for none. */
  readonly theOwner: number | null;
  /** The hero's realm, by its seat. */
  readonly hisRealm: number;
  readonly itIsSea: boolean;
  /** Its people: a humanoid race, 'Primal:<kind>' for creatures or monsters, none for the sea. */
  readonly theRace: string | null | undefined;
  readonly theTax: number;
  /** Whether it is a realm's home province (its founding capital), whoever holds it now. */
  readonly isItAHomeProvince: () => boolean;
  /** Whether a company of the realm that holds it stands there: its garrison, or the host of a hero of it. */
  readonly doTheHoldersCompaniesStandThere: () => boolean;
  /** Whether a battle there is unresolved (B-09l review): the turn's check; the form and the bots, who can't see it,
   *  ask none. */
  readonly isABattleUnresolvedThere?: () => boolean;
  readonly theTreasury: () => number;
}

/** Whether a province's people are humanoid (Human, Elven, Dwarven or Orcish). */
export function areAProvincesPeopleHumanoid(theRace: string | null | undefined): boolean {
  return KC_HUMANOID_RACES.some((r) => r === theRace);
}

/** Why a hero may not make a Trade Pact for the province he stands in, or (refused: null) that he may: it is not his
 *  realm's; it is land whose people are humanoid; it is no realm's home province (R-397); no battle there is
 *  unresolved; if a realm holds it, none of that realm's companies stand there; and the treasury holds its price: the
 *  row's gold for each point of its tax, more for land a realm holds, of which the holder gets its share, rounded down
 *  (R-396). No other limit (R-398), and any realm's land, an ally's too (R-395). */
export function whyAHeroMayNotMakeATradePact(facts: TheFactsATradePactsChecksRead): WhyAHeroMayNotMakeATradePact {
  if (facts.theOwner === facts.hisRealm) return { refused: 'it is his own realm’s' };
  if (facts.itIsSea || !areAProvincesPeopleHumanoid(facts.theRace)) return { refused: 'its people are not humanoid' };
  if (facts.isItAHomeProvince()) return { refused: 'it is a home province' };
  if (facts.isABattleUnresolvedThere?.() === true) return { refused: 'a battle there is unresolved' };
  if (facts.theOwner !== null && facts.doTheHoldersCompaniesStandThere())
    return { refused: 'its holder’s companies stand there' };
  const thePriceOfAPoint =
    facts.theOwner === null
      ? PACT.theNumbers.thePriceOfAPointOfTaxOfUnclaimedLand.value
      : PACT.theNumbers.thePriceOfAPointOfTaxOfHeldLand.value;
  const thePrice = thePriceOfAPoint * Math.max(0, facts.theTax);
  if (facts.theTreasury() < thePrice) return { refused: 'the treasury cannot pay', thePrice };
  const theHoldersShare =
    facts.theOwner === null ? 0 : Math.floor(thePrice * PACT.theNumbers.theShareTheHolderGets.value);
  return { refused: null, thePrice, theHoldersShare };
}
