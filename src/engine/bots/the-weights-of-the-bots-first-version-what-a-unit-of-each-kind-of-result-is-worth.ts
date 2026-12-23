// ── The weights of the bots' first version: what a unit of each kind of result is worth to it (B-06h, B-06r) ──
// One file a bot version. Its shape is the schema's (src/schemas/the-weights-of-a-bot-version-…ts: each kind's names,
// each with what it weighs), so a name misspelt, missing or more fails to compile. Each number is the one the bots'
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
  /** A gold: what the realm's ledger keeps in its chest, lets its wages take and holds back for its posts and its
   *  fleets each turn (botLedger, bots/strategy.ts; the fleets' caps: BOT_NAV_CAP_* and BOT_AIR_CAP_*, B-17s). The wages and the tax it weighs are the rules' (botUpkeep, botTaxIncome). */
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
  /** An Imperial Title: which titles the realm chases (botTargetTitles, bots/spellcraft.ts), the skill each hero trains
   *  towards them (botTitleFocusSkill) and the specialists they want (botSpecialistRoles, bots/specialists.ts). What a
   *  title measures is its row's (`howTheHolderIsFound`); the skills the bots train towards it, and the role whose work
   *  earns its deeds, are the bots' reading of the row (bots/spellcraft.ts). */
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
  /** What an ability of a realm's alignment gives it: the heroes its court wants (botHeroCap, bots/strategy.ts), and
   *  the scholars it wants and the Sage level they work from (botSpecialistRoles and the scholar's orders,
   *  bots/specialists.ts). What each ability does is its row's, asked through the rules (the hire wage by the ladder,
   *  and since B-09k no alignment adds to a Research's chance); a host's fervour (botFervourMult, bots/intel.ts) and a recruit's
   *  (botRecruitableTypes) are the rules' factors themselves, weighed at a point of strength a point. */
  alignmentAbility: {
    theHeroesMoreARealmWhoseDearestWandererAsksTheLeastWants: 1,
    theSageLevelFromWhichAnyOtherRealmsScholarResearches: 2,
  },
  /** What a gift of a realm's race gives it: its tuning's margins and wage cap (botTuning, bots/intel.ts). What each
   *  gift does is its row's, asked through the race gifts' runners (a company of the realm's race defending at a
   *  gift's factor, the spoils of a battle won attacking); a company's strength in the estimates is the battle's own
   *  steps (the kin rule's and the rows' factors, each rounded), weighed at a point of strength a point. */
  raceGift: {
    theKingsAttackMarginARealmWhoseCompaniesDefendAtAGiftsFactorOnAnyGroundAdds: 0.1,
    theHerosAttackMarginARealmWhoseCompaniesDefendAtAGiftsFactorOnAnyGroundAdds: 0.1,
    theKingsAttackMarginARealmThatTakesTheSpoilsOfABattleWonAttackingTakesOff: 0.05,
    theHerosAttackMarginARealmThatTakesTheSpoilsOfABattleWonAttackingTakesOff: 0.05,
    theShareOfTheIncomeTheWagesMayTakeMoreInARealmThatTakesTheSpoilsOfABattleWonAttacking: 0.05,
  },
  /** What a temper gives a hero or a king: a hero's worth in a duel (botDuelRating, bots/spellcraft.ts) and the bar a
   *  realm's war must clear, by its king's temper (botWarAssess, bots/war.ts). What each temper does in a fight is its
   *  row's (TEMPER_TRAITS); these are the bots' reading of the four tempers a hero is given, one weight a temper each
   *  (answer 135: under one kind; weights by kind come after T7). A temper none names, or none, adds nothing. */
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
  /** A point of a host's strength: how the bots estimate a host and a defence (botBattleForce, botGuessDefence,
   *  bots/intel.ts) and the margin of strength they want before they attack (botMarginFor). What a battle does is its
   *  rows' (Tactical's and Naval's rise, Tactical's most, the defender's edge, a Druid shortfall's step), which the
   *  bots read; these are the bots' own reading beside them, where it differs from the battle's (KD-477) or the battle
   *  has no rule (B-06bq). */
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
  /** A war between two realms: the bar the realm's strength against a rival's must clear (botWarAssess, bots/war.ts:
   *  the table BOT_WAR reads these), what moves it, and when it sues for peace or accepts one; the grudge's survival
   *  exception (bots/bot-diplomacy-…ts). What a war does is the rules'; these are the bots' judgement of when to make
   *  one (Toby's tuning of 2026-09-29b); and the alignment steps within which a realm courts another
   *  (BOT_ALLY_ALIGN_DIST, B-17s). A king's temper's share of the bar is the kind `temper`'s. */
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
  /** A lair's guardian: the slayer's ladder (bots/missions.ts: the BOT_LAIR_* names read these; the two knobs of
   *  2026-09-29, bots/strategy.ts). What a lair holds and the odds bands its rumour tells are the rules'; these are the
   *  bots' judgement of when a hero asks, goes in and moves up a grade (Toby's tuning of September 2026), and the
   *  gold set aside for each slayer's rumours (BOT_RUMOUR_FUND_PER_SLAYER, B-17s). */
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
  /** A realm's tuning, before its alignment's and its race's overlays (botTuning, bots/intel.ts: the tables BOT_TUNING
   *  and BOT_DIFFICULTY read these; a province's worth to hold, bots/strategy.ts; a march's chained fights,
   *  BOT_MAX_FIGHTS, bots/specialists.ts, B-17s). Every bot realm plays at what was the Hard setting (Toby,
   *  2026-09-26). */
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
  /** A duel: when a bot's general refuses, accepts or challenges (botDuelStance, bots/missions.ts: the tables BOT_DUEL
   *  and BOT_DUEL_WITHOUT_A_FORECAST read these). What a duel does is the rules' (the engine's own personal combat,
   *  forecast on copies); these are the bots' judgement of the odds worth riding out for (Toby, September 2026). */
  duel: {
    theChanceToWinFromWhichAHeroAcceptsADuel: 0.5,
    theChanceToWinFromWhichAKingAcceptsADuel: 0.6,
    theMostChanceOfFallingAKingRisksInADuel: 0.1,
    theChanceToWinFromWhichADuellistChallenges: 0.65,
    theChanceOfFallingCountedWithNoForecastByOneRatedClearlyStronger: 0.05,
    theChanceOfFallingCountedWithNoForecastByAnyOther: 0.3,
    theFightsFoughtOnCopiesToForecastADuelWhenNoCountIsAsked: 20,
  },
  /** The Spring pass (bots/phase-one.ts: the table BOT_P1, bots/strategy.ts, and BOT_PIN_EDGE read these): when a host
   *  in contact holds, falls back or flees, the emergency levy, the war chest (botLedger) and when an enemy host is
   *  beatable where it stands rather than pinned. What a season's orders do is the rules'. */
  springPass: {
    theStrengthAgainstTheFoeBelowWhichAHostInContactFallsBack: 0.75,
    theStrengthAgainstTheFoeBelowWhichAHostWhoseFoeNoFloodPinsFlees: 0.5,
    theFactorTheEmergencyLevyRaisesTheWageCeilingBy: 1.2,
    theLeastWagesTheEmergencyLevyRaisesTheCeilingAboveWhatTheRealmPays: 8,
    theGoldTheWarChestHoldsForEachHostInContact: 10,
    theMostShareOfTheFreeTreasuryTheWarChestHolds: 0.5,
    theTimesAnEnemyHostsStrengthAtWhichItIsBeatableWhereItStands: 1.2,
  },
  /** A rival's hero: the skills the bots' estimates assume of him by default (botSkillsFor, bots/intel.ts: the table
   *  BOT_ASSUMED_SKILLS reads these; Toby, September 2026). */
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
  /** The specialists a realm's court wants, by role: how many of each (botSpecialistRoles, bots/specialists.ts) and how many heroes it keeps free of them. */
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
  /** A hero's aptitude for each specialist role: what each of his skills adds to or takes off his claim to a role (botSpecialistRoles, botMageAptitude, bots/specialists.ts). */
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
  /** The work of a specialist's season: whom a hero trains with, where a scholar, scout, roaming hero and spy go, and what draws each there (bots/specialists.ts: botTrainOrders, botScholarOrders, botScoutTarget, botRoamOrders, botSpyOrders). */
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
  /** What draws a thief to a mark, a vault or a hoard, and how far he looks for each (botStealTarget, botThiefOrders, bots/specialists.ts). */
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
  /** The skill levels from which each role has work of its own, and the work of a scout, a spy and a thief that goes beyond a target (botRoleWork, botRoleReady, botRoleTrain, bots/specialists.ts). */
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
  /** Which lair an unarmed fighter goes to, and how far (botLairTarget, bots/specialists.ts: called only by the plan's tests today; the reach is read by nothing). */
  specialistsUnarmedFighters: {
    theWorthOfEachRankOfAGuardianToALairTarget: 2,
    whatEachStepAwayTakesOffALairTarget: 2,
    theProvincesAwayAnUnarmedFighterLooksForALair: 4,
  },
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
  /** Where a defender takes his post, how far he walks to it and what he does there (botDefenderPost, botDefenderOrders, botHomeThreat, bots/specialists.ts). */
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
  /** What a host weighs in a target's score and as it chains fights or strikes from afar (botScanTargets, botChainHops, botDistantStrike, bots/specialists.ts). */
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
  /** What draws a conjurer to a province to raise a host in and a hero to a province to consecrate (botProvUndefended, botInfiltrateTarget, botConsecrateTarget, bots/missions.ts). */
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
  /** What a Broker's hire weighs, when a host makes a Blood Offering and when a king lays an Embargo (botSignaturePre, botRitePre, bots/missions.ts). */
  missionsSignatureOrders: {
    theWorthOfEachPointOfHireBiasToABrokersHire: 3,
    theUnitsAHostMustHoldToMakeABloodOffering: 6,
    theProvincesWithinWhichARivalHostPutsOffAnEmbargo: 2, // B-50l, R-412
  },
  /** What makes a discovery worth picking and what moves kit between the court's heroes (botResearchPick, botItemPre, bots/missions.ts). */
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
  /** What counts as an allied front, how long an earlier host counts, the margin a host asks of a foe's host and the slayer's ladder of skills (botAllyNear, botHostMargin, botSlayerTrainSkill, botRumourAffordable, botLairTiers, bots/missions.ts). */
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
  /** When a hero is sent hunting, how long an assessment of a lair stays good and how far a slayer looks for lairs to grow into (botLairPlan, botSlayerHasLairsToGrowInto, bots/missions.ts). */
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
  /** What makes a target worth a fleet's or an airborne column's strike (botSeaStrike, botAirStrike, bots/missions.ts). */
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
  /** When a hero challenges on a mastery and what sets a hero's duel stance (botMasteryPre, botDuelStance, bots/missions.ts). */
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
  /** What each alignment's own orders weigh (batch 5, B-50m to B-50r). */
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
  /** What draws a hero to take up a leaderless host (botOrphanHostOrders, bots/missions.ts). */
  missionsOrphanedHost: {
    theUnitsBeyondItsGarrisonTargetAProvinceMustHoldToCountAsALeaderlessHost: 3,
    theMostStepsAHeroWalksToTakeUpALeaderlessHost: 5,
    theWorthOfEachUnitOfALeaderlessHost: 3,
    whatEachStepTakesOffALeaderlessHostsWorth: 2,
  },
  /** Which skill a slayer is taught first, who is taught and what makes a lesson worth the walk (botSlayerSkillPri, botRunSlayerSchool, bots/missions.ts). */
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
  /** How good a field commander a hero is judged to be (botGeneralship, bots/strategy.ts). */
  strategyGeneralship: {
    whatEachLevelOfTacticalIsWorthInAGeneral: 4,
    whatEachLevelOfMarchIsWorthInAGeneral: 2,
    theMostUnitsThatCountTowardAGeneralsWorth: 10,
    theFlatBonusAHostOfThatSizeGivesItsGeneral: 8,
    theTimesTheShareOfUnitsOfAGeneralsOwnRaceCountsInHisWorth: 4,
    theTimesTheShareOfUnitsOfARivalRaceCountsAgainstAGeneralsWorth: 6,
  },
  /** Who leads a realm's hosts and who is posted as admiral, flying general or defender (botRoles, bots/strategy.ts). */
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
  /** How many units a province's garrison and a field levy hold, how many hulls a realm builds and how many heroes a court wants (botGarrisonTarget, botGarrisonOrder, botFieldRecruitTokens, botHeroCap, botIsFighter, botHireBias, bots/strategy.ts). */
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
  /** What an enemy character, a body among the fallen and a unit are worth, and how a muster ranks its units (botEnemyChars, botRaiseTargets, botRecruitableTypes, bots/strategy.ts). */
  strategyHostsAndMusters: {
    theWorthOfAnEnemyKingInAProvince: 50,
    theWorthOfAnEnemyHeroWhoIsNotAKingInAProvince: 15,
    theWorthOfAMonarchsBodyAmongTheFallenToRaise: 100,
    theStrengthAUnitOfNoWrittenStrengthIsRankedBy: 4,
    theHopsWithinWhichAProvinceOfKinLetsAGeneralPassOverAGrudgeRaceMuster: 2,
    theSpeedAUnitOfNoWrittenSpeedIsTakenToHave: 3,
    theLeastSpeedFromWhichAUnitCountsAsMobile: 2,
  },
  /** Which skill a hero practises in a spare phase and the levels at which he changes it (botDrillOrder, botRoleTrainSkill, bots/strategy.ts; runBotActions, bots/spellcraft.ts). */
  strategyPractice: {
    theBestDuelSkillLevelBelowWhichAGeneralPractisesForADuel: 3,
    theLevelOfTacticalFromWhichAGeneralWhoCannotWinADuelPractisesForOne: 2,
    theLandUnitsFromWhichACommanderDrillsTactical: 3,
    theSeaUnitsFromWhichACommanderDrillsNaval: 3,
    theLevelOfNavalBelowWhichAnAdmiralPractisesNaval: 3,
    theLevelOfACraftFromWhichItsHolderPractisesItOnTowardsMastery: 5,
  },
  /** How far the bots look for a threat, a path and a frontier province, and how long they keep their notes on an enemy and a lair (botNearbyThreat, botPathLen, botFrontierTarget, botUpdateIntel, botRumourFor, bots/strategy.ts). */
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
  /** What each of a hero's skills adds to his rating against a guardian, as the bots once judged it: read by nothing since B-17bt (KD-632); the rating the hunting rumours save is the rule's own (a maintainer's answer of 3 December). */
  strategyLairRating: {
    whatEachLevelOfMeleeAddsToAHeroesLairRating: 6,
    whatEachLevelOfTacticalAddsToAHeroesLairRating: 3,
    whatEachLevelOfArcheryAddsToAHeroesLairRating: 2,
    whatEachLevelOfElementalNecromancyAndPsychicAddsToAHeroesLairRating: 4,
  },
  /** Which mage walks to raise a fallen hero, and how far (botResurrectErrands, bots/movement.ts). */
  movementRaisingTheFallen: {
    theShareOfHisMostHitPointsAMageMustHaveToWalkToRaiseTheFallen: 0.5,
    theMostHopsAMageWalksToRaiseTheFallen: 8,
  },
  /** Which spare hero escorts a general and how he follows (the companion pass of runBotMovement, bots/movement.ts). */
  movementCompanions: {
    theUnitsFromWhichAGeneralsHostGuardsTheProvinceItStandsIn: 3,
    theMostHopsASpareHeroIsSearchedForAsAGeneralsCompanion: 6,
    theWorthOfEachLevelOfMagicInChoosingAGeneralsCompanion: 3,
    theMostCastsACompanionPlansForHisGeneralInOneSeason: 3,
    theMultipleOfAProvincesDefenceAGeneralsAssaultMustHaveForHisCompanionToFollowIt: 2,
    theMostHopsACompanionWalksToJoinHisGeneral: 6,
  },
  /** When a host splits, who takes its weaker half, when a garrison is left and where a hero walks to muster (the split, the muster and the muster walks of runBotMovement, bots/movement.ts). */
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
  /** What a hero plans before a march: a king's rest, an item, a mastery order, a rite and a buff (the passes before the march of runBotMovement, bots/movement.ts). */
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
  /** How far a column marches, sails and flies in a season, and the strength it is rated at after a fight (runBotMovement, bots/movement.ts). */
  movementReachAndStrength: {
    theMostHopsAnyHeroIsPlannedToMarchInASeason: 3,
    theMostHopsASeaGoingColumnSailsInASeason: 3,
    theLeastHopsAnAirStrikeIsPlannedAcross: 1,
    theMostHopsACasterLeadingSkeletonsStepsToAnUndefendedProvince: 1,
    theShareOfAHostsStrengthItKeepsAfterAPlannedFight: 0.85,
  },
  /** How far an unarmed hero looks for a wanderer, a quarry, a raid or a capital, and the health and skill each of his roles needs (the unarmed pass of runBotMovement, bots/movement.ts). */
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
  /** When a realm whose heroes may buy land buys it first, and how far they walk for it (B-50d). */
  movementLandBought: {
    theTurnFromWhichLandIsBoughtFirst: 2,
    theMostProvincesAHeroWalksToBuyLand: 4,
    theProvincesWithinWhichARivalHostThreatensLandToBuy: 1, // B-50f
    theProvincesWithinWhichARivalKingSetsAHostOnGuard: 2, // B-50f
  },
  /** What a realm's power is rated at, its own and a rival's (botOwnPower and botRivalPower, bots/war.ts). */
  warPowers: {
    theWorthOfAPointOfGarrisonStrengthInARealmsOwnPower: 0.5,
    theWorthOfAPointOfIncomeInARealmsPower: 2,
    theWorthOfEachHeroInARealmsOwnPower: 3,
    theMostTurnsAgoARivalsHeroCountsTowardsItsPower: 6,
    theGarrisonAssumedInARivalsCapital: 3,
    theWorthOfEachHostOrHeroCountedInARivalsPower: 3,
    theLeastHostsOrHeroesCountedInARivalsPower: 1,
  },
  /** What a war's bar and a prize are judged by: an assault margin, the opportunities' windows and a realm's fixed lean (botWarAssess and botWarPrize, bots/war.ts). */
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
  /** Which targets several heroes combine on and in what order (botPlanAssaults, bots/war.ts). */
  warAssaults: {
    theWorthOfAPointOfTaxInRankingATargetForACombinedAssault: 10,
    theFewestCharactersWhoCombineOnOneAssault: 2,
  },
  /** Which orders a hero in contact keeps and when a pass acts (the muster in contact, the forced march and the feint, bots/phase-one.ts). */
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
  /** How urgently each kind of order comes first in a hero's season (the reordering of a hero's orders, bots/phase-one.ts). */
  springPassUrgency: {
    theUrgencyOfAnOrderThatMustComeFirst: 5,
    theUrgencyOfAnOrderThatEasesAFightInContact: 4,
    theUrgencyOfAnOrderThatGuardsAHeroWithAHostNearby: 3,
    theUrgencyOfAHire: 1,
  },
  /** What a safe step and a second front are worth to a hero (botSafeStep and the second front, bots/phase-one.ts). */
  springPassSafeStepAndSecondFront: {
    theWorthOfAnOwnProvinceAsASafeStep: 10,
    theWorthOfTheHomeProvinceAsASafeStep: 5,
    theWorthLostForEachNeighbourWithAnEnemyHostAsASafeStep: 6,
    theWorthOfEachHopAwayFromAThreatenedProvinceAsASafeStep: 4,
    theWorthOfEachPointOfTaxInChoosingASecondFrontsTarget: 2,
    theWorthOfAProvinceSomeRealmHoldsInChoosingASecondFrontsTarget: 8,
    theNumberByWhichADefenceIsDividedInChoosingASecondFrontsTarget: 4,
  },
  /** How a realm's alignment moves its tuning's margins and biases (botTuning, bots/intel.ts); what each alignment's
   *  ability does is its row's, asked through the rules. */
  tuningOfAnAlignment: {
    theFactorAKingsAttackMarginIsTakenByWhenARealmHoldsTheAbilityThatReturnsAFallenKingAndAHeroStandsConsecrated: 0.9,
    theBiasAddedToARivalsProvinceWhenARealmHoldsTheAbilityThatGainsGoldForEachUnitSlain: 3,
  },
  /** When a hero's idle phases are spent on a muster and how a practice is paired with a comrade's (runBotEconomy and runBotOrderHygiene: the
   *  filler musters, the practice pairing and its refill, bots/economy.ts). What a practice does is the rules'. */
  economyMusterAndPractice: {
    theLeastBudgetFromWhichAHeroInAnIdlePhaseMustersMen: 2,
    theBudgetFromWhichHeroesTrainingPhasesGiveWayToAMuster: 20,
    theWorthOfJoiningAComradeWhoTeachesTheHeroInARefilledPhase: 3,
    theWorthOfTeachingAComradeBelowTheHeroInARefilledPhase: 2,
    theWorthOfTrainingBesideAComradeOfTheHerosLevelInARefilledPhase: 1,
  },
  /** Which enemy a bot hero's spells are aimed at (botCastPlan, bots/spellcraft.ts). */
  spellcraftCasts: {
    theUnitsAnEnemyHeroLeadsFromWhichHeIsTheHostLeaderToCastAStormOn: 2,
    theWorthOfAnEnemyKingWhenTheEnemyToCastAtIsPicked: 100,
    theTaxFromWhichAnEnemyProvinceIsWorthAnEarthquake: 4,
  },
  /** What each part of a hero adds to his rating as a hunter or a quarry (botDuelRating, bots/spellcraft.ts). */
  spellcraftDuelRating: {
    whatEachLevelOfMeleeAddsToAHerosDuelRating: 6,
    whatEachLevelOfArcheryAddsToAHerosDuelRating: 4,
    whatEachLevelOfElementalNecromancyAndPsychicAddsToAHerosDuelRating: 4,
    whatEachItemAHeroCarriesAddsToHisDuelRating: 3,
  },
  /** What a province is worth to an unarmed hero raiding it, and what the way to it costs (botRaidTarget, bots/spellcraft.ts). */
  spellcraftRaids: {
    theWorthOfAnEnemyKingStandingInAProvinceToRaid: 12,
    theWorthOfAnEnemyHeroWhoIsNotAKingStandingInAProvinceToRaid: 6,
    theWorthEachUnitOfAnEnemyHeroAddsToAProvinceToRaid: 2,
    theLeastWorthOfAProvinceToRaid: 4,
    theWorthEachHopOfTheWayTakesOffAProvinceToRaid: 2,
  },
  /** Which enemy hero a hero hunts, how long the trail of one is followed and what a hunt is worth (botHuntTarget, bots/spellcraft.ts). */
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
  /** Which skill a court trains together and which it needs most (botCrossTrainSkill, bots/spellcraft.ts). */
  spellcraftCrossTraining: {
    whatAThinSageSkillAddsToACrossTrainingFocus: 3,
    whatAThinSpySkillAddsToACrossTrainingFocus: 2,
    whatAThinThiefSkillAddsToACrossTrainingFocus: 2,
    whatAThinExplorerSkillAddsToACrossTrainingFocus: 2,
    theLevelOfACraftAtWhichAHeroHoldsItForTheCourt: 2,
    theHoldersOfACraftFromWhichTheCourtWantsNoMore: 2,
  },
  /** Whether a hero is taken to beat a lair's guardian (botCanBeatGuardian, bots/spellcraft.ts): only the rumour band is read; the rest is read by nothing since B-17bt (KD-632). */
  spellcraftGuardians: {
    theRumourBandFromWhichAHeroIsTakenToBeatAGuardianOnARumour: 101,
    theLevelOfMeleeOrArcheryBelowWhichAHeroIsNotRatedAgainstAGuardian: 3,
    theRatingAGuardianOfModeratePowerAdds: 12,
    theRatingAGuardianOfPowerfulPowerAdds: 28,
    theRatingAGuardianOfLegendaryPowerAdds: 44,
    theHitPointsAGuardianOfNoWrittenHitPointsIsRatedAt: 10,
    theMarginOfRatingAHeroNeedsOverAGuardian: 1.5,
  },
  /** When a bot hero rests in his free phases, and when he drills or researches in them (runBotActions, bots/spellcraft.ts). */
  spellcraftFreePhases: {
    theShareOfHisHitPointsBelowWhichAHeroRestsInHisFreePhases: 0.6,
    theLandUnitsFromWhichACommanderAlwaysDrillsTheHost: 5,
    theChanceAScholarWithSageToGrowResearchesInsteadOfPractising: 0.5,
  },
  /** What a province is worth as a spy's target, and what the way to it costs (botSpyTarget, bots/spellcraft.ts). */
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
