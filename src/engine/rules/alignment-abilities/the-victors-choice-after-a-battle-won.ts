// The Victor's Choice after a battle won (B-09b): "fate: a realm's alignment gives its victor his choice after a
// battle", Good's row. Its numbers are its row's (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts);
// the setting a hero with none takes is R-265's (theVictorsChoiceAHeroTakes, rules-on-plain-values). The runner
// (the-registry-of-alignment-abilities.ts) asks it of the victor's realm's alignment; the battles' applier
// (src/engine/battle/the-victors-choice-after-a-battle-he-won.ts) takes the choice on the world. It draws no die.
import {
  ALIGNMENT_ABILITIES,
  type AlignmentAbilitySlug,
} from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { KC_QUALITY_TIERS } from '../../../content/kingdoms-call-data.ts';
import { theVictorsChoiceAHeroTakes } from '../../rules-on-plain-values/the-victors-choice-a-hero-takes-and-the-creed-whose-heroes-make-one.ts';
import type {
  ACompanyTheVictorsChoiceWeighs,
  AVictoryAsTheVictorsChoiceWeighsIt,
  TheStagesOfEachHookPoint,
  TheVictorsChoiceAfterABattle,
  WhatBecomesOfACompanyMercyChose,
} from '../the-registry-of-content-effects.ts';

type TheFateStages = TheStagesOfEachHookPoint['fate'];

const THE_ROW = ALIGNMENT_ABILITIES['the-victors-choice'];

/** A quality's place among the tiers, lowest first (-1 for one the tiers don't hold). */
const theTierOf = (quality: string): number => KC_QUALITY_TIERS.findIndex((q) => q === quality);

/** The places of the companies, the best first: the highest quality, then the highest recruit price; the first
 *  handed in first among equals. */
function theBestFirst(theCompanies: readonly ACompanyTheVictorsChoiceWeighs[]): number[] {
  return theCompanies
    .map((_, at) => at)
    .sort((x, y) => {
      const a = theCompanies[x],
        b = theCompanies[y];
      if (!a || !b) return 0;
      return (
        theTierOf(b.itsQualityBefore) - theTierOf(a.itsQualityBefore) || b.itsRecruitPrice - a.itsRecruitPrice || x - y
      );
    });
}

/** Mercy: the best beaten companies, as many as the row takes a battle, each at its share of its recruit price, rounded
 *  up; a beast with no room left in his beast command, or one his realm's gold no longer covers, is not taken. */
function mercy(facts: AVictoryAsTheVictorsChoiceWeighsIt): TheVictorsChoiceAfterABattle | null {
  const theBest = theBestFirst(facts.theBeatenThatDropAStep).slice(
    0,
    THE_ROW.theNumbers.theCompaniesMercyTakesABattle.value,
  );
  if (theBest.length === 0) return null;
  let theRoom = facts.theRoomInHisBeastCommand,
    theGold = facts.theGoldOfHisRealm;
  const theCompanies = theBest.map((theCompany) => {
    const it = facts.theBeatenThatDropAStep[theCompany];
    const thePrice = Math.ceil(
      (it?.itsRecruitPrice ?? 0) * THE_ROW.theNumbers.theShareOfTheRecruitPriceMercyCosts.value,
    );
    let whatBecomesOfIt: WhatBecomesOfACompanyMercyChose = 'it joins him';
    if (it?.itNeedsRoomInHisBeastCommand && theRoom < 1) whatBecomesOfIt = 'he has no room to lead it';
    else if (theGold < thePrice) whatBecomesOfIt = 'his realm cannot pay';
    else {
      theGold -= thePrice;
      if (it?.itNeedsRoomInHisBeastCommand) theRoom -= 1;
    }
    return { theCompany, thePrice, whatBecomesOfIt };
  });
  return { choice: 'mercy', theCompanies };
}

/** Parole: the row's gold for each beaten company that drops a step. */
function parole(facts: AVictoryAsTheVictorsChoiceWeighsIt): TheVictorsChoiceAfterABattle | null {
  const theCompanies = facts.theBeatenThatDropAStep.length;
  if (theCompanies === 0) return null;
  return { choice: 'parole', theCompanies, theGold: theCompanies * THE_ROW.theNumbers.theGoldOfAParole.value };
}

/** Tend the Wounded: the best of his fallen lives, a step lower (a Green one stays Green). */
function tendTheWounded(facts: AVictoryAsTheVictorsChoiceWeighsIt): TheVictorsChoiceAfterABattle | null {
  const [theCompany] = theBestFirst(facts.hisFallen);
  const it = theCompany === undefined ? undefined : facts.hisFallen[theCompany];
  if (theCompany === undefined || !it) return null;
  const theTier = theTierOf(it.itsQualityBefore);
  const itsQualityAfter = theTier > 0 ? (KC_QUALITY_TIERS[theTier - 1] ?? it.itsQualityBefore) : it.itsQualityBefore;
  return { choice: 'tend the wounded', theCompany, itsQualityAfter };
}

/** "fate: a realm's alignment gives its victor his choice after a battle": the Victor's Choice. */
export const A_REALMS_ALIGNMENT_GIVES_ITS_VICTOR_HIS_CHOICE_AFTER_A_BATTLE = {
  'the-victors-choice': (facts) => {
    const theChoice = theVictorsChoiceAHeroTakes(facts.theSetting);
    if (theChoice === 'mercy') return mercy(facts);
    if (theChoice === 'parole') return parole(facts);
    return tendTheWounded(facts);
  },
} satisfies Partial<
  Record<AlignmentAbilitySlug, TheFateStages["a realm's alignment gives its victor his choice after a battle"]>
>;
