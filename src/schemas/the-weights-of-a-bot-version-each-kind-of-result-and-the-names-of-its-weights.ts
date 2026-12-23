// ── The weights of a bot version: each kind of result, and the names of its weights (B-17q) ────
// What a bot version's weights file holds (bots/the-weights-of-the-bots-first-version-…ts), as a Zod schema: each kind
// of result a rule's what-if hands a bot is an object of its weights' names, each a number, each name written once
// here with what it weighs. The types come from it (z.infer): the kinds (`AKindOfResultABotWeighs`, bots/intel.ts) and
// each kind's names, so a weights file with a name misspelt, missing or more fails to compile. The weights file is code,
// not a save, so nothing parses it at load: its test parses it with the schema's strict version (a number of the wrong
// type, a missing name or one more each fail), as the save's tests do. src/ imports this file as types only (the rule
// in .dependency-cruiser.mts), so no page's bundle holds it.
import { z } from 'zod';

/** A gold: what the realm's ledger keeps in its chest, lets its wages take and holds back for its posts and its
 *  fleets each turn (botLedger and the fleets' caps, BOT_NAV_CAP_* and BOT_AIR_CAP_*, bots/strategy.ts). The wages
 *  and the tax it weighs are the rules' (botUpkeep, botTaxIncome). */
const TheWeightsOfAGoldSchema = z.object({
  /** An enemy host of more units than this puts the realm on a war footing, as a war does. */
  theMostUnitsOfAnEnemyHostThatLeaveTheRealmAtPeace: z.number(),
  /** On a war footing, the share of the income the wages may take (in peace, the bots' tuning's). */
  theShareOfTheIncomeTheWagesMayTakeOnAWarFooting: z.number(),
  /** On a war footing, the chest keeps this share of the wages, rounded down, between the least and the most below
   *  (in peace, the bots' tuning's reserve). */
  theShareOfTheWagesTheChestKeepsOnAWarFooting: z.number(),
  /** On a war footing, the least gold the chest keeps. */
  theLeastGoldTheChestKeepsOnAWarFooting: z.number(),
  /** On a war footing, the most gold the chest keeps. */
  theMostGoldTheChestKeepsOnAWarFooting: z.number(),
  /** A realm of fewer provinces than this is small: its wages may lean on a larger share of its free treasury. */
  theProvincesBelowWhichARealmIsSmall: z.number(),
  /** The share of the free treasury a small realm's wages may lean on (a larger realm's: the bots' tuning's). */
  theShareOfTheFreeTreasuryASmallRealmsWagesMayLeanOn: z.number(),
  /** A realm's defenders stand under strength while they lead fewer than this many units each. */
  theUnitsEachDefenderLeadsAtFullStrength: z.number(),
  /** While its defenders stand under strength, the share of the land's wage ceiling held back for their muster,
   *  rounded down. */
  theShareOfTheWageCeilingHeldBackForTheDefenders: z.number(),
  /** The share of the land's wage ceiling the admiral's fleet may take, at least ... */
  theShareOfTheWageCeilingTheAdmiralsFleetMayTake: z.number(),
  /** ... and the sky general's host's, at least ... */
  theShareOfTheWageCeilingTheSkyGeneralsHostMayTake: z.number(),
  /** ... these wages for the fleet ... */
  theLeastWagesTheAdmiralsFleetMayTake: z.number(),
  /** ... and these for the sky general's host. */
  theLeastWagesTheSkyGeneralsHostMayTake: z.number(),
});

/** An Imperial Title: which titles the realm chases (botTargetTitles, bots/spellcraft.ts), the skill each hero
 *  trains towards them (the table THE_WAYS_THE_BOTS_TRAIN_TOWARDS_AN_IMPERIAL_TITLE, bots/spellcraft.ts) and the
 *  specialists they want (botSpecialistRoles, bots/specialists.ts). What a title measures is its row's
 *  (`howTheHolderIsFound`); the skills the bots train towards it, and the role whose work earns its deeds, are the
 *  bots' reading of the row. */
const TheWeightsOfATitleSchema = z.object({
  /** From the standings: a title the realm holds is worth this to chase (to keep). */
  theWorthOfATitleTheRealmHolds: z.number(),
  /** From the standings: a rival's title is worth chasing once the realm's best hero has this share of its holder's
   *  merit, and is then worth that share. */
  theShareOfItsHoldersMeritThatMakesATitleWorthChasing: z.number(),
  /** The most titles a realm chases at once, the worthiest first (a tie to the first found). */
  theMostTitlesARealmChases: z.number(),
  /** With none worth chasing in the standings, each title the bots train towards is worth its court's levels in the
   *  skills they train towards it: each level of a fighting skill towards a title won by fighting, ... */
  theWorthOfEachLevelOfAFightingSkillTowardsATitleWonByFighting: z.number(),
  /** ... and each level of the skill (or the schools) a title measures, towards any other. */
  theWorthOfEachLevelOfTheSkillsATitleMeasures: z.number(),
  /** What a title won by battles on land is worth before any level. */
  theWorthOfATitleWonByBattlesOnLandBeforeAnyLevel: z.number(),
  /** What a title won by slaying lairs' guardians is worth before any level. */
  theWorthOfATitleWonBySlayingGuardiansBeforeAnyLevel: z.number(),
  /** With none worth a point either, the realm chases this many, the first in the bots' order. */
  theTitlesARealmChasesWhenNoneIsWorthAPoint: z.number(),
  /** A chased title wants this many specialists more, of the role whose work earns its deeds. */
  theSpecialistsMoreAChasedTitleWants: z.number(),
});

/** What an ability of a realm's alignment gives it: the heroes its court wants (botHeroCap, bots/strategy.ts), and
 *  the scholars it wants and the Sage level they work from (bots/specialists.ts). What each ability does is its
 *  row's, asked through the rules; a host's fervour (botFervourMult, bots/intel.ts) and a recruit's
 *  (botRecruitableTypes) are the rules' factors themselves, weighed at a point of strength a point. */
const TheWeightsOfAnAlignmentAbilitySchema = z.object({
  /** A realm whose dearest wandering hero asks the least wage any realm's dearest asks (the ladder's middle) wants
   *  this many heroes more at court. */
  theHeroesMoreARealmWhoseDearestWandererAsksTheLeastWants: z.number(),
  /** A realm's scholar researches from this Sage level, and trains Sage below it (every realm's since B-09k, when the
   *  Neutral scholars, who researched from a lower one, went). */
  theSageLevelFromWhichAnyOtherRealmsScholarResearches: z.number(),
});

/** What a gift of a realm's race gives it: its tuning's attack margins and the share of its income its wages take
 *  (botTuning, bots/intel.ts). What each gift does is its row's, asked through the race gifts' runners; a company's
 *  strength in the estimates is the battle's own steps, weighed at a point of strength a point. */
const TheWeightsOfARaceGiftSchema = z.object({
  /** A realm whose companies of its race defend at a gift's factor on any ground (it wins by being attacked) adds
   *  this to its king's attack margin, ... */
  theKingsAttackMarginARealmWhoseCompaniesDefendAtAGiftsFactorOnAnyGroundAdds: z.number(),
  /** ... and this to its heroes'. */
  theHerosAttackMarginARealmWhoseCompaniesDefendAtAGiftsFactorOnAnyGroundAdds: z.number(),
  /** A realm that takes the spoils of a battle won attacking (its winners' wages halved) takes this off its king's
   *  attack margin, ... */
  theKingsAttackMarginARealmThatTakesTheSpoilsOfABattleWonAttackingTakesOff: z.number(),
  /** ... this off its heroes', ... */
  theHerosAttackMarginARealmThatTakesTheSpoilsOfABattleWonAttackingTakesOff: z.number(),
  /** ... and lets its wages take this share of the income more (never more than the whole). */
  theShareOfTheIncomeTheWagesMayTakeMoreInARealmThatTakesTheSpoilsOfABattleWonAttacking: z.number(),
});

/** What a temper gives a hero or a king: a hero's worth in a duel (botDuelRating, bots/spellcraft.ts), and the bar a
 *  war of his realm's must clear, by its king's temper (the table BOT_WAR, which botWarAssess reads, bots/war.ts).
 *  What each temper does in a fight is its row's (TEMPER_TRAITS); these are the bots' reading of the four tempers,
 *  one weight a temper each. A temper none names, or none, adds nothing. */
const TheWeightsOfATemperSchema = z.object({
  /** A Berserk hero's worth in a duel, added to his hit points, skills and items. */
  theDuelWorthOfABerserkHero: z.number(),
  /** A Brave hero's. */
  theDuelWorthOfABraveHero: z.number(),
  /** A Cautious hero's. */
  theDuelWorthOfACautiousHero: z.number(),
  /** A Cowardly hero's. */
  theDuelWorthOfACowardlyHero: z.number(),
  /** What a Berserk king adds to the bar a war of his realm's must clear (less: war comes sooner). */
  whatABerserkKingAddsToTheBarForWar: z.number(),
  /** A Brave king's. */
  whatABraveKingAddsToTheBarForWar: z.number(),
  /** A Cautious king's. */
  whatACautiousKingAddsToTheBarForWar: z.number(),
  /** A Cowardly king's. */
  whatACowardlyKingAddsToTheBarForWar: z.number(),
});

/** A point of a host's strength: how the bots estimate a host and a defence (botForceStrength, botBattleForce and
 *  botGuessDefence, bots/intel.ts), and the margin they want before they attack (botMarginFor). What a battle does
 *  is its rows', which the bots read; these are the bots' own reading beside them, where it differs from the
 *  battle's or the battle has no rule. */
const TheWeightsOfAPointOfAHostsStrengthSchema = z.object({
  /** The highest level of a commander's Tactical the bots weigh: his skills alone, no title's level (the battle
   *  counts every level, to its most). */
  theHighestLevelOfTacticalTheBotsWeigh: z.number(),
  /** The highest level of a commander's Naval the bots weigh (the battle's Naval has no cap). */
  theHighestLevelOfNavalTheBotsWeigh: z.number(),
  /** The strength the bots give a defending unit they can't see: about an average line unit's base strength. */
  theStrengthOfAUnitTheBotsCantSee: z.number(),
  /** A rival's province is guessed this many times more heavily held than neutral ground of the same tax. */
  theFactorTheBotsGuessARivalsProvinceHeldMoreHeavilyBy: z.number(),
  /** The least margin a king's attack wants, however long his realm gains no land, ... */
  theLeastMarginAKingsAttackWants: z.number(),
  /** ... and a hero's. */
  theLeastMarginAHerosAttackWants: z.number(),
  /** Each turn its realm gains no land, the margin eases by this share, ... */
  theShareTheMarginEasesEachTurnTheRealmGainsNoLand: z.number(),
  /** ... to at least this share of it. */
  theLeastShareTheMarginEasesTo: z.number(),
  /** A host of more units than this stakes more on its attack: ... */
  theUnitsOfAHostBeforeItsStakeAddsToTheMargin: z.number(),
  /** ... each unit more adds this to the margin, ... */
  whatEachUnitMoreOfAHostAddsToTheMargin: z.number(),
  /** ... and at most this. */
  theMostAHostsStakeAddsToTheMargin: z.number(),
});

/** A war between two realms: the bar the realm's strength against a rival's must clear before it declares war, what
 *  moves the bar, and when it sues for peace or accepts one (botWarAssess, bots/war.ts: the table BOT_WAR reads
 *  these; the grudge's survival exception, bots/bot-diplomacy-…ts); and the alignment steps within which a realm
 *  courts another (BOT_ALLY_ALIGN_DIST, bots/intel.ts). What a war does is the rules'; these are the bots' judgement
 *  of when to make one. A king's temper's share of the bar is the kind `temper`'s. */
const TheWeightsOfAWarSchema = z.object({
  /** The bar: the realm declares war once its strength is this many times the rival's, before what moves it. */
  theBarTheRealmsStrengthAgainstARivalsMustClearForWar: z.number(),
  /** However far the bar falls, it stays at least this. */
  theLowestTheBarForWarFalls: z.number(),
  /** Each step of alignment between the two realms beyond the second takes this off the bar. */
  whatEachStepOfAlignmentBeyondTheSecondTakesOffTheBar: z.number(),
  /** A realm whose alignment declares war without warning takes this off the bar. */
  whatARealmWhoseAlignmentDeclaresWarWithoutWarningTakesOffTheBar: z.number(),
  /** While free neutral land still borders the realm, this goes on the bar: the easy land first. */
  whatARealmStillExpandingIntoFreeLandAddsToTheBar: z.number(),
  /** After this many turns gaining no land, the realm no longer expands first. */
  theTurnsGainingNoLandAfterWhichARealmNoLongerExpandsFirst: z.number(),
  /** Each opportunity against the rival (bots/war.ts names them) takes this off the bar, ... */
  whatEachOpportunityTakesOffTheBar: z.number(),
  /** ... and all of them together at most this. */
  theMostTheOpportunitiesTakeOffTheBar: z.number(),
  /** At war past its first turns, the realm sues for peace while its strength is below this share of the rival's, ... */
  theShareOfTheRivalsStrengthBelowWhichARealmAtWarSuesForPeace: z.number(),
  /** ... or once it has lost this many battles against the rival lately, and more than it has won. */
  theBattlesLostLatelyAtWhichARealmAtWarSuesForPeace: z.number(),
  /** A new war is kept this many turns before peace is weighed. */
  theTurnsAWarIsKeptBeforePeaceIsWeighed: z.number(),
  /** A new peace is kept this many turns before war is weighed again. */
  theTurnsAPeaceIsKeptBeforeWarIsWeighedAgain: z.number(),
  /** Each side counts this share of each of its allies' strength. */
  theShareOfAnAllysStrengthCountedOnItsSide: z.number(),
  /** The realm counts its own strength less this share of each other foe it is at war with. */
  theShareOfEachOtherFoesStrengthTakenOffTheRealmsOwn: z.number(),
  /** A rival's host counts in the rival's strength for this many turns. */
  theTurnsARivalsHostCountsInItsStrength: z.number(),
  /** A rival's hosts count at least this much strength for each of its land provinces. */
  theStrengthARivalsHostsCountAtLeastForEachOfItsLandProvinces: z.number(),
  /** A rival's host this many provinces or more from its capital is far from home (an opportunity). */
  theProvincesFromItsCapitalAtWhichARivalsHostIsFarFromHome: z.number(),
  /** A grudge against a human yields (the realm treats for peace) once the human is this many times its strength, ... */
  theTimesTheRealmsStrengthAtWhichAGrudgeYields: z.number(),
  /** ... and comes back once the human is no more than this many times it. */
  theTimesTheRealmsStrengthAtWhichAGrudgeComesBack: z.number(),
  /** A prize may lie this many provinces from the realm: 2 is on its border or one province beyond it. */
  theProvincesFromTheRealmAPrizeMayLie: z.number(),
  /** No new war while the realm's strength is below this share of any foe's it is at war with. */
  theShareOfAFoesStrengthBelowWhichTheRealmStartsNoNewWar: z.number(),
  /** With no prize in reach, war only once the realm's strength clears the bar this many times over. */
  theTimesTheBarAWarWithNoPrizeInReachMustClear: z.number(),
  /** The realm accepts a rival's peace while its strength is below this share of the rival's (and below the bar), ... */
  theShareOfTheRivalsStrengthBelowWhichARealmAcceptsItsPeace: z.number(),
  /** ... or, with no prize in reach, below this share. */
  theShareOfTheRivalsStrengthBelowWhichARealmWithNoPrizeInReachAcceptsItsPeace: z.number(),
  /** A realm courts another whose alignment is this many steps away or fewer, and fights one further (the bots'
   *  diplomacy); and, at the set-up, which alignments the bots' realms are given, friendly or hostile to the
   *  players. */
  theStepsOfAlignmentWithinWhichARealmCourtsAnotherRatherThanFightsIt: z.number(),
});

/** A lair's guardian: when a hero buys a rumour of a lair, when he goes in, how far he goes and when he moves up a
 *  grade (the slayer's ladder: botLairTiers and the BOT_LAIR_* names, bots/missions.ts and bots/strategy.ts;
 *  botRumourFor, bots/strategy.ts), and the gold set aside for each slayer's rumours (BOT_RUMOUR_FUND_PER_SLAYER).
 *  The odds bands are the rumour's, which the bots read; these are the bots' reading of them. */
const TheWeightsOfALairSchema = z.object({
  /** A Weak lair whose rumour tells odds from this band (but below the band that sends him in) is a risk he takes ... */
  theRumourBandFromWhichAHeroRisksAWeakLair: z.number(),
  /** ... only with at least this share of his hit points. */
  theShareOfHisHitPointsAHeroRisksAWeakLairWith: z.number(),
  /** A hero looks for lairs this many provinces away at most. */
  theProvincesAwayAHeroLooksForALair: z.number(),
  /** A hero buys at most this many rumours a year. */
  theMostRumoursAHeroBuysAYear: z.number(),
  /** A rumour telling odds from this band sends a hero into a Weak lair, ... */
  theRumourBandThatSendsAHeroIntoAWeakLair: z.number(),
  /** ... and one from this band into a Moderate lair or stronger. */
  theRumourBandThatSendsAHeroIntoAStrongerLair: z.number(),
  /** Once a hero has cleared this many lairs of a grade, the grade is his: he searches its lairs with no rumour. */
  theLairsOfAGradeClearedThatMakeItAHerosOwn: z.number(),
  /** Once he has cleared this many of his own grade, he asks a rumour of the grade above. */
  theLairsOfHisOwnGradeClearedBeforeAHeroAsksOfTheGradeAbove: z.number(),
  /** After a poor reading of the grade above, he clears this many more of his own before he asks again. */
  theLairsMoreOfHisOwnGradeAHeroClearsAfterAPoorReading: z.number(),
  /** A hero rests before a hunt while he has less than this share of his hit points. */
  theShareOfHisHitPointsBelowWhichAHeroRestsBeforeAHunt: z.number(),
  /** Each search after his first in a year becomes a Rest if the fight before left him under this share of his hit
   *  points. */
  theShareOfHisHitPointsBelowWhichAHerosNextSearchBecomesARest: z.number(),
  /** A hero searches at most this many lairs a year. */
  theMostLairsAHeroSearchesAYear: z.number(),
  /** A hero who owns his grade asks of the grade above, without the kills, once he carries this many items: towards
   *  Moderate, ... */
  theItemsAHeroCarriesToAskOfModerateLairsEarly: z.number(),
  /** ... towards Powerful, ... */
  theItemsAHeroCarriesToAskOfPowerfulLairsEarly: z.number(),
  /** ... towards Legendary; ... */
  theItemsAHeroCarriesToAskOfLegendaryLairsEarly: z.number(),
  /** ... or once his best fighting skill is at this level: towards Moderate, ... */
  theFightingSkillAHeroHasToAskOfModerateLairsEarly: z.number(),
  /** ... towards Powerful, ... */
  theFightingSkillAHeroHasToAskOfPowerfulLairsEarly: z.number(),
  /** ... towards Legendary. */
  theFightingSkillAHeroHasToAskOfLegendaryLairsEarly: z.number(),
  /** A hero asks a lair's rumour again once his rating has risen this much since he was told (0: he waits out his
   *  rumour's turns). */
  theRiseInHisRatingAfterWhichAHeroAsksALairsRumourAgain: z.number(),
  /** The gold set aside for each slayer's rumours before any muster can spend it. */
  theGoldSetAsideForEachSlayersRumours: z.number(),
});

/** A realm's tuning: the margins of strength its attacks want, the pull of a province's tax, the gold it keeps, the
 *  share of its income its wages take and the fights a march chains in a turn, before its alignment's and its race's
 *  overlays (botTuning, bots/intel.ts: the tables BOT_TUNING and BOT_DIFFICULTY read these; BOT_MAX_FIGHTS,
 *  bots/specialists.ts). Every bot realm plays at one strength (the old Hard). */
const TheWeightsOfARealmsTuningSchema = z.object({
  /** The strength a king's attack wants, as times the defence's (before the strength's factor below), ... */
  theStrengthRatioAKingsAttackWants: z.number(),
  /** ... a hero's, ... */
  theStrengthRatioAHerosAttackWants: z.number(),
  /** ... and a concentrated assault's, combined (it buffers the columns' chance to unite). */
  theStrengthRatioAConcentratedAssaultWants: z.number(),
  /** A province of this tax or more is valuable to hold and reinforce (the home capital always is). */
  theTaxFromWhichAProvinceIsValuableToHold: z.number(),
  /** Each gold of a target province's tax adds this to its score as a target. */
  whatEachGoldOfATargetProvincesTaxAddsToItsScore: z.number(),
  /** The gold the realm keeps in hand before any recruiting. */
  theGoldKeptInHandBeforeAnyRecruiting: z.number(),
  /** The share of the free treasury the wages may lean on (a small realm's: the kind `gold`'s). */
  theShareOfTheFreeTreasuryTheWagesMayLeanOn: z.number(),
  /** Every bot realm's strength: its king's and its heroes' attack margins are taken by this factor, ... */
  theFactorTheBotsStrengthTakesTheAttackMarginsBy: z.number(),
  /** ... its assault margin by this one, ... */
  theFactorTheBotsStrengthTakesTheAssaultMarginBy: z.number(),
  /** ... a rival's province carries this bias over neutral land in its score as a target (each score reads it at its
   *  own weight, and the alignment's overlay may raise it), ... */
  theBiasTowardsARivalsProvinceOverNeutralLandInATargetsScore: z.number(),
  /** ... and its wages may take this share of its income in peace (a war footing's: the kind `gold`'s). */
  theShareOfTheIncomeTheWagesMayTakeInPeace: z.number(),
  /** After this many fights in a turn, a host's chained march takes only unguarded ground. */
  theFightsAHostChainsInATurnBeforeItTakesOnlyUnguardedGround: z.number(),
});

/** A duel: the odds a bot's general wants before he accepts or challenges, on the duel's forecast (botDuelStance,
 *  bots/missions.ts: the tables BOT_DUEL and BOT_DUEL_WITHOUT_A_FORECAST read these), and the fights the forecast
 *  fights on copies (botHuntersDuelForecastFoughtOnCopiesOfBothHeroes, bots/bot-realms-plan-…ts). What a duel does
 *  is the rules'. */
const TheWeightsOfADuelSchema = z.object({
  /** A hero accepts a duel from this chance to win against each enemy general in reach, ... */
  theChanceToWinFromWhichAHeroAcceptsADuel: z.number(),
  /** ... a king from this one, ... */
  theChanceToWinFromWhichAKingAcceptsADuel: z.number(),
  /** ... and only while his chance of falling is this or less (a challenge's too). */
  theMostChanceOfFallingAKingRisksInADuel: z.number(),
  /** A real duellist challenges from this chance to win against each enemy general in reach. */
  theChanceToWinFromWhichADuellistChallenges: z.number(),
  /** With no forecast handed in, a commander rated clearly stronger than his foe counts this chance of falling, ... */
  theChanceOfFallingCountedWithNoForecastByOneRatedClearlyStronger: z.number(),
  /** ... and any other this one. */
  theChanceOfFallingCountedWithNoForecastByAnyOther: z.number(),
  /** A duel's forecast is fought this many times on copies of both heroes when the caller gives no count. */
  theFightsFoughtOnCopiesToForecastADuelWhenNoCountIsAsked: z.number(),
});

/** The Spring pass: a host in contact holding, falling back or fleeing, the emergency levy, the war chest and the
 *  pins (bots/phase-one.ts: the table BOT_P1, bots/strategy.ts, and BOT_PIN_EDGE read these). */
const TheWeightsOfTheSpringPassSchema = z.object({
  /** A host in contact whose strength is below this share of its foe's falls back (the capital and Rich land
   *  hold), ... */
  theStrengthAgainstTheFoeBelowWhichAHostInContactFallsBack: z.number(),
  /** ... and, when no flood pins its foe, flees below this share. */
  theStrengthAgainstTheFoeBelowWhichAHostWhoseFoeNoFloodPinsFlees: z.number(),
  /** The emergency levy raises the wage ceiling by this factor, ... */
  theFactorTheEmergencyLevyRaisesTheWageCeilingBy: z.number(),
  /** ... and to at least this many wages above what the realm pays now. */
  theLeastWagesTheEmergencyLevyRaisesTheCeilingAboveWhatTheRealmPays: z.number(),
  /** The war chest holds this gold for each host in contact, ... */
  theGoldTheWarChestHoldsForEachHostInContact: z.number(),
  /** ... up to this share of the free treasury. */
  theMostShareOfTheFreeTreasuryTheWarChestHolds: z.number(),
  /** An enemy host the realm could meet at this many times its strength is beatable where it stands: no caster pins
   *  it. */
  theTimesAnEnemyHostsStrengthAtWhichItIsBeatableWhereItStands: z.number(),
});

/** A rival's hero: the skills and hit points the bots' estimates assume of him by default (botSkillsFor,
 *  bots/intel.ts: the table BOT_ASSUMED_SKILLS reads these; botAssumedChar and aRivalAsTheRealmsNoteGivesHim,
 *  bots/strategy.ts). */
const TheWeightsOfARivalsSkillsSchema = z.object({
  /** The Melee assumed, ... */
  theMeleeTheBotsAssumeOfARivalsHeroByDefault: z.number(),
  /** ... the Archery, ... */
  theArcheryTheBotsAssumeOfARivalsHeroByDefault: z.number(),
  /** ... the Tactical ... */
  theTacticalTheBotsAssumeOfARivalsHeroByDefault: z.number(),
  /** ... and a school's (Elemental). */
  theElementalTheBotsAssumeOfARivalsHeroByDefault: z.number(),
  /** The hit points, and the most, of the bots' copy of a rival's hero (botAssumedChar, bots/strategy.ts). */
  theHitPointsTheBotsAssumeOfARivalsHero: z.number(),
});

/** The specialists a realm's court wants, by role: how many of each (botSpecialistRoles, bots/specialists.ts) and how many heroes it keeps free of them. */
const TheWeightsOfTheSpecialistsACourtWantsSchema = z.object({
  /** The court wants a second slayer once this many uncleared lairs count in its reckoning. */
  theLairsFromWhichTheCourtWantsASecondSlayer: z.number(),
  /** The most scouts the court wants at once, while ground is unmapped. */
  theMostScoutsTheCourtWants: z.number(),
  /** The court wants one scout more for each this many unmapped provinces it holds, after the first. */
  theUnmappedProvincesAScoutIsWantedFor: z.number(),
  /** A realm of this many provinces or more wants more scholars. */
  theProvincesFromWhichTheCourtWantsASecondScholar: z.number(),
  /** The scholars the court wants at that size (one below it), before an alignment's or a title's extra. */
  theScholarsALargerCourtWants: z.number(),
  /** From this turn the court wants a spy, though no other realm is met. */
  theTurnFromWhichTheCourtWantsASpyWithNoRealmMet: z.number(),
  /** The spies the court wants while its realm is at war (one otherwise). */
  theSpiesTheCourtWantsAtWar: z.number(),
  /** From this turn the court wants a thief, though no other realm is met. */
  theTurnFromWhichTheCourtWantsAThiefWithNoRealmMet: z.number(),
  /** From this turn the court wants a mage, though no hero has a level in a school of magic. */
  theTurnFromWhichTheCourtWantsAMageWithNoHeroKnowingASchool: z.number(),
  /** A realm of this many provinces or more wants a second mage. */
  theProvincesFromWhichTheCourtWantsASecondMage: z.number(),
  /** The reserve of one hero to muster troops never leaves fewer than this many heroes for the roles (the slayer and the scholar). */
  theHeroesTheFeederReserveNeverSqueezesOut: z.number(),
  /** A realm of this many provinces or more keeps one hero back to muster and carry troops. */
  theProvincesFromWhichOneHeroIsKeptToMusterTroops: z.number(),
});

/** A hero's aptitude for each specialist role: what each of his skills adds to or takes off his claim to a role (botSpecialistRoles, botMageAptitude, bots/specialists.ts). */
const TheWeightsOfTheAptitudesOfASpecialistSchema = z.object({
  /** Each level of the mage's best school adds this to his aptitude. */
  theWorthOfEachLevelOfAMagesBestSchool: z.number(),
  /** Each level of his second school adds this. */
  theWorthOfEachLevelOfAMagesSecondSchool: z.number(),
  /** A hero who already holds a role adds this to his claim to it (a mage, a slayer or any other role). */
  theWorthOfHoldingARoleAlready: z.number(),
  /** For a mage and for a scholar, scout, spy or thief, each level of Melee, Archery and Tactical takes this off. */
  whatEachLevelOfAFightingSkillTakesOffAThinkingRolesCandidate: z.number(),
  /** Each level of Melee adds this to a slayer's aptitude. */
  theWorthOfEachLevelOfMeleeForASlayer: z.number(),
  /** Each level of Archery adds this to a slayer's aptitude. */
  theWorthOfEachLevelOfArcheryForASlayer: z.number(),
  /** Each hit point adds this to a slayer's aptitude. */
  theWorthOfEachHitPointForASlayer: z.number(),
  /** Each level of Elemental, Necromancy, Psychic and White adds this to a slayer's aptitude. */
  theWorthOfEachLevelOfADuellingSchoolForASlayer: z.number(),
  /** For a scholar, scout, spy or thief, each level of the role's own skill adds this. */
  theWorthOfEachLevelOfTheRolesOwnSkillForAnyOtherRole: z.number(),
  /** For a scholar, scout, spy or thief, each point of his magic score takes this off. */
  whatEachPointOfMagicTakesOffAnyOtherRolesCandidate: z.number(),
});

/** The work of a specialist's season: whom a hero trains with, where a scholar, scout, roaming hero and spy go, and
 *  what draws each there (bots/specialists.ts: botSpecialistRoles, botTrainOrders, botScholarOrders, botScoutTarget,
 *  botScoutOrders, botRoamOrders, botSpyOrders). */
const TheWeightsOfTheWorkOfASpecialistSchema = z.object({
  /** A thief of this skill level or more sets his encounter plan to steal and flee. */
  theThiefSkillFromWhichAThiefFightsByStealingAndFleeing: z.number(),
  /** A mentor to train with is looked for this many steps away at most. */
  theProvincesAwayAMentorMayStand: z.number(),
  /** Each level of a mentor's skill adds this to his worth as the one to train with, each step away taking one off. */
  theWorthOfEachLevelOfAMentorsSkill: z.number(),
  /** A scholar who has not reached his research level joins the king if he is this many steps away at most. */
  theProvincesAwayTheKingMayBeForAScholarToJoinHim: z.number(),
  /** A scholar of this Sage level or more researches all season. */
  theSageLevelFromWhichAScholarOnlyResearches: z.number(),
  /** Below that level a scholar researches this many orders of the season and practises the rest. */
  theResearchesAScholarBelowThatLevelDoesEachSeason: z.number(),
  /** A province of a wild race adds this to a scout's target. */
  theWorthOfWildGroundToAScout: z.number(),
  /** Each this many points a province is short of fully mapped add one to a scout's target. */
  theUnmappedPointsThatMakeAPointOfAScoutsTargetScore: z.number(),
  /** A province of the realm's own adds this to a scout's target. */
  theWorthOfOwnGroundToAScout: z.number(),
  /** Each step away takes this off a scout's target. */
  whatEachStepAwayTakesOffAScoutsTarget: z.number(),
  /** A scout looks for a target this many steps away at most. */
  theProvincesAwayAScoutGoes: z.number(),
  /** A roaming hero looks for unvisited ground this many steps away at most. */
  theProvincesAwayARoamingHeroLooksForNewGround: z.number(),
  /** Each step away takes this off a roaming hero's target. */
  whatEachStepAwayTakesOffARoamsTarget: z.number(),
  /** Each unit a rival hero leads adds this to his worth as the one to spy on. */
  theWorthOfEachUnitAMarkLeadsToSpyOn: z.number(),
  /** A rival king adds this to his worth as the one to spy on. */
  theWorthOfAKingAsAMarkToSpyOn: z.number(),
  /** A rival general within this many turns of his last placing may be shadowed. */
  theTurnsAGeneralMayBeShadowedAfterHisLastPlacing: z.number(),
  /** A spy follows a general this many steps away at most. */
  theProvincesAwayASpyShadowsAGeneral: z.number(),
  /** Each unit a general to shadow leads adds this to his worth as the one to shadow. */
  theWorthOfEachUnitAGeneralToShadowLeads: z.number(),
  /** A king adds this to his worth as the one to shadow. */
  theWorthOfAKingToShadow: z.number(),
  /** A general of a realm at war with the spy's adds this to his worth as the one to shadow. */
  theWorthOfAGeneralAtWarToShadow: z.number(),
  /** Each step away takes this off a general's worth as the one to shadow. */
  whatEachStepAwayTakesOffAShadowedGeneral: z.number(),
  /** A spy looks for a province to spy on this many steps away at most. */
  theProvincesAwayASpyLooksForANewTarget: z.number(),
  /** A spy at his target spies this many orders, then lies in wait for the rest of the season. */
  theSpyAttemptsBeforeASpyLiesInWait: z.number(),
});

/** What draws a thief to a mark, a vault or a hoard, and how far he looks for each (botStealTarget, botThiefOrders, bots/specialists.ts). */
const TheWeightsOfAThiefsTargetsSchema = z.object({
  /** A rival king adds this to his worth as a mark to rob. */
  theWorthOfARivalKingAsAThievesMark: z.number(),
  /** Any other rival hero adds this to his worth as a mark to rob. */
  theWorthOfARivalHeroAsAThievesMark: z.number(),
  /** Each item a mark carries adds this to his worth as a mark to rob. */
  theWorthOfEachItemAMarkCarriesToAThief: z.number(),
  /** A mark who leads a company takes this off his worth as a mark to rob. */
  whatALeadingMarkTakesOffAThievesTarget: z.number(),
  /** A mark standing in his realm's capital adds this to his worth as a mark to rob. */
  theWorthOfARivalCapitalAsAThievesMark: z.number(),
  /** A rival province's garrison adds one to its worth as a target to rob for each company in it, this many at most. */
  theMostGarrisonsThatAddToAThievesTarget: z.number(),
  /** Each step away takes this off a thief's target: a mark, a garrison or a vault. */
  whatEachStepAwayTakesOffAThievesTarget: z.number(),
  /** A thief looks for a mark or a garrison to rob this many steps away at most. */
  theProvincesAwayAThiefLooksForAMarkToRob: z.number(),
  /** A thief of this skill level or more, his realm at war, looks for a vault to break into. */
  theThiefSkillFromWhichAThiefAtWarBreaksIntoAVault: z.number(),
  /** A thief looks for a vault to break into this many steps away at most. */
  theProvincesAwayAThiefLooksForAVaultToBreakInto: z.number(),
  /** A vault in a province whose garrison counts takes this off its worth as a target. */
  whatAGuardedVaultTakesOffAThievesTarget: z.number(),
  /** Each this much gold a rival realm holds adds one to the worth of a vault of its. */
  theGoldThatMakesAPointOfAVaultsWorthToAThief: z.number(),
  /** A rival's capital adds this to its worth as a vault to break into. */
  theWorthOfARivalCapitalAsAVaultToAThief: z.number(),
  /** A thief of this skill level or more may go to rob a guardian's hoard. */
  theThiefSkillFromWhichAThiefRobsAGuardiansHoard: z.number(),
  /** A thief goes to rob a guardian's hoard when his chance to steal from it is this many in a hundred or more. */
  theChanceFromWhichAThiefRobsAGuardiansHoard: z.number(),
  /** A thief looks for a guardian's hoard to rob this many steps away at most. */
  theProvincesAwayAThiefLooksForAHoardToRob: z.number(),
  /** A thief who has stolen this many times in a season lies in wait for the rest of it. */
  theStealAttemptsBeforeAThiefLiesInWait: z.number(),
});

/** The skill levels from which each role has work of its own, and the work of a scout, a spy and a thief that goes beyond a target (botRoleWork, botRoleReady, botRoleTrain, bots/specialists.ts). */
const TheWeightsOfARolesWorkSchema = z.object({
  /** A slayer of this Melee level or more, with no lair to grow into, does a scout's work. */
  theMeleeFromWhichASlayerWithNoLairsToGrowIntoScouts: z.number(),
  /** A scout of this Explorer level or more charts the ground beside him. */
  theExplorerLevelFromWhichAScoutChartsGroundBesideHim: z.number(),
  /** A spy of this skill level or more has work of his own; below it he trains. */
  theSpySkillFromWhichASpyHasWork: z.number(),
  /** A spy of this skill level or more may assassinate an enemy hero in his province. */
  theSpySkillFromWhichASpyAssassinates: z.number(),
  /** A spy of this skill level or more, his realm at war, may sabotage an enemy province. */
  theSpySkillFromWhichASpyAtWarSabotages: z.number(),
  /** An enemy capital adds this to the tax of a province as its worth to sabotage. */
  theWorthOfARivalCapitalToSabotage: z.number(),
  /** A thief of this skill level or more has work of his own; below it he trains. */
  theThiefSkillFromWhichAThiefHasWork: z.number(),
  /** A mage trains his first school up to this level before he trains the weaker of the two; he is ready for his work at this level. */
  theLevelOfAMagesFirstSchoolBeforeTheTwoRiseTogether: z.number(),
  /** A slayer of this level of Melee or Archery or more is ready for his role's work. */
  theLevelOfMeleeOrArcheryFromWhichASlayerIsReady: z.number(),
});

/** Where a mage walks to cast and what draws him there (botMageOrders, bots/specialists.ts). */
const TheWeightsOfAMagesWorkSchema = z.object({
  /** A mage looks for a wandering hero to charm this many steps away at most. */
  theProvincesAwayAMageLooksForAWandererToCharm: z.number(),
  /** A rival general within this many turns of his last placing may be hexed. */
  theTurnsAGeneralMayBeHexedAfterHisLastPlacing: z.number(),
  /** A mage goes to hex a general this many steps away at most. */
  theProvincesAwayAMageGoesToHexAGeneral: z.number(),
  /** Each unit a general leads adds this to his worth as the one to hex. */
  theWorthOfEachUnitAGeneralToHexLeads: z.number(),
  /** A king adds this to his worth as the one to hex. */
  theWorthOfAKingToHex: z.number(),
  /** Each step away takes this off a general's worth as the one to hex. */
  whatEachStepAwayTakesOffAGeneralToHex: z.number(),
  /** A necromancer goes to raise battlefield dead this many steps away at most. */
  theProvincesAwayANecromancerGoesToBattlefieldDead: z.number(),
  /** A white mage goes to bless a province this many steps away at most. */
  theProvincesAwayAWhiteMageGoesToBlessGround: z.number(),
  /** Each owned neighbour adds this share of its tax to the worth of blessing a province. */
  theShareOfAnOwnedNeighboursTaxThatAddsToAProvincesBlessingWorth: z.number(),
  /** A mage with nothing to cast joins a general who leads this many units or more. */
  theUnitsAGeneralMustLeadForAMageToJoinHim: z.number(),
  /** A mage goes to join a general this many steps away at most. */
  theProvincesAwayAMageGoesToJoinAGeneral: z.number(),
  /** A mage plans this many casts at most to hex a general. */
  theMostCastsAMageGivesToHexAGeneral: z.number(),
  /** A mage with a general at his side plans this many casts at most. */
  theMostCastsAMageGivesBesideAGeneral: z.number(),
  /** A mage plans this many casts at most to bless a province. */
  theMostCastsAMageGivesToBlessAProvince: z.number(),
});

/** Which lair an unarmed fighter goes to, and how far (botLairTarget, bots/specialists.ts: called only by the plan's tests today; the reach is read by nothing). */
const TheWeightsOfAnUnarmedFightersLairSchema = z.object({
  /** Each rank of a guardian's power adds this to the worth of its lair as a target for an unarmed fighter. */
  theWorthOfEachRankOfAGuardianToALairTarget: z.number(),
  /** Each step away takes this off the worth of a lair as a target for an unarmed fighter. */
  whatEachStepAwayTakesOffALairTarget: z.number(),
  /** An unarmed fighter looks for a lair this many steps away at most. */
  theProvincesAwayAnUnarmedFighterLooksForALair: z.number(),
});

/** Where a defender takes his post, how far he walks to it and what he does there (botDefenderPost, botDefenderOrders, botHomeThreat, bots/specialists.ts). */
const TheWeightsOfADefendersPostSchema = z.object({
  /** The realm's capital adds this to the worth of a province a post covers. */
  theWorthOfTheCapitalToADefendersPost: z.number(),
  /** A province on the frontier adds this to the worth of a province a post covers. */
  theWorthOfAFrontierProvinceToADefendersPost: z.number(),
  /** A province that raises troops adds this to its worth as a post for a defender who leads none. */
  theWorthOfARaisingPlaceToAnUnarmedDefender: z.number(),
  /** Each whole multiple by which a province's ground raises a defender's force above his force on the plain adds this to its worth as a post. */
  theWorthOfTheShareByWhichAProvincesGroundRaisesADefendersForce: z.number(),
  /** Each step away takes this off the worth of a post. */
  whatEachStepAwayTakesOffADefendersPost: z.number(),
  /** A defender keeps his post while its worth is this share of the best post's, or more. */
  theShareOfTheBestPostsWorthWhichKeepsADefenderAtHisPost: z.number(),
  /** A defender walks this many steps to his post in a season at most. */
  theMostStepsADefenderWalksToHisPostInASeason: z.number(),
  /** A defender at his post gathers the garrison of an owned neighbour that holds more than this many units. */
  theGarrisonUnitsAnOwnedNeighbourMustHoldAboveForADefenderToGatherThem: z.number(),
  /** A defender who leads this many land units or more, with no better skill to raise, practises Tactical. */
  theLandUnitsFromWhichADefenderDrillsTactical: z.number(),
  /** A defender of this Sage level or more, whose skill to raise is Sage, researches. */
  theSageLevelFromWhichADefenderResearches: z.number(),
  /** An enemy host within this many hexes of the capital is a threat to it. */
  theHexesFromTheCapitalWithinWhichAnEnemyHostIsAHomeThreat: z.number(),
  /** A province that raises troops adds this to its worth as a post for a defender who leads troops. */
  theWorthOfARaisingPlaceToAnArmedDefender: z.number(),
  /** A defender at his post plans this many casts at most. */
  theMostCastsADefenderGives: z.number(),
});

/** What a host weighs in a target's score and as it chains fights or strikes from afar (botScanTargets, botChainHops, botDistantStrike, bots/specialists.ts). */
const TheWeightsOfAHostsMarchSchema = z.object({
  /** A host facing a target where an enemy king stands asks this share of its usual margin. */
  theShareOfTheMarginAHostFacesWhenTheFoeHasAKing: z.number(),
  /** Each whole multiple by which a target's ground raises a host's force above its force on the plain adds this to the target's score. */
  theWorthOfTheShareByWhichATargetsGroundRaisesAHostsForce: z.number(),
  /** A target is a trap when the column's force on its ground is below this many times the strength of a host beside it. */
  theTimesAHostBesideATargetsStrengthTheColumnMustReachToAvoidATrap: z.number(),
  /** A trap takes this off the target's score. */
  whatATargetBesideAnUnbeatableHostTakesOffItsScore: z.number(),
  /** Each unit the defenders of a target lead adds this to its score. */
  theWorthOfEachUnitATargetsDefendersLead: z.number(),
  /** The rival bias is divided by this where an ally already stands near the target, and that share is added to its score. */
  theNumberTheRivalBiasIsDividedByWhenAnAllyIsNearATarget: z.number(),
  /** A sea province takes this off a target's score for any host that is not an admiral's. */
  whatSeaTakesOffATargetsScoreForAHostThatIsNotAnAdmirals: z.number(),
  /** A sea province beside the shore of an enemy at war adds this to its score for a loaded fleet. */
  theWorthOfASeaTargetBesideAnEnemyShoreToALoadedFleet: z.number(),
  /** The rival bias, this many times over, is added to a sea target's score beside the shore of an enemy at war. */
  theTimesTheRivalBiasASeaTargetBesideAnEnemyShoreAdds: z.number(),
  /** A host that has fought this turn reads its strength divided by this when it looks for its next target. */
  theFactorEachFightFoughtDividesAHostsStrengthBy: z.number(),
  /** A host keeps this share of its strength after each fight it chains. */
  theShareOfAHostsStrengthLeftAfterAFight: z.number(),
  /** A strike from afar looks for a staging province this many steps away at most. */
  theMostStepsAStrikeLooksAcrossForAStagingProvince: z.number(),
  /** Each step of marching to the staging province takes this off the strike's target score. */
  whatEachStepOfMarchingTakesOffAStrikesTarget: z.number(),
});

/** What draws a conjurer to a province to raise a host in and a hero to a province to consecrate (botProvUndefended, botInfiltrateTarget, botConsecrateTarget, bots/missions.ts). */
const TheWeightsOfAnInfiltrationAndAConsecrationSchema = z.object({
  /** Unowned ground whose tax is below this counts as holding nothing that could fight for it. */
  theTaxBelowWhichUnownedGroundCountsAsEmpty: z.number(),
  /** A province whose graves are not counted exactly counts this many graves toward its worth as a place to conjure. */
  theGravesCountedForAProvinceInPlaceOfAnExactCount: z.number(),
  /** Each point of a province's tax adds this to its worth as a place to conjure a host. */
  theWorthOfEachPointOfTaxToAnInfiltrationTarget: z.number(),
  /** Each neighbouring province held by a realm at war with this one adds this to a province's worth as a place to conjure a host. */
  theWorthOfEachNeighbourAtWarToAnInfiltrationTarget: z.number(),
  /** A province held by a realm at war with this one adds this to its worth as a place to conjure a host. */
  theWorthOfEnemyLandToAnInfiltrationTarget: z.number(),
  /** A province's graves add to its worth as a place to conjure a host up to this many. */
  theMostGravesThatAddToAnInfiltrationTarget: z.number(),
  /** Each grave of those counted adds this to a province's worth as a place to conjure a host. */
  theWorthOfEachGraveToAnInfiltrationTarget: z.number(),
  /** Each step of walking takes this off a province's worth as a place to conjure a host. */
  whatEachStepAwayTakesOffAnInfiltrationTarget: z.number(),
  /** Each point of a province's tax adds this to its worth as ground for a hero to consecrate. */
  theWorthOfEachPointOfTaxToAConsecrationTarget: z.number(),
  /** Each step of walking takes this off a province's worth as ground for a hero to consecrate. */
  whatEachStepAwayTakesOffAConsecrationTarget: z.number(),
});

/** What a Broker's hire weighs, when a host makes a Blood Offering and when a king lays an Embargo (botSignaturePre, botRitePre, bots/missions.ts). */
const TheWeightsOfTheSignatureOrdersSchema = z.object({
  /** Each point of the realm's liking for a wanderer adds this to his worth as a hire through a Broker. */
  theWorthOfEachPointOfHireBiasToABrokersHire: z.number(),
  /** A host that cannot hunt makes a Blood Offering when it holds this many units or more that are not summoned. */
  theUnitsAHostMustHoldToMakeABloodOffering: z.number(),
  /** A king lays no Embargo while a rival's host that may strike stands this many provinces or fewer from land of his. */
  theProvincesWithinWhichARivalHostPutsOffAnEmbargo: z.number(),
});

/** What makes a discovery worth picking and what moves kit between the court's heroes (botResearchPick, botItemPre, bots/missions.ts). */
const TheWeightsOfAResearchPickAndTheKitASlayerGetsSchema = z.object({
  /** A discovery of the Military category is worth this before its category's count, when the realm is at war. */
  theWorthOfAMilitaryDiscoveryAtWar: z.number(),
  /** A discovery of the Military category is worth this before its category's count, when the realm is at peace. */
  theWorthOfAMilitaryDiscoveryAtPeace: z.number(),
  /** A discovery of the Economy category is worth this before its category's count, when the realm is at war. */
  theWorthOfAnEconomicDiscoveryAtWar: z.number(),
  /** A discovery of the Economy category is worth this before its category's count, when the realm is at peace. */
  theWorthOfAnEconomicDiscoveryAtPeace: z.number(),
  /** A discovery of the Espionage category is worth this before its category's count, once the realm has met other crowns. */
  theWorthOfAnEspionageDiscoveryOnceOtherCrownsAreMet: z.number(),
  /** A discovery of the Espionage category is worth this before its category's count, before the realm has met other crowns. */
  theWorthOfAnEspionageDiscoveryBeforeOtherCrownsAreMet: z.number(),
  /** A discovery of the Scholarship category is worth this before its category's count. */
  theWorthOfAScholarshipDiscovery: z.number(),
  /** A discovery of the Heroic category is worth this before its category's count. */
  theWorthOfAHeroicDiscovery: z.number(),
  /** A discovery of the Special category is worth this before its category's count. */
  theWorthOfASpecialDiscovery: z.number(),
  /** A discovery's category worth is counted this many times in its worth. */
  theTimesACategorysWorthCountsInADiscoverysWorth: z.number(),
  /** A discovery worded of war adds this to its worth when the realm is at war. */
  theWorthOfAWarlikeWordingAtWar: z.number(),
  /** A discovery worded of war adds this to its worth when the realm is at peace. */
  theWorthOfAWarlikeWordingAtPeace: z.number(),
  /** A discovery worded of tax or wealth adds this to its worth when the realm is at war. */
  theWorthOfAWordingOfWealthAtWar: z.number(),
  /** A discovery worded of tax or wealth adds this to its worth when the realm is at peace. */
  theWorthOfAWordingOfWealthAtPeace: z.number(),
  /** A discovery worded of spying or scouting adds this to its worth once the realm has met other crowns. */
  theWorthOfAWordingOfEspionageOnceOtherCrownsAreMet: z.number(),
  /** A discovery worded of lore or research adds this to its worth. */
  theWorthOfAWordingOfLore: z.number(),
  /** A hero carrying the Philosopher's Stone uses it once the realm holds this many units or more, in the field and in its garrisons. */
  theUnitsTheRealmMustHoldForThePhilosophersStoneToBeUsed: z.number(),
  /** A comrade whose role counts a kit's stat among its main ones adds this to his worth as the one to send the kit to. */
  theWorthOfTheComradeWhoseRoleMostUsesAKitsStat: z.number(),
  /** A slayer adds this to his worth as the comrade to send duelling kit to. */
  theWorthOfASlayerAsTheComradeToGetDuellingKit: z.number(),
  /** A hero sends one comrade this many items at most in a turn. */
  theMostKitSentToOneComradeInATurn: z.number(),
});

/** What counts as an allied front, how long an earlier host counts, the margin a host asks of a foe's host and the slayer's ladder of skills (botAllyNear, botHostMargin, botSlayerTrainSkill, botRumourAffordable, botLairTiers, bots/missions.ts). */
const TheWeightsOfAnAlliedFrontAHostsMarginAndTheSlayersLadderSchema = z.object({
  /** An allied hero leading this many units or more, near a target, makes it part of an allied front. */
  theUnitsAnAlliedHostMustLeadToCountAsAnAlliedFront: z.number(),
  /** A host placed in a province no more than this many turns ago still counts against it. */
  theTurnsAnEarlierHostStillCountsAgainstATarget: z.number(),
  /** A host asks no more than this margin of strength of a foe's host. */
  theMostMarginAHostAsksOfAFoesHost: z.number(),
  /** A host asks this margin of strength of a foe's column at or below the margin's threshold. */
  theMarginAHostAsksOfAFoesColumnAtOrBelowTheMarginsThreshold: z.number(),
  /** Each unit of a foe's host beyond the margin's threshold adds this to the margin a host asks. */
  theMarginEachUnitBeyondTheMarginsThresholdAddsToWhatAHostAsks: z.number(),
  /** A foe's host of more units than this raises the margin a host asks; a column at or below it does not. */
  theUnitsOfAFoesHostBeyondWhichTheMarginRises: z.number(),
  /** The first rung of the slayer's ladder trains Melee to this level. */
  theLevelOfMeleeTheSlayersLadderFirstAsksOf: z.number(),
  /** The first rung of the slayer's ladder trains Archery to this level. */
  theLevelOfArcheryTheSlayersLadderFirstAsksOf: z.number(),
  /** The first rung of the slayer's ladder trains his battle school to this level. */
  theLevelOfASchoolTheSlayersLadderFirstAsksOf: z.number(),
  /** The next rung of the slayer's ladder trains Melee to this level. */
  theLevelOfMeleeTheSlayersLadderNextAsksOf: z.number(),
  /** The next rung of the slayer's ladder trains his battle school to this level. */
  theLevelOfASchoolTheSlayersLadderNextAsksOf: z.number(),
  /** The third rung of the slayer's ladder trains Melee to this level. */
  theLevelOfMeleeTheSlayersLadderThenAsksOf: z.number(),
  /** The third rung of the slayer's ladder trains his battle school to this level. */
  theLevelOfASchoolTheSlayersLadderThenAsksOf: z.number(),
  /** The fourth rung of the slayer's ladder trains his battle school to this level. */
  theLevelOfASchoolTheSlayersLadderFinallyAsksOf: z.number(),
  /** The slayer's ladder then trains Archery to this level. */
  theLevelOfArcheryTheSlayersLadderFinallyAsksOf: z.number(),
  /** The slayer's ladder ends with each other battle school trained to this level. */
  theLevelOfEachOtherBattleSchoolTheSlayersLadderEndsWith: z.number(),
  /** A rumour is bought from the muster budget when the budget holds its price and this much more. */
  theGoldAboveARumoursPriceTheMusterBudgetMustHold: z.number(),
  /** A rumour is bought from the treasury when it holds its price and this much more. */
  theGoldAboveARumoursPriceTheTreasuryMustHold: z.number(),
  /** A hero who has cleared this many lairs or more of the grade above his own keeps asking about that grade. */
  theLairsOfTheGradeAboveClearedThatKeepAHeroAskingAboutIt: z.number(),
});

/** When a hero is sent hunting, how long an assessment of a lair stays good and how far a slayer looks for lairs to grow into (botLairPlan, botSlayerHasLairsToGrowInto, bots/missions.ts). */
const TheWeightsOfALairPlanAndTheHuntingGateSchema = z.object({
  /** A hero whose Melee and Archery are both below this level is not sent hunting on those two skills alone; the slayer's lessons also count a Melee lesson below it as a lesson that opens the hunting gate. */
  theMeleeOrArcheryLevelBelowWhichAHeroIsNotSentHuntingAlone: z.number(),
  /** A hero whose Melee and Archery added together are below this is not sent hunting on those two skills alone. */
  theMeleeAndArcheryLevelsTogetherBelowWhichAHeroIsNotSentHuntingAlone: z.number(),
  /** A hero with Melee at this level or more is sent hunting when his Melee, Archery and best combat school added together reach the weight after this one. */
  theMeleeLevelFromWhichACombatSchoolCanOpenTheHuntingGate: z.number(),
  /** A hero with Melee at the level of the weight before this is sent hunting when his Melee, Archery and best combat school added together reach this. */
  theLevelsOfMeleeArcheryAndACombatSchoolTogetherThatOpenTheHuntingGate: z.number(),
  /** A lair assessment made this many turns ago or fewer is still treated as good for the hero who asked for it. */
  theTurnsAnAssessmentOfALairStaysGoodForTheHeroWhoAskedIt: z.number(),
  /** A below-the-bar assessment of the grade above his own, heard this many turns ago or fewer, holds a hero back from asking again until he has cleared more of his own grade. */
  theTurnsAFreshLowAssessmentOfTheGradeAboveHoldsBackAskingAgain: z.number(),
  /** A hero casts the spell he casts before a lair only when this many orders or more are still free in the season. */
  theOrdersAHeroMustHaveLeftToCastThePreHuntSpell: z.number(),
  /** A hero's first search of the season, ordered on a lair assessment he has just made, goes ahead only with at least this share of his hit points. */
  theShareOfAHerosHitPointsHeMustHoldForAFirstSearchOrderedOnAFreshAssessment: z.number(),
  /** A lair within this many steps of a slayer is one he trains to clear. */
  theStepsFromASlayerWithinWhichALairIsOneHeMayGrowInto: z.number(),
});

/** What makes a target worth a fleet's or an airborne column's strike (botSeaStrike, botAirStrike, bots/missions.ts). */
const TheWeightsOfASeaStrikeAndAnAirStrikeSchema = z.object({
  /** Each step of sailing takes this off an unowned sea's worth as a fleet's target. */
  whatEachStepOfSailingTakesOffAnUnownedSeaAsAFleetsTarget: z.number(),
  /** Unowned sea with no defenders adds this to its worth as a fleet's target. */
  theWorthOfOpenWaterAsAFleetsTarget: z.number(),
  /** Unowned poor waters (whale or shark) add this to their worth as a fleet's target. */
  theWorthOfPoorWatersAsAFleetsTarget: z.number(),
  /** An owned coast where a general with liftable foot soldiers stands is worth this as a fleet's target, before its berths and its distance. */
  theWorthOfAnOwnedCoastWithAGeneralWhoseFootSoldiersAFleetMayLift: z.number(),
  /** Each berth the fleet can fill with that general's foot soldiers adds this to the coast's worth as a fleet's target. */
  theWorthOfEachBerthFilledAtAFleetsRendezvous: z.number(),
  /** Each step of sailing takes this off the worth of a coast where a fleet meets a general. */
  whatEachStepOfSailingTakesOffAFleetsRendezvous: z.number(),
  /** A strike facing a foe whose host has a king asks this share of its usual margin of strength (a fleet's and an airborne column's alike). */
  theShareOfAMarginAHostAsksWhenItsFoeHoldsAKing: z.number(),
  /** A fleet landing on a coast asks this times its usual margin of strength. */
  theMarginAnAmphibiousAssaultAsksBeyondALandAssault: z.number(),
  /** A coast's tax counts this many times, with the tax weight, in its worth as a fleet's landing. */
  theTimesATaxPointCountsWhenAFleetChoosesALandingCoast: z.number(),
  /** The rival bias counts this many times in the worth of an enemy-held target (a fleet's landing and an airborne column's alike). */
  theTimesARivalBiasCountsInAStrikesTarget: z.number(),
  /** Each unit of a foe's host at the target adds this to its worth (a fleet's landing and an airborne column's alike). */
  theWorthOfEachUnitOfAFoesHostInAStrikesTarget: z.number(),
  /** Each step of sailing takes this off a coast's worth as a fleet's landing. */
  whatEachStepOfSailingTakesOffAFleetsLandingCoast: z.number(),
  /** A sea province's tax counts this many times, with the tax weight, in its worth as an airborne column's target. */
  theTimesATaxPointCountsWhenAnAirborneColumnChoosesASeaTarget: z.number(),
  /** A land province's tax counts this many times, with the tax weight, in its worth as an airborne column's target. */
  theTimesATaxPointCountsWhenAnAirborneColumnChoosesALandTarget: z.number(),
  /** An enemy province that touches none of the realm's land adds this to its worth as an airborne column's target. */
  theWorthOfAnEnemyProvinceBehindTheFrontToAnAirborneColumn: z.number(),
  /** Each step of flying takes this off a province's worth as an airborne column's target. */
  whatEachStepOfFlyingTakesOffAnAirborneColumnsTarget: z.number(),
});

/** When a hero challenges on a mastery and what sets a hero's duel stance (botMasteryPre, botDuelStance, bots/missions.ts). */
const TheWeightsOfAMasteryChallengeAndADuelStanceSchema = z.object({
  /** A hero challenges a foe on a mastery when the forecast gives him at least this chance to win. */
  theChanceToWinFromWhichAMasteryChallengeIsMade: z.number(),
  /** A hero challenges a foe on a mastery only when the forecast gives him no more than this chance of falling. */
  theMostChanceOfFallingFromWhichAMasteryChallengeIsMade: z.number(),
  /** The forecast of a mastery challenge plays this many duels. */
  theDuelsPlayedToForecastAMasteryChallenge: z.number(),
  /** A hero whose best duelling skill is below this refuses every duel. */
  theDuellingSkillBelowWhichAHeroRefusesEveryDuel: z.number(),
  /** A hero holding less than this share of his hit points refuses every duel. */
  theShareOfHitPointsBelowWhichAHeroRefusesEveryDuel: z.number(),
  /** A hero whose best duelling skill is at this level or more counts as a real duellist, fit to ride out if his health allows. */
  theDuellingSkillOfARealDuellist: z.number(),
  /** A real duellist holding at least this share of his hit points is fit to ride out. */
  theShareOfHitPointsAFitDuellistMustHold: z.number(),
  /** When no enemy general is near, a king accepts a duel only with a duelling skill at this level or more. */
  theDuellingSkillFromWhichAKingAcceptsWhenNoEnemyGeneralIsNear: z.number(),
  /** An enemy general placed in a province this many turns ago or fewer counts as being there. */
  theTurnsAnEnemyGeneralsPlacingStillCountsAsNear: z.number(),
  /** The forecast of a duel stance plays this many duels. */
  theDuelsPlayedToForecastAStance: z.number(),
  /** With no forecast, a hero rated at this multiple of his foe's rating or more counts as the stronger. */
  theRatingAHeroMustHaveOverAFoeToCountAsStrongerWithNoForecast: z.number(),
  /** With no forecast, the chance to win counted for a hero rated stronger than his foe; a chance at or above it also marks the foe as the weaker. */
  theChanceToWinCountedWithNoForecastForOneRatedStronger: z.number(),
  /** With no forecast, the chance to win counted for any other hero. */
  theChanceToWinCountedWithNoForecastForAnyOther: z.number(),
  /** A king whose Melee counts at this level or more has no Flee in his fight plan. */
  theMeleeFromWhichAKingsPlanHoldsNoFlee: z.number(),
});

/** What draws a hero to take up a leaderless host (botOrphanHostOrders, bots/missions.ts). */
const TheWeightsOfALeaderlessHostAHeroTakesUpSchema = z.object({
  /** A province holding this many garrison units or more beyond its garrison target counts as a leaderless host. */
  theUnitsBeyondItsGarrisonTargetAProvinceMustHoldToCountAsALeaderlessHost: z.number(),
  /** A hero walks no more than this many steps to take up a leaderless host. */
  theMostStepsAHeroWalksToTakeUpALeaderlessHost: z.number(),
  /** Each unit beyond its garrison target adds this to a leaderless host's worth as a hero's errand. */
  theWorthOfEachUnitOfALeaderlessHost: z.number(),
  /** Each step of walking takes this off a leaderless host's worth as a hero's errand. */
  whatEachStepTakesOffALeaderlessHostsWorth: z.number(),
});

/** Which skill a slayer is taught first, who is taught and what makes a lesson worth the walk (botSlayerSkillPri, botRunSlayerSchool, bots/missions.ts). */
const TheWeightsOfASlayersLessonsSchema = z.object({
  /** Melee has this rank among the skills a slayer is taught (the lowest rank is taught first). */
  theRankOfMeleeAmongTheSkillsASlayerIsTaught: z.number(),
  /** The slayer's own battle school has this rank among the skills he is taught. */
  theRankOfTheSlayersOwnSchoolAmongTheSkillsASlayerIsTaught: z.number(),
  /** Archery has this rank among the skills a slayer is taught. */
  theRankOfArcheryAmongTheSkillsASlayerIsTaught: z.number(),
  /** Each other battle school (Elemental, Necromancy, Psychic) has this rank among the skills a slayer is taught. */
  theRankOfEachOtherBattleSchoolAmongTheSkillsASlayerIsTaught: z.number(),
  /** Every other skill has this rank among the skills a slayer is taught. */
  theRankOfEveryOtherSkillAmongTheSkillsASlayerIsTaught: z.number(),
  /** A slayer who leads no units is sent to a teacher only with at least this share of his hit points. */
  theShareOfHitPointsASlayerWhoLeadsNoUnitsMustHoldToBeTaught: z.number(),
  /** A slayer walks no more than this many steps to a lesson. */
  theMostStepsASlayerWalksToALesson: z.number(),
  /** Each phase of lessons in a plan adds this to its worth. */
  theWorthOfEachPhaseOfLessonsInATeachersPlan: z.number(),
  /** Each lesson in a plan that opens the hunting gate adds this to its worth. */
  theWorthOfEachLessonThatOpensTheHuntingGate: z.number(),
  /** A plan taught by the king adds this to its worth. */
  theWorthOfTheKingAsTheTeacherOfAPlan: z.number(),
  /** A slayer with no lesson this season walks no more than this many steps to where the king will stand. */
  theMostStepsASlayerWalksToWhereTheKingWillStand: z.number(),
});

/** How good a field commander a hero is judged to be (botGeneralship, bots/strategy.ts). */
const TheWeightsOfStrategyGeneralshipSchema = z.object({
  /** Each level of Tactical adds this to a hero's worth as a general. */
  whatEachLevelOfTacticalIsWorthInAGeneral: z.number(),
  /** Each level of March adds this to a hero's worth as a general. */
  whatEachLevelOfMarchIsWorthInAGeneral: z.number(),
  /** A general's worth counts one point for each unit he leads, up to this many. */
  theMostUnitsThatCountTowardAGeneralsWorth: z.number(),
  /** A hero leading a host of the size strategyRoles' units-a-hero-leads weight gives (the one number of units from which a column counts as a host) gains this much worth as a general. */
  theFlatBonusAHostOfThatSizeGivesItsGeneral: z.number(),
  /** The share of his units who are of a general's own race counts this many times in his worth. */
  theTimesTheShareOfUnitsOfAGeneralsOwnRaceCountsInHisWorth: z.number(),
  /** The share of his units who are of a race that rivals a general's own counts this many times against his worth. */
  theTimesTheShareOfUnitsOfARivalRaceCountsAgainstAGeneralsWorth: z.number(),
});

/** When a computer realm gives its alignment's own orders (B-50m to B-50r). */
const TheWeightsOfEachAlignmentsOwnOrdersSchema = z.object({
  /** An Undead realm blights land of this tax or less, never richer land. */
  theMostTaxOfLandAnUndeadRealmBlights: z.number(),
  /** The most provinces a necromancer of an Undead realm with nothing to do walks to raise the dead. */
  theProvincesAwayANecromancerGoesToTheDead: z.number(),
  /** The most provinces a Divine realm's host with no fight ahead marches to raise its companies on holy ground. */
  theProvincesAwayAHostGoesToRecruitOnHolyGround: z.number(),
  /** The most provinces a Good realm's hero with nothing to do walks to garrison empty land. */
  theProvincesAwayALoneHeroGoesToGarrisonEmptyLand: z.number(),
  /** The gold in the chest from which a Good realm garrisons the wild's land. */
  theGoldFromWhichAGoodRealmGarrisonsTheWildsLand: z.number(),
  /** A Druidic realm grows the wild from this turn on. */
  theTurnFromWhichADruidicRealmGrowsTheWild: z.number(),
  /** A Druidic realm grows the wild only where a host of this many companies or more stands. */
  theCompaniesOfAHostWorthGrowingTheWildFor: z.number(),
  /** A Druidic realm grows the wild only with land of a realm at war with it within this many provinces. */
  theProvincesWithinWhichAnEnemysLandMakesTheWildWorthGrowing: z.number(),
  /** The most provinces a Pagan realm's hero alone walks to wake a ritual site the realm holds. */
  theProvincesAwayALoneHeroGoesToWakeASite: z.number(),
  /** The most provinces an Evil realm's hero alone walks to lay Terror on another realm's land. */
  theProvincesAwayALoneHeroGoesToLayTerror: z.number(),
});

/** Who leads a realm's hosts and who is posted as admiral, flying general or defender (botRoles, bots/strategy.ts). */
const TheWeightsOfStrategyRolesSchema = z.object({
  /** A column of this many units or more counts as a host (one number for both uses): the realm wants at least one general for each hero who holds one, and a hero holding one gains the flat bonus of strategyGeneralship's flat-bonus weight as a general. */
  theUnitsAHeroLeadsFromWhichHisHostKeepsItsOwnCommander: z.number(),
  /** Once the king leads this many units or more, the best free commander raises a second host. */
  theUnitsAKingLeadsFromWhichASecondHostIsRaised: z.number(),
  /** A realm with this many heroes or more, whose best general is its king, wants a second general. */
  theHeroesBesideTheKingFromWhichAHeroGeneralIsWantedBesideAKingWhoLeads: z.number(),
  /** The least number of generals a realm wants once it wants a hero general beside its king. */
  theGeneralsWantedWhenAHeroGeneralIsWantedBesideAKingWhoLeads: z.number(),
  /** A realm with no general to rank first counts its hosts' reach as this many hops when it works out how many generals it wants. */
  theReachCountedForARealmWithNoGeneralToRankFirst: z.number(),
  /** A realm with sea worth taking wants an admiral once its court holds this many heroes who are not the king. */
  theHeroesAtCourtFromWhichAnAdmiralIsWanted: z.number(),
  /** A realm with sea worth taking and no land frontier left wants an admiral once its court holds this many heroes who are not the king. */
  theHeroesAtCourtFromWhichARealmWithNoLandFrontierLeftWantsAnAdmiral: z.number(),
  /** Each level of Naval adds this to a hero's worth when the realm picks its admiral. */
  whatEachLevelOfNavalIsWorthWhenAnAdmiralIsPicked: z.number(),
  /** A realm wants a flying general once its court holds this many heroes who are not the king. */
  theHeroesAtCourtFromWhichAFlyingGeneralIsWanted: z.number(),
  /** A realm that has met no other crown still wants a flying general from this turn. */
  theTurnFromWhichAFlyingGeneralIsWantedBeforeAnyCrownIsMet: z.number(),
  /** Each level of Druid adds this to a hero's worth when the realm picks its flying general. */
  whatEachLevelOfDruidIsWorthWhenAFlyingGeneralIsPicked: z.number(),
  /** A realm that has met no other crown still wants defenders from this turn. */
  theTurnFromWhichDefendersAreWantedBeforeAnyCrownIsMet: z.number(),
  /** A realm wants one defender for each this many land provinces it holds. */
  theLandProvincesForEachDefenderARealmWants: z.number(),
  /** A realm wants no more than this many defenders. */
  theMostDefendersARealmWants: z.number(),
  /** A realm's first this many heroes who do not lead a host are not posted as defenders. */
  theFreeHeroesKeptBackFromDefendersForTheSlayerTheScholarAndTheScout: z.number(),
  /** Each unit a hero leads adds this to his worth as a defender. */
  whatEachUnitAHeroLeadsAddsToHisWorthAsADefender: z.number(),
  /** Each level of Tactical adds this to a hero's worth as a defender. */
  whatEachLevelOfTacticalAddsToAHeroesWorthAsADefender: z.number(),
  /** Each point of a hero's magic takes this off his worth as a defender. */
  whatEachPointOfMagicTakesOffAHeroesWorthAsADefender: z.number(),
  /** Each level of Sage, Spy, Thief and Explorer taken together takes this off a hero's worth as a defender. */
  whatEachLevelOfSageSpyThiefAndExplorerTakesOffAHeroesWorthAsADefender: z.number(),
});

/** How many units a province's garrison and a field levy hold, how many hulls a realm builds and how many heroes a court wants (botGarrisonTarget, botGarrisonOrder, botFieldRecruitTokens, botHeroCap, botIsFighter, botHireBias, bots/strategy.ts). */
const TheWeightsOfStrategyRecruitingSchema = z.object({
  /** The home province is garrisoned with this many units while an enemy host is near. */
  theUnitsTheHomeProvinceGarrisonsWhileAnEnemyHostIsNear: z.number(),
  /** The home province is garrisoned with this many units in peace, when a war could come before next turn. */
  theUnitsTheHomeProvinceGarrisonsInPeace: z.number(),
  /** A province the realm has consecrated, other than the home province, is garrisoned with this many units. */
  theUnitsHolyGroundGarrisons: z.number(),
  /** Each other land province the realm holds is garrisoned with this many units. */
  theUnitsEachOtherLandProvinceGarrisons: z.number(),
  /** No more than this many garrison units are recruited in a province in one season. */
  theMostGarrisonUnitsRecruitedInAProvinceInOneSeason: z.number(),
  /** A realm with this much room under its wage ceiling or more buys the most units of one kind in a province. */
  theWageCeilingRoomFromWhichAProvinceBuysTheMostOfAKind: z.number(),
  /** The most units of one kind a field levy buys in a province in one season. */
  theMostUnitsOfAKindAProvinceBuysInOneSeason: z.number(),
  /** A province with at least this tax buys the middle number of units of one kind. */
  theTaxFromWhichAProvinceBuysTheMiddleNumberOfAKind: z.number(),
  /** A realm with at least this much in its budget buys the middle number of units of one kind. */
  theBudgetFromWhichARealmBuysTheMiddleNumberOfAKind: z.number(),
  /** The middle number of units of one kind a field levy buys in a province in one season. */
  theMiddleNumberOfUnitsOfAKindAProvinceBuysInOneSeason: z.number(),
  /** The number of units of one kind a field levy buys in a province when neither the room, the tax nor the budget asks for more. */
  theLeastUnitsOfAKindAProvinceBuysInOneSeason: z.number(),
  /** No realm with an admiral wants more than this many hulls. */
  theMostHullsAnAdmiralsRealmWantsAtMost: z.number(),
  /** A realm with an admiral wants this many hulls before its land provinces add to the number. */
  theHullsAnAdmiralsRealmWantsBeforeItsLandGrowsIt: z.number(),
  /** An admiral's realm wants one more hull for each this many land provinces it holds. */
  theLandProvincesForEachHullAnAdmiralsRealmAddsToItsWant: z.number(),
  /** A realm without an admiral wants no more than this many hulls. */
  theHullsARealmWithoutAnAdmiralWants: z.number(),
  /** A court wants this many heroes, its king not counted, before the companies they lead add to the number. */
  theHeroesACourtWantsBeforeItsCompaniesAddToThem: z.number(),
  /** A court wants one hero more for every this many companies its heroes lead. */
  theCompaniesForEachHeroMoreACourtWants: z.number(),
  /** A realm buys nothing that would leave less gold than this in its chest once this winter's wages are paid. */
  theGoldARealmKeepsOnceItsWagesArePaid: z.number(),
  /** A hero with Melee or Archery at this level or more counts as a fighter. */
  theMeleeOrArcheryLevelFromWhichAHeroCountsAsAFighter: z.number(),
  /** A realm with no fighting slayer counts a wandering fighter as worth this many hops more than any other wanderer. */
  theWorthOfAFightingWandererToARealmWithNoFightingSlayer: z.number(),
  /** An admiral raises hulls for each liftable land unit he leads plus this many spare. */
  theSpareHullsAnAdmiralRaisesBeyondOneForEachLiftableUnitHeLeads: z.number(),
  /** An admiral who raises hulls raises at least this many in one season. */
  theLeastHullsAnAdmiralRaisesInOneSeason: z.number(),
  /** A host other than the admiral's that buys a hull buys this many in one season. */
  theHullsAHostOtherThanTheAdmiralsBuysInOneSeason: z.number(),
  /** A flying general raises flyers up to the number of his foot soldiers plus this many. */
  theFlyersMoreThanHisFootSoldiersAFlyingGeneralRaises: z.number(),
  /** A flying general raises at least this many flyers in one season. */
  theLeastFlyersAFlyingGeneralRaisesInOneSeason: z.number(),
});

/** What an enemy character, a body among the fallen and a unit are worth, and how a muster ranks its units (botEnemyChars, botRaiseTargets, botRecruitableTypes, bots/strategy.ts). */
const TheWeightsOfStrategyHostsAndMustersSchema = z.object({
  /** An enemy king standing in a province adds this to its worth when the province is weighed as a target. */
  theWorthOfAnEnemyKingInAProvince: z.number(),
  /** Each enemy character standing in a province who is not a king adds this to its worth when the province is weighed as a target. */
  theWorthOfAnEnemyHeroWhoIsNotAKingInAProvince: z.number(),
  /** The body of a realm's own fallen monarch counts this much more than any other when the bodies to raise are ranked, before the levels of his skills. */
  theWorthOfAMonarchsBodyAmongTheFallenToRaise: z.number(),
  /** A kind of unit with no strength in the table is ranked as if it had this much base strength when a muster picks its units. */
  theStrengthAUnitOfNoWrittenStrengthIsRankedBy: z.number(),
  /** A general passes over a muster of a grudge race only when a province of his own realm that can raise other units lies within this many hops of it. */
  theHopsWithinWhichAProvinceOfKinLetsAGeneralPassOverAGrudgeRaceMuster: z.number(),
  /** A kind of unit with no speed in the table is taken to move this fast when a muster is sorted into mobile and slow units. */
  theSpeedAUnitOfNoWrittenSpeedIsTakenToHave: z.number(),
  /** A unit with at least this speed counts as mobile; a muster keeps the mobile units whenever any exist. */
  theLeastSpeedFromWhichAUnitCountsAsMobile: z.number(),
});

/** Which skill a hero practises in a spare phase and the levels at which he changes it (botDrillOrder, botRoleTrainSkill, bots/strategy.ts; runBotActions, bots/spellcraft.ts). */
const TheWeightsOfStrategyPracticeSchema = z.object({
  /** A general whose best duelling skill is below this level practises it, once his Tactical is high enough. */
  theBestDuelSkillLevelBelowWhichAGeneralPractisesForADuel: z.number(),
  /** A general practises for a duel only once his Tactical is at this level or more. */
  theLevelOfTacticalFromWhichAGeneralWhoCannotWinADuelPractisesForOne: z.number(),
  /** A commander leading this many land or air units or more drills Tactical in a spare phase. */
  theLandUnitsFromWhichACommanderDrillsTactical: z.number(),
  /** A commander leading this many ships or more drills Naval in a spare phase. */
  theSeaUnitsFromWhichACommanderDrillsNaval: z.number(),
  /** An admiral practises Naval in his spare phases while it is below this level. */
  theLevelOfNavalBelowWhichAnAdmiralPractisesNaval: z.number(),
  /** A scholar, scout, spy or thief practises his craft in his spare phases once it stands at this level or more. */
  theLevelOfACraftFromWhichItsHolderPractisesItOnTowardsMastery: z.number(),
});

/** How far the bots look for a threat, a path and a frontier province, and how long they keep their notes on an enemy and a lair (botNearbyThreat, botPathLen, botFrontierTarget, botUpdateIntel, botRumourFor, bots/strategy.ts). */
const TheWeightsOfStrategyReachSchema = z.object({
  /** A hero keeps a watch when an armed host of a realm that is not an ally stands within this many hexes of him. */
  theHexesWithinWhichAnArmedHostSetsAWatch: z.number(),
  /** The most hops a search for the shortest path between two provinces goes across. */
  theMostHopsAPathIsSearchedAcross: z.number(),
  /** Each open neighbour of a province adds this to its count in the search for the nearest frontier province, before its tax adds to it. */
  theWorthOfAnOpenNeighbourOfAFrontierSearchBeforeItsTaxAdds: z.number(),
  /** The tax of an open neighbour adds no more than this to its worth in the search for the nearest frontier province. */
  theMostThatAnOpenNeighboursTaxAddsToItsWorthInAFrontierSearch: z.number(),
  /** Each this much tax of an open neighbour adds one point to its worth in the search for the nearest frontier province. */
  theTaxThatAddsOnePointToAnOpenNeighboursWorthInAFrontierSearch: z.number(),
  /** The search for the nearest province with open country beside it goes no further than this many hops. */
  theMostHopsTheSearchForAFrontierProvinceGoes: z.number(),
  /** A note on an enemy character is dropped when it is older than this many turns. */
  theTurnsANoteOnAnEnemyCharacterIsKept: z.number(),
  /** The odds a hero was told of a lair no longer count once they are older than this many turns. */
  theTurnsALairsRumourOddsHoldForTheHeroWhoAskedIt: z.number(),
});

/** What each of a hero's skills adds to his rating against a guardian, as the bots once judged it: read by nothing since B-17bt (KD-632); the rating the hunting rumours save is the rule's own (a maintainer's answer of 3 December). */
const TheWeightsOfStrategyLairRatingSchema = z.object({
  /** Each level of Melee adds this to a hero's rating against a guardian, as the bots judge it. */
  whatEachLevelOfMeleeAddsToAHeroesLairRating: z.number(),
  /** Each level of Tactical adds this to a hero's rating against a guardian, as the bots judge it. */
  whatEachLevelOfTacticalAddsToAHeroesLairRating: z.number(),
  /** Each level of Archery adds this to a hero's rating against a guardian, as the bots judge it. */
  whatEachLevelOfArcheryAddsToAHeroesLairRating: z.number(),
  /** Each level of Elemental, Necromancy and Psychic taken together adds this to a hero's rating against a guardian,
   *  as the bots judge it. */
  whatEachLevelOfElementalNecromancyAndPsychicAddsToAHeroesLairRating: z.number(),
});

/** Which mage walks to raise a fallen hero, and how far (botResurrectErrands, bots/movement.ts). */
const TheWeightsOfMovementRaisingTheFallenSchema = z.object({
  /** A hero is sent to raise a fallen hero only while his hit points are at least this share of his most. */
  theShareOfHisMostHitPointsAMageMustHaveToWalkToRaiseTheFallen: z.number(),
  /** The most hops a mage walks, and is searched for across, to stand where a fallen hero lies. */
  theMostHopsAMageWalksToRaiseTheFallen: z.number(),
});

/** Which spare hero escorts a general and how he follows (the companion pass of runBotMovement, bots/movement.ts). */
const TheWeightsOfMovementCompanionsSchema = z.object({
  /** A general leading at least this many units counts as guarding the province he stands in. */
  theUnitsFromWhichAGeneralsHostGuardsTheProvinceItStandsIn: z.number(),
  /** The most hops away a spare hero may stand and still be chosen as a general's companion. */
  theMostHopsASpareHeroIsSearchedForAsAGeneralsCompanion: z.number(),
  /** Each level of magic a spare hero has adds this to his score as a general's companion, before the hops to him are taken off. */
  theWorthOfEachLevelOfMagicInChoosingAGeneralsCompanion: z.number(),
  /** The most spells a companion plans for his general in one season. */
  theMostCastsACompanionPlansForHisGeneralInOneSeason: z.number(),
  /** A companion follows a general's first assault into a province only when the general's force is at least this many times its defence. */
  theMultipleOfAProvincesDefenceAGeneralsAssaultMustHaveForHisCompanionToFollowIt: z.number(),
  /** The most hops a companion is searched across to reach the general he escorts. */
  theMostHopsACompanionWalksToJoinHisGeneral: z.number(),
});

/** When a host splits, who takes its weaker half, when a garrison is left and where a hero walks to muster (the split, the muster and the muster walks of runBotMovement, bots/movement.ts). */
const TheWeightsOfMovementSplitsAndMustersSchema = z.object({
  /** A general leading at least this many units splits his host when the realm has posted defenders. */
  theUnitsFromWhichAGeneralSplitsHisHostWhenTheRealmPostsDefenders: z.number(),
  /** A general leading at least this many units splits his host when the realm has posted no defenders. */
  theUnitsFromWhichAGeneralSplitsHisHostWhenTheRealmPostsNoDefenders: z.number(),
  /** A hero posted as a defender adds this to his score as the one to take a split host's weaker half; the lowest score takes it. */
  theRankOfADefenderAmongTheHeroesWhoMayTakeASplitHostsWeakerHalf: z.number(),
  /** A host that splits divides its units into this many equal parts by number and gives away the weakest part. */
  theNumberOfPartsAHostIsDividedIntoWhenItSplits: z.number(),
  /** A host splits only when the part to give away holds at least this many units. */
  theLeastUnitsAHostGivesAwayWhenItSplits: z.number(),
  /** A host that lost at least this share of its companies in the turn just played goes home to raise more. */
  theShareOfItsCompaniesAHostLosesInATurnToGoHome: z.number(),
  /** A garrison order is added only while at least this many phases of the season are left once it is. */
  theLeastPhasesLeftAfterAGarrisonOrderForOneToBeAdded: z.number(),
  /** A garrison order is added only when the column's reach, in hops, is at least this. */
  theLeastReachFromWhichAGarrisonOrderIsAdded: z.number(),
  /** The most hops an unarmed hero searches across for an owned province to muster in. */
  theMostHopsAnUnarmedHeroSearchesForAProvinceToMusterIn: z.number(),
  /** The most hops a general with nothing to attack searches across for an owned province to raise troops in. */
  theMostHopsAGeneralSearchesForAProvinceToRaiseAHostIn: z.number(),
  /** Each hop to a province to muster in takes this off its tax in the score of the search, for an unarmed hero and for a general. */
  theWorthLostForEachHopToAProvinceToMusterIn: z.number(),
  /** A province that recruits a fleet adds this to its score as a general's place to raise a host, while the realm has an admiral. */
  theWorthAPortAddsToAProvinceToRaiseAHostInWhenTheRealmHasAnAdmiral: z.number(),
});

/** What a hero plans before a march: a king's rest, an item, a mastery order, a rite and a buff (the passes before the march of runBotMovement, bots/movement.ts). */
const TheWeightsOfMovementPreparationsSchema = z.object({
  /** A king whose hit points are below this share of his most, with no host near his capital and no attack on the realm, rests the whole season. */
  theShareOfHisMostHitPointsBelowWhichAKingWithNoThreatRestsTheSeasonOut: z.number(),
  /** An item order is added only while the hero has planned fewer orders than this. */
  theOrdersAHeroHasPlannedBelowWhichAnItemOrderIsAdded: z.number(),
  /** A mastery order is added before a fight, or a sea march, only while the hero has planned at most this many orders. */
  theMostOrdersAHeroHasPlannedForAMasteryOrderToBeAddedBeforeAFight: z.number(),
  /** A hero leading at least this many units, with a fight ahead, plans a rite, a mastery order and a buff first. */
  theLeastUnitsAHostNeedsForItsHeroToPrepareForAFight: z.number(),
  /** A hero begins his preparations for a fight only while he has planned at most this many orders. */
  theMostOrdersAHeroHasPlannedForHisPreparationsForAFightToBegin: z.number(),
  /** A buff cast is added before a fight only while the hero has planned at most this many orders. */
  theMostOrdersAHeroHasPlannedForABuffCastToBeAddedBeforeAFight: z.number(),
  /** The most buff casts a hero plans before a fight, for a general on the ground and for a flying general. */
  theMostBuffCastsAHeroPlansBeforeAFight: z.number(),
  /** A flying general leading at least this many units plans a buff cast before an air strike. */
  theLeastUnitsAFlyingGeneralLeadsToPlanABuffCastBeforeAStrike: z.number(),
  /** A buff cast is added before an air strike only while the flying general has planned at most this many orders. */
  theMostOrdersAFlyingGeneralHasPlannedForABuffCastToBeAddedBeforeAStrike: z.number(),
});

/** How far a column marches, sails and flies in a season, and the strength it is rated at after a fight (runBotMovement, bots/movement.ts). */
const TheWeightsOfMovementReachAndStrengthSchema = z.object({
  /** The most hops any hero, armed or not, is planned to march in one season. */
  theMostHopsAnyHeroIsPlannedToMarchInASeason: z.number(),
  /** The most hops a sea-going column is planned to sail in one season. */
  theMostHopsASeaGoingColumnSailsInASeason: z.number(),
  /** A flying general plans an air strike across at least this many hops. */
  theLeastHopsAnAirStrikeIsPlannedAcross: z.number(),
  /** A caster who leads skeletons he raised himself steps to a province no further than this many hops away, to take it undefended. */
  theMostHopsACasterLeadingSkeletonsStepsToAnUndefendedProvince: z.number(),
  /** A host's strength is counted as this share of itself for the hops planned after a fight. */
  theShareOfAHostsStrengthItKeepsAfterAPlannedFight: z.number(),
});

/** When a realm whose heroes may buy land by Trade Pact buys it before anything else, and how far they walk for it
 *  (bots/the-land-…ts, B-50d). */
const TheWeightsOfMovementLandBoughtSchema = z.object({
  /** From this turn on, its heroes who lead no companies buy land before a company is raised or a sea is claimed. */
  theTurnFromWhichLandIsBoughtFirst: z.number(),
  /** A hero walks this many provinces at most to land he buys. */
  theMostProvincesAHeroWalksToBuyLand: z.number(),
  /** A rival's host this near a province bars buying it, unless a host of the realm's own can reach it this turn. */
  theProvincesWithinWhichARivalHostThreatensLandToBuy: z.number(),
  /** A rival king's host this near its land sets one host of the realm on Defend there. */
  theProvincesWithinWhichARivalKingSetsAHostOnGuard: z.number(),
});

/** How far an unarmed hero looks for a wanderer, a quarry, a raid or a capital, and the health and skill each of his roles needs (the unarmed pass of runBotMovement, bots/movement.ts). */
const TheWeightsOfMovementWanderersAndWarRolesSchema = z.object({
  /** The most hops an unarmed hero searches across, and walks, to reach a wandering hero to hire. */
  theMostHopsAnUnarmedHeroSearchesForAWanderer: z.number(),
  /** A court with fewer heroes than this sends every hero who is not a king or a general out to find wanderers. */
  theHeroesBelowWhichACourtSendsItsHeroesOutToFindWanderers: z.number(),
  /** An unarmed hero takes a hunter's, a raider's or a spy's role in a war only while his hit points are at least this share of his most. */
  theShareOfHisMostHitPointsFromWhichAnUnarmedHeroTakesAWarRole: z.number(),
  /** A hero sets out to hunt an enemy hero only while his hit points are at least this share of his most. */
  theShareOfHisMostHitPointsFromWhichAHunterSetsOut: z.number(),
  /** The most hops a hunter searches across, and walks, to reach an enemy hero to hunt. */
  theMostHopsAHunterSearchesForAQuarry: z.number(),
  /** The most hops a raider searches across, and walks, to reach enemy land to raid. */
  theMostHopsARaiderSearchesForALandToRaid: z.number(),
  /** A hero goes to spy on an enemy capital only at this level of Spy or more. */
  theLeastSpyLevelFromWhichAHeroGoesToSpyOnACapital: z.number(),
  /** The most hops a spy searches across, and walks, to reach an enemy capital. */
  theMostHopsASpySearchesForACapitalToSpyOn: z.number(),
  /** The most spy orders a hero gives once he has reached an enemy capital. */
  theMostSpyOrdersASpyGivesOnArrival: z.number(),
  /** A hero of high Melee challenges a rival where he stands only while his hit points are at least this share of his most. */
  theShareOfHisMostHitPointsFromWhichAHeroChallengesARival: z.number(),
  /** A fighter runs down an unarmed rival where he stands only while his hit points are at least this share of his most. */
  theShareOfHisMostHitPointsFromWhichAFighterRunsDownAnUnarmedRival: z.number(),
  /** A fighter runs down an unarmed rival only with Melee or Archery at this level or more. */
  theLeastMeleeOrArcheryLevelFromWhichAFighterRunsDownAnUnarmedRival: z.number(),
  /** The rounds of the duel forecast that decides whether a fighter runs down an unarmed rival. */
  theRoundsOfTheDuelForecastThatDecidesWhetherAFighterRunsDownARival: z.number(),
  /** A fighter runs down an unarmed rival only when the forecast gives him at least this share of kills. */
  theLeastOddsOfWinningTheDuelFromWhichAFighterRunsDownAnUnarmedRival: z.number(),
  /** A fighter runs down an unarmed rival only when the forecast gives him at most this share of being felled. */
  theMostOddsOfBeingFelledAtWhichAFighterRunsDownAnUnarmedRival: z.number(),
  /** An unarmed fighter walks to a lair to raid it only while his hit points are at least this share of his most. */
  theShareOfHisMostHitPointsFromWhichAnUnarmedFighterRaidsALair: z.number(),
  /** An unarmed hero with a specialist's role takes that role's orders only while his hit points are at least this share of his most. */
  theShareOfHisMostHitPointsFromWhichASpecialistTakesHisOrders: z.number(),
});

/** What a realm's power is rated at, its own and a rival's (botOwnPower and botRivalPower, bots/war.ts). */
const TheWeightsOfWarPowersSchema = z.object({
  /** Each point of strength in a realm's own garrisons adds this to its own power. */
  theWorthOfAPointOfGarrisonStrengthInARealmsOwnPower: z.number(),
  /** Each point of tax a realm holds adds this to its power, for its own power and for a rival's. */
  theWorthOfAPointOfIncomeInARealmsPower: z.number(),
  /** Each living hero of a realm adds this to its own power. */
  theWorthOfEachHeroInARealmsOwnPower: z.number(),
  /** A hero of a rival placed at most this many turns ago joins the hosts or heroes counted for the rival, which the worth of each then multiplies. */
  theMostTurnsAgoARivalsHeroCountsTowardsItsPower: z.number(),
  /** A rival's power always includes this much for the garrison of its capital. */
  theGarrisonAssumedInARivalsCapital: z.number(),
  /** Each host or hero counted for a rival, and at least one, adds this to the rival's power. */
  theWorthOfEachHostOrHeroCountedInARivalsPower: z.number(),
  /** A rival's power counts at least this many hosts or heroes, however few are counted for it. */
  theLeastHostsOrHeroesCountedInARivalsPower: z.number(),
});

/** What a war's bar and a prize are judged by: an assault margin, the opportunities' windows and a realm's fixed lean (botWarAssess and botWarPrize, bots/war.ts). */
const TheWeightsOfWarBarAndPrizeSchema = z.object({
  /** The force ratio a realm needs to take a prize when its tuning sets no attack margin for its king or its heroes. */
  theMarginUsedWhenARealmsAttackMarginIsNotSet: z.number(),
  /** A province one further province beyond a realm's border counts as a prize only while the prize reach is at least this many hops. */
  theLeastPrizeHopsFromWhichAProvinceTwoAwayFromTheBorderCounts: z.number(),
  /** A battle a rival lost at most this many turns ago counts as an opportunity against it. */
  theMostTurnsAgoABattleLostByARivalCountsAsAnOpportunity: z.number(),
  /** A rival's host placed far from its capital at most this many turns ago counts as an opportunity against it. */
  theMostTurnsAgoAHostOfARivalWasPlacedFarFromHomeForItToCountAsAnOpportunity: z.number(),
  /** A realm declares war only with this many turns of its wages in the chest. */
  theTurnsOfWagesInTheChestARealmDeclaresWarWith: z.number(),
  /** A host reaches a realm whose land it can march to within this many turns. */
  theTurnsOfMarchWithinWhichAHostReachesARealm: z.number(),
  /** Each step of alignment distance beyond this many steps takes the farStep off the bar for war. */
  theAlignmentDistanceBeyondWhichEachStepTakesOffTheBar: z.number(),
  /** A realm's number in the turn order is multiplied by this in the sum that fixes its lean on the bar. */
  theMixOfARealmsPlaceInItsFixedLeanTowardsWar: z.number(),
  /** The number of letters in a realm's name is multiplied by this in the sum that fixes its lean on the bar. */
  theMixOfTheLengthOfARealmsNameInItsFixedLeanTowardsWar: z.number(),
  /** A realm's fixed lean takes one of this many values, found as the remainder of its sum divided by this. */
  theNumberOfStepsInARealmsFixedLeanTowardsWar: z.number(),
  /** The step of a realm's fixed lean that is no lean, always the number of steps less one, halved; each step above it adds, and each below it takes off, one step of the lean. */
  theStepOfARealmsFixedLeanThatLeansNeitherWay: z.number(),
  /** A realm's fixed lean is its steps from no lean divided by this. */
  theStepsInOneUnitOfARealmsFixedLeanTowardsWar: z.number(),
});

/** Which targets several heroes combine on and in what order (botPlanAssaults, bots/war.ts). */
const TheWeightsOfWarAssaultsSchema = z.object({
  /** Each point of tax a province yields adds this to its score as a target for a combined assault, before its defence is taken off. */
  theWorthOfAPointOfTaxInRankingATargetForACombinedAssault: z.number(),
  /** A target is attacked together only when at least this many characters can reach it, and as many remain unassigned. */
  theFewestCharactersWhoCombineOnOneAssault: z.number(),
});

/** Which orders a hero in contact keeps and when a pass acts (the muster in contact, the forced march and the feint, bots/phase-one.ts). */
const TheWeightsOfSpringPassOrdersAndReachSchema = z.object({
  /** A host within this many hops of a province counts as near it. */
  theHopsWithinWhichAHostCountsAsNearAProvince: z.number(),
  /** A hero who leads no general's host musters in contact only when he leads at least this many units. */
  theLeastUnitsAHeroLeadsToMusterInContactWhenHeIsNotAGeneral: z.number(),
  /** A general plans a forced march between two attacks only at this level of march or higher. */
  theLeastMarchLevelFromWhichAGeneralPlansAForcedMarch: z.number(),
  /** A forced march is planned between a general's attacks only when he plans at least this many; below the fewest a
   *  march lies between (THE_FEWEST_ATTACKS_A_MARCH_LIES_BETWEEN, 2, in bots/phase-one.ts) it counts as that, as one
   *  attack has no march between. */
  theLeastAttacksAGeneralPlansForAForcedMarchBetweenThem: z.number(),
  /** A general leading at least this many units may plan a feint. */
  theLeastUnitsAGeneralLeadsToPlanAFeint: z.number(),
  /** A general leading at least this many units may send a detachment to a second front. */
  theLeastUnitsAGeneralLeadsToSendADetachmentToASecondFront: z.number(),
  /** A hero is handed a detachment, for a feint or a second front, only while his hit points are at least this share of his most. */
  theShareOfHisMostHitPointsFromWhichAHeroTakesADetachmentFromAGeneral: z.number(),
  /** A second front's detachment is refused when the general would keep this many units or fewer. */
  theMostUnitsAGeneralKeepsForASecondFrontsDetachmentToBeRefused: z.number(),
  /** Of a hero's planned orders, only the strike casts among his first this many are kept when he takes a second front. */
  theFirstOrdersOfAHeroWhereStrikeCastsAreKeptWhenHeTakesASecondFront: z.number(),
});

/** How urgently each kind of order comes first in a hero's season (the reordering of a hero's orders, bots/phase-one.ts). */
const TheWeightsOfSpringPassUrgencySchema = z.object({
  /** The urgency of a cloak, a strike cast, a challenge or a theft from a character, not from a garrison, which goes ahead of all others. */
  theUrgencyOfAnOrderThatMustComeFirst: z.number(),
  /** The urgency of an order a hero in contact, or a hero guarding a province with hosts about it, gives to prepare for a fight. */
  theUrgencyOfAnOrderThatEasesAFightInContact: z.number(),
  /** The urgency of a guarding spell, a feigned retreat or a watch while a host is nearby. */
  theUrgencyOfAnOrderThatGuardsAHeroWithAHostNearby: z.number(),
  /** The urgency of a hire; the orders are reordered only when one is more urgent than this. */
  theUrgencyOfAHire: z.number(),
});

/** What a safe step and a second front are worth to a hero (botSafeStep and the second front, bots/phase-one.ts). */
const TheWeightsOfSpringPassSafeStepAndSecondFrontSchema = z.object({
  /** A province the realm owns adds this to its score as a safe step. */
  theWorthOfAnOwnProvinceAsASafeStep: z.number(),
  /** The realm's home province adds this to its score as a safe step. */
  theWorthOfTheHomeProvinceAsASafeStep: z.number(),
  /** Each neighbouring province with an enemy host takes this off a safe step's score. */
  theWorthLostForEachNeighbourWithAnEnemyHostAsASafeStep: z.number(),
  /** Each hop of distance from the province to flee adds this to a safe step's score. */
  theWorthOfEachHopAwayFromAThreatenedProvinceAsASafeStep: z.number(),
  /** Each point of tax a province yields adds this to its score as a second front's target. */
  theWorthOfEachPointOfTaxInChoosingASecondFrontsTarget: z.number(),
  /** A province some realm holds adds this to its score as a second front's target. */
  theWorthOfAProvinceSomeRealmHoldsInChoosingASecondFrontsTarget: z.number(),
  /** A target's defence is divided by this and the result taken off its score as a second front's target. */
  theNumberByWhichADefenceIsDividedInChoosingASecondFrontsTarget: z.number(),
});

/** How a realm's alignment moves its tuning's margins and biases (botTuning, bots/intel.ts). */
const TheWeightsOfATuningOfAnAlignmentSchema = z.object({
  /** A realm that holds the ability that returns a fallen king, and has a hero consecrated, multiplies its king's attack
   *  margin by this (below one: it attacks at a lower bar). */
  theFactorAKingsAttackMarginIsTakenByWhenARealmHoldsTheAbilityThatReturnsAFallenKingAndAHeroStandsConsecrated:
    z.number(),
  /** A realm that holds the ability that gains gold for each unit slain adds this to the bias towards a rival's
   *  province over neutral land. */
  theBiasAddedToARivalsProvinceWhenARealmHoldsTheAbilityThatGainsGoldForEachUnitSlain: z.number(),
});

/** When a hero's idle phases are spent on a muster and how a practice is paired with a comrade's (runBotEconomy and runBotOrderHygiene, bots/economy.ts). */
const TheWeightsOfEconomyMusterAndPracticeSchema = z.object({
  /** A hero's idle phase is spent on a muster of men only while the budget holds at least this much. */
  theLeastBudgetFromWhichAHeroInAnIdlePhaseMustersMen: z.number(),
  /** From this budget, heroes whose phases are given to training give a phase to a muster of men for the host. */
  theBudgetFromWhichHeroesTrainingPhasesGiveWayToAMuster: z.number(),
  /** A refilled phase scores this to join a comrade who stands at a higher level and teaches the hero (it also words the
   *  order, so the three worths must differ). */
  theWorthOfJoiningAComradeWhoTeachesTheHeroInARefilledPhase: z.number(),
  /** ... this to teach a comrade at a lower level (it also words the order, so the three worths must differ) ... */
  theWorthOfTeachingAComradeBelowTheHeroInARefilledPhase: z.number(),
  /** ... and this to train beside a comrade of the hero's own level (the three worths must differ). */
  theWorthOfTrainingBesideAComradeOfTheHerosLevelInARefilledPhase: z.number(),
});

/** Which enemy a bot hero's spells are aimed at (botCastPlan, bots/spellcraft.ts). */
const TheWeightsOfSpellcraftCastsSchema = z.object({
  /** An enemy hero in the caster's province who leads this many units or more can be the host leader a Telekinetic Storm is cast on. */
  theUnitsAnEnemyHeroLeadsFromWhichHeIsTheHostLeaderToCastAStormOn: z.number(),
  /** An enemy king in the caster's province counts this much more than any other enemy hero when the one to cast Psychic Blast on is ranked, before the levels of his skills. */
  theWorthOfAnEnemyKingWhenTheEnemyToCastAtIsPicked: z.number(),
  /** An Earthquake is cast on the richest enemy province in reach only if its tax is at least this much. */
  theTaxFromWhichAnEnemyProvinceIsWorthAnEarthquake: z.number(),
});

/** What each part of a hero adds to his rating as a hunter or a quarry (botDuelRating, bots/spellcraft.ts). */
const TheWeightsOfSpellcraftDuelRatingSchema = z.object({
  /** Each level of Melee adds this to a hero's rating in a duel, beside his hit points. */
  whatEachLevelOfMeleeAddsToAHerosDuelRating: z.number(),
  /** Each level of Archery adds this to a hero's rating in a duel. */
  whatEachLevelOfArcheryAddsToAHerosDuelRating: z.number(),
  /** Each level of Elemental, Necromancy and Psychic taken together adds this to a hero's rating in a duel. */
  whatEachLevelOfElementalNecromancyAndPsychicAddsToAHerosDuelRating: z.number(),
  /** Each item a hero carries adds this to his rating in a duel. */
  whatEachItemAHeroCarriesAddsToHisDuelRating: z.number(),
});

/** What a province is worth to an unarmed hero raiding it, and what the way to it costs (botRaidTarget, bots/spellcraft.ts). */
const TheWeightsOfSpellcraftRaidsSchema = z.object({
  /** An enemy king standing in a province adds this to its worth as a raid, beside its tax. */
  theWorthOfAnEnemyKingStandingInAProvinceToRaid: z.number(),
  /** Each enemy character standing in a province who is not a king adds this to its worth as a raid. */
  theWorthOfAnEnemyHeroWhoIsNotAKingStandingInAProvinceToRaid: z.number(),
  /** Each unit an enemy character leads in a province adds this to its worth as a raid. */
  theWorthEachUnitOfAnEnemyHeroAddsToAProvinceToRaid: z.number(),
  /** A province worth less than this as a raid is not raided. */
  theLeastWorthOfAProvinceToRaid: z.number(),
  /** Each hop between the raider and a province takes this off its score as a raid. */
  theWorthEachHopOfTheWayTakesOffAProvinceToRaid: z.number(),
});

/** Which enemy hero a hero hunts, how long the trail of one is followed and what a hunt is worth (botHuntTarget, bots/spellcraft.ts). */
const TheWeightsOfSpellcraftHuntsSchema = z.object({
  /** A hero hunts enemy heroes only once his Melee or his Archery is at this level or more. */
  theLevelOfMeleeOrArcheryFromWhichAHeroHuntsEnemyHeroes: z.number(),
  /** An unarmed enemy hero out of the hunter's reach today is followed to the province of his last placing while it is no older than this many turns. */
  theTurnsAnEnemyHerosLastPlacingDrawsAHunterToItsProvince: z.number(),
  /** A hunter whose rating is less than this multiple of an enemy hero's does not consider him. */
  theMarginOfRatingAHunterNeedsOverAnEnemyHeroToConsiderHim: z.number(),
  /** An enemy king counts this much when the quarries of a hunter are ranked, before his skills. */
  theWorthOfAnEnemyKingAsAQuarry: z.number(),
  /** An enemy hero who is not a king counts this much when the quarries of a hunter are ranked, before his skills. */
  theWorthOfAnEnemyHeroWhoIsNotAKingAsAQuarry: z.number(),
  /** Each hop between the hunter and a quarry takes this off its rank. */
  theWorthEachHopAwayTakesOffAQuarry: z.number(),
  /** A quarry the hunter follows by his trail has this taken off its rank. */
  theWorthAQuarryFollowedByTrailTakesOffItsRank: z.number(),
  /** A hunter forecasts a duel with the best ranked quarries, up to this many. */
  theMostQuarriesAHunterForecastsADuelWith: z.number(),
  /** A duel with a quarry is forecast over this many rounds. */
  theRoundsAHuntersDuelIsForecastOver: z.number(),
  /** A hunter turns down a quarry whose forecast has the hunter felled more often than this. */
  theMostChanceOfBeingFelledAHunterAcceptsInAForecastDuel: z.number(),
  /** A hunter turns down a quarry whose forecast has the hunter winning less often than this. */
  theLeastChanceOfWinningAHunterAcceptsInAForecastDuel: z.number(),
  /** The forecast chance of winning, as a share of one, is multiplied by this in a hunt's bet. */
  whatAWinningChanceOfOneAddsToAHuntsBet: z.number(),
  /** The forecast chance of being felled, as a share of one, is multiplied by this and taken off a hunt's bet. */
  whatAFelledChanceOfOneTakesOffAHuntsBet: z.number(),
  /** A quarry who is a king adds this to a hunt's bet. */
  whatAnEnemyKingAddsToAHuntsBet: z.number(),
  /** With no duel forecast to ask, a hunter hunts a quarry only if his rating is at least this multiple of the quarry's. */
  theMarginOfRatingAHunterNeedsWithoutAForecast: z.number(),
});

/** Which skill a court trains together and which it needs most (botCrossTrainSkill, bots/spellcraft.ts). */
const TheWeightsOfSpellcraftCrossTrainingSchema = z.object({
  /** While the court has too few holders of Sage, it adds this to Sage's score when the skill to train together is picked. */
  whatAThinSageSkillAddsToACrossTrainingFocus: z.number(),
  /** While the court has too few holders of Spy, it adds this to Spy's score when the skill to train together is picked. */
  whatAThinSpySkillAddsToACrossTrainingFocus: z.number(),
  /** While the court has too few holders of Thief, it adds this to Thief's score when the skill to train together is picked. */
  whatAThinThiefSkillAddsToACrossTrainingFocus: z.number(),
  /** While the court has too few holders of Explorer, it adds this to Explorer's score when the skill to train together is picked. */
  whatAThinExplorerSkillAddsToACrossTrainingFocus: z.number(),
  /** A hero holds a craft for the court at this level or more. */
  theLevelOfACraftAtWhichAHeroHoldsItForTheCourt: z.number(),
  /** A court with this many holders of a craft, at the level that counts, adds nothing to its score when the skill to train together is picked. */
  theHoldersOfACraftFromWhichTheCourtWantsNoMore: z.number(),
});

/** Whether a hero is taken to beat a lair's guardian (botCanBeatGuardian, bots/spellcraft.ts): only the rumour band is read; the rest is read by nothing since B-17bt (KD-632). */
const TheWeightsOfSpellcraftGuardiansSchema = z.object({
  /** A hero is taken to beat a lair's guardian when the rumour of his odds he bought is in this band or above (the bands are Hunting Rumours' own: RUMOUR_ODDS_BANDS). */
  theRumourBandFromWhichAHeroIsTakenToBeatAGuardianOnARumour: z.number(),
  /** A hero whose Melee and Archery are both below this level is not rated against a guardian at all: he is taken not to beat him. */
  theLevelOfMeleeOrArcheryBelowWhichAHeroIsNotRatedAgainstAGuardian: z.number(),
  /** A guardian of Moderate power adds this to his hit points when he is rated. */
  theRatingAGuardianOfModeratePowerAdds: z.number(),
  /** A guardian of Powerful power adds this to his hit points when he is rated. */
  theRatingAGuardianOfPowerfulPowerAdds: z.number(),
  /** A guardian of Legendary power adds this to his hit points when he is rated. */
  theRatingAGuardianOfLegendaryPowerAdds: z.number(),
  /** A guardian with no hit points written is rated as if he had this many. */
  theHitPointsAGuardianOfNoWrittenHitPointsIsRatedAt: z.number(),
  /** A hero is taken to beat a guardian only if his rating is at least this multiple of the guardian's. */
  theMarginOfRatingAHeroNeedsOverAGuardian: z.number(),
});

/** When a bot hero rests in his free phases, and when he drills or researches in them (runBotActions, bots/spellcraft.ts). */
const TheWeightsOfSpellcraftFreePhasesSchema = z.object({
  /** A hero with less than this share of his hit points rests in all his free phases. */
  theShareOfHisHitPointsBelowWhichAHeroRestsInHisFreePhases: z.number(),
  /** A commander leading this many land or air units or more always drills Tactical in his free phases. */
  theLandUnitsFromWhichACommanderAlwaysDrillsTheHost: z.number(),
  /** A scholar whose pick is Sage and whose Sage is below the top level researches instead with this chance. */
  theChanceAScholarWithSageToGrowResearchesInsteadOfPractising: z.number(),
});

/** What a province is worth as a spy's target, and what the way to it costs (botSpyTarget, bots/spellcraft.ts). */
const TheWeightsOfSpellcraftSpyTargetsSchema = z.object({
  /** The turns since a spy last called at a province add to its worth, up to this many turns. */
  theMostTurnsSinceASpyLastCalledThatAddToAProvincesWorth: z.number(),
  /** Each turn since a spy last called at a province, up to the most that count, adds this to its worth for a spy. */
  whatEachTurnSinceASpyLastCalledAddsToAProvincesWorth: z.number(),
  /** Each hop between the spy and a province takes this off its worth for a spy. */
  theWorthEachHopAwayTakesOffAProvinceForASpy: z.number(),
  /** An enemy general at war adds to the worth of the province of his placing only while it is no older than this many turns. */
  theTurnsAnEnemyGeneralsPlacingCountsForASpy: z.number(),
  /** An enemy general at war placed in a province adds this to its worth for a spy. */
  whatAnEnemyGeneralPlacedInAProvinceAddsToItsWorthForASpy: z.number(),
  /** An enemy general at war placed in a province next to it adds this to its worth for a spy. */
  whatAnEnemyGeneralPlacedInABorderingProvinceAddsToAProvincesWorthForASpy: z.number(),
  /** Each enemy hero leading units, with no figure for his skills, standing in a province adds this to its worth for a spy. */
  whatAnEnemyHeroWithUnitsAndNoFigureForHisSkillsAddsToAProvincesWorthForASpy: z.number(),
  /** Each enemy hero leading no units, with no figure for his skills, standing in a province adds this to its worth for a spy. */
  whatAnEnemyHeroWithNoUnitsAndNoFigureForHisSkillsAddsToAProvincesWorthForASpy: z.number(),
  /** A province that is a rival's home adds this to its worth for a spy. */
  whatARivalsHomeProvinceAddsToItsWorthForASpy: z.number(),
  /** A province whose owner is at war with the realm adds this to its worth for a spy. */
  whatAProvinceOfAnEnemyAtWarAddsToItsWorthForASpy: z.number(),
});

/** A bot version's weights: what a unit of each kind of result is worth to it, keyed by the kind, never by the
 *  effect. */
export const TheWeightsOfABotVersionSchema = z.object({
  gold: TheWeightsOfAGoldSchema,
  title: TheWeightsOfATitleSchema,
  alignmentAbility: TheWeightsOfAnAlignmentAbilitySchema,
  raceGift: TheWeightsOfARaceGiftSchema,
  temper: TheWeightsOfATemperSchema,
  battleStrength: TheWeightsOfAPointOfAHostsStrengthSchema,
  war: TheWeightsOfAWarSchema,
  lair: TheWeightsOfALairSchema,
  tuning: TheWeightsOfARealmsTuningSchema,
  duel: TheWeightsOfADuelSchema,
  springPass: TheWeightsOfTheSpringPassSchema,
  rivalsSkills: TheWeightsOfARivalsSkillsSchema,
  specialistsWanted: TheWeightsOfTheSpecialistsACourtWantsSchema,
  specialistsAptitude: TheWeightsOfTheAptitudesOfASpecialistSchema,
  specialistsWork: TheWeightsOfTheWorkOfASpecialistSchema,
  specialistsTheft: TheWeightsOfAThiefsTargetsSchema,
  specialistsRoleWork: TheWeightsOfARolesWorkSchema,
  specialistsUnarmedFighters: TheWeightsOfAnUnarmedFightersLairSchema,
  specialistsMageWork: TheWeightsOfAMagesWorkSchema,
  specialistsDefenders: TheWeightsOfADefendersPostSchema,
  specialistsHostsMarch: TheWeightsOfAHostsMarchSchema,
  missionsInfiltration: TheWeightsOfAnInfiltrationAndAConsecrationSchema,
  missionsSignatureOrders: TheWeightsOfTheSignatureOrdersSchema,
  missionsResearchAndKit: TheWeightsOfAResearchPickAndTheKitASlayerGetsSchema,
  missionsAlliesAndLairs: TheWeightsOfAnAlliedFrontAHostsMarginAndTheSlayersLadderSchema,
  missionsLairPlan: TheWeightsOfALairPlanAndTheHuntingGateSchema,
  missionsStrikes: TheWeightsOfASeaStrikeAndAnAirStrikeSchema,
  missionsDuels: TheWeightsOfAMasteryChallengeAndADuelStanceSchema,
  creedOrders: TheWeightsOfEachAlignmentsOwnOrdersSchema,
  missionsOrphanedHost: TheWeightsOfALeaderlessHostAHeroTakesUpSchema,
  missionsSlayerSchool: TheWeightsOfASlayersLessonsSchema,
  strategyGeneralship: TheWeightsOfStrategyGeneralshipSchema,
  strategyRoles: TheWeightsOfStrategyRolesSchema,
  strategyRecruiting: TheWeightsOfStrategyRecruitingSchema,
  strategyHostsAndMusters: TheWeightsOfStrategyHostsAndMustersSchema,
  strategyPractice: TheWeightsOfStrategyPracticeSchema,
  strategyReach: TheWeightsOfStrategyReachSchema,
  strategyLairRating: TheWeightsOfStrategyLairRatingSchema,
  movementRaisingTheFallen: TheWeightsOfMovementRaisingTheFallenSchema,
  movementCompanions: TheWeightsOfMovementCompanionsSchema,
  movementSplitsAndMusters: TheWeightsOfMovementSplitsAndMustersSchema,
  movementPreparations: TheWeightsOfMovementPreparationsSchema,
  movementReachAndStrength: TheWeightsOfMovementReachAndStrengthSchema,
  movementWanderersAndWarRoles: TheWeightsOfMovementWanderersAndWarRolesSchema,
  movementLandBought: TheWeightsOfMovementLandBoughtSchema,
  warPowers: TheWeightsOfWarPowersSchema,
  warBarAndPrize: TheWeightsOfWarBarAndPrizeSchema,
  warAssaults: TheWeightsOfWarAssaultsSchema,
  springPassOrdersAndReach: TheWeightsOfSpringPassOrdersAndReachSchema,
  springPassUrgency: TheWeightsOfSpringPassUrgencySchema,
  springPassSafeStepAndSecondFront: TheWeightsOfSpringPassSafeStepAndSecondFrontSchema,
  tuningOfAnAlignment: TheWeightsOfATuningOfAnAlignmentSchema,
  economyMusterAndPractice: TheWeightsOfEconomyMusterAndPracticeSchema,
  spellcraftCasts: TheWeightsOfSpellcraftCastsSchema,
  spellcraftDuelRating: TheWeightsOfSpellcraftDuelRatingSchema,
  spellcraftRaids: TheWeightsOfSpellcraftRaidsSchema,
  spellcraftHunts: TheWeightsOfSpellcraftHuntsSchema,
  spellcraftCrossTraining: TheWeightsOfSpellcraftCrossTrainingSchema,
  spellcraftGuardians: TheWeightsOfSpellcraftGuardiansSchema,
  spellcraftFreePhases: TheWeightsOfSpellcraftFreePhasesSchema,
  spellcraftSpyTargets: TheWeightsOfSpellcraftSpyTargetsSchema,
});
/** A bot version's weights, as its weights file holds them: every kind, and in each every name, each a number. */
export type TheWeightsOfABotVersion = z.infer<typeof TheWeightsOfABotVersionSchema>;

/** The kinds an alignment's overlay may change: the only kinds the bots read with the realm's alignment
 *  (theWeightsOfThisKindARealmOfThisAlignmentReadsInTheSeatInPlay takes no other). An overlay on any other kind would
 *  change nothing, so the overlay's schema and the seats' check refuse it. To change another kind for one alignment,
 *  read it with the alignment where the bots use it, and add it here. */
export const THE_KINDS_AN_ALIGNMENTS_OVERLAY_REACHES = [
  'gold',
  'alignmentAbility',
  'title',
  'raceGift',
  'specialistsWanted',
  'specialistsAptitude',
  'specialistsWork',
  'tuningOfAnAlignment',
] as const satisfies readonly (keyof TheWeightsOfABotVersion)[];
/** A kind an alignment's overlay may change. */
export type AKindAnAlignmentsOverlayReaches = (typeof THE_KINDS_AN_ALIGNMENTS_OVERLAY_REACHES)[number];
/** Whether a kind is one an alignment's overlay may change. */
export function isAKindAnAlignmentsOverlayReaches(kind: string): kind is AKindAnAlignmentsOverlayReaches {
  return THE_KINDS_AN_ALIGNMENTS_OVERLAY_REACHES.some((k) => k === kind);
}

/** What an alignment changes in a bot version's weights (B-17ac, BOT-W3): for any kind it may change
 *  (THE_KINDS_AN_ALIGNMENTS_OVERLAY_REACHES), any of its names, each a number that takes the place of the version's
 *  own for a realm of that alignment; a kind or a name it leaves out keeps the version's. Its strict version refuses
 *  any other kind, and a name the version's weights don't hold. */
export const TheOverlayOfAnAlignmentOnABotVersionsWeightsSchema = z.object(
  Object.fromEntries(
    Object.entries(TheWeightsOfABotVersionSchema.shape)
      .filter(([kind]) => isAKindAnAlignmentsOverlayReaches(kind))
      .map(([kind, itsNames]: [string, z.ZodObject]) => [kind, itsNames.partial().optional()]),
  ),
);
/** What an alignment changes in a bot version's weights: any kind it may change, any of its names, each a number. */
export type TheOverlayOfAnAlignmentOnABotVersionsWeights = {
  readonly [Kind in AKindAnAlignmentsOverlayReaches]?: Partial<TheWeightsOfABotVersion[Kind]>;
};
