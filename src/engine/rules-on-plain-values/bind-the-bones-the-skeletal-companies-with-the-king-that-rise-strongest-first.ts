// Bind the Bones (B-09g item 5; R-327, R-328): the skeletal companies an Undead king's order raises a quality tier,
// each, up to its row's highest tier, for its row's price a company. Those that may rise are the skeletal ones below
// that tier; when the treasury can't pay for all, the strongest rise first: the highest tier first, then the stronger
// kind (its base strength), then the order they are handed in (the king's host, the garrison, the other heroes'
// hosts: the builder's reading, for a maintainer to confirm), until the gold runs out. The resolver
// (orders/alignment/bind-the-bones-…ts), the order form and the bots read it.
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { KC_QUALITY_TIERS } from '../../content/kingdoms-call-data.ts';
import { UNIT_BASE_STR } from './unit-types-and-base-strength.ts';

/** A company as Bind the Bones reads it: its kind, its quality tier and whether it is of the risen dead. */
export interface ACompanyBindTheBonesReads {
  readonly type: string;
  readonly quality: string;
  readonly isItSkeletal: boolean;
}

/** The companies that rise (the strongest first), the gold they cost, and how many might rise with gold enough. */
export interface WhatBindTheBonesRaises<TheCompany> {
  readonly theRising: readonly TheCompany[];
  readonly thePrice: number;
  readonly thoseThatMayRise: number;
}

/** The row's numbers: the price of a company and the highest tier a company rises to. */
const theRow = ALIGNMENT_ABILITIES['bind-the-bones'].theNumbers;
const theTierOf = (q: string): number => KC_QUALITY_TIERS.findIndex((t) => t === q);

/** The companies Bind the Bones raises, of those handed (in the order the king's host, the garrison, the other heroes'
 *  hosts), with the treasury given. */
export function theCompaniesBindTheBonesRaises<TheCompany extends ACompanyBindTheBonesReads>(
  theCompanies: readonly TheCompany[],
  theTreasury: number,
): WhatBindTheBonesRaises<TheCompany> {
  const theHighest = theTierOf(theRow.theHighestTier.value);
  const thePriceOfOne = theRow.thePriceOfACompany.value;
  const thoseThatMay = theCompanies
    .map((company, i) => ({ company, i, tier: theTierOf(company.quality) }))
    .filter((x) => x.company.isItSkeletal && x.tier >= 0 && x.tier < theHighest);
  const theStrongestFirst = [...thoseThatMay].sort(
    (a, b) =>
      b.tier - a.tier || (UNIT_BASE_STR[b.company.type] ?? 0) - (UNIT_BASE_STR[a.company.type] ?? 0) || a.i - b.i,
  );
  const theGoldPaysFor = Math.max(0, Math.floor(theTreasury / thePriceOfOne));
  const theRising = theStrongestFirst.slice(0, theGoldPaysFor).map((x) => x.company);
  return { theRising, thePrice: theRising.length * thePriceOfOne, thoseThatMayRise: thoseThatMay.length };
}

/** The tier a company rises to: the next above its own. */
export function theTierACompanyRisesTo(theQuality: string): string {
  return KC_QUALITY_TIERS[theTierOf(theQuality) + 1] ?? theQuality;
}
