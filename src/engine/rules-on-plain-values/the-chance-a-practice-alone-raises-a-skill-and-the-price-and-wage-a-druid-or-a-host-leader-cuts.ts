// ── The chance a practice alone raises a skill, and the price and wage a Druid or the Host-Leader cuts ──
// The engine's rules of a hero, an army, an item, a level or a number, never the world, live in this folder
// (src/engine/rules-on-plain-values/): its files import only src/content and each other, so the player portal can share
// them; the order form's practice note and gold ledger can ask the turn's own: the chance a Practice Skill order raises
// a skill when he practises alone (src/engine/orders/research-and-practice-orders-…ts; the report's table of chances
// reads its levels); a Druid 6 recruiter's half price for a beast (src/engine/orders/recruit-and-hire-orders-…ts); and
// the wages Early Winter charges after each cut that reads no registry (src/engine/turn/early-winter-…ts, and the
// report's forecast of them in src/views/turn-report.ts): the companies that draw none, a beast's half wage under a
// Druid 6 leader or a Druidic Wonder, and the Host-Leader's 1g a company he leads, none of them below 1g (R-172). The
// upkeep discoveries' cut reads the discoveries' registry, so it stays engine side (discUpkeepWage). The Druid's and
// the Host-Leader's numbers are their rows in the economy's rules
// (src/content/the-economys-rules-their-keys-names-and-numbers.ts), and Early Winter and the forecast ask these through
// the economy's registry; the order form's ledger and the army card ask them here.
import { THE_ECONOMYS_RULES } from '../../content/the-economys-rules-their-keys-names-and-numbers.ts';
import {
  MINOR_TITLES,
  type AMinorTitleAsItsRowWritesIt,
} from '../../content/the-minor-titles-their-keys-names-perks-requirements-and-how-each-holder-is-found.ts';
import { RACE_GIFTS, THE_RACE_GIFTS_IN_PLAY } from '../../content/the-race-gifts-their-keys-races-and-numbers.ts';
import { CREATURE_ARMIES, MONSTER_ARMIES } from './units-that-fly-sail-or-can-be-carried-through-the-air.ts';
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';

/** The Druid's half and the Host-Leader's cut: their numbers, from their rows in the economy's rules. */
const THE_DRUIDS_HALF = THE_ECONOMYS_RULES['a-druid-halves-a-beasts-price-and-wage'].theNumbers;
const THE_HOST_LEADERS_CUT = THE_ECONOMYS_RULES['the-host-leaders-cut-of-his-companies-wages'].theNumbers;

/** The chance, in percent, a practice alone raises a skill from each level below mastery: 25% at level 0 down to 5%
 *  at level 4 (the report's table of chances shows these). */
export const THE_PERCENT_CHANCE_A_PRACTICE_ALONE_RAISES_A_SKILL_FROM_EACH_LEVEL: readonly number[] = [
  25, 20, 15, 10, 5,
];

/** Practice's cap: a practice raises a skill to this level at most (experience in the field raises it past it). */
export const THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN = 5;

/** Whether a skill at this level is past what practice can raise (level 5 or more): no roll is made. */
export function aSkillAtThisLevelIsPractisedNoFurther(theLevelHeHolds: number): boolean {
  return theLevelHeHolds >= THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN;
}

/** The base chance (0 to 1) a practice alone raises a skill from the level he holds at the phase's start (a level of
 *  4 or more reads level 4's). */
export function theBaseChanceAPracticeAloneRaisesASkill(theLevelHeHolds: number): number {
  return Number(THE_PERCENT_CHANCE_A_PRACTICE_ALONE_RAISES_A_SKILL_FROM_EACH_LEVEL[Math.min(theLevelHeHolds, 4)]) / 100;
}

/** Perseverance: each practice of a skill he failed this turn multiplies his next practice of that same skill by 1.2
 *  (R-571). */
export function thePerseveranceOfAHeroWhoFailedPracticesThisTurn(thePracticesHeFailedThisTurn: number): number {
  return Math.pow(1.2, thePracticesHeFailedThisTurn);
}

/** Paired practice: a hero who practises beside a peer (a comrade at his own level of the skill, and none above it)
 *  raises it at his chance alone times this. The practice orders multiply by it. */
export const THE_FACTOR_A_PEER_BESIDE_HIM_MULTIPLIES_A_HEROS_PRACTICE_BY = 1.5;

/** Quick learners: a Human of a Human realm practises at ×1.5 (its row of the race gifts). */
export function theShareAQuickLearnerPractisesAt(isHeAHumanOfAHumanRealm: boolean): number {
  return isHeAHumanOfAHumanRealm ? RACE_GIFTS['quick-learners'].theLearning : 1;
}

/** Whether a hero is a quick learner: he and his realm are both of Quick learners' race (its row of the race gifts).
 *  The order form's practice note asks it; the turn asks the race gifts' runner
 *  (doesAGiftOfHisRealmsRaceQuickenAHerosLearning, src/engine/rules/the-registry-of-the-race-gifts.ts), which reads
 *  the same row. This is a second reader of that row, because the player portal may not import src/engine/rules/; a
 *  unit test holds the two to the same answer over every pair of races. It reads Quick learners' row alone, not the
 *  stage's order of gifts: if a second gift that quickens a hero's learning ever joins, this must ask it too. A gift
 *  that isn't in play makes no hero a quick learner, as the runner has it (R-431). */
export function isAHeroAQuickLearnerByHisRaceAndHisRealms(
  theHerosRace: string | null | undefined,
  theRealmsRace: string | null | undefined,
): boolean {
  const theGift = RACE_GIFTS['quick-learners'];
  const inPlay: readonly string[] = THE_RACE_GIFTS_IN_PLAY;
  return inPlay.includes('quick-learners') && theHerosRace === theGift.race && theRealmsRace === theGift.race;
}

/** The chance (0 to 1) a hero practising alone raises his skill: the base by the level he holds, plus what his realm's
 *  discoveries add, times his perseverance (his failures at this skill this turn) and his quick learners' share. Peers and a mentor work on top of it. */
export function theChanceAHeroPractisingAloneRaisesHisSkill(
  theLevelHeHolds: number,
  whatHisRealmsDiscoveriesAdd: number,
  thePracticesHeFailedThisTurn: number,
  isHeAHumanOfAHumanRealm: boolean,
): number {
  return (
    (theBaseChanceAPracticeAloneRaisesASkill(theLevelHeHolds) + whatHisRealmsDiscoveriesAdd) *
    thePerseveranceOfAHeroWhoFailedPracticesThisTurn(thePracticesHeFailedThisTurn) *
    theShareAQuickLearnerPractisesAt(isHeAHumanOfAHumanRealm)
  );
}

/** Whether a company of this type is a beast whose price and wage a Druid halves (a creature or a monster). */
export function aCompanyIsABeastADruidHalves(theType: string): boolean {
  return CREATURE_ARMIES.has(theType) || MONSTER_ARMIES.has(theType);
}

/** The price a Druid 6 recruiter pays for a beast: half (his row's share), rounded down. */
export function thePriceADruidPaysForABeast(thePrice: number): number {
  return Math.floor(thePrice * THE_DRUIDS_HALF.theShareOfThePriceAndTheWage);
}

/** Whether a leader's beasts pay half wages: he holds Druid 6, or his realm has built the Druidic Wonder (asked only
 *  when he doesn't, as the turn asks it). */
export function aLeadersBeastsPayHalfWages(
  heHoldsDruidSix: boolean,
  hisRealmHasBuiltTheDruidicWonder: () => boolean,
): boolean {
  return heHoldsDruidSix || hisRealmHasBuiltTheDruidicWonder();
}

/** Whether The Wood Provides halves a company's wage (R-358): a Creature company (never a Monster) in the host of
 *  a hero of a Druidic realm, the host standing in a forest or jungle province as the turn ends (a garrison is no host:
 *  the caller asks it for a hero's companies only). Its half is the Druid's (theWageABeastPaysUnderADruid), never a
 *  second one (R-359): the caller halves a company once, whichever halves it. */
export function doesTheWoodProvideForACompany(
  hisRealmsAlignment: string | null | undefined,
  theTerrainHisHostStandsIn: string | null | undefined,
  theType: string,
): boolean {
  return (
    hisRealmsAlignment === ALIGNMENT_ABILITIES['the-wood-provides'].alignment &&
    (theTerrainHisHostStandsIn === 'forest' || theTerrainHisHostStandsIn === 'jungle') &&
    CREATURE_ARMIES.has(theType)
  );
}
/** The wage a beast pays under a Druid: half (his row's share), rounded down, at least his row's least wage (1g). */
export function theWageABeastPaysUnderADruid(theWage: number): number {
  return Math.max(THE_DRUIDS_HALF.theLeastWage, Math.floor(theWage * THE_DRUIDS_HALF.theShareOfThePriceAndTheWage));
}

/** A company as the wages read it: one borrowed for a while (summoned), and a Wild Hunt beast's last turn. */
export interface ACompanyAsTheWagesReadIt {
  readonly _temporary?: unknown;
  readonly _wildHuntUntilTurn?: number | null | undefined;
}

/** Whether a company draws no wage: one borrowed for a while (a summoned elemental) or a Wild Hunt beast. */
export function aCompanyDrawsNoWage(theCompany: ACompanyAsTheWagesReadIt): boolean {
  return Boolean(theCompany._temporary) || theCompany._wildHuntUntilTurn != null;
}

/** The wages of the companies the Host-Leader saves on: those he leads that draw a wage, each at the wage it pays after
 *  its other cuts (the caller's: Early Winter's wages and the report's forecast). */
export function theWagesOfTheCompaniesTheHostLeaderSavesOn<TheCompany extends ACompanyAsTheWagesReadIt>(
  theCompaniesHeLeads: readonly TheCompany[],
  theWageItPays: (theCompany: TheCompany) => number,
): number[] {
  return theCompaniesHeLeads.filter((a) => !aCompanyDrawsNoWage(a)).map(theWageItPays);
}

/** Whether a hero of these minor titles cuts his realm's company wages (the Host-Leader does), as each title's row says:
 *  the army card and the order form's ledger ask it of the titles the report names. The turn asks the minor titles'
 *  registry (aHerosTitlesCutHisRealmsCompanyWages), and a unit case holds the two alike for every title. */
export function doTheseMinorTitlesCutTheirHoldersRealmsCompanyWages(
  theTitlesHeHolds: readonly ({ readonly key?: unknown } | null | undefined)[] | null | undefined,
): boolean {
  return MINOR_TITLES.some(
    (row: AMinorTitleAsItsRowWritesIt) =>
      row.itsHolderCutsHisRealmsCompanyWages === true && (theTitlesHeHolds ?? []).some((t) => t?.key === row.key),
  );
}

/** The Host-Leader's cut of a realm's company wages: the gold he saves and the wages left. */
export interface TheHostLeadersCut {
  readonly theGoldSaved: number;
  readonly theWagesLeft: number;
}
/** The Host-Leader's cut (R-172, his perk's words "−1 per unit (min 1)"): his row's gold off each company he saves on,
 *  but none of them below his row's least wage (1g), so a company that pays 1g after its other cuts still pays 1g; the
 *  gold saved no more than the wages, the wages left never below 0. Handed the realm's company wages and the wage each
 *  company he saves on pays after its other cuts (theWagesOfTheCompaniesTheHostLeaderSavesOn). */
export function theHostLeadersCut(
  theCompanyWages: number,
  theWagesOfTheCompaniesHeSavesOn: readonly number[],
): TheHostLeadersCut {
  const { theGoldOnEachCompany, theLeastWageOfACompany } = THE_HOST_LEADERS_CUT;
  const theGoldHeCuts = theWagesOfTheCompaniesHeSavesOn.reduce(
    (theGold, theWage) => theGold + Math.min(theGoldOnEachCompany, Math.max(0, theWage - theLeastWageOfACompany)),
    0,
  );
  return {
    theGoldSaved: Math.min(theCompanyWages, theGoldHeCuts),
    theWagesLeft: Math.max(0, theCompanyWages - theGoldHeCuts),
  };
}
