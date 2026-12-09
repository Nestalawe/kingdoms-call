// The Victor's Choice after a battle he won (B-09b): both battles call it once both sides' fates are rolled and before
// the graves, for the commander of the side that won (between heroes, the attacker or the defender; against a
// province's defenders, the attacker: a province's defenders have no commander of a realm). It asks the alignment
// abilities' registry ("fate: a realm's alignment gives its victor his choice after a battle") with the alignment of
// the realm he serves (R-260) and the setting on his plan, and takes the choice on the world:
// - Mercy: each beaten company the choice takes leaves the beaten host (marked disbanded, as a Green one that drops
//   is), and a fresh company of its type, race and name joins him at the quality it dropped to: on the battle's list
//   of his side (which the battle's end makes his host) and on his real record (battles run on copies, and each caller
//   keeps his real record's companies that are neither dead nor disbanded); his realm pays its price. One not taken
//   drops its step as it did.
// - Parole: his realm earns the gold.
// - Tend the Wounded: the fallen company lives (its death mark wiped, so no grave records it), at the quality given.
// Each choice taken writes one line (its fact: "the victor's choice after the battle", the words in the views). A dead
// commander chooses nothing, nor one of no realm. A phantom and a company that leaves no grave (R-254) are not among
// his fallen.
import { thePriceOfACompanyOfAType } from '../rules-on-plain-values/the-price-of-a-company-of-a-type-and-the-wage-a-company-draws-before-its-cuts.ts';
import {
  countsAgainstBeastCommand,
  unitAsItsRealmSeesIt,
} from '../rules-on-plain-values/beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts';
import { whereACompanyThatLeavesNoGraveReturns } from '../rules-on-plain-values/a-company-that-leaves-no-grave-a-summoned-elemental-a-groves-ents-or-a-wild-hunts-beast.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { theVictorsChoiceARealmsAlignmentGivesAfterABattle } from '../rules/the-registry-of-alignment-abilities.ts';
import type { ACompanyTheVictorsChoiceWeighs } from '../rules/the-registry-of-content-effects.ts';
import { theAlignmentOfTheRealmAHeroServes } from '../heroes/skills-and-hp.ts';
import { beastCommandRoom } from '../world/tables.ts';
import { narrate } from '../turn/events-and-their-audiences.ts';
import type { NarrativeLine } from '../turn/events-and-their-audiences.ts';
import type { TurnContext } from '../turn/context.ts';
import type { ArmyInABattle, HeroInABattle } from '../army-tables.ts';
import { realCharOf } from './best-commander.ts';

/** A beaten company that dropped a step, as rollUnitFates hands it on: the company (at the quality it dropped to, or
 *  disbanded where it was Green) and its quality before the drop. */
export interface ABeatenCompanyThatDroppedAStep {
  readonly theCompany: ArmyInABattle;
  readonly itsQualityBefore: string;
}

/** A company as the choice weighs it. */
const weighed = (theCompany: ArmyInABattle, itsQualityBefore: string): ACompanyTheVictorsChoiceWeighs => ({
  itsQualityBefore,
  itsRecruitPrice: thePriceOfACompanyOfAType(theCompany.type),
  itNeedsRoomInHisBeastCommand: countsAgainstBeastCommand(unitAsItsRealmSeesIt(theCompany)),
});

/** The Victor's Choice after a battle `theVictor` won as his side's commander: `hisSidesCompanies` is the battle's
 *  list of his side's companies (before the battle's end filters it into his host), `theBeatenThatDroppedAStep` what
 *  rollUnitFates handed on for the beaten side. */
export function theVictorsChoiceAfterABattleHeWon(
  turnContext: TurnContext,
  theVictor: HeroInABattle,
  theVictorsSide: 'the attacker' | 'the defender',
  hisSidesCompanies: ArmyInABattle[],
  theBeatenThatDroppedAStep: readonly ABeatenCompanyThatDroppedAStep[],
  narrative: NarrativeLine[],
): void {
  const { G } = turnContext;
  if (theVictor.player == null || asItsGuardReadsIt(theVictor.alive) === false || theVictor.killedThisTurn) return;
  const hisRealm = G.players[theVictor.player];
  if (!hisRealm) return;
  const theAlignment = theAlignmentOfTheRealmAHeroServes(G.players, theVictor);
  const hisRealSelf = realCharOf(turnContext, theVictor) ?? theVictor;
  const hisFallen = hisSidesCompanies.filter(
    (a) => a._died && !a._phantom && !a._phantomOf && whereACompanyThatLeavesNoGraveReturns(a) === null,
  );
  const theChoice = theVictorsChoiceARealmsAlignmentGivesAfterABattle(theAlignment, {
    theSetting: theVictor.encounterPlan?.victorsChoice,
    theBeatenThatDropAStep: theBeatenThatDroppedAStep.map((d) => weighed(d.theCompany, d.itsQualityBefore)),
    hisFallen: hisFallen.map((a) => weighed(a, a.quality)),
    theRoomInHisBeastCommand: beastCommandRoom(hisRealSelf, G.characters, theAlignment),
    theGoldOfHisRealm: hisRealm.gold || 0,
  });
  if (!theChoice) return;
  const victorName = theVictor.name;
  if (theChoice.choice === 'parole') {
    hisRealm.gold = (hisRealm.gold || 0) + theChoice.theGold;
    narrate(narrative, {
      kind: "the victor's choice after the battle",
      victorName,
      theVictorsSide,
      theChoice: {
        kind: 'the beaten companies are granted parole',
        companies: theChoice.theCompanies,
        gold: theChoice.theGold,
      },
    });
    return;
  }
  if (theChoice.choice === 'tend the wounded') {
    const theCompany = hisFallen[theChoice.theCompany];
    if (!theCompany) return;
    delete theCompany._died;
    theCompany.quality = theChoice.itsQualityAfter;
    narrate(narrative, {
      kind: "the victor's choice after the battle",
      victorName,
      theVictorsSide,
      theChoice: {
        kind: 'his best fallen company is tended',
        unitName: theCompany.unitName,
        unitType: theCompany.type,
        qualityAfter: theChoice.itsQualityAfter,
      },
    });
    return;
  }
  for (const taken of theChoice.theCompanies) {
    const theDrop = theBeatenThatDroppedAStep[taken.theCompany];
    if (!theDrop) continue;
    const theBeaten = theDrop.theCompany;
    if (taken.whatBecomesOfIt === 'it joins him') {
      hisRealm.gold = (hisRealm.gold || 0) - taken.thePrice;
      theBeaten._disbanded = true;
      const theNewCompany: ArmyInABattle = {
        type: theBeaten.type,
        quality: theBeaten.quality,
        race: theBeaten.race,
        unitName: theBeaten.unitName,
      };
      hisSidesCompanies.push(theNewCompany);
      if (hisRealSelf !== theVictor && hisRealSelf.armies !== hisSidesCompanies) hisRealSelf.armies.push(theNewCompany);
    }
    narrate(narrative, {
      kind: "the victor's choice after the battle",
      victorName,
      theVictorsSide,
      theChoice: {
        kind: 'the best beaten company is shown mercy',
        whatBecomesOfIt: taken.whatBecomesOfIt,
        unitName: theBeaten.unitName,
        unitType: theBeaten.type,
        quality: theBeaten.quality,
        gold: taken.thePrice,
      },
    });
  }
}
