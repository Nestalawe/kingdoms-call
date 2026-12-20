// ── The engine's rules the player portal shares (plan P1-11a4; beasts and Druid, P1-11b3; the sea lift, P1-11b4; the
// order form's spells, P1-11c2; the mark check, P1-11c4; kin and feud, P1-11c5; the Warlock's extra cast, P1-23s; the
// Grand Cathedral's free Bless, P1-23ad; the hex step, P1-11d5 and d6; the alignment orders, P1-11d7; the beasts' two
// sets and the Druid mastery's guard, P1-11d12; the Explore gain, P1-11d14; what a march's order names,
// P1-11e9; where a column may step, P1-11e10; the pool a step spends, P1-11e11; the step toward a far province,
// P1-11e12; the items a Send Item hands over, P1-11e18; the companies a Recruit, a hand-over and a Pick Up move,
// P1-11e19; the order a season's heroes act in, P1-11e20) ────
// The player portal's one door to the engine (plan P1-11a, Decision 2): the rules of a hero, an army, an item, a level
// or a number that the order form and the report screens use, re-exported from src/engine/rules-on-plain-values/ and
// from nowhere else. That folder imports only src/content and itself, so the player page loads no other engine file
// and runs none of the engine's set-up. The portal calls them by the engine's names (Decision 3); each name here is
// one the portal uses (the order form's spell tables since P1-11c3, its target field's mark check since P1-11c4, the
// army card's kin and feud since P1-11c5, the hex step since P1-11d6: the order form's three hex tables call it; the
// alignment orders' names and the two checks of who may give one since P1-11d7: the order list reads them; the Creature
// and Monster sets and the units the Druid mastery lifts since P1-11d12: the army card and the unit labels read them; the
// share of a province an Explore order maps since P1-11d14: the Explore forecast asks it; what a march's order names since
// P1-11e9: the march forecast reads a Move's and a Forced March's target by it; where a column may step since P1-11e10:
// the march forecast asks whether the turn refuses a march; the pool a step spends since P1-11e11: the march forecast
// spends his pace by it; the step toward a far province since P1-11e12: the march forecast takes it as the turn does;
// the items a Send Item hands over since P1-11e18: the forecasts' replay hands them over, the Send Item field greys the
// Mithril suit; the companies a Recruit, a hand-over and a Pick Up move since P1-11e19: the forecasts' replay musters,
// hands over and takes them up by them, the beast command's room, the risen dead and the garrison's places; the order a
// season's heroes act in since P1-11e20: the forecasts' replay hands over a season's items in it, with the kind of
// order each name reads as; the companies a
// Blood Offering may take, gives and raises since P1-11e27: its rows lock the others, its hint and the Move note's
// column follow the turn's; the chance a practice alone raises a skill, and the level past which no roll is made,
// since P1-11e28: the Practice Skill note quotes them; a Druid's half price and half wage for a beast, and the
// Host-Leader's cut, since P1-11e29: the treasury ledger counts them; a wage after each cut and ceiling of a realm's
// discoveries, since P1-11e30: the ledger shares them under the room the report gives; the level a hero's skill counts
// at, since P1-11e33: the order form's level of a magic school asks it; the strength of a unit before the ground and
// the foe, with the items a hero uses and his mastery tier, since P1-11e38: the army card shows it; a guarded value
// read as it is, since P1-16e: the map's guards on a province's place, which its type requires; the creeds that war
// without warning, break an alliance into war and conquer by a doctrine, since P1-19ax2: the march's forecast, the
// diplomacy card's button and the order form's doctrine; the alignments one realm a game may hold, since P1-19ay1: the
// join form; a force's row's kind and its colour of six hex digits: the Chronicle draws a force's rows by them; the price
// of a company of a type, since B-06b: the treasury ledger prices a company the report's table prices at nothing;
// whether a race is the wild's and the wild's sub-race of a beast, and whether a hero is a quick learner, since B-06ak:
// the beasts' classes and the Practice Skill note ask them; the alignment a realm reads as, its own or
// a realm of none's, since B-06br: the order form's fields, the pre-order cards, the ledger and the report ask it;
// the wage a company pays on its realm's own ground under the Shield of the Realm, since B-09b: the treasury ledger
// and the army card count it; whether a sworn hero's vow forbids him to lead companies, since B-09b: the order list
// and the recruit's Muster to; whether it forbids a skill of his to rise, since B-09b: the Practice Skill field; the
// skeletal companies Bind the Bones raises, since B-09g: its field's forecast; Blight the Land's checks, since B-09h: its
// field's forecast).
// tests/static/the-player-portal-reaches-the-engine-only-through-src-shared.test.ts checks this file and the portal's
// own files.
export { whyAHeroMayNotBlightAProvince } from '../engine/rules-on-plain-values/blight-the-land-its-checks-and-the-tax-of-blighted-land.ts';
export {
  whyAHeroMayNotGrowTheWild,
  THE_GROUNDS_THE_WILD_GROWS,
} from '../engine/rules-on-plain-values/grow-the-wild-its-checks.ts';
export { whyAHeroMayNotMakeATradePact } from '../engine/rules-on-plain-values/trade-pact-its-checks.ts';
export { theCompaniesBindTheBonesRaises } from '../engine/rules-on-plain-values/bind-the-bones-the-skeletal-companies-with-the-king-that-rise-strongest-first.ts';
export { gameMetaOf } from '../engine/rules-on-plain-values/a-games-settings-read-from-its-row.ts';
export { dispFloor } from '../engine/rules-on-plain-values/a-number-shown-to-a-player-rounded-down.ts';
// a Spy on a hero's chance and the shares the realm's discoveries add where he spies, on the coast too (R-167)
export {
  theChanceASpyReadsAHeroBesideHim,
  theSharesARealmsDiscoveriesAddToASpyOnAHero,
} from '../engine/rules-on-plain-values/a-spy-on-a-hero-his-chance-and-the-shares-his-realms-discoveries-add-where-he-spies.ts';
export { isAProvinceOnTheCoast } from '../engine/rules-on-plain-values/whether-a-province-is-on-the-coast.ts';
export {
  THE_KIND_A_FORCES_ROW_CARRIES,
  aColourOfSixHexDigitsOrNone,
} from '../engine/rules-on-plain-values/a-forces-row-on-a-page-its-kind-and-its-colour-of-six-hex-digits.ts';
export { asItsGuardReadsIt } from '../engine/rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
export {
  alignDistP,
  heroHireWage,
} from '../engine/rules-on-plain-values/alignments-and-a-wandering-heros-hire-wage.ts';
export {
  TAMED_FLYER_TYPES_D,
  countsAgainstBeastCommand,
  druidALeaderBringsToAUnit,
  druidLevelALeaderNeeds,
  druidLevelTheMasteryCounts,
  druidMasteryGainOver,
  druidShortfall,
  getDruidLevel,
  theDruidAMasteryReads,
  strengthLeftByADruidShortfall,
  theDruidMasteryLiftsAUnitOfThisType,
  aMercenaryBandIsNotHiredIntoAFullColumn,
  theMostBeastsALeaderLeads,
  theRoomALeadersBeastCommandLeaves,
  whereARecruitedCompanyMusters,
} from '../engine/rules-on-plain-values/beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts';
export {
  isLegendaryItem,
  itemRaceOf,
  itemSlot,
  itemUsableBy,
  theItemsAHeroUses,
} from '../engine/rules-on-plain-values/items-slots-races-and-who-may-use-them.ts';
// the items a hero wears after an Equip Items order, and the share his worn items add to a march in (R-446): the
// forecasts' replay puts them on, the Explore note reads them at each march
export {
  normaliseEquipment,
  putOnTheItemsAnEquipItemsOrderNames,
} from '../engine/rules-on-plain-values/the-items-a-hero-wears-each-slots-room-and-what-an-equip-items-order-puts-on.ts';
// whether a hero a Charm seizes will hunt a quarry (R-446): the Encounter field greys his own lord's heroes
export { aHeroACharmSeizesWillNotHuntThisQuarry } from '../engine/rules-on-plain-values/whether-a-hero-a-charm-seizes-will-hunt-a-quarry.ts';
// whether a Philosopher's Stone used finds a company of the realm to raise, so is destroyed (R-129): the forecasts' replay
export {
  anItemIsAPhilosophersStone,
  thePhilosophersStoneFindsACompanyToRaise,
} from '../engine/rules-on-plain-values/the-companies-the-philosophers-stone-raises-a-tier-and-whether-it-finds-one.ts';
export { theExplorationTheMoversItemsAdd } from '../engine/rules-on-plain-values/the-share-of-a-province-a-heros-worn-items-add-as-he-marches-into-it.ts';
export { theMasteryTierATrainedLevelGives } from '../engine/rules-on-plain-values/the-quality-a-commanders-druid-8-or-necromancy-6-lifts-a-unit-to-and-the-minor-titles-army-perks.ts';
export { theStrengthAUnitHasBeforeTheGroundAndTheFoe } from '../engine/rules-on-plain-values/the-strength-a-unit-has-before-the-ground-and-the-foe.ts';
export {
  seaLiftOfAColumn,
  takesHalfAHullAboard,
} from '../engine/rules-on-plain-values/ships-and-flyers-that-carry-a-column-across-the-sea.ts';
export {
  ALL_SKILLS,
  skillFameLabelM,
  topSkillOf,
} from '../engine/rules-on-plain-values/skills-in-order-and-a-heros-fame-in-words.ts';
export {
  actionSpellsAHeroMayCastInASchoolEachTurn,
  combatSpellsAllowedPerSchoolEachFight,
  theSpellCostsItsCasterNoCastingSlot,
} from '../engine/rules-on-plain-values/spells-each-school-allows-a-turn-and-a-fight.ts';
export {
  everySpellBySchool,
  theActionSpells,
  theActionSpellsAimedAtAHero,
  theActionSpellsAimedAtAProvince,
  theActionSpellsNoMasteryLevelGates,
  theCombatSpellsBySchool,
  theLevelEachMasterySpellNeeds,
  theSchoolOfEachSpell,
} from '../engine/rules-on-plain-values/spells-the-order-form-offers-each-school-aim-and-mastery-level.ts';
export {
  aHeroMayGiveTheAlignmentOrderAsKingOrNot,
  aRealmOfThisCreedMayGiveTheAlignmentOrder,
  theAlignmentOrdersByTheNameTheFormWrites,
  theNameTheFormWritesOfTheAlignmentOrder,
  theNamesTheFormWritesOfTheKingsOrders,
} from '../engine/rules-on-plain-values/the-alignment-orders-the-names-the-form-writes-and-who-may-give-each.ts';
export {
  theDuelStanceAVowsBondHoldsAHeroTo,
  theVowAHeroHolds,
  theVowsStillFreeAmong,
  theVowWhoseBondForbidsAHeroToLeadCompanies,
  theVowWhoseBondForbidsASkillToRise,
} from '../engine/rules-on-plain-values/the-vow-a-hero-holds-and-the-vows-still-free-among-his-realms-heroes.ts';
export {
  aBloodOfferingMayTakeTheCompany,
  theCompaniesABloodOfferingGivesAndRaises,
  whyAHeroMayNotConsecrateAProvince,
} from '../engine/rules-on-plain-values/the-company-a-call-to-arms-musters-a-blood-offerings-companies-and-a-consecrations-checks.ts';
export {
  aProvinceIsSafePassageForARealmsColumn,
  theFirstStepOfAShortestRouteAColumnMayTake,
  theStepAColumnTakesTowardAFarProvince,
} from '../engine/rules-on-plain-values/the-first-step-of-a-shortest-route-a-column-may-take.ts';
export {
  aHandOverOnOpenWaterIsRefusedOnTheAccountOf,
  anItemIsTheMithrilSuitGrantedToItsWearer,
  theCompaniesALeaderTakesAboardOnOpenWater,
  theCompaniesALeaderTakesUpToHisBeastCommandsRoom,
  theCompaniesTheNamesOfAHandOverOrADisbandTake,
  theCompanyANameOfAHandOverOrADisbandTakes,
  theGarrisonPlacesAPickUpTakes,
  theItemsASendItemOrderHandsOver,
  theRisenDeadFollowAHandOverTo,
  whereAHandOversRisenDeadGo,
} from '../engine/rules-on-plain-values/the-items-a-send-item-hands-over-and-the-companies-a-hand-over-or-a-pick-up-moves.ts';
export {
  aCompanyIsABeastADruidHalves,
  aLeadersBeastsPayHalfWages,
  doesTheWoodProvideForACompany,
  aSkillAtThisLevelIsPractisedNoFurther,
  isAHeroAQuickLearnerByHisRaceAndHisRealms,
  theChanceAHeroPractisingAloneRaisesHisSkill,
  theHostLeadersCut,
  thePriceADruidPaysForABeast,
  theWageABeastPaysUnderADruid,
} from '../engine/rules-on-plain-values/the-chance-a-practice-alone-raises-a-skill-and-the-price-and-wage-a-druid-or-a-host-leader-cuts.ts';
export {
  aHerosPriceThenHisWage,
  aHerosWageAfterTheCutsAndTheCeilings,
  aWageAfterEachCut,
  aWageUnderEachCeiling,
} from '../engine/rules-on-plain-values/a-wage-after-each-cut-and-ceiling-a-realms-discoveries-make.ts';
export { thePriceOfACompanyOfAType } from '../engine/rules-on-plain-values/the-price-of-a-company-of-a-type-and-the-wage-a-company-draws-before-its-cuts.ts';
export { theWageACompanyPaysUnderTheShieldOfTheRealm } from '../engine/rules-on-plain-values/the-wage-a-company-pays-on-its-realms-own-ground-under-the-shield-of-the-realm.ts';
export { mayADeclarationStandThoughARealmIsOut } from '../engine/rules-on-plain-values/whether-a-realm-has-conceded.ts';
export {
  doesADeclarationOfWarStandFromTheFirstPhase,
  doesAnAlignmentDeclareWarWithoutWarning,
  mayRealmsOfTheseAlignmentsBeAllied,
} from '../engine/rules-on-plain-values/the-creeds-that-war-without-warning-and-the-creeds-that-may-not-ally.ts';
export {
  doesAnAlignmentMakeAVictorsChoice,
  theVictorsChoiceAHeroTakes,
} from '../engine/rules-on-plain-values/the-victors-choice-a-hero-takes-and-the-creed-whose-heroes-make-one.ts';
export {
  doesAnAlignmentTakeCaptives,
  doesAHerosPlanTakeCaptives,
  isAHeroHeldCaptive,
  theTakeCaptivesTheFormSends,
  THE_TAKE_CAPTIVES_OPTIONS,
} from '../engine/rules-on-plain-values/ransom-who-may-be-taken-captive-and-the-province-nearest-a-realms-home.ts';
export { theAlignmentARealmReadsAs } from '../engine/rules-on-plain-values/the-alignment-a-realm-reads-as-its-own-or-the-one-a-realm-of-none-reads-as.ts';
export { theAlignmentsOnlyOneRealmAGameMayHold } from '../engine/rules-on-plain-values/the-world-each-creed-is-made-in-its-wild-country-its-first-skills-and-one-realm-a-game.ts';
export { theLevelAHerosSkillCountsAt } from '../engine/rules-on-plain-values/the-level-a-heros-skill-counts-at-and-his-items-each-name-once.ts';
export { normaliseAction } from '../engine/rules-on-plain-values/the-kind-of-order-each-name-of-an-order-reads-as.ts';
export {
  theHeroesWhoMustActFirstInAPhase,
  theOrderTheHeroesActInAPhase,
} from '../engine/rules-on-plain-values/the-order-the-heroes-act-in-a-phase-and-who-must-act-first.ts';
export { theMovePoolAStepSpends } from '../engine/rules-on-plain-values/the-move-pools-a-column-marches-and-sails-by-and-the-pool-a-step-spends.ts';
export { theHexNextToAProvinceInADirection } from '../engine/rules-on-plain-values/the-hexes-next-to-a-province-on-a-map-that-wraps-east-to-west.ts';
export { theShareOfAProvinceAnExploreOrderMaps } from '../engine/rules-on-plain-values/the-share-of-a-province-an-explore-order-maps.ts';
export {
  aProvinceBesideTheSeaIsACoastAVoyageCharts,
  theShareAVoyageChartsOfEachCoastBesideTheSea,
  theShareOfAProvinceAMarchIntoItMaps,
} from '../engine/rules-on-plain-values/the-share-a-march-into-a-province-maps-and-the-coast-a-voyage-charts.ts';
export {
  doesTheOrderNameTheRiteOfAwakening,
  doesTheOrderNameTheRiteOfSupplanting,
  doesTheOrderNameTheRiteOfTheLey,
  theProvinceALeyOrderNames,
  theFactorFavourLiftsACompanyBy,
  theFactorTheGroundOfTheOldGodsGives,
  theRitesAreOpenToARealm,
  theWildHuntSourceAnOrderBindsFrom,
  THE_RITE_OF_AWAKENINGS_PRICE,
  THE_RITE_OF_SUPPLANTINGS_PRICE,
} from '../engine/rules-on-plain-values/the-ritual-sites-a-pagan-realm-wakes-holds-and-may-use.ts';
export {
  doOpenRanksLeadACompanyOfThisRaceWithNoDruid,
  theStrengthAUnitsKinAndARivalKinsLeaderLeaveIt,
} from '../engine/rules-on-plain-values/the-strength-a-units-kin-and-a-rival-kins-leader-leave-it.ts';
export {
  anItemCastsThisSpellOnItsWearerOnly,
  theMarkOfThisSpellMayBeAnAllysHero,
  theMarkOfThisSpellMustStandInTheCastersProvince,
  whetherACharmedHeroWillNotTurnThisSpellOnHisLord,
} from '../engine/rules-on-plain-values/whether-a-spells-mark-must-stand-in-the-casters-province.ts';
export { unitBaseStrength, unitTypeOf } from '../engine/rules-on-plain-values/unit-types-and-base-strength.ts';
export { whatAMarchsOrderNames } from '../engine/rules-on-plain-values/what-a-marchs-order-names.ts';
export {
  aColumnIsTurnedBackAtANeutralRealmsBorder,
  aColumnIsTurnedBackWhereANeutralRealmsHostStands,
  aColumnLeadingShipsMayNotStepFromLandToLand,
  canEnterTerrain,
} from '../engine/rules-on-plain-values/where-a-column-may-step-the-ground-a-neutral-realms-border-and-ships-over-land.ts';
export {
  CREATURE_ARMIES,
  MONSTER_ARMIES,
} from '../engine/rules-on-plain-values/units-that-fly-sail-or-can-be-carried-through-the-air.ts';
export {
  isTheRaceTheWildsOrOneOfItsSubRaces,
  theWildsSubRaceOf,
} from '../engine/rules-on-plain-values/whether-a-race-is-the-wilds-or-one-of-its-sub-races.ts';
export {
  whereEachNameStandsInTheWords,
  type ANameALineRecords,
  type WhatANameIs,
  type WhoseANameIs,
} from '../engine/rules-on-plain-values/a-name-a-line-records-and-where-it-stands-in-its-words.ts';
