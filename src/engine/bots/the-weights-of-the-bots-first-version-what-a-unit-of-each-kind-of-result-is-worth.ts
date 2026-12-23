// ── The weights of the bots' first version: what a unit of each kind of result is worth to it (B-06h, B-06r) ──
// One file a bot version. Its shape is the schema's (src/schemas/the-weights-of-a-bot-version-…ts: each kind's names,
// each with what it weighs), so a name misspelt, missing or more fails to compile. What each kind weighs is written once,
// in the comment on its schema object; the comment above each kind here names that object. Each number is the one the bots'
// code wrote before T7, copied exactly; weights tuned by kind come after T7, the old bot played against the new.
import type { KC_ALIGNMENTS } from '../../content/kingdoms-call-data.ts';
import type {
  AKindAnAlignmentsOverlayReaches,
  TheOverlayOfAnAlignmentOnABotVersionsWeights,
  TheWeightsOfABotVersion,
} from '../../schemas/the-weights-of-a-bot-version-each-kind-of-result-and-the-names-of-its-weights.ts';
import { theAlignmentARealmReadsAs } from '../rules-on-plain-values/the-alignment-a-realm-reads-as-its-own-or-the-one-a-realm-of-none-reads-as.ts';

/** What the bots' first version makes of each kind of result, by the kind. */
export const THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION = {
  /** What it weighs: the comment on `TheWeightsOfAGoldSchema`. */
  gold: {
    theMostUnitsOfAnEnemyHostThatLeaveTheRealmAtPeace: 5,
    theShareOfTheIncomeTheWagesMayTakeOnAWarFooting: 1.0,
    theShareOfTheWagesTheChestKeepsOnAWarFooting: 0.15,
    theLeastGoldTheChestKeepsOnAWarFooting: 2,
    theMostGoldTheChestKeepsOnAWarFooting: 8,
    theProvincesBelowWhichARealmIsSmall: 15,
    theShareOfTheFreeTreasuryASmallRealmsWagesMayLeanOn: 0.6,
    theUnitsEachDefenderLeadsAtFullStrength: 3,
    theShareOfTheWageCeilingHeldBackForTheDefenders: 0.2,
    theShareOfTheWageCeilingTheAdmiralsFleetMayTake: 0.2,
    theShareOfTheWageCeilingTheSkyGeneralsHostMayTake: 0.15,
    theLeastWagesTheAdmiralsFleetMayTake: 4,
    theLeastWagesTheSkyGeneralsHostMayTake: 4,
  },
  /** What it weighs: the comment on `TheWeightsOfATitleSchema`. */
  title: {
    theWorthOfATitleTheRealmHolds: 3,
    theShareOfItsHoldersMeritThatMakesATitleWorthChasing: 0.6,
    theMostTitlesARealmChases: 3,
    theWorthOfEachLevelOfAFightingSkillTowardsATitleWonByFighting: 1,
    theWorthOfEachLevelOfTheSkillsATitleMeasures: 2,
    theWorthOfATitleWonByBattlesOnLandBeforeAnyLevel: 5,
    theWorthOfATitleWonBySlayingGuardiansBeforeAnyLevel: 2,
    theTitlesARealmChasesWhenNoneIsWorthAPoint: 2,
    theSpecialistsMoreAChasedTitleWants: 1,
  },
  /** What it weighs: the comment on `TheWeightsOfAnAlignmentAbilitySchema`. */
  alignmentAbility: {
    theHeroesMoreARealmWhoseDearestWandererAsksTheLeastWants: 1,
    theSageLevelFromWhichAnyOtherRealmsScholarResearches: 2,
  },
  /** What it weighs: the comment on `TheWeightsOfARaceGiftSchema`. */
  raceGift: {
    theKingsAttackMarginARealmWhoseCompaniesDefendAtAGiftsFactorOnAnyGroundAdds: 0.1,
    theHerosAttackMarginARealmWhoseCompaniesDefendAtAGiftsFactorOnAnyGroundAdds: 0.1,
    theKingsAttackMarginARealmThatTakesTheSpoilsOfABattleWonAttackingTakesOff: 0.05,
    theHerosAttackMarginARealmThatTakesTheSpoilsOfABattleWonAttackingTakesOff: 0.05,
    theShareOfTheIncomeTheWagesMayTakeMoreInARealmThatTakesTheSpoilsOfABattleWonAttacking: 0.05,
  },
  /** What it weighs: the comment on `TheWeightsOfATemperSchema`. */
  temper: {
    theDuelWorthOfABerserkHero: 6,
    theDuelWorthOfABraveHero: 4,
    theDuelWorthOfACautiousHero: 5,
    theDuelWorthOfACowardlyHero: 0,
    whatABerserkKingAddsToTheBarForWar: -0.25,
    whatABraveKingAddsToTheBarForWar: -0.1,
    whatACautiousKingAddsToTheBarForWar: 0.15,
    whatACowardlyKingAddsToTheBarForWar: 0.3,
  },
  /** What it weighs: the comment on `TheWeightsOfAPointOfAHostsStrengthSchema`. */
  battleStrength: {
    theHighestLevelOfTacticalTheBotsWeigh: 5,
    theHighestLevelOfNavalTheBotsWeigh: 5,
    theStrengthOfAUnitTheBotsCantSee: 6,
    theFactorTheBotsGuessARivalsProvinceHeldMoreHeavilyBy: 1.25,
    theLeastMarginAKingsAttackWants: 1.15,
    theLeastMarginAHerosAttackWants: 1.0,
    theShareTheMarginEasesEachTurnTheRealmGainsNoLand: 0.08,
    theLeastShareTheMarginEasesTo: 0.6,
    theUnitsOfAHostBeforeItsStakeAddsToTheMargin: 5,
    whatEachUnitMoreOfAHostAddsToTheMargin: 0.02,
    theMostAHostsStakeAddsToTheMargin: 0.1,
  },
  /** What it weighs: the comment on `TheWeightsOfAWarSchema`. */
  war: {
    theBarTheRealmsStrengthAgainstARivalsMustClearForWar: 0.8,
    theLowestTheBarForWarFalls: 0.75,
    whatEachStepOfAlignmentBeyondTheSecondTakesOffTheBar: 0.1,
    whatARealmWhoseAlignmentDeclaresWarWithoutWarningTakesOffTheBar: 0.15,
    whatARealmStillExpandingIntoFreeLandAddsToTheBar: 0.1,
    theTurnsGainingNoLandAfterWhichARealmNoLongerExpandsFirst: 3,
    whatEachOpportunityTakesOffTheBar: 0.2,
    theMostTheOpportunitiesTakeOffTheBar: 0.5,
    theShareOfTheRivalsStrengthBelowWhichARealmAtWarSuesForPeace: 0.35,
    theBattlesLostLatelyAtWhichARealmAtWarSuesForPeace: 3,
    theTurnsAWarIsKeptBeforePeaceIsWeighed: 5,
    theTurnsAPeaceIsKeptBeforeWarIsWeighedAgain: 6,
    theShareOfAnAllysStrengthCountedOnItsSide: 0.6,
    theShareOfEachOtherFoesStrengthTakenOffTheRealmsOwn: 0.25,
    theTurnsARivalsHostCountsInItsStrength: 4,
    theStrengthARivalsHostsCountAtLeastForEachOfItsLandProvinces: 5,
    theProvincesFromItsCapitalAtWhichARivalsHostIsFarFromHome: 3,
    theTimesTheRealmsStrengthAtWhichAGrudgeYields: 5,
    theTimesTheRealmsStrengthAtWhichAGrudgeComesBack: 2,
    theProvincesFromTheRealmAPrizeMayLie: 2,
    theShareOfAFoesStrengthBelowWhichTheRealmStartsNoNewWar: 0.6,
    theTimesTheBarAWarWithNoPrizeInReachMustClear: 1.3,
    theShareOfTheRivalsStrengthBelowWhichARealmAcceptsItsPeace: 0.9,
    theShareOfTheRivalsStrengthBelowWhichARealmWithNoPrizeInReachAcceptsItsPeace: 0.7,
    theStepsOfAlignmentWithinWhichARealmCourtsAnotherRatherThanFightsIt: 1,
  },
  /** What it weighs: the comment on `TheWeightsOfALairSchema`. */
  lair: {
    theRumourBandFromWhichAHeroRisksAWeakLair: 80,
    theShareOfHisHitPointsAHeroRisksAWeakLairWith: 0.95,
    theProvincesAwayAHeroLooksForALair: 6,
    theMostRumoursAHeroBuysAYear: 3,
    theRumourBandThatSendsAHeroIntoAWeakLair: 90,
    theRumourBandThatSendsAHeroIntoAStrongerLair: 90,
    theLairsOfAGradeClearedThatMakeItAHerosOwn: 2,
    theLairsOfHisOwnGradeClearedBeforeAHeroAsksOfTheGradeAbove: 2,
    theLairsMoreOfHisOwnGradeAHeroClearsAfterAPoorReading: 0,
    theShareOfHisHitPointsBelowWhichAHeroRestsBeforeAHunt: 0.75,
    theShareOfHisHitPointsBelowWhichAHerosNextSearchBecomesARest: 0.6,
    theMostLairsAHeroSearchesAYear: 3,
    theItemsAHeroCarriesToAskOfModerateLairsEarly: 3,
    theItemsAHeroCarriesToAskOfPowerfulLairsEarly: 5,
    theItemsAHeroCarriesToAskOfLegendaryLairsEarly: 7,
    theFightingSkillAHeroHasToAskOfModerateLairsEarly: 4,
    theFightingSkillAHeroHasToAskOfPowerfulLairsEarly: 6,
    theFightingSkillAHeroHasToAskOfLegendaryLairsEarly: 8,
    theRiseInHisRatingAfterWhichAHeroAsksALairsRumourAgain: 3,
    theGoldSetAsideForEachSlayersRumours: 4,
  },
  /** What it weighs: the comment on `TheWeightsOfARealmsTuningSchema`. */
  tuning: {
    theStrengthRatioAKingsAttackWants: 1.35,
    theStrengthRatioAHerosAttackWants: 1.2,
    theStrengthRatioAConcentratedAssaultWants: 1.4,
    theTaxFromWhichAProvinceIsValuableToHold: 7,
    whatEachGoldOfATargetProvincesTaxAddsToItsScore: 10,
    theGoldKeptInHandBeforeAnyRecruiting: 3,
    theShareOfTheFreeTreasuryTheWagesMayLeanOn: 0.35,
    theFactorTheBotsStrengthTakesTheAttackMarginsBy: 0.92,
    theFactorTheBotsStrengthTakesTheAssaultMarginBy: 0.9,
    theBiasTowardsARivalsProvinceOverNeutralLandInATargetsScore: 12,
    theShareOfTheIncomeTheWagesMayTakeInPeace: 0.97,
    theFightsAHostChainsInATurnBeforeItTakesOnlyUnguardedGround: 3,
  },
  /** What it weighs: the comment on `TheWeightsOfADuelSchema`. */
  duel: {
    theChanceToWinFromWhichAHeroAcceptsADuel: 0.5,
    theChanceToWinFromWhichAKingAcceptsADuel: 0.6,
    theMostChanceOfFallingAKingRisksInADuel: 0.1,
    theChanceToWinFromWhichADuellistChallenges: 0.65,
    theChanceOfFallingCountedWithNoForecastByOneRatedClearlyStronger: 0.05,
    theChanceOfFallingCountedWithNoForecastByAnyOther: 0.3,
    theFightsFoughtOnCopiesToForecastADuelWhenNoCountIsAsked: 20,
  },
  /** What it weighs: the comment on `TheWeightsOfTheSpringPassSchema`. */
  springPass: {
    theStrengthAgainstTheFoeBelowWhichAHostInContactFallsBack: 0.75,
    theStrengthAgainstTheFoeBelowWhichAHostWhoseFoeNoFloodPinsFlees: 0.5,
    theFactorTheEmergencyLevyRaisesTheWageCeilingBy: 1.2,
    theLeastWagesTheEmergencyLevyRaisesTheCeilingAboveWhatTheRealmPays: 8,
    theGoldTheWarChestHoldsForEachHostInContact: 10,
    theMostShareOfTheFreeTreasuryTheWarChestHolds: 0.5,
    theTimesAnEnemyHostsStrengthAtWhichItIsBeatableWhereItStands: 1.2,
  },
  /** What it weighs: the comment on `TheWeightsOfARivalsSkillsSchema`. */
  rivalsSkills: {
    theMeleeTheBotsAssumeOfARivalsHeroByDefault: 3,
    theArcheryTheBotsAssumeOfARivalsHeroByDefault: 2,
    theTacticalTheBotsAssumeOfARivalsHeroByDefault: 2,
    theElementalTheBotsAssumeOfARivalsHeroByDefault: 2,
    /** B-17i2 (R-043): no report shows a rival hero's hit points, so the bots' copy of him is at full health at this
     *  figure, the bots' judgement: above the 15 a fresh hero is made with, so that a bot does not count on an unknown
     *  rival being fresh (the figure a hero's most was taken as when none was written, before R-194 removed it). */
    theHitPointsTheBotsAssumeOfARivalsHero: 20,
  },
  /** What it weighs: the comment on `TheWeightsOfTheSpecialistsACourtWantsSchema`. */
  specialistsWanted: {
    theLairsFromWhichTheCourtWantsASecondSlayer: 6,
    theMostScoutsTheCourtWants: 3,
    theUnmappedProvincesAScoutIsWantedFor: 6,
    theProvincesFromWhichTheCourtWantsASecondScholar: 10,
    theScholarsALargerCourtWants: 2,
    theTurnFromWhichTheCourtWantsASpyWithNoRealmMet: 3,
    theSpiesTheCourtWantsAtWar: 2,
    theTurnFromWhichTheCourtWantsAThiefWithNoRealmMet: 4,
    theTurnFromWhichTheCourtWantsAMageWithNoHeroKnowingASchool: 3,
    theProvincesFromWhichTheCourtWantsASecondMage: 10,
    theHeroesTheFeederReserveNeverSqueezesOut: 2,
    theProvincesFromWhichOneHeroIsKeptToMusterTroops: 3,
  },
  /** What it weighs: the comment on `TheWeightsOfTheAptitudesOfASpecialistSchema`. */
  specialistsAptitude: {
    theWorthOfEachLevelOfAMagesBestSchool: 4,
    theWorthOfEachLevelOfAMagesSecondSchool: 3,
    theWorthOfHoldingARoleAlready: 3,
    whatEachLevelOfAFightingSkillTakesOffAThinkingRolesCandidate: 0.5,
    theWorthOfEachLevelOfMeleeForASlayer: 4,
    theWorthOfEachLevelOfArcheryForASlayer: 3,
    theWorthOfEachHitPointForASlayer: 0.3,
    theWorthOfEachLevelOfADuellingSchoolForASlayer: 0.5,
    theWorthOfEachLevelOfTheRolesOwnSkillForAnyOtherRole: 4,
    whatEachPointOfMagicTakesOffAnyOtherRolesCandidate: 0.5,
  },
  /** What it weighs: the comment on `TheWeightsOfTheWorkOfASpecialistSchema`. */
  specialistsWork: {
    theThiefSkillFromWhichAThiefFightsByStealingAndFleeing: 3,
    theProvincesAwayAMentorMayStand: 3,
    theWorthOfEachLevelOfAMentorsSkill: 4,
    theProvincesAwayTheKingMayBeForAScholarToJoinHim: 3,
    theSageLevelFromWhichAScholarOnlyResearches: 5,
    theResearchesAScholarBelowThatLevelDoesEachSeason: 3,
    theWorthOfWildGroundToAScout: 15,
    theUnmappedPointsThatMakeAPointOfAScoutsTargetScore: 4,
    theWorthOfOwnGroundToAScout: 6,
    whatEachStepAwayTakesOffAScoutsTarget: 8,
    theProvincesAwayAScoutGoes: 4,
    theProvincesAwayARoamingHeroLooksForNewGround: 5,
    whatEachStepAwayTakesOffARoamsTarget: 3,
    theWorthOfEachUnitAMarkLeadsToSpyOn: 2,
    theWorthOfAKingAsAMarkToSpyOn: 5,
    theTurnsAGeneralMayBeShadowedAfterHisLastPlacing: 2,
    theProvincesAwayASpyShadowsAGeneral: 3,
    theWorthOfEachUnitAGeneralToShadowLeads: 2,
    theWorthOfAKingToShadow: 6,
    theWorthOfAGeneralAtWarToShadow: 5,
    whatEachStepAwayTakesOffAShadowedGeneral: 2,
    theProvincesAwayASpyLooksForANewTarget: 4,
    theSpyAttemptsBeforeASpyLiesInWait: 2,
  },
  /** What it weighs: the comment on `TheWeightsOfAThiefsTargetsSchema`. */
  specialistsTheft: {
    theWorthOfARivalKingAsAThievesMark: 6,
    theWorthOfARivalHeroAsAThievesMark: 3,
    theWorthOfEachItemAMarkCarriesToAThief: 2,
    whatALeadingMarkTakesOffAThievesTarget: 5,
    theWorthOfARivalCapitalAsAThievesMark: 3,
    theMostGarrisonsThatAddToAThievesTarget: 4,
    whatEachStepAwayTakesOffAThievesTarget: 2,
    theProvincesAwayAThiefLooksForAMarkToRob: 4,
    theThiefSkillFromWhichAThiefAtWarBreaksIntoAVault: 7,
    theProvincesAwayAThiefLooksForAVaultToBreakInto: 4,
    whatAGuardedVaultTakesOffAThievesTarget: 6,
    theGoldThatMakesAPointOfAVaultsWorthToAThief: 4,
    theWorthOfARivalCapitalAsAVaultToAThief: 4,
    theThiefSkillFromWhichAThiefRobsAGuardiansHoard: 3,
    theChanceFromWhichAThiefRobsAGuardiansHoard: 75,
    theProvincesAwayAThiefLooksForAHoardToRob: 4,
    theStealAttemptsBeforeAThiefLiesInWait: 1,
  },
  /** What it weighs: the comment on `TheWeightsOfARolesWorkSchema`. */
  specialistsRoleWork: {
    theMeleeFromWhichASlayerWithNoLairsToGrowIntoScouts: 3,
    theExplorerLevelFromWhichAScoutChartsGroundBesideHim: 7,
    theSpySkillFromWhichASpyHasWork: 2,
    theSpySkillFromWhichASpyAssassinates: 9,
    theSpySkillFromWhichASpyAtWarSabotages: 7,
    theWorthOfARivalCapitalToSabotage: 3,
    theThiefSkillFromWhichAThiefHasWork: 2,
    theLevelOfAMagesFirstSchoolBeforeTheTwoRiseTogether: 2,
    theLevelOfMeleeOrArcheryFromWhichASlayerIsReady: 3,
  },
  /** Where a mage walks to cast and what draws him there (botMageOrders, bots/specialists.ts). */
  /** What it weighs: the comment on `TheWeightsOfAnUnarmedFightersLairSchema`. */
  specialistsUnarmedFighters: {
    theWorthOfEachRankOfAGuardianToALairTarget: 2,
    whatEachStepAwayTakesOffALairTarget: 2,
    theProvincesAwayAnUnarmedFighterLooksForALair: 4,
  },
  /** What it weighs: the comment on `TheWeightsOfAMagesWorkSchema`. */
  specialistsMageWork: {
    theProvincesAwayAMageLooksForAWandererToCharm: 3,
    theTurnsAGeneralMayBeHexedAfterHisLastPlacing: 2,
    theProvincesAwayAMageGoesToHexAGeneral: 3,
    theWorthOfEachUnitAGeneralToHexLeads: 2,
    theWorthOfAKingToHex: 5,
    whatEachStepAwayTakesOffAGeneralToHex: 2,
    theProvincesAwayANecromancerGoesToBattlefieldDead: 3,
    theProvincesAwayAWhiteMageGoesToBlessGround: 3,
    theShareOfAnOwnedNeighboursTaxThatAddsToAProvincesBlessingWorth: 0.8,
    theUnitsAGeneralMustLeadForAMageToJoinHim: 3,
    theProvincesAwayAMageGoesToJoinAGeneral: 4,
    theMostCastsAMageGivesToHexAGeneral: 3,
    theMostCastsAMageGivesBesideAGeneral: 3,
    theMostCastsAMageGivesToBlessAProvince: 2,
  },
  /** What it weighs: the comment on `TheWeightsOfADefendersPostSchema`. */
  specialistsDefenders: {
    theWorthOfTheCapitalToADefendersPost: 6,
    theWorthOfAFrontierProvinceToADefendersPost: 2,
    theWorthOfARaisingPlaceToAnUnarmedDefender: 4,
    theWorthOfTheShareByWhichAProvincesGroundRaisesADefendersForce: 8,
    whatEachStepAwayTakesOffADefendersPost: 1.5,
    theShareOfTheBestPostsWorthWhichKeepsADefenderAtHisPost: 0.8,
    theMostStepsADefenderWalksToHisPostInASeason: 3,
    theGarrisonUnitsAnOwnedNeighbourMustHoldAboveForADefenderToGatherThem: 2,
    theLandUnitsFromWhichADefenderDrillsTactical: 3,
    theSageLevelFromWhichADefenderResearches: 2,
    theHexesFromTheCapitalWithinWhichAnEnemyHostIsAHomeThreat: 2,
    theWorthOfARaisingPlaceToAnArmedDefender: 1,
    theMostCastsADefenderGives: 2,
  },
  /** What it weighs: the comment on `TheWeightsOfAHostsMarchSchema`. */
  specialistsHostsMarch: {
    theShareOfTheMarginAHostFacesWhenTheFoeHasAKing: 0.9,
    theWorthOfTheShareByWhichATargetsGroundRaisesAHostsForce: 15,
    theTimesAHostBesideATargetsStrengthTheColumnMustReachToAvoidATrap: 1.2,
    whatATargetBesideAnUnbeatableHostTakesOffItsScore: 25,
    theWorthOfEachUnitATargetsDefendersLead: 3,
    theNumberTheRivalBiasIsDividedByWhenAnAllyIsNearATarget: 2,
    whatSeaTakesOffATargetsScoreForAHostThatIsNotAnAdmirals: 40,
    theWorthOfASeaTargetBesideAnEnemyShoreToALoadedFleet: 40,
    theTimesTheRivalBiasASeaTargetBesideAnEnemyShoreAdds: 2,
    theFactorEachFightFoughtDividesAHostsStrengthBy: 1.2,
    theShareOfAHostsStrengthLeftAfterAFight: 0.85,
    theMostStepsAStrikeLooksAcrossForAStagingProvince: 8,
    whatEachStepOfMarchingTakesOffAStrikesTarget: 4,
  },
  /** What it weighs: the comment on `TheWeightsOfAnInfiltrationAndAConsecrationSchema`. */
  missionsInfiltration: {
    theTaxBelowWhichUnownedGroundCountsAsEmpty: 3,
    theGravesCountedForAProvinceInPlaceOfAnExactCount: 2,
    theWorthOfEachPointOfTaxToAnInfiltrationTarget: 2,
    theWorthOfEachNeighbourAtWarToAnInfiltrationTarget: 4,
    theWorthOfEnemyLandToAnInfiltrationTarget: 10,
    theMostGravesThatAddToAnInfiltrationTarget: 3,
    theWorthOfEachGraveToAnInfiltrationTarget: 2,
    whatEachStepAwayTakesOffAnInfiltrationTarget: 3,
    theWorthOfEachPointOfTaxToAConsecrationTarget: 2,
    whatEachStepAwayTakesOffAConsecrationTarget: 3,
  },
  /** What it weighs: the comment on `TheWeightsOfTheSignatureOrdersSchema`. */
  missionsSignatureOrders: {
    theWorthOfEachPointOfHireBiasToABrokersHire: 3,
    theUnitsAHostMustHoldToMakeABloodOffering: 6,
    theProvincesWithinWhichARivalHostPutsOffAnEmbargo: 2, // B-50l, R-412
  },
  /** What it weighs: the comment on `TheWeightsOfAResearchPickAndTheKitASlayerGetsSchema`. */
  missionsResearchAndKit: {
    theWorthOfAMilitaryDiscoveryAtWar: 4,
    theWorthOfAMilitaryDiscoveryAtPeace: 2,
    theWorthOfAnEconomicDiscoveryAtWar: 2,
    theWorthOfAnEconomicDiscoveryAtPeace: 4,
    theWorthOfAnEspionageDiscoveryOnceOtherCrownsAreMet: 3,
    theWorthOfAnEspionageDiscoveryBeforeOtherCrownsAreMet: 1,
    theWorthOfAScholarshipDiscovery: 2,
    theWorthOfAHeroicDiscovery: 3,
    theWorthOfASpecialDiscovery: 3,
    theTimesACategorysWorthCountsInADiscoverysWorth: 2,
    theWorthOfAWarlikeWordingAtWar: 4,
    theWorthOfAWarlikeWordingAtPeace: 2,
    theWorthOfAWordingOfWealthAtWar: 1,
    theWorthOfAWordingOfWealthAtPeace: 3,
    theWorthOfAWordingOfEspionageOnceOtherCrownsAreMet: 2,
    theWorthOfAWordingOfLore: 1,
    theUnitsTheRealmMustHoldForThePhilosophersStoneToBeUsed: 8,
    theWorthOfTheComradeWhoseRoleMostUsesAKitsStat: 10,
    theWorthOfASlayerAsTheComradeToGetDuellingKit: 5,
    theMostKitSentToOneComradeInATurn: 2,
  },
  /** What it weighs: the comment on `TheWeightsOfAnAlliedFrontAHostsMarginAndTheSlayersLadderSchema`. */
  missionsAlliesAndLairs: {
    theUnitsAnAlliedHostMustLeadToCountAsAnAlliedFront: 3,
    theTurnsAnEarlierHostStillCountsAgainstATarget: 3,
    theMostMarginAHostAsksOfAFoesHost: 2,
    theMarginAHostAsksOfAFoesColumnAtOrBelowTheMarginsThreshold: 1.5,
    theMarginEachUnitBeyondTheMarginsThresholdAddsToWhatAHostAsks: 0.05,
    theUnitsOfAFoesHostBeyondWhichTheMarginRises: 5,
    theLevelOfMeleeTheSlayersLadderFirstAsksOf: 3,
    theLevelOfArcheryTheSlayersLadderFirstAsksOf: 2,
    theLevelOfASchoolTheSlayersLadderFirstAsksOf: 1,
    theLevelOfMeleeTheSlayersLadderNextAsksOf: 4,
    theLevelOfASchoolTheSlayersLadderNextAsksOf: 2,
    theLevelOfMeleeTheSlayersLadderThenAsksOf: 5,
    theLevelOfASchoolTheSlayersLadderThenAsksOf: 3,
    theLevelOfASchoolTheSlayersLadderFinallyAsksOf: 5,
    theLevelOfArcheryTheSlayersLadderFinallyAsksOf: 5,
    theLevelOfEachOtherBattleSchoolTheSlayersLadderEndsWith: 5,
    theGoldAboveARumoursPriceTheMusterBudgetMustHold: 1,
    theGoldAboveARumoursPriceTheTreasuryMustHold: 3,
    theLairsOfTheGradeAboveClearedThatKeepAHeroAskingAboutIt: 1,
  },
  /** What it weighs: the comment on `TheWeightsOfALairPlanAndTheHuntingGateSchema`. */
  missionsLairPlan: {
    theMeleeOrArcheryLevelBelowWhichAHeroIsNotSentHuntingAlone: 3,
    theMeleeAndArcheryLevelsTogetherBelowWhichAHeroIsNotSentHuntingAlone: 5,
    theMeleeLevelFromWhichACombatSchoolCanOpenTheHuntingGate: 2,
    theLevelsOfMeleeArcheryAndACombatSchoolTogetherThatOpenTheHuntingGate: 6,
    theTurnsAnAssessmentOfALairStaysGoodForTheHeroWhoAskedIt: 6,
    theTurnsAFreshLowAssessmentOfTheGradeAboveHoldsBackAskingAgain: 1,
    theOrdersAHeroMustHaveLeftToCastThePreHuntSpell: 2,
    theShareOfAHerosHitPointsHeMustHoldForAFirstSearchOrderedOnAFreshAssessment: 0.5,
    theStepsFromASlayerWithinWhichALairIsOneHeMayGrowInto: 4,
  },
  /** What it weighs: the comment on `TheWeightsOfASeaStrikeAndAnAirStrikeSchema`. */
  missionsStrikes: {
    whatEachStepOfSailingTakesOffAnUnownedSeaAsAFleetsTarget: 2,
    theWorthOfOpenWaterAsAFleetsTarget: 40,
    theWorthOfPoorWatersAsAFleetsTarget: 15,
    theWorthOfAnOwnedCoastWithAGeneralWhoseFootSoldiersAFleetMayLift: 20,
    theWorthOfEachBerthFilledAtAFleetsRendezvous: 4,
    whatEachStepOfSailingTakesOffAFleetsRendezvous: 3,
    theShareOfAMarginAHostAsksWhenItsFoeHoldsAKing: 0.9,
    theMarginAnAmphibiousAssaultAsksBeyondALandAssault: 1.1,
    theTimesATaxPointCountsWhenAFleetChoosesALandingCoast: 1.5,
    theTimesARivalBiasCountsInAStrikesTarget: 2,
    theWorthOfEachUnitOfAFoesHostInAStrikesTarget: 3,
    whatEachStepOfSailingTakesOffAFleetsLandingCoast: 3,
    theTimesATaxPointCountsWhenAnAirborneColumnChoosesASeaTarget: 0.5,
    theTimesATaxPointCountsWhenAnAirborneColumnChoosesALandTarget: 1.2,
    theWorthOfAnEnemyProvinceBehindTheFrontToAnAirborneColumn: 25,
    whatEachStepOfFlyingTakesOffAnAirborneColumnsTarget: 2,
  },
  /** What it weighs: the comment on `TheWeightsOfAMasteryChallengeAndADuelStanceSchema`. */
  missionsDuels: {
    theChanceToWinFromWhichAMasteryChallengeIsMade: 0.7,
    theMostChanceOfFallingFromWhichAMasteryChallengeIsMade: 0.1,
    theDuelsPlayedToForecastAMasteryChallenge: 24,
    theDuellingSkillBelowWhichAHeroRefusesEveryDuel: 2,
    theShareOfHitPointsBelowWhichAHeroRefusesEveryDuel: 0.6,
    theDuellingSkillOfARealDuellist: 4,
    theShareOfHitPointsAFitDuellistMustHold: 0.8,
    theDuellingSkillFromWhichAKingAcceptsWhenNoEnemyGeneralIsNear: 4,
    theTurnsAnEnemyGeneralsPlacingStillCountsAsNear: 2,
    theDuelsPlayedToForecastAStance: 16,
    theRatingAHeroMustHaveOverAFoeToCountAsStrongerWithNoForecast: 1.3,
    theChanceToWinCountedWithNoForecastForOneRatedStronger: 0.7,
    theChanceToWinCountedWithNoForecastForAnyOther: 0.4,
    theMeleeFromWhichAKingsPlanHoldsNoFlee: 3, // B-50j, R-413
  },
  /** What it weighs: the comment on `TheWeightsOfEachAlignmentsOwnOrdersSchema`. */
  creedOrders: {
    theMostTaxOfLandAnUndeadRealmBlights: 5,
    theProvincesAwayANecromancerGoesToTheDead: 2,
    theProvincesAwayAHostGoesToRecruitOnHolyGround: 2,
    theProvincesAwayALoneHeroGoesToGarrisonEmptyLand: 2,
    theGoldFromWhichAGoodRealmGarrisonsTheWildsLand: 20,
    theTurnFromWhichADruidicRealmGrowsTheWild: 6,
    theCompaniesOfAHostWorthGrowingTheWildFor: 3,
    theProvincesWithinWhichAnEnemysLandMakesTheWildWorthGrowing: 2,
    theProvincesAwayALoneHeroGoesToWakeASite: 3,
    theProvincesAwayALoneHeroGoesToLayTerror: 4,
  },
  /** What it weighs: the comment on `TheWeightsOfALeaderlessHostAHeroTakesUpSchema`. */
  missionsOrphanedHost: {
    theUnitsBeyondItsGarrisonTargetAProvinceMustHoldToCountAsALeaderlessHost: 3,
    theMostStepsAHeroWalksToTakeUpALeaderlessHost: 5,
    theWorthOfEachUnitOfALeaderlessHost: 3,
    whatEachStepTakesOffALeaderlessHostsWorth: 2,
  },
  /** What it weighs: the comment on `TheWeightsOfASlayersLessonsSchema`. */
  missionsSlayerSchool: {
    theRankOfMeleeAmongTheSkillsASlayerIsTaught: 0,
    theRankOfTheSlayersOwnSchoolAmongTheSkillsASlayerIsTaught: 1,
    theRankOfArcheryAmongTheSkillsASlayerIsTaught: 2,
    theRankOfEachOtherBattleSchoolAmongTheSkillsASlayerIsTaught: 3,
    theRankOfEveryOtherSkillAmongTheSkillsASlayerIsTaught: 4,
    theShareOfHitPointsASlayerWhoLeadsNoUnitsMustHoldToBeTaught: 0.6,
    theMostStepsASlayerWalksToALesson: 3,
    theWorthOfEachPhaseOfLessonsInATeachersPlan: 10,
    theWorthOfEachLessonThatOpensTheHuntingGate: 6,
    theWorthOfTheKingAsTheTeacherOfAPlan: 1,
    theMostStepsASlayerWalksToWhereTheKingWillStand: 5,
  },
  /** What it weighs: the comment on `TheWeightsOfStrategyGeneralshipSchema`. */
  strategyGeneralship: {
    whatEachLevelOfTacticalIsWorthInAGeneral: 4,
    whatEachLevelOfMarchIsWorthInAGeneral: 2,
    theMostUnitsThatCountTowardAGeneralsWorth: 10,
    theFlatBonusAHostOfThatSizeGivesItsGeneral: 8,
    theTimesTheShareOfUnitsOfAGeneralsOwnRaceCountsInHisWorth: 4,
    theTimesTheShareOfUnitsOfARivalRaceCountsAgainstAGeneralsWorth: 6,
  },
  /** What it weighs: the comment on `TheWeightsOfStrategyRolesSchema`. */
  strategyRoles: {
    theUnitsAHeroLeadsFromWhichHisHostKeepsItsOwnCommander: 3,
    theUnitsAKingLeadsFromWhichASecondHostIsRaised: 6, // B-50i, R-414
    theHeroesBesideTheKingFromWhichAHeroGeneralIsWantedBesideAKingWhoLeads: 3,
    theGeneralsWantedWhenAHeroGeneralIsWantedBesideAKingWhoLeads: 2,
    theReachCountedForARealmWithNoGeneralToRankFirst: 3,
    theHeroesAtCourtFromWhichAnAdmiralIsWanted: 4,
    theHeroesAtCourtFromWhichARealmWithNoLandFrontierLeftWantsAnAdmiral: 2,
    whatEachLevelOfNavalIsWorthWhenAnAdmiralIsPicked: 3,
    theHeroesAtCourtFromWhichAFlyingGeneralIsWanted: 5,
    theTurnFromWhichAFlyingGeneralIsWantedBeforeAnyCrownIsMet: 5,
    whatEachLevelOfDruidIsWorthWhenAFlyingGeneralIsPicked: 2,
    theTurnFromWhichDefendersAreWantedBeforeAnyCrownIsMet: 4,
    theLandProvincesForEachDefenderARealmWants: 4,
    theMostDefendersARealmWants: 3,
    theFreeHeroesKeptBackFromDefendersForTheSlayerTheScholarAndTheScout: 3,
    whatEachUnitAHeroLeadsAddsToHisWorthAsADefender: 5,
    whatEachLevelOfTacticalAddsToAHeroesWorthAsADefender: 3,
    whatEachPointOfMagicTakesOffAHeroesWorthAsADefender: 2,
    whatEachLevelOfSageSpyThiefAndExplorerTakesOffAHeroesWorthAsADefender: 2,
  },
  /** What it weighs: the comment on `TheWeightsOfStrategyRecruitingSchema`. */
  strategyRecruiting: {
    // the four garrisons: B-50a (a maintainer's answer of 16 December 2026)
    theUnitsTheHomeProvinceGarrisonsWhileAnEnemyHostIsNear: 3,
    theUnitsTheHomeProvinceGarrisonsInPeace: 2,
    theUnitsHolyGroundGarrisons: 2,
    theUnitsEachOtherLandProvinceGarrisons: 1,
    theMostGarrisonUnitsRecruitedInAProvinceInOneSeason: 2,
    theWageCeilingRoomFromWhichAProvinceBuysTheMostOfAKind: 12,
    theMostUnitsOfAKindAProvinceBuysInOneSeason: 3,
    theTaxFromWhichAProvinceBuysTheMiddleNumberOfAKind: 10,
    theBudgetFromWhichARealmBuysTheMiddleNumberOfAKind: 20,
    theMiddleNumberOfUnitsOfAKindAProvinceBuysInOneSeason: 2,
    theLeastUnitsOfAKindAProvinceBuysInOneSeason: 1,
    theMostHullsAnAdmiralsRealmWantsAtMost: 10,
    theHullsAnAdmiralsRealmWantsBeforeItsLandGrowsIt: 3,
    theLandProvincesForEachHullAnAdmiralsRealmAddsToItsWant: 3,
    theHullsARealmWithoutAnAdmiralWants: 3,
    theHeroesACourtWantsBeforeItsCompaniesAddToThem: 4, // this and the next: B-50c (a maintainer's answer of 16 December 2026)
    theCompaniesForEachHeroMoreACourtWants: 3,
    theGoldARealmKeepsOnceItsWagesArePaid: 1, // B-50c: the treasury never reaches 0
    theMeleeOrArcheryLevelFromWhichAHeroCountsAsAFighter: 2,
    theWorthOfAFightingWandererToARealmWithNoFightingSlayer: 2,
    theSpareHullsAnAdmiralRaisesBeyondOneForEachLiftableUnitHeLeads: 1,
    theLeastHullsAnAdmiralRaisesInOneSeason: 1,
    theHullsAHostOtherThanTheAdmiralsBuysInOneSeason: 1,
    theFlyersMoreThanHisFootSoldiersAFlyingGeneralRaises: 1,
    theLeastFlyersAFlyingGeneralRaisesInOneSeason: 1,
  },
  /** What it weighs: the comment on `TheWeightsOfStrategyHostsAndMustersSchema`. */
  strategyHostsAndMusters: {
    theWorthOfAnEnemyKingInAProvince: 50,
    theWorthOfAnEnemyHeroWhoIsNotAKingInAProvince: 15,
    theWorthOfAMonarchsBodyAmongTheFallenToRaise: 100,
    theStrengthAUnitOfNoWrittenStrengthIsRankedBy: 4,
    theHopsWithinWhichAProvinceOfKinLetsAGeneralPassOverAGrudgeRaceMuster: 2,
    theSpeedAUnitOfNoWrittenSpeedIsTakenToHave: 3,
    theLeastSpeedFromWhichAUnitCountsAsMobile: 2,
  },
  /** What it weighs: the comment on `TheWeightsOfStrategyPracticeSchema`. */
  strategyPractice: {
    theBestDuelSkillLevelBelowWhichAGeneralPractisesForADuel: 3,
    theLevelOfTacticalFromWhichAGeneralWhoCannotWinADuelPractisesForOne: 2,
    theLandUnitsFromWhichACommanderDrillsTactical: 3,
    theSeaUnitsFromWhichACommanderDrillsNaval: 3,
    theLevelOfNavalBelowWhichAnAdmiralPractisesNaval: 3,
    theLevelOfACraftFromWhichItsHolderPractisesItOnTowardsMastery: 5,
  },
  /** What it weighs: the comment on `TheWeightsOfStrategyReachSchema`. */
  strategyReach: {
    theHexesWithinWhichAnArmedHostSetsAWatch: 2,
    theMostHopsAPathIsSearchedAcross: 99,
    theWorthOfAnOpenNeighbourOfAFrontierSearchBeforeItsTaxAdds: 1,
    theMostThatAnOpenNeighboursTaxAddsToItsWorthInAFrontierSearch: 3,
    theTaxThatAddsOnePointToAnOpenNeighboursWorthInAFrontierSearch: 3,
    theMostHopsTheSearchForAFrontierProvinceGoes: 8,
    theTurnsANoteOnAnEnemyCharacterIsKept: 6,
    theTurnsALairsRumourOddsHoldForTheHeroWhoAskedIt: 3,
  },
  /** What it weighs: the comment on `TheWeightsOfStrategyLairRatingSchema`. */
  strategyLairRating: {
    whatEachLevelOfMeleeAddsToAHeroesLairRating: 6,
    whatEachLevelOfTacticalAddsToAHeroesLairRating: 3,
    whatEachLevelOfArcheryAddsToAHeroesLairRating: 2,
    whatEachLevelOfElementalNecromancyAndPsychicAddsToAHeroesLairRating: 4,
  },
  /** What it weighs: the comment on `TheWeightsOfMovementRaisingTheFallenSchema`. */
  movementRaisingTheFallen: {
    theShareOfHisMostHitPointsAMageMustHaveToWalkToRaiseTheFallen: 0.5,
    theMostHopsAMageWalksToRaiseTheFallen: 8,
  },
  /** What it weighs: the comment on `TheWeightsOfMovementCompanionsSchema`. */
  movementCompanions: {
    theUnitsFromWhichAGeneralsHostGuardsTheProvinceItStandsIn: 3,
    theMostHopsASpareHeroIsSearchedForAsAGeneralsCompanion: 6,
    theWorthOfEachLevelOfMagicInChoosingAGeneralsCompanion: 3,
    theMostCastsACompanionPlansForHisGeneralInOneSeason: 3,
    theMultipleOfAProvincesDefenceAGeneralsAssaultMustHaveForHisCompanionToFollowIt: 2,
    theMostHopsACompanionWalksToJoinHisGeneral: 6,
  },
  /** What it weighs: the comment on `TheWeightsOfMovementSplitsAndMustersSchema`. */
  movementSplitsAndMusters: {
    theUnitsFromWhichAGeneralSplitsHisHostWhenTheRealmPostsDefenders: 8,
    theUnitsFromWhichAGeneralSplitsHisHostWhenTheRealmPostsNoDefenders: 10,
    theRankOfADefenderAmongTheHeroesWhoMayTakeASplitHostsWeakerHalf: -100,
    theNumberOfPartsAHostIsDividedIntoWhenItSplits: 2,
    theLeastUnitsAHostGivesAwayWhenItSplits: 3,
    theShareOfItsCompaniesAHostLosesInATurnToGoHome: 0.5,
    theLeastPhasesLeftAfterAGarrisonOrderForOneToBeAdded: 2,
    theLeastReachFromWhichAGarrisonOrderIsAdded: 1, // B-50a: a host that marches one province a turn garrisons too
    theMostHopsAnUnarmedHeroSearchesForAProvinceToMusterIn: 4,
    theMostHopsAGeneralSearchesForAProvinceToRaiseAHostIn: 6,
    theWorthLostForEachHopToAProvinceToMusterIn: 2,
    theWorthAPortAddsToAProvinceToRaiseAHostInWhenTheRealmHasAnAdmiral: 6,
  },
  /** What it weighs: the comment on `TheWeightsOfMovementPreparationsSchema`. */
  movementPreparations: {
    theShareOfHisMostHitPointsBelowWhichAKingWithNoThreatRestsTheSeasonOut: 0.75,
    theOrdersAHeroHasPlannedBelowWhichAnItemOrderIsAdded: 2,
    theMostOrdersAHeroHasPlannedForAMasteryOrderToBeAddedBeforeAFight: 2,
    theLeastUnitsAHostNeedsForItsHeroToPrepareForAFight: 2,
    theMostOrdersAHeroHasPlannedForHisPreparationsForAFightToBegin: 3,
    theMostOrdersAHeroHasPlannedForABuffCastToBeAddedBeforeAFight: 3,
    theMostBuffCastsAHeroPlansBeforeAFight: 1,
    theLeastUnitsAFlyingGeneralLeadsToPlanABuffCastBeforeAStrike: 3,
    theMostOrdersAFlyingGeneralHasPlannedForABuffCastToBeAddedBeforeAStrike: 2,
  },
  /** What it weighs: the comment on `TheWeightsOfMovementReachAndStrengthSchema`. */
  movementReachAndStrength: {
    theMostHopsAnyHeroIsPlannedToMarchInASeason: 3,
    theMostHopsASeaGoingColumnSailsInASeason: 3,
    theLeastHopsAnAirStrikeIsPlannedAcross: 1,
    theMostHopsACasterLeadingSkeletonsStepsToAnUndefendedProvince: 1,
    theShareOfAHostsStrengthItKeepsAfterAPlannedFight: 0.85,
  },
  /** What it weighs: the comment on `TheWeightsOfMovementWanderersAndWarRolesSchema`. */
  movementWanderersAndWarRoles: {
    theMostHopsAnUnarmedHeroSearchesForAWanderer: 5,
    theHeroesBelowWhichACourtSendsItsHeroesOutToFindWanderers: 3,
    theShareOfHisMostHitPointsFromWhichAnUnarmedHeroTakesAWarRole: 0.7,
    theShareOfHisMostHitPointsFromWhichAHunterSetsOut: 0.85,
    theMostHopsAHunterSearchesForAQuarry: 4,
    theMostHopsARaiderSearchesForALandToRaid: 5,
    theLeastSpyLevelFromWhichAHeroGoesToSpyOnACapital: 2,
    theMostHopsASpySearchesForACapitalToSpyOn: 5,
    theMostSpyOrdersASpyGivesOnArrival: 2,
    theShareOfHisMostHitPointsFromWhichAHeroChallengesARival: 0.85,
    theShareOfHisMostHitPointsFromWhichAFighterRunsDownAnUnarmedRival: 0.85,
    theLeastMeleeOrArcheryLevelFromWhichAFighterRunsDownAnUnarmedRival: 3,
    theRoundsOfTheDuelForecastThatDecidesWhetherAFighterRunsDownARival: 24,
    theLeastOddsOfWinningTheDuelFromWhichAFighterRunsDownAnUnarmedRival: 0.5,
    theMostOddsOfBeingFelledAtWhichAFighterRunsDownAnUnarmedRival: 0.1,
    theShareOfHisMostHitPointsFromWhichAnUnarmedFighterRaidsALair: 0.7,
    theShareOfHisMostHitPointsFromWhichASpecialistTakesHisOrders: 0.6,
  },
  /** What it weighs: the comment on `TheWeightsOfMovementLandBoughtSchema`. */
  movementLandBought: {
    theTurnFromWhichLandIsBoughtFirst: 2,
    theMostProvincesAHeroWalksToBuyLand: 4,
    theProvincesWithinWhichARivalHostThreatensLandToBuy: 1, // B-50f
    theProvincesWithinWhichARivalKingSetsAHostOnGuard: 2, // B-50f
  },
  /** What it weighs: the comment on `TheWeightsOfWarPowersSchema`. */
  warPowers: {
    theWorthOfAPointOfGarrisonStrengthInARealmsOwnPower: 0.5,
    theWorthOfAPointOfIncomeInARealmsPower: 2,
    theWorthOfEachHeroInARealmsOwnPower: 3,
    theMostTurnsAgoARivalsHeroCountsTowardsItsPower: 6,
    theGarrisonAssumedInARivalsCapital: 3,
    theWorthOfEachHostOrHeroCountedInARivalsPower: 3,
    theLeastHostsOrHeroesCountedInARivalsPower: 1,
  },
  /** What it weighs: the comment on `TheWeightsOfWarBarAndPrizeSchema`. */
  warBarAndPrize: {
    theMarginUsedWhenARealmsAttackMarginIsNotSet: 1.2,
    theLeastPrizeHopsFromWhichAProvinceTwoAwayFromTheBorderCounts: 2,
    theMostTurnsAgoABattleLostByARivalCountsAsAnOpportunity: 3,
    theMostTurnsAgoAHostOfARivalWasPlacedFarFromHomeForItToCountAsAnOpportunity: 2,
    theTurnsOfWagesInTheChestARealmDeclaresWarWith: 1, // this and the next: B-50b (a maintainer's answer of 16 December 2026)
    theTurnsOfMarchWithinWhichAHostReachesARealm: 2,
    theAlignmentDistanceBeyondWhichEachStepTakesOffTheBar: 2,
    theMixOfARealmsPlaceInItsFixedLeanTowardsWar: 37,
    theMixOfTheLengthOfARealmsNameInItsFixedLeanTowardsWar: 11,
    theNumberOfStepsInARealmsFixedLeanTowardsWar: 21,
    theStepOfARealmsFixedLeanThatLeansNeitherWay: 10,
    theStepsInOneUnitOfARealmsFixedLeanTowardsWar: 100,
  },
  /** What it weighs: the comment on `TheWeightsOfWarAssaultsSchema`. */
  warAssaults: {
    theWorthOfAPointOfTaxInRankingATargetForACombinedAssault: 10,
    theFewestCharactersWhoCombineOnOneAssault: 2,
  },
  /** What it weighs: the comment on `TheWeightsOfSpringPassOrdersAndReachSchema`. */
  springPassOrdersAndReach: {
    theHopsWithinWhichAHostCountsAsNearAProvince: 2,
    theLeastUnitsAHeroLeadsToMusterInContactWhenHeIsNotAGeneral: 2,
    theLeastMarchLevelFromWhichAGeneralPlansAForcedMarch: 7,
    theLeastAttacksAGeneralPlansForAForcedMarchBetweenThem: 2,
    theLeastUnitsAGeneralLeadsToPlanAFeint: 3,
    theLeastUnitsAGeneralLeadsToSendADetachmentToASecondFront: 4,
    theShareOfHisMostHitPointsFromWhichAHeroTakesADetachmentFromAGeneral: 0.7,
    theMostUnitsAGeneralKeepsForASecondFrontsDetachmentToBeRefused: 1,
    theFirstOrdersOfAHeroWhereStrikeCastsAreKeptWhenHeTakesASecondFront: 3,
  },
  /** What it weighs: the comment on `TheWeightsOfSpringPassUrgencySchema`. */
  springPassUrgency: {
    theUrgencyOfAnOrderThatMustComeFirst: 5,
    theUrgencyOfAnOrderThatEasesAFightInContact: 4,
    theUrgencyOfAnOrderThatGuardsAHeroWithAHostNearby: 3,
    theUrgencyOfAHire: 1,
  },
  /** What it weighs: the comment on `TheWeightsOfSpringPassSafeStepAndSecondFrontSchema`. */
  springPassSafeStepAndSecondFront: {
    theWorthOfAnOwnProvinceAsASafeStep: 10,
    theWorthOfTheHomeProvinceAsASafeStep: 5,
    theWorthLostForEachNeighbourWithAnEnemyHostAsASafeStep: 6,
    theWorthOfEachHopAwayFromAThreatenedProvinceAsASafeStep: 4,
    theWorthOfEachPointOfTaxInChoosingASecondFrontsTarget: 2,
    theWorthOfAProvinceSomeRealmHoldsInChoosingASecondFrontsTarget: 8,
    theNumberByWhichADefenceIsDividedInChoosingASecondFrontsTarget: 4,
  },
  /** What it weighs: the comment on `TheWeightsOfATuningOfAnAlignmentSchema`. */
  tuningOfAnAlignment: {
    theFactorAKingsAttackMarginIsTakenByWhenARealmHoldsTheAbilityThatReturnsAFallenKingAndAHeroStandsConsecrated: 0.9,
    theBiasAddedToARivalsProvinceWhenARealmHoldsTheAbilityThatGainsGoldForEachUnitSlain: 3,
  },
  /** What it weighs: the comment on `TheWeightsOfEconomyMusterAndPracticeSchema`. */
  economyMusterAndPractice: {
    theLeastBudgetFromWhichAHeroInAnIdlePhaseMustersMen: 2,
    theBudgetFromWhichHeroesTrainingPhasesGiveWayToAMuster: 20,
    theWorthOfJoiningAComradeWhoTeachesTheHeroInARefilledPhase: 3,
    theWorthOfTeachingAComradeBelowTheHeroInARefilledPhase: 2,
    theWorthOfTrainingBesideAComradeOfTheHerosLevelInARefilledPhase: 1,
  },
  /** What it weighs: the comment on `TheWeightsOfSpellcraftCastsSchema`. */
  spellcraftCasts: {
    theUnitsAnEnemyHeroLeadsFromWhichHeIsTheHostLeaderToCastAStormOn: 2,
    theWorthOfAnEnemyKingWhenTheEnemyToCastAtIsPicked: 100,
    theTaxFromWhichAnEnemyProvinceIsWorthAnEarthquake: 4,
  },
  /** What it weighs: the comment on `TheWeightsOfSpellcraftDuelRatingSchema`. */
  spellcraftDuelRating: {
    whatEachLevelOfMeleeAddsToAHerosDuelRating: 6,
    whatEachLevelOfArcheryAddsToAHerosDuelRating: 4,
    whatEachLevelOfElementalNecromancyAndPsychicAddsToAHerosDuelRating: 4,
    whatEachItemAHeroCarriesAddsToHisDuelRating: 3,
  },
  /** What it weighs: the comment on `TheWeightsOfSpellcraftRaidsSchema`. */
  spellcraftRaids: {
    theWorthOfAnEnemyKingStandingInAProvinceToRaid: 12,
    theWorthOfAnEnemyHeroWhoIsNotAKingStandingInAProvinceToRaid: 6,
    theWorthEachUnitOfAnEnemyHeroAddsToAProvinceToRaid: 2,
    theLeastWorthOfAProvinceToRaid: 4,
    theWorthEachHopOfTheWayTakesOffAProvinceToRaid: 2,
  },
  /** What it weighs: the comment on `TheWeightsOfSpellcraftHuntsSchema`. */
  spellcraftHunts: {
    theLevelOfMeleeOrArcheryFromWhichAHeroHuntsEnemyHeroes: 3,
    theTurnsAnEnemyHerosLastPlacingDrawsAHunterToItsProvince: 2,
    theMarginOfRatingAHunterNeedsOverAnEnemyHeroToConsiderHim: 1.2,
    theWorthOfAnEnemyKingAsAQuarry: 40,
    theWorthOfAnEnemyHeroWhoIsNotAKingAsAQuarry: 10,
    theWorthEachHopAwayTakesOffAQuarry: 2,
    theWorthAQuarryFollowedByTrailTakesOffItsRank: 4,
    theMostQuarriesAHunterForecastsADuelWith: 5,
    theRoundsAHuntersDuelIsForecastOver: 24,
    theMostChanceOfBeingFelledAHunterAcceptsInAForecastDuel: 0.1,
    theLeastChanceOfWinningAHunterAcceptsInAForecastDuel: 0.4,
    whatAWinningChanceOfOneAddsToAHuntsBet: 10,
    whatAFelledChanceOfOneTakesOffAHuntsBet: 20,
    whatAnEnemyKingAddsToAHuntsBet: 4,
    theMarginOfRatingAHunterNeedsWithoutAForecast: 1.5,
  },
  /** What it weighs: the comment on `TheWeightsOfSpellcraftCrossTrainingSchema`. */
  spellcraftCrossTraining: {
    whatAThinSageSkillAddsToACrossTrainingFocus: 3,
    whatAThinSpySkillAddsToACrossTrainingFocus: 2,
    whatAThinThiefSkillAddsToACrossTrainingFocus: 2,
    whatAThinExplorerSkillAddsToACrossTrainingFocus: 2,
    theLevelOfACraftAtWhichAHeroHoldsItForTheCourt: 2,
    theHoldersOfACraftFromWhichTheCourtWantsNoMore: 2,
  },
  /** What it weighs: the comment on `TheWeightsOfSpellcraftGuardiansSchema`. */
  spellcraftGuardians: {
    theRumourBandFromWhichAHeroIsTakenToBeatAGuardianOnARumour: 101,
    theLevelOfMeleeOrArcheryBelowWhichAHeroIsNotRatedAgainstAGuardian: 3,
    theRatingAGuardianOfModeratePowerAdds: 12,
    theRatingAGuardianOfPowerfulPowerAdds: 28,
    theRatingAGuardianOfLegendaryPowerAdds: 44,
    theHitPointsAGuardianOfNoWrittenHitPointsIsRatedAt: 10,
    theMarginOfRatingAHeroNeedsOverAGuardian: 1.5,
  },
  /** What it weighs: the comment on `TheWeightsOfSpellcraftFreePhasesSchema`. */
  spellcraftFreePhases: {
    theShareOfHisHitPointsBelowWhichAHeroRestsInHisFreePhases: 0.6,
    theLandUnitsFromWhichACommanderAlwaysDrillsTheHost: 5,
    theChanceAScholarWithSageToGrowResearchesInsteadOfPractising: 0.5,
  },
  /** What it weighs: the comment on `TheWeightsOfSpellcraftSpyTargetsSchema`. */
  spellcraftSpyTargets: {
    theMostTurnsSinceASpyLastCalledThatAddToAProvincesWorth: 4,
    whatEachTurnSinceASpyLastCalledAddsToAProvincesWorth: 2,
    theWorthEachHopAwayTakesOffAProvinceForASpy: 2,
    theTurnsAnEnemyGeneralsPlacingCountsForASpy: 3,
    whatAnEnemyGeneralPlacedInAProvinceAddsToItsWorthForASpy: 5,
    whatAnEnemyGeneralPlacedInABorderingProvinceAddsToAProvincesWorthForASpy: 2,
    whatAnEnemyHeroWithUnitsAndNoFigureForHisSkillsAddsToAProvincesWorthForASpy: 4,
    whatAnEnemyHeroWithNoUnitsAndNoFigureForHisSkillsAddsToAProvincesWorthForASpy: 2,
    whatARivalsHomeProvinceAddsToItsWorthForASpy: 4,
    whatAProvinceOfAnEnemyAtWarAddsToItsWorthForASpy: 6,
  },
} satisfies TheWeightsOfABotVersion;

/** What each alignment changes in the bots' first version's weights (B-17ac, BOT-W3): its shape is the schema's
 *  (TheOverlayOfAnAlignmentOnABotVersionsWeights), every alignment's entry here, so an alignment's own numbers are
 *  set in data. Every entry is empty: each alignment's weights are the version's own. */
export const THE_OVERLAY_OF_EACH_ALIGNMENT_ON_THE_BOTS_FIRST_VERSIONS_WEIGHTS: Readonly<
  Record<(typeof KC_ALIGNMENTS)[number], TheOverlayOfAnAlignmentOnABotVersionsWeights>
> = {
  Divine: {},
  Good: {},
  Druidic: {},
  Neutral: {},
  Pagan: {},
  Evil: {},
  Undead: {},
};

/** The kinds an alignment's overlay may change, as the engine reads them: the schema's list
 *  (THE_KINDS_AN_ALIGNMENTS_OVERLAY_REACHES, which the engine may import only as a type), each kind a key, so the compiler
 *  refuses a kind missing here or one the list lacks. */
const THE_KINDS_AN_OVERLAY_REACHES_AS_THE_ENGINE_READS_THEM: Readonly<Record<AKindAnAlignmentsOverlayReaches, true>> = {
  gold: true,
  alignmentAbility: true,
  title: true,
  raceGift: true,
  specialistsWanted: true,
  specialistsAptitude: true,
  specialistsWork: true,
  tuningOfAnAlignment: true,
};
/** Whether a kind is one an alignment's overlay may change (the only kinds the bots read with the realm's alignment). */
export function isAKindAnAlignmentsOverlayReaches(kind: string): kind is AKindAnAlignmentsOverlayReaches {
  return Object.hasOwn(THE_KINDS_AN_OVERLAY_REACHES_AS_THE_ENGINE_READS_THEM, kind);
}
/** Those kinds, in the list's order, for a refusal's words. */
export const theKindsAnAlignmentsOverlayReaches = (): string[] =>
  Object.keys(THE_KINDS_AN_OVERLAY_REACHES_AS_THE_ENGINE_READS_THEM);

/** The weights of one kind a version gives a realm of this alignment under these overlays: the version's, each name
 *  the alignment's overlay sets taking the overlay's number. A realm of none reads as the alignment the content names
 *  (theAlignmentARealmReadsAs); an alignment with no overlay, or one that leaves the kind out, reads the version's own. */
export function theWeightsOfThisKindUnderTheOverlaysOfEachAlignment<Kind extends keyof TheWeightsOfABotVersion>(
  theVersion: TheWeightsOfABotVersion,
  theOverlays: Readonly<Record<string, TheOverlayOfAnAlignmentOnABotVersionsWeights | undefined>>,
  kind: Kind,
  alignment: string | null | undefined,
): TheWeightsOfABotVersion[Kind] {
  // (a kind no overlay may change reads the version's own: THE_KINDS_AN_ALIGNMENTS_OVERLAY_REACHES)
  const theOverlay = isAKindAnAlignmentsOverlayReaches(kind)
    ? theOverlays[theAlignmentARealmReadsAs(alignment)]?.[kind]
    : undefined;
  return theOverlay ? { ...theVersion[kind], ...theOverlay } : theVersion[kind];
}

/** The weights of one kind a bot of a realm of this alignment reads: the first version's under each alignment's
 *  overlay (all empty, so the version's own). */
export function theWeightsOfThisKindABotOfThisAlignmentReads<Kind extends keyof TheWeightsOfABotVersion>(
  kind: Kind,
  alignment: string | null | undefined,
): TheWeightsOfABotVersion[Kind] {
  return theWeightsOfThisKindUnderTheOverlaysOfEachAlignment(
    THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION,
    THE_OVERLAY_OF_EACH_ALIGNMENT_ON_THE_BOTS_FIRST_VERSIONS_WEIGHTS,
    kind,
    alignment,
  );
}
