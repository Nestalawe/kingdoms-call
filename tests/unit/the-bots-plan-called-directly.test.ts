// The bots' plan and their duel forecast (src/engine/bots/), called directly
// on the engine's modules on the middle of a bot world
// (lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts). First the cases
// scenario/the-bots-plan-in-a-whole-turn plays through a whole turn (lib/the-bots-plan-cases.ts), here played through
// the plan alone, once, on a context readied as resolveTurn readies it; then where resolveTurn calls the plan; then,
// with the passes stood in (each by a recorder for the test's length, vi.spyOn on its module), what the plan hands them
// and what its two hooks do (the forecast's hook, which calls it inside the plan's own file, by the fights it makes);
// then the forecast called directly, with the three helpers it fights with stood in, for what
// it hands them and how it counts. Properties (fast-check): the forecast leaves any two heroes as they were, writes no
// line, gives experience back as it found it, and gives two shares of its fights, never more than all of them
// together; for any bot realms, every pass is handed exactly those, in the plan's order.
// Level 1: two functions, called with the context resolveTurn hands them.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// The bots' plan and their duel forecast, called directly with the context `resolveTurn` hands them: the
// whole-turn cases through the plan alone (but those about the merge's collectors); `resolveTurn` calling the plan once
// with its context, after the move pools and before the default to Defend, the forecast fought only by the movement
// pass; with the passes stood in by recorders (vi.spyOn on each one's module: the calls from other files), the order
// whatever a pass does, the turn's context and the realms' calls themselves (a line and a call written to them are the
// turn's), the forecast handed fighting as the top-level one asked with the context first (its helpers stood in), the
// strength figure asking the terrain and sea figures each time and multiplying them, no
// line or return of its own; the forecast with its three helpers stood in: the shares won and fallen (a fall only at no
// HP and without a win), twenty fights by default and for none, the two shares only, the order of the calls in each
// fight, the copies' ids, plans (automatic, no lessons kept), a quarry's own plan kept, the tactics filtered (any case,
// a spell named, the plain melee for none, every tactic the combat knows), deep copies; experience muted and given back
// (off or on), a failure in any helper or a hero who can't be copied giving no forecast, told on the console once a
// turn; a real forecast on the board.
// Properties (fast-check): a forecast leaves any two heroes as they were, writes no line, gives experience back and
// gives two shares of its fights, never more than all; for any bot realms every pass is handed exactly those, in the
// plan's order. Then the Spring orders pass (`runBotPhaseOne`) called directly: a
// bot host in contact ranks Perform Rite, by the order's key, ahead of slower orders.
// Then the same pass on the hero orders' rows' keys: the bots' march set (no Lightning Advance, which stays put), a
// filler, each order a host in contact ranks ahead, the errands that keep an unarmed hero beside an enemy host, a march
// that keeps a hero from the evacuation and the triage, the march a Master of March forces (never with fewer than two
// attacks, whatever the weights say), and a softener's castings.
// Then the intel and the setup on what no matrix game hands them: a game's slot and setup as the GM's page
// reads them, a realm's name once its pool is used, the alignments' spread beside humans, the weights for any
// difficulty, and the intel, the guesses and the estimates on a world lacking a list or a field. Then the strategy's
// helpers on what no matrix game hands them: a world, a realm, a hero, a province or a ledger lacking a list
// or a field, the musters of an admiral, a flying general and a host, a garrison, a hire and the kinds a province raises;
// and the chest a bot at war keeps, a share of its wages between the weights' least and most.
// Then the Spring orders pass on what no matrix game hands it, with a case aimed at each fault the night
// run's mutation session found unguarded: the empire's width, a feint past a visiting host, the forced march
// at the second assault, a garrison raised under threat put first, and a Flood mage's pins within his casting limit;
// and no feint nor second front for a hero busy with an errand.
// Then the spellcraft on what no matrix game hands it: the single best cast, the titles a realm with no
// standings chases, the ratings and a guardian weighed on a hero lacking a field, a lair, a march, a path, a quarry, a
// cast plan, the cross-training, the actions pass, a spy's target and the practice fallback on a world lacking a list.
// Then the war's reckoning and the assaults on what no matrix game hands them: the naval checks on a host
// of no units or a gap, a realm's strength, a rival's and the war book on a world lacking a list, its intel or its
// turn, the war weighed with no choices and on a rival's empty capital, and the assaults from valuable ground of no
// characters nor garrison listed and on a province whose id is not its place.
// Then the missions, the specialists and the march. Last, the economy and the order hygiene on what
// no matrix game hands them: no bots, no map, no orders listed, a teaching phase kept, a holder with no
// fallback, a muster for the host, the study's two page hooks; a cast of no school, a hire of no hero, a hand-over
// trimmed, a capped practice refilled; the drill on a unit of no known quality and the cast limit with no characters.
// Then the bots' other passes on the hero orders' rows' keys: the economy's spare phase (a garrison's surplus
// taken up), the muster orders the actions pass keeps and the Defends it fills, a comrade free to train beside, a
// cloak already cast, the king teaching in his host's drill, a Challenge the mastery pass hands a hero (stood in), and
// a companion casting for his general's attack and following his march (the assaults stood in).
// Then the bots' relations on the content's states, each state and a pair with no entry: an ally's ground
// passable, an ally's battle heard, a province on the edge, the biggest foe's host in sight, a war judged for peace and
// a Neutral pair for war, a third realm's wars weighed but not the rival's relations with others, and a crown met (a
// blank entry reads Neutral);
// then the same for the missions, the specialists, the spellcraft and the first phase: an ally's host near, a
// foe's host by the home, a step to safety, a raid's target, a lair's candidates, a roam, a general remembered by a spy
// and by a mage (the casts stood in), and a hunter's quarry.
// Last, a rival realm's gold and discoveries as the bot's realm knows them (R-043): a Thief's Grand Heist weighs
// a treasury only from the Vaultkeeper's board, a rival host weighs the same whatever his realm's discoveries, a spy
// goes for any enemy capital in reach; and the forecast fights a rival quarry whose realm holds none. Unless the bot's
// realm holds the Loremaster: then a met rival's host weighs the discoveries its board listed (not a lead
// pursued after it), and his spy passes over a capital whose realm the board lists with nothing his realm lacks.
// Then a rival's heroes as the bot's realm knows them (R-043): a Curse's target and a quarry's rank from the
// spied or assumed skills, the assumed copy at full health with no temper or plan, a rival commander's Druid unseen,
// and no standings before the titles are public.
// Then the routes on the bot's realm's own map (R-043): an unarmed route and an armed one through an ally's
// land cross no province the realm has never seen, and cross one it remembers.
// Then a rival hero as the bot's realm last saw him (R-043): its note on a general killed unseen stands until it
// has word of his death (his grave in the graveyard: one back from the dead is alive to it again); a hex, a shadow, a
// hunt, a duel's stance, a remembered host and the assumed copy go by the note; a bot is at war with a realm whose king
// fell unseen until it is beaten; a rival's new heir is no opening for a war; an ally's note on a common foe is not
// copied into its own.
// Then a bot caster's casts in a school as the Cast Spell order counts them (R-123): a Psychic 1 caster plans
// one Psychic spell, two when he holds the Warlock or wears an item that raises his Psychic to 3; the march to raise
// the fallen and the necromancer's march to the battlefield dead cast once at level 1, twice for the Warlock. Then a
// Divine bot's hero consecrates as the Consecrate order allows (any hero whose White counts 2, White 1 counting 2;
// beside the capital while held or beside holy ground, never the capital; no limit; 5g; a sea province of his realm, his
// target only where he stands; he walks to a province beside holy ground), and an Undead bot gives no Harvest the Field. Then a Divine or Undead bot
// with Diplomatic Protocols hires a wanderer from the far end of the ladder, as the Hire Hero order allows: beside him,
// kept by the order check, walked to by an unarmed king and ridden to by an idle host; without it, none of these.
// Then a province weighed on the bot's realm's own map (R-043): a scout's target, a war's prize, a host's far
// strike, a slayer's lessons and a spy's enemy capital, each a province the realm remembers as it last saw it.
import '../lib/the-whole-engine.ts';
import fc from 'fast-check';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { describe, expect, test, vi, type MockInstance } from 'vitest';
import {
  BOTS_PLAN_CASES,
  FORECAST,
  LANDS,
  PASSES,
  PLAN,
  PLAN_ORDER,
  champion,
  directCase,
  fighter,
  ready,
  stageCase,
  weakling,
  type BotsPlanCase,
  type Staged,
} from '../lib/the-bots-plan-cases.ts';
import { STAGES, rows } from '../lib/before-the-first-phase-cases.ts';
import {
  board,
  botWorld,
  loadTheEngineOnItsModules,
  hero as standAHero,
  must,
  quietEngineLog,
  withCaseDice,
  type Board,
  type Character,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { theNewestWeightsCounted } from '../lib/the-newest-weights-of-the-bots-each-name-read-counted.ts';
import {
  theInputAComputerRealmPlansFrom,
  theInputsOfTheComputerRealms,
} from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
type Fn = (...a: unknown[]) => unknown;
type Raw = Record<string, unknown>;
const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
// (the engine's own modules, fresh with it; each function named, so knip sees which exports are read)
const theBotsPlan =
  await import('../../src/engine/bots/bot-realms-plan-the-turn-concessions-movement-muster-economy-actions-hygiene-the-reckoning-and-the-duel-forecast.ts');
const beforeTheFirstPhase =
  await import('../../src/engine/turn/before-the-first-phase-war-without-warning-research-choices-messages-move-pools-and-default-defend.ts');
const theBotsEconomy = await import('../../src/engine/bots/economy.ts');
const theSeats =
  await import('../../src/engine/bots/the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts');
const theBotsIntel = await import('../../src/engine/bots/intel.ts');
const theEnginesInputsFile =
  await import('../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts');
// the world a turn keeps for the computer realms, and the view it works out, as the engine's modules hold them
const theEnginesKeptWorldFile =
  await import('../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts');
const theEnginesSightFile = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
// the rules the engine and the bots both call
const thePracticeSwitch =
  await import('../../src/engine/orders/the-skill-a-computer-realms-hero-practises-next-and-whether-drilling-his-troops-helps.ts');
const theConcession = await import('../../src/engine/rules-on-plain-values/whether-a-realm-has-conceded.ts');
const theCombatMark =
  await import('../../src/engine/world/the-mark-a-personal-combat-leaves-on-its-province-this-turn.ts');
const theBareTax =
  await import('../../src/engine/rules-on-plain-values/the-bare-tax-of-the-provinces-a-realm-holds.ts');
const theBotsMissions = await import('../../src/engine/bots/missions.ts');
const theBotsMovement = await import('../../src/engine/bots/movement.ts');
const theBotsPhaseOne = await import('../../src/engine/bots/phase-one.ts');
const theBotsSetUp = await import('../../src/engine/bots/setup.ts');
const theBotsSpecialists = await import('../../src/engine/bots/specialists.ts');
const theBotsSpellcraft = await import('../../src/engine/bots/spellcraft.ts');
const theBotsStrategy = await import('../../src/engine/bots/strategy.ts');
const theBotsWar = await import('../../src/engine/bots/war.ts');
const theBotsDiplomacy =
  await import('../../src/engine/bots/bot-diplomacy-treats-and-wars-by-alignment-the-grudge-and-a-reckoning-claim.ts');
const theAlignments =
  await import('../../src/engine/rules-on-plain-values/alignments-and-a-wandering-heros-hire-wage.ts');
const theTurn = await import('../../src/engine/run-turn.ts');
const theEvents = await import('../../src/engine/turn/events-and-their-audiences.ts');
const theReckoning = await import('../../src/engine/titles/reckoning.ts');
const thePersonalCombat = await import('../../src/engine/personal-combat/resolve-personal-combat.ts');
const thePlansAndCombatants = await import('../../src/engine/personal-combat/speed-encounter-plans-and-combatants.ts');
const theTerrain = await import('../../src/engine/battle/terrain-and-unit-strength.ts');
const { COMBAT_ONLY_TACTICS } = await import('../../src/engine/army-tables.ts');
const { THE_COMPUTER_REALMS_NAMES_BY_CREED_AND_RACE } =
  await import('../../src/content/the-worlds-making-its-name-pools-sea-features-wild-beasts-fleets-skill-pools-and-the-bots-realms.ts');
const { THE_HERO_ORDERS } =
  await import('../../src/content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts');
const { THE_STATES_TWO_REALMS_STAND_IN } =
  await import('../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts');
const { THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION } =
  await import('../../src/engine/bots/the-weights-of-the-bots-first-version-what-a-unit-of-each-kind-of-result-is-worth.ts');
const { theNameOfTheSpell } = await import('../../src/engine/bots/the-name-of-a-spell-by-its-slug.ts');
const { BOT_SKILL_BUILD, _usedBotKingdomNames } = theBotsSetUp;
/** Each function of the engine's a test here calls by its name, the export of the module that defines it. */
const THE_ENGINES_FUNCTIONS_CALLED_BY_NAME = {
  alignDistP: theAlignments.alignDistP,
  botCastLimit: theBotsStrategy.botCastLimit,
  botDrillUseful: thePracticeSwitch.botDrillUseful,
  runBotEconomy: theBotsEconomy.runBotEconomy,
  runBotOrderHygiene: theBotsEconomy.runBotOrderHygiene,
  botAlignOf: theBotsIntel.botAlignOf,
  botBattleForce: theBotsIntel.botBattleForce,
  botBelief: theBotsIntel.botBelief,
  botConceded: theConcession.botConceded,
  botDruidShortfall: theBotsIntel.botDruidShortfall,
  botEffForce: theBotsIntel.botEffForce,
  botFervourMult: theBotsIntel.botFervourMult,
  botForceStrength: theBotsIntel.botForceStrength,
  botGuessDefence: theBotsIntel.botGuessDefence,
  botIntel: theBotsIntel.botIntel,
  botKnownFeatures: theBotsIntel.botKnownFeatures,
  botKnownSkills: theBotsIntel.botKnownSkills,
  botKnowsGraves: theBotsIntel.botKnowsGraves,
  botMarginFor: theBotsIntel.botMarginFor,
  botTheNeighbourOnTheMap: theBotsIntel.botTheNeighbourOnTheMap,
  botNoteLand: theBotsIntel.botNoteLand,
  theStrengthOfACompanyAfterItsKinTheGroundAndItsRaceGiftsAsTheBotsWeighIt:
    theBotsIntel.theStrengthOfACompanyAfterItsKinTheGroundAndItsRaceGiftsAsTheBotsWeighIt,
  botRelationRaw: theBotsIntel.botRelationRaw,
  botSeesChar: theBotsIntel.botSeesChar,
  botStallTurns: theBotsIntel.botStallTurns,
  botTargetDefence: theBotsIntel.botTargetDefence,
  botTuning: theBotsIntel.botTuning,
  botTurnCache: theBotsIntel.botTurnCache,
  botVisibleCharsIn: theBotsIntel.botVisibleCharsIn,
  markProvinceCombat: theCombatMark.markProvinceCombat,
  botAirStrike: theBotsMissions.botAirStrike,
  botAllyNear: theBotsMissions.botAllyNear,
  botConsecrateOK: theBotsMissions.botConsecrateOK,
  botConsecrateTarget: theBotsMissions.botConsecrateTarget,
  botDuelStance: theBotsMissions.botDuelStance,
  botInfiltrateSchool: theBotsMissions.botInfiltrateSchool,
  botInfiltrateTarget: theBotsMissions.botInfiltrateTarget,
  botItemPre: theBotsMissions.botItemPre,
  botLairCandidates: theBotsMissions.botLairCandidates,
  botLairPlan: theBotsMissions.botLairPlan,
  botLairStrongFor: theBotsMissions.botLairStrongFor,
  botLairTiers: theBotsMissions.botLairTiers,
  botMasteryPre: theBotsMissions.botMasteryPre,
  botNearestOf: theBotsMissions.botNearestOf,
  botOnlySkeletal: theBotsMissions.botOnlySkeletal,
  botOrderLocs: theBotsMissions.botOrderLocs,
  botOrphanHostOrders: theBotsMissions.botOrphanHostOrders,
  botPickupOrder: theBotsMissions.botPickupOrder,
  botProvUndefended: theBotsMissions.botProvUndefended,
  botRememberedHostAt: theBotsMissions.botRememberedHostAt,
  botRitePre: theBotsMissions.botRitePre,
  botRunSlayerSchool: theBotsMissions.botRunSlayerSchool,
  botSeaStrike: theBotsMissions.botSeaStrike,
  botSignaturePre: theBotsMissions.botSignaturePre,
  botSlayerSchool: theBotsMissions.botSlayerSchool,
  botSlayerTrainSkill: theBotsMissions.botSlayerTrainSkill,
  botSpareBerths: theBotsMissions.botSpareBerths,
  botTeachFree: theBotsMissions.botTeachFree,
  runBotConcessions: theBotsMissions.runBotConcessions,
  botResurrectErrands: theBotsMovement.botResurrectErrands,
  runBotMovement: theBotsMovement.runBotMovement,
  botPins: theBotsPhaseOne.botPins,
  botSafeStep: theBotsPhaseOne.botSafeStep,
  runBotPhaseOne: theBotsPhaseOne.runBotPhaseOne,
  botConfigFor: theBotsSetUp.botConfigFor,
  botKingdomName: theBotsSetUp.botKingdomName,
  gameVisibility: theBotsSetUp.gameVisibility,
  generateBotSetups: theBotsSetUp.generateBotSetups,
  isBotRow: theBotsSetUp.isBotRow,
  pickBotAlignment: theBotsSetUp.pickBotAlignment,
  pickBotAlignmentBalanced: theBotsSetUp.pickBotAlignmentBalanced,
  botChainHops: theBotsSpecialists.botChainHops,
  botCloakPre: theBotsSpecialists.botCloakPre,
  botDefenderOrders: theBotsSpecialists.botDefenderOrders,
  botDefenderPost: theBotsSpecialists.botDefenderPost,
  botDistantStrike: theBotsSpecialists.botDistantStrike,
  botHomeThreat: theBotsSpecialists.botHomeThreat,
  botMageOrders: theBotsSpecialists.botMageOrders,
  botRoamOrders: theBotsSpecialists.botRoamOrders,
  botRoleReady: theBotsSpecialists.botRoleReady,
  botRoleTrain: theBotsSpecialists.botRoleTrain,
  botRoleWork: theBotsSpecialists.botRoleWork,
  botScanTargets: theBotsSpecialists.botScanTargets,
  botScholarOrders: theBotsSpecialists.botScholarOrders,
  botScoutTarget: theBotsSpecialists.botScoutTarget,
  botSpecialistRoles: theBotsSpecialists.botSpecialistRoles,
  botSpyOrders: theBotsSpecialists.botSpyOrders,
  botStealTarget: theBotsSpecialists.botStealTarget,
  botThiefOrders: theBotsSpecialists.botThiefOrders,
  botTrainOrders: theBotsSpecialists.botTrainOrders,
  botBeatableLair: theBotsSpellcraft.botBeatableLair,
  botBeatableLairIn: theBotsSpellcraft.botBeatableLairIn,
  botCanBeatGuardian: theBotsSpellcraft.botCanBeatGuardian,
  botCastPlan: theBotsSpellcraft.botCastPlan,
  botCrossTrainSkill: theBotsSpellcraft.botCrossTrainSkill,
  botDuelRating: theBotsSpellcraft.botDuelRating,
  botFillOrders: theBotsSpellcraft.botFillOrders,
  botHuntTarget: theBotsSpellcraft.botHuntTarget,
  botOffensiveMagic: theBotsSpellcraft.botOffensiveMagic,
  botPathAny: theBotsSpellcraft.botPathAny,
  botPathLenAny: theBotsSpellcraft.botPathLenAny,
  botPlannedAttackTarget: theBotsSpellcraft.botPlannedAttackTarget,
  botPracticeFallback: theBotsSpellcraft.botPracticeFallback,
  botRaidTarget: theBotsSpellcraft.botRaidTarget,
  botSpyTarget: theBotsSpellcraft.botSpyTarget,
  botTargetTitles: theBotsSpellcraft.botTargetTitles,
  botTitleFocusSkill: theBotsSpellcraft.botTitleFocusSkill,
  runBotActions: theBotsSpellcraft.runBotActions,
  botAssumedChar: theBotsStrategy.botAssumedChar,
  theHullsAnAdmiralsColumnStillNeeds: theBotsStrategy.theHullsAnAdmiralsColumnStillNeeds,
  botAtWar: theBotsStrategy.botAtWar,
  botCoastalFleetType: theBotsStrategy.botCoastalFleetType,
  botCoastalPorts: theBotsStrategy.botCoastalPorts,
  botDefenceNeed: theBotsStrategy.botDefenceNeed,
  botDrillOrder: theBotsStrategy.botDrillOrder,
  botDuelSkill: theBotsStrategy.botDuelSkill,
  botEmpireDiameter: theBotsStrategy.botEmpireDiameter,
  botEnemyChars: theBotsStrategy.botEnemyChars,
  botEnemyDefence: theBotsStrategy.botEnemyDefence,
  botEnemyHostsIn: theBotsStrategy.botEnemyHostsIn,
  botEnemyIntel: theBotsStrategy.botEnemyIntel,
  botFieldRecruitTokensCore: theBotsStrategy.botFieldRecruitTokensCore,
  botFleetHullCount: theBotsStrategy.botFleetHullCount,
  botFleetOnly: theBotsStrategy.botFleetOnly,
  botFlyerPorts: theBotsStrategy.botFlyerPorts,
  botFlyerType: theBotsStrategy.botFlyerType,
  botFrontierTarget: theBotsStrategy.botFrontierTarget,
  botGarrisonOrder: theBotsStrategy.botGarrisonOrder,
  botGarrisonType: theBotsStrategy.botGarrisonType,
  botGeneralship: theBotsStrategy.botGeneralship,
  botHasMetPlayers: theBotsStrategy.botHasMetPlayers,
  botHeroCap: theBotsStrategy.botHeroCap,
  botHireOrder: theBotsStrategy.botHireOrder,
  botHomeId: theBotsStrategy.botHomeId,
  botInContact: theBotsStrategy.botInContact,
  botIsEdge: theBotsStrategy.botIsEdge,
  botIsFighter: theBotsStrategy.botIsFighter,
  botIsTeach: theBotsStrategy.botIsTeach,
  botLandCount: theBotsStrategy.botLandCount,
  botLandReach: theBotsStrategy.botLandReach,
  botLedger: theBotsStrategy.botLedger,
  botMagicScore: theBotsStrategy.botMagicScore,
  botMaxEnemyStack: theBotsStrategy.botMaxEnemyStack,
  botMoveOrder: theBotsStrategy.botMoveOrder,
  botNearbyThreat: theBotsStrategy.botNearbyThreat,
  botNeedsSlayer: theBotsStrategy.botNeedsSlayer,
  botPassable: theBotsStrategy.botPassable,
  botPathDirs: theBotsStrategy.botPathDirs,
  botPracticeSkill: thePracticeSwitch.botPracticeSkill,
  botRaiseTargets: theBotsStrategy.botRaiseTargets,
  botRecruitCmdr: theBotsStrategy.botRecruitCmdr,
  botRecruitOrder: theBotsStrategy.botRecruitOrder,
  botRecruitableTypes: theBotsStrategy.botRecruitableTypes,
  botRoleTrainSkill: theBotsStrategy.botRoleTrainSkill,
  botRoles: theBotsStrategy.botRoles,
  botSeaReach: theBotsStrategy.botSeaReach,
  botTaxIncome: theBareTax.botTaxIncome,
  botUnderAttack: theBotsStrategy.botUnderAttack,
  botUpdateIntel: theBotsStrategy.botUpdateIntel,
  botUpkeep: theBotsStrategy.botUpkeep,
  botHeardBattle: theBotsWar.botHeardBattle,
  botIsLoadedFleet: theBotsWar.botIsLoadedFleet,
  botOwnPower: theBotsWar.botOwnPower,
  botPlanAssaults: theBotsWar.botPlanAssaults,
  botRivalPower: theBotsWar.botRivalPower,
  botSeaCap: theBotsMissions.botSeaCap,
  botWarAssess: theBotsWar.botWarAssess,
  botWarBook: theBotsWar.botWarBook,
  botWarPrize: theBotsWar.botWarPrize,
  botDiplomacyTreatsAndWarsByAlignmentTheGrudgeAndAReckoningClaim:
    theBotsDiplomacy.botDiplomacyTreatsAndWarsByAlignmentTheGrudgeAndAReckoningClaim,
  emit: theEvents.emit,
  resolveTurn: theTurn.resolveTurn,
};
const fn = (name: keyof typeof THE_ENGINES_FUNCTIONS_CALLED_BY_NAME) =>
  THE_ENGINES_FUNCTIONS_CALLED_BY_NAME[name] as unknown as Fn;
/** A computer realm's input, built as the plan builds it, for a world this file stages loosely. */
const theInputOf = (G: unknown, seat: unknown) =>
  theInputAComputerRealmPlansFrom(
    G as Parameters<typeof theInputAComputerRealmPlansFrom>[0],
    seat as Parameters<typeof theInputAComputerRealmPlansFrom>[1],
  );
/** A computer realm's input made by the engine's own copy of the input's file, for a case whose memory of the turn
 *  the engine's own modules keep (the relations as the turn began): the key they keep it by is that copy's. */
const theInputTheEnginesModulesMake = (G: unknown, seat: unknown) =>
  theEnginesInputsFile.theInputAComputerRealmPlansFrom(
    G as Parameters<typeof theInputAComputerRealmPlansFrom>[0],
    seat as Parameters<typeof theInputAComputerRealmPlansFrom>[1],
  );
/** The inputs a pass is handed, made by the engine's own copy of the input's file, for a case whose memory of the turn
 *  the engine's own modules keep (the Loremaster's board): the key they keep it by is that copy's. */
const theInputsTheEnginesModulesMake = (G: unknown, bots: unknown) =>
  theEnginesInputsFile.theInputsOfTheComputerRealms(
    G as Parameters<typeof theInputsOfTheComputerRealms>[0],
    bots as Parameters<typeof theInputsOfTheComputerRealms>[1],
  );
/** The inputs a pass is handed, built as the plan builds them, for a world this file stages loosely. */
const theInputsOf = (G: unknown, bots: unknown) =>
  theInputsOfTheComputerRealms(
    G as Parameters<typeof theInputsOfTheComputerRealms>[0],
    bots as Parameters<typeof theInputsOfTheComputerRealms>[1],
  );
const json = (v: unknown): unknown => JSON.parse(JSON.stringify(v ?? null));
const plan = (tc: unknown): unknown =>
  (theBotsPlan.botRealmsPlanTheTurnConcessionsMovementMusterEconomyActionsSpringOrdersHygieneAndTheReckoning as Fn)(tc);
const forecast = (tc: unknown, ...a: unknown[]) =>
  (theBotsPlan.botHuntersDuelForecastFoughtOnCopiesOfBothHeroes as unknown as Fn)(tc, ...a);

const NOTHING: BotsPlanCase = {
  name: 'nothing staged',
  stage: () => ({ bots: [] }),
  check: () => ({ got: {}, want: {} }),
};
/** A board staged as every case is (`stageCase`), staged further by `more`, and readied for the plan. */
const fresh = (more: (b: Board) => Staged) => {
  const b = board(engine, world, 0);
  const s = stageCase(b, { ...NOTHING, stage: more });
  const tc = ready(b, s);
  return { b, tc, s };
};

/** The cases a direct call can stage, by part (those about the merge's collectors need a turn). */
const DIRECT_CASES = BOTS_PLAN_CASES.map(
  ([part, cases]) => [part, cases.filter((c) => !c.wholeTurnOnly)] as const,
).filter(([, cases]) => cases.length > 0);
describe.each(DIRECT_CASES)('%s, the plan called directly', (_, cases) => {
  test.each(cases.map((c) => [c.name, c] as const))('%s', (_name, c) => {
    const b = board(engine, world, 0);
    const s = stageCase(b, c);
    const { got, want } = c.check(directCase(b, c, s), s);
    expect(got).toEqual(want);
  });
});

// ── Standing in ──────────────────────────────────────────────────────────────────────────────────────────────────
interface Call {
  fn: string;
  args: unknown[];
}
/** Each function a test here stands in, on the module that exports it: its export as it is now, and a vi.spyOn on it.
 *  resolveTurn calls the plan and the stages, the plan the passes and the terrain figures, and the forecast its three
 *  helpers, each from another file, so a stand-in reaches those calls (docs/traps.md). The forecast is the one
 *  exception: the plan calls it inside its own file (the movement pass's hook), where no stand-in reaches. */
const THE_FUNCTIONS_A_TEST_STANDS_IN = {
  [STAGES[2]]: [
    () => beforeTheFirstPhase.movePoolsPerTurnTrackersEspionageResetsAndTheSaveSweepsBeforeTheBotsPlan,
    () => vi.spyOn(beforeTheFirstPhase, 'movePoolsPerTurnTrackersEspionageResetsAndTheSaveSweepsBeforeTheBotsPlan'),
  ],
  [STAGES[3]]: [
    () => beforeTheFirstPhase.missingOrdersDefaultToDefendTheOrdersRecordAndTheWarFrontsAtTheStart,
    () => vi.spyOn(beforeTheFirstPhase, 'missingOrdersDefaultToDefendTheOrdersRecordAndTheWarFrontsAtTheStart'),
  ],
  [PLAN]: [
    () => theBotsPlan.botRealmsPlanTheTurnConcessionsMovementMusterEconomyActionsSpringOrdersHygieneAndTheReckoning,
    () =>
      vi.spyOn(
        theBotsPlan,
        'botRealmsPlanTheTurnConcessionsMovementMusterEconomyActionsSpringOrdersHygieneAndTheReckoning',
      ),
  ],
  [FORECAST]: [
    () => theBotsPlan.botHuntersDuelForecastFoughtOnCopiesOfBothHeroes,
    () => vi.spyOn(theBotsPlan, 'botHuntersDuelForecastFoughtOnCopiesOfBothHeroes'),
  ],
  runBotConcessions: [() => theBotsMissions.runBotConcessions, () => vi.spyOn(theBotsMissions, 'runBotConcessions')],
  runBotMovement: [() => theBotsMovement.runBotMovement, () => vi.spyOn(theBotsMovement, 'runBotMovement')],
  runBotPhaseOne: [() => theBotsPhaseOne.runBotPhaseOne, () => vi.spyOn(theBotsPhaseOne, 'runBotPhaseOne')],
  runBotEconomy: [() => theBotsEconomy.runBotEconomy, () => vi.spyOn(theBotsEconomy, 'runBotEconomy')],
  runBotActions: [() => theBotsSpellcraft.runBotActions, () => vi.spyOn(theBotsSpellcraft, 'runBotActions')],
  runBotOrderHygiene: [() => theBotsEconomy.runBotOrderHygiene, () => vi.spyOn(theBotsEconomy, 'runBotOrderHygiene')],
  runBotReckoning: [() => theReckoning.runBotReckoning, () => vi.spyOn(theReckoning, 'runBotReckoning')],
  terrainMod: [() => theTerrain.terrainMod, () => vi.spyOn(theTerrain, 'terrainMod')],
  seaPenalty: [() => theTerrain.seaPenalty, () => vi.spyOn(theTerrain, 'seaPenalty')],
  autoEncounterPlan: [
    () => thePlansAndCombatants.autoEncounterPlan,
    () => vi.spyOn(thePlansAndCombatants, 'autoEncounterPlan'),
  ],
  pcCharCombatant: [
    () => thePlansAndCombatants.pcCharCombatant,
    () => vi.spyOn(thePlansAndCombatants, 'pcCharCombatant'),
  ],
  resolvePersonalCombat: [
    () => thePersonalCombat.resolvePersonalCombat,
    () => vi.spyOn(thePersonalCombat, 'resolvePersonalCombat'),
  ],
} as const;
type AFunctionATestStandsIn = keyof typeof THE_FUNCTIONS_A_TEST_STANDS_IN;
/** Runs `body` with each of `names` stood in by a recorder (vi.spyOn on its module, for the body's length) that calls
 *  `instead` for it if given, or the function it stands in for. */
function standIn<T>(
  names: readonly AFunctionATestStandsIn[],
  body: () => T,
  instead: Record<string, Fn> = {},
): [Call[], T] {
  const calls: Call[] = [];
  const spies = names.map((f) => {
    const [itsExport, aSpyOnIt] = THE_FUNCTIONS_A_TEST_STANDS_IN[f];
    const w = itsExport() as unknown as Fn;
    const spy = aSpyOnIt() as unknown as MockInstance<Fn>;
    return spy.mockImplementation((...args: unknown[]) => {
      calls.push({ fn: f, args });
      return (instead[f] ?? w)(...args);
    });
  });
  try {
    return [calls, body()];
  } finally {
    for (const spy of spies) spy.mockRestore();
  }
}
/** What a pass was handed after the world and the bots, or after the computer realms' inputs that stand for
 *  both. */
const afterTheWorldAndTheBots = (args: unknown[]) => (args[0] instanceof Map ? args.slice(1) : args.slice(2));
/** The seats of the computer realms a pass was handed, in order: its set's, or its inputs'. */
const theSeatsHanded = (args: unknown[]) =>
  args[0] instanceof Map ? [...(args[0] as Map<number, unknown>).keys()] : [...(args[1] as Set<number>)];
/** Whether a pass was handed the turn's own world and set of computer realms, or their inputs: by the set's seats in
 *  its order, each carrying the turn's own world. */
const handedTheTurnsOwnWorldAndBots = (args: unknown[], tc: Raw) => {
  if (!(args[0] instanceof Map)) return args[0] === tc['G'] && args[1] === tc['_botPlayerIdx'];
  const inputs = [...(args[0] as Map<number, Raw>)];
  return (
    JSON.stringify(inputs.map(([seat]) => seat)) === JSON.stringify([...(tc['_botPlayerIdx'] as Iterable<number>)]) &&
    // each input stands for the turn's own world: its realm is the turn's own realm's record
    inputs.every(
      ([seat, input]) => (input['realm'] as () => unknown)() === ((tc['G'] as Raw)['players'] as unknown[])[seat],
    )
  );
};
const nothing = () => undefined;
const QUIET = Object.fromEntries(PASSES.map((f) => [f, nothing]));
const playWith = (b: Board, s: Staged) => {
  const resolveTurn = fn('resolveTurn') as (st: string, r: unknown, t: number) => unknown;
  return withCaseDice(engine, LANDS, () =>
    resolveTurn(JSON.stringify(b.G), b.parsedInTheEnginesRealm(rows(b, s)), b.G.turn),
  );
};

// ── Where resolveTurn calls the plan ─────────────────────────────────────────────────────────────────────────────
describe('Where resolveTurn calls it', () => {
  test('once a turn, with the turn’s context and nothing else: after the move pools and before the default to Defend, the passes inside it', () => {
    const b = board(engine, world, 0);
    const s = stageCase(b, { ...NOTHING, stage: () => ({ bots: [1] }) });
    const [calls] = standIn([STAGES[2], PLAN, ...PASSES, STAGES[3], FORECAST], () => playWith(b, s));
    const order = calls.map((c) => c.fn).filter((f) => f !== FORECAST);
    expect(order).toEqual([STAGES[2], PLAN, ...PLAN_ORDER, STAGES[3]]);
    const mine = calls.filter((c) => c.fn === PLAN);
    expect(mine.map((c) => c.args.length)).toEqual([1]);
    expect(mine[0]?.args[0]).toBe(must(calls[0], 'the move pools').args[0]);
  });
  test('the forecast is asked only by the movement pass: with the passes doing nothing, it is never fought', () => {
    const b = board(engine, world, 0);
    const s = stageCase(b, {
      ...NOTHING,
      stage: (bb) => ({ bots: [1], asks: [{ hunter: champion(bb, 1), quarry: weakling(bb, 0) }] }),
    });
    // the movement pass's hook asks the forecast inside the plan's own file, where no stand-in reaches (docs/traps.md):
    // a forecast's fights are told by the mark it sets for them (experience muted), read as each fight begins
    const theFight = thePersonalCombat.resolvePersonalCombat as unknown as Fn;
    const aForecastsFights: unknown[][] = [];
    const [calls] = standIn([FORECAST, 'resolvePersonalCombat'], () => standIn(PASSES, () => playWith(b, s), QUIET), {
      resolvePersonalCombat: (...args: unknown[]) => {
        if ((args[0] as Raw | undefined)?.['_pcSimulating'] === true) aForecastsFights.push(args);
        return theFight(...args);
      },
    });
    expect([calls.filter((c) => c.fn === FORECAST), aForecastsFights]).toEqual([[], []]);
  });
});

// ── What the plan hands the passes ───────────────────────────────────────────────────────────────────────────────
describe('What the plan hands the passes', () => {
  test('each pass, stood in by one that does nothing, is still called in order: the plan doesn’t depend on what a pass does', () => {
    const { tc } = fresh(() => ({ bots: [1, 2] }));
    const [calls] = standIn(PASSES, () => plan(tc), QUIET);
    expect(calls.map((c) => c.fn)).toEqual(PLAN_ORDER);
    expect(calls.every((c) => handedTheTurnsOwnWorldAndBots(c.args, tc))).toBe(true);
  });
  test('the concessions are handed a way to tell the world that writes on the turn’s own log, and the Reckoning the realms’ calls themselves', () => {
    const { tc } = fresh(() => ({ bots: [1] }));
    const [calls] = standIn(PASSES, () => plan(tc), QUIET);
    const third = (f: string) => afterTheWorldAndTheBots(calls.find((c) => c.fn === f)?.args ?? [])[0];
    const A_CONCESSION = { kind: 'a bot realm with no province concedes the game', realmName: 'The Realm of Fenmoor' };
    const lines = (tc['turnLog'] as unknown[]).length;
    (third('runBotConcessions') as Fn)(A_CONCESSION);
    expect((json(tc['turnLog']) as { fact: unknown }[]).slice(lines).map((l) => l.fact)).toEqual([A_CONCESSION]);
    expect(third('runBotReckoning')).toBe(tc['reckoningCalls']);
  });
  test('a pass that writes to what it is handed writes to the turn’s own: the log’s lines and a call added are the turn’s', () => {
    // A line is a fact: one of a kind that holds no values.
    const A_LINE = { kind: "a battle's losses, tallied from its lines" };
    const { tc } = fresh(() => ({ bots: [1] }));
    const lines = (tc['turnLog'] as unknown[]).length;
    standIn(PASSES, () => plan(tc), {
      ...QUIET,
      runBotConcessions: (...args: unknown[]) => {
        (afterTheWorldAndTheBots(args)[0] as Fn)(A_LINE);
      },
      runBotReckoning: (_G: unknown, _set: unknown, calls: unknown) => (calls as Set<number>).add(2),
    });
    expect((json(tc['turnLog']) as { fact: unknown }[]).slice(lines).map((l) => l.fact)).toEqual([A_LINE]);
    expect([...(tc['reckoningCalls'] as Set<number>)]).toEqual([2]);
  });
  test('the duel forecast handed to the movement pass is the top-level one, asked with the turn’s context first and the hunter’s question after it', () => {
    const { tc } = fresh(() => ({ bots: [1] }));
    const [calls] = standIn(PASSES, () => plan(tc), QUIET);
    const hooks = afterTheWorldAndTheBots(
      must(
        calls.find((c) => c.fn === 'runBotMovement'),
        'the movement pass',
      ).args,
    )[0] as Raw;
    // The hook asks the forecast inside the plan's own file, where no stand-in reaches (docs/traps.md): its three helpers
    // are stood in instead (each in another file), and the hook's fights are the forecast's own, asked directly with
    // the turn's context first and the hunter's question after it, call for call: the context each helper is handed,
    // whose copy it is, and how many fights.
    const theFightsOf = (body: () => unknown[]) => {
      let i = 0;
      const [calls, results] = standIn(HELPERS, body, {
        autoEncounterPlan: () => ['ME'],
        pcCharCombatant: (_t: unknown, ch: unknown) => ({ ref: ch, tactics: ['ME'] }),
        resolvePersonalCombat: (_t: unknown, A: unknown, B: unknown) =>
          i++ % 3 === 0 ? { winner: A, aHp: 5 } : { winner: B, aHp: 0 },
      });
      const whose = (c: Call) => (c.fn === 'resolvePersonalCombat' ? (c.args[1] as Raw)['ref'] : c.args[1]) as Raw;
      return { results, calls: calls.map((c) => [c.fn, c.args[0] === tc, whose(c)['name']]) };
    };
    const h = hero(1),
      q = hero(2),
      h2 = hero(3),
      q2 = hero(4);
    const viaTheHook = theFightsOf(() => [(hooks['duelSim'] as Fn)(h, q, 24), (hooks['duelSim'] as Fn)(h2, q2)]);
    const askedDirectly = theFightsOf(() => [forecast(tc, h, q, 24), forecast(tc, h2, q2)]);
    expect(viaTheHook).toEqual(askedDirectly);
    expect([viaTheHook.calls.length, viaTheHook.calls.every(([, context]) => context)]).toEqual([(24 + 20) * 5, true]);
    expect(viaTheHook.calls.slice(0, 2).map(([, , name]) => name)).toEqual(['Hero 1', 'Hero 2']);
  });
  test('the strength figure asks the engine’s terrain and sea figures each time, and multiplies them', () => {
    const { tc } = fresh(() => ({ bots: [1] }));
    const [calls] = standIn(PASSES, () => plan(tc), QUIET);
    const hooks = afterTheWorldAndTheBots(
      must(
        calls.find((c) => c.fn === 'runBotMovement'),
        'the movement pass',
      ).args,
    )[0] as Raw;
    const [asked, got] = standIn(
      ['terrainMod', 'seaPenalty'],
      () => (hooks['terrainMult'] as Fn)('Knights', 'forest'),
      { terrainMod: () => 3, seaPenalty: () => 0.5 },
    );
    expect(got).toBe(1.5);
    expect(asked.map((c) => [c.fn, ...c.args])).toEqual([
      ['terrainMod', 'Knights', 'forest'],
      ['seaPenalty', 'Knights', 'forest'],
    ]);
  });
  test('the plan writes no line of its own and returns nothing', () => {
    const { tc } = fresh(() => ({ bots: [1] }));
    const lines = (tc['turnLog'] as unknown[]).length;
    const [, r] = standIn(PASSES, () => plan(tc), QUIET);
    expect([r, (tc['turnLog'] as unknown[]).length - lines]).toEqual([undefined, 0]);
  });
});

// ── The forecast, called directly ────────────────────────────────────────────────────────────────────────────────
const HELPERS = ['autoEncounterPlan', 'pcCharCombatant', 'resolvePersonalCombat'] as const;
/** The forecast asked of `h` and `q` (`n` fights if given), its three helpers stood in: the engine's own plan is
 *  `auto` (or, by hero id, `autoBy`), a combatant is a record of the copy it was made of, and each fight's result comes
 *  from `results` in turn (a winner of 'A', 'B' or null, and the hunter's HP after). */
const scripted = (
  tc: unknown,
  h: Raw,
  q: Raw,
  n: number | undefined,
  results: [string | null, number][],
  more: { auto?: unknown; fails?: string } = {},
) => {
  let i = 0;
  const instead: Record<string, Fn> = {
    autoEncounterPlan: () => {
      if (more.fails === 'autoEncounterPlan') throw new Error('no plan');
      return more.auto === undefined ? ['ME', 'AR'] : more.auto;
    },
    pcCharCombatant: (_t: unknown, ch: unknown) => {
      if (more.fails === 'pcCharCombatant') throw new Error('no combatant');
      return { ref: ch, tactics: ['XX'] };
    },
    resolvePersonalCombat: (_t: unknown, A: unknown, B: unknown) => {
      const [w, aHp] = must(results[Math.min(i++, results.length - 1)], 'a result');
      return { winner: w === 'A' ? A : w === 'B' ? B : null, aHp };
    },
  };
  return standIn(HELPERS, () => (n === undefined ? forecast(tc, h, q) : forecast(tc, h, q, n)), instead);
};
const hero = (id: number, extra: Raw = {}): Raw => ({
  id,
  name: 'Hero ' + String(id),
  skills: { melee: 3 },
  items: [],
  ...extra,
});

describe('The forecast: how it counts', () => {
  test('the share of fights won, and the share in which the hunter fell without winning', () => {
    const { tc } = fresh(() => ({ bots: [1] }));
    const [, r] = scripted(tc, hero(1), hero(2), 8, [
      ['A', 5],
      ['B', 0],
      ['B', 3],
      [null, -2],
      ['A', 0],
      [null, 4],
      ['B', -1],
      ['A', 7],
    ]);
    expect(r).toEqual({ win: 3 / 8, felled: 3 / 8 });
  });
  test('a fall counts only at no HP left: one HP is no fall, nor is a win at none', () => {
    const { tc } = fresh(() => ({ bots: [1] }));
    const [, r] = scripted(tc, hero(1), hero(2), 4, [
      ['B', 1],
      ['A', 0],
      ['A', -3],
      ['B', 0],
    ]);
    expect(r).toEqual({ win: 2 / 4, felled: 1 / 4 });
  });
  test('twenty fights when not told how many, and when told none', () => {
    const { tc } = fresh(() => ({ bots: [1] }));
    for (const n of [undefined, 0]) {
      const [calls, r] = scripted(tc, hero(1), hero(2), n, [['A', 5]]);
      expect([calls.filter((c) => c.fn === 'resolvePersonalCombat').length, r]).toEqual([20, { win: 1, felled: 0 }]);
    }
  });
  test('it gives the two shares and nothing else', () => {
    const { tc } = fresh(() => ({ bots: [1] }));
    const [, r] = scripted(tc, hero(1), hero(2), 1, [['B', 0]]);
    expect(Object.keys(r as Raw)).toEqual(['win', 'felled']);
  });
});

describe('The forecast: what it hands the helpers', () => {
  test('each fight: the engine’s plan for the hunter’s copy, then the quarry’s copy when it lacks one, then both made combatants, then the fight', () => {
    const { tc } = fresh(() => ({ bots: [1] }));
    const [calls] = scripted(tc, hero(1), hero(2), 2, [['A', 5]]);
    expect(calls.map((c) => [c.fn, (c.args[1] as Raw | undefined)?.['id'] ?? null])).toEqual([
      ['autoEncounterPlan', -1],
      ['autoEncounterPlan', -2],
      ['pcCharCombatant', -1],
      ['pcCharCombatant', -2],
      ['resolvePersonalCombat', null],
      ['autoEncounterPlan', -1],
      ['autoEncounterPlan', -2],
      ['pcCharCombatant', -1],
      ['pcCharCombatant', -2],
      ['resolvePersonalCombat', null],
    ]);
    expect(calls.every((c) => c.args[0] === tc)).toBe(true);
  });
  test('the fight is the hunter’s copy against the quarry’s, to twenty rounds', () => {
    const { tc } = fresh(() => ({ bots: [1] }));
    const [calls] = scripted(tc, hero(1), hero(2), 1, [['A', 5]]);
    const f = must(
      calls.find((c) => c.fn === 'resolvePersonalCombat'),
      'the fight',
    );
    expect([((f.args[1] as Raw)['ref'] as Raw)['id'], ((f.args[2] as Raw)['ref'] as Raw)['id'], f.args[3]]).toEqual([
      -1,
      -2,
      { maxRounds: 20 },
    ]);
  });
  test('the copies carry the engine’s plan as an automatic one, and no record of last fights’ lessons', () => {
    const { tc } = fresh(() => ({ bots: [1] }));
    const [calls] = scripted(tc, hero(1, { _sgLog: { melee: 1 } }), hero(2, { _sgLog: { melee: 2 } }), 1, [['A', 5]]);
    const made = calls.filter((c) => c.fn === 'pcCharCombatant').map((c) => c.args[1] as Raw);
    expect(made.map((m) => [m['encounterPlan'], '_sgLog' in m])).toEqual([
      [{ tactics: ['ME', 'AR'], notes: '', _auto: true }, false],
      [{ tactics: ['ME', 'AR'], notes: '', _auto: true }, false],
    ]);
  });
  test("a rival quarry's copy fights in a world where his realm holds no discoveries, the hunter's realm its own (B-17i1, R-043)", () => {
    const { tc } = fresh(() => ({ bots: [1] }));
    const theRealms = (tc['G'] as Raw)['players'] as Raw[];
    const held = (id: string) => [{ id, name: id, category: 'Military', desc: '', turnDiscovered: 1 }];
    must(theRealms[0], 'realm 0')['discoveries'] = held('sd09');
    must(theRealms[1], 'realm 1')['discoveries'] = held('sd40');
    const [calls] = scripted(tc, hero(1, { player: 1 }), hero(2, { player: 0 }), 1, [['A', 5]]);
    const theDiscoveriesEachHelperSaw = calls.map((c) => {
      const theirs = ((c.args[0] as Raw)['G'] as Raw)['players'] as Raw[];
      return [c.fn, json([theirs[0]?.['discoveries'], theirs[1]?.['discoveries']])];
    });
    expect(theDiscoveriesEachHelperSaw).toEqual(
      ['autoEncounterPlan', 'autoEncounterPlan', 'pcCharCombatant', 'pcCharCombatant', 'resolvePersonalCombat'].map(
        (f) => [f, json([[], held('sd40')])],
      ),
    );
    expect(json(theRealms[0]?.['discoveries']), "the quarry's realm's own list, untouched").toEqual(json(held('sd09')));
  });
  test('a hunter whose realm holds the Loremaster fights a met quarry whose realm holds the discoveries its board listed (B-17av, R-043)', () => {
    const { tc } = fresh(() => ({ bots: [1] }));
    const G = tc['G'] as Raw;
    const theRealms = G['players'] as Raw[];
    const held = (id: string) => [{ id, name: id, category: 'Military', desc: '', turnDiscovered: 1 }];
    must(theRealms[0], 'realm 0')['discoveries'] = held('sd09');
    must(theRealms[1], 'realm 1')['discoveries'] = held('sd40');
    G['turn'] = 6;
    // realm 1's Sage, the world's foremost, makes it the Loremaster's; its crown has met realm 0
    G['characters'] = [
      ...(G['characters'] as Raw[]),
      { ...hero(99, { player: 1, alive: true }), skills: { sage: 50 } },
    ];
    must(theRealms[1], 'realm 1')['_encountered'] = [0];
    (theBotsPlan.theBotsKeepWhatTheLoremastersBoardListedAtTheTurnsEnd as unknown as Fn)({ G, turnLog: [] });
    const [calls] = scripted(tc, hero(1, { player: 1 }), hero(2, { player: 0 }), 1, [['A', 5]]);
    const theDiscoveriesEachHelperSaw = calls.map((c) => {
      const theirs = ((c.args[0] as Raw)['G'] as Raw)['players'] as Raw[];
      return json(theirs[0]?.['discoveries']);
    });
    expect(theDiscoveriesEachHelperSaw).toEqual(calls.map(() => json(held('sd09'))));
  });
  test('a quarry who carries a plan with tactics keeps it; the hunter never does', () => {
    const { tc } = fresh(() => ({ bots: [1] }));
    const own = { tactics: ['AR', 'FL'], notes: 'mine' };
    const [calls] = scripted(tc, hero(1, { encounterPlan: own }), hero(2, { encounterPlan: own }), 1, [['A', 5]]);
    expect(calls.filter((c) => c.fn === 'autoEncounterPlan').map((c) => (c.args[1] as Raw)['id'])).toEqual([-1]);
    const made = calls.filter((c) => c.fn === 'pcCharCombatant').map((c) => (c.args[1] as Raw)['encounterPlan']);
    expect(made).toEqual([{ tactics: ['ME', 'AR'], notes: '', _auto: true }, own]);
  });
  test('the combatants fight to the combat tactics of their plans, in any case and with a spell named; with none, the plain melee', () => {
    const { tc } = fresh(() => ({ bots: [1] }));
    const quarryPlan = { tactics: ['parley', 'Ca:Fireball', 'STEAL', 'arrow', 'MELEE'], notes: '' };
    const [calls] = scripted(tc, hero(1), hero(2, { encounterPlan: quarryPlan }), 1, [['A', 5]], { auto: ['PARLEY'] });
    const f = must(
      calls.find((c) => c.fn === 'resolvePersonalCombat'),
      'the fight',
    );
    expect([(f.args[1] as Raw)['tactics'], (f.args[2] as Raw)['tactics']]).toEqual([
      ['ME'],
      ['Ca:Fireball', 'arrow', 'MELEE'],
    ]);
  });
  test('an engine’s plan of nothing at all is the plain melee', () => {
    const { tc } = fresh(() => ({ bots: [1] }));
    const [calls] = scripted(tc, hero(1), hero(2), 1, [['A', 5]], { auto: null });
    const f = must(
      calls.find((c) => c.fn === 'resolvePersonalCombat'),
      'the fight',
    );
    expect([(f.args[1] as Raw)['tactics'], (f.args[2] as Raw)['tactics']]).toEqual([['ME'], ['ME']]);
  });
  test('every tactic the combat knows is kept, and nothing else', () => {
    const { tc } = fresh(() => ({ bots: [1] }));
    const known = [...COMBAT_ONLY_TACTICS];
    const all = [...known, 'PARLEY', 'STEAL', 'YIELD', 'HIDE', 'XX'];
    const [calls] = scripted(tc, hero(1), hero(2), 1, [['A', 5]], { auto: all });
    const f = must(
      calls.find((c) => c.fn === 'resolvePersonalCombat'),
      'the fight',
    );
    expect((f.args[1] as Raw)['tactics']).toEqual(known);
  });
  test('the copies are the heroes’ own, deep: what a fight does to a copy never reaches the hero', () => {
    const { tc } = fresh(() => ({ bots: [1] }));
    const h = hero(1, { items: [{ name: 'Blade' }], hp: 9 }),
      q = hero(2, { items: [{ name: 'Shield' }], hp: 7 });
    const before = JSON.stringify([h, q]);
    standIn(HELPERS, () => forecast(tc, h, q, 3), {
      autoEncounterPlan: () => ['ME'],
      pcCharCombatant: (_t: unknown, ch: unknown) => {
        const c = ch as Raw;
        (c['items'] as unknown[]).push({ name: 'Taken' });
        c['hp'] = 0;
        (c['skills'] as Raw)['melee'] = 9;
        return { ref: c, tactics: [] };
      },
      resolvePersonalCombat: () => ({ winner: null, aHp: 0 }),
    });
    expect(JSON.stringify([h, q])).toBe(before);
  });
});

describe('The forecast: experience, and a forecast that fails', () => {
  test('experience is muted for every fight and given back as it was, off or on', () => {
    for (const was of [false, true]) {
      const { tc } = fresh(() => ({ bots: [1] }));
      tc['_pcSimulating'] = was;
      const seen: unknown[] = [];
      standIn(HELPERS, () => forecast(tc, hero(1), hero(2), 2), {
        autoEncounterPlan: () => {
          seen.push(tc['_pcSimulating']);
          return ['ME'];
        },
        pcCharCombatant: (_t: unknown, ch: unknown) => ({ ref: ch, tactics: [] }),
        resolvePersonalCombat: () => {
          seen.push(tc['_pcSimulating']);
          return { winner: null, aHp: 3 };
        },
      });
      expect([seen.every((x) => x === true), seen.length, tc['_pcSimulating']]).toEqual([true, 6, was]);
    }
  });
  test.each(['autoEncounterPlan', 'pcCharCombatant', 'resolvePersonalCombat'])(
    'a failure in %s gives no forecast, and experience is given back',
    (where) => {
      for (const was of [false, true]) {
        const { tc } = fresh(() => ({ bots: [1] }));
        tc['_pcSimulating'] = was;
        const warned = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
        const [, r] = standIn(HELPERS, () => forecast(tc, hero(1), hero(2), 3), {
          autoEncounterPlan: () => {
            if (where === 'autoEncounterPlan') throw new Error('x');
            return ['ME'];
          },
          pcCharCombatant: (_t: unknown, ch: unknown) => {
            if (where === 'pcCharCombatant') throw new Error('x');
            return { ref: ch, tactics: [] };
          },
          resolvePersonalCombat: () => {
            throw new Error('x');
          },
        });
        warned.mockRestore();
        expect([r, tc['_pcSimulating']]).toEqual([null, was]);
      }
    },
  );
  test('a hero who can’t be copied gives no forecast, and experience is given back', () => {
    const { tc } = fresh(() => ({ bots: [1] }));
    const h = hero(1);
    h['self'] = h;
    const warned = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      expect([forecast(tc, h, hero(2), 2), tc['_pcSimulating']]).toEqual([null, false]);
    } finally {
      warned.mockRestore();
    }
  });
  test('a forecast that fails is told once a turn, with its error, and a new turn tells it again (B-31’s sweep)', () => {
    const warned = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      const told = (tc: unknown) => {
        const h = hero(1);
        h['self'] = h;
        return [forecast(tc, h, hero(2), 2), forecast(tc, h, hero(2), 2)];
      };
      const first = fresh(() => ({ bots: [1] })).tc;
      expect(told(first), 'no forecast, twice').toEqual([null, null]);
      expect(warned, 'told once in the turn').toHaveBeenCalledTimes(1);
      expect(
        warned.mock.calls[0]?.some((a) => a instanceof Error),
        'with its error',
      ).toBe(true);
      told(fresh(() => ({ bots: [1] })).tc);
      expect(warned, 'told again in the next turn').toHaveBeenCalledTimes(2);
    } finally {
      warned.mockRestore();
    }
  });
  test('a forecast on two real heroes fights for real: the engine’s own combat, on the board', () => {
    const { b, tc } = fresh(() => ({ bots: [1] }));
    const h = champion(b, 1),
      q = weakling(b, 0);
    const r = withCaseDice(engine, LANDS, () => forecast(tc, h, q, 5));
    expect(r).toEqual({ win: 1, felled: 0 });
  });
});

// ── The Spring orders pass: what a host in contact does first ────────────────────────────────────────────────────
// runBotPhaseOne's Spring stage ranks each hero's orders before his first march by urgency: a host in contact with an
// enemy puts Perform Rite ahead of slower orders. It compares the order's key (what the realm
// sends: 'rite'), never the row's name; no game of the matrix makes a test red when it does not.
describe('The Spring orders pass: what a host in contact does first', () => {
  const runBotPhaseOne = fn('runBotPhaseOne');
  const hold = (): Raw => ({ action: 'defend', target: '', extra: '', desc: 'Hold' });
  test.for([['Perform Rite', 'rite']] as const)(
    'a bot host on enemy ground puts its %s ahead of the orders written before it',
    ([, key]) => {
      const { b } = fresh(() => ({ bots: [1] }));
      b.own(b.X, 0); // realm 0's land, and realms 0 and 1 are at war: the host is in contact
      const h = standAHero(b, { player: 1, at: b.X, troops: 1 });
      const orders = b.G.turnOrders as unknown as Record<number, Raw[]>;
      orders[h.id] = [hold(), hold(), { action: key, target: '', extra: '', desc: '' }, hold(), hold()];
      runBotPhaseOne(theInputsOf(b.G, new Set([1])), 'order');
      expect(must(orders[h.id], 'his orders').map((o) => o['action'])).toEqual([
        key,
        'defend',
        'defend',
        'defend',
        'defend',
      ]);
    },
  );
});

// ── The Spring orders pass reads the hero orders' rows ───────────────────────────────────────────────────────────
// The pass compares each order with its row's key (THE_HERO_ORDERS), and keeps the bots' own sets of them: what they
// count as a march (BOT_P1.reloc: no Lightning Advance, which stays put), what keeps an unarmed hero beside
// an enemy host, and what keeps a hero from a feint or a second front. Each case is aimed at one read: a key swapped
// for another kind's turns it red. The matrix's games give the bots no such plans.
describe("The Spring orders pass reads the hero orders' rows (B-06as)", () => {
  const runBotPhaseOne = fn('runBotPhaseOne');
  const botIsFiller = theBotsPhaseOne.botIsFiller as unknown as (o: Raw | null) => boolean;
  const BOT_P1 = theBotsStrategy.BOT_P1;
  const anOrder = (action: string, target = '', extra = '', desc = ''): Raw => ({ action, target, extra, desc });
  const hold = (desc = 'Hold'): Raw => anOrder(THE_HERO_ORDERS.defend.key, '', '', desc);
  const plans = (b: Board) => b.G.turnOrders as unknown as Record<number, Raw[]>;
  const actions = (b: Board, id: number) =>
    must(plans(b)[id], 'his orders').map((o) => `${String(o['action'])}|${String(o['target'])}|${String(o['desc'])}`);
  test("what the bots count as a march: Move, Encounter (Pursue's name today) and Forced March, by the rows' keys; never Lightning Advance, which stays put by the rule", () => {
    expect([...BOT_P1.reloc]).toEqual(['move', 'encounter', 'forced_march']);
    const rows: Readonly<Record<string, { readonly tier: number }>> = THE_HERO_ORDERS;
    expect([...BOT_P1.reloc].filter((k) => rows[k]?.tier !== 1)).toEqual([]);
  });
  test("a filler: a Defend but a Watch, a Practice, an Explore and a Research that teach no one, by the rows' keys", () => {
    expect(
      [
        hold(),
        hold('Watch'),
        anOrder('practice', 'melee'),
        anOrder('explore'),
        anOrder('research'),
        anOrder('rest'),
        anOrder('move', 'dir:NW'),
        null,
      ].map(botIsFiller),
    ).toEqual([true, false, true, true, true, false, false, true]);
  });
  /** A bot host on realm 0's ground, at war with it, so in contact; his plan `before` his own orders. */
  const ranked = (
    order: Raw,
    before: readonly Raw[] = [hold(), hold()],
    more: (b: Board, h: Character) => void = () => undefined,
  ) => {
    const { b } = fresh(() => ({ bots: [1] }));
    b.own(b.X, 0);
    const h = standAHero(b, { player: 1, at: b.X, troops: 1 });
    plans(b)[h.id] = [...before, order, ...[hold(), hold(), hold()]].slice(0, 5);
    more(b, h);
    runBotPhaseOne(theInputsOf(b.G, new Set([1])), 'order');
    return actions(b, h.id);
  };
  test.for([
    ['a cast of Invisibility', anOrder('cast_spell', theNameOfTheSpell('invisibility'))],
    ['a strike: a cast of Curse', anOrder('cast_spell', theNameOfTheSpell('curse'))],
    ['a Challenge', anOrder('challenge')],
    ['a Steal of an item', anOrder('steal', 'item')],
    ['a Recruit for his host', anOrder('recruit', 'Men-at-Arms|1')],
    ['a Pick Up Army', anOrder('pickup_army')],
    ['a summoning: a cast of Elemental Summon', anOrder('cast_spell', theNameOfTheSpell('elemental-summon'))],
    ['guard magic: a cast of Oratory', anOrder('cast_spell', theNameOfTheSpell('oratory'))],
    ['a Feigned Retreat', anOrder('feigned_retreat')],
    ['the Watch', hold('Watch')],
  ] as const)('a bot host in contact puts %s ahead of the orders written before it', ([, order]) => {
    expect(ranked(order)[0]).toBe(`${String(order['action'])}|${String(order['target'])}|${String(order['desc'])}`);
  });
  test('a Lightning Advance written first is no march: a host in contact still puts a Challenge after it ahead', () => {
    expect(ranked(anOrder('challenge'), [anOrder('lightning_advance'), hold()]).slice(0, 2)).toEqual([
      'challenge||',
      'lightning_advance||',
    ]);
  });
  test('a Hire ranks above a Defend, below a Challenge', () => {
    expect(ranked(anOrder('challenge'), [hold(), anOrder('hire')])).toEqual([
      'challenge||',
      'hire||',
      'defend||Hold',
      'defend||Hold',
      'defend||Hold',
    ]);
  });
  test('a Charm on a hero its report shows serving a rival is a strike, whatever he serves now (R-043)', () => {
    const got = ranked(anOrder('cast_spell', theNameOfTheSpell('charm')), [hold(), hold()], (b, h) => {
      const rival = standAHero(b, { player: 0, at: b.X });
      must(plans(b)[h.id]?.[2], 'the Charm')['extra'] = String(rival.id);
      // the world as the last turn ended, kept as the turn does; since, the rival hero has left realm 0's service
      const G: unknown = b.G;
      keepTheWorldTheComputerRealmsPlanFrom(G as GameState, playerView);
      Reflect.set(rival, 'player', null);
    });
    expect(got[0], 'the Charm ahead, as a strike').toMatch(/^cast_spell\|Charm\|/);
  });
  test('a hand-over to a leader of the realm ranks ahead, for a host in contact', () => {
    const got = ranked(anOrder('leave_army', 'all'), [hold(), hold()], (b, h) => {
      const order = must(plans(b)[h.id]?.[2], 'the hand-over');
      order['extra'] = String(
        must((fn('botRoles')(theInputOf(b.G, 1)) as { leaders: number[] }).leaders[0], 'a leader'),
      );
    });
    expect(got[0]).toBe('leave_army|all|');
  });
  test('a Recruit for the garrison of our own ground, with an enemy host there, ranks ahead', () => {
    const { b } = fresh(() => ({ bots: [1] }));
    b.own(b.X, 1);
    standAHero(b, { player: 0, at: b.X, troops: 2 });
    const h = standAHero(b, { player: 1, at: b.X });
    plans(b)[h.id] = [hold(), hold(), anOrder('recruit', 'Men-at-Arms|1,to:garrison'), hold(), hold()];
    runBotPhaseOne(theInputsOf(b.G, new Set([1])), 'order');
    expect(actions(b, h.id)[0]).toBe('recruit|Men-at-Arms|1,to:garrison|');
  });
  /** An unarmed bot hero beside an enemy host, with a way out to our own ground: his plan after the muster stage. */
  const evacuated = (errand: Raw | null, first: Raw = hold()) => {
    const { b } = fresh(() => ({ bots: [1] }));
    b.own(must(b.ring1[0], 'a neighbour'), 1);
    standAHero(b, { player: 0, at: b.X, troops: 2 });
    const h = standAHero(b, { player: 1, at: b.X });
    plans(b)[h.id] = [first, errand ?? hold(), hold(), hold(), hold()];
    runBotPhaseOne(theInputsOf(b.G, new Set([1])), 'muster');
    return actions(b, h.id)[0];
  };
  test('an unarmed hero beside an enemy host, with no errand there, leaves', () => {
    expect(evacuated(null)).toMatch(/^move\|dir:/);
  });
  test.for(['steal', 'spy', 'encounter', 'challenge', 'grand_heist', 'assassinate', 'sabotage'])(
    'an unarmed hero beside an enemy host stays there on purpose for his %s',
    (action) => {
      expect(evacuated(anOrder(action)), action).toBe('defend||Hold');
    },
  );
  test('an unarmed hero beside an enemy host whose first order is a march keeps it', () => {
    expect(evacuated(null, anOrder('move', 'dir:NW', '', 'Scout'))).toBe('move|dir:NW|Scout');
  });
  /** An outmatched bot host beside an enemy host, with a way out to our own ground: his plan after the muster stage. */
  const triaged = (first: Raw) => {
    const { b } = fresh(() => ({ bots: [1] }));
    b.own(must(b.ring1[0], 'a neighbour'), 1);
    standAHero(b, { player: 0, at: b.X, troops: 12 });
    const h = standAHero(b, { player: 1, at: b.X, troops: 1 });
    plans(b)[h.id] = [first, hold(), hold(), hold(), hold()];
    runBotPhaseOne(theInputsOf(b.G, new Set([1])), 'muster');
    return actions(b, h.id)[0];
  };
  test("a rival's host standing in the realm's own province is weighed as the attacker, the realm's own host as its defender", () => {
    const { b } = fresh(() => ({ bots: [1] }));
    [b.X, must(b.ring1[0], 'a neighbour')].forEach((p) => {
      b.own(p, 1);
    });
    const theRivals = standAHero(b, { player: 0, at: b.X, troops: 12 });
    const itsOwn = standAHero(b, { player: 1, at: b.X, troops: 1 });
    plans(b)[itsOwn.id] = [hold(), hold(), hold(), hold(), hold()];
    const weighed = vi.spyOn(theBotsIntel, 'botBattleForce');
    try {
      runBotPhaseOne(theInputsOf(b.G, new Set([1])), 'muster');
      /** The sides the pass weighed the hero's host on: each once, however often it was weighed. */
      const theSidesOf = (h: Character) => [
        ...new Set(
          weighed.mock.calls
            .filter(([, c]) => c?.id === h.id)
            .map(([, , , , opts]) => (opts?.defending ? 'defending' : 'attacking')),
        ),
      ];
      expect({ theRivals: theSidesOf(theRivals), itsOwn: theSidesOf(itsOwn) }).toEqual({
        theRivals: ['attacking'],
        itsOwn: ['defending'],
      });
      expect(actions(b, itsOwn.id)[0], 'outmatched all the same').toMatch(/^move\|dir:\w+\|Withdraw from /);
    } finally {
      weighed.mockRestore();
    }
  });
  test('an outmatched host withdraws, but not when his first order is a march of his own', () => {
    expect([triaged(hold()), triaged(anOrder('move', 'dir:NW', '', 'Scout'))]).toEqual([
      expect.stringMatching(/^move\|dir:\w+\|Withdraw from /),
      'move|dir:NW|Scout',
    ]);
  });
  /** A Master of March's plan after the Spring stage: two attacks, and what he writes between and after them. */
  const marched = (second: Raw, third: Raw) => {
    const { b } = fresh(() => ({ bots: [1] }));
    const g = standAHero(b, { player: 1, at: b.X, troops: 3, skills: { melee: 2, tactical: 2, march: 7, spy: 0 } });
    plans(b)[g.id] = [anOrder('move', 'dir:E', '', 'Attack the first'), second, third, hold(), hold()];
    runBotPhaseOne(theInputsOf(b.G, new Set([1])), 'order');
    return actions(b, g.id).slice(0, 3);
  };
  test('a Master of March forces the march between his two attacks, and no other once he has a Forced March', () => {
    expect([
      marched(anOrder('move', 'dir:E', '', 'March on'), anOrder('move', 'dir:E', '', 'Attack the second')),
      marched(anOrder('move', 'dir:E', '', 'Attack the second'), anOrder('forced_march', 'dir:E', '', 'March on')),
    ]).toEqual([
      [
        'move|dir:E|Attack the first',
        'forced_march|dir:E|Forced March \u2014 March on',
        'move|dir:E|Attack the second',
      ],
      ['move|dir:E|Attack the first', 'move|dir:E|Attack the second', 'forced_march|dir:E|March on'],
    ]);
  });
  /** The same Master of March, his realm seated on the newest weights but for the least attacks he plans a Forced
   *  March between: his first three orders after the Spring stage. */
  const marchedWithTheLeastAttacksAt = (least: number, first: Raw, second: Raw, third: Raw) => {
    const { b } = fresh(() => ({ bots: [1] }));
    const g = standAHero(b, { player: 1, at: b.X, troops: 3, skills: { melee: 2, tactical: 2, march: 7, spy: 0 } });
    plans(b)[g.id] = [first, second, third, hold(), hold()];
    const { weights, overlays } = theSeats.THE_NEWEST_WEIGHTS_OF_THE_BOTS;
    const springPassOrdersAndReach = {
      ...weights.springPassOrdersAndReach,
      theLeastAttacksAGeneralPlansForAForcedMarchBetweenThem: least,
    };
    theSeats.whileTheseSeatsArePlayed(
      new Map([[1, { weights: { ...weights, springPassOrdersAndReach }, overlays }]]),
      () => runBotPhaseOne(theInputsOf(b.G, new Set([1])), 'order'),
    );
    return actions(b, g.id).slice(0, 3);
  };
  test('a Master of March plans a Forced March only between two attacks, whatever the weights file says: with the least at 1, one attack keeps his plan; at 0, no attack keeps it; at 1, two attacks still force the march between them', () => {
    const attack = (which: string) => anOrder('move', 'dir:E', '', `Attack the ${which}`);
    const march = anOrder('move', 'dir:E', '', 'March on');
    expect([
      marchedWithTheLeastAttacksAt(1, attack('first'), march, march),
      marchedWithTheLeastAttacksAt(0, march, march, march),
      marchedWithTheLeastAttacksAt(1, attack('first'), march, attack('second')),
    ]).toEqual([
      ['move|dir:E|Attack the first', 'move|dir:E|March on', 'move|dir:E|March on'],
      ['move|dir:E|March on', 'move|dir:E|March on', 'move|dir:E|March on'],
      ['move|dir:E|Attack the first', 'forced_march|dir:E|Forced March — March on', 'move|dir:E|Attack the second'],
    ]);
  });
  /** A caster of Illusory Magic beside a general's target, with `casts` already in his plan: whether the Spring stage
   *  writes him an Illusory Terrain to soften the target, as it does if his school has a casting to spare. */
  const softened = (casts: readonly Raw[]) => {
    const { b } = fresh(() => ({ bots: [1] }));
    const N = must(b.ring1[0], 'a neighbour');
    b.own(N, 0);
    // the general's realm holds the ground he stands on, so its map shows who holds the target beside it
    b.own(b.X, 1);
    const g = standAHero(b, { player: 1, at: b.X, troops: 3 });
    plans(b)[g.id] = [anOrder('move', String(N.id), '', 'Attack ' + N.name), hold(), hold(), hold(), hold()];
    const m = standAHero(b, { player: 1, at: b.X, skills: { illusory: 1 } });
    plans(b)[m.id] = [...casts, hold(), hold(), hold(), hold(), hold()].slice(0, 5);
    runBotPhaseOne(theInputsOf(b.G, new Set([1])), 'order');
    return actions(b, m.id).some((o) => o.startsWith(`cast_spell|${theNameOfTheSpell('illusory-terrain')}|`));
  };
  test("a caster softens a general's target unless his school's castings this turn are spent", () => {
    const invisibility = anOrder('cast_spell', theNameOfTheSpell('invisibility'), '', 'Cloak');
    expect([softened([]), softened([invisibility])]).toEqual([true, false]);
  });
});

// ── Properties ───────────────────────────────────────────────────────────────────────────────────────────────────
describe('Properties of the plan and the forecast', () => {
  test('a forecast leaves any two heroes as they were, writes no line, gives experience back, and gives two shares of its fights that together are at most all of them', () => {
    const b = board(engine, world, 0);
    const s = stageCase(b, { ...NOTHING, stage: () => ({ bots: [1] }) });
    const tc = ready(b, s);
    const raw = (c: Character) => c as unknown as Raw;
    fc.assert(
      fc.property(
        fc.record({
          melee: fc.integer({ min: 0, max: 9 }),
          archery: fc.integer({ min: 0, max: 9 }),
          hp: fc.integer({ min: 1, max: 40 }),
          temper: fc.constantFrom('Brave', 'Cautious', 'Berserker', 'Coward'),
        }),
        fc.record({
          melee: fc.integer({ min: 0, max: 9 }),
          archery: fc.integer({ min: 0, max: 9 }),
          hp: fc.integer({ min: 1, max: 40 }),
          temper: fc.constantFrom('Brave', 'Cautious', 'Berserker', 'Coward'),
        }),
        fc.integer({ min: 1, max: 5 }),
        fc.boolean(),
        fc.double({ min: 0, max: 0.99999, noNaN: true }),
        (x, y, n, muted, die) => {
          const h = fighter(b, 1, { melee: x.melee, archery: x.archery }, x.hp),
            q = fighter(b, 0, { melee: y.melee, archery: y.archery }, y.hp);
          raw(h)['temper'] = x.temper;
          raw(q)['temper'] = y.temper;
          tc['_pcSimulating'] = muted;
          const before = JSON.stringify([h, q]);
          const lines = (tc['turnLog'] as unknown[]).length;
          const r = withCaseDice(engine, { roll: Math.floor(die * 100) + 1, die }, () => forecast(tc, h, q, n)) as {
            win: number;
            felled: number;
          };
          const whole = (v: number) => Math.abs(v * n - Math.round(v * n)) < 1e-9;
          expect(JSON.stringify([h, q])).toBe(before);
          expect((tc['turnLog'] as unknown[]).length).toBe(lines);
          expect(tc['_pcSimulating']).toBe(muted);
          expect(Object.keys(r)).toEqual(['win', 'felled']);
          expect([whole(r.win), whole(r.felled), r.win >= 0, r.felled >= 0, r.win + r.felled <= 1 + 1e-9]).toEqual([
            true,
            true,
            true,
            true,
            true,
          ]);
        },
      ),
      { seed: SEED, numRuns: 60 },
    );
  });
  test('for any bot realms, every pass is handed exactly those, the turn’s own world and set, in the plan’s order', () => {
    fc.assert(
      fc.property(fc.subarray([0, 1, 2]), (bots) => {
        const { tc } = fresh(() => ({ bots }));
        const [calls] = standIn(PASSES, () => plan(tc), QUIET);
        expect(calls.map((c) => c.fn)).toEqual(PLAN_ORDER);
        expect(calls.map((c) => theSeatsHanded(c.args))).toEqual(PLAN_ORDER.map(() => bots));
        expect(calls.every((c) => handedTheTurnsOwnWorldAndBots(c.args, tc))).toBe(true);
      }),
      { seed: SEED, numRuns: 20 },
    );
  });
});

// The intel's and the setup's lines no matrix game reaches: a game's slot and setup read by the GM's
// page, a realm's name drawn from a pool all used, the alignments' spread for humans, and the intel, the guesses and the
// estimates on a world that lacks a list or a field.
describe('The intel and the setup on what no matrix game hands them', () => {
  const json = (v: unknown) => JSON.stringify(v);
  const thrown = (f: () => unknown) => {
    try {
      f();
      return 'no error';
    } catch (e) {
      return String(e).split(':')[0];
    }
  };
  test("a slot is a bot's with no user and a report that says so, as JSON or parsed, or with no report at all", () => {
    const isBotRow = fn('isBotRow');
    const slots = [
      null,
      0,
      { user_id: 'u1', turn_report: { isBot: true } },
      { user_id: null },
      { user_id: null, turn_report: '{"isBot":true}' },
      { user_id: null, turn_report: { isBot: true } },
      { user_id: null, turn_report: '{"isBot":1}' },
      { user_id: null, turn_report: 'not JSON' },
      { user_id: null, turn_report: null },
      { user_id: null, turn_report: 5 },
      { turn_report: 'null' },
    ];
    expect(slots.map((p) => isBotRow(p))).toEqual([
      false,
      false,
      false,
      true,
      true,
      true,
      false,
      false,
      false,
      false,
      false,
    ]);
  });
  test("a game's bots and its visibility, from its settings or from its setup's game state, JSON or parsed", () => {
    const botConfigFor = fn('botConfigFor');
    const gameVisibility = fn('gameVisibility');
    const games = [
      { max_players: 4, meta: json({ v: 1, botCount: '2' }), game_state: { allBot: true } },
      { max_players: 4, game_state: json({ botCount: 9 }) },
      { max_players: 4, game_state: { allBot: true } },
      { game_state: { botCount: 2 } },
      { max_players: 4, game_state: 'not JSON' },
      { max_players: 4, game_state: 0 },
      { max_players: 4 },
      { max_players: 0, game_state: { botCount: 3 } },
      { max_players: 4, game_state: { botCount: '3 bots' } },
      { max_players: 4, game_state: { visibility: 'private', invited: ['Ysolde'] } },
      { max_players: 4, game_state: { visibility: 'private', invited: 'Ysolde' } },
      { max_players: 4, game_state: { invited: ['Ysolde'] } },
      { max_players: 4, meta: { v: 1, visibility: 'private', invited: ['Corwin'] } },
      { max_players: 4, game_state: json({ visibility: 'private', invited: ['Ysolde'] }) },
    ];
    expect(json(games.map((g) => [botConfigFor(g), gameVisibility(g)]))).toBe(
      json([
        [
          { botCount: 2, allBot: false },
          { private: false, invited: [] },
        ],
        [
          { botCount: 4, allBot: false },
          { private: false, invited: [] },
        ],
        [
          { botCount: 4, allBot: true },
          { private: false, invited: [] },
        ],
        [
          { botCount: 0, allBot: false },
          { private: false, invited: [] },
        ],
        [
          { botCount: 0, allBot: false },
          { private: false, invited: [] },
        ],
        [
          { botCount: 0, allBot: false },
          { private: false, invited: [] },
        ],
        [
          { botCount: 0, allBot: false },
          { private: false, invited: [] },
        ],
        [
          { botCount: 0, allBot: false },
          { private: false, invited: [] },
        ],
        [
          { botCount: 3, allBot: false },
          { private: false, invited: [] },
        ],
        [
          { botCount: 0, allBot: false },
          { private: true, invited: ['Ysolde'] },
        ],
        [
          { botCount: 0, allBot: false },
          { private: true, invited: [] },
        ],
        [
          { botCount: 0, allBot: false },
          { private: false, invited: [] },
        ],
        [
          { botCount: 0, allBot: false },
          { private: true, invited: ['Corwin'] },
        ],
        [
          { botCount: 0, allBot: false },
          { private: true, invited: ['Ysolde'] },
        ],
      ]),
    );
    // a setup whose game state is JSON's null is read as JavaScript reads a field of null
    expect([
      thrown(() => botConfigFor({ game_state: 'null' })),
      thrown(() => gameVisibility({ game_state: 'null' })),
    ]).toEqual(['TypeError', 'TypeError']);
  });
  test("a bot realm's name: its creed's and race's list, a realm of none's for a creed and race of none, each name once, then a numeral", () => {
    const botKingdomName = fn('botKingdomName');
    const names = THE_COMPUTER_REALMS_NAMES_BY_CREED_AND_RACE;
    const pool = names.Neutral.Human.slice();
    const used = [..._usedBotKingdomNames];
    _usedBotKingdomNames.clear();
    const named = pool.map(() => botKingdomName('Nonesuch', 'Nonesuch') as string);
    const more = [botKingdomName('Nonesuch', 'Nonesuch'), botKingdomName('Nonesuch', 'Nonesuch')] as string[];
    const anElf = botKingdomName('Druidic', 'Elven') as string;
    _usedBotKingdomNames.clear();
    used.forEach((n) => _usedBotKingdomNames.add(n));
    expect([...named].sort()).toEqual([...pool].sort());
    expect(more.map((n) => / (II|III)$/.test(n) && pool.includes(n.replace(/ (II|III)$/, '')))).toEqual([true, true]);
    expect(more[0]).not.toBe(more[1]);
    expect(names.Druidic.Elven).toContain(anElf);
  });
  test('the alignments: an unused one first, never a second Divine or Undead, the fewest taken among ties', () => {
    const pick = fn('pickBotAlignment');
    const all = ['Divine', 'Good', 'Druidic', 'Neutral', 'Pagan', 'Evil', 'Undead'];
    const counts = (n: number, but: Record<string, number> = {}) =>
      Object.fromEntries(all.map((a) => [a, but[a] ?? n]));
    expect(pick(counts(1, { Undead: 0 }))).toBe('Undead');
    expect(pick(counts(1, { Divine: 0 }))).toBe('Divine');
    const many = Array.from({ length: 30 }, () => pick(counts(1, { Good: 2 })) as string);
    expect([...new Set(many)].every((a) => ['Druidic', 'Neutral', 'Pagan', 'Evil'].includes(a))).toBe(true);
    expect(all).toContain(pick({}));
  });
  test("the alignments for humans: the least-held first, a lone Divine met by Undead, then each human's shorter column", () => {
    const balanced = fn('pickBotAlignmentBalanced');
    const friendsOfGood = ['Divine', 'Good', 'Druidic'];
    const picks = (taken: object, humans: unknown, friends: unknown, foes: unknown) =>
      [...new Set(Array.from({ length: 30 }, () => balanced(taken, humans, friends, foes, 2) as string))].sort();
    expect(picks({}, ['Good'], [1], [0])).toEqual(['Evil', 'Neutral', 'Pagan', 'Undead']);
    expect(picks({}, ['Good'], [], [5])).toEqual(['Divine', 'Druidic', 'Good']);
    // a realm is Divine and none Undead: the next computer realm is Undead, whatever the columns (R-522)
    expect(picks({ Divine: 1 }, ['Good'], [0], [1])).toEqual(['Undead']);
    expect(picks({ Good: 1 }, ['Good'], [0], [1])).toEqual(['Divine', 'Druidic']);
    expect(picks({ Divine: 0 }, ['Good'], [0], [1])).toEqual(['Divine', 'Druidic', 'Good']);
    expect(friendsOfGood).toContain(picks({}, ['Good'], [0], [1])[0]);
    // no human: the plain spread
    expect(
      picks(
        Object.fromEntries(['Divine', 'Good', 'Druidic', 'Neutral', 'Pagan', 'Evil'].map((a) => [a, 1])),
        [],
        [],
        [],
      ),
    ).toEqual(['Undead']);
    expect(picks({ Undead: 1, Divine: 1, Good: 1, Druidic: 1, Neutral: 1, Pagan: 1 }, null, [], [])).toEqual(['Evil']);
  });
  test("the bots' setups beside humans: their seats after the humans', no second Divine or Undead", () => {
    const setups = fn('generateBotSetups');
    const bots = setups([{ alignment: 'Divine' }, { alignment: 'Undead' }, {}, { alignment: null }], 3, 4) as {
      id: number;
      isBot: boolean;
      alignment: string;
      race: string;
      temper: string;
      skills: object;
    }[];
    const builds = BOT_SKILL_BUILD as Record<string, object>;
    expect(bots.map((b) => [b.id, b.isBot])).toEqual([
      [4, true],
      [5, true],
      [6, true],
    ]);
    expect(bots.some((b) => b.alignment === 'Divine' || b.alignment === 'Undead')).toBe(false);
    expect(bots.every((b) => json(b.skills) === json(builds[b.alignment]))).toBe(true);
    expect(bots.every((b) => ['Human', 'Elven', 'Dwarven', 'Orcish'].includes(b.race))).toBe(true);
    expect(bots.every((b) => ['Berserk', 'Brave', 'Cautious', 'Cowardly'].includes(b.temper))).toBe(true);
    const alignDistP = fn('alignDistP');
    for (let k = 0; k < 10; k++) {
      const two = setups([{ alignment: 'Good' }], 2, 1) as { alignment: string }[];
      expect(two.map((b) => Number(alignDistP(b.alignment, 'Good')) <= 1).sort()).toEqual([false, true]);
    }
    expect((setups(null, 2, 0) as unknown[]).length).toBe(2);
    // a gap among the humans' setups is read as JavaScript reads a field of null
    expect(thrown(() => setups([null], 1, 0))).toBe('TypeError');
  });
  test('the weights for a game: the hard ones for any difficulty, none or no realm; the realm’s alignment and race overlays', () => {
    const botTuning = fn('botTuning');
    const hard = json(botTuning(null, null));
    expect([
      json(botTuning(theInputOf({ botDifficulty: 'easy', players: [] }, 0), 0)),
      json(botTuning(theInputOf({ botDifficulty: '', players: [] }, 0), 0)),
      json(botTuning(theInputOf({ botDifficulty: 'nightmare', players: [] }, 0), null)),
      json(botTuning(theInputOf({ botDifficulty: 'hard' }, 0), 0)),
    ]).toEqual([hard, hard, hard, hard]);
    const T = (pl: object) =>
      botTuning(theInputOf({ botDifficulty: 'hard', players: [pl] }, 0), 0) as Record<string, number>;
    const h = JSON.parse(hard) as Record<string, number>;
    expect(T({ alignment: 'Divine', consecratedProvIds: [3] })['kingAttackMargin']).toBeCloseTo(
      Number(h['kingAttackMargin']) * 0.9,
      12,
    );
    expect(T({ alignment: 'Divine', consecratedProvIds: [] })['kingAttackMargin']).toBe(h['kingAttackMargin']);
  });
  test('a step to a neighbour in a seventh direction, and a gap among the units an estimate counts, throw as the reads did', () => {
    const G = { world: { cols: 4, rows: 4, provinces: [] } };
    expect(thrown(() => fn('botTheNeighbourOnTheMap')(theInputOf(G, 0), { row: 1, col: 1 }, 6))).toBe('TypeError');
    expect(thrown(() => fn('botForceStrength')([{ type: 'Free Lances', quality: 'Average' }, null]))).toBe('TypeError');
    expect(fn('botForceStrength')(null)).toBe(0);
  });
  test('on a world that lacks its lists: the intel knows nothing, the guesses and estimates count none', () => {
    const G = { turn: 3, world: { cols: 2, rows: 1 } };
    const intel = fn('botIntel')(theInputOf(G, 0), 0) as Record<string, unknown>;
    expect(
      ['owned', 'occupied', 'spied', 'sight', 'border', 'remembered', 'visited', 'known'].map(
        (k) => (intel[k] as Set<number>).size,
      ),
    ).toEqual([0, 0, 0, 0, 0, 0, 0, 0]);
    expect(json([intel['mem'], intel['graves']])).toBe('[{},{}]');
    const c = { id: 9, player: 0, alive: true, race: 'Human' };
    expect([
      fn('botVisibleCharsIn')(theInputOf(G, 0), 0, { id: 0 }),
      fn('botKnownFeatures')(theInputOf(G, 0), undefined),
      fn('botKnownSkills')(theInputOf(G, 0), 0, { id: 7, player: 1 }),
      fn('botKnownSkills')(theInputOf(G, 0), 0, { id: 7, player: 0 }),
      fn('botEffForce')(theInputOf(G, 0), c, null),
      fn('botBattleForce')(theInputOf(G, 0), c, null, 'plains', null),
      fn('botDruidShortfall')(theInputOf(G, 0), c, null),
      fn('botFervourMult')(theInputOf(G, 0), c, [], false),
      fn('theStrengthOfACompanyAfterItsKinTheGroundAndItsRaceGiftsAsTheBotsWeighIt')(
        theInputOf(G, 0),
        null,
        { type: 'Free Lances' },
        1,
        1,
        null,
        false,
        null,
      ),
      fn('botStallTurns')(theInputOf(G, 0)),
      fn('botMarginFor')(theInputOf(G, 0), { isKing: true }, { kingAttackMargin: 2, heroAttackMargin: 1 }),
      fn('botAlignOf')(theInputOf(G, 0), 0),
      fn('botConceded')(G, 0),
      fn('botRelationRaw')(theInputOf(G, 0), 0, 1),
      fn('botNoteLand')(theInputOf(G, 0)),
    ]).toEqual([[], [], null, {}, 0, 0, 0, 1, 1, 0, 2, 'Neutral', false, 'neutral', undefined]);
    // a hero of none, a fallen one, and one standing where the world lists no province (the sight's read throws: the
    // intel's own sight answers)
    const seesChar = fn('botSeesChar');
    expect([
      seesChar(theInputOf(G, 0), 0, null),
      seesChar(theInputOf(G, 0), 0, { alive: false, player: 0 }),
      seesChar(theInputOf(G, 0), 0, { alive: true, player: 0 }),
      seesChar(theInputOf(G, 0), 0, { alive: true, player: 1, location: 0 }),
    ]).toEqual([false, false, true, false]);
    const prov = {};
    fn('markProvinceCombat')(prov, null);
    expect(json(prov)).toBe('{"_combatPlayersThisTurn":[]}');
  });
  test("a rival hero cloaked last turn is out of the bot's sight as its realm's report left him; one cloaked the turn before is seen (B-17g, R-043)", () => {
    // The bots plan turn 3 from the save made at the end of turn 2: an Invisibility cast in turn 2 is stamped 2 there
    // (the reports raise it to 3 only after the save), and the realm's report of turn 2 doesn't list him.
    const rival = (invisTurn: number) => ({
      id: 10 + invisTurn,
      player: 1,
      alive: true,
      location: 0,
      _invisTurn: invisTurn,
      armies: [],
    });
    const G = {
      turn: 3,
      world: { cols: 1, rows: 1, provinces: [{ id: 0, row: 0, col: 0, owner: 0, terrain: 'plains', tax: 3 }] },
      players: [{}, {}],
      characters: [{ id: 1, player: 0, alive: true, location: 0, armies: [] }, rival(2), rival(1)],
    };
    const seesChar = fn('botSeesChar');
    expect([seesChar(theInputOf(G, 0), 0, rival(2)), seesChar(theInputOf(G, 0), 0, rival(1))]).toEqual([false, true]);
  });
  test("a war declared without warning on a bot this turn isn't in its plan's reads until the next turn; the declarer's own war is (B-17h2, R-043)", () => {
    // Realm 1 (Evil) declares war on realms 0 and 2 (bots) with this turn's orders, and realm 2 (Good) on realm 1; the
    // bots' diplomacy call runs, then the Evil war is put in force before the plan (each pair set to war, as the
    // turn does). Realms 0 and 2 learn of it only from their report at the turn's end, so their plans read the pairs as
    // the turn began (realm 2's own war, of a creed that warns, isn't in force yet); realm 1 knows its own war.
    const relations: Record<string, string> = {
      '0-1': THE_STATES_TWO_REALMS_STAND_IN.neutral,
      '1-2': THE_STATES_TWO_REALMS_STAND_IN.neutral,
    };
    const G = {
      turn: 5,
      world: { cols: 1, rows: 1, provinces: [{ id: 0, row: 0, col: 0, owner: 0, terrain: 'plains', tax: 3 }] },
      players: [{ alignment: 'Good' }, { alignment: 'Evil' }, { alignment: 'Good' }],
      characters: [],
      relations,
    };
    const war = THE_STATES_TWO_REALMS_STAND_IN.atWar;
    const diploDeclarations: Raw = { 1: { 0: war, 2: war }, 2: { 1: war } };
    const tc = { G, diploDeclarations, _botPlayerIdx: new Set<number>(), _botEncounteredAtStart: {} };
    // the world as the turn loads it, kept before anything changes it, as the turn keeps it (its realms' views, F-5)
    theEnginesKeptWorldFile.keepTheWorldTheComputerRealmsPlanFrom(
      G as unknown as GameState,
      theEnginesSightFile.playerView,
    );
    const diplomacy = fn('botDiplomacyTreatsAndWarsByAlignmentTheGrudgeAndAReckoningClaim');
    diplomacy(tc);
    relations['0-1'] = war;
    relations['1-2'] = war;
    diplomacy(tc); // the same turn's state seen again: the first keep stands
    const relation = (g: Raw, a: number, b: number) => fn('botRelationRaw')(theInputTheEnginesModulesMake(g, a), a, b);
    expect([
      relation(G, 0, 1),
      relation(G, 2, 1),
      relation(G, 1, 0),
      relation(G, 1, 2),
      fn('botHasMetPlayers')(theInputTheEnginesModulesMake(G, 0)),
    ]).toEqual([THE_STATES_TWO_REALMS_STAND_IN.neutral, THE_STATES_TWO_REALMS_STAND_IN.neutral, war, war, false]);
    // the next turn's plan reads the war, from the report of the turn it was declared in
    G.turn = 6;
    expect([relation(G, 0, 1), relation(G, 2, 1)]).toEqual([war, war]);
  });
  test("a rival's heroes lurking in a bot's own province are seen as at the turn's start, though the rival's war without warning has acted since (B-17h2, R-043)", () => {
    // Realm 1 (Evil) declares war on realm 0 (a bot) without warning; the bots' diplomacy call keeps the relations, then
    // the pair is set to war. Twenty of realm 1's heroes (Spy 5, no troops) stand in realm 0's own province, with none
    // of realm 0's heroes there: at peace, a rival's hero on its ground is seen; at war, each would face the spotting
    // roll (Spy 5 against the 25% floor), and most would slip by. Realm 0 learns of the war only from its report, so
    // its plan sees all twenty.
    const war = THE_STATES_TWO_REALMS_STAND_IN.atWar;
    const relations: Record<string, string> = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.neutral };
    const lurkers = Array.from({ length: 20 }, (_, i) => ({
      id: 10 + i,
      player: 1,
      alive: true,
      location: 0,
      armies: [],
      skills: { spy: 5 },
    }));
    const G = {
      turn: 5,
      world: { cols: 1, rows: 1, provinces: [{ id: 0, row: 0, col: 0, owner: 0, terrain: 'plains', tax: 3 }] },
      players: [{ alignment: 'Good' }, { alignment: 'Evil' }],
      characters: lurkers,
      relations,
    };
    const tc = {
      G,
      diploDeclarations: { 1: { 0: war } },
      _botPlayerIdx: new Set<number>(),
      _botEncounteredAtStart: {},
    };
    // the world as the turn loads it, kept before anything changes it, as the turn keeps it (its realms' views, F-5)
    theEnginesKeptWorldFile.keepTheWorldTheComputerRealmsPlanFrom(
      G as unknown as GameState,
      theEnginesSightFile.playerView,
    );
    fn('botDiplomacyTreatsAndWarsByAlignmentTheGrudgeAndAReckoningClaim')(tc);
    relations['0-1'] = war;
    const seesChar = fn('botSeesChar');
    expect(
      lurkers.filter((c) => seesChar(theInputTheEnginesModulesMake(G, 0), 0, c) !== true).map((c) => c.id),
    ).toEqual([]);
  });
  test("the plan's Reckoning counts in a bot's bloc an ally of the turn's start whom a war without warning broke this turn (B-17h2, R-043)", () => {
    // Realm 1 (a bot, Good) is allied with realm 0 (Evil) as the turn begins; realm 0 breaks the alliance into war
    // without warning. The bots' diplomacy call keeps the relations, then the pair is set to war before the plan. Realm
    // 1 learns of the war only from its report, so the Reckoning's call weighs its bloc with realm 0 in it; realm 2 (a
    // bot) has no ally either way.
    const war = THE_STATES_TWO_REALMS_STAND_IN.atWar;
    const { tc } = fresh(() => ({ bots: [1, 2] }));
    const G = tc['G'] as { relations: Record<string, string>; players: Raw[]; turn: number };
    G.turn += 1; // a turn the staging's own diplomacy call hasn't kept
    G.players.forEach((p, i) => {
      p['alignment'] = i === 0 ? 'Evil' : 'Good';
    });
    G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.allied };
    tc['diploDeclarations'] = { 0: { 1: war } };
    fn('botDiplomacyTreatsAndWarsByAlignmentTheGrudgeAndAReckoningClaim')(tc);
    G.relations['0-1'] = war;
    const blocs: [number, number[]][] = [];
    standIn(PASSES, () => plan(tc), {
      ...QUIET,
      runBotReckoning: (world: unknown, set: unknown) => {
        for (const pi of set as Set<number>)
          blocs.push([
            pi,
            [...theReckoning.alliedBloc(world as Parameters<typeof theReckoning.alliedBloc>[0], pi)].sort(),
          ]);
      },
    });
    expect(blocs).toEqual([
      [1, [0, 1]],
      [2, [2]],
    ]);
  });
  test("the plan's Reckoning weighs each computer realm's bloc on its own world: a war without warning declared on an ally this turn leaves both blocs whole (B-17cg, R-305)", () => {
    // Realms 1 (a bot, Good) and 2 (a bot, Evil) are allied as the turn begins, and so are realms 0 and 1. Realm 2
    // declares war without warning on its ally realm 1 this turn: the turn doesn't put it in force (R-305: it only
    // breaks the alliance, at the turn's end), so each realm's own world still holds that alliance: realm 1's bloc
    // holds all three, realm 2's itself and realm 1 (no card shows it the alliance of realms 0 and 1).
    const war = THE_STATES_TWO_REALMS_STAND_IN.atWar;
    const allied = THE_STATES_TWO_REALMS_STAND_IN.allied;
    const { tc } = fresh(() => ({ bots: [1, 2] }));
    const G = tc['G'] as { relations: Record<string, string>; players: Raw[]; turn: number };
    G.turn += 1; // a turn the staging's own diplomacy call hasn't kept
    G.players.forEach((p, i) => {
      p['alignment'] = i === 2 ? 'Evil' : 'Good';
    });
    G.relations = { '0-1': allied, '1-2': allied };
    const declarations: Record<number, Record<string, string>> = {};
    tc['diploDeclarations'] = declarations;
    fn('botDiplomacyTreatsAndWarsByAlignmentTheGrudgeAndAReckoningClaim')(tc);
    declarations[2] = { ...declarations[2], 1: war };
    const blocs: [number, number[]][] = [];
    standIn(PASSES, () => plan(tc), {
      ...QUIET,
      runBotReckoning: (world: unknown, set: unknown) => {
        for (const pi of set as Set<number>)
          blocs.push([
            pi,
            [...theReckoning.alliedBloc(world as Parameters<typeof theReckoning.alliedBloc>[0], pi)].sort(),
          ]);
      },
    });
    expect(blocs, "each realm's bloc on its own world").toEqual([
      [1, [0, 1, 2]],
      [2, [1, 2]],
    ]);
  });
  test("a realm's own ground and its memory with no units listed, a walked province with no guard or defenders listed, a spy's report with no turn", () => {
    const G = {
      turn: 3,
      world: {
        cols: 3,
        rows: 1,
        provinces: [
          { id: 0, row: 0, col: 0, owner: 0, terrain: 'plains', tax: 3, visitedBy: [0] },
          { id: 1, row: 0, col: 1, owner: null, terrain: 'forest', tax: 2 },
          { id: 2, row: 0, col: 2, owner: null, terrain: 'hills', tax: 5, visitedBy: [0] },
        ],
      },
      players: [
        {
          _provMemory: { 2: { terrain: 'hills', owner: null, tax: 5 } },
          _spiedHeroSkills: { 7: { skills: { melee: 4 } }, 8: {} },
          _graveIntel: { 2: { turn: 1 } },
        },
      ],
      characters: [],
    };
    const belief = fn('botBelief');
    expect(
      json([belief(theInputOf(G, 0), 0, G.world.provinces[0]), belief(theInputOf(G, 0), 0, G.world.provinces[2])]),
    ).toBe(
      json([
        { id: 0, row: 0, col: 0, terrain: 'plains', owner: 0, tax: 3, armyTypes: [], live: true },
        { id: 2, row: 0, col: 2, terrain: 'hills', owner: null, tax: 5, armyTypes: [], live: true },
      ]),
    );
    expect(fn('botGuessDefence')(theInputOf(G, 0), 0, G.world.provinces[2])).toBe(0);
    expect(fn('botTargetDefence')(theInputOf(G, 0), G.world.provinces[0])).toBe(0);
    expect([
      fn('botKnownSkills')(theInputOf(G, 0), 0, { id: 7, player: 1 }),
      fn('botKnownSkills')(theInputOf(G, 0), 0, { id: 8, player: 1 }),
    ]).toEqual([{ melee: 4 }, {}]);
    expect([fn('botKnowsGraves')(theInputOf(G, 0), 2), fn('botKnowsGraves')(theInputOf(G, 0), 1)]).toEqual([
      true,
      false,
    ]);
  });

  test("ground beyond the border known from memory alone, a walked province's guard listed nowhere, a seen hero of no realm with no units", () => {
    const prov = (id: number, more: object = {}) => ({
      id,
      row: 0,
      col: id,
      owner: null,
      terrain: 'plains',
      tax: 2,
      ...more,
    });
    const world = (provinces: object[]) => ({ cols: 5, rows: 1, provinces });
    // realm 0 holds column 0: columns 1 and 4 are its border, column 3 it remembers only
    const G = {
      turn: 4,
      world: world([prov(0, { owner: 0 }), prov(1), prov(2), prov(3), prov(4)]),
      players: [{ _provMemory: { 3: { terrain: 'hills', owner: 1, tax: 6 } } }],
      characters: [],
    };
    expect(json(fn('botBelief')(theInputOf(G, 0), 0, G.world.provinces[3]))).toBe(
      json({ id: 3, row: 0, col: 3, terrain: 'hills', owner: 1, tax: 6, armyTypes: [], live: false }),
    );
    // a walked neutral province whose guard the world doesn't list, or lists with no units: its defenders are counted
    const walked = prov(1, {
      visitedBy: [0],
      characters: [2],
      neutralDefenders: [{ type: 'Free Lances' }, { type: 'Free Lances' }],
    });
    const guess = fn('botGuessDefence');
    const noHeroes = { ...G, characters: undefined, world: world([prov(0, { owner: 0 }), walked]) };
    const aGuardOfNone = {
      ...G,
      characters: [{ id: 2, alive: true, player: null }],
      world: world([prov(0, { owner: 0 }), walked]),
    };
    expect([guess(theInputOf(noHeroes, 0), 0, walked), guess(theInputOf(aGuardOfNone, 0), 0, walked)]).toEqual([
      15, 15,
    ]);
    // a neutral province one of the realm's heroes stands in, beside a hero of no realm with no units listed and no
    // defenders listed: its view, made on the spot (F-5), lists no defenders of its own there (seen, not spied), so
    // they are guessed, as on unseen land (R-043)
    const seen = {
      turn: 4,
      world: world([prov(0, { owner: 0 }), prov(1)]),
      players: [{}],
      characters: [
        { id: 1, player: 0, alive: true, location: 1 },
        { id: 2, player: null, alive: true, location: 1 },
      ],
    };
    expect(fn('botTargetDefence')(theInputOf(seen, 0), seen.world.provinces[1])).toBe(11.25);
    // the land counted on a world that lists no provinces
    const noLand = { turn: 2, world: {}, players: [{}] };
    fn('botNoteLand')(theInputOf(noLand, 0));
    expect(json(noLand.players[0])).toBe('{"_botLandPrev":0,"_botLandSeenTurn":2}');
    // a spy's report read on a state with no turn
    expect(
      fn('botKnownSkills')(
        theInputOf({ players: [{ _spiedHeroSkills: { 7: { turn: 1, skills: { melee: 2 } } } }] }, 0),
        0,
        {
          id: 7,
          player: 1,
        },
      ),
    ).toEqual({
      melee: 2,
    });
  });
  test("the alignments for humans whose foes' column is shorter than the list, and humans of no alignment or an empty one", () => {
    const balanced = fn('pickBotAlignmentBalanced');
    const picks = [...new Set(Array.from({ length: 30 }, () => balanced({}, ['Good'], [5], [], 2) as string))].sort();
    expect(picks).toEqual(['Evil', 'Neutral', 'Pagan', 'Undead']);
    const setups = fn('generateBotSetups');
    const alignDistP = fn('alignDistP');
    for (let k = 0; k < 10; k++) {
      const two = setups([{ alignment: '' }, { alignment: null }, { alignment: 'Good' }], 2, 3) as {
        alignment: string;
      }[];
      expect(two.map((b) => Number(alignDistP(b.alignment, 'Good')) <= 1).sort()).toEqual([false, true]);
    }
  });
  test('a Druid check that fails is not silenced: each estimate and the muster let it surface (B-31’s sweep); a terrain figure that fails leaves it as it is', () => {
    const dragon = [{ type: 'Elder Dragons', race: 'Primal', quality: 'Average' }];
    const c = { player: 0, race: 'Human', skills: {}, armies: [] };
    // a realm's discoveries held as no list: the Druid check's runner throws, and so does every estimate that asks it
    const G = { players: [{ alignment: 'Good', race: 'Human', discoveries: 5 }], characters: [], turn: -2 };
    expect(() => fn('botEffForce')(theInputOf(G, 0), c, dragon), 'the quick estimate').toThrow();
    expect(() => fn('botDruidShortfall')(theInputOf(G, 0), c, dragon), 'the shortfall').toThrow();
    expect(
      () =>
        fn('botRecruitableTypes')(
          { id: 0, row: 0, col: 0, owner: 0, terrain: 'plains', armyTypes: ['Shieldwall Levies', 'Elder Dragons'] },
          theInputOf({ ...G, turn: 3, world: { cols: 2, rows: 1 } }, 0),
          c,
        ),
      "the muster's ranking",
    ).toThrow();
    // a unit whose race can't be read: the battle's estimate's Druid check throws, and the estimate with it
    const aStrangeDragon = {
      type: 'Elder Dragons',
      quality: 'Average',
      get race(): string {
        throw new Error('unreadable');
      },
    };
    const plain = { players: [{ alignment: 'Good', race: 'Human', discoveries: [] }], characters: [], turn: -2 };
    expect(
      () => fn('botBattleForce')(theInputOf(plain, 0), c, [aStrangeDragon], 'plains', {}),
      "the battle's",
    ).toThrow();
    // the same estimates on a realm whose discoveries are a list read the shortfall as before
    const fine = { players: [{ alignment: 'Good', race: 'Human', discoveries: [] }], characters: [], turn: -2 };
    expect(fn('botDruidShortfall')(theInputOf(fine, 0), c, dragon), 'a shortfall counted').toBeGreaterThan(0);
    // the engine's terrain figure, handed in by the turn: a figure that fails leaves the company's strength as it is
    const theStrength = fn('theStrengthOfACompanyAfterItsKinTheGroundAndItsRaceGiftsAsTheBotsWeighIt');
    const withAFigure = (figure: Fn) => {
      const W = { turn: 1 };
      (fn('botTurnCache')(theInputOf(W, 0)) as Record<string, unknown>)['terrainMult'] = figure;
      return theStrength(theInputOf(W, 0), null, { type: 'Free Lances' }, 6, 1, 'forest', false, null);
    };
    expect([
      withAFigure(() => 2),
      withAFigure(() => {
        throw new Error('no figure');
      }),
    ]).toEqual([12, 6]);
  });
});

describe("The strategy's helpers on what no matrix game hands them (P1-10b41)", () => {
  const json = (v: unknown) => JSON.stringify(v);
  /** A world of one realm and the lists named, each other list missing; its map 2 by 1. */
  const aWorld = (lists: Record<string, unknown> = {}) => ({
    turn: 3,
    world: { cols: 2, rows: 1, ...((lists['world'] as object | undefined) ?? {}) },
    players: [{}],
    ...Object.fromEntries(Object.entries(lists).filter(([k]) => k !== 'world')),
  });
  const aProvince = (fields: Record<string, unknown> = {}) => ({
    id: 0,
    row: 0,
    col: 0,
    owner: 0,
    terrain: 'plains',
    ...fields,
  });
  const aLedger = (fields: Record<string, unknown> = {}) => ({
    budget: 40,
    upkeep: 0,
    upkeepCap: 40,
    recruitedByProv: {},
    ...fields,
  });
  const results = (calls: readonly (() => unknown)[]) =>
    json(
      calls.map((f) => {
        try {
          return f();
        } catch (e) {
          return `throws ${String(e).split(':')[0] ?? ''}`;
        }
      }),
    );
  test("a realm's roles and ledger, a home and a column's reach on a world that lacks its lists", () => {
    expect(
      results([
        () => fn('botRoles')(theInputOf(aWorld(), 0)),
        () => fn('botLedger')(theInputOf(aWorld(), 0)),
        () =>
          fn('botHomeId')(
            theInputOf(
              aWorld({ players: [{ homeProvinceId: 7 }], world: { provinces: [null, aProvince({ id: 1 })] } }),
              0,
            ),
          ),
        () => fn('botHomeId')(theInputOf(aWorld({ players: [] }), 0)),
        () => fn('botLandReach')(theInputOf(aWorld(), 0), {}, null),
        () =>
          fn('botLandReach')(theInputOf(aWorld(), 0), { skills: {} }, [
            { type: 'Shieldwall Levies' },
            { type: 'Strange Levies' },
          ]),
        // a hero with no column takes passage at the move pools' 5 (#950: the copy gave him no sea reach)
        () => fn('botSeaReach')(theInputOf(aWorld(), 0), {}),
        () => fn('botSeaReach')(theInputOf(aWorld(), 0), { armies: [{ type: 'Galleon Fleet' }, null], skills: {} }),
        () => fn('botSeaReach')(theInputOf(aWorld(), 0), { armies: [{ type: 'Whale Cohort' }] }),
        () => fn('botFleetOnly')(null),
        () => fn('botEmpireDiameter')(theInputOf({ world: { cols: 2 } }, 0)),
        () => fn('botGeneralship')({}),
        () => fn('botGeneralship')({ race: 'Human', armies: [null, { race: 'Orcish' }] }),
        () => fn('botMagicScore')({}),
        () => fn('botDuelSkill')({}),
        () => fn('botPracticeSkill')({}),
        () => fn('botPracticeSkill')({ skills: { melee: 5, tactical: 5 } }),
        () => fn('botRoleTrainSkill')({ _botRole: 'admiral' }),
        () => fn('botRoleTrainSkill')({ _botRole: 'spy', skills: { spy: 6 } }),
        () => fn('botIsFighter')(null),
        () => fn('botIsTeach')({ action: 'practice' }),
        () => fn('botIsTeach')({ action: 'practice', desc: 'Practice Melee (teach Ser Amble)' }),
        () => fn('botMoveOrder')(9),
      ]),
    ).toBe(
      '[{"leaders":[],"defenders":[],"primaryId":null,"reach":3,"want":1},{"income":0,"warFooting":false,"upkeepCap":0,"upkeep":0,"budget":-3,"theGoldTheWagesLeave":0,"recruitedByProv":{},"rumourFund":0,"warChest":0,"diag":{"gold":0,"income":0,"reserve":3,"budget0":-3,"upkeep0":0,"cap":0,"calls":0,"noTypes":0,"noKin":0,"capStop":0,"budgetStop":0,"tokens":0,"holdersIdle":0,"holdersInRecruit":0,"navCap":0,"airCap":0},"defReserve":0,"nav":null,"air":null},1,null,5,2,5,3,5,false,0,0,-1,0,0,"melee","march","naval","spy",false,false,true,{"action":"move","target":"dir:undefined","extra":"","desc":"Advance"}]',
    );
  });
  test("a realm's roles, its ledger and its upkeep, its defenders and its admiral, with heroes holding no list", () => {
    expect(
      results([
        () => {
          const G = aWorld({
            world: {
              provinces: [
                aProvince({ armyTypes: ['Galleon Fleet'] }),
                aProvince({ id: 1, col: 1, terrain: 'sea', owner: null }),
              ],
            },
            players: [{ gold: 30 }],
            characters: [
              null,
              { id: 1, player: 0, alive: true, isKing: true, location: 0 },
              {
                id: 2,
                player: 0,
                alive: true,
                location: 0,
                _botRole: 'defender',
                armies: [{ type: 'Strange Levies' }, { type: 'Shieldwall Levies', _isSkeletal: true }],
              },
              {
                id: 3,
                player: 0,
                alive: true,
                location: 0,
                _botRole: 'slayer',
                skills: { naval: 2 },
                armies: [{ type: 'Strange Levies', _temporary: true }, { type: 'Strange Levies' }],
              },
              {
                id: 4,
                player: 0,
                alive: true,
                location: 0,
                skills: { naval: 3 },
                armies: [
                  { type: 'Galleon Fleet' },
                  { type: 'Shieldwall Levies' },
                  { type: 'Shieldwall Levies' },
                  { type: 'Shieldwall Levies' },
                  { type: 'Shieldwall Levies' },
                  { type: 'Shieldwall Levies' },
                ],
              },
            ],
          });
          return [
            fn('botRoles')(theInputOf(G, 0)),
            fn('botLedger')(theInputOf(G, 0)),
            fn('botUpkeep')(theInputOf(G, 0)),
          ];
        },
        () =>
          fn('botUpkeep')(
            theInputOf(
              {
                world: {
                  provinces: [
                    null,
                    aProvince({
                      garrisonArmies: [{ type: 'Strange Garrison' }, { type: 'Human Garrison', _isSkeletal: true }],
                    }),
                    aProvince({ id: 1 }),
                  ],
                },
                characters: [{ player: 0, alive: true, pay: 2 }],
              },
              0,
            ),
          ),
        () => fn('botUpkeep')(theInputOf({ world: {} }, 0)),
        () =>
          fn('botTaxIncome')({ world: { provinces: [null, aProvince({ tax: 4 }), aProvince({ id: 1, tax: 0 })] } }, 0),
        () => fn('botTaxIncome')({ world: {} }, 0),
        () => fn('botLandCount')(theInputOf({ world: {} }, 0)),
        () => fn('botCoastalPorts')(theInputOf({ world: {} }, 0)),
        () => fn('botFlyerPorts')(theInputOf({ world: {} }, 0)),
        () => fn('botHeroCap')(theInputOf({ world: {}, players: [] }, 0)),
        () =>
          fn('botHeroCap')(
            theInputOf({ world: { provinces: [null, aProvince()] }, players: [{ alignment: 'Neutral', gold: 31 }] }, 0),
          ),
      ]),
    ).toBe(
      '[[{"leaders":[4,3],"defenders":[],"primaryId":4,"reach":2,"want":1},{"income":0,"warFooting":false,"upkeepCap":0,"upkeep":19,"budget":8,"theGoldTheWagesLeave":9,"recruitedByProv":{},"rumourFund":0,"warChest":0,"diag":{"gold":30,"income":0,"reserve":3,"budget0":8,"upkeep0":21,"cap":4,"calls":0,"noTypes":0,"noKin":0,"capStop":0,"budgetStop":0,"tokens":0,"holdersIdle":0,"holdersInRecruit":0,"navCap":4,"airCap":0},"defReserve":0,"nav":{"cap":4,"upkeep":2,"id":3},"air":null},21],5,0,4,0,0,[],[],4,5]',
    );
  });
  // The bots' upkeep asks the wage rules. No matrix game hands a garrison a summons or a Wild Hunt beast; a
  // hero's beast of the Wild Hunt draws nothing either, his other companies their type's price, and a skeletal 4g
  // company of a garrison its flat 1g.
  test("the bots' upkeep: a company that draws no wage costs nothing, a skeletal one 1g, in a column or a garrison (B-06h)", () => {
    const aCompany = (fields: Record<string, unknown> = {}) => ({ type: 'Gilded Lances', ...fields });
    const theUpkeep = (lists: Record<string, unknown>) => fn('botUpkeep')(theInputOf(aWorld(lists), 0));
    expect({
      theGarrisons: theUpkeep({
        world: {
          provinces: [
            aProvince({
              garrisonArmies: [
                aCompany({ _temporary: true }),
                aCompany({ _wildHuntUntilTurn: 4 }),
                aCompany(),
                aCompany({ _isSkeletal: true }),
              ],
            }),
          ],
        },
      }),
      aHerosColumn: theUpkeep({
        world: { provinces: [] },
        characters: [
          {
            player: 0,
            alive: true,
            pay: 2,
            armies: [aCompany({ _wildHuntUntilTurn: 4 }), aCompany({ type: 'Free Lances' })],
          },
        ],
      }),
    }).toEqual({ theGarrisons: 4 + 1, aHerosColumn: 3 + 2 });
  });
  // At war, the chest a bot keeps is a share of its wages, held between the weights' least and most. A realm of
  // little wages keeps the least, one of middling wages its share, one of great wages the most.
  test("the bots' war chest: a share of the wages, never below the weights' least nor above their most (B-06h's rule, P1-21x's case)", () => {
    const W = THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION.gold;
    /** Realm 0 at war with realm 1 (whose king lives), holding one province of no tax, its one hero paid `pay` a turn
     *  (the least wage, 1g, at the least) and leading nobody. */
    const atWar = (pay: number) =>
      aWorld({
        world: { provinces: [aProvince({ tax: 0 })] },
        players: [
          { gold: 100, race: 'Human', alignment: 'Neutral', temper: 'Brave' },
          { race: 'Human', alignment: 'Neutral', temper: 'Brave' },
        ],
        relations: { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar },
        characters: [
          { id: 1, player: 0, alive: true, location: 0, pay, armies: [] },
          { id: 2, player: 1, alive: true, isKing: true, location: 0, armies: [] },
        ],
      });
    const theChest = (pay: number) => {
      const G = atWar(pay);
      const ledger = fn('botLedger')(theInputOf(G, 0)) as { warFooting: boolean; diag: { reserve: number } };
      return { warFooting: ledger.warFooting, wages: fn('botUpkeep')(theInputOf(G, 0)), reserve: ledger.diag.reserve };
    };
    const theShare = (wages: number) => Math.floor(wages * W.theShareOfTheWagesTheChestKeepsOnAWarFooting);
    const middling = 40;
    const great = 100;
    expect(theShare(middling), 'the middling wages give a share between the least and the most').toBeGreaterThan(
      W.theLeastGoldTheChestKeepsOnAWarFooting,
    );
    expect(theShare(middling)).toBeLessThan(W.theMostGoldTheChestKeepsOnAWarFooting);
    expect(theShare(great), 'the great wages give a share above the most').toBeGreaterThan(
      W.theMostGoldTheChestKeepsOnAWarFooting,
    );
    expect({ little: theChest(1), middling: theChest(middling), great: theChest(great) }).toEqual({
      little: { warFooting: true, wages: 1, reserve: W.theLeastGoldTheChestKeepsOnAWarFooting },
      middling: { warFooting: true, wages: middling, reserve: theShare(middling) },
      great: { warFooting: true, wages: great, reserve: W.theMostGoldTheChestKeepsOnAWarFooting },
    });
  });
  test('the enemies in sight, the defence of a province and the bodies to raise, on a world that lacks its lists', () => {
    expect(
      results([
        () => fn('botUnderAttack')(theInputOf(aWorld(), 0)),
        () =>
          fn('botUnderAttack')(
            theInputOf(
              aWorld({
                world: { provinces: [aProvince()] },
                relations: { '0-1': 'enemy' },
                characters: [null, { id: 1, player: 1, alive: true, location: 0 }],
              }),
              0,
            ),
          ),
        () => fn('botNeedsSlayer')(theInputOf({}, 0)),
        () => fn('botAtWar')(theInputOf({}, 0)),
        () =>
          fn('botAtWar')(
            theInputOf(
              {
                players: [{}, null, {}],
                characters: [null, { player: 2, alive: true, isKing: true }],
                relations: { '0-2': 'enemy' },
              },
              0,
            ),
          ),
        () => fn('botMaxEnemyStack')(theInputOf({}, 0)),
        () => fn('botFleetHullCount')(theInputOf({}, 0)),
        () =>
          fn('botFleetHullCount')(
            theInputOf(
              {
                characters: [
                  null,
                  { player: 0, alive: true },
                  { player: 0, alive: true, armies: [null, { type: 'Galleon Fleet' }] },
                ],
              },
              0,
            ),
          ),
        () => fn('botEnemyDefence')(theInputOf(aWorld(), 0), aProvince(), 1, null),
        () =>
          fn('botEnemyDefence')(
            theInputOf(
              aWorld({
                characters: [
                  null,
                  {
                    id: 4,
                    player: 1,
                    alive: true,
                    race: 'Human',
                    armies: [{ type: 'Shieldwall Levies', race: 'Human', quality: 'Average' }],
                  },
                  { id: 5, player: 2, alive: true },
                ],
              }),
              0,
            ),
            aProvince({
              characters: [4, 5, 6],
              garrisonArmies: [{ type: 'Human Garrison', race: 'Human', quality: 'Average' }],
            }),
            1,
            null,
          ),
        () => fn('botEnemyDefence')(theInputOf(aWorld(), 0), aProvince({ characters: [4] }), 1, null),
        () => fn('botDefenceNeed')(theInputOf(aWorld({ world: { provinces: [] } }), 0), aProvince()),
        () => fn('botDefenceNeed')(theInputOf(aWorld({ world: { provinces: [] } }), 0), null),
        // realm 1's host next to realm 0's land, which realm 0 sees: its defence need counts it
        () =>
          fn('botDefenceNeed')(
            theInputOf(
              aWorld({
                world: { provinces: [aProvince(), aProvince({ id: 1, col: 1, owner: 1 })] },
                relations: { '0-1': 'enemy' },
                characters: [
                  null,
                  { id: 1, player: 1, alive: true, location: 1, armies: [{ type: 'Shieldwall Levies' }] },
                  { id: 2, player: 0, alive: true, location: 0 },
                ],
              }),
              0,
            ),
            aProvince({ characters: [2, 3] }),
          ),
        () => fn('botEnemyChars')(theInputOf(aWorld(), 0), aProvince()),
        () =>
          fn('botEnemyChars')(
            theInputOf(
              aWorld({
                world: { provinces: [aProvince()] },
                relations: { '0-1': 'enemy' },
                characters: [{ id: 1, player: 1, alive: true, location: 0, isKing: true }],
              }),
              0,
            ),
            aProvince(),
          ),
        () => fn('botEnemyHostsIn')(theInputOf(aWorld(), 0), aProvince()),
        () => fn('botInContact')(theInputOf(aWorld(), 0), {}),
        () => fn('botNearbyThreat')(theInputOf({ world: { provinces: [aProvince()] } }, 0), { location: 0 }),
        () => fn('botRaiseTargets')(theInputOf({ players: [{}] }, 0)),
        () =>
          fn('botRaiseTargets')(
            theInputOf(
              {
                players: [{ knownDeadHeroIds: [4, 5] }],
                heroGraveyard: [
                  null,
                  { id: 4, player: 0, location: 2 },
                  { id: 5, player: 0, location: 3, skills: { melee: 2 } },
                ],
                characters: [null],
              },
              0,
            ),
          ),
        () => fn('botHasMetPlayers')(theInputOf({ turn: 2 }, 0)),
        () => fn('botEnemyIntel')(theInputOf({}, 0)),
        () => fn('botUpdateIntel')(theInputOf({ turn: 4, players: [{}] }, 0)),
        // an ally's note on a common foe's general is not copied into the realm's own notes (R-043)
        () =>
          fn('botUpdateIntel')(
            theInputOf(
              {
                turn: 4,
                players: [
                  { _botIntel: { generals: {}, heroes: {} } },
                  { _botIntel: { generals: { 7: { turn: 3, player: 2, units: 2 } } } },
                  {},
                ],
                relations: { '0-1': 'allied', '0-2': 'enemy' },
                characters: [null, { id: 8, player: 2, alive: true, location: 0, isKing: true }],
                world: { cols: 2, rows: 1, provinces: [aProvince()] },
              },
              0,
            ),
          ),
        // a rival out of sight, as alive to the realm (his death unseen) and leading no companies (R-043)
        () => fn('botAssumedChar')(theInputOf({ players: [{}] }, 0), { id: 3, player: 1, items: [{ name: 'a ring' }] }),
      ]),
    ).toBe(
      '[false,false,true,false,true,0,0,1,0,0,0,0,0,12,{"force":0,"value":0,"hasKing":false,"units":0},{"force":0,"value":50,"hasKing":true,"units":0},[],false,false,[],[{"g":{"id":5,"player":0,"location":3,"skills":{"melee":2}},"loc":3,"val":2},{"g":{"id":4,"player":0,"location":2},"loc":2,"val":0}],false,{"generals":{},"heroes":{}},{"generals":{},"heroes":{}},{"generals":{},"heroes":{}},{"id":3,"name":"","player":1,"race":"","alignment":"","temper":"","hp":20,"maxHp":20,"skills":{"melee":3,"archery":2,"tactical":2,"elemental":2},"aptitude":{"melee":0,"archery":0,"tactical":0,"march":0,"naval":0,"sage":0,"spy":0,"thief":0,"druid":0,"explorer":0,"white":0,"psychic":0,"illusory":0,"elemental":0,"necromancy":0},"armies":[],"items":[],"alive":true,"merits":0,"taxBonus":0,"pay":0,"spellsUsedThisTurn":[],"locationName":""}]',
    );
  });
  test("an admiral counts his berths as the turn does: a Naval 8 leader's hulls carry two, light foot take half, a turtle two, horses one and an illusion none", () => {
    const company = (type: string, more: Record<string, unknown> = {}) => ({
      type,
      quality: 'Average',
      race: 'Human',
      ...more,
    });
    const these = (n: number, type: string) => Array.from({ length: n }, () => company(type));
    const anAdmiral = (armies: unknown[], naval = 1) => ({ id: 1, armies, skills: { naval } });
    const spare = (armies: unknown[], naval = 1) => fn('botSpareBerths')(anAdmiral(armies, naval));
    expect(
      [
        spare([...these(2, 'Galleon Fleet'), ...these(2, 'Pike Squares')]),
        spare([...these(2, 'Galleon Fleet'), ...these(2, 'Shieldwall Levies')]),
        spare([...these(2, 'Galleon Fleet'), ...these(3, 'Pike Squares')], 8),
        spare([...these(1, 'Great Turtles'), ...these(2, 'Pike Squares')]),
        spare([...these(1, 'Galleon Fleet'), ...these(1, 'Free Lances')]),
        spare([...these(1, 'Galleon Fleet'), company('Pike Squares'), company('Pike Squares', { _phantom: true })]),
      ],
      'his spare berths: none; one; one; none; none; none',
    ).toEqual([0, 1, 1, 0, 0, 0]);
    // the hulls his column still needs, one for each berth and one spare (six at most), before the most of a kind a
    // province raises in a turn caps what he raises at his port
    const theHullsHisColumnNeeds = (armies: unknown[], naval = 1) =>
      fn('theHullsAnAdmiralsColumnStillNeeds')({ id: 1, player: 0, skills: { naval }, armies }, 'Galleon Fleet', 1, 6);
    expect(
      [
        theHullsHisColumnNeeds(these(4, 'Pike Squares')),
        theHullsHisColumnNeeds(these(4, 'Shieldwall Levies')),
        theHullsHisColumnNeeds(these(4, 'Pike Squares'), 8),
      ],
      'four heavy foot (pikes): five hulls; four light foot: three; four heavy foot under Naval 8: three',
    ).toEqual([5, 3, 3]);
  });
  test('the musters, a garrison, a hire and the kinds a province raises, with lists and fields missing', () => {
    expect(
      results([
        () => fn('botGarrisonType')({}),
        () => {
          // a garrison of a type the table doesn't price: the order charges 2g, as its wage
          const prov = aProvince({ armyTypes: ['Strange Garrison'] });
          const L = aLedger();
          return [
            fn('botGarrisonOrder')(
              theInputOf(aWorld({ world: { provinces: [prov] }, players: [{ homeProvinceId: 0 }] }), 0),
              prov,
              L,
            ),
            L,
          ];
        },
        () => fn('botRecruitCmdr')(theInputOf(aWorld(), 0), { id: 1, location: 0 }),
        () => fn('botRecruitOrder')(['Shieldwall Levies|', 'Archers'], null),
        () => fn('botRecruitOrder')(['Shieldwall Levies|2'], 4),
        () => {
          const prov = aProvince({
            armyTypes: ['Strange Levies', 'Shieldwall Levies', 'Human Garrison', 'Galleon Fleet'],
          });
          const L = aLedger();
          const c = { id: 1, player: 0, alive: true, location: 0, race: 'Human' };
          return [
            fn('botFieldRecruitTokensCore')(
              theInputOf(aWorld({ world: { provinces: [prov] }, characters: [c] }), 0),
              c,
              prov,
              L,
            ),
            L,
          ];
        },
        () => {
          const prov = aProvince({ armyTypes: ['Galleon Fleet', 'Shieldwall Levies'] });
          const L = aLedger({ diag: {} });
          const c = { id: 1, player: 0, alive: true, location: 0, race: 'Human', _botRole: 'admiral' };
          return [
            fn('botFieldRecruitTokensCore')(
              theInputOf(aWorld({ world: { provinces: [prov] }, characters: [c] }), 0),
              c,
              prov,
              L,
            ),
            L,
          ];
        },
        () => {
          const prov = aProvince({ armyTypes: ['Eagle Riders', 'Shieldwall Levies', 'Strange Levies'] });
          const L = aLedger();
          const c = { id: 1, player: 0, alive: true, location: 0, race: 'Human', _botRole: 'skygeneral' };
          return [
            fn('botFieldRecruitTokensCore')(
              theInputOf(aWorld({ world: { provinces: [prov] }, characters: [c] }), 0),
              c,
              prov,
              L,
            ),
            L,
          ];
        },
        () => {
          const prov = aProvince({ armyTypes: ['Shieldwall Levies'] });
          const L = aLedger({ budget: 0 });
          const c = { id: 1, player: 0, location: 0, race: 'Human' };
          return [
            fn('botFieldRecruitTokensCore')(theInputOf(aWorld({ world: { provinces: [prov] } }), 0), c, prov, L),
            L,
          ];
        },
        () => {
          const prov = aProvince({ armyTypes: ['Shieldwall Levies'] });
          const L = aLedger({ upkeepCap: 0 });
          const c = { id: 1, player: 0, location: 0, race: 'Human' };
          return [
            fn('botFieldRecruitTokensCore')(theInputOf(aWorld({ world: { provinces: [prov] } }), 0), c, prov, L),
            L,
          ];
        },
        () => {
          const prov = aProvince({ armyTypes: ['Human Garrison', 'Galleon Fleet'] });
          const L = aLedger();
          const c = { id: 1, player: 0, location: 0, race: 'Human' };
          return [
            fn('botFieldRecruitTokensCore')(theInputOf(aWorld({ world: { provinces: [prov] } }), 0), c, prov, L),
            L,
          ];
        },
        () =>
          fn('botFieldRecruitTokensCore')(
            theInputOf(aWorld(), 0),
            { id: 1 },
            aProvince({ armyTypes: undefined }),
            aLedger(),
          ),
        () => {
          const L = aLedger();
          const h = { id: 2, player: null, alive: true, location: 0, alignment: 'Neutral', skills: {} };
          return [
            fn('botHireOrder')(
              theInputOf(aWorld({ world: { provinces: [aProvince()] }, characters: [null, h] }), 0),
              { id: 1, location: 0 },
              L,
            ),
            L,
          ];
        },
        () => fn('botRecruitableTypes')({ id: 0 }, null, null),
        () =>
          fn('botRecruitableTypes')(
            aProvince({ armyTypes: ['Strange Levies', 'Mountain Guns', ''] }),
            theInputOf(aWorld(), 0),
            {
              player: 0,
              race: 'Human',
            },
          ),
        () =>
          fn('botRecruitableTypes')(
            aProvince({ armyTypes: ['Shieldwall Levies'], race: null }),
            theInputOf(
              {
                players: [{ alignment: '' }],
                world: { provinces: [null, aProvince({ id: 1, col: 1, race: null, armyTypes: ['Orc Raiders'] })] },
              },
              0,
            ),
            { player: 0, race: 'Orcish' },
          ),
        () =>
          fn('botRecruitableTypes')(
            aProvince({ armyTypes: ['Shieldwall Levies'], race: 'Human' }),
            theInputOf(
              {
                world: {
                  provinces: [
                    aProvince({ id: 1, col: 1, race: 'Orcish' }),
                    aProvince({ id: 2, col: 1, race: 'Orcish', armyTypes: ['', 'Goblin Horde'] }),
                  ],
                },
              },
              0,
            ),
            { player: null, race: 'Orcish' },
          ),
        () => fn('botDrillOrder')(theInputOf({}, 0), {}),
        () =>
          fn('botDrillOrder')(theInputOf({ players: [{}], characters: [] }, 0), {
            armies: [{ type: 'Shieldwall Levies' }],
            skills: { tactical: 2 },
          }),
      ]),
    ).toBe(
      '[null,[{"action":"recruit","target":"Strange Garrison|2,to:garrison","extra":"","desc":"Garrison undefined (2)"},{"budget":36,"upkeep":4,"upkeepCap":40,"recruitedByProv":{"0":{"Strange Garrison":1}}}],{"id":1,"location":0},{"action":"recruit","target":"Shieldwall Levies|,Archers","extra":"","desc":"Recruit 2 units"},{"action":"recruit","target":"Shieldwall Levies|2,to:4","extra":"","desc":"Recruit 2 units"},[["Galleon Fleet|1","Strange Levies|2","Shieldwall Levies|2"],{"budget":29,"upkeep":11,"upkeepCap":40,"recruitedByProv":{"0":{"Galleon Fleet":1,"Strange Levies":1,"Shieldwall Levies":1}}}],[["Galleon Fleet|1","Shieldwall Levies|1"],{"budget":35,"upkeep":5,"upkeepCap":40,"recruitedByProv":{"0":{"Galleon Fleet":1,"Shieldwall Levies":1}},"diag":{"calls":1,"tokens":1}}],[["Eagle Riders|1","Shieldwall Levies|1"],{"budget":34,"upkeep":6,"upkeepCap":40,"recruitedByProv":{"0":{"Eagle Riders":1,"Shieldwall Levies":1}}}],[[],{"budget":0,"upkeep":0,"upkeepCap":40,"recruitedByProv":{"0":{}}}],[[],{"budget":40,"upkeep":0,"upkeepCap":0,"recruitedByProv":{"0":{}}}],[["Galleon Fleet|1"],{"budget":37,"upkeep":3,"upkeepCap":40,"recruitedByProv":{"0":{"Galleon Fleet":1}}}],[],[{"action":"hire","target":"2","extra":"","desc":"Hire "},{"budget":38,"upkeep":2,"upkeepCap":40,"recruitedByProv":{},"hired":{}}],[],["Mountain Guns","Strange Levies"],["Shieldwall Levies"],["Shieldwall Levies"],null,{"action":"practice","target":"druid","extra":"","desc":"Practice Druid (lead the host cleanly)"}]',
    );
  });
  // A bot's recruit costs it the price the Recruit Armies order charges (its realm's discoveries, and a Druid 6
  // recruiter's half for a beast), and the wage the company then draws; at the table's price it would buy fewer than
  // its chest allows. Each case: the recruit tokens, then the chest and the upkeep left.
  test("a bot's recruits cost it the order's price and the company's wage", () => {
    const muster = (
      realm: Record<string, unknown>,
      armyTypes: string[],
      c: Record<string, unknown>,
      budget: number,
    ) => {
      const prov = aProvince({ armyTypes });
      const L = aLedger({ budget, upkeepCap: 99 });
      const recruiter = { id: 1, player: 0, alive: true, location: 0, race: 'Human', ...c };
      const G = aWorld({ world: { provinces: [prov] }, characters: [recruiter], players: [realm] });
      return [fn('botFieldRecruitTokensCore')(theInputOf(G, 0), recruiter, prov, L), L.budget, L.upkeep];
    };
    const yeomanMusters = { race: 'Human', alignment: 'Good', discoveries: [{ id: 'rh02' }] };
    expect(
      results([
        // a host's field recruits: Yeoman Musters cuts a Shieldwall Levies from 2g to 1g; its wage stays 2g
        () => muster(yeomanMusters, ['Shieldwall Levies'], {}, 3),
        // the admiral's hulls: Shipbuilding cuts a Galleon Fleet from 3g to 2g; its wage stays 3g
        () => muster({ discoveries: [{ id: 'sd16' }] }, ['Galleon Fleet'], { _botRole: 'admiral' }, 4),
        // the flying general's flyers: Recruiting Sergeants cuts Eagle Riders from 4g to 2g
        () =>
          muster({ alignment: 'Good', discoveries: [{ id: 'ag07' }] }, ['Eagle Riders'], { _botRole: 'skygeneral' }, 4),
        // the foot the flying general's flyers carry: Yeoman Musters again
        () =>
          muster(
            yeomanMusters,
            ['Shieldwall Levies'],
            {
              _botRole: 'skygeneral',
              armies: [{ type: 'Eagle Riders' }, { type: 'Eagle Riders' }, { type: 'Eagle Riders' }],
            },
            2,
          ),
        // a Druid 6 recruiter pays half for a beast: Great Bears; his wage stays the table's
        () => muster({}, ['Great Bears'], { skills: { druid: 6 } }, 4),
      ]),
    ).toBe(
      '[[["Shieldwall Levies|2"],1,4],[["Galleon Fleet|1"],2,3],[["Eagle Riders|1"],2,4],[["Shieldwall Levies|2"],0,4],[["Great Bears|2"],0,8]]',
    );
  });
  test("a hero seen beside the realm's own, a court of many heroes, a host of the grudge race, a frontier and the tables' fallbacks", () => {
    expect(
      results([
        () => {
          // realm 0's hero 1 stands in column 0 beside hero 2 of realm 1, at war, who leads no units listed
          const provinces = [aProvince({ tax: 2 }), aProvince({ id: 1, col: 1, tax: 2 })];
          const G = aWorld({
            world: { cols: 5, provinces },
            players: [{}, {}],
            relations: { '0-1': 'enemy' },
            characters: [
              { id: 1, player: 0, alive: true, location: 0 },
              { id: 2, player: 1, alive: true, location: 0, name: 'Ser Vane' },
            ],
          });
          return [
            fn('botMaxEnemyStack')(theInputOf(G, 0)),
            fn('botNearbyThreat')(theInputOf(G, 0), { location: 1 }),
            fn('botEnemyHostsIn')(theInputOf(G, 0), provinces[0]),
            fn('botUpdateIntel')(theInputOf(G, 0)),
          ];
        },
        () => {
          // a host of realm 1 seen in realm 0's column 1, beside realm 0's hero: column 0, with no heroes or garrison listed
          // (R-043: column 1 lists no heroes, so its report counts none there, and the host is reckoned by his band)
          const G = aWorld({
            world: { cols: 5, provinces: [aProvince({ tax: 2 }), aProvince({ id: 1, col: 1, tax: 2 })] },
            players: [{}, {}],
            relations: { '0-1': 'enemy' },
            characters: [
              { id: 1, player: 0, alive: true, location: 1 },
              {
                id: 2,
                player: 1,
                alive: true,
                location: 1,
                armies: [{ type: 'Shieldwall Levies', race: 'Human', quality: 'Average' }],
              },
            ],
          });
          return fn('botDefenceNeed')(theInputOf(G, 0), aProvince({ tax: 2 }));
        },
        () => fn('botAtWar')(theInputOf({ players: [{}, {}] }, 0)),
        () => fn('botCoastalFleetType')({}),
        () => fn('botCoastalFleetType')({ armyTypes: ['Shieldwall Levies'] }),
        () => fn('botFlyerType')(null),
        () => fn('botFlyerType')({}),
        () => fn('botHeroCap')(theInputOf({ world: {} }, 0)),
        () => fn('botHireOrder')(theInputOf(aWorld(), 0), { id: 1, location: 0 }, aLedger()),
        () => fn('botRaiseTargets')(theInputOf({ heroGraveyard: [{ id: 4, player: 0, location: 2 }] }, 0)),
        () =>
          fn('botRaiseTargets')(
            theInputOf({ players: [{ knownDeadHeroIds: [4] }], heroGraveyard: [{ id: 4, player: 0, location: 2 }] }, 0),
          ),
        () => fn('botUpdateIntel')(theInputOf({}, 0)),
        () => fn('botRoleTrainSkill')({ _botRole: 'spy', skills: {} }),
        () =>
          fn('botHomeId')(
            theInputOf(
              aWorld({
                players: [{ homeProvinceId: 7 }],
                world: {
                  cols: 4,
                  provinces: [
                    aProvince({ tax: 0 }),
                    aProvince({ id: 1, col: 1, tax: undefined }),
                    aProvince({ id: 2, col: 2, tax: 3 }),
                    aProvince({ id: 3, col: 3, tax: 0 }),
                  ],
                },
              }),
              0,
            ),
          ),
        () => {
          // realm 0 holds columns 0 and 1; column 2 is open land of no tax, column 3 the sea
          const provinces = [
            aProvince(),
            aProvince({ id: 1, col: 1 }),
            aProvince({ id: 2, col: 2, owner: null, tax: 0 }),
            aProvince({ id: 3, col: 3, owner: null, terrain: 'sea' }),
          ];
          const G = aWorld({ world: { cols: 4, provinces }, characters: [] });
          return fn('botFrontierTarget')(theInputOf(G, 0), provinces[0]);
        },
        () => {
          // an Orcish lord in Human land two hops from Orcish land of the realm's, past a province of it that lists no units:
          // the grudge race gives him nothing, and a muster there with no tally finds no kin (a Good realm: a realm of none
          // reads as Neutral, whose Open ranks know no grudge)
          const prov = aProvince({ race: 'Human', armyTypes: ['Shieldwall Levies'] });
          const G = aWorld({
            players: [{ alignment: 'Good' }],
            world: {
              cols: 4,
              provinces: [
                prov,
                aProvince({ id: 1, col: 1, race: 'Orcish' }),
                aProvince({ id: 2, col: 2, race: 'Orcish', armyTypes: ['Goblin Horde'] }),
              ],
            },
          });
          const c = { id: 1, player: 0, alive: true, location: 0, race: 'Orcish' };
          const L = aLedger();
          return [
            fn('botRecruitableTypes')(prov, theInputOf(G, 0), c),
            fn('botFieldRecruitTokensCore')(theInputOf(G, 0), c, prov, L),
            L,
            fn('botRecruitableTypes')(prov, theInputOf({ world: {} }, 0), c),
          ];
        },
        () =>
          fn('botRecruitableTypes')(
            aProvince({ armyTypes: ['Shieldwall Levies', 'Strange Levies'], race: null }),
            theInputOf(aWorld(), 0),
            { player: 0, race: 'Human' },
          ),
        () =>
          fn('botRecruitableTypes')(
            aProvince({ armyTypes: ['Shieldwall Levies', 'Strange Levies'], race: '' }),
            theInputOf(aWorld(), 0),
            { player: 0, race: 'Human' },
          ),
        // a realm's discoveries held as no list: the Druid check throws, and the muster with it (B-31's sweep)
        () =>
          fn('botRecruitableTypes')(
            aProvince({ armyTypes: ['Shieldwall Levies', 'Elder Dragons'] }),
            theInputOf(aWorld({ players: [{ alignment: 'Good', race: 'Human', discoveries: 5 }], characters: [] }), 0),
            { player: 0, race: 'Human', skills: {}, armies: [] },
          ),
        () =>
          fn('botRecruitableTypes')(
            aProvince({ armyTypes: ['Elder Dragons', 'Shieldwall Levies'], race: null }),
            theInputOf(aWorld({ players: [{ alignment: 'Good', race: 'Human', discoveries: [] }], characters: [] }), 0),
            { player: 0, race: 'Human', skills: {}, armies: [] },
          ),
        () =>
          fn('botRecruitableTypes')(
            aProvince({ armyTypes: ['Elder Dragons', 'Shieldwall Levies'], race: '' }),
            theInputOf(aWorld({ players: [{ alignment: 'Good', race: 'Human', discoveries: [] }], characters: [] }), 0),
            { player: 0, race: 'Human', skills: {}, armies: [] },
          ),
        () =>
          fn('botHomeId')(
            theInputOf(
              aWorld({
                world: {
                  cols: 3,
                  provinces: [
                    aProvince({ owner: 1 }),
                    aProvince({ id: 1, col: 1, tax: 0 }),
                    aProvince({ id: 2, col: 2, tax: 5 }),
                  ],
                },
              }),
              0,
            ),
          ),
        () => {
          // a flying general who leads a flyer, where no flyer is raised and no tally is kept: the foot he can carry
          const prov = aProvince({ armyTypes: ['Strange Levies'] });
          const c = {
            id: 1,
            player: 0,
            alive: true,
            location: 0,
            race: 'Human',
            _botRole: 'skygeneral',
            armies: [{ type: 'Eagle Riders' }],
          };
          const L = aLedger();
          return [
            fn('botFieldRecruitTokensCore')(
              theInputOf(aWorld({ world: { provinces: [prov] }, characters: [c] }), 0),
              c,
              prov,
              L,
            ),
            L,
          ];
        },
        () => {
          // a court of a king and five heroes with no skills or units listed, at turn 5, holding four provinces: one defender
          const G = aWorld({
            turn: 5,
            world: { cols: 4, provinces: [0, 1, 2, 3].map((id) => aProvince({ id, col: id })) },
            characters: [
              { id: 1, player: 0, alive: true, isKing: true, location: 0, skills: { tactical: 5 }, armies: [] },
              ...[2, 3, 4, 5, 6].map((id) => ({ id, player: 0, alive: true, location: 0 })),
            ],
          });
          return [fn('botRoles')(theInputOf(G, 0)), fn('botLedger')(theInputOf(G, 0))];
        },
        () => {
          // a court of five heroes who each lead three units and a king who leads none, at turn 5, where a flyer is raised:
          // the flying general is wanted, and none is free to be him
          const host = () => [1, 2, 3].map(() => ({ type: 'Shieldwall Levies' }));
          const G = aWorld({
            turn: 5,
            world: { provinces: [aProvince({ armyTypes: ['Eagle Riders'] })] },
            characters: [
              { id: 1, player: 0, alive: true, isKing: true, location: 0 },
              ...[2, 3, 4, 5, 6].map((id) => ({
                id,
                player: 0,
                alive: true,
                location: 0,
                skills: { tactical: 1 },
                armies: host(),
              })),
            ],
          });
          return fn('botRoles')(theInputOf(G, 0));
        },
        () => {
          // an admiral who leads no units listed
          const G = aWorld({
            world: {
              provinces: [
                aProvince({ armyTypes: ['Galleon Fleet'] }),
                aProvince({ id: 1, col: 1, terrain: 'sea', owner: null }),
              ],
            },
            players: [{ gold: 30 }],
            characters: [
              { id: 1, player: 0, alive: true, isKing: true, location: 0 },
              { id: 3, player: 0, alive: true, location: 0, skills: { naval: 2 } },
              {
                id: 4,
                player: 0,
                alive: true,
                location: 0,
                armies: [{ type: 'Galleon Fleet' }, { type: 'Shieldwall Levies' }, { type: 'Shieldwall Levies' }],
              },
              { id: 5, player: 0, alive: true, location: 0 },
            ],
          });
          return fn('botLedger')(theInputOf(G, 0));
        },
      ]),
    ).toBe(
      '[[0,false,[],{"generals":{},"heroes":{"2":{"turn":3,"provId":0,"units":0,"name":"Ser Vane","player":1,"isKing":false,"strength":0,"skillsKnown":false}}}],12,false,null,null,null,null,4,null,[],[{"g":{"id":4,"player":0,"location":2},"loc":2,"val":0}],null,null,2,1,[[],[],{"budget":40,"upkeep":0,"upkeepCap":40,"recruitedByProv":{"0":{}}},["Shieldwall Levies"]],["Shieldwall Levies","Strange Levies"],["Shieldwall Levies","Strange Levies"],"throws TypeError",["Shieldwall Levies","Elder Dragons"],["Shieldwall Levies","Elder Dragons"],2,[["Strange Levies|1"],{"budget":38,"upkeep":2,"upkeepCap":40,"recruitedByProv":{"0":{"Strange Levies":1}}}],[{"leaders":[1,2],"defenders":[3],"primaryId":1,"reach":5,"want":2},{"income":0,"warFooting":false,"upkeepCap":0,"upkeep":5,"budget":-6,"theGoldTheWagesLeave":-5,"recruitedByProv":{},"rumourFund":0,"warChest":0,"diag":{"gold":0,"income":0,"reserve":3,"budget0":-6,"upkeep0":5,"cap":0,"calls":0,"noTypes":0,"noKin":0,"capStop":0,"budgetStop":0,"tokens":0,"holdersIdle":0,"holdersInRecruit":0,"navCap":0,"airCap":0},"defReserve":0,"nav":null,"air":null}],{"leaders":[2,3,4,5,6],"defenders":[],"primaryId":2,"reach":2,"want":5},{"income":0,"warFooting":false,"upkeepCap":7,"upkeep":10,"budget":19,"theGoldTheWagesLeave":20,"recruitedByProv":{},"rumourFund":0,"warChest":0,"diag":{"gold":30,"income":0,"reserve":3,"budget0":19,"upkeep0":10,"cap":11,"calls":0,"noTypes":0,"noKin":0,"capStop":0,"budgetStop":0,"tokens":0,"holdersIdle":0,"holdersInRecruit":0,"navCap":4,"airCap":0},"defReserve":0,"nav":{"cap":4,"upkeep":0,"id":3},"air":null}]',
    );
  });
  test("the empire's width: each province measured against every other, the next in the list too (P1-21j)", () => {
    const widthOf = (cols: readonly number[]) =>
      fn('botEmpireDiameter')(
        theInputOf(
          aWorld({ world: { cols: 10, rows: 1, provinces: cols.map((col, id) => aProvince({ id, col })) } }),
          0,
        ),
      );
    // two provinces three apart; then the widest pair next to each other in the list, a nearer one between
    expect([widthOf([0, 3]), widthOf([4, 0, 1])]).toEqual([3, 4]);
  });
});

describe('The Spring orders pass on what no matrix game hands it (P1-10b42)', () => {
  const runBotPhaseOne = fn('runBotPhaseOne');
  const step = fn('botTheNeighbourOnTheMap');
  const DIRS = ['NW', 'NE', 'W', 'E', 'SW', 'SE'];
  const hold = (desc = 'Hold'): Raw => ({ action: 'defend', target: '', extra: '', desc });
  /** The way from `a` to its neighbour `b`, as a march names it. */
  const way = (b: Board, from: Board['X'], to: Board['X']) =>
    DIRS[[0, 1, 2, 3, 4, 5].findIndex((i) => (step(theInputOf(b.G, 0), from, i) as Board['X'] | null)?.id === to.id)] ??
    '';
  /** A plan's orders in words, the heroes' numbers left out (they depend on the order the cases run in). */
  const words = (b: Board, id: number) =>
    must((b.G.turnOrders as unknown as Record<number, (Raw | null)[] | undefined>)[id], 'a plan').map((o) =>
      o === null ? '-' : `${String(o['action'])}|${String(o['target'])}|${String(o['desc'])}`.replace(/\d{4}/g, '#'),
    );
  const plans = (b: Board) => b.G.turnOrders as unknown as Record<number, Raw[]>;
  /** The names the plan's words give, staged as the default seed deals them: the seed names the world's provinces,
   *  and `stageCase` stages alike on every seed the rest these cases read (each realm's race and faith, the wealth). */
  const named = (names: readonly (readonly [Board['X'], string])[]) => {
    for (const [p, name] of names) p.name = name;
  };
  const relief = (more: (b: Board, h: Character, x: Character) => void = () => undefined) => {
    const { b } = fresh(() => ({ bots: [1] }));
    const B = b.X;
    named([[B, 'Wide Waters']]);
    const X = must(b.ring1[0], 'a neighbour');
    (B as unknown as Raw)['_battleUnresolved'] = true;
    const h = standAHero(b, { player: 1, at: B, troops: 2 });
    standAHero(b, { player: 0, at: B, troops: 2 });
    const x = standAHero(b, { player: 1, at: X, troops: 12 });
    plans(b)[h.id] = [hold(), hold(), hold(), hold(), hold()];
    plans(b)[x.id] = [hold(), hold(), hold(), hold(), hold()];
    more(b, h, x);
    runBotPhaseOne(theInputsOf(b.G, new Set([1])), 'muster');
    return b.G.characters.filter((c) => c.player === 1).map((c) => words(b, c.id));
  };
  const feint = (more: (b: Board, g: Character, hero: Character) => void = () => undefined) => {
    const { b } = fresh(() => ({ bots: [1] }));
    const t1 = b.X;
    const S = must(b.ring1[0], 'a neighbour');
    const nbrsOfS = b.nbrs(S);
    const Xf = must(
      b.ring1.find((p) => p !== S && nbrsOfS.includes(p)),
      'a neighbour of both',
    );
    const A = must(
      b.ring2.find((p) => nbrsOfS.includes(p) && b.nbrs(Xf).includes(p)),
      'the ground beside both',
    );
    named([
      [t1, 'Wide Waters'],
      [A, 'Teeth Reef'],
      // the world's own province there, not the copy the realm's view hands back: the plan reads the world's name
      [
        must(
          b.G.world.provinces[
            must(step(theInputOf(b.G, 0), S, 0) as { id: number } | null, 'the ground north-west').id
          ],
          'the world’s province north-west',
        ),
        'Leviathan Abyss',
      ],
    ]);
    b.own(t1, 0);
    b.own(Xf, 0);
    b.own(A, 0);
    b.own(S, 1);
    // a general of four companies: enough for the target, not with the foe's host of fourteen beside it, each a company
    // the realm can't make out
    const g = standAHero(b, { player: 1, at: S, troops: 4, skills: { melee: 2, tactical: 4, march: 1, spy: 0 } });
    const hero = standAHero(b, { player: 1, at: S });
    standAHero(b, { player: 0, at: Xf, troops: 14 });
    plans(b)[standAHero(b, { player: 1, at: Xf }).id] = [hold(), hold(), hold(), hold(), hold()]; // the realm's eyes there
    plans(b)[g.id] = [
      { action: 'move', target: 'dir:' + way(b, S, t1), extra: '', desc: 'Attack ' + t1.name },
      hold(),
      hold(),
      hold(),
      hold(),
    ];
    plans(b)[hero.id] = [hold(), hold(), hold(), hold(), hold()];
    more(b, g, hero);
    runBotPhaseOne(theInputsOf(b.G, new Set([1])), 'order');
    return [words(b, g.id), words(b, hero.id)];
  };
  test('a host locked in battle is joined by an armed hero next door, with no list of units or plan beside him', () => {
    expect(
      JSON.stringify([
        relief(),
        relief((b, _h, x) => {
          // his march written with no words: he is marching already
          plans(b)[x.id] = [{ action: 'move', target: 'dir:NW', extra: '' }, hold(), hold(), hold(), hold()];
        }),
        relief((b) => {
          // a bystander of the realm with no list of units, and a plan
          const y = standAHero(b, { player: 1, at: must(b.ring1[1], 'a neighbour') });
          delete (y as unknown as Raw)['armies'];
          plans(b)[y.id] = [hold(), hold(), hold(), hold(), hold()];
        }),
      ]),
    ).toBe(
      '[[["-","-","-","-","-"],["defend||Hold","defend||Hold","defend||Hold","defend||Hold","defend||Hold"],["move|dir:SE|Reinforce Hero # in the battle for Wide Waters","defend||Hold","defend||Hold","defend||Hold","defend||Hold"]],[["-","-","-","-","-"],["defend||Hold","defend||Hold","defend||Hold","defend||Hold","defend||Hold"],["move|dir:NW|undefined","defend||Hold","defend||Hold","defend||Hold","defend||Hold"]],[["-","-","-","-","-"],["defend||Hold","defend||Hold","defend||Hold","defend||Hold","defend||Hold"],["move|dir:SE|Reinforce Hero # in the battle for Wide Waters","defend||Hold","defend||Hold","defend||Hold","defend||Hold"],["defend||Hold","defend||Hold","defend||Hold","defend||Hold","defend||Hold"]]]',
    );
  });
  // The errands that keep the hero at the general's side from a feint or a second front, by the rows' keys
  test.for(['steal', 'spy', 'encounter', 'challenge', 'hire'])(
    'no feint nor second front is handed to a hero at the general’s side busy with a %s',
    (action) => {
      const [general] = feint((b, _g, hero) => {
        plans(b)[hero.id] = [hold(), { action, target: '', extra: '', desc: '' }, hold(), hold(), hold()];
      });
      expect(must(general, 'his plan')[0], action).toMatch(/^move\|/);
    },
  );
  test('a feint: a unit to a hero at the general’s side, to draw the enemy host off his target', () => {
    // the second front's target, the province to the NW, is named by `feint` itself, so the words hold on any world
    expect(
      JSON.stringify([
        feint(),
        feint((_b, _g, hero) => {
          delete (hero as unknown as Raw)['hp'];
        }),
        feint((b, _g, hero) => {
          // no host of the foe's beside the target: a second front, by a hero of no hit points listed
          b.G.characters
            .filter((c) => c.player === 0)
            .forEach((c) => {
              c.alive = false;
            });
          delete (hero as unknown as Raw)['hp'];
        }),
        feint((b, g) => {
          // the attack written after the hand-over's place: the feint is struck out
          plans(b)[g.id] = [hold('Watch'), ...must(plans(b)[g.id], 'his plan').slice(0, 4)];
        }),
      ]),
    ).toBe(
      '[[["leave_army|Men-at-Arms ##.0|Feint \u2014 Men-at-Arms ##.0 to Hero # to draw Hero # into Teeth Reef","move|dir:SE|Attack Wide Waters","defend||Hold","defend||Hold","defend||Hold"],["move|dir:NE|Feint on Teeth Reef (draw Hero # away from Wide Waters)","defend||Hold","defend||Hold","defend||Hold","defend||Hold"]],[["leave_army|Men-at-Arms ##.0|Feint \u2014 Men-at-Arms ##.0 to Hero # to draw Hero # into Teeth Reef","move|dir:SE|Attack Wide Waters","defend||Hold","defend||Hold","defend||Hold"],["move|dir:NE|Feint on Teeth Reef (draw Hero # away from Wide Waters)","defend||Hold","defend||Hold","defend||Hold","defend||Hold"]],[["leave_army|Men-at-Arms ##.0,Men-at-Arms ##.1|Second front \u2014 2 units to Hero # for Leviathan Abyss","move|dir:SE|Attack Wide Waters","defend||Hold","defend||Hold","defend||Hold"],["move|dir:NW|Attack Leviathan Abyss (second front)","defend||Hold Leviathan Abyss","defend||Hold Leviathan Abyss","defend||Hold Leviathan Abyss","defend||Hold Leviathan Abyss"]],[["leave_army|Men-at-Arms ##.0|Feint \u2014 Men-at-Arms ##.0 to Hero # to draw Hero # into Teeth Reef","defend||Watch","move|dir:SE|Attack Wide Waters","defend||Hold","defend||Hold"],["move|dir:NE|Feint on Teeth Reef (draw Hero # away from Wide Waters)","defend||Hold","defend||Hold","defend||Hold","defend||Hold"]]]',
    );
  });
  test('the pass on no realms and on a world that lacks its lists', () => {
    const results = (calls: readonly (() => unknown)[]) =>
      JSON.stringify(
        calls.map((f) => {
          try {
            const v = f();
            return v instanceof Map ? [...v] : v;
          } catch (e) {
            return `throws ${String(e).split(':')[0] ?? ''}`;
          }
        }),
      );
    const bare = (more: Raw = {}) => ({
      turn: 3,
      players: [{}, {}],
      relations: { '0-1': 'enemy' },
      turnOrders: {},
      ...more,
    });
    expect(
      results([
        () => runBotPhaseOne(theInputsOf(bare({ world: { cols: 2, rows: 1, provinces: [] } }), null), 'order'),
        () => runBotPhaseOne(theInputsOf(bare({ world: { cols: 2, rows: 1, provinces: [] } }), new Set()), 'order'),
        () => runBotPhaseOne(theInputsOf(bare(), new Set([1])), 'order'),
        () => runBotPhaseOne(theInputsOf(bare({ world: { cols: 2, rows: 1, provinces: [] } }), new Set([1])), 'muster'),
        () => runBotPhaseOne(theInputsOf(bare({ world: { cols: 2, rows: 1, provinces: [] } }), new Set([1])), 'order'),
        () => fn('botPins')(theInputOf(bare({ world: { cols: 2, rows: 1, provinces: [] } }), 1)),
        () =>
          fn('botPins')(
            theInputOf(
              bare({
                world: { cols: 2, rows: 1 },
                characters: [
                  { id: 1, player: 0, alive: true, isKing: true, location: 0 },
                  { id: 2, player: 1, alive: true, location: 0, skills: { elemental: 1 } },
                ],
              }),
              1,
            ),
          ),
        () =>
          fn('botPins')(
            theInputOf(
              bare({
                world: { cols: 2, rows: 1, provinces: [{ id: 0, row: 0, col: 0, owner: 1, terrain: 'plains' }, null] },
                characters: [
                  { id: 1, player: 0, alive: true, isKing: true, location: 0 },
                  { id: 2, player: 1, alive: true, location: 0, skills: { elemental: 1 } },
                ],
              }),
              1,
            ),
          ),
      ]),
    ).toBe('[null,null,null,null,null,[],[],[]]');
  });
  test('a feint looks past a visiting host beside the target to the owner’s own (P1-21j)', () => {
    expect(
      JSON.stringify(
        feint((b) => {
          // a host of a second enemy realm stands in the foe's province, listed before the foe's own host
          b.G.relations['1-2'] = 'enemy';
          const foe = must(
            b.G.characters.find((c) => c.player === 0 && c.armies.length > 0),
            'the foe’s host',
          );
          const visitor = standAHero(b, {
            player: 2,
            at: must(b.G.world.provinces[foe.location], 'his province'),
            troops: 2,
          });
          b.G.characters = [visitor, ...b.G.characters.filter((c) => c !== visitor)];
        }),
      ),
    ).toBe(
      '[["leave_army|Men-at-Arms ##.0|Feint \u2014 Men-at-Arms ##.0 to Hero # to draw Hero # into Teeth Reef","move|dir:SE|Attack Wide Waters","defend||Hold","defend||Hold","defend||Hold"],["move|dir:NE|Feint on Teeth Reef (draw Hero # away from Wide Waters)","defend||Hold","defend||Hold","defend||Hold","defend||Hold"]]',
    );
  });
  test('a Master of March forces the second assault, never the last: of two back to back, the second; with a Lightning Advance between them, which stays put, the second too (P1-21j)', () => {
    const marchOf = (second: Raw, third: Raw = hold()) => {
      const { b } = fresh(() => ({ bots: [1] }));
      const g = standAHero(b, { player: 1, at: b.X, troops: 3, skills: { melee: 2, tactical: 2, march: 7, spy: 0 } });
      plans(b)[g.id] = [
        { action: 'move', target: 'dir:E', extra: '', desc: 'Attack the first' },
        second,
        third,
        hold(),
        hold(),
      ];
      runBotPhaseOne(theInputsOf(b.G, new Set([1])), 'order');
      return words(b, g.id).slice(0, 3);
    };
    expect([
      marchOf({ action: 'move', target: 'dir:E', extra: '', desc: 'Attack the second' }),
      marchOf(
        { action: 'lightning_advance', target: 'dir:E', extra: '', desc: 'Lightning strike on the second' },
        { action: 'move', target: 'dir:E', extra: '', desc: 'Attack the third' },
      ),
    ]).toEqual([
      ['move|dir:E|Attack the first', 'forced_march|dir:E|Forced March \u2014 Attack the second', 'defend||Hold'],
      [
        'move|dir:E|Attack the first',
        'lightning_advance|dir:E|Lightning strike on the second',
        'forced_march|dir:E|Forced March \u2014 Attack the third',
      ],
    ]);
  });
  test('a garrison raised with an enemy host next door goes first in the year (P1-21j)', () => {
    const { b } = fresh(() => ({ bots: [1] }));
    const N = must(b.ring1[0], 'a neighbour');
    b.own(b.X, 1);
    const h = standAHero(b, { player: 1, at: b.X });
    standAHero(b, { player: 0, at: N, troops: 6 });
    plans(b)[standAHero(b, { player: 1, at: N }).id] = [hold(), hold(), hold(), hold(), hold()]; // the realm's eyes there
    plans(b)[h.id] = [
      hold(),
      hold(),
      { action: 'recruit', target: 'Men-at-Arms|2,to:garrison', extra: '', desc: 'Raise the garrison' },
      hold(),
      hold(),
    ];
    runBotPhaseOne(theInputsOf(b.G, new Set([1])), 'order');
    expect(words(b, h.id)).toEqual([
      'recruit|Men-at-Arms|2,to:garrison|Raise the garrison',
      'defend||Hold',
      'defend||Hold',
      'defend||Hold',
      'defend||Hold',
    ]);
  });
  test('a Flood mage pins no more provinces than his school lets him cast (P1-21j)', () => {
    const { b } = fresh(() => ({ bots: [1] }));
    b.own(b.X, 1);
    const mage = standAHero(b, {
      player: 1,
      at: b.X,
      skills: { melee: 1, tactical: 1, march: 1, spy: 0, elemental: 1 },
    });
    for (const N of b.ring1.slice(0, 2)) {
      standAHero(b, { player: 0, at: N, troops: 6 });
      standAHero(b, { player: 1, at: N }); // the realm's eyes there
    }
    const pins = fn('botPins')(theInputOf(b.G, 1)) as Map<number, number>;
    expect([pins.size, [...pins.values()].every((id) => id === mage.id)]).toEqual([1, true]);
  });
});
describe('The spellcraft on what no matrix game hands it (P1-10b43)', () => {
  const json = (v: unknown) => JSON.stringify(v);
  /** A world of one realm and the lists named, each other list missing; its map 2 by 1. */
  const aWorld = (lists: Record<string, unknown> = {}) => ({
    turn: 3,
    world: { cols: 2, rows: 1, ...((lists['world'] as object | undefined) ?? {}) },
    players: [{}],
    ...Object.fromEntries(Object.entries(lists).filter(([k]) => k !== 'world')),
  });
  const aProvince = (fields: Record<string, unknown> = {}) => ({
    id: 0,
    row: 0,
    col: 0,
    owner: 0,
    terrain: 'plains',
    name: 'Ashford',
    ...fields,
  });
  const results = (calls: readonly (() => unknown)[]) =>
    json(
      calls.map((f) => {
        try {
          const v = f();
          return v === undefined ? 'undefined' : v;
        } catch (e) {
          return `throws ${String(e).split(':')[0] ?? ''}`;
        }
      }),
    );
  test("the titles a realm with no standings chases: by its own heroes' skills alone, each school, weapon and craft counted", () => {
    const skills = [
      { white: 3 },
      { psychic: 3 },
      { illusory: 3 },
      { elemental: 3 },
      { necromancy: 3 },
      { melee: 3, sage: 3 },
      { tactical: 3, sage: 3 },
      { march: 3, sage: 3 },
      { archery: 3, sage: 3 },
      { naval: 3 },
      { sage: 3 },
      { spy: 3 },
      { explorer: 3 },
      {},
    ];
    expect(
      results([
        ...skills.map(
          (s) => () =>
            fn('botTargetTitles')(
              theInputOf(
                aWorld({
                  characters: [
                    null,
                    { id: 1, player: 0, alive: true, skills: s },
                    { id: 2, player: 1, alive: true, skills: { naval: 9 } },
                    { id: 3, player: 0 },
                  ],
                }),
                0,
              ),
            ),
        ),
        () => fn('botTargetTitles')(theInputOf(aWorld({ players: [{ _botTitles: ['sea'] }] }), 0)),
        () => fn('botTargetTitles')(theInputOf(aWorld(), 1)),
      ]),
    ).toBe(
      '[["arch","marshal","monster"],["arch","marshal","monster"],["arch","marshal","monster"],["arch","marshal","monster"],["arch","marshal","monster"],["marshal","lore","monster"],["marshal","lore","monster"],["marshal","lore","monster"],["marshal","lore","monster"],["sea","marshal","monster"],["lore","marshal","monster"],["spy","marshal","monster"],["carto","marshal","monster"],["marshal","monster"],["sea"],[]]',
    );
  });
  test('the ratings, a title’s focus and a guardian weighed on a hero lacking his skills, his temper, his life or his things', () => {
    const G = aWorld({ characters: [] });
    // the realm's input the helper takes, for the case's world (this file's where a case names none)
    const at =
      (c: Record<string, unknown>, m: unknown, world: unknown = G, ...more: unknown[]) =>
      () =>
        fn('botCanBeatGuardian')(c, m, theInputOf(world, 0), ...more);
    expect(
      results([
        () => fn('botOffensiveMagic')(theInputOf(G, 0), {}, []),
        () => fn('botOffensiveMagic')(theInputOf(G, 0), { skills: { elemental: 1, psychic: 2 } }, []),
        () => fn('botDuelRating')({ maxHp: 20 }),
        () => fn('botDuelRating')({ maxHp: 20, temper: 'Berserk', items: [{}], skills: { melee: 1 } }),
        () => fn('botDuelRating')({ hp: 0, maxHp: 30, temper: 'Brave' }),
        () => fn('botTitleFocusSkill')({ skills: { naval: 2 } }, null),
        () =>
          fn('botTitleFocusSkill')({ skills: { naval: 2, melee: 5, sage: 1 } }, [
            'spy',
            'carto',
            'marshal',
            'lore',
            'sea',
          ]),
        () => fn('botTitleFocusSkill')({ skills: { white: 1, illusory: 3 } }, ['arch']),
        at({}, null),
        // the lair as the realm knows it, with the odds its report told it (R-043)
        at({ id: 1 }, { hp: 10, power: 'Weak' }, G, null, { rumourOdds: { charId: 1, turn: 3, band: 200 } }),
        at({ id: 1 }, { hp: 10, power: 'Weak' }, G, 0, { rumourOdds: { charId: 1, turn: 3, band: 101 } }),
        at({ id: 1 }, { hp: 10, power: 'Weak' }, G, 0, { rumourOdds: { charId: 1, turn: 3, band: 100 } }),
      ]),
    ).toBe('[0,3,20,35,4,null,"sage","illusory",true,true,true,false]');
  });
  test('a lair to raid: none for no province or none listed; a gap, a guardian of no power and one of a power no table names', () => {
    const G = aWorld({ characters: [] });
    const lairs = aProvince({
      features: [
        null,
        { discovered: true, cleared: true, monster: null },
        { discovered: true, ritualSite: true, monster: null },
        { discovered: true, discoveredBy: [0], monster: null },
        {
          discovered: true,
          discoveredBy: [0],
          monster: { hp: 10, power: 'Strange' },
          _rumourOdds: { 0: { charId: 1, turn: 3, band: 101 } },
        },
        {
          discovered: true,
          discoveredBy: [0],
          monster: { hp: 10, power: 'Moderate' },
          _rumourOdds: { 0: { charId: 1, turn: 3, band: 101 } },
        },
      ],
    });
    // the province is named by its id, and its features read from the world that holds it
    const theWorldOf = (p: ReturnType<typeof aProvince>) => aWorld({ characters: [], world: { provinces: [p] } });
    expect(
      results([
        () => fn('botBeatableLairIn')(theInputOf(G, 0), { id: 1, player: 0 }, null),
        () => fn('botBeatableLairIn')(theInputOf(theWorldOf(aProvince()), 0), { id: 1, player: 0 }, aProvince()),
        () => fn('botBeatableLairIn')(theInputOf(theWorldOf(lairs), 0), { id: 1, player: 0 }, lairs),
        () => fn('botBeatableLairIn')(theInputOf(theWorldOf(lairs), 0), { id: 1 }, lairs),
        () => fn('botBeatableLairIn')(theInputOf(theWorldOf(lairs), 0), null, lairs),
        () =>
          fn('botBeatableLair')(theInputOf(aWorld({ world: { provinces: [lairs] } }), 0), {
            id: 1,
            player: 0,
            location: 0,
          }),
      ]),
      // a hero of no realm (the fourth): the lairs on the planning realm's map, with no rumour's odds told him (the
      // rumours tell a realm's own heroes, R-043), so the first unguarded one, 3
    ).toBe('[-1,-1,5,3,"throws TypeError",5]');
  });
  test('a march planned, a path and a quarry on a world lacking its lists or a hero his plan', () => {
    const P0 = aProvince();
    const P1 = aProvince({ id: 1, col: 1 });
    const G = aWorld({ world: { provinces: [P0, P1] }, turnOrders: {}, characters: [] });
    expect(
      results([
        () => fn('botPlannedAttackTarget')(theInputOf(G, 0), { id: 1, location: 0 }),
        () => fn('botPlannedAttackTarget')(theInputOf(G, 0), { id: 1, location: 5 }),
        () =>
          fn('botPlannedAttackTarget')(
            theInputOf(
              aWorld({
                world: { provinces: [P0, P1] },
                characters: [{ id: 1, player: 0, alive: true, location: 0 }],
                turnOrders: {
                  1: [
                    null,
                    { action: 'defend' },
                    { action: 'move', target: 1, desc: '' },
                    { action: 'move', target: 0, desc: 'Attack Ashford' },
                  ],
                },
              }),
              0,
            ),
            { id: 1, location: 0 },
          ),
        () => fn('botPathAny')(theInputOf(G, 0), P0, 1, 3),
        () => fn('botPathAny')(theInputOf(G, 0), P0, 0, 3),
        () => fn('botPathAny')(theInputOf(G, 0), null, 1, 3),
        () => fn('botPathAny')(theInputOf(G, 0), P0, null, 3),
        () => fn('botPathAny')(theInputOf(G, 0), P0, 1, 0),
        () => fn('botPathLenAny')(theInputOf(G, 0), P0, 1, 3),
        () => fn('botPathLenAny')(theInputOf(G, 0), P0, 7, 3),
        () => fn('botHuntTarget')(theInputOf(G, 0), { skills: {}, location: 0 }, 3, null),
        () => fn('botHuntTarget')(theInputOf(G, 0), { skills: { melee: 3 }, location: 9 }, 3, null),
        () =>
          fn('botHuntTarget')(
            theInputOf(aWorld({ world: { provinces: [P0] } }), 0),
            { skills: { archery: 3 }, location: 0 },
            3,
            null,
          ),
        () =>
          fn('botHuntTarget')(
            theInputOf(
              aWorld({
                turn: 0,
                world: { provinces: [P0, P1] },
                relations: { '0-1': 'enemy' },
                players: [{ _botIntel: { generals: {}, heroes: { 5: { turn: 0, provId: 1, units: 0 } } } }, {}],
                characters: [{ id: 5, player: 1, alive: true, location: 1, maxHp: 20 }],
              }),
              0,
            ),
            { id: 1, player: 0, skills: { melee: 3 }, location: 0, maxHp: 40 },
            3,
            null,
          ),
        () => fn('botRaidTarget')(theInputOf(aWorld(), 0), P0, 3),
        () => fn('botRaidTarget')(theInputOf(aWorld({ world: { provinces: [null, P1] } }), 0), P0, 3),
      ]),
    ).toBe('[null,null,0,[2],[],null,null,null,1,null,null,null,null,null,null,null]');
  });
  test('a cast plan with no choices or no province, and the cross-training on a world lacking its lists', () => {
    const P0 = aProvince();
    expect(
      results([
        () => fn('botCastPlan')(theInputOf(aWorld(), 0), { skills: {} }, null, null),
        () =>
          fn('botCastPlan')(
            theInputOf(aWorld({ world: { provinces: [P0] }, relations: {} }), 0),
            { id: 1, skills: {}, location: 0 },
            P0,
            null,
          ),
        () =>
          fn('botCastPlan')(
            theInputOf(
              aWorld({
                world: { provinces: [P0] },
                relations: {},
                players: undefined,
                characters: [null, { id: 2, player: 0, alive: true, isKing: true, location: 0 }],
              }),
              0,
            ),
            { id: 1, skills: { white: 1 }, location: 0 },
            P0,
            { max: 0 },
          ),
        () =>
          fn('botCastPlan')(
            theInputOf(
              aWorld({
                world: { provinces: [P0] },
                relations: {},
                players: [{ alignment: 'Divine' }],
                characters: [{ id: 2, player: 0, alive: true, isKing: true, location: 0 }],
              }),
              0,
            ),
            { id: 1, skills: { white: 1 }, location: 0 },
            P0,
            null,
          ),
        () => fn('botCrossTrainSkill')(theInputOf(aWorld(), 0), { id: 1, location: 0 }),
        () =>
          fn('botCrossTrainSkill')(
            theInputOf(
              aWorld({
                turnOrders: {},
                characters: [
                  null,
                  { id: 1, player: 0, alive: true, location: 0, skills: { sage: 1 } },
                  { id: 2, player: 0, alive: true, location: 0 },
                ],
              }),
              0,
            ),
            { id: 1, location: 0, skills: { sage: 1 } },
          ),
      ]),
    ).toBe(
      '[[],[],[{"action":"cast_spell","target":"Bless Province","extra":"0","desc":"Cast Bless Province on Ashford"}],[{"action":"cast_spell","target":"Bless Province","extra":"0","desc":"Cast Bless Province on Ashford"}],null,"sage"]',
    );
  });
  test("the actions pass on no realms, on a world of no map, with no orders or a hero's life unknown", () => {
    const P0 = aProvince();
    const play = (G: Raw) => {
      fn('runBotActions')(theInputsOf(G, new Set([0])));
      return G['turnOrders'];
    };
    expect(
      results([
        () => fn('runBotActions')(theInputsOf(aWorld(), null)),
        () => fn('runBotActions')(theInputsOf(aWorld(), new Set())),
        () => fn('runBotActions')(theInputsOf({ players: [{}] }, new Set([0]))),
        () => play(aWorld({ world: { provinces: [P0] } })),
        () =>
          play(
            aWorld({
              world: { provinces: [P0] },
              characters: [null, { id: 1, player: 0, alive: true, location: 0, hp: 5, maxHp: 20 }],
            }),
          ),
        () =>
          play(
            aWorld({
              world: { provinces: [P0] },
              characters: [{ id: 1, player: 0, alive: true, location: 0, hp: 5, maxHp: 20 }],
            }),
          ),
        () =>
          play(
            aWorld({
              world: { provinces: [P0] },
              characters: [{ id: 1, player: 0, alive: true, location: 0, armies: [null] }],
            }),
          ),
        () =>
          play(
            aWorld({
              world: { provinces: [P0] },
              characters: [{ id: 1, player: 0, alive: true, location: 0, hp: 20, maxHp: 20 }],
            }),
          ),
        () =>
          fn('botFillOrders')(
            theInputOf(aWorld({ world: { provinces: [P0] }, characters: [] }), 0),
            { id: 1, location: 0, skills: {} },
            [],
            [],
          ),
      ]),
    ).toBe(
      '["undefined","undefined","undefined",{},{"1":[{"action":"rest","target":"","extra":"","desc":"Rest & heal"},{"action":"rest","target":"","extra":"","desc":"Rest & heal"},{"action":"rest","target":"","extra":"","desc":"Rest & heal"},{"action":"rest","target":"","extra":"","desc":"Rest & heal"},{"action":"rest","target":"","extra":"","desc":"Rest & heal"}]},{"1":[{"action":"rest","target":"","extra":"","desc":"Rest & heal"},{"action":"rest","target":"","extra":"","desc":"Rest & heal"},{"action":"rest","target":"","extra":"","desc":"Rest & heal"},{"action":"rest","target":"","extra":"","desc":"Rest & heal"},{"action":"rest","target":"","extra":"","desc":"Rest & heal"}]},{"1":[{"action":"explore","target":"","extra":"","desc":"Explore Ashford"},{"action":"explore","target":"","extra":"","desc":"Explore Ashford"},{"action":"explore","target":"","extra":"","desc":"Explore Ashford"},{"action":"explore","target":"","extra":"","desc":"Explore Ashford"},{"action":"explore","target":"","extra":"","desc":"Explore Ashford"}]},{"1":[{"action":"explore","target":"","extra":"","desc":"Explore Ashford"},{"action":"explore","target":"","extra":"","desc":"Explore Ashford"},{"action":"explore","target":"","extra":"","desc":"Explore Ashford"},{"action":"explore","target":"","extra":"","desc":"Explore Ashford"},{"action":"explore","target":"","extra":"","desc":"Explore Ashford"}]},[{"action":"explore","target":"","extra":"","desc":"Explore Ashford"},{"action":"explore","target":"","extra":"","desc":"Explore Ashford"},{"action":"explore","target":"","extra":"","desc":"Explore Ashford"},{"action":"explore","target":"","extra":"","desc":"Explore Ashford"},{"action":"explore","target":"","extra":"","desc":"Explore Ashford"}]]',
    );
  });
  test('a spy’s target and the practice fallback on a world lacking its players’ records or a province its map', () => {
    const P0 = aProvince();
    expect(
      results([
        () => fn('botSpyTarget')(theInputOf(aWorld({ world: { provinces: [P0] } }), 0), { id: 1, location: 5 }, 3),
        () =>
          fn('botSpyTarget')(
            theInputOf(aWorld({ world: { provinces: [P0] }, characters: [] }), 0),
            { id: 1, location: 0 },
            3,
          ),
        () =>
          fn('botSpyTarget')(
            theInputOf(aWorld({ world: { provinces: [P0] }, characters: [], players: undefined }), 0),
            { id: 1, location: 0 },
            3,
          ),
        () =>
          fn('botSpyTarget')(
            theInputOf(
              aWorld({
                world: { provinces: [aProvince({ owner: 1 }), aProvince({ id: 1, col: 1 })] },
                players: [{ _botSpyMemo: { 0: 0 } }, {}],
                relations: { '0-1': 'enemy' },
                characters: [{ id: 1, player: 0, alive: true, location: 0 }],
              }),
              0,
            ),
            { id: 1, player: 0, location: 0 },
            3,
          ),
        () =>
          fn('botPracticeFallback')(theInputOf(aWorld({ world: { provinces: [P0] }, characters: [] }), 0), {
            id: 1,
            location: 0,
            skills: {},
          }),
        () =>
          fn('botPracticeFallback')(
            theInputOf(aWorld({ world: { provinces: [P0] }, characters: [] }), 0),
            { id: 1, location: 0, skills: {} },
            { moving: true },
          ),
        () =>
          fn('botPracticeFallback')(
            theInputOf(aWorld({ world: { provinces: [aProvince({ exploredBy: { 0: 100 } })] }, characters: [] }), 0),
            { id: 1, location: 0, skills: { sage: 5 } },
          ),
      ]),
    ).toBe(
      '[null,null,null,{"X":{"id":0,"row":0,"col":0,"name":"Ashford"},"d":0,"sc":18},{"action":"explore","target":"","extra":"","desc":"Explore Ashford"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee"}]',
    );
  });
});

// ── The bots plan their routes on their own realm's map (R-043) ─────────────────────────────────────────────────────
// A route crosses only what the realm's report draws: a province it has never seen is a blank, not crossed, whatever
// lies there; one it remembers is crossed as its memory has it.
describe("The bots plan their routes on their own realm's map (B-17j1, R-043)", () => {
  /** A row of four provinces held as named, on a map wide enough not to close the row into a ring; realm 0's hero
   * stands in the first, so it sees the first and the second. */
  const aRowOfFour = (owners: readonly (number | null)[], realm0: Record<string, unknown> = {}): Raw => ({
    turn: 3,
    players: [realm0, {}],
    relations: { '0-1': THE_STATES_TWO_REALMS_STAND_IN.allied },
    characters: [{ id: 1, name: 'Edric', alive: true, player: 0, location: 0, skills: {}, armies: [] }],
    world: {
      cols: 8,
      rows: 1,
      provinces: owners.map((owner, i) => ({
        id: i,
        row: 0,
        col: i,
        owner,
        terrain: 'plains',
        name: `Hold${String(i)}`,
        tax: 1,
      })),
    },
  });
  const theFirst = (G: Raw) => (G['world'] as { provinces: readonly unknown[] }).provinces[0];
  test('an unarmed route does not cross a province the realm has never seen, and crosses one it remembers', () => {
    const blank = aRowOfFour([0, null, null, null]);
    expect(fn('botPathAny')(theInputOf(blank, 0), theFirst(blank), 3, 5), 'the third never seen').toBeNull();
    expect(
      fn('botPathDirs')(theInputOf(blank, 0), 0, theFirst(blank), 3, 5, true),
      'the same, a hero unarmed',
    ).toBeNull();
    const remembered = aRowOfFour([0, null, null, null], {
      _provMemory: { 2: { terrain: 'plains', owner: null, tax: 1, armyTypes: [] } },
    });
    expect(
      fn('botPathAny')(theInputOf(remembered, 0), theFirst(remembered), 3, 5),
      'the third remembered',
    ).toHaveLength(3);
    expect(
      fn('botPathDirs')(theInputOf(remembered, 0), 0, theFirst(remembered), 3, 5, true),
      'a hero unarmed',
    ).toHaveLength(3);
  });
  test("an armed route does not cross an ally's province the realm has never seen, and crosses one it remembers as the ally's", () => {
    const blank = aRowOfFour([0, 1, 1, null]);
    expect(fn('botPathDirs')(theInputOf(blank, 0), 0, theFirst(blank), 3, 5), 'the third never seen').toBeNull();
    // remembered as the ally's (no one holds it now): crossed as the realm last saw it
    const remembered = aRowOfFour([0, 1, null, null], {
      _provMemory: { 2: { terrain: 'plains', owner: 1, tax: 1, armyTypes: [] } },
    });
    expect(
      fn('botPathDirs')(theInputOf(remembered, 0), 0, theFirst(remembered), 3, 5),
      'the third remembered',
    ).toHaveLength(3);
  });
});

// ── The bots choose where to march from their own realm's map (R-043) ──────────────────────────────────────────────
// A host's next province is chosen among what the realm's report draws: a province it has never seen is no target,
// and a blank beside the ground it stands on is an open edge (country still to explore), whoever holds it.
describe("The bots choose where to march from their own realm's map (B-17j3, R-043)", () => {
  /** A row of four provinces held as named, realm 1 an ally; realm 0's host of four companies stands in the first,
   *  so the realm sees the first and the second, and the third and the fourth are blank unless remembered. */
  const aRowOfFour = (owners: readonly (number | null)[], realm0: Record<string, unknown> = {}): Raw => ({
    turn: 3,
    players: [realm0, {}],
    relations: { '0-1': THE_STATES_TWO_REALMS_STAND_IN.allied },
    characters: [
      {
        id: 1,
        name: 'Edric',
        alive: true,
        player: 0,
        location: 0,
        skills: {},
        armies: Array.from({ length: 4 }, () => ({ type: 'Militia', quality: 'Average', race: 'Human' })),
      },
    ],
    world: {
      cols: 8,
      rows: 1,
      provinces: owners.map((owner, i) => ({
        id: i,
        row: 0,
        col: i,
        owner,
        terrain: 'plains',
        name: `Hold${String(i)}`,
        tax: 1,
      })),
    },
  });
  const theProvince = (G: Raw, id: number) => (G['world'] as { provinces: readonly unknown[] }).provinces[id];
  const theHost = (G: Raw) => (G['characters'] as readonly unknown[])[0];
  /** The province a host scanning from the second (where its march has brought it) picks, or null for none. */
  const theScansTarget = (G: Raw) => {
    const scan = fn('botScanTargets')(
      theInputOf(G, 0),
      theHost(G),
      theProvince(G, 1),
      fn('botBattleForce')(theInputOf(G, 0), theHost(G), null, 'plain', undefined),
      fn('botTuning')(theInputOf(G, 0), 0),
      new Set([1]),
    ) as { best: { N: { id: number } } | null };
    return scan.best ? scan.best.N.id : null;
  };
  test("a host weighs the sea beside it with its own leader's lift: two Gilded Lances on one galleon sail under Naval 8 only", () => {
    const beside = (naval: number): Raw => ({
      turn: 3,
      players: [{}],
      relations: {},
      characters: [
        {
          id: 1,
          name: 'Edric',
          alive: true,
          player: 0,
          location: 0,
          skills: { naval },
          armies: ['Galleon Fleet', 'Gilded Lances', 'Gilded Lances'].map((type) => ({
            type,
            quality: 'Average',
            race: 'Human',
          })),
        },
      ],
      world: {
        cols: 2,
        rows: 1,
        provinces: [
          { id: 0, row: 0, col: 0, owner: 0, terrain: 'plains', name: 'Hold0', tax: 1 },
          { id: 1, row: 0, col: 1, owner: null, terrain: 'sea', name: 'Grey Water', tax: 1 },
        ],
      },
    });
    const theTarget = (G: Raw) => {
      const scan = fn('botScanTargets')(
        theInputOf(G, 0),
        theHost(G),
        theProvince(G, 0),
        fn('botBattleForce')(theInputOf(G, 0), theHost(G), null, 'plain', undefined),
        fn('botTuning')(theInputOf(G, 0), 0),
        new Set([0]),
      ) as { best: { N: { id: number } } | null };
      return scan.best ? scan.best.N.id : null;
    };
    expect({ underACaptain: theTarget(beside(7)), underAnAdmiral: theTarget(beside(8)) }).toEqual({
      underACaptain: null,
      underAnAdmiral: 1,
    });
  });
  test('a host picks no province its realm has never seen, and picks one it remembers', () => {
    expect(theScansTarget(aRowOfFour([0, null, null, null])), 'the third never seen').toBeNull();
    const remembered = aRowOfFour([0, null, null, null], {
      _provMemory: { 2: { terrain: 'plains', owner: null, tax: 1, armyTypes: [] } },
    });
    expect(theScansTarget(remembered), 'the third remembered').toBe(2);
  });
  test("a province beside a blank is on the edge, and one beside an ally's province the realm remembers is not", () => {
    const blank = aRowOfFour([0, 1, 1, null]);
    expect(fn('botIsEdge')(theInputOf(blank, 0), theProvince(blank, 1)), 'the third never seen').toBe(true);
    const remembered = aRowOfFour([0, 1, 1, null], {
      _provMemory: { 2: { terrain: 'plains', owner: 1, tax: 1, armyTypes: [] } },
    });
    expect(
      fn('botIsEdge')(theInputOf(remembered, 0), theProvince(remembered, 1)),
      "the third remembered as the ally's",
    ).toBe(false);
  });
  test('the search for the nearest edge heads for a province beside a blank, as the edge test counts it', () => {
    // its own first province is no edge (its only neighbour is its ally's); the ally's beside it borders a blank
    const blank = aRowOfFour([0, 1, 1, null]);
    expect(fn('botIsEdge')(theInputOf(blank, 0), theProvince(blank, 0)), 'the first, beside its ally').toBe(false);
    expect(fn('botFrontierTarget')(theInputOf(blank, 0), theProvince(blank, 0)), 'the second, beside a blank').toBe(1);
  });
  /** A row of four provinces, each as named (land or sea, holder, tax, who visited it), realm 0's hero with the
   *  companies named in the first (its own land), so the realm sees the first and the second, and the third and the
   *  fourth are blank unless visited. The strikes' weights as their own cases stage them. */
  const aRowForAStrike = (
    cells: readonly Readonly<Record<string, unknown>>[],
    armies: readonly unknown[],
    realm0: Record<string, unknown> = {},
  ): Raw => ({
    turn: 3,
    players: [realm0, {}],
    relations: { '0-1': THE_STATES_TWO_REALMS_STAND_IN.allied },
    characters: [{ id: 1, name: 'Edric', alive: true, player: 0, location: 0, skills: {}, armies }],
    world: {
      cols: 8,
      rows: 1,
      provinces: cells.map((cell, i) => ({ id: i, row: 0, col: i, name: `Hold${String(i)}`, ...cell })),
    },
  });
  const theStrikesWeights = { kingAttackMargin: 1.2, heroAttackMargin: 1.2, taxScoreWeight: 2, rivalBias: 1 };
  /** The province a strike makes for, or null for none. */
  const theStrikesTarget = (strike: 'botSeaStrike' | 'botAirStrike', G: Raw) => {
    const result = fn(strike)(theInputOf(G, 0), theHost(G), theProvince(G, 0), 1000, theStrikesWeights, 3) as {
      N: { id: number };
    } | null;
    return result ? result.N.id : null;
  };
  const aCompanyOf = (type: string) => ({ type, quality: 'Average', race: 'Elven' });
  const aFleet = [aCompanyOf('Elven Galleys'), aCompanyOf('Elven Galleys')];
  const ourLand = { terrain: 'plains', owner: 0, tax: 1 };
  const openWater = (tax: number) => ({ terrain: 'sea', owner: null, tax });
  test('a fleet makes for no sea its realm has never mapped', () => {
    const richBlank = aRowForAStrike([ourLand, openWater(1), openWater(5), openWater(1)], aFleet);
    expect(theStrikesTarget('botSeaStrike', richBlank), 'the rich third never seen').toBe(1);
  });
  test("a fleet sails through no sea its realm has never mapped (an ally's) to a rich one beyond", () => {
    const beyondABlank = aRowForAStrike(
      [ourLand, openWater(1), { terrain: 'sea', owner: 1, tax: 0 }, { ...openWater(5), visitedBy: [0] }],
      aFleet,
    );
    expect(theStrikesTarget('botSeaStrike', beyondABlank), 'the rich fourth visited, beyond the blank third').toBe(1);
  });
  const flyers = [aCompanyOf('Eagle Riders'), aCompanyOf('Eagle Riders')];
  const richLand = { terrain: 'plains', owner: null, tax: 5 };
  test('a flying column makes for no province its realm has never mapped', () => {
    const richBlank = aRowForAStrike([ourLand, openWater(1), richLand, openWater(1)], flyers);
    expect(theStrikesTarget('botAirStrike', richBlank), 'the rich third never seen').toBe(1);
  });
  test("a flying column flies over no province its realm has never mapped (an ally's) to a rich one beyond", () => {
    const beyondABlank = aRowForAStrike(
      [ourLand, openWater(1), { terrain: 'plains', owner: 1, tax: 0 }, { ...richLand, visitedBy: [0] }],
      flyers,
    );
    expect(theStrikesTarget('botAirStrike', beyondABlank), 'the rich fourth visited, beyond the blank third').toBe(1);
  });
});

// ── The bots weigh a province by their own realm's map (R-043) ───────────────────────────────────────────────────────
// A province the realm only remembers is weighed by its land and its holder as the realm last saw them, whatever lies
// there now: one flooded since is still land, one taken since is still its old holder's.
describe("The bots weigh a province by their own realm's map (B-17j2, R-043)", () => {
  /** A row of provinces on a map wide enough not to close the row into a ring, each no one's plains unless named;
   *  realm 0 the bot's, at war with realm 1 and allied to realm 2; realm 0's own fields and the characters as given. */
  const aRow = (
    lands: readonly Raw[],
    realm0: Raw = {},
    characters: readonly Raw[] = [],
    rivals: readonly Raw[] = [],
  ): Raw => ({
    turn: 6,
    players: [{ gold: 40, alignment: 'Good', race: 'Human', ...realm0 }, rivals[0] ?? {}, rivals[1] ?? {}],
    relations: { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar, '0-2': THE_STATES_TWO_REALMS_STAND_IN.allied },
    turnOrders: {},
    characters: [...characters],
    world: {
      cols: 8,
      rows: 1,
      provinces: lands.map((f, i) => ({
        id: i,
        row: 0,
        col: i,
        owner: null,
        terrain: 'plains',
        name: `Hold${String(i)}`,
        tax: 1,
        ...f,
      })),
    },
  });
  const aHero = (fields: Raw = {}): Raw => ({
    id: 1,
    name: 'Wren',
    player: 0,
    alive: true,
    location: 0,
    maxHp: 20,
    hp: 20,
    skills: {},
    armies: [],
    ...fields,
  });
  const militia = (n: number) =>
    Array.from({ length: n }, () => ({ type: 'Militia', quality: 'Average', race: 'Human' }));
  /** Realm 0's memory of the third province: plains, held as given. */
  const theThirdRemembered = (owner: number | null): Raw => ({
    _provMemory: { 2: { terrain: 'plains', owner, tax: 1, armyTypes: [] } },
  });
  const theProvinces = (G: Raw) => (G['world'] as { provinces: readonly unknown[] }).provinces;
  test('a scout goes to a province flooded since his realm last saw it, as the land it remembers', () => {
    // realm 0 holds the first, the second it has mapped whole; the third, remembered as plains, lies under a flood now
    const G = aRow(
      [
        { owner: 0, exploredBy: { 0: 100 } },
        { exploredBy: { 0: 100 } },
        { terrain: 'sea', _flood: { orig: 'plains' } },
      ],
      theThirdRemembered(null),
    );
    expect((fn('botScoutTarget')(theInputOf(G, 0), aHero(), 4) as { X: Raw } | null)?.X['id']).toBe(2);
  });
  test("a war's prize is a rival's province beyond the border flooded since, as the land the realm remembers", () => {
    const G = aRow(
      [{ owner: 0 }, {}, { owner: 1, terrain: 'sea', _flood: { orig: 'plains' } }],
      theThirdRemembered(1),
      [aHero({ armies: militia(12) })],
    );
    expect(fn('botWarPrize')(theInputOf(G, 0), 1)).toBe(true);
  });
  test("a host strikes at a province remembered as an enemy's, though an ally holds it now", () => {
    // the second is the ally's, at realm 0's border; the third, beyond it, realm 0 last saw held by its enemy
    const G = aRow([{ owner: 0 }, { owner: 2 }, { owner: 2 }], theThirdRemembered(1), [aHero({ armies: militia(6) })]);
    const T = { kingAttackMargin: 1.2, heroAttackMargin: 1.2, taxScoreWeight: 1, rivalBias: 2 };
    const strike = fn('botDistantStrike')(
      theInputOf(G, 0),
      aHero({ armies: militia(6) }),
      theProvinces(G)[0],
      1000,
      T,
      2,
    ) as {
      stageId: number;
    } | null;
    expect(strike?.stageId, "staged in the ally's province at the border").toBe(1);
  });
  test("a slayer goes for his lessons where his king's march ends, remembered as no one's, though an enemy holds it now", () => {
    // the king, a province ahead of his slayer, marches two provinces east, to the fourth, which realm 0 last saw held
    // by no one; realm 1 holds it now
    const move = (to: number) => ({ action: 'move', target: String(to), extra: '', desc: 'March' });
    const hold = { action: 'defend', target: '', extra: '', desc: 'Hold' };
    const G: Raw = {
      ...aRow(
        [{ owner: 0 }, { owner: 0 }, {}, { owner: 1 }],
        { _provMemory: { 3: { terrain: 'plains', owner: null, tax: 1, armyTypes: [] } } },
        [
          aHero({ isKing: true, location: 1, skills: { melee: 6, archery: 4 } }),
          aHero({ id: 2, name: 'Ash', _botRole: 'slayer', skills: { melee: 1 } }),
        ],
      ),
      turnOrders: { 1: [move(2), move(3), hold, hold, hold] },
    };
    fn('botRunSlayerSchool')(theInputOf(G, 0), { leaders: [] });
    expect(((G['turnOrders'] as Record<number, readonly (Raw | null)[]>)[2] ?? []).map((o) => o?.['desc'])).toContain(
      'To Wren for training',
    );
  });
  test('a spy goes for an enemy capital his realm last saw held by the enemy, though another realm holds it now', () => {
    // realm 1's capital is the fourth, two beyond realm 0's land: remembered as realm 1's, held by realm 2 now; realm
    // 1's king stands in the sixth, its land
    const G = aRow(
      [{ owner: 0 }, { owner: 0 }, {}, { owner: 2 }, {}, { owner: 1 }],
      // its memory keeps the crown it saw there, as a save's memory does (isHomeCapitalOfOwner)
      { _provMemory: { 3: { terrain: 'plains', owner: 1, tax: 1, armyTypes: [], isHomeCapitalOfOwner: true } } },
      [
        aHero({ id: 1, isKing: true }),
        aHero({ id: 2, name: 'Ash', location: 1, skills: { spy: 3 } }),
        aHero({ id: 4, name: 'Bram', skills: { tactical: 4, melee: 4 } }),
        aHero({ id: 5, name: 'Cara', skills: { tactical: 4, melee: 4 } }),
        aHero({ id: 3, name: 'Corwin', player: 1, isKing: true, location: 5 }),
      ],
      [{ homeProvinceId: 3, name: 'Hollin' }],
    );
    fn('runBotMovement')(theInputsOf(G, new Set([0])), {});
    expect(((G['turnOrders'] as Record<number, readonly (Raw | null)[]>)[2] ?? []).map((o) => o?.['desc'])).toContain(
      'Spy on Hollin',
    );
  });
});
describe('The bots plan their marches with the move pools the turn counts (#950)', () => {
  const company = (type: string, fields: Record<string, unknown> = {}) => ({ type, quality: 'Average', ...fields });
  /** A hero of realm 0 (a computer realm works out its own columns' pace, and knows the minor titles from its Titles
   *  card: R-043) leading `armies`, his skills as given, in a world of turn 5 (the titles public) whose minor
   *  titles `held` he holds: a hero of realm 1 out-marches and out-sails him for each one he doesn't. */
  const aHeroAndHisWorld = (armies: unknown[], skills: Record<string, number>, held: string[] = []) => {
    const hero = { id: 7, player: 0, alive: true, location: 0, skills, armies };
    const rival = {
      id: 8,
      player: 1,
      alive: true,
      location: 0,
      skills: { march: held.includes('swift') ? 0 : 9, naval: held.includes('seawolf') ? 0 : 9 },
      armies: [],
    };
    const _minorHolders = Object.fromEntries(held.map((slug) => [slug, { charId: hero.id }]));
    return { hero, G: { turn: 5, characters: [hero, rival], players: [{}, {}], _minorHolders } };
  };
  const landReach = (armies: unknown[], skills: Record<string, number>, held: string[] = []) => {
    const { hero, G } = aHeroAndHisWorld(armies, skills, held);
    return fn('botLandReach')(theInputOf(G, 0), hero);
  };
  test("a column's reach is its move pool, capped at the season's orders: the Swift's and the Sea-Wolf's points, no illusion setting the pace, a lifted host flying", () => {
    const sea = (armies: unknown[], skills: Record<string, number>, held: string[] = []) => {
      const { hero, G } = aHeroAndHisWorld(armies, skills, held);
      return fn('botSeaReach')(theInputOf(G, 0), hero);
    };
    expect({
      leviesAtMarch3: landReach([company('Shieldwall Levies')], { march: 3 }),
      leviesAtMarch3UnderTheSwift: landReach([company('Shieldwall Levies')], { march: 3 }, ['swift']),
      lancesWithAnIllusionOfLevies: landReach(
        [company('Free Lances'), company('Shieldwall Levies', { _phantom: true })],
        {},
      ),
      leviesLiftedByEagles: landReach([company('Eagle Riders'), company('Shieldwall Levies')], {}),
      lancesUnderTheSwiftStillFive: landReach([company('Free Lances')], { march: 5 }, ['swift']),
      galleonsAtNaval1: sea([company('Galleon Fleet')], { naval: 1 }),
      galleonsAtNaval1UnderTheSeaWolf: sea([company('Galleon Fleet')], { naval: 1 }, ['seawolf']),
      eaglesAlone: landReach([company('Eagle Riders')], {}),
    }).toEqual({
      leviesAtMarch3: 3,
      leviesAtMarch3UnderTheSwift: 4,
      lancesWithAnIllusionOfLevies: 4,
      leviesLiftedByEagles: 5,
      lancesUnderTheSwiftStillFive: 5,
      galleonsAtNaval1: 3,
      galleonsAtNaval1UnderTheSeaWolf: 4,
      eaglesAlone: 5,
    });
  });
  test('the companies a bot is about to recruit set the pace with the column it leads', () => {
    const { hero, G } = aHeroAndHisWorld([company('Free Lances')], { march: 3 }, ['swift']);
    expect([
      fn('botLandReach')(theInputOf(G, 0), hero),
      fn('botLandReach')(theInputOf(G, 0), hero, [company('Shieldwall Levies')]),
    ]).toEqual([5, 4]);
  });
});
describe("The war's reckoning and the assaults on what no matrix game hands them (P1-10b44)", () => {
  /** A world of two realms, at war, and the lists named, each other list missing; its map 2 by 1. */
  const aWorld = (lists: Record<string, unknown> = {}) => ({
    turn: 3,
    relations: { '0-1': 'enemy' },
    players: [{}, {}],
    ...lists,
    world: { cols: 2, rows: 1, ...((lists['world'] as object | undefined) ?? {}) },
  });
  const aProvince = (fields: Record<string, unknown> = {}) => ({
    id: 0,
    row: 0,
    col: 0,
    owner: 0,
    terrain: 'plains',
    name: 'Ashford',
    tax: 1,
    ...fields,
  });
  const results = (calls: readonly (() => unknown)[]) =>
    JSON.stringify(
      calls.map((f) => {
        try {
          const v = f();
          return v === undefined ? 'undefined' : v;
        } catch (e) {
          return `throws ${String(e).split(':')[0] ?? ''}`;
        }
      }),
    );
  test('the naval checks on a host of no units, or of a gap', () => {
    expect(
      results([
        () => fn('botSeaCap')(undefined),
        () => fn('botSeaCap')([null]),
        () => fn('botIsLoadedFleet')(null),
        () => fn('botIsLoadedFleet')([null]),
      ]),
    ).toBe('["all","all",false,false]');
  });
  test("a bot's sea lift is the turn's: a Great Turtle's two berths, a Naval 8 admiral's doubled hulls, no illusion aboard", () => {
    const company = (type: string, fields: Record<string, unknown> = {}) => ({ type, quality: 'Average', ...fields });
    const twoLances = [company('Gilded Lances'), company('Gilded Lances')];
    const aCaptain = { skills: { naval: 7 } };
    const anAdmiral = { skills: { naval: 8 } };
    expect({
      aTurtleCarriesTwo: fn('botSeaCap')([company('Great Turtles'), ...twoLances], aCaptain),
      aGalleonCarriesOneUnderACaptain: fn('botSeaCap')([company('Galleon Fleet'), ...twoLances], aCaptain),
      aGalleonCarriesTwoUnderAnAdmiral: fn('botSeaCap')([company('Galleon Fleet'), ...twoLances], anAdmiral),
      anIllusionTakesNoBerth: fn('botSeaCap')(
        [company('Galleon Fleet'), company('Gilded Lances'), company('Gilded Lances', { _phantom: true })],
        aCaptain,
      ),
    }).toEqual({
      aTurtleCarriesTwo: 'sea',
      aGalleonCarriesOneUnderACaptain: 'land',
      aGalleonCarriesTwoUnderAnAdmiral: 'sea',
      anIllusionTakesNoBerth: 'sea',
    });
  });
  test("a realm's strength, a rival's and its war book on a world lacking its lists, its intel or its turn", () => {
    const heroOfNoUnits = { id: 1, alive: true, player: 0, location: 0 };
    expect(
      results([
        () => fn('botOwnPower')(theInputOf(aWorld(), 0)),
        () =>
          fn('botOwnPower')(
            theInputOf(
              aWorld({
                characters: [null, heroOfNoUnits],
                world: { provinces: [null, aProvince({ id: 1, col: 1, tax: 3 })] },
              }),
              0,
            ),
          ),
        () =>
          fn('botRivalPower')(
            theInputOf(
              aWorld({
                players: [{ _botIntel: {} }],
                characters: [heroOfNoUnits],
                world: { provinces: [aProvince()] },
              }),
              0,
            ),
            0,
          ),
        () => fn('botWarBook')(theInputOf(aWorld({ players: undefined }), 0), 1),
        () => fn('botWarBook')(theInputOf(aWorld({ turn: 0 }), 0), 1),
        () => fn('botWarBook')(theInputOf(aWorld({ turn: undefined }), 0), 1),
        () => fn('botWarPrize')(theInputOf(aWorld({ characters: [heroOfNoUnits] }), 0), 1),
      ]),
    ).toBe('[0,9,13,{},{"since":0},{"since":0},false]');
  });
  test('the war weighed with no choices, for a realm of no name, and a rival’s capital of no garrison nor host', () => {
    const G = aWorld({
      players: [{}, { homeProvinceId: 1 }],
      characters: [
        { id: 1, alive: true, player: 0, location: 1, armies: [] },
        { id: 2, alive: true, player: 1, location: 1 },
      ],
      world: { provinces: [aProvince(), aProvince({ id: 1, col: 1, owner: 1, characters: [1, 2] })] },
    });
    expect(
      results([
        () => fn('botWarAssess')(theInputOf(aWorld({ characters: [] }), 0), 1, undefined),
        () => fn('botWarAssess')(theInputOf(G, 0), 1, null),
      ]),
    ).toBe(
      '[{"decision":null,"why":"","ratio":0,"thr":0.75,"prize":false,"expanding":false,"opp":[],"losingElsewhere":false,"wins":0,"losses":0},{"decision":null,"why":"","ratio":0.38461538461538464,"thr":0.75,"prize":false,"expanding":false,"opp":["capital unguarded"],"losingElsewhere":false,"wins":0,"losses":0}]',
    );
  });
  test('the assaults from valuable ground of no characters nor garrison listed, and on a province whose id is not its place', () => {
    const hero = { id: 1, alive: true, player: 0, location: 0, armies: [] };
    const plan = (G: Raw) => {
      const assigned = new Set<number>();
      fn('botPlanAssaults')(theInputOf(G, 0), [hero], assigned);
      return [G['turnOrders'], [...assigned]];
    };
    expect(
      results([
        () =>
          plan(
            aWorld({
              turnOrders: {},
              characters: [hero],
              world: { provinces: [aProvince({ tax: 99 }), aProvince({ id: 1, col: 1, owner: 1 })] },
            }),
          ),
        () =>
          plan(
            aWorld({
              turnOrders: {},
              characters: [hero],
              world: { provinces: [aProvince({ characters: [1] }), aProvince({ id: 5, col: 1, owner: 1 })] },
            }),
          ),
      ]),
    ).toBe('[[{},[]],[{},[]]]');
  });
});

describe('The missions on what no matrix game hands them (P1-10b45)', () => {
  /** A world of two realms, at war, and the lists named, each other list missing; its map 2 by 1. */
  const aWorld = (lists: Record<string, unknown> = {}) => ({
    turn: 3,
    relations: { '0-1': 'enemy' },
    players: [{}, {}],
    ...lists,
    world: { cols: 2, rows: 1, ...((lists['world'] as object | undefined) ?? {}) },
  });
  const aProvince = (fields: Record<string, unknown> = {}) => ({
    id: 0,
    row: 0,
    col: 0,
    owner: 0,
    terrain: 'plains',
    name: 'Ashford',
    tax: 1,
    ...fields,
  });
  const results = (calls: readonly (() => unknown)[]) =>
    JSON.stringify(
      calls.map((f) => {
        try {
          const v = f();
          return v === undefined ? 'undefined' : v;
        } catch (e) {
          return `throws ${String(e).split(':')[0] ?? ''}`;
        }
      }),
    );
  const units = (n: number, type = 'Militia') =>
    Array.from({ length: n }, () => ({ type, quality: 'Average', race: 'Human' }));
  test('a hero’s items: the Stone cracked for a realm of eight units, kit of no id, an item of no power', () => {
    const stone = { name: "Philosopher's Stone", effect: { stat: 'promoteAll' }, tier: 4 };
    const hero = (items: unknown[], more: Record<string, unknown> = {}) => ({
      id: 1,
      player: 0,
      alive: true,
      location: 0,
      race: 'Human',
      skills: {},
      items,
      ...more,
    });
    const G = (c: unknown, more: Record<string, unknown> = {}) =>
      aWorld({
        characters: [null, c],
        world: { provinces: [null, aProvince({ id: 1, garrisonArmies: units(2) }), aProvince({ id: 2 })] },
        ...more,
      });
    const c1 = hero([{ ...stone, id: 7 }, null], { armies: units(6) });
    const c2 = hero([stone], { armies: units(6) });
    const c3 = hero([stone], { armies: units(5) });
    const ring = (name: string, bonus: number, id?: number) => ({
      name,
      effect: { stat: 'melee', bonus },
      tier: 1,
      slot: 'ring',
      ...(id === undefined ? {} : { id }),
    });
    const c4 = hero([ring('Band', 1), ring('Loop', 2, 4)]);
    const c5 = hero([{ name: 'Odd Thing', tier: 1 }]);
    expect(
      results([
        () => fn('botItemPre')(theInputOf(G(c1), 0), c1, null),
        () => fn('botItemPre')(theInputOf(G(c2), 0), c2, null),
        () => fn('botItemPre')(theInputOf(G(c3), 0), c3, null),
        () => fn('botItemPre')(theInputOf(G(c4), 0), c4, null),
        () =>
          fn('botItemPre')(theInputOf(G(c5, { characters: [c5, { ...hero([]), id: 2 }] }), 0), c5, { leaders: [2] }),
      ]),
    ).toBe(
      '[{"action":"use_item","target":"7","extra":"","desc":"Use Philosopher\'s Stone"},{"action":"use_item","target":"Philosopher\'s Stone","extra":"","desc":"Use Philosopher\'s Stone"},null,{"action":"equip_items","target":"4,Band","extra":"","desc":"Don the best kit"},null]',
    );
  });
  test('the Stone waits for eight companies it would raise: skeletal ones (R-191) and Elite ones count for none', () => {
    const stone = { name: "Philosopher's Stone", effect: { stat: 'promoteAll' }, tier: 4, id: 7 };
    const hero = (armies: unknown[]) => ({
      id: 1,
      player: 0,
      alive: true,
      location: 0,
      race: 'Human',
      skills: {},
      items: [stone],
      armies,
    });
    const G = (c: unknown) =>
      aWorld({
        characters: [null, c],
        world: { provinces: [null, aProvince({ id: 1, garrisonArmies: units(2) }), aProvince({ id: 2 })] },
      });
    const theDead = (n: number) => units(n).map((a) => ({ ...a, _isSkeletal: true }));
    const elite = (n: number) => units(n).map((a) => ({ ...a, quality: 'Elite' }));
    const living = hero(units(6));
    const dead = hero(theDead(6));
    const atTheTop = hero(elite(6));
    const mixed = hero([...theDead(3), ...units(6)]);
    expect(
      results([
        () => fn('botItemPre')(theInputOf(G(living), 0), living, null),
        () => fn('botItemPre')(theInputOf(G(dead), 0), dead, null),
        () => fn('botItemPre')(theInputOf(G(atTheTop), 0), atTheTop, null),
        () => fn('botItemPre')(theInputOf(G(mixed), 0), mixed, null),
      ]),
    ).toBe(
      '[{"action":"use_item","target":"7","extra":"","desc":"Use Philosopher\'s Stone"},null,null,{"action":"use_item","target":"7","extra":"","desc":"Use Philosopher\'s Stone"}]',
    );
  });
  test('a general keeps siege and home-defence kit, and a scout sends the siege kit to the general and the home-defence kit to a defender', () => {
    const siege = { id: 31, name: 'Ram Banner', effect: { stat: 'siegeBonus', bonus: 1 }, tier: 2 };
    const home = { id: 32, name: 'Hearth Ward', effect: { stat: 'homeDefBonus', bonus: 1 }, tier: 2 };
    const aHero = (id: number, items: unknown[], more: Record<string, unknown> = {}) => ({
      id,
      name: `Hero${String(id)}`,
      player: 0,
      alive: true,
      location: 0,
      race: 'Human',
      skills: {},
      items,
      armies: [],
      ...more,
    });
    const general = aHero(2, [siege, home], { armies: units(3) });
    const scoutWithSiege = aHero(1, [siege], { _botRole: 'scout' });
    const scoutWithHome = aHero(1, [home], { _botRole: 'scout' });
    const defender = aHero(3, [], { _botRole: 'defender' });
    const G = (characters: unknown[]) => aWorld({ characters });
    const leaders = { leaders: [2] };
    expect(
      results([
        () => fn('botItemPre')(theInputOf(G([general]), 0), general, leaders),
        () =>
          fn('botItemPre')(
            theInputOf(G([scoutWithSiege, aHero(2, [], { armies: units(3) })]), 0),
            scoutWithSiege,
            leaders,
          ),
        () => fn('botItemPre')(theInputOf(G([scoutWithHome, defender]), 0), scoutWithHome, leaders),
      ]),
    ).toBe(
      '[null,{"action":"give_item","target":"0","extra":"2","desc":"Send kit to Hero2"},{"action":"give_item","target":"0","extra":"3","desc":"Send kit to Hero3"}]',
    );
  });
  test('a scout sends the fleets’ relic and horn (an old copy of the relic too) to the admiral, and the admiral keeps them', () => {
    const relic = { id: 41, name: 'Kraken Figurehead', effect: { stat: 'fleetQuality', bonus: 1 }, tier: 4 };
    const theOldCopy = { ...relic, id: 42, effect: { stat: 'navalBonus', bonus: 1 }, tier: 3 };
    const horn = { id: 43, name: "Tide-Caller's Horn", effect: { stat: 'navalMove', bonus: 1 }, tier: 1 };
    const aHero = (id: number, items: unknown[], more: Record<string, unknown>) => ({
      id,
      name: `Hero${String(id)}`,
      player: 0,
      alive: true,
      location: 0,
      race: 'Human',
      skills: {},
      items,
      armies: [],
      ...more,
    });
    const admiral = (items: unknown[]) => aHero(2, items, { _botRole: 'admiral', armies: units(3) });
    const scout = (items: unknown[]) => aHero(1, items, { _botRole: 'scout' });
    const roles = { leaders: [2], admiralId: 2 };
    const given = (giver: Record<string, unknown>, other: Record<string, unknown>) => {
      const order = fn('botItemPre')(theInputOf(aWorld({ characters: [giver, other] }), 0), giver, roles) as {
        action?: string;
        extra?: string;
      } | null;
      return order?.action === 'give_item' ? order.extra : null;
    };
    for (const item of [relic, theOldCopy, horn]) {
      expect(given(scout([item]), admiral([])), `${item.name} (${item.effect.stat}), the scout's`).toBe('2');
      expect(given(admiral([item]), scout([])), `${item.name} (${item.effect.stat}), the admiral's`).toBe(null);
    }
  });
  test('R-158: a lair seeker who leads no armies casts Invisibility before the lair; one who leads armies does not', () => {
    const seeker = {
      id: 1,
      player: 0,
      alive: true,
      location: 0,
      skills: { melee: 9, illusory: 1 },
      items: [],
      _botLairKills: { Weak: 2 },
    };
    const den = { name: 'Den', monster: {}, discovered: true, cleared: false };
    const plan = (armies: unknown[]) => {
      const c = { ...seeker, armies };
      const G = aWorld({ characters: [c], world: { provinces: [aProvince({ features: [den] })] } });
      const orders: unknown = fn('botLairPlan')(theInputOf(G, 0), c, [], { budget: 10, upkeep: 0 });
      return JSON.stringify(orders).includes('Cast Invisibility (before the lair)');
    };
    const company = { type: 'Heavy Infantry', quality: 'Average', unitName: 'the Grey Shields' };
    expect({ leadsNone: plan([]), leadsArmies: plan([company]) }).toEqual({ leadsNone: true, leadsArmies: false });
  });
  test('R-481: a computer mage casts Invisibility on his king standing with him, if it would hide the king now; else as before', () => {
    const company = { type: 'Heavy Infantry', quality: 'Average', unitName: 'the Grey Shields' };
    const den = { name: 'Den', monster: {}, discovered: true, cleared: false };
    const seeker = {
      id: 1,
      player: 0,
      alive: true,
      location: 0,
      skills: { melee: 9, illusory: 1 },
      items: [],
      _botLairKills: { Weak: 2 },
    };
    const king = { id: 2, name: 'King Aldo', player: 0, alive: true, location: 0, isKing: true, skills: {}, items: [] };
    /** The Invisibility the seeker's plan casts before the lair (its mark: '' himself, else the hero's id), or null. */
    const theCast = (seekerLeads: unknown[], theKing: Record<string, unknown> | null) => {
      const c = { ...seeker, armies: seekerLeads };
      const G = aWorld({
        characters: theKing ? [c, theKing] : [c],
        world: { provinces: [aProvince({ features: [den] }), aProvince({ id: 1, col: 1, name: 'Bramble' })] },
      });
      const orders = fn('botLairPlan')(theInputOf(G, 0), c, [], { budget: 10, upkeep: 0 }) as
        readonly ({ action?: string; target?: string; extra?: string } | null)[] | null;
      const cast = (orders ?? []).find((o) => o?.action === 'cast_spell' && o.target === 'Invisibility');
      return cast ? cast.extra : null;
    };
    expect({
      // the king beside him leads none: hidden, whether the mage leads armies or none
      theKingWhenTheMageLeadsNone: theCast([], { ...king, armies: [] }),
      theKingWhenTheMageLeadsArmies: theCast([company], { ...king, armies: [] }),
      // the king leads armies (it would wait): the mage hides himself, as before; leading armies too, no cast
      himselfWhenTheKingLeadsArmies: theCast([], { ...king, armies: [company] }),
      noneWhenBothLeadArmies: theCast([company], { ...king, armies: [company] }),
      // the king already hidden this turn, or elsewhere, or none: himself
      himselfWhenTheKingIsHidden: theCast([], { ...king, armies: [], _invisTurn: 3 }),
      himselfWhenTheKingIsElsewhere: theCast([], { ...king, armies: [], location: 1 }),
      himselfWithNoKing: theCast([], null),
    }).toEqual({
      theKingWhenTheMageLeadsNone: '2',
      theKingWhenTheMageLeadsArmies: '2',
      himselfWhenTheKingLeadsArmies: '',
      noneWhenBothLeadArmies: null,
      himselfWhenTheKingIsHidden: '',
      himselfWhenTheKingIsElsewhere: '',
      himselfWithNoKing: '',
    });
  });
  /** The mark of the Invisibility a mage's plan casts before the lair ('' himself, '2' the king standing with him), by
   *  the plans the realm's heroes hold (the mage is 1, his king 2, a comrade 3) and the orders the cast comes after. */
  const theMarkOfAMagesCastBesideHisKing = (turnOrders: Record<string, unknown>, pre: unknown[] = []) => {
    const hero = { player: 0, alive: true, location: 0, skills: {}, items: [], armies: [] };
    const mage = { ...hero, id: 1, skills: { melee: 9, illusory: 1 }, _botLairKills: { Weak: 2 } };
    const den = { name: 'Den', monster: {}, discovered: true, cleared: false };
    const G = aWorld({
      characters: [mage, { ...hero, id: 2, name: 'King Aldo', isKing: true }, { ...hero, id: 3 }],
      world: { provinces: [aProvince({ features: [den] })] },
      turnOrders,
    });
    const orders = fn('botLairPlan')(theInputOf(G, 0), mage, pre, { budget: 10, upkeep: 0 }) as
      readonly ({ action?: string; target?: string; extra?: string } | null)[] | null;
    return (orders ?? []).find((o) => o?.action === 'cast_spell' && o.target === 'Invisibility')?.extra;
  };
  test('R-481: a computer mage passes over his king when another hero of the realm already hides him this turn, in whichever phase', () => {
    const cast = (extra: string) => ({
      action: 'cast_spell',
      target: 'Invisibility',
      extra,
      desc: 'Cast Invisibility',
    });
    const hold = { action: 'defend', target: '', extra: '', desc: 'Hold' };
    expect({
      // another hero names the king, first or later in his plan: the mage hides himself
      himselfWhenAnotherHidesTheKingFirst: theMarkOfAMagesCastBesideHisKing({ 3: [cast('2'), hold] }),
      himselfWhenAnotherHidesTheKingLater: theMarkOfAMagesCastBesideHisKing({ 3: [hold, null, cast('2')] }),
      // the other hides himself, or some other hero, or casts another spell on the king: the king is still to hide
      theKingWhenAnotherHidesHimself: theMarkOfAMagesCastBesideHisKing({ 3: [cast('')] }),
      theKingWhenAnotherHidesAThird: theMarkOfAMagesCastBesideHisKing({ 3: [cast('1')] }),
      theKingWhenAnotherCastsAnotherSpell: theMarkOfAMagesCastBesideHisKing({ 3: [{ ...cast('2'), target: 'Haste' }] }),
      // his own plan so far, which this one replaces, counts for nothing
      theKingWhenHisOwnOldPlanNamedHim: theMarkOfAMagesCastBesideHisKing({ 1: [cast('2')] }),
    }).toEqual({
      himselfWhenAnotherHidesTheKingFirst: '',
      himselfWhenAnotherHidesTheKingLater: '',
      theKingWhenAnotherHidesHimself: '2',
      theKingWhenAnotherHidesAThird: '2',
      theKingWhenAnotherCastsAnotherSpell: '2',
      theKingWhenHisOwnOldPlanNamedHim: '2',
    });
  });
  test('R-481: a computer mage passes over a king who marches in a phase before the cast, not one who marches in its phase or later', () => {
    const hold = { action: 'defend', target: '', extra: '', desc: 'Hold' };
    const train = { action: 'practice', target: 'melee', extra: '', desc: 'Practice Melee' };
    const march = (action = 'move') => ({ action, target: 'dir:1', extra: '', desc: 'March' });
    expect({
      // a cast resolves before a march of its own phase, so the king is still beside the mage
      theKingWhenHeMarchesInItsPhase: theMarkOfAMagesCastBesideHisKing({ 2: [march()] }),
      theKingWhenHeMarchesInItsLaterPhase: theMarkOfAMagesCastBesideHisKing({ 2: [hold, march()] }, [train]),
      theKingWhenHeMarchesAfterIt: theMarkOfAMagesCastBesideHisKing({ 2: [null, hold, march()] }, [train]),
      theKingWhenHeStays: theMarkOfAMagesCastBesideHisKing({ 2: [hold, hold] }, [train]),
      himselfWhenTheKingMarchesBeforeIt: theMarkOfAMagesCastBesideHisKing({ 2: [march()] }, [train]),
      himselfWhenTheKingForcesHisMarch: theMarkOfAMagesCastBesideHisKing({ 2: [hold, march('forced_march')] }, [
        train,
        train,
      ]),
    }).toEqual({
      theKingWhenHeMarchesInItsPhase: '2',
      theKingWhenHeMarchesInItsLaterPhase: '2',
      theKingWhenHeMarchesAfterIt: '2',
      theKingWhenHeStays: '2',
      himselfWhenTheKingMarchesBeforeIt: '',
      himselfWhenTheKingForcesHisMarch: '',
    });
  });
  test('the lair ladder: strength for the grade above, tiers of no ladder, candidates of no features or grade', () => {
    const c = { id: 1, player: 0, alive: true, location: 0, skills: { melee: 6 }, items: [] };
    const lairs = (features: unknown) => aWorld({ characters: [c], world: { provinces: [aProvince({ features })] } });
    expect(
      results([
        () => fn('botLairStrongFor')(null, 1),
        () => fn('botLairStrongFor')(c, 0),
        () => fn('botLairStrongFor')(c, 1),
        () => fn('botLairStrongFor')({ ...c, skills: {} }, 3),
        () => fn('botLairTiers')({ id: 1 }),
        () => fn('botLairTiers')({ id: 1, _botLairKills: { Weak: 2 }, skills: { melee: 9 }, items: [] }),
        () => fn('botLairCandidates')(theInputOf(lairs(undefined), 0), c, 4),
        () =>
          fn('botLairCandidates')(
            theInputOf(
              lairs([
                // a feature its realm has not found (a save holds no gap; its view lists only what it knows)
                { name: 'Hollow', monster: null, discoveredBy: [], cleared: false },
                { name: 'Den', monster: {}, discovered: true, cleared: false },
                { name: 'Pit', monster: null, tier: 'Epic', discovered: true, cleared: false },
              ]),
              0,
            ),
            c,
            4,
          ),
        () => fn('botLairPlan')(theInputOf(lairs(undefined), 0), { id: 1, location: 0 }, [], null),
        () => fn('botSlayerSchool')(undefined),
        () => fn('botSlayerTrainSkill')({ skills: { melee: 5, archery: 5 } }),
      ]),
    ).toBe(
      '[false,false,true,false,{"cur":-1,"up":0},{"cur":0,"up":1},[],[{"X":{"id":0,"row":0,"col":0,"name":"Ashford"},"li":1,"f":{"name":"Den","cleared":false,"ritualSite":false,"barrow":false,"monster":{"power":""},"tier":null,"rumourOdds":null,"pickedClean":false},"grade":0,"price":1,"d":0,"rumour":null},{"X":{"id":0,"row":0,"col":0,"name":"Ashford"},"li":2,"f":{"name":"Pit","cleared":false,"ritualSite":false,"barrow":false,"monster":null,"tier":"Epic","rumourOdds":null,"pickedClean":false},"grade":0,"price":1,"d":0,"rumour":{"band":101}}],null,"elemental","elemental"]',
    );
  });
  test('the signature orders for a hero of no skills, a land of no race or garrison, a Broker’s wanderer seen afar', () => {
    const king = { id: 1, player: 0, alive: true, isKing: true, location: 0 };
    const realm = (alignment: string) => ({ alignment, homeProvinceId: 0 });
    const goodLand = aProvince({ tax: 5, race: undefined });
    const goodWorld = aWorld({ players: [realm('Good'), {}], characters: [king], world: { provinces: [goodLand] } });
    const wanderer = { id: 2, player: null, alive: true, location: 1, alignment: 'Neutral' };
    const neutralWorld = (more: Record<string, unknown>) =>
      aWorld({
        players: [realm('Neutral'), {}],
        characters: [king, wanderer],
        world: { provinces: [aProvince(), aProvince({ id: 1, col: 1, owner: null, ...more })] },
      });
    expect(
      results([
        () => fn('botSignaturePre')(theInputOf(goodWorld, 0), king, goodLand, { budget: 0 }),
        () =>
          fn('botSignaturePre')(
            theInputOf(
              aWorld({ players: [realm('Undead'), {}], characters: [king], world: { provinces: [aProvince()] } }),
              0,
            ),
            king,
            aProvince(),
            { budget: 9 },
          ),
        () => fn('botSignaturePre')(theInputOf(neutralWorld({}), 0), king, aProvince(), { budget: 50, upkeep: 0 }),
        () =>
          fn('botSignaturePre')(theInputOf(neutralWorld({ visitedBy: [0] }), 0), king, aProvince(), {
            budget: 50,
            upkeep: 0,
          }),
        () =>
          fn('botRitePre')(
            theInputOf(aWorld({ players: [realm('Pagan'), {}] }), 0),
            king,
            aProvince(),
            { budget: 9 },
            true,
          ),
        () =>
          fn('botRitePre')(
            theInputOf(aWorld({ players: [realm('Pagan'), {}] }), 0),
            { ...king, armies: units(2) },
            aProvince({ features: [{ name: 'Stones', ritualSite: true, discovered: true }] }),
            { budget: 9 },
            true,
          ),
        () => fn('botInfiltrateSchool')({ id: 1 }),
        () => fn('botOnlySkeletal')({ id: 1 }),
      ]),
    ).toBe(
      // a Good king of no skills on his realm's ground swears the Vow of the Banner, as every Good bot's king does
      // (R-420); the Neutral king, whose Broker finds no wanderer to hire nor word to buy, lays an Embargo on
      // realm 1, at war with his (the stub names it not)
      '[{"action":"swear_vow","target":"banner","extra":"","desc":"Swear a Vow — the Vow of the Banner"},null,{"action":"embargo","target":"1","extra":"","desc":"Embargo — "},{"action":"embargo","target":"1","extra":"","desc":"Embargo — "},null,null,null,false]',
    );
  });
  test("a Good realm's hero of no skills swears the Vow of Mercy only while he leads no companies and isn't the king (B-09b, item 10)", () => {
    const goodLand = aProvince({ tax: 5, race: undefined });
    const swears = (c: Record<string, unknown>) =>
      (
        fn('botSignaturePre')(
          theInputOf(
            aWorld({
              players: [{ alignment: 'Good', homeProvinceId: 0 }, {}],
              characters: [c],
              world: { provinces: [goodLand] },
            }),
            0,
          ),
          c,
          goodLand,
          { budget: 0 },
        ) as { target?: string } | null
      )?.target ?? null;
    const aHero = { id: 3, player: 0, alive: true, isKing: false, location: 0 };
    expect([
      swears(aHero),
      swears({ ...aHero, armies: units(1) }),
      swears({ ...aHero, isKing: true }),
      swears({ ...aHero, armies: units(1), skills: { melee: 4 } }),
    ]).toEqual(['mercy', null, 'banner', 'champion']);
  });
  test('the ground undefended, the nearest, the berths, the mastery orders and a duel stance on what no game hands them', () => {
    const c = { id: 1, player: 0, alive: true, location: 0, maxHp: 20, skills: { melee: 7, march: 9 } };
    const foe = { id: 2, name: 'Grim', player: 1, alive: true, location: 0, maxHp: 20, skills: {} };
    const P1 = aProvince({ id: 1, col: 1 });
    const G = aWorld({ characters: [c, foe], world: { provinces: [aProvince(), P1] } });
    const duelSim = () => ({ win: 0.8, felled: 0 });
    expect(
      results([
        () => fn('botProvUndefended')(theInputOf(G, 0), P1),
        () => fn('botProvUndefended')(theInputOf(G, 0), aProvince({ id: 1, col: 1, npcArmies: 2 })),
        () => fn('botNearestOf')(theInputOf(G, 0), c, null, true),
        () => fn('botSpareBerths')(null),
        () => fn('botSpareBerths')({ armies: [null] }),
        () => fn('botMasteryPre')(theInputOf(G, 0), { ...c, skills: undefined }, aProvince(), null),
        () => fn('botMasteryPre')(theInputOf(G, 0), c, aProvince(), { fightAhead: true }),
        // at war with realm 1, not beaten: a challenge, its king in the world or not (R-043)
        () => fn('botMasteryPre')(theInputOf(G, 0), c, aProvince(), { duelSim }),
        () =>
          fn('botMasteryPre')(
            theInputOf(
              aWorld({
                characters: [c, foe, { id: 3, player: 1, alive: true, isKing: true, location: 1 }],
                world: { provinces: [aProvince(), P1] },
              }),
              0,
            ),
            c,
            aProvince(),
            { duelSim },
          ),
        () =>
          fn('botInfiltrateTarget')(
            theInputOf(
              aWorld({
                characters: [{ ...c, skills: { elemental: 2 } }],
                world: {
                  cols: 4,
                  provinces: [
                    aProvince(),
                    aProvince({ id: 1, col: 1, owner: null }),
                    aProvince({ id: 2, col: 2, owner: null, visitedBy: [0] }),
                    aProvince({ id: 3, col: 3, owner: null }),
                  ],
                },
              }),
              0,
            ),
            { ...c, skills: { elemental: 2 } },
            'elemental',
            5,
          ),
        () => fn('botDuelStance')(theInputOf(G, 0), { ...c, hp: undefined, skills: { melee: 1 } }, null),
        () => fn('botPickupOrder')(theInputOf(G, 0), c, aProvince()),
        () => fn('botOrphanHostOrders')(theInputOf(G, 0), c, []),
      ]),
    ).toBe(
      '[true,true,null,0,0,null,{"action":"lightning_advance","target":"","extra":"","desc":"Lightning Advance"},{"action":"challenge","target":"2","extra":"","desc":"Challenge Grim"},{"action":"challenge","target":"2","extra":"","desc":"Challenge Grim"},{"P":{"id":1,"row":0,"col":1,"name":"Ashford"},"d":1,"sc":-1},"refuse",null,null]',
    );
  });
  test('a strike by sea or air over unowned water of no defenders listed', () => {
    const P0 = aProvince({ tax: 2 });
    const sea = aProvince({ id: 1, col: 1, owner: null, terrain: 'sea', name: 'Grey Water', tax: 1 });
    const T = { kingAttackMargin: 1.2, heroAttackMargin: 1.2, taxScoreWeight: 2, rivalBias: 1 };
    const admiral = { id: 1, player: 0, alive: true, location: 0, skills: {}, armies: [] };
    const flyer = { ...admiral, armies: units(2, 'Eagle Riders') };
    const G = (c: unknown) => aWorld({ characters: [c], world: { provinces: [P0, sea] } });
    expect(
      results([
        () => fn('botSeaStrike')(theInputOf(G(admiral), 0), admiral, P0, 10, T, 3),
        () => fn('botAirStrike')(theInputOf(G(flyer), 0), flyer, P0, 10, T, 3),
        () => fn('botLandReach')(theInputOf(G(flyer), 0), flyer),
      ]),
    ).toBe('[null,null,5]');
  });
  test('the concessions on a world of no map or provinces listed, and a realm of no province list that holds ground', () => {
    const bots = new Set([0]);
    const G = (more: Record<string, unknown>) => aWorld({ players: [{ name: 'Fen' }, {}], ...more });
    const conceded = (g: Raw) => {
      fn('runBotConcessions')(theInputsOf(g, bots), null);
      return g['players'];
    };
    expect(
      results([
        () => conceded({ turn: 3, players: [{}] }),
        () => conceded(G({})),
        () => conceded(G({ world: { provinces: [aProvince()] } })),
        () => conceded(G({ world: { provinces: [aProvince({ owner: 1 })] } })),
      ]),
    ).toBe('[[{}],[{"name":"Fen"},{}],[{"name":"Fen"},{}],[{"name":"Fen","conceded":true,"concededTurn":3},{}]]');
  });
  test('the slayers’ school: lessons from a king of no orders, a recruit handed to a helper, a slayer following the king', () => {
    const king = {
      id: 1,
      player: 0,
      alive: true,
      isKing: true,
      location: 0,
      maxHp: 20,
      skills: { melee: 6, archery: 4 },
    };
    const slayer = (id: number, more: Record<string, unknown> = {}) => ({
      id,
      player: 0,
      alive: true,
      location: 0,
      maxHp: 20,
      _botRole: 'slayer',
      skills: { melee: 1 },
      ...more,
    });
    const general = { id: 4, player: 0, alive: true, location: 0, maxHp: 20, _botRole: 'general', skills: {} };
    const school = (characters: unknown[], turnOrders: Record<string, unknown>) => {
      const G: Raw = aWorld({
        characters,
        turnOrders,
        world: { provinces: [aProvince(), aProvince({ id: 1, col: 1 })] },
      });
      fn('botRunSlayerSchool')(theInputOf(G, 0), { leaders: [] });
      return G['turnOrders'];
    };
    const recruit = { action: 'recruit', target: 'Militia,to:9', extra: '', desc: 'Raise Militia' };
    const move = { action: 'move', target: '1', extra: '', desc: 'March' };
    expect(
      results([
        () => school([king, slayer(2), slayer(3, { skills: undefined })], {}),
        () => school([king, slayer(2), general], { 1: [recruit, recruit, recruit, recruit, recruit] }),
        () => school([king, slayer(2)], { 1: [move, move, move, move, move] }),
        () => fn('botOrderLocs')(theInputOf(aWorld({ turnOrders: {}, world: { provinces: [aProvince()] } }), 0), king),
        () => fn('botTeachFree')(theInputOf(aWorld({ turnOrders: {} }), 0), king, 1),
      ]),
    ).toBe(
      '[{"1":[{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"archery","extra":"","desc":"Practice Archery (teach undefined)"}],"2":[{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"archery","extra":"","desc":"Practice Archery (taught by undefined)"}]},{"1":[{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"archery","extra":"","desc":"Practice Archery (teach undefined)"}],"2":[{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"archery","extra":"","desc":"Practice Archery (taught by undefined)"}],"4":[{"action":"recruit","target":"Militia,to:1","extra":"","desc":"Raise Militia (for undefined\'s host)"},{"action":"recruit","target":"Militia,to:1","extra":"","desc":"Raise Militia (for undefined\'s host)"},{"action":"recruit","target":"Militia,to:1","extra":"","desc":"Raise Militia (for undefined\'s host)"},{"action":"recruit","target":"Militia,to:1","extra":"","desc":"Raise Militia (for undefined\'s host)"},{"action":"recruit","target":"Militia,to:1","extra":"","desc":"Raise Militia (for undefined\'s host)"}]},{"1":[{"action":"move","target":"1","extra":"","desc":"March"},{"action":"move","target":"1","extra":"","desc":"March"},{"action":"move","target":"1","extra":"","desc":"March"},{"action":"move","target":"1","extra":"","desc":"March"},{"action":"move","target":"1","extra":"","desc":"March"}],"2":[{"action":"move","target":"dir:W","extra":"","desc":"Join undefined for training"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (slayer)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (slayer)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (slayer)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (slayer)"}]},[0,0,0,0,0],true]',
    );
  });
  test('the missions’ lists read missing, a hunt by a hero of a maximum of 20, and the school’s other teachers', () => {
    const king = {
      id: 1,
      player: 0,
      alive: true,
      isKing: true,
      location: 0,
      maxHp: 20,
      skills: { melee: 6, archery: 4 },
    };
    const lair = { name: 'Den', monster: { name: 'Wolf', power: 'Weak' }, discovered: true, cleared: false };
    const hunter = { id: 1, player: 0, alive: true, location: 0, maxHp: 20, skills: { melee: 3 }, items: [] };
    const huntWorld = aWorld({ characters: [hunter], world: { provinces: [aProvince({ features: [lair] })] } });
    const slayer = (more: Record<string, unknown> = {}) => ({
      id: 2,
      player: 0,
      alive: true,
      location: 0,
      maxHp: 20,
      _botRole: 'slayer',
      skills: { melee: 1 },
      ...more,
    });
    const school = (characters: unknown[], turnOrders: Record<string, unknown>) => {
      const G: Raw = aWorld({
        characters,
        turnOrders,
        world: { provinces: [aProvince(), aProvince({ id: 1, col: 1 })] },
      });
      fn('botRunSlayerSchool')(theInputOf(G, 0), { leaders: [] });
      return G['turnOrders'];
    };
    const drill = { action: 'practice', target: 'tactical', extra: '', desc: '' };
    const move = { action: 'move', target: '1', extra: '', desc: 'March' };
    expect(
      results([
        () => fn('botAllyNear')(theInputOf(aWorld(), 0), aProvince()),
        () =>
          fn('botSignaturePre')(
            theInputOf(aWorld({ players: [{ alignment: 'Good' }, {}], world: {} }), 0),
            king,
            aProvince(),
            {
              budget: 0,
            },
          ),
        () =>
          fn('botSignaturePre')(
            theInputOf(
              aWorld({
                players: [{ alignment: 'Good', homeProvinceId: 0 }, {}],
                world: { provinces: [aProvince({ tax: 5 }), aProvince({ id: 1, col: 1, tax: undefined })] },
              }),
              0,
            ),
            king,
            aProvince(),
            { budget: 0 },
          ),
        () => fn('botConsecrateOK')(theInputOf(aWorld({ players: undefined }), 0), king, aProvince()),
        () => fn('botItemPre')(theInputOf(aWorld(), 0), { id: 1 }, null),
        () => fn('botLairPlan')(theInputOf(huntWorld, 0), hunter, [], { budget: 10, upkeep: 0 }),
        () => fn('botDuelStance')(theInputOf(aWorld(), 0), { id: 1, hp: 20, skills: { melee: 5 } }, null),
        () =>
          fn('botOrderLocs')(
            theInputOf(
              aWorld({
                characters: [king],
                turnOrders: { 1: [move, { ...move, target: '9' }] },
                world: { provinces: [aProvince(), aProvince({ id: 1, col: 1 })] },
              }),
              0,
            ),
            king,
          ),
        () => school([{ ...king, skills: undefined, location: 9 }, slayer()], {}),
        () => school([king, slayer()], { 1: [drill, drill, drill, drill, drill] }),
        () => school([king, slayer({ skills: undefined })], {}),
        () => school([king, slayer({ maxHp: 20 })], {}),
        () => school([king, slayer({ skills: {} })], { 1: [move, move, move, move, move] }),
        () => school([{ ...king, location: 9 }, slayer()], {}),
        () => {
          const G: Raw = aWorld({ characters: [king, slayer()], turnOrders: {}, world: { provinces: [aProvince()] } });
          (fn('botTurnCache')(theInputOf(G, 0)) as Raw)['teach'] = { 1: { 0: 'archery' } };
          fn('botRunSlayerSchool')(theInputOf(G, 0), { leaders: [] });
          return G['turnOrders'];
        },
        () =>
          school([king, slayer()], {
            1: [drill, drill, drill, drill, { action: 'move', target: 'dir:E', extra: '', desc: 'March' }].map((o) => ({
              ...o,
              action: o.action === 'practice' ? 'recruit' : o.action,
            })),
          }),
        () =>
          school(
            [
              king,
              slayer(),
              { id: 4, player: 0, alive: true, location: 0, maxHp: 20, _botRole: 'general', skills: {} },
            ],
            {
              1: Array.from({ length: 5 }, () => ({ action: 'recruit', target: 'Militia', extra: '', desc: 'Raise' })),
              4: Array.from({ length: 5 }, () => ({ action: 'defend', target: '', extra: '', desc: 'Hold' })),
            },
          ),
        () => fn('botDuelStance')(theInputOf(aWorld(), 0), { id: 1, skills: { melee: 1 } }, null),
      ]),
    ).toBe(
      '[false,null,{"action":"swear_vow","target":"banner","extra":"","desc":"Swear a Vow — the Vow of the Banner"},false,null,[{"action":"hunt_rumours","target":"0","extra":"","desc":"Hunt Rumours \u2014 Den"},{"action":"search","target":"0","extra":"","desc":"Search Lair (if the talk is good)","prov":0,"_botIfRumour":90,"_botMinHp":0.5,"_botIfRumourLow":80,"_botIfRumourLowHp":0.95},{"action":"explore","target":"","extra":"","desc":"Explore Ashford"},{"action":"explore","target":"","extra":"","desc":"Explore Ashford"},{"action":"explore","target":"","extra":"","desc":"Explore Ashford"}],"accept",[0,1,1,1,1],{},{"1":[{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"archery","extra":"","desc":"Practice Archery (teach undefined)"}],"2":[{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"archery","extra":"","desc":"Practice Archery (taught by undefined)"}]},{"1":[{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"}],"2":[{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"}]},{"1":[{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"archery","extra":"","desc":"Practice Archery (teach undefined)"}],"2":[{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"archery","extra":"","desc":"Practice Archery (taught by undefined)"}]},{"1":[{"action":"move","target":"1","extra":"","desc":"March"},{"action":"move","target":"1","extra":"","desc":"March"},{"action":"move","target":"1","extra":"","desc":"March"},{"action":"move","target":"1","extra":"","desc":"March"},{"action":"move","target":"1","extra":"","desc":"March"}],"2":[{"action":"move","target":"dir:W","extra":"","desc":"Join undefined for training"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (slayer)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (slayer)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (slayer)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (slayer)"}]},{},{"1":[{"action":"practice","target":"archery","extra":"","desc":"Practice Archery (teach undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"}],"2":[{"action":"practice","target":"archery","extra":"","desc":"Practice Archery (taught by undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"}]},{"1":[{"action":"recruit","target":"tactical","extra":"","desc":""},{"action":"recruit","target":"tactical","extra":"","desc":""},{"action":"recruit","target":"tactical","extra":"","desc":""},{"action":"recruit","target":"tactical","extra":"","desc":""},{"action":"move","target":"dir:E","extra":"","desc":"March"}],"2":[{"action":"move","target":"dir:W","extra":"","desc":"Join undefined for training"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (slayer)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (slayer)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (slayer)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (slayer)"}]},{"1":[{"action":"recruit","target":"Militia","extra":"","desc":"Raise"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach undefined)"}],"2":[{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (slayer)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (taught by undefined)"}],"4":[{"action":"defend","target":"","extra":"","desc":"Hold"},{"action":"recruit","target":"Militia,to:1","extra":"","desc":"Raise (for undefined\'s host)"},{"action":"recruit","target":"Militia,to:1","extra":"","desc":"Raise (for undefined\'s host)"},{"action":"recruit","target":"Militia,to:1","extra":"","desc":"Raise (for undefined\'s host)"},{"action":"recruit","target":"Militia,to:1","extra":"","desc":"Raise (for undefined\'s host)"}]},"refuse"]',
    );
  });
});

describe('The specialists on what no matrix game hands them (P1-10b46)', () => {
  /** A world of two realms, at war, and the lists named, each other list missing; its map as wide as named. */
  const aWorld = (lists: Record<string, unknown> = {}) => ({
    turn: 3,
    relations: { '0-1': 'enemy' },
    players: [{}, {}],
    turnOrders: {},
    ...lists,
    world: { cols: 2, rows: 1, ...((lists['world'] as object | undefined) ?? {}) },
  });
  const aProvince = (fields: Record<string, unknown> = {}) => ({
    id: 0,
    row: 0,
    col: 0,
    owner: 0,
    terrain: 'plains',
    name: 'Ashford',
    tax: 1,
    ...fields,
  });
  const results = (calls: readonly (() => unknown)[]) =>
    JSON.stringify(
      calls.map((f) => {
        try {
          const v = f();
          return v === undefined ? 'undefined' : v;
        } catch (e) {
          return `throws ${String(e).split(':')[0] ?? ''}`;
        }
      }),
    );
  const units = (n: number, type = 'Militia') =>
    Array.from({ length: n }, () => ({ type, quality: 'Average', race: 'Human' }));
  const hero = (fields: Record<string, unknown> = {}) => ({
    id: 1,
    name: 'Wren',
    player: 0,
    alive: true,
    location: 0,
    maxHp: 20,
    skills: {},
    ...fields,
  });
  /** A row of provinces west to east, each named and owned as listed. */
  const aRow = (fields: readonly Record<string, unknown>[]) =>
    fields.map((f, i) => aProvince({ id: i, col: i, name: `Hold${String(i)}`, ...f }));
  test('the court: a hero of no plan or units, the roles held for the turn, a hero of no role', () => {
    const G = (characters: unknown[]) =>
      aWorld({ characters, world: { cols: 3, provinces: aRow([{}, { owner: null }, { owner: null }]) } });
    const h1 = hero();
    const h2 = hero({
      id: 2,
      name: 'Tamsin',
      skills: { sage: 3 },
      encounterPlan: { tactics: ['ME'], _botTactics: true },
    });
    const h3 = hero({ id: 3, name: 'Odo', skills: { thief: 4 }, _botRole: 'thief' });
    const court = [h1, h2, h3];
    const world = G(court);
    // at war with realm 1, not beaten, whatever its king: two spies wanted (R-043)
    expect(
      results([
        () => fn('botSpecialistRoles')(theInputOf(world, 0)),
        () => court,
        () => {
          (world as Record<string, unknown>)['characters'] = [];
          return fn('botSpecialistRoles')(theInputOf(world, 0));
        },
        () => fn('botSpecialistRoles')(theInputOf(aWorld({ characters: [hero()], world: { cols: 3 } }), 0)),
        () =>
          fn('botSpecialistRoles')(
            theInputOf(G([hero({ isKing: true }), hero({ id: 2, _botRole: 'spy' })]), 0),
            new Set([2]),
          ),
      ]),
    ).toBe(
      '[{"byId":{"2":"slayer","3":"scholar"},"want":{"slayer":2,"scout":1,"scholar":2,"spy":2,"thief":1,"mage":1},"filled":{"slayer":1,"scholar":1}},[{"id":1,"name":"Wren","player":0,"alive":true,"location":0,"maxHp":20,"skills":{},"_botRole2":"slayer"},{"id":2,"name":"Tamsin","player":0,"alive":true,"location":0,"maxHp":20,"skills":{"sage":3},"encounterPlan":{"tactics":[],"_botTactics":false},"_botRole2":"scholar","_botRole":"slayer"},{"id":3,"name":"Odo","player":0,"alive":true,"location":0,"maxHp":20,"skills":{"thief":4},"_botRole":"scholar","_botRole2":"thief"}],{"byId":{"2":"slayer","3":"scholar"},"want":{"slayer":2,"scout":1,"scholar":2,"spy":2,"thief":1,"mage":1},"filled":{"slayer":1,"scholar":1}},{"byId":{},"want":{"slayer":2,"scout":0,"scholar":1,"spy":2,"thief":1,"mage":1},"filled":{}},{"byId":{},"want":{"slayer":2,"scout":1,"scholar":1,"spy":2,"thief":1,"mage":1},"filled":{}}]',
    );
  });
  test('the training: a skill of no label, no reason given, a scholar whose king is out of reach', () => {
    const king = hero({ id: 2, name: 'Aldric', isKing: true, location: 2, skills: { sage: 1 } });
    const scholar = hero();
    const across = (orders: unknown) =>
      aWorld({
        characters: [scholar, king],
        turnOrders: { 2: orders },
        world: {
          cols: 4,
          provinces: aRow([{}, { terrain: 'sea', owner: null }, { owner: null }, { terrain: 'sea', owner: null }]),
        },
      });
    const near = aWorld({
      characters: [scholar, king],
      turnOrders: { 2: [{ action: 'defend', target: '', extra: '', desc: 'Hold' }] },
      world: { cols: 3, provinces: aRow([{}, {}, {}]) },
    });
    expect(
      results([
        () => fn('botTrainOrders')(theInputOf(across([]), 0), scholar, [], 'oddcraft', ''),
        () =>
          fn('botScholarOrders')(
            theInputOf(across([{ action: 'defend', target: '', extra: '', desc: 'Hold' }]), 0),
            scholar,
            [],
          ),
        () => fn('botScholarOrders')(theInputOf(near, 0), scholar, []),
        () =>
          fn('botScholarOrders')(
            theInputOf(aWorld({ players: undefined, characters: [], world: { provinces: [aProvince()] } }), 0),
            hero({ skills: { sage: 2 } }),
            [],
          ),
        // a realm of none reads as Neutral, whose heroes count their trained Sage a level higher: his
        // Sage 1 counts 2, and he is ready
        () =>
          fn('botRoleReady')(theInputOf(aWorld({ players: undefined }), 0), hero({ skills: { sage: 1 } }), 'scholar'),
      ]),
    ).toBe(
      '[[{"action":"practice","target":"oddcraft","extra":"","desc":"Practice oddcraft"},{"action":"practice","target":"oddcraft","extra":"","desc":"Practice oddcraft"},{"action":"practice","target":"oddcraft","extra":"","desc":"Practice oddcraft"},{"action":"practice","target":"oddcraft","extra":"","desc":"Practice oddcraft"},{"action":"practice","target":"oddcraft","extra":"","desc":"Practice oddcraft"}],[{"action":"practice","target":"sage","extra":"","desc":"Practice Sage (scholar)"},{"action":"practice","target":"sage","extra":"","desc":"Practice Sage (scholar)"},{"action":"practice","target":"sage","extra":"","desc":"Practice Sage (scholar)"},{"action":"practice","target":"sage","extra":"","desc":"Practice Sage (scholar)"},{"action":"practice","target":"sage","extra":"","desc":"Practice Sage (scholar)"}],[{"action":"move","target":"dir:W","extra":"","desc":"Study with the king"},{"action":"practice","target":"sage","extra":"","desc":"Practice Sage (scholar)"},{"action":"practice","target":"sage","extra":"","desc":"Practice Sage (scholar)"},{"action":"practice","target":"sage","extra":"","desc":"Practice Sage (scholar)"},{"action":"practice","target":"sage","extra":"","desc":"Practice Sage (scholar)"}],[{"action":"research","target":"","extra":"","desc":"Research"},{"action":"research","target":"","extra":"","desc":"Research"},{"action":"research","target":"","extra":"","desc":"Research"},{"action":"practice","target":"sage","extra":"","desc":"Practice Sage (scholar)"},{"action":"practice","target":"sage","extra":"","desc":"Practice Sage (scholar)"}],true]',
    );
  });
  test('the scout and the roamer on ground of no race, visits or features', () => {
    const G = aWorld({
      characters: [hero()],
      world: {
        cols: 3,
        provinces: aRow([
          { exploredBy: { 0: 100 }, visitedBy: [0] },
          { owner: null },
          { owner: null, visitedBy: [1], features: [{ name: 'Cave' }] },
        ]),
      },
    });
    expect(
      results([
        () => fn('botScoutTarget')(theInputOf(G, 0), hero(), 4),
        () => fn('botRoamOrders')(theInputOf(G, 0), hero(), []),
        () => fn('botRoamOrders')(theInputOf(G, 0), hero(), [null, null]),
        () => fn('botRoleWork')(theInputOf(G, 0), hero({ skills: { explorer: 7 } }), [], 'scout', null),
      ]),
    ).toBe(
      '[{"X":{"id":1,"row":0,"col":1,"neighbours":[0,2],"seen":{"owned":false,"visited":false,"nextToOwnedOrVisited":true,"heroThere":false,"spied":false,"spiedByItsLines":false,"nextToSpied":false,"nextToOwned":true,"watchedHeroThere":false,"aProvinceEventItReadsHappenedHere":false,"witnessedABattle":false},"remembered":null,"ownArmyHere":false,"thisRealmFoughtHere":false,"features":[],"wanderersItCouldHire":[],"name":"Hold1","terrain":"plains","terrainAsItLooks":"plains","tax":1,"owner":null,"isHomeCapitalOfOwner":false,"consecrated":false,"grandDesign":null},"d":1,"sc":17},[{"action":"move","target":"dir:E","extra":"","desc":"Roam to Hold1 (seek heroes)"},{"action":"explore","target":"","extra":"","desc":"Explore Hold1"},{"action":"explore","target":"","extra":"","desc":"Explore Hold1"},{"action":"explore","target":"","extra":"","desc":"Explore Hold1"},{"action":"explore","target":"","extra":"","desc":"Explore Hold1"}],[null,null,{"action":"move","target":"dir:E","extra":"","desc":"Roam to Hold1 (seek heroes)"},{"action":"explore","target":"","extra":"","desc":"Explore Hold1"},{"action":"explore","target":"","extra":"","desc":"Explore Hold1"}],[{"action":"chart_unknown","target":"2","extra":"","desc":"Chart the Unknown \u2014 Hold2"},{"action":"move","target":"dir:E","extra":"","desc":"Scout Hold1"},{"action":"explore","target":"","extra":"","desc":"Explore Hold1"},{"action":"explore","target":"","extra":"","desc":"Explore Hold1"},{"action":"explore","target":"","extra":"","desc":"Explore Hold1"}]]',
    );
  });
  test('the spy: a general reported nowhere or at no turn, a cloak over a gap, a mark to kill', () => {
    const rival = hero({ id: 2, name: 'Grim', player: 1, location: 1, armies: units(2) });
    const foe = hero({ id: 4, name: 'Brannoc', player: 1, location: 0, isKing: true });
    const report = (provId: unknown) => ({ 2: { turn: 3, player: 1, provId, units: 2, isKing: false } });
    const G = (provId: unknown, more: Record<string, unknown> = {}) =>
      aWorld({
        players: [{ _botIntel: { generals: report(provId), heroes: {} } }, {}],
        characters: [hero(), rival],
        world: { cols: 3, provinces: aRow([{}, { owner: 1 }, { owner: 1 }]) },
        ...more,
      });
    expect(
      results([
        () => fn('botSpyOrders')(theInputOf(G(null), 0), hero(), []),
        () => fn('botSpyOrders')(theInputOf(G(9), 0), hero(), []),
        // (Grim leads his host next to realm 0's land, so it sees him there: with the note from no turn, the spy
        // shadows him as he stands)
        () => fn('botSpyOrders')(theInputOf(G(2, { turn: 0 }), 0), hero(), []),
        () =>
          fn('botCloakPre')(theInputOf(G(2), 0), hero({ skills: { illusory: 1 } }), [null], aProvince({ owner: 1 })),
        () =>
          fn('botRoleWork')(
            theInputOf(G(2, { characters: [hero(), foe] }), 0),
            hero({ skills: { spy: 9 } }),
            [],
            'spy',
            null,
          ),
        () =>
          fn('botRoleWork')(
            theInputOf(
              aWorld({
                characters: [hero(), { ...foe, location: 2 }],
                world: { cols: 3, provinces: aRow([{}, { owner: 1, tax: 0 }, { owner: 1 }]) },
              }),
              0,
            ),
            hero({ skills: { spy: 7 } }),
            [],
            'spy',
            null,
          ),
      ]),
    ).toBe(
      '[[{"action":"move","target":"dir:E","extra":"","desc":"Slip into Hold1"},{"action":"spy","target":"","extra":"","desc":"Spy on Hold1"},{"action":"spy","target":"","extra":"","desc":"Spy on Hold1"},{"action":"defend","target":"","extra":"","desc":"Lie in wait"},{"action":"defend","target":"","extra":"","desc":"Lie in wait"}],[{"action":"move","target":"dir:E","extra":"","desc":"Slip into Hold1"},{"action":"spy","target":"","extra":"","desc":"Spy on Hold1"},{"action":"spy","target":"","extra":"","desc":"Spy on Hold1"},{"action":"defend","target":"","extra":"","desc":"Lie in wait"},{"action":"defend","target":"","extra":"","desc":"Lie in wait"}],[{"action":"move","target":"dir:W","extra":"","desc":"Shadow Grim"},{"action":"spy","target":"char:2","extra":"","desc":"Spy on Grim"},{"action":"spy","target":"","extra":"","desc":"Spy on Hold2"},{"action":"defend","target":"","extra":"","desc":"Lie in wait"},{"action":"defend","target":"","extra":"","desc":"Lie in wait"}],[null],[{"action":"assassinate","target":"4","extra":"","desc":"Assassinate Brannoc"},{"action":"defend","target":"","extra":"","desc":"Lie in wait"},{"action":"defend","target":"","extra":"","desc":"Lie in wait"},{"action":"defend","target":"","extra":"","desc":"Lie in wait"},{"action":"defend","target":"","extra":"","desc":"Lie in wait"}],[{"action":"sabotage","target":"1","extra":"","desc":"Sabotage Hold1"},{"action":"defend","target":"","extra":"","desc":"Lie in wait"},{"action":"defend","target":"","extra":"","desc":"Lie in wait"},{"action":"defend","target":"","extra":"","desc":"Lie in wait"},{"action":"defend","target":"","extra":"","desc":"Lie in wait"}]]',
    );
  });
  test('the thief: a mark of no items or units, one unseen this turn, ground of no garrison, the vaults out of reach', () => {
    const rival = (fields: Record<string, unknown> = {}) =>
      hero({ id: 2, name: 'Grim', player: 1, location: 0, ...fields });
    const scout = hero({ id: 3, name: 'Pell', location: 1 });
    const foe = hero({ id: 4, name: 'Brannoc', player: 1, location: 4, isKing: true });
    const G = (characters: unknown[], provinces: Record<string, unknown>[], more: Record<string, unknown> = {}) =>
      aWorld({ characters, world: { cols: provinces.length, provinces: aRow(provinces) }, ...more });
    const vaults = [
      {},
      { owner: 1, tax: 0 },
      { terrain: 'sea', owner: null },
      { owner: 1, tax: 9, visitedBy: [0] },
      { terrain: 'sea', owner: null },
      { owner: null },
      { owner: 1, tax: 0 },
    ];
    expect(
      results([
        () => fn('botStealTarget')(theInputOf(G([hero(), scout, rival()], [{}, { owner: 1 }, {}]), 0), hero(), 4),
        () =>
          fn('botStealTarget')(
            theInputOf(
              G([hero(), scout, rival({ _invisTurn: 3 })], [{}, { owner: 1, garrisonArmies: units(1) }, {}]),
              0,
            ),
            hero(),
            4,
          ),
        () => fn('botThiefOrders')(theInputOf(G([hero(), scout, rival()], [{}, { owner: 1 }, {}]), 0), hero(), []),
        () =>
          fn('botThiefOrders')(
            theInputOf(G([hero(), foe], vaults, { players: [{}, { homeProvinceId: 1 }] }), 0),
            hero({ skills: { thief: 7 } }),
            [],
          ),
        () =>
          fn('botThiefOrders')(
            theInputOf(
              G(
                [hero()],
                [
                  {},
                  {
                    owner: null,
                    features: [{ name: 'Den', monster: { power: 'Epic', hp: 5 }, discovered: true, cleared: false }],
                  },
                ],
              ),
              0,
            ),
            hero({ skills: { thief: 3, melee: 9 } }),
            [],
          ),
      ]),
    ).toBe(
      '[{"kind":"char","e":{"id":2,"name":"Grim","isKing":false,"player":1,"race":"","alignment":"","temper":"","hp":20,"maxHp":20,"skills":{"melee":3,"archery":2,"tactical":2,"elemental":2},"aptitude":{"melee":0,"archery":0,"tactical":0,"march":0,"naval":0,"sage":0,"spy":0,"thief":0,"druid":0,"explorer":0,"white":0,"psychic":0,"illusory":0,"elemental":0,"necromancy":0},"armies":[],"items":[],"location":0,"alive":true,"merits":0,"taxBonus":0,"pay":0,"spellsUsedThisTurn":[],"locationName":"Hold0"},"provId":0,"d":0,"sc":3},{"kind":"garrison","provId":1,"d":1,"sc":-1,"X":{"id":1,"row":0,"col":1,"neighbours":[0,2],"seen":{"owned":false,"visited":false,"nextToOwnedOrVisited":true,"heroThere":true,"spied":false,"spiedByItsLines":false,"nextToSpied":false,"nextToOwned":true,"watchedHeroThere":false,"aProvinceEventItReadsHappenedHere":false,"witnessedABattle":false},"remembered":null,"ownArmyHere":false,"thisRealmFoughtHere":false,"features":[],"wanderersItCouldHire":[],"name":"Hold1","terrain":"plains","terrainAsItLooks":"plains","tax":1,"owner":1,"isHomeCapitalOfOwner":true,"isAFoundingCapital":true,"consecrated":false,"grandDesign":null,"garrison":[{"type":"Militia","quality":"Average"}],"heroesOnTheMap":[],"heroesInItsProvinceIntelligence":[{"id":3,"name":"Pell","player":0,"isNeutralGuard":false,"armyCount":0,"armyBand":null,"armies":[]}]}},[{"action":"steal","target":"2","extra":"","desc":"Rob Grim"},{"action":"defend","target":"","extra":"","desc":"Lie in wait"},{"action":"defend","target":"","extra":"","desc":"Lie in wait"},{"action":"defend","target":"","extra":"","desc":"Lie in wait"},{"action":"defend","target":"","extra":"","desc":"Lie in wait"}],[{"action":"move","target":"dir:E","extra":"","desc":"Creep toward the vaults of Hold1"},{"action":"grand_heist","target":"","extra":"","desc":"Grand Heist \u2014 Hold1"},{"action":"defend","target":"","extra":"","desc":"Lie low"},{"action":"defend","target":"","extra":"","desc":"Lie low"},{"action":"defend","target":"","extra":"","desc":"Lie low"}],[{"action":"move","target":"dir:W","extra":"","desc":"Creep toward the lair in Hold1"},{"action":"search","target":"0","extra":"","desc":"Rob the hoard","prov":1},{"action":"defend","target":"","extra":"","desc":"Lie in wait"},{"action":"defend","target":"","extra":"","desc":"Lie in wait"},{"action":"defend","target":"","extra":"","desc":"Lie in wait"}]]',
    );
  });
  test('the mage: no school yet, a general reported off the map or at no turn, a blessing on ground of no tax', () => {
    const rival = hero({ id: 2, name: 'Grim', player: 1, location: 9, armies: units(2) });
    const G = (more: Record<string, unknown> = {}) =>
      aWorld({
        players: [
          { _botIntel: { generals: { 2: { turn: 3, player: 1, provId: 9, units: 2, isKing: false } }, heroes: {} } },
          {},
        ],
        characters: [hero(), rival],
        world: { cols: 3, provinces: aRow([{}, { owner: 1 }, { owner: 1 }]) },
        ...more,
      });
    const blessing = aWorld({
      characters: [hero()],
      world: { cols: 3, provinces: aRow([{ owner: null }, { tax: 0 }, { tax: 0 }]) },
    });
    expect(
      results([
        () =>
          fn('botRoleTrain')(
            theInputOf(aWorld({ characters: [], world: { provinces: [aProvince()] } }), 0),
            hero(),
            [],
            'mage',
          ),
        () =>
          fn('botRoleTrain')(
            theInputOf(aWorld({ characters: [], world: { provinces: [aProvince()] } }), 0),
            hero({ skills: { elemental: 2 } }),
            [],
            'mage',
          ),
        () => fn('botMageOrders')(theInputOf(G(), 0), hero({ skills: { psychic: 1 } }), []),
        () => fn('botMageOrders')(theInputOf(G({ turn: 0 }), 0), hero({ skills: { necromancy: 1 } }), []),
        () => fn('botMageOrders')(theInputOf(blessing, 0), hero({ skills: { white: 1 } }), []),
      ]),
    ).toBe(
      '[[{"action":"practice","target":"elemental","extra":"","desc":"Practice Elemental Magic (mage)"},{"action":"practice","target":"elemental","extra":"","desc":"Practice Elemental Magic (mage)"},{"action":"practice","target":"elemental","extra":"","desc":"Practice Elemental Magic (mage)"},{"action":"practice","target":"elemental","extra":"","desc":"Practice Elemental Magic (mage)"},{"action":"practice","target":"elemental","extra":"","desc":"Practice Elemental Magic (mage)"}],[{"action":"practice","target":"white","extra":"","desc":"Practice White Magic (mage)"},{"action":"practice","target":"white","extra":"","desc":"Practice White Magic (mage)"},{"action":"practice","target":"white","extra":"","desc":"Practice White Magic (mage)"},{"action":"practice","target":"white","extra":"","desc":"Practice White Magic (mage)"},{"action":"practice","target":"white","extra":"","desc":"Practice White Magic (mage)"}],null,[{"action":"cast_spell","target":"Plague","extra":"2","desc":"Cast Plague on Hold2"},{"action":"practice","target":"elemental","extra":"","desc":"Practice Elemental Magic (mage)"},{"action":"practice","target":"elemental","extra":"","desc":"Practice Elemental Magic (mage)"},{"action":"practice","target":"elemental","extra":"","desc":"Practice Elemental Magic (mage)"},{"action":"practice","target":"elemental","extra":"","desc":"Practice Elemental Magic (mage)"}],[{"action":"cast_spell","target":"Bless Province","extra":"2","desc":"Cast Bless Province on Hold2"},{"action":"practice","target":"elemental","extra":"","desc":"Practice Elemental Magic (mage)"},{"action":"practice","target":"elemental","extra":"","desc":"Practice Elemental Magic (mage)"},{"action":"practice","target":"elemental","extra":"","desc":"Practice Elemental Magic (mage)"},{"action":"practice","target":"elemental","extra":"","desc":"Practice Elemental Magic (mage)"}]]',
    );
  });
  test('the defender: ground of no tax, units to raise or garrison, a neighbour of no garrison', () => {
    const lands = aRow([{ tax: 0, armyTypes: ['Militia'] }, { tax: 0 }, { owner: null }]);
    const G = aWorld({ characters: [hero()], world: { cols: 3, provinces: lands } });
    const armed = hero({ armies: units(1) });
    expect(
      results([
        () => fn('botDefenderPost')(theInputOf(G, 0), hero({ _botPost: 1 }), new Set()),
        () => fn('botDefenderPost')(theInputOf(G, 0), armed, new Set()),
        () => fn('botDefenderOrders')(theInputOf(G, 0), hero(), [], { X: lands[0], d: 0 }, null),
        () => fn('botDefenderOrders')(theInputOf(G, 0), armed, [], { X: lands[1], d: 1 }, null),
      ]),
    ).toBe(
      '[{"X":{"id":0,"row":0,"col":0,"neighbours":[2,1],"seen":{"owned":true,"visited":false,"nextToOwnedOrVisited":false,"heroThere":true,"spied":false,"spiedByItsLines":false,"nextToSpied":false,"nextToOwned":false,"watchedHeroThere":false,"aProvinceEventItReadsHappenedHere":false,"witnessedABattle":false},"remembered":null,"ownArmyHere":false,"thisRealmFoughtHere":false,"features":[],"wanderersItCouldHire":[],"name":"Hold0","terrain":"plains","terrainAsItLooks":"plains","tax":0,"armyTypes":["Militia"],"owner":0,"isHomeCapitalOfOwner":true,"isAFoundingCapital":true,"consecrated":false,"grandDesign":null,"foundedByThisRealm":true,"garrison":[],"neutralGuard":{"leader":null,"armyCount":0,"armies":[]},"heroesOnTheMap":[],"heroesInItsProvinceIntelligence":[{"id":1,"name":"Wren","player":0,"isNeutralGuard":false,"armyCount":0,"armyBand":null,"armies":[]}],"heroesItSeesInItsOwnProvince":[]},"d":0,"sc":14},{"X":{"id":0,"row":0,"col":0,"neighbours":[2,1],"seen":{"owned":true,"visited":false,"nextToOwnedOrVisited":false,"heroThere":true,"spied":false,"spiedByItsLines":false,"nextToSpied":false,"nextToOwned":false,"watchedHeroThere":false,"aProvinceEventItReadsHappenedHere":false,"witnessedABattle":false},"remembered":null,"ownArmyHere":false,"thisRealmFoughtHere":false,"features":[],"wanderersItCouldHire":[],"name":"Hold0","terrain":"plains","terrainAsItLooks":"plains","tax":0,"armyTypes":["Militia"],"owner":0,"isHomeCapitalOfOwner":true,"isAFoundingCapital":true,"consecrated":false,"grandDesign":null,"foundedByThisRealm":true,"garrison":[],"neutralGuard":{"leader":null,"armyCount":0,"armies":[]},"heroesOnTheMap":[],"heroesInItsProvinceIntelligence":[{"id":1,"name":"Wren","player":0,"isNeutralGuard":false,"armyCount":0,"armyBand":null,"armies":[]}],"heroesItSeesInItsOwnProvince":[]},"d":0,"sc":11},[{"action":"defend","target":"","extra":"","desc":"Hold the post"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee"}],[{"action":"move","target":"dir:E","extra":"","desc":"Take post at Hold1"},{"action":"defend","target":"","extra":"","desc":"Hold the post"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee"},{"action":"practice","target":"melee","extra":"","desc":"Practice Melee"}]]',
    );
  });
  test('the march: a frontier out of reach, a strike with nothing to take', () => {
    const T = { kingAttackMargin: 1.2, heroAttackMargin: 1.2, taxScoreWeight: 1, rivalBias: 2 };
    const lands = aRow([{}, { terrain: 'sea', owner: null }, { owner: 1 }]);
    const G = aWorld({ characters: [hero({ armies: units(3) })], world: { cols: 3, provinces: lands } });
    const c = hero({ armies: units(3) });
    expect(
      results([
        () => fn('botChainHops')(theInputOf(G, 0), c, lands[0], 10, T, 2, new Set(), null),
        () => fn('botDistantStrike')(theInputOf(G, 0), c, lands[0], 10, T, 2),
        () =>
          fn('botHomeThreat')(
            theInputOf(aWorld({ players: [{ homeProvinceId: 0 }, {}], world: { provinces: [aProvince()] } }), 0),
          ),
      ]),
    ).toBe('[[],null,null]');
  });
});

describe('The march on what no matrix game hands it (P1-10b47)', () => {
  /** A world of two realms, at war, and the lists named, each other list missing; its map as wide as named. */
  const aWorld = (lists: Record<string, unknown> = {}) => ({
    turn: 3,
    relations: { '0-1': 'enemy' },
    players: [{}, {}],
    turnOrders: {},
    ...lists,
    world: { cols: 2, rows: 1, ...((lists['world'] as object | undefined) ?? {}) },
  });
  const aProvince = (fields: Record<string, unknown> = {}) => ({
    id: 0,
    row: 0,
    col: 0,
    owner: 0,
    terrain: 'plains',
    name: 'Ashford',
    tax: 1,
    ...fields,
  });
  const results = (calls: readonly (() => unknown)[]) =>
    JSON.stringify(
      calls.map((f) => {
        try {
          const v = f();
          return v === undefined ? 'undefined' : v;
        } catch (e) {
          return `throws ${String(e).split(':')[0] ?? ''}`;
        }
      }),
    );
  const hero = (fields: Record<string, unknown> = {}) => ({
    id: 1,
    name: 'Wren',
    player: 0,
    alive: true,
    location: 0,
    maxHp: 20,
    skills: {},
    ...fields,
  });
  /** A row of provinces west to east, each named and owned as listed. */
  const aRow = (fields: readonly Record<string, unknown>[]) =>
    fields.map((f, i) => aProvince({ id: i, col: i, name: `Hold${String(i)}`, ...f }));
  test('the raising of the fallen: a mage of no health recorded or of little, one off the map', () => {
    const lands = aRow([{}, {}, {}, {}]);
    const grave = { id: 7, name: 'Bram', player: 0, location: 2, skills: { melee: 2 } };
    const G = (characters: unknown[]) =>
      aWorld({
        characters,
        heroGraveyard: [grave],
        players: [{ knownDeadHeroIds: [7] }, {}],
        world: { cols: 4, provinces: lands },
      });
    const roles = { leaders: [], defenders: [] };
    const asked = (mages: Record<string, unknown>[]): unknown => {
      const world = G(mages);
      fn('botResurrectErrands')(theInputOf(world, 0), mages, roles, new Set());
      return [world.turnOrders, (fn('botTurnCache')(theInputOf(world, 0)) as Record<string, unknown>)['raiseDiag']];
    };
    expect(
      results([
        () => asked([hero({ skills: { white: 2 } })]),
        () => asked([hero({ skills: { white: 2 }, hp: 4 })]),
        () =>
          asked([
            hero({ skills: { white: 1 }, location: 9 }),
            hero({ id: 2, skills: { white: 1 }, hp: 20, location: 3 }),
          ]),
        () => asked([hero({ skills: { white: 1 }, hp: 9 })]),
      ]),
    ).toBe(
      '[[{"1":[{"action":"move","target":"dir:W","extra":"","desc":"To raise Bram"},{"action":"move","target":"dir:W","extra":"","desc":"To raise Bram"},{"action":"cast_spell","target":"Resurrect","extra":"7","desc":"Resurrect Bram"},{"action":"practice","target":"white","extra":"","desc":"Practice White Magic"},{"action":"practice","target":"white","extra":"","desc":"Practice White Magic"}]},[{"pi":0,"grave":7,"monarch":false,"mage":1,"hops":2}]],[{},[{"pi":0,"grave":7,"monarch":false,"mage":null}]],[{"2":[{"action":"move","target":"dir:W","extra":"","desc":"To raise Bram"},{"action":"cast_spell","target":"Resurrect","extra":"7","desc":"Resurrect Bram"},{"action":"practice","target":"white","extra":"","desc":"Practice White Magic"},{"action":"practice","target":"white","extra":"","desc":"Practice White Magic"},{"action":"practice","target":"white","extra":"","desc":"Practice White Magic"}]},[{"pi":0,"grave":7,"monarch":false,"mage":2,"hops":1}]],[{},[{"pi":0,"grave":7,"monarch":false,"mage":null}]]]',
    );
  });
  test('the march on a world of no characters or orders listed, no hooks handed', () => {
    const lands = aRow([{}, { owner: null }, { owner: null }]);
    const march = (lists: Record<string, unknown>, hooks?: unknown): unknown => {
      const world = aWorld({ world: { cols: 3, provinces: lands }, ...lists });
      fn('runBotMovement')(theInputsOf(world, new Set([0])), hooks);
      return world.turnOrders;
    };
    expect(
      results([
        () => march({}),
        () => march({ characters: [hero({ isKing: true, hp: 20 })] }),
        () => march({ characters: [hero({ isKing: true, hp: 20 })], turnOrders: undefined }),
        () => march({ characters: [hero({ hp: 20 })] }, null),
        () => march({ characters: [hero({ hp: 20 }), null] }, {}),
      ]),
    ).toBe('[{},{},{},{},{}]');
  });
});

describe('The economy and the order hygiene on what no matrix game hands them (P1-10b48)', () => {
  /** A world of two realms and the lists named, each other list missing; its map as wide as named. */
  const aWorld = (lists: Record<string, unknown> = {}) => ({
    turn: 3,
    relations: { '0-1': 'enemy' },
    players: [{ gold: 40, alignment: 'Good' }, {}],
    turnOrders: {},
    ...lists,
    world: { cols: 2, rows: 1, ...((lists['world'] as object | undefined) ?? {}) },
  });
  const aProvince = (fields: Record<string, unknown> = {}) => ({
    id: 0,
    row: 0,
    col: 0,
    owner: 0,
    terrain: 'plains',
    name: 'Ashford',
    tax: 1,
    ...fields,
  });
  const results = (calls: readonly (() => unknown)[]) =>
    JSON.stringify(
      calls.map((f) => {
        try {
          const v = f();
          return v === undefined ? 'undefined' : v;
        } catch (e) {
          return `throws ${String(e).split(':')[0] ?? ''}`;
        }
      }),
    );
  const hero = (fields: Record<string, unknown> = {}) => ({
    id: 1,
    name: 'Wren',
    player: 0,
    alive: true,
    location: 0,
    maxHp: 20,
    hp: 20,
    skills: {},
    ...fields,
  });
  const aRow = (fields: readonly Record<string, unknown>[]) =>
    fields.map((f, i) => aProvince({ id: i, col: i, name: `Hold${String(i)}`, ...f }));
  const order = (action: string, target = '', more: Record<string, unknown> = {}) => ({
    action,
    target,
    extra: '',
    desc: action,
    ...more,
  });
  /** The hygiene on a world of these heroes and their plans, its tally read through the page's hook. */
  const hygiene = (characters: readonly Record<string, unknown>[], plans: Record<string, unknown>, lists = {}) => {
    const G = aWorld({ characters, turnOrders: plans, world: { cols: 3, provinces: aRow([{}, {}, {}]) }, ...lists });
    const thePagesHook: Raw = { __botHyg: {} };
    vi.stubGlobal('window', thePagesHook);
    try {
      fn('runBotOrderHygiene')(theInputsOf(G, new Set([0])));
      return [G.turnOrders, thePagesHook['__botHyg']];
    } finally {
      vi.unstubAllGlobals();
    }
  };
  test('the hygiene: a cast of no school, a hire of no hero, a hand-over trimmed, a practice capped and refilled', () => {
    expect(
      results([
        () => hygiene([hero()], { 1: [order('cast_spell', 'Nothing'), null, null, null, null] }),
        () => hygiene([hero()], { 1: [order('hire', '99'), null, null, null, null] }),
        () =>
          hygiene([hero(), hero({ id: 5, name: 'Rook', player: null, alive: false })], {
            1: [order('hire', '5'), null, null, null, null],
          }),
        () =>
          hygiene([hero(), hero({ id: 5, name: 'Rook', player: null, location: 2 })], {
            1: [order('hire', '5'), null, null, null, null],
          }),
        () =>
          hygiene(
            [
              hero({
                armies: [
                  { type: 'Skeletons', unitName: 'Bone, Ash', _isSkeletal: true, quality: 'Green' },
                  { type: 'Militia', unitName: 'Ash, Oak', quality: 'Green' },
                  { type: 'Archers', unitName: '', quality: 'Green' },
                ],
              }),
              hero({ id: 2, name: 'Oswin' }),
            ],
            {
              1: [order('leave_army', 'all', { extra: '2', desc: '' }), null, null, null, null],
              2: [null, null, null, null, null],
            },
          ),
        () =>
          hygiene([hero({ skills: { melee: 5, archery: 5, tactical: 5 } })], {
            1: [order('practice', 'melee', { desc: undefined }), null, null, null, null],
          }),
        () =>
          hygiene(
            [hero({ skills: { melee: 5, oddcraft: 2 } }), hero({ id: 2, name: 'Oswin', skills: { oddcraft: 1 } })],
            {
              1: [order('practice', 'melee'), null, null, null, null],
              2: [order('practice', 'oddcraft', { desc: undefined }), null, null, null, null],
            },
          ),
        () =>
          hygiene(
            [hero({ skills: { melee: 5, tactical: 5, march: 5 }, armies: [{ type: 'Militia', quality: 'Green' }] })],
            {
              1: [order('practice', 'melee'), null, null, null, null],
            },
          ),
        () =>
          hygiene([hero({ skills: { melee: 5, tactical: 5, march: 5 } })], {
            1: [order('practice', 'melee'), null, null, null, null],
          }),
        () => hygiene([hero()], { 1: [order('practice', 'melee')] }, { players: undefined }),
        () => hygiene([hero()], { 1: [order('practice', 'melee')] }, { characters: undefined }),
      ]),
    ).toBe(
      '[[{"1":[{"action":"cast_spell","target":"Nothing","extra":"","desc":"cast_spell"},null,null,null,null]},{}],[{"1":[{"action":"practice","target":"melee","extra":"","desc":"Practice Melee"},null,null,null,null]},{"hireGone":1}],[{"1":[{"action":"practice","target":"melee","extra":"","desc":"Practice Melee"},null,null,null,null]},{"hireGone":1}],[{"1":[{"action":"practice","target":"melee","extra":"","desc":"Practice Melee"},null,null,null,null]},{"hireElsewhere":1}],[{"1":[{"action":"leave_army","target":"Militia,Archers","extra":"2","desc":"Hand column (the living only)"},null,null,null,null],"2":[null,null,null,null,null]},{"handoverTrimmed":1}],[{"1":[{"action":"practice","target":"march","extra":"","desc":"Practice March"},null,null,null,null]},{"practiceCapped":1}],[{"1":[{"action":"practice","target":"oddcraft","extra":"","desc":"Practice oddcraft"},null,null,null,null],"2":[{"action":"practice","target":"oddcraft","extra":""},null,null,null,null]},{"practiceCapped":1}],[{"1":[{"action":"practice","target":"tactical","extra":"","desc":"Practice Tactical (drill the host)"},null,null,null,null]},{"practiceCapped":1}],[{"1":[{"action":"defend","target":"","extra":"","desc":"Hold"},null,null,null,null]},{"practiceCapped":1}],[{"1":[{"action":"practice","target":"melee","extra":"","desc":"practice"}]},{}],[{"1":[{"action":"practice","target":"melee","extra":"","desc":"practice"}]},{}]]',
    );
  });
  test('the hygiene reads the weights its realm’s seat plays (B-17ad1): realm 0 seated on counted weights, read as it refills a phase beside a comrade; with only realm 1 seated, never', () => {
    const theReadsWhenSeated = (pi: number) => {
      const { reads, seat } = theNewestWeightsCounted(theSeats);
      theSeats.whileTheseSeatsArePlayed(new Map([[pi, seat]]), () =>
        hygiene([hero({ skills: { melee: 5, archery: 2 } }), hero({ id: 2, name: 'Oswin', skills: { archery: 1 } })], {
          1: [order('practice', 'melee'), null, null, null, null],
          2: [order('practice', 'archery'), null, null, null, null],
        }),
      );
      return reads.count;
    };
    expect(theReadsWhenSeated(1), 'reads of realm 1’s seat while realm 0 is cleaned up').toBe(0);
    expect(theReadsWhenSeated(0), 'reads of realm 0’s seat while realm 0 is cleaned up').toBeGreaterThan(0);
  });
  test('the drill and the cast limit: a unit of no known quality, a hero of no units, a world of no characters', () => {
    expect(
      results([
        () => fn('botDrillUseful')(hero({ armies: [{ type: 'Militia', quality: 'Unknown' }] }), 'tactical'),
        () => fn('botDrillUseful')(hero({ armies: [{ type: 'Militia', quality: 'Green' }] }), 'tactical'),
        () => fn('botDrillUseful')(hero(), 'naval'),
        () => fn('botCastLimit')(theInputOf({}, 0), hero({ skills: { psychic: 2 } }), 'psychic', 1),
        () => fn('botCastLimit')(theInputOf({ characters: [] }, 0), hero({ skills: { psychic: 2 } }), 'psychic'),
      ]),
    ).toBe('[false,true,false,2,1]');
  });
  test("the economy: no bots, no map, no orders listed, the study's hook", () => {
    const run = (G: Record<string, unknown>, bots: unknown, diag?: unknown[]) => {
      if (diag) vi.stubGlobal('window', { __botDiag: diag });
      try {
        fn('runBotEconomy')(theInputsOf(G, bots));
        return [G['turnOrders'] ?? 'none', diag ? diag.length : 'no hook'];
      } finally {
        vi.unstubAllGlobals();
      }
    };
    const lands = aRow([{ armyTypes: ['Militia'] }, {}, {}]);
    expect(
      results([
        () => run(aWorld({ turnOrders: undefined }), null),
        () => run(aWorld({ turnOrders: undefined }), new Set()),
        () => run({ turnOrders: undefined, players: [{}] }, new Set([0])),
        () => run(aWorld({ turnOrders: undefined, players: [{ conceded: true }] }), new Set([0])),
        () => run(aWorld({ characters: [hero()], world: { cols: 3, provinces: lands } }), new Set([0]), []),
        () =>
          run(
            aWorld({
              characters: [hero()],
              turnOrders: {
                1: [order('practice', 'melee', { desc: 'Practice Melee (teach Oswin)' }), null, null, null, null],
              },
              world: { cols: 3, provinces: lands },
            }),
            new Set([0]),
          ),
        () =>
          run(
            aWorld({
              characters: [hero({ skills: { melee: 5, tactical: 5, march: 5 } })],
              world: { cols: 3, provinces: aRow([{ armyTypes: ['Militia'], exploredBy: { 0: 100 } }, {}, {}]) },
            }),
            new Set([0]),
          ),
        () =>
          run(
            aWorld({
              characters: [
                hero({ id: 3, name: 'Edda', location: 1 }),
                hero({ id: 2, name: 'Oswin', location: 1 }),
                hero(),
              ],
              turnOrders: {
                3: [order('practice', 'melee'), null, null, null, null],
                2: [order('move', '99'), null, null, null, null],
                1: [order('practice', 'archery', { desc: '' }), null, null, null, null],
              },
              players: [{ gold: 90, alignment: 'Good' }, {}],
              world: { cols: 3, provinces: aRow([{ armyTypes: ['Militia'] }, {}, {}]) },
            }),
            new Set([0]),
          ),
      ]),
    ).toBe(
      '[["none","no hook"],["none","no hook"],["none","no hook"],[{},"no hook"],[{"1":[{"action":"recruit","target":"Militia|2","extra":"","desc":"Recruit 2 units"},{"action":"defend","target":"","extra":"","desc":"Hold"},{"action":"explore","target":"","extra":"","desc":"Explore Hold0"},{"action":"explore","target":"","extra":"","desc":"Explore Hold0"},{"action":"explore","target":"","extra":"","desc":"Explore Hold0"}]},1],[{"1":[{"action":"practice","target":"melee","extra":"","desc":"Practice Melee (teach Oswin)"},{"action":"recruit","target":"Militia|2","extra":"","desc":"Recruit 2 units"},{"action":"defend","target":"","extra":"","desc":"Hold"},{"action":"explore","target":"","extra":"","desc":"Explore Hold0"},{"action":"explore","target":"","extra":"","desc":"Explore Hold0"}]},"no hook"],[{"1":[{"action":"recruit","target":"Militia|2","extra":"","desc":"Recruit 2 units"},{"action":"defend","target":"","extra":"","desc":"Hold"},{"action":"defend","target":"","extra":"","desc":"Hold"},{"action":"defend","target":"","extra":"","desc":"Hold"},{"action":"defend","target":"","extra":"","desc":"Hold"}]},"no hook"],[{"1":[{"action":"recruit","target":"Militia|2","extra":"","desc":"Recruit 2 units (for the host)"},null,null,null,null],"2":[{"action":"move","target":"99","extra":"","desc":"move"},null,null,null,null],"3":[{"action":"practice","target":"melee","extra":"","desc":"practice"},null,null,null,null]},"no hook"]]',
    );
  });
});

// ── The bots' other passes read the hero orders' rows ──────────────────────────────────────────────────────────────
// The economy, the actions pass, the cross-training, the cloak, the slayers' school and the movement compare each
// order with its row's key (THE_HERO_ORDERS), and keep the bots' own sets of them: the orders that leave a hero a phase
// to spare, the orders that leave him free to train beside a comrade, and the muster orders the actions pass keeps.
// Each case is aimed at one read: a key swapped for another kind's turns it red.
describe("The bots' other passes read the hero orders' rows (B-06at)", () => {
  /** A world of two realms, at war, and the lists named; its map a row of three, as wide as named. */
  const aWorld = (lists: Record<string, unknown> = {}): Raw => ({
    turn: 3,
    relations: { '0-1': 'enemy' },
    players: [{ gold: 40, alignment: 'Good' }, {}],
    turnOrders: {},
    ...lists,
    world: { cols: 3, rows: 1, ...(lists['world'] ?? {}) },
  });
  const aProvince = (fields: Record<string, unknown> = {}) => ({
    id: 0,
    row: 0,
    col: 0,
    owner: 0,
    terrain: 'plains',
    name: 'Ashford',
    tax: 1,
    ...fields,
  });
  const aRow = (fields: readonly Record<string, unknown>[]) =>
    fields.map((f, i) => aProvince({ id: i, col: i, name: `Hold${String(i)}`, ...f }));
  const hero = (fields: Record<string, unknown> = {}) => ({
    id: 1,
    name: 'Wren',
    player: 0,
    alive: true,
    location: 0,
    maxHp: 20,
    hp: 20,
    skills: {},
    ...fields,
  });
  const order = (action: string, target = '', desc = action) => ({ action, target, extra: '', desc });
  /** Each phase of a plan as `action|target`, a gap as `-`. */
  const asWords = (plan: unknown) =>
    (plan as readonly (Raw | null)[]).map((o) => (o ? `${String(o['action'])}|${String(o['target'])}` : '-'));
  const garrison = (n: number) =>
    Array.from({ length: n }, () => ({ type: 'Militia', quality: 'Average', race: 'Human' }));

  /** The economy on one hero of the bot realm 0 and his plan, each province named holding a garrison of four (its
   *  surplus two at the capital, three beyond). */
  const theEconomysPlan = (plan: readonly unknown[], more: Record<string, unknown> = {}, lands = [0]) => {
    const G = aWorld({
      characters: [hero(more)],
      turnOrders: { 1: [...plan] },
      world: { provinces: aRow([0, 1, 2].map((i) => (lands.includes(i) ? { garrisonArmies: garrison(4) } : {}))) },
    });
    fn('runBotEconomy')(theInputsOf(G, new Set([0])));
    return asWords((G['turnOrders'] as Record<number, unknown>)[1]);
  };
  test.for([
    ['a Practice', order(THE_HERO_ORDERS.practice.key, 'melee')],
    ['a Defend', order(THE_HERO_ORDERS.defend.key)],
    ['a Research', order(THE_HERO_ORDERS.research.key)],
    ['an Explore', order(THE_HERO_ORDERS.explore.key)],
  ] as const)(
    "the economy's spare phase: %s leaves a hero the first phase to take up a garrison's surplus",
    ([, o]) => {
      expect(theEconomysPlan([o, o, null, null, null])[0], 'the first phase').toBe('pickup_army|g:0,g:1');
    },
  );
  test("the economy's spare phase: a Rest and a teaching Practice are not spare", () => {
    const rest = order('rest');
    const teach = order(THE_HERO_ORDERS.practice.key, 'melee', 'Practice Melee (teach Oswin)');
    expect(theEconomysPlan([rest, null, null, null, null]).slice(0, 2), 'a Rest').toEqual([
      'rest|',
      'pickup_army|g:0,g:1',
    ]);
    expect(theEconomysPlan([teach, null, null, null, null]).slice(0, 2), 'a teaching Practice').toEqual([
      'practice|melee',
      'pickup_army|g:0,g:1',
    ]);
  });
  test("the economy's spare phase: a march carries the hero to the garrison, a Pick Up Army already written ends it", () => {
    const march = order(THE_HERO_ORDERS.move.key, 'dir:E');
    const hold = order(THE_HERO_ORDERS.defend.key);
    expect(theEconomysPlan([march, hold, null, null, null], {}, [1]).slice(0, 2), 'a march east').toEqual([
      'move|dir:E',
      'pickup_army|g:0,g:1,g:2',
    ]);
    const pickup = order(THE_HERO_ORDERS.pickup_army.key, 'g:0');
    expect(theEconomysPlan([pickup, hold, null, null, null]).slice(0, 2), 'a Pick Up Army first').toEqual([
      'pickup_army|g:0',
      'defend|',
    ]);
  });

  /** The actions pass on one wounded hero of the bot realm 0 and his plan: a plan it may fill is filled with Rest. */
  const theActionsPlan = (plan: readonly unknown[]) => {
    const G = aWorld({
      characters: [hero({ hp: 5 })],
      turnOrders: { 1: [...plan] },
      world: { provinces: [aProvince()] },
    });
    fn('runBotActions')(theInputsOf(G, new Set([0])));
    return asWords((G['turnOrders'] as Record<number, unknown>)[1]);
  };
  test.for([
    ['a Hire', THE_HERO_ORDERS.hire.key],
    ['a Recruit', THE_HERO_ORDERS.recruit.key],
    ['a Leave Army', THE_HERO_ORDERS.leave_army.key],
  ] as const)('the actions pass keeps %s, a muster order, and fills the phases after it', ([, kind]) => {
    expect(theActionsPlan([order(kind, 'x'), null, null, null, null])).toEqual([
      `${kind}|x`,
      'rest|',
      'rest|',
      'rest|',
      'rest|',
    ]);
  });
  test('the actions pass fills a Defend, and leaves a plan with any other order as it is', () => {
    const hold = order(THE_HERO_ORDERS.defend.key);
    expect(theActionsPlan([hold, hold, null, null, null]), 'Defends').toEqual([
      'rest|',
      'rest|',
      'rest|',
      'rest|',
      'rest|',
    ]);
    expect(theActionsPlan([order(THE_HERO_ORDERS.explore.key), null, null, null, null]), 'an Explore').toEqual([
      'explore|',
      '-',
      '-',
      '-',
      '-',
    ]);
  });

  /** The skill a hero of Sage 1 trains beside a comrade whose plan is `plan`: `sage`, or null for no partner. */
  const crossTrains = (plan: readonly unknown[]) =>
    fn('botCrossTrainSkill')(
      theInputOf(
        aWorld({
          turnOrders: { 2: [...plan] },
          characters: [null, hero({ skills: { sage: 1 } }), hero({ id: 2, name: 'Oswin' })],
        }),
        0,
      ),
      hero({ skills: { sage: 1 } }),
    );
  test.for([
    ['a Defend', THE_HERO_ORDERS.defend.key],
    ['a Practice', THE_HERO_ORDERS.practice.key],
    ['a Research', THE_HERO_ORDERS.research.key],
    ['a Hire', THE_HERO_ORDERS.hire.key],
    ['a Recruit', THE_HERO_ORDERS.recruit.key],
    ['a Leave Army', THE_HERO_ORDERS.leave_army.key],
  ] as const)('the cross-training: a comrade whose plan is %s is free to train beside', ([, kind]) => {
    expect(crossTrains([order(kind), null, null, null, null])).toBe('sage');
  });
  test('the cross-training: a comrade who marches or explores is no partner', () => {
    expect(crossTrains([order(THE_HERO_ORDERS.move.key, 'dir:E'), null, null, null, null]), 'a Move').toBe(null);
    expect(crossTrains([order(THE_HERO_ORDERS.explore.key), null, null, null, null]), 'an Explore').toBe(null);
  });

  /** The movement on a court of four of the bot realm 0, each of Melee 7 (a king and three heroes), the mastery pass
   *  (botMasteryPre, stood in) handing each hero who asks it `handed`: the heroes' plans, and how often it was asked. */
  const theCourtHanded = (handed: Raw) => {
    const mastery = vi.spyOn(theBotsMissions, 'botMasteryPre').mockReturnValue(handed as never);
    try {
      const G = aWorld({
        characters: [0, 1, 2, 3].map((i) =>
          hero({ id: i + 1, name: `Hold${String(i)}`, isKing: i === 0, skills: { melee: 7 } }),
        ),
        world: { provinces: aRow([{}, {}, {}]) },
      });
      fn('runBotMovement')(theInputsOf(G, new Set([0])), {});
      return { plans: G['turnOrders'] as Record<number, unknown>, asked: mastery.mock.calls.length };
    } finally {
      mastery.mockRestore();
    }
  };
  test("the movement: a hero at full health takes up a Challenge the mastery pass hands him, by the Challenge row's key", () => {
    const challenge = theCourtHanded(order(THE_HERO_ORDERS.challenge.key, '9'));
    expect(challenge.asked, 'the mastery pass asked').toBeGreaterThan(0);
    expect(asWords(challenge.plans[4]), 'his plan').toEqual([
      'challenge|9',
      'defend|',
      'explore|',
      'explore|',
      'explore|',
    ]);
    const retreat = theCourtHanded(order(THE_HERO_ORDERS.feigned_retreat.key, '9'));
    expect(retreat.asked, 'the mastery pass asked').toBeGreaterThan(0);
    expect(asWords(retreat.plans[4])[0], 'another order handed').not.toBe('feigned_retreat|9');
  });
  test("the movement: a companion casts for his general's attack and follows his march, by the Move row's key", () => {
    // The general's plan is the assaults' (botPlanAssaults, stood in): an attack east, then a Defend.
    const assaults = vi.spyOn(theBotsWar, 'botPlanAssaults').mockImplementation((input, _chars, assigned) => {
      // the general's plan written through his realm's door, as the assaults write it
      input.door.writeTheOrdersOf(1, [
        order(THE_HERO_ORDERS.move.key, 'dir:E', 'Attack Hold1'),
        order(THE_HERO_ORDERS.defend.key),
        null,
        null,
        null,
      ]);
      assigned.add(1);
    });
    const casts = vi.spyOn(theBotsSpellcraft, 'botCastPlan');
    try {
      const G = aWorld({
        characters: [
          hero({ name: 'Gerd', armies: garrison(4), skills: { tactical: 3 } }),
          // (sworn already, so the vows' pass leaves her to her general)
          hero({ id: 2, name: 'Mira', skills: { white: 2 }, vow: 'lore' }),
          hero({ id: 3, name: 'Aldric', isKing: true }),
          hero({ id: 4, name: 'Tamsin' }),
        ],
        world: { provinces: aRow([{}, {}, {}]) },
      });
      fn('runBotMovement')(theInputsOf(G, new Set([0])), {});
      expect(assaults, 'the assaults asked').toHaveBeenCalled();
      expect(asWords((G['turnOrders'] as Record<number, unknown>)[2]), "the companion's plan").toEqual([
        'cast_spell|Bless Province',
        'move|dir:E',
        'practice|white',
        'practice|white',
        'practice|white',
      ]);
      const forTheCompanion = casts.mock.calls.filter((c) => (c[1] as Raw)['id'] === 2);
      expect(
        forTheCompanion.map((c) => ((c[3] as Raw | null)?.['fighting'] as Raw | null)?.['id'] ?? null),
        'the general he casts for',
      ).toEqual([1]);
    } finally {
      assaults.mockRestore();
      casts.mockRestore();
    }
  });
  test("the movement: a companion follows his general's march only into ground his realm's map shows (B-17j3, R-043)", () => {
    // The general's plan (the assaults', stood in): an advance east into land no one holds, then two steps on into an
    // ally's land the realm has never seen (its map: the first two provinces only). The companion stops at the blank.
    const assaults = vi.spyOn(theBotsWar, 'botPlanAssaults').mockImplementation((input, _chars, assigned) => {
      // the general's plan written through his realm's door, as the assaults write it
      input.door.writeTheOrdersOf(1, [
        order(THE_HERO_ORDERS.move.key, 'dir:E', 'Advance'),
        order(THE_HERO_ORDERS.move.key, 'dir:E', 'Advance'),
        order(THE_HERO_ORDERS.move.key, 'dir:E', 'Advance'),
        null,
        null,
      ]);
      assigned.add(1);
    });
    try {
      const G = aWorld({
        relations: { '0-1': 'enemy', '0-2': THE_STATES_TWO_REALMS_STAND_IN.allied },
        players: [{ gold: 40, alignment: 'Good' }, {}, {}],
        characters: [
          hero({ name: 'Gerd', armies: garrison(4), skills: { tactical: 3 } }),
          hero({ id: 2, name: 'Mira', skills: { white: 2 } }),
          hero({ id: 3, name: 'Aldric', isKing: true }),
          hero({ id: 4, name: 'Tamsin' }),
        ],
        world: { cols: 8, provinces: aRow([{}, { owner: null }, { owner: 2 }, { owner: 2 }]) },
      });
      fn('runBotMovement')(theInputsOf(G, new Set([0])), {});
      expect(assaults, 'the assaults asked').toHaveBeenCalled();
      const plan = asWords((G['turnOrders'] as Record<number, unknown>)[2]);
      expect(
        plan.filter((o) => o === 'move|dir:E'),
        "the companion's steps",
      ).toHaveLength(1);
    } finally {
      assaults.mockRestore();
    }
  });
  test('the cloak: a hero already casting Invisibility casts no second one', () => {
    const cloak = order(THE_HERO_ORDERS.cast_spell.key, theNameOfTheSpell('invisibility'));
    const cloakPre = (pre: readonly unknown[]) =>
      asWords(
        fn('botCloakPre')(
          theInputOf(aWorld(), 0),
          hero({ skills: { illusory: 1 } }),
          pre,
          aProvince({ id: 1, owner: 1 }),
        ),
      );
    expect(cloakPre([cloak]), 'cloaked').toEqual([`cast_spell|${theNameOfTheSpell('invisibility')}`]);
    expect(cloakPre([null]), 'not yet').toEqual(['-', `cast_spell|${theNameOfTheSpell('invisibility')}`]);
  });

  test("the slayers' school: the king teaches in his host's drill phases, not in his fleet's", () => {
    const king = hero({ isKing: true, skills: { melee: 6, archery: 4 } });
    const slayer = hero({ id: 2, name: 'Oswin', _botRole: 'slayer', skills: { melee: 1 } });
    const school = (desc: string) => {
      const drill = order(THE_HERO_ORDERS.practice.key, 'tactical', desc);
      const recruit = order(THE_HERO_ORDERS.recruit.key, 'Militia,to:9');
      const G = aWorld({
        characters: [king, slayer],
        turnOrders: { 1: [drill, recruit, recruit, recruit, recruit] },
        world: { provinces: aRow([{}, {}]) },
      });
      fn('botRunSlayerSchool')(theInputOf(G, 0), { leaders: [] });
      return asWords((G['turnOrders'] as Record<number, unknown>)[1])[0];
    };
    expect(school('Practice Tactical (drill the host)'), 'a drill').toBe('practice|melee');
    expect(school('Practice Tactical (drill the fleet)'), 'a fleet drill').toBe('practice|tactical');
  });
});

// ── The bots' relations read the content's states ────────────────────────────────────────────────────────────────────
// Each check of how two realms stand in the bots' strategy, war and intel compares the bots' reader's answer with the
// content's state: a case for each the matrix's games decide one way on every turn they reach it.
describe("The bots' relations read the content's states (B-06au, B-06av)", () => {
  const { atWar, allied, neutral } = THE_STATES_TWO_REALMS_STAND_IN;
  /** Each state a pair can stand in, and a pair with no entry. */
  const EACH = [atWar, allied, neutral, null] as const;
  /** Realms 0 and 1 standing as named (no entry for null), and the lists named; its map a row of three. */
  const aWorld = (state: string | null, lists: Record<string, unknown> = {}): Raw => ({
    turn: 3,
    players: [{}, {}, {}],
    characters: [],
    ...lists,
    relations: { ...(state == null ? {} : { '0-1': state }), ...(lists['relations'] ?? {}) },
    world: { cols: 3, rows: 1, ...(lists['world'] ?? {}) },
  });
  const aProvince = (fields: Record<string, unknown> = {}) => ({
    id: 0,
    row: 0,
    col: 0,
    owner: 0,
    terrain: 'plains',
    name: 'Ashford',
    tax: 1,
    ...fields,
  });
  const aRow = (owners: readonly (number | null)[]) =>
    owners.map((owner, i) => aProvince({ id: i, col: i, name: `Hold${String(i)}`, owner }));
  const byState = (f: (state: string | null) => unknown) => EACH.map((s) => `${String(s)}: ${JSON.stringify(f(s))}`);

  test("an ally's ground is passable, and no other realm's", () => {
    // the ground on realm 0's map (its hero stands there): the realm's map is what the routes read (R-043)
    const theirGround = aProvince({ owner: 1 });
    const onItsMap = (s: string | null) =>
      aWorld(s, {
        world: { provinces: [theirGround] },
        characters: [{ id: 1, alive: true, player: 0, location: theirGround.id }],
      });
    expect(byState((s) => fn('botPassable')(theInputOf(onItsMap(s), 0), 0, theirGround))).toEqual([
      'enemy: false',
      'allied: true',
      'neutral: false',
      'null: false',
    ]);
  });
  test("a battle between two other realms out of the realm's sight is not heard, whether an ally fought in it or not (R-043, B-17k3)", () => {
    const news = (a: number, d: number) => ({ a, d, p: null, w: true, t: 3 });
    expect(byState(() => fn('botHeardBattle')(0, news(1, 2)))).toEqual([
      'enemy: false',
      'allied: false',
      'neutral: false',
      'null: false',
    ]);
    expect(
      byState(() => fn('botHeardBattle')(0, news(2, 1))),
      'realm 1 defending',
    ).toEqual(['enemy: false', 'allied: false', 'neutral: false', 'null: false']);
  });
  test('a battle the realm fought, on either side, is heard; one between two other realms is not, even on a field it sees now (B-17cc)', () => {
    const news = (a: number, d: number, p: number | null = null) => ({ a, d, p, w: true, t: 3 });
    const ALL_HEARD = ['enemy: true', 'allied: true', 'neutral: true', 'null: true'];
    expect(
      byState(() => fn('botHeardBattle')(0, news(0, 1))),
      'the realm attacking',
    ).toEqual(ALL_HEARD);
    expect(
      byState(() => fn('botHeardBattle')(0, news(1, 0))),
      'the realm defending',
    ).toEqual(ALL_HEARD);
    // realm 0's hero stands in Hold2, realm 2's ground, where realms 1 and 2 fought: its report told the battle's lines
    // only to the two who fought it, so seeing the field now is no news of the battle
    expect(
      byState(() => fn('botHeardBattle')(0, news(1, 2, 2))),
      'a field in sight now, a battle it did not fight',
    ).toEqual(['enemy: false', 'allied: false', 'neutral: false', 'null: false']);
  });
  test("a province on the edge borders a foe's ground or ground no realm holds, and not an ally's or a Neutral's", () => {
    const G = (s: string | null) => aWorld(s, { world: { provinces: aRow([0, 1, 0]) } });
    expect(
      byState((s) => {
        const W = G(s);
        return fn('botIsEdge')(theInputOf(W, 0), ((W['world'] as Raw)['provinces'] as readonly Raw[])[0]);
      }),
    ).toEqual(['enemy: true', 'allied: false', 'neutral: false', 'null: false']);
    const unheld = aWorld(allied, { world: { provinces: aRow([0, null, 0]) } });
    expect(
      fn('botIsEdge')(theInputOf(unheld, 0), ((unheld['world'] as Raw)['provinces'] as readonly Raw[])[0]),
      'ground no realm holds',
    ).toBe(true);
  });
  test("a host in the realm's land: a foe's attacks, any not allied's threatens, and the biggest in sight is a foe's", () => {
    const theirHost = { id: 2, alive: true, player: 1, location: 0, armies: [{}, {}] };
    const G = (s: string | null) =>
      aWorld(s, { characters: [theirHost], world: { provinces: [aProvince({ characters: [2] })] } });
    expect(
      byState((s) => fn('botUnderAttack')(theInputOf(G(s), 0))),
      'under attack',
    ).toEqual(['enemy: true', 'allied: false', 'neutral: false', 'null: false']);
    const myHero = { id: 1, alive: true, player: 0, location: 0 };
    const beside = (s: string | null) =>
      aWorld(s, {
        characters: [myHero, theirHost],
        world: { provinces: [aProvince({ characters: [1, 2] })] },
      });
    expect(
      byState((s) => fn('botNearbyThreat')(theInputOf(beside(s), 0), myHero)),
      'a threat nearby: any host not allied',
    ).toEqual(['enemy: true', 'allied: false', 'neutral: true', 'null: true']);
    expect(byState((s) => fn('botMaxEnemyStack')(theInputOf(G(s), 0)))).toEqual([
      'enemy: 2',
      'allied: 0',
      'neutral: 0',
      'null: 0',
    ]);
  });
  test('a war of twenty turns, outmatched, is judged for peace; a Neutral pair is not judged at war', () => {
    const G = (s: string | null) => aWorld(s, { turn: 20, players: [{ _botWar: { 1: { since: 0 } } }, {}, {}] });
    expect(byState((s) => (fn('botWarAssess')(theInputOf(G(s), 0), 1, null) as Raw)['decision'])).toEqual([
      'enemy: "peace"',
      'allied: null',
      'neutral: null',
      'null: null',
    ]);
  });
  test('a Neutral pair, the bot the stronger, is judged for war; a pair at war or allied is not', () => {
    const myHost = {
      id: 1,
      alive: true,
      player: 0,
      location: 0,
      armies: [{ type: 'Militia', quality: 'Average', race: 'Human' }],
    };
    // the means of a war: gold for the wages, and the rival's land beside the host
    const G = (s: string | null) =>
      aWorld(s, {
        players: [{ gold: 20 }, {}, {}],
        characters: [myHost],
        world: {
          cols: 2,
          rows: 1,
          provinces: [aProvince({ characters: [1] }), aProvince({ id: 1, col: 1, name: 'Elmford', owner: 1 })],
        },
      });
    expect(byState((s) => (fn('botWarAssess')(theInputOf(G(s), 0), 1, null) as Raw)['decision'])).toEqual([
      'enemy: null',
      'allied: null',
      'neutral: "war"',
      'null: "war"',
    ]);
  });
  test("a third realm's wars burden the bot, and the rival is weighed alone, whatever his relations with others (R-043)", () => {
    const myHost = {
      id: 1,
      alive: true,
      player: 0,
      location: 0,
      armies: [{ type: 'Militia', quality: 'Average', race: 'Human' }],
    };
    const G = (withMe: string | null, withThem: string | null) =>
      aWorld(neutral, {
        characters: [myHost],
        world: { provinces: [aProvince({ characters: [1] })] },
        relations: { ...(withMe == null ? {} : { '0-2': withMe }), ...(withThem == null ? {} : { '1-2': withThem }) },
      });
    const weigh = (withMe: string | null, withThem: string | null) => {
      const r = fn('botWarAssess')(theInputOf(G(withMe, withThem), 0), 1, null) as Raw;
      return `${String(withMe)}/${String(withThem)}: ${String(r['ratio'])} ${JSON.stringify(r['opp'])}`;
    };
    // the bot's own relation with the third realm counts; the rival's alliance or war with it is not on the bot's
    // Diplomacy card (the maintainers' answer of 30 November), so it changes neither the ratio nor the opportunities.
    // (The bot's realm is of none, which reads as Neutral: its Militia fight in Open ranks.)
    const ofItsOwn: Record<string, string> = {
      enemy: '2.25 []',
      allied: '3.1 []',
      neutral: '2.5 []',
      null: '2.5 []',
    };
    expect(EACH.flatMap((a) => EACH.map((b) => weigh(a, b)))).toEqual(
      EACH.flatMap((a) => EACH.map((b) => `${String(a)}/${String(b)}: ${ofItsOwn[String(a)] ?? ''}`)),
    );
  });
  test('a realm has met another crown by a pair of realms not Neutral; a blank entry reads Neutral, as the rule reads it', () => {
    const met = (entry: string | null) => fn('botHasMetPlayers')(theInputOf(aWorld(entry), 0));
    expect([...EACH, ''].map((s) => `${String(s)}: ${String(met(s))}`)).toEqual([
      'enemy: true',
      'allied: true',
      'neutral: false',
      'null: false',
      ': false',
    ]);
  });
  // The missions, the specialists, the spellcraft and the first phase.
  /** A host of realm 1 (`units` companies of Militia) and a hero of realm 0 beside it, in province 0. */
  const aHostSeen = (units: number) => [
    { id: 1, alive: true, player: 0, location: 0 },
    {
      id: 2,
      alive: true,
      player: 1,
      location: 0,
      armies: Array.from({ length: units }, () => ({ type: 'Militia', quality: 'Average', race: 'Human' })),
    },
  ];
  test("an ally's host of three companies is near, and no other realm's", () => {
    const G = (s: string | null) => aWorld(s, { characters: aHostSeen(3), world: { provinces: aRow([0, 1, 0]) } });
    expect(
      byState((s) => {
        const W = G(s);
        return fn('botAllyNear')(theInputOf(W, 0), ((W['world'] as Raw)['provinces'] as readonly Raw[])[0]);
      }),
    ).toEqual(['enemy: false', 'allied: true', 'neutral: false', 'null: false']);
  });
  test("a host by the realm's home threatens it only when the realm is at war with its own", () => {
    const G = (s: string | null) =>
      aWorld(s, {
        characters: aHostSeen(2),
        players: [{ homeProvinceId: 0 }, {}, {}],
        world: { provinces: aRow([0, 1, 0]) },
      });
    expect(byState((s) => (fn('botHomeThreat')(theInputOf(G(s), 0)) as Raw | null)?.['provId'] ?? null)).toEqual([
      'enemy: 0',
      'allied: null',
      'neutral: null',
      'null: null',
    ]);
  });
  test("a step to safety is the realm's own ground or an ally's, and not a Neutral's nor a foe's", () => {
    const G = (s: string | null) => aWorld(s, { world: { provinces: aRow([1, 0, 1]) } });
    expect(
      byState((s) => {
        const W = G(s);
        const P = ((W['world'] as Raw)['provinces'] as readonly Raw[])[1];
        return ((fn('botSafeStep')(theInputOf(W, 0), P, null) as Raw | null)?.['N'] as Raw | undefined)?.['id'] ?? null;
      }),
    ).toEqual(['enemy: null', 'allied: 0', 'neutral: null', 'null: null']);
  });
  test("a raid's target is a foe's ground, and no other realm's", () => {
    const G = (s: string | null) =>
      aWorld(s, { world: { provinces: [aProvince(), aProvince({ id: 1, col: 1, owner: 1, tax: 5 })] } });
    expect(
      byState((s) => {
        const W = G(s);
        const from = ((W['world'] as Raw)['provinces'] as readonly Raw[])[0];
        return (
          ((fn('botRaidTarget')(theInputOf(W, 0), from, 3) as Raw | null)?.['P'] as Raw | undefined)?.['id'] ?? null
        );
      }),
    ).toEqual(['enemy: 1', 'allied: null', 'neutral: null', 'null: null']);
  });
  test("a lair's candidates: on an ally's ground, and not on a foe's nor a Neutral's", () => {
    const hero = { id: 1, player: 0, alive: true, location: 0, skills: { melee: 6 }, items: [] };
    const den = { name: 'Den', monster: { power: 'Weak' }, discovered: true, cleared: false };
    const G = (s: string | null) =>
      aWorld(s, {
        characters: [hero],
        world: { provinces: [aProvince(), aProvince({ id: 1, col: 1, owner: 1, features: [den] })] },
      });
    expect(
      byState((s) => (fn('botLairCandidates')(theInputOf(G(s), 0), hero, 4) as readonly unknown[]).length),
    ).toEqual(['enemy: 0', 'allied: 1', 'neutral: 0', 'null: 0']);
  });
  test("a hero roams to an ally's ground he has not visited, and to no other realm's (he scouts instead)", () => {
    const hero = { id: 1, player: 0, alive: true, location: 0 };
    const G = (s: string | null) => aWorld(s, { characters: [hero], world: { provinces: aRow([0, 1, 1]) } });
    expect(
      byState((s) => {
        const orders = fn('botRoamOrders')(theInputOf(G(s), 0), hero, []) as readonly { desc?: string }[] | null;
        return (orders?.[0]?.desc ?? '').startsWith('Roam to');
      }),
    ).toEqual(['enemy: false', 'allied: true', 'neutral: false', 'null: false']);
  });
  /** Realm 0's memory of a general of realm 1 (id 2, two companies) seen in province 1 this turn. */
  const aGeneralRemembered = [
    { _botIntel: { generals: { 2: { player: 1, provId: 1, turn: 3, units: 2, strength: 8 } }, heroes: {} } },
    {},
    {},
  ];
  test("a spy's target weighs a general remembered there only when his realm is at war with the spy's", () => {
    const spy = { id: 1, player: 0, alive: true, location: 0 };
    const G = (s: string | null) =>
      aWorld(s, {
        characters: [spy],
        players: aGeneralRemembered,
        world: { provinces: [aProvince(), aProvince({ id: 1, col: 1, owner: 2 })] },
      });
    // realm 2, of no home recorded, is given its first province as its home (the save's rule), so the view made on the
    // spot (F-5) shows the crown there, as its report would: a rival's capital, 4 more (R-043)
    expect(byState((s) => (fn('botSpyTarget')(theInputOf(G(s), 0), spy, 3) as Raw | null)?.['sc'] ?? null)).toEqual([
      'enemy: 16',
      'allied: 11',
      'neutral: 11',
      'null: 11',
    ]);
  });
  test("a mage closes on a general remembered within reach only when his realm is at war with the mage's", () => {
    const mage = { id: 1, player: 0, alive: true, location: 0, skills: { necromancy: 2 } };
    const general = { id: 2, player: 1, alive: true, location: 1 };
    const G = (s: string | null) =>
      aWorld(s, {
        characters: [mage, general],
        players: aGeneralRemembered,
        world: { provinces: [aProvince(), aProvince({ id: 1, col: 1, owner: 2 })] },
      });
    const casts = vi.spyOn(theBotsSpellcraft, 'botCastPlan').mockReturnValue([]);
    try {
      expect(
        byState((s) => {
          casts.mockClear();
          fn('botMageOrders')(theInputOf(G(s), 0), mage, []);
          return casts.mock.calls.filter((c) => (c[2] as Raw | null)?.['id'] === 1).length;
        }),
        "the casts planned on the general's province (the stand-in asked)",
      ).toEqual(['enemy: 1', 'allied: 0', 'neutral: 0', 'null: 0']);
    } finally {
      casts.mockRestore();
    }
  });
  test("a hunter's quarry in sight is a foe's hero, and no other realm's", () => {
    const hunter = { id: 1, player: 0, alive: true, location: 0, skills: { melee: 9, archery: 9 }, maxHp: 40 };
    const quarry = { id: 2, player: 1, alive: true, location: 0, skills: {} };
    const G = (s: string | null) => aWorld(s, { characters: [hunter, quarry], world: { provinces: aRow([0, 1, 0]) } });
    expect(
      byState(
        (s) =>
          ((fn('botHuntTarget')(theInputOf(G(s), 0), hunter, 3, null) as Raw | null)?.['e'] as Raw | undefined)?.[
            'id'
          ] ?? null,
      ),
    ).toEqual(['enemy: 2', 'allied: null', 'neutral: null', 'null: null']);
  });
  describe("a hunter's numbers, the weights of B-17y, on a foe's hero in the hunter's province", () => {
    const aQuarry = (fields: Record<string, unknown> = {}) => ({
      id: 2,
      player: 1,
      alive: true,
      location: 0,
      maxHp: 20,
      skills: {},
      ...fields,
    });
    const aHunter = (fields: Record<string, unknown> = {}) => ({
      id: 1,
      player: 0,
      alive: true,
      location: 0,
      skills: { melee: 9 },
      maxHp: 40,
      items: [],
      ...fields,
    });
    const G = (hunter: Raw, quarry: Raw) =>
      aWorld('enemy', { characters: [hunter, quarry], world: { provinces: aRow([0, 1, 0]) } });
    const huntWith = (hunter: Raw, quarry: Raw, duelSim: unknown) =>
      fn('botHuntTarget')(theInputOf(G(hunter, quarry), 0), hunter, 3, duelSim) as Raw | null;
    const aForecast = (win: number, felled: number) => () => ({ win, felled });
    test('a hunter forecasts the duel over 24 rounds and bets ten a win and twenty a fall, four more on a king', () => {
      const rounds: unknown[] = [];
      const hunter = aHunter();
      const quarry = aQuarry();
      const best = huntWith(hunter, quarry, (_h: unknown, _q: unknown, n: unknown) => {
        rounds.push(n);
        return { win: 0.5, felled: 0.05 };
      });
      expect(rounds, 'the rounds asked').toEqual([24]);
      expect(best?.['bet'], 'a win of one half and a fall of one twentieth').toBeCloseTo(4, 9);
      const kings = huntWith(aHunter({ isKing: true }), aQuarry({ isKing: true }), aForecast(0.5, 0.05));
      expect(kings?.['bet'], 'the same against a king').toBeCloseTo(8, 9);
    });
    test('a hunter accepts a forecast of at least four wins in ten and at most one fall in ten', () => {
      const hunter = aHunter();
      const quarry = aQuarry();
      expect(huntWith(hunter, quarry, aForecast(0.4, 0.1))?.['e'], 'at both edges').toBeTruthy();
      expect(huntWith(hunter, quarry, aForecast(0.39, 0)), 'too few wins').toBeNull();
      expect(huntWith(hunter, quarry, aForecast(0.9, 0.11)), 'too many falls').toBeNull();
    });
    test('with no forecast a hunter ranks an unspied quarry ten, a king forty, each with the assumed skills (nine), and asks half as much rating again', () => {
      const hunter = aHunter({ isKing: true });
      expect(huntWith(hunter, aQuarry(), null)?.['bet'], 'a hero who is not a king').toBe(19);
      expect(huntWith(hunter, aQuarry({ isKing: true }), null)?.['bet'], 'a king').toBe(49);
      const W = G(hunter, aQuarry());
      const theirs = Number(fn('botDuelRating')(fn('botAssumedChar')(theInputOf(W, 0), aQuarry())));
      const aHunterRatedAt = (share: number) =>
        aHunter({ skills: { melee: 3 }, maxHp: Math.round(share * theirs) - 18 });
      const between = aHunterRatedAt(1.35);
      const ratio = Number(fn('botDuelRating')(between)) / theirs;
      expect(ratio > 1.2 && ratio < 1.5, `a rating of ${String(ratio)} times the quarry's`).toBe(true);
      expect(huntWith(between, aQuarry(), aForecast(0.5, 0)), 'asked with a forecast').not.toBeNull();
      expect(huntWith(between, aQuarry(), null), 'asked with none').toBeNull();
      expect(huntWith(aHunterRatedAt(1.1), aQuarry(), aForecast(0.5, 0)), 'below the first margin').toBeNull();
    });
    test('a hunter needs Melee or Archery at three', () => {
      const quarry = aQuarry();
      expect(
        huntWith(aHunter({ skills: { melee: 2, archery: 2 }, maxHp: 99 }), quarry, aForecast(0.5, 0)),
        'two and two',
      ).toBeNull();
      expect(
        huntWith(aHunter({ skills: { archery: 3 }, maxHp: 99 }), quarry, aForecast(0.5, 0)),
        'Archery three',
      ).not.toBeNull();
      expect(
        huntWith(aHunter({ skills: { melee: 3 }, maxHp: 99 }), quarry, aForecast(0.5, 0)),
        'Melee three',
      ).not.toBeNull();
    });
  });
});

describe("A rival realm's gold and discoveries, as the bot's realm knows them (B-17i1, R-043)", () => {
  /** A world of three realms, the bot's realm 0 at war with both others, and the lists named; its map a row. */
  const aWorld = (lists: Record<string, unknown> = {}): Raw => ({
    turn: 6,
    relations: { '0-1': 'enemy', '0-2': 'enemy' },
    players: [{ gold: 40, alignment: 'Good' }, {}, {}],
    turnOrders: {},
    ...lists,
    world: { cols: 3, rows: 1, ...(lists['world'] ?? {}) },
  });
  const aRow = (fields: readonly Record<string, unknown>[]) =>
    fields.map((f, i) => ({
      id: i,
      row: 0,
      col: i,
      owner: 0,
      terrain: 'plains',
      name: `Hold${String(i)}`,
      tax: 1,
      ...f,
    }));
  const hero = (fields: Record<string, unknown> = {}) => ({
    id: 1,
    name: 'Wren',
    player: 0,
    alive: true,
    location: 1,
    maxHp: 20,
    hp: 20,
    skills: {},
    ...fields,
  });
  /** The Grand Heist's target of a Thief at 7 of realm 0 in the middle of three provinces, between the capitals of
   *  realms 1 (west) and 2 (east), each a step away, the two treasuries as given; realm 0's own as given. */
  const theHeistsTarget = (
    gold: readonly [number, number, number],
    encountered: readonly number[] = [1, 2],
    turn = 6,
  ) => {
    const G = aWorld({
      turn,
      players: [
        { gold: gold[0], alignment: 'Good', _encountered: [...encountered] },
        { gold: gold[1], homeProvinceId: 0 },
        { gold: gold[2], homeProvinceId: 2 },
      ],
      characters: [
        hero({ skills: { thief: 7 } }),
        hero({ id: 2, name: 'Corwin', player: 1, isKing: true, location: 0 }),
        hero({ id: 3, name: 'Edda', player: 2, isKing: true, location: 2 }),
      ],
      world: { provinces: aRow([{ owner: 1 }, {}, { owner: 2 }]) },
    });
    const plan = fn('botThiefOrders')(theInputOf(G, 0), hero({ skills: { thief: 7 } }), []) as readonly (Raw | null)[];
    return plan.find((o) => o?.['action'] === 'grand_heist')?.['desc'];
  };
  test("a Thief's Grand Heist at turn 6 goes to the same capital whichever rival holds the gold, when his realm does not hold the Vaultkeeper", () => {
    expect(theHeistsTarget([40, 900, 100]), 'the western rival the richer').toBe('Grand Heist — Hold0');
    expect(theHeistsTarget([40, 100, 900]), 'the eastern rival the richer').toBe('Grand Heist — Hold0');
  });
  test("a Thief's realm that holds the Vaultkeeper is told each met rival's treasury: his Grand Heist goes to the richer", () => {
    expect(theHeistsTarget([5000, 100, 900]), 'the eastern rival the richer').toBe('Grand Heist — Hold2');
    expect(theHeistsTarget([5000, 100, 900], [1]), 'the eastern rival not met').toBe('Grand Heist — Hold0');
    expect(theHeistsTarget([5000, 100, 900], [1, 2], 4), 'at turn 4, before the titles are public').toBe(
      'Grand Heist — Hold0',
    );
  });

  const aCommander = (player: number) => ({ id: 5, player, race: 'Human', skills: {}, armies: [], items: [] });
  const aHost = [
    { type: 'Elder Dragons', race: 'Primal', quality: 'Average' },
    ...Array.from({ length: 12 }, () => ({ type: 'Militia', quality: 'Average', race: 'Human' })),
  ];
  /** A world in which realm 1 holds Dragon Taming and Flanking Tactics, or nothing. */
  const realmsHolding = (discoveries: readonly string[]) => ({
    turn: 6,
    players: [
      { alignment: 'Good', race: 'Human', discoveries: [] },
      { alignment: 'Good', race: 'Human', discoveries: discoveries.map((id) => ({ id })) },
    ],
    characters: [],
  });
  test("a rival commander's host weighs the same whatever his realm's discoveries; one of the bot's own realm weighs his", () => {
    const withThem = realmsHolding(['sd40', 'sd09']);
    const without = realmsHolding([]);
    // each weighed by the viewer's own input: a computer realm weighs as itself (R-043)
    const both = (G: unknown, c: unknown, viewer: number) => [
      fn('botEffForce')(theInputOf(G, viewer), c, aHost, viewer),
      fn('botBattleForce')(theInputOf(G, viewer), c, aHost, 'plains', { viewerPi: viewer }),
    ];
    expect(both(withThem, aCommander(1), 0), "a rival's, seen by realm 0").toEqual(both(without, aCommander(1), 0));
    expect(both(withThem, aCommander(1), 1), "realm 1's own").not.toEqual(both(without, aCommander(1), 1));
  });

  test('a spy at war goes for the enemy capital in reach whatever its discoveries', () => {
    const theSpysPlan = (discoveries: readonly string[]) => {
      const G = aWorld({
        players: [
          { gold: 40, alignment: 'Good', discoveries: [] },
          { homeProvinceId: 2, name: 'Hollin', discoveries: discoveries.map((id) => ({ id })) },
          {},
        ],
        relations: { '0-1': 'enemy' },
        characters: [
          hero({ id: 1, location: 0, isKing: true }),
          hero({ id: 2, name: 'Ash', skills: { spy: 3 } }),
          hero({ id: 3, name: 'Corwin', player: 1, isKing: true, location: 2 }),
          hero({ id: 4, name: 'Bram', location: 0, skills: { tactical: 4, melee: 4 } }),
          hero({ id: 5, name: 'Cara', location: 0, skills: { tactical: 4, melee: 4 } }),
        ],
        world: { provinces: aRow([{}, {}, { owner: 1 }]) },
      });
      fn('runBotMovement')(theInputsOf(G, new Set([0])), {});
      return ((G['turnOrders'] as Record<number, readonly (Raw | null)[]>)[2] ?? []).map((o) => o?.['desc']);
    };
    expect(theSpysPlan([]), 'a capital holding nothing').toContain('Spy on Hollin');
    expect(theSpysPlan(['sd09']), 'a capital holding a discovery').toContain('Spy on Hollin');
  });
});

describe("A rival realm's discoveries, as the Loremaster's board tells its holder's realm (B-17av, R-043)", () => {
  /** Dragon Taming (a flying beast at full strength without a Druid) and Flanking Tactics (the rear lines stronger). */
  const dragonTaming = { id: 'sd40', name: 'Dragon Taming', category: 'Military', desc: '', turnDiscovered: 3 };
  const theTwo = [
    dragonTaming,
    { id: 'sd09', name: 'Flanking Tactics', category: 'Military', desc: '', turnDiscovered: 3 },
  ];
  const aSage = (id: number, player: number, sage: number) => ({
    id,
    name: `Sage${String(id)}`,
    player,
    alive: true,
    location: player === 0 ? 0 : 2,
    maxHp: 20,
    hp: 20,
    skills: { sage },
  });
  /** Realms 0 and 1 at war, realm 1 holding the discoveries given; the Loremaster realm 0's (its Sage at 5 against
   *  realm 1's at 1) or realm 1's (the other way); realm 0's crown met realm 1 or not; at the turn given. */
  const aWorld = (o: {
    readonly discoveries: readonly Raw[];
    readonly theLoremasters: 0 | 1;
    readonly met?: boolean;
    readonly turn?: number;
  }): Raw => ({
    turn: o.turn ?? 6,
    relations: { '0-1': 'enemy' },
    players: [
      { gold: 40, alignment: 'Good', race: 'Human', discoveries: [], _encountered: o.met === false ? [] : [1] },
      { alignment: 'Good', race: 'Human', homeProvinceId: 2, name: 'Hollin', discoveries: [...o.discoveries] },
    ],
    characters: [aSage(11, 0, o.theLoremasters === 0 ? 5 : 1), aSage(12, 1, o.theLoremasters === 1 ? 5 : 1)],
    turnOrders: {},
    world: {
      cols: 3,
      rows: 1,
      provinces: [0, 1, 2].map((i) => ({
        id: i,
        row: 0,
        col: i,
        owner: i === 2 ? 1 : 0,
        terrain: 'plains',
        name: `Hold${String(i)}`,
        tax: 1,
      })),
    },
  });
  /** The bots' plan keeps what the board listed as the last turn ended, with the turn's lines so far. */
  const keep = (G: Raw, turnLog: readonly Raw[] = []) =>
    (theBotsPlan.theBotsKeepWhatTheLoremastersBoardListedAtTheTurnsEnd as unknown as Fn)({ G, turnLog });
  const aCommander = { id: 5, player: 1, race: 'Human', skills: {}, armies: [], items: [] };
  const aHost = [
    { type: 'Elder Dragons', race: 'Primal', quality: 'Average' },
    ...Array.from({ length: 12 }, () => ({ type: 'Militia', quality: 'Average', race: 'Human' })),
  ];
  /** Realm 1's host as realm 0 weighs it: its strength and its battle strength. */
  const asRealm0WeighsIt = (G: Raw, turnLog: readonly Raw[] = []) => {
    keep(G, turnLog);
    return [
      fn('botEffForce')(theInputTheEnginesModulesMake(G, 0), aCommander, aHost, 0),
      fn('botBattleForce')(theInputTheEnginesModulesMake(G, 0), aCommander, aHost, 'plains', { viewerPi: 0 }),
    ];
  };
  const withNone = () => asRealm0WeighsIt(aWorld({ discoveries: [], theLoremasters: 0 }));
  test("a realm that holds the Loremaster weighs a met rival's host with the discoveries its board lists", () => {
    const withThem = asRealm0WeighsIt(aWorld({ discoveries: theTwo, theLoremasters: 0 }));
    expect(withThem, 'Dragon Taming and Flanking Tactics counted').not.toEqual(withNone());
  });
  test('a realm that does not hold it, a rival its crown has not met, and the turns before the titles are public: none counted', () => {
    expect(asRealm0WeighsIt(aWorld({ discoveries: theTwo, theLoremasters: 1 })), 'realm 1 holds it').toEqual(
      withNone(),
    );
    // (against an unmet rival of none: a crown that hasn't met him doesn't know his creed, so Good's Tactical isn't
    // counted either)
    expect(asRealm0WeighsIt(aWorld({ discoveries: theTwo, theLoremasters: 0, met: false })), 'not met').toEqual(
      asRealm0WeighsIt(aWorld({ discoveries: [], theLoremasters: 0, met: false })),
    );
    expect(asRealm0WeighsIt(aWorld({ discoveries: theTwo, theLoremasters: 0, turn: 4 })), 'at turn 4').toEqual(
      withNone(),
    );
  });
  test('a lead a rival pursued as this turn began came after the board: it is not counted', () => {
    const theLead = {
      actor: 1,
      fact: {
        kind: 'a realm pursues one of the leads its scholars found last turn',
        discoveryName: 'Flanking Tactics',
      },
    };
    const both = asRealm0WeighsIt(aWorld({ discoveries: theTwo, theLoremasters: 0 }));
    const theFirstOnly = asRealm0WeighsIt(aWorld({ discoveries: [dragonTaming], theLoremasters: 0 }));
    expect(theFirstOnly, 'Flanking Tactics weighs').not.toEqual(both);
    expect(
      asRealm0WeighsIt(aWorld({ discoveries: theTwo, theLoremasters: 0 }), [theLead]),
      'the lead left out',
    ).toEqual(theFirstOnly);
  });
  test("a third realm holds the board and has met both: realm 0 counts none of realm 1's discoveries", () => {
    const G = aWorld({ discoveries: theTwo, theLoremasters: 1 });
    const theRealms = G['players'] as Raw[];
    G['players'] = [...theRealms, { alignment: 'Good', race: 'Human', discoveries: [], _encountered: [0, 1] }];
    G['characters'] = [
      ...(G['characters'] as Raw[]).map((c) => ({ ...c, skills: { sage: 1 } })),
      { ...aSage(13, 2, 5), location: 1 },
    ];
    const N = aWorld({ discoveries: [], theLoremasters: 1 });
    N['players'] = [
      ...(N['players'] as Raw[]),
      { alignment: 'Good', race: 'Human', discoveries: [], _encountered: [0, 1] },
    ];
    N['characters'] = [
      ...(N['characters'] as Raw[]).map((c) => ({ ...c, skills: { sage: 1 } })),
      { ...aSage(13, 2, 5), location: 1 },
    ];
    expect(asRealm0WeighsIt(G), 'realm 2 holds it').toEqual(asRealm0WeighsIt(N));
  });
  test("the bots' diplomacy keeps the board before it sizes up a rival: a holder's war judgement counts a met rival's discoveries", () => {
    const theRivalsPower = (discoveries: readonly Raw[]) => {
      const G = aWorld({ discoveries, theLoremasters: 0 });
      // realm 1's host stands in realm 0's middle province, in sight
      G['characters'] = [...(G['characters'] as Raw[]), { ...aCommander, alive: true, location: 1, armies: aHost }];
      fn('botDiplomacyTreatsAndWarsByAlignmentTheGrudgeAndAReckoningClaim')({
        G,
        diploDeclarations: {},
        _botPlayerIdx: new Set([0]),
        _botEncounteredAtStart: {},
        turnLog: [],
      });
      return fn('botRivalPower')(theInputTheEnginesModulesMake(G, 0), 1);
    };
    expect(theRivalsPower(theTwo), 'Dragon Taming and Flanking Tactics counted').not.toEqual(theRivalsPower([]));
  });
  test("the Loremaster's realm's spy passes over an enemy capital whose board lists nothing his realm lacks", () => {
    const theSpysPlan = (o: Parameters<typeof aWorld>[0]) => {
      const G = aWorld(o);
      const theRealms = G['players'] as Raw[];
      must(theRealms[0], 'realm 0')['discoveries'] = [dragonTaming];
      G['characters'] = [
        ...(G['characters'] as Raw[]),
        { id: 1, name: 'Wren', player: 0, alive: true, location: 0, maxHp: 20, hp: 20, skills: {}, isKing: true },
        { id: 2, name: 'Ash', player: 0, alive: true, location: 1, maxHp: 20, hp: 20, skills: { spy: 3 } },
        { id: 3, name: 'Corwin', player: 1, alive: true, location: 2, maxHp: 20, hp: 20, skills: {}, isKing: true },
        ...[4, 5].map((id) => ({
          id,
          name: `Guard${String(id)}`,
          player: 0,
          alive: true,
          location: 0,
          maxHp: 20,
          hp: 20,
          skills: { tactical: 4, melee: 4 },
        })),
      ];
      keep(G);
      fn('runBotMovement')(theInputsTheEnginesModulesMake(G, new Set([0])), {});
      return ((G['turnOrders'] as Record<number, readonly (Raw | null)[]>)[2] ?? []).map((o) => o?.['desc']);
    };
    expect(theSpysPlan({ discoveries: [dragonTaming], theLoremasters: 0 }), 'only what realm 0 holds').not.toContain(
      'Spy on Hollin',
    );
    expect(theSpysPlan({ discoveries: theTwo, theLoremasters: 0 }), 'one realm 0 lacks').toContain('Spy on Hollin');
    expect(theSpysPlan({ discoveries: [dragonTaming], theLoremasters: 1 }), 'realm 1 holds the board').toContain(
      'Spy on Hollin',
    );
    // a realm it never met: no Diplomacy card, so the pair reads neutral and its capital is no war's target,
    // in the view its input makes on the spot as in a kept one (F-5)
    expect(theSpysPlan({ discoveries: [dragonTaming], theLoremasters: 0, met: false }), 'not met').not.toContain(
      'Spy on Hollin',
    );
  });
});

describe("A rival's heroes, as the bot's realm knows them (B-17i2, R-043)", () => {
  /** A world of two realms at war, the bot's realm 0 and realm 1, and the lists named; its map a row of three. */
  const aWorld = (lists: Record<string, unknown> = {}): Raw => ({
    turn: 6,
    relations: { '0-1': 'enemy' },
    players: [{ gold: 40, alignment: 'Good' }, {}],
    turnOrders: {},
    world: {
      cols: 3,
      rows: 1,
      provinces: [0, 1, 2].map((i) => ({
        id: i,
        row: 0,
        col: i,
        owner: i === 2 ? 1 : 0,
        terrain: 'plains',
        name: `Hold${String(i)}`,
        tax: 1,
      })),
    },
    ...lists,
  });
  const hero = (fields: Record<string, unknown> = {}) => ({
    id: 1,
    name: 'Wren',
    player: 0,
    alive: true,
    location: 0,
    maxHp: 20,
    hp: 20,
    skills: {},
    ...fields,
  });

  test("a mage's Curse goes to the same one of two unspied rival heroes beside him whichever holds the skills", () => {
    const theCursed = (ashs: Record<string, number>, brams: Record<string, number>) => {
      const G = aWorld({
        characters: [
          hero({ id: 1, skills: { necromancy: 1 } }),
          hero({ id: 2, name: 'Ash', player: 1, skills: ashs }),
          hero({ id: 3, name: 'Bram', player: 1, skills: brams }),
        ],
      });
      const theProvince = (G['world'] as { provinces: readonly Raw[] }).provinces[0];
      const plan = fn('botCastPlan')(
        theInputOf(G, 0),
        (G['characters'] as readonly Raw[])[0],
        theProvince,
        null,
      ) as readonly Raw[];
      return plan.map((o) => o['desc']).find((d) => String(d).startsWith('Cast Curse'));
    };
    expect(theCursed({ melee: 9 }, { melee: 1 }), 'Ash the stronger').toBe(theCursed({ melee: 1 }, { melee: 9 }));
  });

  test("a hunter ranks an unspied quarry by the assumed skills, not his own: a hero's worth and nine", () => {
    const hunter = hero({ id: 1, skills: { melee: 9 }, maxHp: 40, hp: 40, items: [] });
    const quarry = hero({ id: 2, name: 'Ash', player: 1, skills: { melee: 5, archery: 5 } });
    const G = aWorld({ characters: [hunter, quarry] });
    const best = fn('botHuntTarget')(theInputOf(G, 0), hunter, 3, null) as Raw | null;
    expect(best?.['sc'], 'ten for a hero who is not a king, and the assumed 3 + 2 + 2 + 2').toBe(19);
  });

  test("the assumed copy of an unspied rival is at full health, the bots' twenty, with no fight plan and no temper", () => {
    const rival = hero({
      id: 2,
      name: 'Ash',
      player: 1,
      hp: 3,
      maxHp: 40,
      temper: 'Cautious',
      encounterPlan: { tactics: ['ME', 'FL'], notes: '' },
    });
    const copy = fn('botAssumedChar')(theInputOf(aWorld({ characters: [rival] }), 0), rival) as Raw;
    expect(
      [copy['hp'], copy['maxHp'], copy['encounterPlan'], copy['temper']],
      'his hit points, his most, his plan, his temper',
    ).toEqual([20, 20, undefined, '']);
    expect(rival.hp, 'the hero himself is left as he is').toBe(3);
  });

  test("an unspied rival commander's host weighs the same whatever his Druid; one of the bot's own realm weighs his", () => {
    const aHost = [{ type: 'Elder Dragons', race: 'Primal', quality: 'Average' }];
    const aCommander = (player: number, druid: number) => ({
      id: 5,
      player,
      race: 'Human',
      skills: { druid },
      armies: [],
      items: [],
    });
    const G = { turn: 6, players: [{ alignment: 'Good' }, { alignment: 'Good' }], characters: [] };
    const both = (c: unknown, viewer: number) => [
      fn('botEffForce')(theInputOf(G, 0), c, aHost, viewer),
      fn('botBattleForce')(theInputOf(G, 0), c, aHost, 'plains', { viewerPi: viewer }),
    ];
    expect(both(aCommander(1, 5), 0), "a rival's, seen by realm 0").toEqual(both(aCommander(1, 0), 0));
    expect(both(aCommander(0, 5), 0), "realm 0's own").not.toEqual(both(aCommander(0, 0), 0));
  });

  test("before the standings are public (turn 3), a bot's titles to train for stay the same whatever a rival's merit", () => {
    const thePicks = (rivalsNaval: number) =>
      fn('botTargetTitles')(
        theInputOf(
          aWorld({
            turn: 3,
            players: [{}, {}],
            characters: [
              null,
              hero({ id: 1, skills: { naval: 3 } }),
              hero({ id: 2, name: 'Ash', player: 1, skills: { naval: rivalsNaval } }),
            ],
          }),
          0,
        ),
      );
    expect(thePicks(4), "a rival's Naval of 4").toEqual(thePicks(9));
  });
});

// ── A bot caster's casts in a school, as the Cast Spell order counts them (R-123) ─────────────────────────────
describe("A bot caster plans the casts the Cast Spell order allows him (R-123): his items' levels, the Warlock's cast", () => {
  /** One province of the bot's realm 0, its caster (Psychic 1) about to fight there, and a wandering hero beside him to
   *  Charm: his two Psychic spells this turn are Charm and Oratory, the order of his plan. */
  const thePsychicCasts = (fields: Record<string, unknown>, lists: Record<string, unknown> = {}) => {
    const theCaster: Raw = {
      id: 1,
      name: 'Wren',
      player: 0,
      alive: true,
      location: 0,
      maxHp: 20,
      hp: 20,
      skills: { psychic: 1 },
      ...fields,
    };
    const theWanderer: Raw = {
      id: 2,
      name: 'Ash',
      player: null,
      alive: true,
      location: 0,
      maxHp: 20,
      hp: 20,
      skills: {},
    };
    const theProvince: Raw = { id: 0, row: 0, col: 0, owner: 0, terrain: 'plains', name: 'Hollin', tax: 1 };
    const G: Raw = {
      turn: 6,
      relations: {},
      players: [{ gold: 40, alignment: 'Good' }],
      turnOrders: {},
      world: { cols: 1, rows: 1, provinces: [theProvince] },
      // the titles are public (turn 6) and read from the Titles card: where he isn't named the Warlock, a hero
      // of another realm, out of every sight, holds the highest school
      characters: lists['_minorHolders']
        ? [theCaster, theWanderer]
        : [theCaster, theWanderer, { id: 9, player: 1, alive: true, location: 99, skills: { white: 9 } }],
      ...lists,
    };
    const plan = fn('botCastPlan')(theInputOf(G, 0), theCaster, theProvince, { fighting: theCaster }) as readonly Raw[];
    return plan.filter((o) => ['Charm Ash', 'Oratory for Wren'].includes(String(o['desc']))).map((o) => o['desc']);
  };

  test('Psychic 1, no title and no item: one Psychic spell, Charm', () => {
    expect(thePsychicCasts({})).toEqual(['Charm Ash']);
  });

  test("the Warlock, Psychic 1: his best school's extra cast, so Charm and Oratory", () => {
    expect(thePsychicCasts({}, { _minorHolders: { warlock: { charId: 1 } } })).toEqual([
      'Charm Ash',
      'Oratory for Wren',
    ]);
  });

  test("Psychic 1 and a Mind's Eye Amulet (+2): Psychic 3 as the order counts it, so Charm and Oratory", () => {
    const theAmulet = { name: "Mind's Eye Amulet", effect: { stat: 'psychic', bonus: 2 }, tier: 2, equipped: true };
    expect(thePsychicCasts({ items: [theAmulet] })).toEqual(['Charm Ash', 'Oratory for Wren']);
  });

  /** A row of provinces of the bot's realm 0, its one mage (id 1) at the first with the skills named, and the lists
   *  named; the Warlock his when `warlock`. */
  const aRealmWithAMage = (skills: Record<string, number>, warlock: boolean, lists: Record<string, unknown> = {}) => {
    const theMage: Raw = { id: 1, name: 'Wren', player: 0, alive: true, location: 0, maxHp: 20, hp: 20, skills };
    const G: Raw = {
      turn: 6,
      relations: {},
      players: [{ gold: 40, alignment: 'Good' }],
      turnOrders: {},
      world: {
        cols: 2,
        rows: 1,
        provinces: [0, 1].map((i) => ({
          id: i,
          row: 0,
          col: i,
          owner: 0,
          terrain: 'plains',
          name: `Hold${String(i)}`,
        })),
      },
      // the titles are public (turn 6) and read from the Titles card: for no Warlock, a hero of another realm,
      // out of every sight, holds the highest school
      characters: warlock
        ? [theMage]
        : [theMage, { id: 9, player: 1, alive: true, location: 99, skills: { white: 9 } }],
      ...(warlock ? { _minorHolders: { warlock: { charId: 1 } } } : {}),
      ...lists,
    };
    return { G, theMage };
  };
  const theCastsIn = (orders: unknown, desc: string) =>
    ((orders ?? []) as readonly (Raw | null)[]).filter((o) => o?.['desc'] === desc).length;

  test('the march to raise the fallen: a White 1 mage casts Resurrect once on the body beside him, the Warlock twice', () => {
    const theResurrects = (warlock: boolean) => {
      const { G, theMage } = aRealmWithAMage({ white: 1 }, warlock, {
        heroGraveyard: [{ id: 7, name: 'Bram', player: 0, location: 0, skills: { melee: 2 } }],
        players: [{ gold: 40, alignment: 'Good', knownDeadHeroIds: [7] }],
      });
      fn('botResurrectErrands')(theInputOf(G, 0), [theMage], { leaders: [], defenders: [] }, new Set());
      return theCastsIn((G['turnOrders'] as Record<number, unknown>)[1], 'Resurrect Bram');
    };
    expect([theResurrects(false), theResurrects(true)]).toEqual([1, 2]);
  });

  test("the necromancer's march to the battlefield dead: a Necromancy 1 mage casts Skeletal Armies once, the Warlock twice", () => {
    const theRaisings = (warlock: boolean) => {
      const { G, theMage } = aRealmWithAMage({ necromancy: 1 }, warlock, {
        players: [{ gold: 40, alignment: 'Good', _graveIntel: { 1: { turn: 5 } } }],
      });
      // no spell to cast where he stands, so he goes to the dead
      const casts = vi.spyOn(theBotsSpellcraft, 'botCastPlan').mockReturnValue([]);
      try {
        return theCastsIn(fn('botMageOrders')(theInputOf(G, 0), theMage, []), 'Cast Skeletal Armies');
      } finally {
        casts.mockRestore();
      }
    };
    expect([theRaisings(false), theRaisings(true)]).toEqual([1, 2]);
  });
});

// ── A rival hero as the bot's realm last saw him (R-043) ─────────────────────────────────────────────────────────────
// A hero out of the realm's sight is planned against from its note on him (where he was last placed, the host he led
// then), and counted fallen only once the realm has word of his death; a rival realm is beaten by its mark alone.
describe("A rival hero as the bot's realm last saw him (B-17k1, R-043)", () => {
  /** Realm 0 (the bot, its land the west end) at war with realm 1 (the east end), on a row of eight provinces; 1 and 2
   *  are ground realm 0 has walked but holds no eyes on. The map wraps east to west, so 7 lies next to 0: the row is
   *  eight wide so that realm 1's hero in 5 stands two provinces off realm 0's land, out of its sight (one
   *  leading armies next to it is seen). */
  const aWorld = (lists: Record<string, unknown> = {}): Raw => ({
    turn: 6,
    relations: { '0-1': 'enemy' },
    players: [{ gold: 40, alignment: 'Good' }, { alignment: 'Evil' }],
    turnOrders: {},
    world: {
      cols: 8,
      rows: 1,
      provinces: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({
        id: i,
        row: 0,
        col: i,
        owner: i === 0 ? 0 : i >= 4 ? 1 : null,
        terrain: 'plains',
        name: `Hold${String(i)}`,
        tax: 1,
        ...(i === 1 || i === 2 ? { visitedBy: [0] } : {}),
      })),
    },
    ...lists,
  });
  const hero = (fields: Record<string, unknown> = {}) => ({
    id: 1,
    name: 'Wren',
    player: 0,
    alive: true,
    location: 0,
    maxHp: 20,
    hp: 20,
    skills: {},
    ...fields,
  });
  /** Realm 0's note on realm 1's hero 2: placed in province `provId` last turn, leading `units` companies. */
  const aNote = (provId: number, units: number) => ({
    turn: 5,
    provId,
    units,
    strength: units * 4,
    name: 'Ash',
    player: 1,
    isKing: false,
    skillsKnown: false,
  });
  const theRealmsNoting = (note: Raw, knownDeadHeroIds: number[] = []) => [
    {
      gold: 40,
      alignment: 'Good',
      knownDeadHeroIds,
      _botIntel:
        Number(note['units']) > 0 ? { generals: { 2: note }, heroes: {} } : { generals: {}, heroes: { 2: note } },
    },
    { alignment: 'Evil' },
  ];
  const units = (n: number) =>
    Array.from({ length: n }, () => ({ type: 'Militia', quality: 'Average', race: 'Human' }));
  /** The graves of the heroes named, in the graveyard (realm 1's, where hero 2 was killed). */
  const theGravesOf = (ids: readonly number[]) => ids.map((id) => ({ id, player: 1, location: 5, name: 'Ash' }));

  test('a note on a general killed out of the realm sight stands until the realm has word of his death', () => {
    const theNotesAfter = (knownDeadHeroIds: number[]) => {
      const G = aWorld({
        players: theRealmsNoting(aNote(5, 3), knownDeadHeroIds),
        heroGraveyard: theGravesOf(knownDeadHeroIds),
        characters: [hero(), hero({ id: 2, name: 'Ash', player: 1, alive: false, location: 5, armies: [] })],
      });
      fn('botUpdateIntel')(theInputOf(G, 0));
      return Object.keys(((G['players'] as Raw[])[0]?.['_botIntel'] as Raw)['generals'] as Raw);
    };
    expect(theNotesAfter([]), 'no word of his death').toEqual(['2']);
    expect(theNotesAfter([2]), 'word of it').toEqual([]);
  });

  test("an allied realm's note on a common foe is not copied into the bot's own notes (R-043, B-17k3)", () => {
    // realm 2, allied to the bot and at war with realm 1 too, placed realm 1's general in Hold5, out of the bot's sight
    const theBotsNotesAfter = (theAllysNotes: Raw) => {
      const G = aWorld({
        relations: { '0-1': 'enemy', '0-2': 'allied', '1-2': 'enemy' },
        players: [
          { gold: 40, alignment: 'Good' },
          { alignment: 'Evil' },
          { alignment: 'Good', _botIntel: theAllysNotes },
        ],
        characters: [hero(), hero({ id: 2, name: 'Ash', player: 1, location: 5, armies: units(3) })],
      });
      fn('botUpdateIntel')(theInputOf(G, 0));
      const theBots = (G['players'] as Raw[])[0]?.['_botIntel'] as Raw;
      return [theBots['generals'], theBots['heroes']];
    };
    const noNotes = [{}, {}];
    expect(theBotsNotesAfter({ generals: {}, heroes: {} }), 'the ally has no note').toEqual(noNotes);
    expect(theBotsNotesAfter({ generals: { 2: aNote(5, 3) }, heroes: {} }), "the ally's note on him").toEqual(noNotes);
    expect(theBotsNotesAfter({ generals: {}, heroes: { 2: aNote(5, 0) } }), "the ally's note on him unarmed").toEqual(
      noNotes,
    );
  });

  test('a mage goes to hex a general where the note placed him, though he has moved on out of sight', () => {
    const mage = hero({ skills: { necromancy: 2 } });
    const theCastsAt = (whereHeIs: number) => {
      const G = aWorld({
        players: theRealmsNoting(aNote(2, 3)),
        characters: [mage, hero({ id: 2, name: 'Ash', player: 1, location: whereHeIs, armies: units(3) })],
      });
      const casts = vi.spyOn(theBotsSpellcraft, 'botCastPlan').mockReturnValue([]);
      try {
        fn('botMageOrders')(theInputOf(G, 0), mage, []);
        return casts.mock.calls.filter((c) => (c[2] as Raw | null)?.['id'] === 2).length;
      } finally {
        casts.mockRestore();
      }
    };
    expect(theCastsAt(5), 'moved two provinces east, out of sight').toBe(theCastsAt(2));
  });

  test('a spy still shadows a general killed out of the realm sight, and not one it has word fell', () => {
    const spy = hero({ skills: { spy: 3 } });
    const theOrders = (alive: boolean, knownDeadHeroIds: number[] = []) =>
      JSON.stringify(
        fn('botSpyOrders')(
          theInputOf(
            aWorld({
              players: theRealmsNoting(aNote(2, 3), knownDeadHeroIds),
              heroGraveyard: theGravesOf(knownDeadHeroIds),
              characters: [spy, hero({ id: 2, name: 'Ash', player: 1, alive, location: 5, armies: units(3) })],
            }),
            0,
          ),
          spy,
          [],
        ),
      );
    expect(theOrders(false), 'killed unseen').toBe(theOrders(true));
    expect(theOrders(false, [2]), 'killed, and the realm has word').not.toBe(theOrders(true));
  });

  test("a general back from the dead (his id on the realm's known dead, his grave gone) is still hexed and shadowed", () => {
    const aGeneral = hero({ id: 2, name: 'Ash', player: 1, location: 5, armies: units(3) });
    const theWorld = (graves: unknown[]) =>
      aWorld({ players: theRealmsNoting(aNote(2, 3), [2]), characters: [hero(), aGeneral], heroGraveyard: graves });
    const mage = hero({ skills: { necromancy: 2 } });
    const theHexesAt = (graves: unknown[]) => {
      const G = theWorld(graves);
      (G['characters'] as Raw[])[0] = mage;
      const casts = vi.spyOn(theBotsSpellcraft, 'botCastPlan').mockReturnValue([]);
      try {
        fn('botMageOrders')(theInputOf(G, 0), mage, []);
        return casts.mock.calls.filter((c) => (c[2] as Raw | null)?.['id'] === 2).length;
      } finally {
        casts.mockRestore();
      }
    };
    const spy = hero({ skills: { spy: 3 } });
    const theShadow = (graves: unknown[]) => {
      const G = theWorld(graves);
      (G['characters'] as Raw[])[0] = spy;
      return JSON.stringify(fn('botSpyOrders')(theInputOf(G, 0), spy, []));
    };
    const aGrave = theGravesOf([2]);
    expect([theHexesAt([]), theHexesAt(aGrave)], 'back (no grave), and still in his grave').toEqual([1, 0]);
    expect(theShadow([]), 'back: shadowed as a general never fallen').toBe(
      JSON.stringify(
        fn('botSpyOrders')(
          theInputOf(aWorld({ players: theRealmsNoting(aNote(2, 3)), characters: [spy, aGeneral] }), 0),
          spy,
          [],
        ),
      ),
    );
  });

  test('a host noted beside a target, its general killed out of sight, counts against it until the realm has word', () => {
    const theHostAt = (alive: boolean, knownDeadHeroIds: number[], graves: unknown[] = []) =>
      fn('botRememberedHostAt')(
        theInputOf(
          aWorld({
            players: theRealmsNoting(aNote(2, 3), knownDeadHeroIds),
            characters: [hero(), hero({ id: 2, name: 'Ash', player: 1, alive, location: 5, armies: [] })],
            heroGraveyard: graves,
          }),
          0,
        ),
        2,
      );
    const aGrave = theGravesOf([2]);
    expect(theHostAt(false, []), 'killed unseen').toEqual(theHostAt(true, []));
    expect(theHostAt(false, [2], aGrave), 'killed, and the realm has word').toEqual({ units: 0, strength: 0 });
  });

  test("a duel's stance weighs a general beside by the host the note gives him, not the host he leads now", () => {
    const c = hero({ skills: { melee: 6 } });
    const duelSim = () => ({ win: 0.1, felled: 0.9 });
    const theStance = (hisUnitsNow: number) =>
      fn('botDuelStance')(
        theInputOf(
          aWorld({
            players: theRealmsNoting(aNote(1, 3)),
            characters: [c, hero({ id: 2, name: 'Ash', player: 1, location: 5, armies: units(hisUnitsNow) })],
          }),
          0,
        ),
        c,
        duelSim,
      );
    expect(theStance(0), 'his host lost out of sight').toBe(theStance(3));
  });

  test('a hunter stalks an unarmed hero to where the note placed him, whatever host he leads now or whether he lives', () => {
    const hunter = hero({ skills: { melee: 9 }, maxHp: 40, hp: 40, items: [] });
    const theQuarry = (fields: Record<string, unknown>, knownDeadHeroIds: number[] = []) => {
      const best = fn('botHuntTarget')(
        theInputOf(
          aWorld({
            players: theRealmsNoting(aNote(2, 0), knownDeadHeroIds),
            heroGraveyard: theGravesOf(knownDeadHeroIds),
            characters: [hunter, hero({ id: 2, name: 'Ash', player: 1, location: 5, armies: [], ...fields })],
          }),
          0,
        ),
        hunter,
        4,
        null,
      ) as Raw | null;
      return best ? [(best['e'] as Raw)['id'], best['loc']] : null;
    };
    expect(theQuarry({}), 'as noted').toEqual([2, 2]);
    expect(theQuarry({ armies: units(3) }), 'a host raised out of sight').toEqual([2, 2]);
    expect(theQuarry({ alive: false }), 'killed out of sight').toEqual([2, 2]);
    expect(theQuarry({ alive: false }, [2]), 'killed, and the realm has word').toBeNull();
  });

  test('the assumed copy of a rival out of sight stands where the note placed him, alive, leading no companies', () => {
    const rival = hero({ id: 2, name: 'Ash', player: 1, alive: false, location: 5, armies: units(3) });
    const copy = fn('botAssumedChar')(theInputOf(aWorld({ players: theRealmsNoting(aNote(2, 0)) }), 0), rival) as Raw;
    expect([copy['location'], copy['alive'], copy['armies']], 'his place, his life, his host').toEqual([2, true, []]);
    const aGeneralsCopy = fn('botAssumedChar')(
      theInputOf(aWorld({ players: theRealmsNoting(aNote(1, 3)) }), 0),
      rival,
    ) as Raw;
    expect(aGeneralsCopy['armies'], 'noted with a host: its companies are not in the note').toEqual([]);
    expect([rival.location, rival.alive], 'the hero himself is left as he is').toEqual([5, false]);
  });

  test('a bot is at war with a rival whose king has fallen out of its sight, until the realm is beaten', () => {
    const atWar = (kingAlive: boolean, beaten: boolean) =>
      fn('botAtWar')(
        theInputOf(
          aWorld({
            players: [{ alignment: 'Good' }, { alignment: 'Evil', ...(beaten ? { _eliminated: true } : {}) }],
            characters: [
              hero({ isKing: true }),
              hero({ id: 2, player: 1, isKing: true, alive: kingAlive, location: 5 }),
            ],
          }),
          0,
        ),
      );
    expect([atWar(true, false), atWar(false, false), atWar(false, true)], 'king alive, fallen, beaten').toEqual([
      true,
      true,
      false,
    ]);
  });

  test("a rival's king crowned last turn is no opening for a war (only his own realm is told)", () => {
    const theOpenings = (crownedTurn: number | undefined) =>
      (
        fn('botWarAssess')(
          theInputOf(
            aWorld({
              relations: {},
              characters: [
                hero({ isKing: true }),
                hero({ id: 2, player: 1, isKing: true, location: 5, _crownedTurn: crownedTurn }),
              ],
            }),
            0,
          ),
          1,
          null,
        ) as Raw
      )['opp'];
    expect(theOpenings(5), 'crowned last turn').toEqual(theOpenings(undefined));
  });
});

// ── A Divine bot's Consecration and an Undead bot's Harvest, as their orders allow them ─────────────────────────────
describe('A Divine bot consecrates as the Consecrate order allows him, and an Undead bot pays the Harvest price', () => {
  /** One row of eleven provinces, all realm 0's: its capital is 0, and its hero (not the king) stands in 8, with 20g
   *  in the treasury. */
  const aDivineRealm = (theRealm: Record<string, unknown>, theProvinces: (p: Raw) => Raw = (p) => p) => {
    const theProvinces_: Raw[] = Array.from({ length: 11 }, (_, i) =>
      theProvinces({ id: i, row: 0, col: i, owner: 0, terrain: 'plains', name: `Vale ${String(i)}`, tax: 2 }),
    );
    const theKing: Raw = { id: 1, name: 'Aldric', player: 0, alive: true, isKing: false, location: 8, skills: {} };
    const G: Raw = {
      turn: 6,
      relations: {},
      players: [{ gold: 20, alignment: 'Divine', homeProvinceId: 0, consecratedProvIds: [], ...theRealm }],
      turnOrders: {},
      world: { cols: 11, rows: 1, provinces: theProvinces_ },
      characters: [theKing],
    };
    return { G, theKing, theProvince: theProvinces_[8] };
  };
  const mayHeConsecrate = (theWorld: ReturnType<typeof aDivineRealm>, white: number) =>
    fn('botConsecrateOK')(theInputOf(theWorld.G, 0), { ...theWorld.theKing, skills: { white } }, theWorld.theProvince);
  const at = (theWorld: ReturnType<typeof aDivineRealm>, id: number) => {
    const theProvinces = theWorld.G['world'] as { readonly provinces: readonly Raw[] };
    return { ...theWorld, theProvince: theProvinces.provinces[id] };
  };

  test('a hero, not the king, beside holy ground: White 2, or White 1 counting 2 in a Divine realm (R-280); not White 0', () => {
    const besideHoly = aDivineRealm({ consecratedProvIds: [7] });
    expect([mayHeConsecrate(besideHoly, 2), mayHeConsecrate(besideHoly, 1), mayHeConsecrate(besideHoly, 0)]).toEqual([
      true,
      true,
      false,
    ]);
  });

  test('beside the capital, yes; the capital itself, or beside neither it nor holy ground, no (R-282, R-283)', () => {
    const none = aDivineRealm({});
    expect([mayHeConsecrate(at(none, 1), 2), mayHeConsecrate(at(none, 0), 2), mayHeConsecrate(none, 2)]).toEqual([
      true,
      false,
      false,
    ]);
  });

  test('the capital lost: beside it, no; beside holy ground, yes (R-283)', () => {
    const lost = (holy: number[]) =>
      aDivineRealm({ consecratedProvIds: holy }, (p) => (p['id'] === 0 ? { ...p, owner: 1 } : p));
    expect([mayHeConsecrate(at(lost([]), 1), 2), mayHeConsecrate(at(lost([2]), 1), 2)]).toEqual([false, true]);
  });

  test('no limit: six held, a seventh; but a treasury of 4g cannot pay the 5g', () => {
    expect(mayHeConsecrate(aDivineRealm({ consecratedProvIds: [2, 3, 4, 5, 6, 7] }), 2)).toBe(true);
    expect(mayHeConsecrate(aDivineRealm({ consecratedProvIds: [7], gold: 4 }), 2)).toBe(false);
  });

  test('a sea province of his realm beside holy ground: the order refuses none, so he may consecrate it', () => {
    const atSea = aDivineRealm({ consecratedProvIds: [7] }, (p) => (p['id'] === 8 ? { ...p, terrain: 'sea' } : p));
    expect(mayHeConsecrate(atSea, 2)).toBe(true);
  });

  /** Where the hero walks to consecrate (within five steps): his realm's row, holy ground at 6, and its capital (0)
   *  lost to realm 1, so that only holy ground grows (the row wraps east to west: 10 lies beside 0). */
  const theTarget = (theHerosProvince: number, theSea: number | null = null) => {
    const theWorld = aDivineRealm({ consecratedProvIds: [6] }, (p) =>
      p['id'] === theSea ? { ...p, terrain: 'sea', tax: 1 } : p['id'] === 0 ? { ...p, owner: 1 } : p,
    );
    const theHero = { ...theWorld.theKing, location: theHerosProvince, skills: { white: 2 } };
    const theAnswer = fn('botConsecrateTarget')(theInputOf(theWorld.G, 0), theHero, 5) as { X: Raw; d: number } | null;
    return theAnswer ? { theProvince: theAnswer.X['id'], theSteps: theAnswer.d } : null;
  };

  test('a hero two steps from holy ground walks to the province beside it', () => {
    expect(theTarget(9)).toEqual({ theProvince: 7, theSteps: 2 });
  });

  test('a sea province beside holy ground: his target only where he stands (a land column cannot march into it)', () => {
    expect(theTarget(7, 7)).toEqual({ theProvince: 7, theSteps: 0 });
    expect(theTarget(4, 7)).toEqual({ theProvince: 5, theSteps: 1 });
  });

  /** An Undead realm's necromancer in a province of his realm that holds a battle's graves, with the ledger given. */
  const aHarvest = (theRealm: Record<string, unknown>, theBudget: number) => {
    const theProvince: Raw = {
      id: 0,
      row: 0,
      col: 0,
      owner: 0,
      terrain: 'plains',
      name: 'Barrowmere',
      tax: 2,
      battleGraves: [{ type: 'Footmen', turn: 5 }],
    };
    const theNecromancer: Raw = {
      id: 1,
      name: 'Morvane',
      player: 0,
      alive: true,
      location: 0,
      skills: { necromancy: 1 },
    };
    const G: Raw = {
      turn: 6,
      relations: {},
      // its grave lore knows Barrowmere's graves, as its report's Graveyards Known lists them
      players: [{ gold: 20, alignment: 'Undead', homeProvinceId: 0, _graveIntel: { '0': { turn: 5 } }, ...theRealm }],
      turnOrders: {},
      world: { cols: 1, rows: 1, provinces: [theProvince] },
      characters: [theNecromancer],
    };
    const theLedger: Raw = { budget: theBudget, upkeep: 0 };
    const theOrder = fn('botSignaturePre')(theInputOf(G, 0), theNecromancer, theProvince, theLedger) as Raw | null;
    return { theOrder: theOrder?.['action'] ?? null, theBudgetLeft: theLedger['budget'] };
  };

  test('among the graves, with gold and Corpse-Carters, he gives no Harvest the Field: the order is gone (B-09g)', () => {
    expect(aHarvest({ discoveries: [{ id: 'az06' }] }, 50)).toEqual({ theOrder: null, theBudgetLeft: 50 });
  });
});

// ── Diplomatic Protocols waives the hiring ban for a bot, as the Hire Hero order waives it ────────────────────────────
describe('A Divine or Undead bot with Diplomatic Protocols hires across the ban, as the Hire Hero order allows', () => {
  /** Diplomatic Protocols, the discovery that waives the ban between Divine and Undead (sd31). */
  const diplomaticProtocols = [{ id: 'sd31' }];
  /** A row of three provinces, all realm 0's, its realm of the alignment and discoveries given with 40g; at its west
   *  end its heroes named, and a wanderer of the far end of the ladder (Orla, of no skills) where named. */
  const aRealm = (
    alignment: string,
    discoveries: readonly Raw[],
    court: readonly Raw[],
    theWanderersAlignment: string,
    whereTheWandererStands: number,
  ): Raw => ({
    turn: 3,
    relations: {},
    players: [{ gold: 40, alignment, homeProvinceId: 0, discoveries }],
    turnOrders: {},
    world: {
      cols: 3,
      rows: 1,
      provinces: [0, 1, 2].map((i) => ({
        id: i,
        row: 0,
        col: i,
        owner: 0,
        terrain: 'plains',
        name: `Vale ${String(i)}`,
        tax: 2,
      })),
    },
    characters: [
      ...court,
      {
        id: 5,
        name: 'Orla',
        player: null,
        alive: true,
        location: whereTheWandererStands,
        alignment: theWanderersAlignment,
        skills: {},
      },
    ],
  });
  const aHero = (fields: Raw = {}): Raw => ({
    id: 1,
    name: 'Wren',
    player: 0,
    alive: true,
    location: 0,
    maxHp: 20,
    hp: 20,
    skills: {},
    ...fields,
  });
  const theKing = aHero({ id: 2, name: 'Aldric', isKing: true });
  /** Each phase of a plan as `action|target`, a gap as `-`. */
  const asWords = (plan: unknown) =>
    ((plan ?? []) as readonly (Raw | null)[]).map((o) => (o ? `${String(o['action'])}|${String(o['target'])}` : '-'));
  /** The cases of a Divine realm and an Undead wanderer, and of an Undead realm and a Divine one: without the discovery,
   *  then with it. */
  const theFourRealms = <T>(f: (alignment: string, discoveries: readonly Raw[], theWanderers: string) => T): T[] => [
    f('Divine', [], 'Undead'),
    f('Divine', diplomaticProtocols, 'Undead'),
    f('Undead', [], 'Divine'),
    f('Undead', diplomaticProtocols, 'Divine'),
  ];

  test("the Hire Hero order planned beside the wanderer (botHireOrder): refused without it; with it, at the order's 5g", () => {
    const theHire = (alignment: string, discoveries: readonly Raw[], theWanderers: string) => {
      const G = aRealm(alignment, discoveries, [aHero()], theWanderers, 0);
      const L: Raw = { budget: 40, upkeep: 0, upkeepCap: 40, income: 0, warFooting: false, recruitedByProv: {} };
      const order = fn('botHireOrder')(theInputOf(G, 0), aHero(), L) as Raw | null;
      const theAction = typeof order?.['action'] === 'string' ? order['action'] : 'none';
      return `${theAction} ${String(40 - Number(L['budget']))}g`;
    };
    expect(theFourRealms(theHire)).toEqual(['none 0g', 'hire 5g', 'none 0g', 'hire 5g']);
  });

  test('the order hygiene (runBotOrderHygiene) keeps a planned hire across the ban with it, at 5g in the chest', () => {
    const theHireKept = (alignment: string, discoveries: readonly Raw[], theWanderers: string) => {
      const G = aRealm(alignment, discoveries, [aHero()], theWanderers, 0);
      (G['players'] as Raw[])[0] = { ...(G['players'] as Raw[])[0], gold: 5 };
      G['turnOrders'] = { 1: [{ action: 'hire', target: '5', extra: '', desc: 'Hire Orla' }, null, null, null, null] };
      fn('runBotOrderHygiene')(theInputsOf(G, new Set([0])));
      return asWords((G['turnOrders'] as Record<number, unknown>)[1])[0];
    };
    expect(theFourRealms(theHireKept).map((w) => w?.split('|')[0])).toEqual(['practice', 'hire', 'practice', 'hire']);
  });

  test('an unarmed king walks to a wanderer across the ban and hires her (runBotMovement) only with it', () => {
    const theSeekersPlan = (alignment: string, discoveries: readonly Raw[], theWanderers: string) => {
      const G = aRealm(alignment, discoveries, [theKing], theWanderers, 1);
      fn('runBotMovement')(theInputsOf(G, new Set([0])), {});
      return asWords((G['turnOrders'] as Record<number, unknown>)[2])
        .slice(0, 2)
        .join(', ');
    };
    const [divine, divineWithIt, undead, undeadWithIt] = theFourRealms(theSeekersPlan);
    expect([divineWithIt, undeadWithIt]).toEqual(['move|dir:E, hire|5', 'move|dir:E, hire|5']);
    expect([divine, undead], 'without it, the king plans nothing').toEqual(['', '']);
  });

  test('a host with nothing to attack rides to a wanderer across the ban and hires her (runBotMovement) only with it', () => {
    const theHostsPlan = (alignment: string, discoveries: readonly Raw[], theWanderers: string) => {
      const theHost = Array.from({ length: 4 }, () => ({ type: 'Militia', quality: 'Average', race: 'Human' }));
      const G = aRealm(
        alignment,
        discoveries,
        [aHero({ armies: theHost, skills: { tactical: 3 } }), theKing],
        theWanderers,
        2,
      );
      fn('runBotMovement')(theInputsOf(G, new Set([0])), {});
      const [first, second] = ((G['turnOrders'] as Record<number, readonly (Raw | null)[]>)[1] ?? []).map((o) =>
        String(o?.['action']),
      );
      return `${String(first)}, ${String(second)}`;
    };
    // (the map of three wraps: Orla's province is one hop west of the host's)
    expect(theFourRealms(theHostsPlan)).toEqual([
      'practice, practice',
      'move, hire',
      'practice, practice',
      'move, hire',
    ]);
  });
});

describe('An Undead king leading skeletal companies ranks as the general his skills make him (B-09g: the dead fear nothing lifts them alike under any hero)', () => {
  /** Three companies of the hero's own race (Human), the first skeletal where asked. */
  const aHost = (skeletal: number): Raw[] =>
    [0, 1, 2].map((i) => ({
      type: 'Shieldwall Levies',
      race: 'Human',
      ...(i < skeletal ? { _isSkeletal: true } : {}),
    }));
  /** A hero of Tactical 2, his Necromancy as given, leading the host given. */
  const aHero = (isKing: boolean, necromancy: number, armies: readonly Raw[]): Raw => ({
    race: 'Human',
    isKing,
    skills: { tactical: 2, necromancy },
    armies,
  });
  /** What skeletal companies add to a general's worth over the same host with none. */
  const whatTheSkeletonsAdd = (isKing: boolean, necromancy: number, skeletal: number): number =>
    Number(fn('botGeneralship')(aHero(isKing, necromancy, aHost(skeletal)))) -
    Number(fn('botGeneralship')(aHero(isKing, necromancy, aHost(0))));

  test('a king of Necromancy 0 with one skeletal company of three, or a hero of Necromancy 3 with three, gains nothing for them: the ×1.5 lifts them under any hero', () => {
    expect([whatTheSkeletonsAdd(true, 0, 1), whatTheSkeletonsAdd(false, 3, 3)]).toEqual([0, 0]);
  });
  test("the realm's ranking of its generals (botRoles): a hero of Tactical 3 (19) leads before the Undead king of Necromancy 0 with one skeletal company (Tactical 2: 15)", () => {
    const G = {
      turn: 3,
      relations: {},
      turnOrders: {},
      players: [{ alignment: 'Undead', homeProvinceId: 0 }],
      world: { cols: 2, rows: 1, provinces: [{ id: 0, row: 0, col: 0, owner: 0, terrain: 'plains', name: 'Vale' }] },
      characters: [
        { id: 1, player: 0, alive: true, location: 0, name: 'Mordrin', ...aHero(true, 0, aHost(1)) },
        {
          id: 2,
          player: 0,
          alive: true,
          location: 0,
          name: 'Orla',
          ...aHero(false, 0, aHost(0)),
          skills: { tactical: 3 },
        },
      ],
    };
    expect((fn('botRoles')(theInputOf(G, 0)) as { primaryId: number | null }).primaryId).toBe(2);
  });
});

describe("the Druid check's heroes beside a commander of the computer realm's own (B-17cg)", () => {
  test('reads its own heroes and never asks its view: a Druid-0 Human commander of Elder Dragons is five levels short', () => {
    const c = { id: 1, player: 0, alive: true, location: 0, race: 'Human', skills: {}, armies: [] };
    const G = {
      turn: 3,
      players: [{ alignment: 'Good', race: 'Human', discoveries: [] }],
      characters: [c],
      world: { cols: 1, rows: 1, provinces: [{ id: 0, row: 0, col: 0, owner: 0, terrain: 'plains' }] },
    };
    const theInput = theInputOf(G, 0);
    const aViewNeverAsked = {
      ...theInput,
      view: () => {
        throw new Error('the Druid check of its own commander asks no view');
      },
    };
    expect(
      fn('botDruidShortfall')(aViewNeverAsked, c, [{ type: 'Elder Dragons', race: 'Primal', quality: 'Average' }]),
    ).toBe(5);
  });
});
