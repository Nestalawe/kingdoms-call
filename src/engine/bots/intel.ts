import { theFavourOfTheOldGods } from '../rules-on-plain-values/the-ritual-sites-a-pagan-realm-wakes-holds-and-may-use.ts';
import { theBlightedProvincesARealmHolds } from '../rules-on-plain-values/grave-goods-an-undead-realms-gold-from-the-blighted-land-it-holds.ts';
import type { PhaseOrder } from '../../schemas/orders-a-realm-submits.ts';
import { theHexStepsRoundFromAProvince } from '../rules-on-plain-values/the-hexes-next-to-a-province-on-a-map-that-wraps-east-to-west.ts';
import type { AVow } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { theLevelTheBotsReadAHerosFameAs } from '../rules-on-plain-values/skills-in-order-and-a-heros-fame-in-words.ts';
import { theMiddleOfTheGarrisonBand } from '../rules-on-plain-values/the-garrison-band-a-neutral-provinces-tax-deals-its-defenders-in.ts';
import { isTheRaceOneOfTheWildsSubRaces } from '../rules-on-plain-values/whether-a-race-is-the-wilds-or-one-of-its-sub-races.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { theStateThePairsEntryHolds } from '../rules-on-plain-values/how-two-realms-stand-the-key-of-the-pair-and-the-state-its-entry-holds.ts';
import {
  ALL_MAGIC_ITEMS_P,
  KC_A_COMMANDERS_TACTICAL_AND_NAVAL_IN_A_BATTLE,
  KC_HEX_DIRS,
  KC_THE_DEFENDERS_EDGE_AND_A_REALMS_HOME_GROUND_IN_A_BATTLE,
  KC_THE_STRENGTH_A_DRUID_SHORTFALL_LEAVES_A_UNIT,
  KC_UNIT_CLASS,
} from '../../content/kingdoms-call-data.ts';
import {
  doesARealmsRaceTakeTheSpoilsOfABattleWonAttacking,
  theStepsTheGiftsOfItsRealmsRaceMakeOnACompany,
} from '../rules/the-registry-of-the-race-gifts.ts';
import {
  THE_WEIGHTS_OF_THE_SEAT_IN_PLAY,
  theWeightsOfThisKindARealmOfThisAlignmentReadsInTheSeatInPlay,
} from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import { battleFrontWidth, battleLineTotal } from '../battle/lines.ts';
import {
  itsOwnWarOfTheTurnIsInForce,
  theRelationsKeptAsTheTurnBegan,
  theViewAComputerRealmPlansFrom,
  whatTheLoremastersBoardListedThisTurn,
} from './the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { unitBaseStrength } from '../rules-on-plain-values/unit-types-and-base-strength.ts';
import { theStrengthAUnitsKinAndARivalKinsLeaderLeaveIt } from '../rules-on-plain-values/the-strength-a-units-kin-and-a-rival-kins-leader-leave-it.ts';
import { theFactorTheLeaguesMarkGivesACompany } from '../rules-on-plain-values/the-strength-the-leagues-mark-gives-a-company-it-hired.ts';
import { druIdPenaltyMult, theDruidACommanderLeadsWithInABattle } from '../world/tables.ts';
import { effSkillOf } from '../heroes/skills-and-hp.ts';
import { theLevelsAHerosTitlesAddToHisTacticalInABattle } from '../rules/the-registry-of-the-minor-titles-perks.ts';
import type { AMinorTitlesSlug } from '../../content/the-minor-titles-their-keys-names-perks-requirements-and-how-each-holder-is-found.ts';
import {
  druidLevelALeaderNeeds,
  druidLevelTheMasteryCounts,
  druidMasteryGainOver,
  theDruidMasteryLiftsAUnitOfThisType,
} from '../rules-on-plain-values/beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts';
import { THE_MOST_UNITS_EACH_BAND_OF_AN_ARMYS_SIZE_NAMES } from '../../content/the-sight-rules-numbers-an-armys-size-band-spotting-an-enemy-in-an-owned-province-and-a-spys-success.ts';
import {
  aRealmsDiscoveriesLetABeastFollowWithoutItsDruid,
  doARealmsDiscoveriesWeightTheLinesBehindTheFront,
  whatARealmsDiscoveriesAddToASidesFanaticism,
} from '../rules/the-registry-of-discovery-effects.ts';
import { theChanceOfZealOfASide, theFactorZealLiftsASideBy } from '../rules/the-registry-of-alignment-abilities.ts';
import { alignDistP } from '../rules-on-plain-values/alignments-and-a-wandering-heros-hire-wage.ts';
import { theNameAnItemIsFoundUnder } from '../items/tiers-and-hoards.ts';
import { _ITEM_ALT_BASE } from '../rules-on-plain-values/items-slots-races-and-who-may-use-them.ts';
import { consecratedIds } from '../world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import { armySizeBand } from '../sight/heroes-in-sight-features-discovered-and-army-size-bands.ts';
import { theProvincesInSightNow } from '../sight/the-provinces-a-realm-has-in-sight-now-and-those-it-has-visited.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import {
  THE_MOST_TURNS_AGO_A_REALMS_SPIES_LEARNED_A_RIVAL_HEROS_SKILLS_FOR_THEM_TO_STAY_KNOWN,
  theSkillsARealmHasEarnedOfAHero,
} from '../rules-on-plain-values/the-skills-a-realm-has-earned-of-a-hero-as-its-spies-last-told-them.ts';
import type { Character, Province } from '../../schemas/saved-game-state.ts';
import type { CharacterId, ProvinceId, RealmIndex } from '../../schemas/ids-of-provinces-heroes-and-realms.ts';
import type { TheWeightsOfABotVersion } from '../../schemas/the-weights-of-a-bot-version-each-kind-of-result-and-the-names-of-its-weights.ts';
import type { ArmyInABattle } from '../army-tables.ts';
import type { AUnitAnEstimateWeighs } from '../battle/lines.ts';
import type { ArmyAsSeen, OtherHeroAsSeen } from '../sight/what-each-realm-may-see-of-the-world.ts';
import { theAlignmentARealmReadsAs } from '../rules-on-plain-values/the-alignment-a-realm-reads-as-its-own-or-the-one-a-realm-of-none-reads-as.ts';
import { THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY } from './the-bots-valuation-of-each-alignment-ability-keyed-by-the-ability.ts';
import { theBattlesItsHeroesLedIn } from '../world/the-news-the-world-keeps-of-each-battle-between-two-realms.ts';
import type { TheInputAComputerRealmPlansFrom } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import type {
  TheKeyOfAGameTheBotsKeepTheirMemoryBy,
  WhereTheBotsKeepTheirMemoryOfATurn,
} from './the-key-of-a-game-the-bots-keep-their-memory-of-a-turn-by.ts';
/** A province as the bots name it to a shared helper: its id. The saved game's province and the view's
 *  (`ProvinceAsSeen`) are both one, so a helper is handed either and reads the rest from the realm's view. */
export interface AProvinceTheBotsNameByItsId {
  readonly id: number;
}
/** A province as the bots name it to a helper that also walks the map from it: its id and its place. */
export interface AProvinceTheBotsNameByItsIdAndPlace extends AProvinceTheBotsNameByItsId {
  readonly row: number;
  readonly col: number;
}

// Its types: each parameter typed as wide as the body's guards, so each guard stays. The estimates
// (botEffForce, botBattleForce, botDruidShortfall and the skills they read) are handed staged worlds and units (the
// neutral mixes, the tests): their state and units are typed by what they read; the intel reads the whole state.
/** A commander as the Druid check reads him. */
type ACommanderAsTheDruidCheckReadsHim = Parameters<typeof druIdPenaltyMult>[0];
/** The heroes beside him, as the Druid check reads them. */
type TheHeroesAsTheDruidCheckReadsThem = Parameters<typeof druIdPenaltyMult>[4];
/** A realm as the discoveries read it. */
type ARealmAsTheDiscoveriesReadIt = NonNullable<Parameters<typeof aRealmsDiscoveriesLetABeastFollowWithoutItsDruid>[0]>;
/** A unit as the estimates weigh it: a host's army, or a unit of a neutral mix, which holds no name. */
type AUnitAsTheEstimatesWeighIt = ArmyInABattle | AUnitAnEstimateWeighs;
/** The units an estimate is handed: a gap among them, or none. */
type TheUnitsAsTheEstimatesWeighThem = readonly (AUnitAsTheEstimatesWeighIt | null | undefined)[] | null | undefined;
/** A commander as the estimates read him: as the Druid check reads him, whether he is the king, and his units. */
interface ACommanderAsTheEstimatesReadHim extends ACommanderAsTheDruidCheckReadsHim {
  readonly race?: string | null | undefined;
  readonly isKing?: boolean | undefined;
  readonly armies?: TheUnitsAsTheEstimatesWeighThem;
}
/** What a realm's spies learned of a hero: his skills, the names of the things he carried, and the turn. */
interface ASpiedHerosSkills {
  readonly turn?: number | undefined;
  readonly skills?: Readonly<Partial<Record<string, number>>> | undefined;
  readonly items?: readonly string[] | undefined;
}
/** A realm as the estimates read it: as the discoveries read it (its alignment and race among them), and what its
 *  spies learned of other realms' heroes. */
type ARealmAsTheEstimatesReadIt = object &
  ARealmAsTheDiscoveriesReadIt & {
    readonly _spiedHeroSkills?: Readonly<Partial<Record<string, ASpiedHerosSkills>>> | undefined;
  };
/** A hero whose skills a realm may know: whose he is, his id, his skills, where he stands, and whether he guards it. */
interface AHeroWhoseSkillsAreKnown {
  readonly player?: number | null | undefined;
  readonly id?: number | string | null | undefined;
  readonly skills?: Readonly<Partial<Record<string, number>>> | null | undefined;
  readonly location?: number | null | undefined;
  readonly _isNeutralGuard?: boolean | undefined;
}
// The kinds of result a bot weighs. The rule says what, the bot says how much
// (docs/decisions/README.md): the bot asks a rule what an effect does (a company's wage: 3 gold a turn), and its
// version's weights file (the-weights-of-the-bots-first-version-…ts) says what it makes of a unit of each kind of
// result, keyed by the kind, never by the effect, and ends `satisfies TheWeightsOfABotVersion`, the type of its schema
// (src/schemas/the-weights-of-a-bot-version-…ts, each kind an object of its names, the kinds below its keys),
// so a kind it gives no weights, or a name misspelt, missing or more, fails to compile. The economy's (a gold) is the
// first kind, the titles' (a title) the second, the alignments' (an alignment ability) the third, the
// races' (a race's gift) the fourth, the tempers' (a temper) the fifth, the battles' (a point of a
// host's strength) the sixth; a war, a lair's guardian and a realm's tuning (the bots' named tables
// BOT_WAR, BOT_LAIR_*, BOT_TUNING and BOT_DIFFICULTY read them by name) the seventh to the ninth; a duel, the Spring
// pass and a rival's hero's assumed skills (BOT_DUEL, BOT_P1 and BOT_ASSUMED_SKILLS, the rest by name) the tenth to
// the twelfth. The weights are the bots', never content's: content holds the rules only.
/** The kinds of result a rule's what-if hands a bot, each of which a bot version's weights file weighs: a gold, an
 *  Imperial Title (held, or chased by what its row measures), what an ability of a realm's alignment gives it, what a
 *  gift of its race gives it, what a temper gives a hero or a king, a point of a host's strength, a war between two
 *  realms, a lair's guardian, a realm's tuning, a duel, the Spring pass, and the skills assumed of a rival's hero. */
export type AKindOfResultABotWeighs = keyof TheWeightsOfABotVersion;
/** The bots' weights at a difficulty. */
interface ABotDifficultysWeights {
  readonly attackMarginMult: number;
  readonly assaultMarginMult: number;
  /** The target-score bonus for pressing an at-war rival's province over neutral expansion. */
  readonly rivalBias: number;
  /** Recruitment never lets total upkeep exceed this fraction of tax income (solvency guard). */
  readonly upkeepCapFrac: number;
}
/** The bots' weights for a game, as botTuning works them out. */
interface TheBotsWeights {
  kingAttackMargin: number;
  heroAttackMargin: number;
  assaultMargin: number;
  rivalBias: number;
  taxScoreWeight: number;
  upkeepCapFrac: number;
  goldReserve: number;
  chestShare: number;
}
/** A bot realm's roles this turn (botRoles, bots/strategy.ts): its field leaders and defenders (heroes' ids), its best
 *  general, his reach and the number of field armies it wants. */
export interface ABotRealmsRoles {
  readonly leaders: number[];
  readonly defenders: number[];
  /** The hero who commands the second host, or raises it, once the king leads enough companies; none
   *  named before then. */
  readonly theSecondId?: number;
  readonly primaryId: number | null;
  readonly reach: number;
  readonly want: number;
}
/** What a muster spends against: the free treasury, the wages and their ceiling. */
export interface ABotRealmsSpending {
  budget: number;
  upkeep: number;
  upkeepCap: number;
  /** The gold this winter's wages would leave in the chest, its taxes in, after what is bought so far. */
  theGoldTheWagesLeave?: number | undefined;
}
/** The wage ceiling of the admiral's or the flying general's own column (botLedger). */
export interface ABotsWagePool {
  readonly cap: number;
  upkeep: number;
  readonly id: number;
}
/** The ledger's tally for the study (window.__botDiag): the opening figures, and what each muster met. */
export interface TheBotLedgersTally {
  gold?: number;
  income?: number;
  reserve?: number;
  budget0?: number;
  upkeep0?: number;
  cap?: number;
  calls?: number;
  noTypes?: number;
  noKin?: number;
  capStop?: number;
  budgetStop?: number;
  tokens?: number;
  holdersIdle?: number;
  holdersInRecruit?: number;
  navCap?: number;
  airCap?: number;
}
/** A bot realm's treasury ledger for a turn (botLedger, bots/strategy.ts), and what the other bots files write there. */
export interface ABotRealmsLedger extends ABotRealmsSpending {
  readonly income: number;
  readonly warFooting: boolean;
  readonly recruitedByProv: Partial<Record<number, Partial<Record<string, number>>>>;
  rumourFund?: number;
  warChest?: number;
  diag?: TheBotLedgersTally;
  defReserve?: number;
  nav?: ABotsWagePool | null;
  air?: ABotsWagePool | null;
  hired?: Set<number>;
  /** The mercenary bands its heroes are set to hire this turn, by their ids, so no two pay for one. */
  bandsHired?: Set<string>;
  /** The realm's signature orders written this turn (botSignaturePre, bots/missions.ts): a Broker's, the vows its
   *  heroes swore, whether its king lent his arm, and the provinces its heroes are set to consecrate
   *  (botSignaturePre's, and the walks of bots/movement.ts). */
  sig?: {
    broker?: number;
    vows?: AVow[];
    lent?: boolean;
    consecrated?: number[];
    crusade?: boolean;
    /** Whether its king laid an Embargo this turn. */
    embargo?: boolean;
    /** The provinces a hero of the realm spreads dread in this turn. */
    dreaded?: number[];
    /** Whether its king bound the bones this turn. */
    bound?: boolean;
    /** Whether its king took the hidden paths this turn. */
    hidden?: boolean;
    /** Whether its king called the mist this turn. */
    mist?: boolean;
    /** The provinces a hero of the realm buys by a Trade Pact this turn. */
    bought?: number[];
    /** The province its king's brokers are paid to buy word from this turn: a rival king's host stands there. */
    wordOf?: number;
    /** The provinces a hero of the realm grows the wild in this turn. */
    grown?: number[];
    /** The provinces a hero of the realm blights this turn. */
    blighted?: number[];
    /** The ritual sites whose waking is paid for before its hosts raise companies, each with its order, until the hero
     *  who stands there gives it. */
    theRitesPaidFor?: Map<number, { readonly order: PhaseOrder; readonly thePrice: number }>;
    /** The wages kept back, before its hosts raise companies, for the dead its necromancers may raise, and how much less
     *  gold that left it to spend. */
    keptForTheDead?: { readonly theWages: number; readonly theGold: number } | undefined;
    /** The gold kept back, before its hosts raise companies, for the blights it may lay this turn, less what its blights
     *  have taken of it. */
    keptForItsBlights?: number | undefined;
    /** The gold kept back, before its hosts raise companies, for a crusade and a conquest's consecration. */
    keptForTheHolyWar?: { readonly theCrusades: number; readonly theConsecrations: number } | undefined;
    /** The provinces where a hero of the realm performs a rite this turn: wakes or supplants a ritual site, or
     *  steps along the ley; one rite a province a turn, so a second hero looks elsewhere. */
    woken?: number[];
  };
  [field: string]: unknown;
}
/** The bots' scratch state for a turn: the roles, the treasury ledger, the engine's terrain figure the turn hands in,
 *  and what the other bots files write there. */
interface TheBotsTurnCache {
  readonly turn: number | undefined;
  readonly roles: Partial<Record<number, ABotRealmsRoles>>;
  readonly ledger: Partial<Record<number, ABotRealmsLedger>>;
  met?: Partial<Record<number, boolean>>;
  /** Each realm's Flood pins this year (botPins, bots/phase-one.ts): a province's id, then its caster's. */
  pins?: Partial<Record<number, Map<number, number>>>;
  /** The provinces no host of each realm attacks this turn: word of the rival king there is on its way. */
  waitsForWordOf?: Partial<Record<number, ReadonlySet<number>>>;
  /** Each realm's titles to chase this year (botTargetTitles, bots/spellcraft.ts), by the realm's index. */
  titles?: Partial<Record<number, string[]>>;
  /** The provinces whose surplus garrison a hero has taken up this turn, and those an orphaned host is claimed in
   *  (botPickupOrder, botOrphanHostOrders, bots/missions.ts). */
  swept?: Set<number>;
  orphan?: Set<number>;
  /** The slayers' school (botRunSlayerSchool, bots/missions.ts): each teacher's lessons by phase, and the study's tally. */
  teach?: Partial<Record<number, Partial<Record<number, string>>>>;
  teachDiag?: ASlayersLesson[];
  /** Each realm's specialists this turn (botSpecialistRoles, bots/specialists.ts), by the realm's index. */
  spec?: Partial<Record<number, TheBotsSpecialistRoles>>;
  /** The raising of the fallen this turn, for the study (botResurrectErrands, bots/movement.ts): each body and its mage. */
  raiseDiag?: ARaisesRecord[];
  terrainMult?: ((armyType: string, terrain: string) => unknown) | undefined;
  [field: string]: unknown;
}
/** A body a realm may raise this turn, for the study: the realm, the grave, whether he was its king, the white mage
 *  sent (none if none is free) and the hops to walk. */
export interface ARaisesRecord {
  readonly pi: number;
  readonly grave: number;
  readonly monarch: boolean;
  readonly mage: number | null;
  readonly hops?: number;
}
/** A realm's specialists this turn: each hero's role by his id, the roles wanted and those filled, by the role. */
export interface TheBotsSpecialistRoles {
  readonly byId: Partial<Record<number, string>>;
  readonly want: Readonly<Record<string, number>>;
  readonly filled: Partial<Record<string, number>>;
}
/** A slayer's year at the school, for the study (window.__botDiag): his teacher, the phases taught and handed. */
interface ASlayersLesson {
  readonly pi: number;
  readonly slayer: number;
  readonly mentor: number;
  readonly king: boolean;
  readonly phases: number;
  readonly handed: number;
  readonly follow?: boolean;
}
/** What a bot realm knows this turn (botIntel). */
interface WhatABotRealmKnows {
  readonly owned: Set<number>;
  readonly occupied: Set<number>;
  readonly spied: Set<number>;
  readonly sight: Set<number>;
  readonly border: Set<number>;
  readonly remembered: Set<number>;
  readonly visited: Set<number>;
  readonly known: Set<number>;
  readonly mem: NonNullable<ReturnType<TheInputAComputerRealmPlansFrom['view']>['me']['_provMemory']>;
  readonly graves: NonNullable<ReturnType<TheInputAComputerRealmPlansFrom['view']>['me']['_graveIntel']>;
}
/** A unit an estimate counts, where the list holds a gap: for a gap, the TypeError the strength's read threw. */
function theUnitCounted(a: AUnitAsTheEstimatesWeighIt | null | undefined): AUnitAsTheEstimatesWeighIt {
  if (a === null || a === undefined) throw new TypeError(`Cannot read properties of ${String(a)} (reading 'type')`);
  return a;
}

// ══ BOT PLAYERS — Phase 3a: core movement AI (expansion) ════
// Self-contained, module-top-level so it can run at order-merge time in runTurn with no dependency
// on runTurn-local consts (avoids the HEX_DIRS/neighborInDir TDZ trap). Bots do not act beyond
// movement yet: economy, character actions, spells (3b/3c) and enemy-target selection / battle AI
// (Phase 4) are staged. This slice makes bots EXPAND — each armed bot character claims the best
// winnable unowned land province on its own border, growing the bot's tax base turn by turn.
//
// INFO BOUNDARY (no cheating): a bot only ever considers provinces ADJACENT to a province one of
// its own characters occupies — i.e. its immediate frontier, which a human likewise sees in their
// turn report (buildTurnReport surfaces neutralDefenders intel for observed provinces). So reading
// an adjacent guard's strength is intel parity, not omniscience. Beyond-border planning (via
// _provMemory) arrives with Phase 4.
// ══ BOT TUNING ════
// The utility weights that govern bot competence, centralised in one place so a single edit
// re-tunes behaviour and — later — a scalar difficulty knob can multiply them without touching any
// decision code
// (BOT_PLAYERS_DESIGN §2 #7 / §8.2). v1 keeps a single fixed strength; these are those fixed values.

// Each number is the weights of the seat in play, `tuning`, by name.
export const BOT_TUNING = {
  get kingAttackMargin() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.tuning.theStrengthRatioAKingsAttackWants;
  }, // battle-model force ratio a bot KING needs before attacking (≈63% on the fortune curve; kings play safer — a king's death is costly)
  get heroAttackMargin() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.tuning.theStrengthRatioAHerosAttackWants;
  }, // battle-model force ratio a bot HERO needs before attacking (≈58%)
  get assaultMargin() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.tuning.theStrengthRatioAConcentratedAssaultWants;
  }, // combined force ratio needed to launch a concentrated assault (buffers the contingent-unify roll)
  get valuableTax() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.tuning.theTaxFromWhichAProvinceIsValuableToHold;
  }, // tax at/above which a province is "valuable" to hold/reinforce (home capital always is); read here, as no difficulty or realm changes it
  get taxScoreWeight() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.tuning.whatEachGoldOfATargetProvincesTaxAddsToItsScore;
  }, // how strongly a target province's tax pulls target selection
  get goldReserve() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.tuning.theGoldKeptInHandBeforeAnyRecruiting;
  }, // gold kept in hand before any recruiting
  get chestShare() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.tuning.theShareOfTheFreeTreasuryTheWagesMayLeanOn;
  }, // share of the free treasury the upkeep cap may lean on (a chest carries a wage deficit until conquests pay it back)
};
// ── BOT STRENGTH ── 2026-09-26 (a maintainer's item 9): the Easy / Normal / Hard tiers are retired. Every bot realm
// plays at what was the Hard setting — bolder attack margins, the strongest rival bias, and 97% of income
// on wages. The table keeps one row so botTuning reads the same shape; a game saved with 'easy' or
// 'normal' (G.botDifficulty) finds no row and resolves to it too, and telemetry keeps recording the word it finds.
export const BOT_DIFFICULTY: { hard: ABotDifficultysWeights } = {
  hard: {
    get attackMarginMult() {
      return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.tuning.theFactorTheBotsStrengthTakesTheAttackMarginsBy;
    },
    get assaultMarginMult() {
      return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.tuning.theFactorTheBotsStrengthTakesTheAssaultMarginBy;
    },
    get rivalBias() {
      return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.tuning.theBiasTowardsARivalsProvinceOverNeutralLandInATargetsScore;
    },
    get upkeepCapFrac() {
      return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.tuning.theShareOfTheIncomeTheWagesMayTakeInPeace;
    },
  },
};
export const BOT_DIFFICULTY_DEFAULT = 'hard';
// Effective weights for this game. Bot decision functions read these instead of BOT_TUNING directly.
// Difficulty-neutral weights pass straight through.
export function botTuning(
  input: TheInputAComputerRealmPlansFrom | null | undefined,
  pi: number | null | undefined,
): TheBotsWeights {
  // the table read by any difficulty's name
  const weightsOf: Readonly<Partial<Record<string, ABotDifficultysWeights>>> = BOT_DIFFICULTY;
  const d = weightsOf[(input?.theBotsDifficulty ?? '') || BOT_DIFFICULTY_DEFAULT] ?? BOT_DIFFICULTY.hard;
  const T: TheBotsWeights = {
    kingAttackMargin: BOT_TUNING.kingAttackMargin * d.attackMarginMult,
    heroAttackMargin: BOT_TUNING.heroAttackMargin * d.attackMarginMult,
    assaultMargin: BOT_TUNING.assaultMargin * d.assaultMarginMult,
    rivalBias: d.rivalBias,
    taxScoreWeight: BOT_TUNING.taxScoreWeight,
    upkeepCapFrac: d.upkeepCapFrac,
    goldReserve: BOT_TUNING.goldReserve,
    chestShare: BOT_TUNING.chestShare,
  };
  // Sept 2026 (bot strategy review §2–3): per-realm overlays from the alignment and race the realm was
  // dealt. Each reads a rulebook number, nothing hidden.
  // its own realm's (every caller asks for its own seat; none for another)
  const pl = pi != null && pi === input?.seat ? input.realm() : null;
  if (!pl) return T;
  // Each overlay is keyed by the ability the realm's alignment holds (its row, as the rule's runner asks it), not by the
  // creed's name; the bot's own numbers as they were. Each row is of one alignment, so at most one overlay
  // applies, as the creeds' `case`s did, in their order.
  const theOverlays = theWeightsOfThisKindARealmOfThisAlignmentReadsInTheSeatInPlay(
    'tuningOfAnAlignment',
    pl.alignment,
  );
  if (THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY['divine-grace'].theRunner(pl.alignment) !== null) {
    if (consecratedIds(pl).length)
      T.kingAttackMargin *=
        theOverlays.theFactorAKingsAttackMarginIsTakenByWhenARealmHoldsTheAbilityThatReturnsAFallenKingAndAHeroStandsConsecrated; // Divine grace: the grace returns a fallen king
  } else if (
    THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY['a-pagan-victors-blood-harvest'].theRunner(pl.alignment) !== null
  ) {
    T.rivalBias += theOverlays.theBiasAddedToARivalsProvinceWhenARealmHoldsTheAbilityThatGainsGoldForEachUnitSlain; // Blood Harvest: gold per unit slain
  }
  // The race's overlay, keyed by the gift the realm's race holds (its row, as the rule's runner asks it), not by the
  // race's name; the bot's numbers are the seat in play's raceGift weights, as they were. Each gift is of
  // one race, so at most one overlay applies, as the races' `case`s did, in their order.
  const W = theWeightsOfThisKindARealmOfThisAlignmentReadsInTheSeatInPlay('raceGift', pl.alignment);
  if (
    theStepsTheGiftsOfItsRealmsRaceMakeOnACompany(pl.race, {
      theCompanysRace: pl.race,
      theTerrain: null,
      itsSide: 'defending',
    }).length > 0
  ) {
    // the Bulwark: a company of the realm's race defends at its gift's factor on any ground, so its realm wins by
    // being attacked
    T.kingAttackMargin += W.theKingsAttackMarginARealmWhoseCompaniesDefendAtAGiftsFactorOnAnyGroundAdds;
    T.heroAttackMargin += W.theHerosAttackMarginARealmWhoseCompaniesDefendAtAGiftsFactorOnAnyGroundAdds;
  } else if (doesARealmsRaceTakeTheSpoilsOfABattleWonAttacking(pl.race)) {
    // the War-spoils halve the wages on a won attack
    T.kingAttackMargin -= W.theKingsAttackMarginARealmThatTakesTheSpoilsOfABattleWonAttackingTakesOff;
    T.heroAttackMargin -= W.theHerosAttackMarginARealmThatTakesTheSpoilsOfABattleWonAttackingTakesOff;
    T.upkeepCapFrac = Math.min(
      1,
      T.upkeepCapFrac + W.theShareOfTheIncomeTheWagesMayTakeMoreInARealmThatTakesTheSpoilsOfABattleWonAttacking,
    );
  }
  return T;
}
export const BOT_HEX_DIRS = KC_HEX_DIRS.slice(); // MUST match the engine's order (KC_HEX_DIRS, the hex step's)
/** R-043: the province next to `prov` in direction `i` (BOT_HEX_DIRS' order) as the realm's view lists it,
 *  named by its id and place (botTheProvinceAsItsViewListsIt gives what the view shows of it); null past the top or
 *  bottom row; a direction that isn't one of the six throws. The map's shape is public. */
export function botTheNeighbourOnTheMap(
  input: TheInputAComputerRealmPlansFrom,
  prov: Pick<Province, 'row' | 'col'>,
  i: number,
): AProvinceTheBotsNameByItsIdAndPlace | null | undefined {
  const { cols, rows } = theMapsColumnsAndRows(input);
  const at = theHexStepsRoundFromAProvince(prov, i, cols, rows);
  return at === null ? null : input.view().provinces[at];
}
/** R-043: province `provId` named by its id and place as the realm's view lists it (botTheProvinceAsItsViewListsIt
 *  gives what the view shows of it); undefined for no province there. */
export function botTheProvinceOnTheMap(
  input: TheInputAComputerRealmPlansFrom,
  provId: number | null | undefined,
): AProvinceTheBotsNameByItsIdAndPlace | undefined {
  if (provId == null) return undefined;
  return input.view().provinces[provId];
}
/** R-043: every province on the map, as the realm's view lists them (named by id and place; the map's shape is
 *  public). */
export function botTheProvincesOnTheMap(
  input: TheInputAComputerRealmPlansFrom,
): readonly AProvinceTheBotsNameByItsIdAndPlace[] {
  return input.view().provinces;
}
export function botForceStrength(armies: TheUnitsAsTheEstimatesWeighThem) {
  return (armies ?? []).reduce((s, a) => s + theBaseStrengthTheBotsWeighACompanyAt(theUnitCounted(a)), 0);
}
/** The strength before kin, ground and gifts the bots weigh a company at. A company of a seen host the realm
 *  can't make out (theCompaniesOfAHostAsTheRealmSeesThem) is a unit they can't see, at the one value they give such a
 *  unit, the one botGuessDefence prices a counted guard at (the weight theStrengthOfAUnitTheBotsCantSee); any other
 *  company by its kind and quality. */
function theBaseStrengthTheBotsWeighACompanyAt(a: AUnitAsTheEstimatesWeighIt): number {
  return a.type === A_COMPANY_THE_REALM_CANNOT_MAKE_OUT.type
    ? THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.battleStrength.theStrengthOfAUnitTheBotsCantSee
    : unitBaseStrength(a);
}

// ── UNIT-TYPE SETS ── the bots' copies of the content's unit classes, read by every bot file (bots/war.ts's
// naval section says what they mirror).
export const BOT_CARRIER_TYPES = new Set(KC_UNIT_CLASS.carrier);
export const BOT_PRIMAL_SEA_TYPES = new Set(KC_UNIT_CLASS.primalSea);
export const BOT_AERIAL_TYPES = new Set(KC_UNIT_CLASS.aerial);
export const BOT_SEA_ALL = new Set([...BOT_CARRIER_TYPES, ...BOT_PRIMAL_SEA_TYPES]);
export const BOT_MONSTER_ARMIES = new Set(KC_UNIT_CLASS.monster);
// Per-turn scratch state (roles + treasury ledger), kept by the game's key for the bots' memory (a computer realm's
// input carries it), so it never leaks into the saved game and never survives into the next turn.
export const _botTurnCache = new WeakMap<TheKeyOfAGameTheBotsKeepTheirMemoryBy, TheBotsTurnCache>();
/** The bots' scratch state for the turn, where they keep their memory of it (a computer realm's input). */
export function botTurnCache(where: WhereTheBotsKeepTheirMemoryOfATurn): TheBotsTurnCache {
  let o = _botTurnCache.get(where.theGamesKeyForTheBotsMemory);
  if (!o || o.turn !== where.turn) {
    o = { turn: where.turn, roles: {}, ledger: {} };
    _botTurnCache.set(where.theGamesKeyForTheBotsMemory, o);
  }
  return o;
}

// ── THE LOREMASTER'S BOARD, AS THE BOTS READ IT (R-043) ────
// What the board listed as the last turn ended is kept where the inputs are fed, beside the kept world
// (the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts); the bots read it through the input's key.
/** R-043: the ids of the discoveries the computer realm's Loremaster's board listed of rival realm `seat` as
 *  the last turn ended, when its realm holds the board and its crown has met that realm; none otherwise. */
export function theDiscoveriesTheLoremastersBoardListedOfARival(
  input: TheInputAComputerRealmPlansFrom,
  seat: number,
): ReadonlySet<string> | null {
  const kept = whatTheLoremastersBoardListedThisTurn(input.theGamesKeyForTheBotsMemory);
  if (!kept) return null;
  if (kept.turn !== input.turn || kept.theHolder !== input.seat) return null;
  return kept.theDiscoveriesOfEachMetRival.get(seat) ?? null;
}
/** R-043: realm `seat` as the computer realm knows its discoveries: its own record; a rival met with only
 *  the discoveries its Loremaster's board listed of it, while its realm holds the board, and the creed its Diplomacy
 *  card shows (no race: no report shows one); none otherwise. */
export function aRealmAsTheComputerRealmKnowsItsDiscoveries(
  input: TheInputAComputerRealmPlansFrom,
  seat: number,
): ARealmAsTheEstimatesReadIt | null {
  if (seat === input.seat) return input.realm() ?? null;
  const listed = theDiscoveriesTheLoremastersBoardListedOfARival(input, seat);
  if (!listed) return null;
  return {
    alignment: theCreedOfARealmAsTheComputerRealmKnowsIt(input, seat) ?? undefined,
    discoveries: [...listed].map((id) => ({ id })),
  };
}
// ══ BOT INTEL — WHAT A BOT REALM IS ALLOWED TO KNOW ════
// Bots plan straight off the live game state, which made them omniscient: a bot would march five
// hops across unmapped country to hire a wandering hero standing in a HUMAN'S province no bot had
// ever laid eyes on, weigh a garrison it had never scouted, and pick out battlefield graves no
// necromancer of its had ever felt underfoot. None of that is reachable by a human, who plans from
// a turn report.
//
// This layer gives a bot the SAME four tiers buildTurnReport draws for a human, computed from the
// very same records the report reads (province ownership, character locations, player._provMemory,
// player._spiedProvincesThisTurn as the last turn ended, visitedBy, _graveIntel, featDiscovered):
//
// SIGHT owned · occupied by one of its characters · spied last turn · a common enemy's garrison its ally sees (R-276)
// → live truth: enemy characters (through enemyCharVisibleTo, so Invisibility, cloaks
// and the Spy contest all still apply), garrisons, neutral defenders, graves.
// BORDER the map's bordering provinces: next to land it owns, or next to a province it spied (R-237), and the
//        province of the rival its Clairvoyance watched
// → terrain, owner, tax band, recruitable army types, and the heroes its map shows there: those leading armies next to
// its land (another realm's: R-259; a local chieftain: R-477), and those its watch-fires show further off (R-575), as their name and their host's rough band. NO other
// characters, NO exact force counts — exactly what the report's 'border' tier sends. A defender count here is a GUESS.
// REMEMBERED in _provMemory, or ever visited
// → the frozen snapshot: name, terrain, tax, owner AS LAST SEEN. No live forces.
// UNKNOWN never seen → may not be reasoned about at all. Not a target, not a destination.
//
// Where a bot cannot see a province's defenders it now ESTIMATES them from the wealth band, which
// is the same public rule a human reads off the map (Rich 3–4 / Prosperous 2–3 / Poor 1–2 neutral
// units), rather than reading the true array. So bots still expand and still fight — they simply
// plan on belief, and are wrong exactly where a human would be wrong.
//
// NOTE ON TIMING: bots plan after the turn's start has changed the world (a war without warning, the spies'
// sets moved aside, the Clairvoyance cleared), so the state they read is not the one the report was built
// from. The owned, occupied and spied sets come from the realm's view of the world the turn kept as it loaded the
// save, and the border from its map, so an answer kept from before the turn's start is the
// same as one asked after it.
export const _botIntelCache = new WeakMap<
  TheKeyOfAGameTheBotsKeepTheirMemoryBy,
  { readonly turn: number; readonly by: Partial<Record<number, WhatABotRealmKnows>> }
>();
export function botIntel(input: TheInputAComputerRealmPlansFrom, pi: number): WhatABotRealmKnows {
  let per = _botIntelCache.get(input.theGamesKeyForTheBotsMemory);
  if (per?.turn !== input.turn) {
    per = { turn: input.turn, by: {} };
    _botIntelCache.set(input.theGamesKeyForTheBotsMemory, per);
  }
  const knownAlready = per.by[pi];
  if (knownAlready) return knownAlready;
  // two of the three sets its sight comes from are its view's: the world as the last turn ended, which its
  // last report was built from; the owned in the map's order, the occupied in its heroes' order.
  // another realm's view it doesn't see: it knows nothing of that realm's sight (R-043)
  const view = theViewARealmShowsTheComputerRealm(input, pi);
  const owned = new Set<number>(),
    occupied = new Set<number>();
  view?.provinces.forEach((p) => {
    if (view.sight.owned.has(p.id)) owned.add(p.id);
  });
  view?.sight.heroThere.forEach((id) => {
    if (asItsGuardReadsIt(id) != null) occupied.add(id);
  });
  // the spied set too: the provinces its spies saw last turn, which its last report lists
  const spied = new Set(view?.sight.spied ?? []);
  const sight = theProvincesInSightNow({ owned, heroesThere: occupied, spied });
  // its border from its view too: the provinces its map draws as bordering (R-237: next to land it owns, or
  // next to a province it spied; not those beside a hero of its own beyond its land), in the map's order, but those in
  // sight; and the province where the rival its Clairvoyance watched last turn stands, which its map shows as it is now
  const border = new Set<number>();
  if (view) {
    view.provinces.forEach((p) => {
      if ((p.seen.nextToOwned || p.seen.nextToSpied) && !sight.has(p.id)) border.add(p.id);
    });
    const watchedAt = view.watchedByClairvoyance?.location;
    if (watchedAt != null && !sight.has(watchedAt)) border.add(watchedAt);
    // and the provinces of a realm at war with it and its ally whose garrison its ally's sight shows it (R-276), as its
    // view lists them: there it weighs the garrison and the heroes its view shows, not a guess (after the border, which
    // they don't widen)
    view.provinces.forEach((p) => {
      if (p.seen.itsAllySeesTheGarrison === true) {
        sight.add(p.id);
        border.delete(p.id);
      }
    });
  }
  // the provinces it remembers, those it has visited and its grave lore are its view's: its own record in the
  // world the last turn ended with
  const itsRecord = view?.me;
  const mem = itsRecord?._provMemory ?? {};
  const remembered = new Set<number>();
  Object.keys(mem).forEach((k) => {
    const n = +k;
    if (!isNaN(n)) remembered.add(n);
  });
  const visited = new Set(view?.sight.visited ?? []);
  visited.forEach((id) => remembered.add(id));
  const known = new Set([...sight, ...border, ...remembered]);
  const o: WhatABotRealmKnows = {
    owned,
    occupied,
    spied,
    sight,
    border,
    remembered,
    visited,
    known,
    mem,
    graves: itsRecord?._graveIntel ?? {},
  };
  per.by[pi] = o;
  return o;
}
// Live forces in this province are visible to the realm. botSees, botScouted and botKnows read botIntel's sets, its
// view's.
/** R-043: whether another realm's hero the computer realm sees leads companies, as its report's band shows him (one
 *  it doesn't see: no). */
export function whetherAHeroItSeesLeadsCompanies(input: TheInputAComputerRealmPlansFrom, e: Character): boolean {
  const view = input.view();
  const seen = view.heroesItSees.find((x) => x.id === e.id);
  return seen?.armyBand != null && seen.armyBand !== armySizeBand(0);
}
/** R-043: hero `heroId`'s name as the computer realm knows it: as its note of him gives it (`noted`), else as its view
 *  shows him (the heroes it sees, those beside its own), else as its record of the heroes it has met names him; null
 *  where it knows none, so no order names him. */
export function theNameOfAHeroAsTheRealmKnowsIt(
  input: TheInputAComputerRealmPlansFrom,
  heroId: number,
  noted: unknown,
): string | null {
  if (typeof noted === 'string' && noted) return noted;
  const view = input.view();
  const shown =
    view.heroesItSees.find((h) => h.id === heroId)?.name ??
    view.heroesBesideItsOwn.find((h) => h.id === heroId)?.name ??
    view.me.seenCharIntel?.[String(heroId)]?.name;
  return typeof shown === 'string' && shown ? shown : null;
}
/** R-043: what hiring wanderer `h`, whom the computer realm sees, would cost it, as its report's list of the heroes it
 *  sees names the wage (null: he won't serve it, or it doesn't see him). */
export function theWageOfAWandererItSees(input: TheInputAComputerRealmPlansFrom, h: Character): number | null {
  return input.view().heroesItSees.find((x) => x.id === h.id)?.hireWage ?? null;
}
export function botSees(input: TheInputAComputerRealmPlansFrom, pi: number, provId: number | null | undefined) {
  return provId != null && botIntel(input, pi).sight.has(provId);
}
// Current terrain / owner / tax are visible (sight or border) — but NOT the forces standing there.
export function botScouted(input: TheInputAComputerRealmPlansFrom, pi: number, provId: number | null | undefined) {
  const I = botIntel(input, pi);
  return provId != null && (I.sight.has(provId) || I.border.has(provId));
}
// The realm has seen this ground at some point and may reason about it at all.
export function botKnows(input: TheInputAComputerRealmPlansFrom, provId: number | null | undefined) {
  const pi = input.seat;
  return provId != null && botIntel(input, pi).known.has(provId);
}
/** Whether the realm has word that this hero has fallen (R-043), as its report's dead it knows of give it:
 *  from its view where the turn kept the world aside, every grave that list holds (its own fallen, the dead
 *  it has known of, those its heroes saw die in the turn just played, and the graves in its sight); elsewhere, his id
 *  among its known dead while his grave still lies in the graveyard. A hero back from the dead has no grave, so the
 *  report no longer shows him dead. A hero who died out of its sight is still alive to it, and its note on him stands
 *  until it learns of his death or the note grows too old. */
export function theRealmHasWordThatTheHeroFell(input: TheInputAComputerRealmPlansFrom, heroId: number) {
  return input.view().theDeadItKnowsOf.some((grave) => grave.id === heroId);
}
type TheViewARealmPlansFrom = NonNullable<ReturnType<typeof theViewAComputerRealmPlansFrom>>;
/** Where each rival hero its view shows stands, by his id: the heroes it sees by the map's sight rule (`heroesItSees`, the
 *  report's sightings), worked out once a view. */
const theRivalHeroesAViewShows = new WeakMap<TheViewARealmPlansFrom, ReadonlyMap<number, number>>();
function whereTheViewShowsTheRivalHeroes(view: TheViewARealmPlansFrom): ReadonlyMap<number, number> {
  const known = theRivalHeroesAViewShows.get(view);
  if (known) return known;
  const where = new Map<number, number>();
  for (const h of view.heroesItSees) if (h.id != null) where.set(h.id, h.location);
  theRivalHeroesAViewShows.set(view, where);
  return where;
}
// One rule for "can this realm see that character", shared with the human report, read as the realm's last report
// read it (R-043). Its own heroes always; another's, from its view where the turn kept the world: seen only
// where the view shows him standing, by the map's sight rule the report's sightings ask, on the world as the last turn
// ended. The view holds no Spy-stealth stamp, nor does the saved game (R-448: a
// maintainer's answer keeps it so): both answer alike, so no read stays for it. The rule asks the true land, never a land an illusion
// shows, so an illusion changes nothing here. A rival its Clairvoyance watched last turn is seen wherever the view
// draws him, through any cloak, as its report drew him, though the turn's start has cleared the watch in the saved
// game. Its own war of this turn is laid over its view, so a rival of a realm it broke with this turn is
// seen as an enemy's hero is seen.
// The view is made from the world as the turn loaded it, with an Invisibility cast in the turn just played carried into
// the report's turn, so a hero cloaked last turn is hidden here as the report hides him.
export function botSeesChar(input: TheInputAComputerRealmPlansFrom, pi: number, c: Character | null | undefined) {
  if (!c?.alive) return false;
  if (c.player === pi) return true;
  // as its view shows him; another realm's sight it doesn't see (R-043)
  const view = theViewARealmShowsTheComputerRealm(input, pi);
  return view != null && whereTheViewShowsTheRivalHeroes(view).get(c.id) === c.location;
}
/** A skill sheet with every skill at nothing: the aptitudes of a hero the realm sees only through its view (no report
 *  shows another's aptitudes, and no reckoning of the bots reads them). */
function noAptitudes(): Character['aptitude'] {
  return {
    melee: 0,
    archery: 0,
    tactical: 0,
    march: 0,
    naval: 0,
    sage: 0,
    spy: 0,
    thief: 0,
    druid: 0,
    explorer: 0,
    white: 0,
    psychic: 0,
    illusory: 0,
    elemental: 0,
    necromancy: 0,
  };
}
/** The number of companies the realm reckons a host at from the band its report names (the band's middle, as
 *  theCompaniesTheBandOfAHostOfThisSizeIsReckonedAt reckons a host of that band); none for the band of no host. */
function theCompaniesTheBandNamedIsReckonedAt(band: string): number {
  const theLastBandsLeast = THE_MOST_UNITS_EACH_BAND_OF_AN_ARMYS_SIZE_NAMES.aLargeHost + 1;
  for (let n = 1; n <= theLastBandsLeast; n++)
    if (armySizeBand(n) === band) return theCompaniesTheBandOfAHostOfThisSizeIsReckonedAt(n);
  return 0;
}
/** A company the realm reckons with but can't make out, as a hero's host holds one in the bots' copy of him. */
function aCompanyItCannotMakeOut(): Character['armies'][number] {
  return {
    type: A_COMPANY_THE_REALM_CANNOT_MAKE_OUT.type,
    quality: A_COMPANY_THE_REALM_CANNOT_MAKE_OUT.quality ?? 'Average',
    race: '',
    unitName: '',
  };
}
/** R-043: the companies of the host of a hero realm `pi` sees, as its view shows them, as
 *  theCompaniesOfAHostAsTheRealmSeesThem reckons a host: in a province its spies saw, as its province intelligence lists
 *  them (kind, quality and name, no race); else as its spies' record of him gives them; else, a chieftain's on land it
 *  has visited and doesn't hold, as many as its report counts, each a company it can't make out; else (its own land
 *  too: R-507) the band's reckoning. A list its view doesn't give falls to the next. */
function theCompaniesOfAHeroItSeesAsItsViewShowsThem(
  input: TheInputAComputerRealmPlansFrom,
  pi: number,
  view: TheViewARealmPlansFrom,
  seen: AHerosListingAsTheSaveChecksIt,
): Character['armies'] {
  if (!seen.leadsArmies) return [];
  const I = botIntel(input, pi);
  const there = theProvinceInTheRealmsView(input, pi, seen.location);
  if (I.spied.has(seen.location)) {
    const listed = there?.heroesInItsProvinceIntelligence?.find((h) => h.id === seen.id)?.armies;
    if (listed?.length)
      return listed.flatMap((a) =>
        a.type ? [{ type: a.type, quality: a.quality ?? '', race: '', unitName: a.unitName ?? '' }] : [],
      );
  }
  const asTheySawThem = theCompaniesARealmsSpiesSawOfAHero(input, pi, { id: seen.id, player: seen.player ?? null });
  if (asTheySawThem)
    return asTheySawThem.map((a) => ({ type: a.type, quality: a.quality ?? '', race: '', unitName: '' }));
  const counted = I.owned.has(seen.location)
    ? undefined // in its own land too, its view gives a rival host's band, never the count (R-507)
    : seen.player == null && seen.isNeutralGuard && I.visited.has(seen.location) && there?.neutralGuard?.leader
      ? there.neutralGuard.armyCount
      : undefined;
  return Array.from(
    { length: counted ?? theCompaniesTheBandNamedIsReckonedAt(seen.armyBand) },
    aCompanyItCannotMakeOut,
  );
}
/** The bots' copy of each hero a view shows, by his id, made once a view. */
const theHeroesAsAViewShowsThem = new WeakMap<TheViewARealmPlansFrom, Map<number, Character>>();
/** R-043: another realm's hero, or one of no realm, whom realm `pi` sees, as a hero's record made only of
 *  what its view gives: his name, crown, realm, place and whether he guards it, as its sightings list him; his race
 *  and creed where its report shows them (a hero of no realm's own; another realm's as its record of the heroes it has
 *  met names them, else none); his temper where the sightings name it (a hero of no realm), else none; his skills as
 *  its spies told them or its view shows them (else the assumed profile); the things its spies' record names; the hit
 *  points the Charm card shows, else the assumed ones; his host's companies as its report shows them; and nothing it
 *  can't see (no aptitudes, wage, plan or marks). The bots read him as they read a hero's record, so a reckoning reads
 *  no more of him than the realm knows. Made once a view, and never written to (botAssumedChar copies it). */
function theHeroAsTheRealmSeesHim(
  input: TheInputAComputerRealmPlansFrom,
  pi: number,
  view: TheViewARealmPlansFrom,
  seen: AHerosListingAsTheSaveChecksIt,
): Character {
  let made = theHeroesAsAViewShowsThem.get(view);
  if (!made) {
    made = new Map();
    theHeroesAsAViewShowsThem.set(view, made);
  }
  const known = made.get(seen.id);
  if (known) return known;
  const player = seen.player ?? null;
  const asNoted = player == null ? undefined : view.me.seenCharIntel?.[String(seen.id)];
  const theHero = { id: seen.id, player, location: seen.location, _isNeutralGuard: seen.isNeutralGuard || undefined };
  const skills = botKnownSkills(input, pi, theHero);
  const beside = view.heroesBesideItsOwn.find((h) => h.id === seen.id);
  const theHitPoints = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.rivalsSkills.theHitPointsTheBotsAssumeOfARivalsHero;
  const hero: Character = {
    id: seen.id,
    name: seen.name ?? '',
    isKing: !!seen.isKing,
    player,
    race: (player == null ? seen.race : asNoted?.race) ?? '',
    alignment: (player == null ? seen.alignment : asNoted?.alignment) ?? '',
    temper: seen.temper ?? '',
    hp: beside?.hp ?? theHitPoints,
    maxHp: beside?.maxHp ?? theHitPoints,
    skills: { ...(skills ?? BOT_ASSUMED_SKILLS) },
    aptitude: noAptitudes(),
    armies: theCompaniesOfAHeroItSeesAsItsViewShowsThem(input, pi, view, seen),
    items: theItemsTheBotsKnowARivalsHeroCarries(input, pi, theHero),
    location: seen.location,
    alive: true,
    merits: 0,
    taxBonus: 0,
    pay: 0,
    spellsUsedThisTurn: [],
    locationName: theProvinceInTheRealmsView(input, pi, seen.location)?.name ?? '',
    ...(seen.isNeutralGuard ? { _isNeutralGuard: true } : {}),
  };
  made.set(seen.id, hero);
  return hero;
}
/** A hero as a view lists him, with his id, realm and place as the saved state's schema checks them. */
type AHerosListingAsTheSaveChecksIt = OtherHeroAsSeen & {
  id: CharacterId;
  player: RealmIndex | null | undefined;
  location: ProvinceId;
};
/** Whether a hero as a view lists him names his id, his realm (or none) and his place as the saved state's schema
 *  checks each (`CharacterIdSchema`, `RealmIndexSchema`, `ProvinceIdSchema`: a finite number; the brand is a type
 *  only). */
function itsListingNamesHisId(h: OtherHeroAsSeen): h is AHerosListingAsTheSaveChecksIt {
  return (
    h.id != null &&
    Number.isFinite(h.id) &&
    Number.isFinite(h.location) &&
    (h.player == null || Number.isFinite(h.player))
  );
}
/** R-043: every hero of another realm, or of none, whom realm `pi` sees, as its view shows him (the map's
 *  sight rule: its report's sightings, botSeesChar's rule), each as theHeroAsTheRealmSeesHim makes him, in the
 *  world's order; none where no view is kept for a realm not planning. */
export function botTheHeroesItSeesAsItsViewShowsThem(input: TheInputAComputerRealmPlansFrom, pi: number): Character[] {
  const view = theViewARealmShowsTheComputerRealm(input, pi);
  if (!view) return [];
  // (a hero held captive is no hero to strike or fear: Ransom)
  return view.heroesItSees
    .filter(itsListingNamesHisId)
    .filter((h) => h.heldCaptive !== true)
    .map((h) => theHeroAsTheRealmSeesHim(input, pi, view, h));
}
/** R-043: rival hero `heroId` as the computer realm's view shows him (theHeroAsTheRealmSeesHim), or undefined
 *  where it doesn't see him. */
export function botTheHeroAsItsViewShowsHim(input: TheInputAComputerRealmPlansFrom, heroId: number) {
  const view = input.view();
  const seen = view.heroesItSees.find((h) => h.id === heroId);
  return seen && itsListingNamesHisId(seen) && seen.heldCaptive !== true
    ? theHeroAsTheRealmSeesHim(input, input.seat, view, seen)
    : undefined;
}
/** Realm `pi`'s own living heroes: the input's, for the realm planning; another's as its view holds them. */
function theOwnLivingHeroesOf(input: TheInputAComputerRealmPlansFrom, pi: number): readonly Character[] {
  if (pi === input.seat) return input.heroes();
  return theViewARealmShowsTheComputerRealm(input, pi)?.ownHeroes.filter((c) => c.alive) ?? [];
}
// Every hero standing in `prov` that this realm may account for (R-043): its own always, whole; another's, or
// one of no realm, where its view shows him standing (botSeesChar's rule), as its view shows him
// (theHeroAsTheRealmSeesHim: his companies as its report shows them), in the order of their ids.
export function botVisibleCharsIn(
  input: TheInputAComputerRealmPlansFrom,
  pi: number,
  prov: AProvinceTheBotsNameByItsId | null | undefined,
): Character[] {
  if (!prov) return [];
  const itsOwn = theOwnLivingHeroesOf(input, pi).filter((c) => c.location === prov.id);
  const others = botTheHeroesItSeesAsItsViewShowsThem(input, pi).filter((c) => c.location === prov.id);
  return [...itsOwn, ...others].sort((a, b) => a.id - b.id);
}
/** The province as realm `pi`'s view of the world it plans from shows it, or undefined for a realm other than
 *  the one planning, whose view the input doesn't hold. */
function theProvinceInTheRealmsView(input: TheInputAComputerRealmPlansFrom, pi: number, provId: number) {
  const seen = theViewARealmShowsTheComputerRealm(input, pi)?.provinces[provId];
  return seen?.id === provId ? seen : undefined;
}
/** R-043: province `provId` as the computer realm's view lists it (all its report shows of it), or undefined
 *  for no province of that id. */
export function botTheProvinceAsItsViewListsIt(
  input: TheInputAComputerRealmPlansFrom,
  provId: number | null | undefined,
) {
  return provId == null ? undefined : theProvinceInTheRealmsView(input, input.seat, provId);
}
/** R-043: whether realm `pi`'s order forms give province `provId`'s land and wealth though it neither sees it
 *  now nor has visited it: it lies next to land it holds or has visited (its view's `nextToOwnedOrVisited`). Never for a
 *  realm whose view the input doesn't hold. */
function itsOrderFormsGiveTheLandBeside(input: TheInputAComputerRealmPlansFrom, pi: number, provId: number): boolean {
  return theProvinceInTheRealmsView(input, pi, provId)?.seen.nextToOwnedOrVisited === true;
}
/** A province's land, holder, wealth and levies as realm `pi` sees them now, from its view (the world the last turn
 *  ended with): each as the view gives it, else as its memory last saw it, as the report draws a province beside only a
 *  hero of its own; the holder undefined where neither gives one; nothing for a province its view doesn't
 *  list. */
export function theProvinceAsTheRealmSeesItNow(
  input: TheInputAComputerRealmPlansFrom,
  pi: number,
  prov: AProvinceTheBotsNameByItsId,
) {
  const seen = theProvinceInTheRealmsView(input, pi, prov.id);
  if (!seen) return { terrain: null, owner: undefined, tax: 0, armyTypes: [] };
  const lastSeen = seen.remembered;
  // its land as it looks to the realm, as its map, report and order forms give it (R-141: an Illusory Terrain another
  // realm cast shows its false land; its own land as it is, as its map shows it), else as its memory last saw it
  // (R-043)
  return {
    terrain: (seen.seen.owned ? seen.terrain : seen.terrainAsItLooks) ?? seen.terrain ?? lastSeen?.terrain ?? null,
    owner: seen.owner !== undefined ? seen.owner : lastSeen?.owner,
    tax: seen.tax ?? lastSeen?.tax ?? 0,
    armyTypes: asItsGuardReadsIt(seen.armyTypes ?? lastSeen?.armyTypes) ?? [],
  };
}
// The province as this realm believes it to be: live when scouted, else the remembered snapshot,
// else null (never seen — must not be reasoned about). A province it has visited, where the turn kept the world: its
// holder, wealth and levies as its view gives them now, as its report and order forms give them, not as its
// memory last saw them; still not live (it doesn't see who stands there).
export function botBelief(
  input: TheInputAComputerRealmPlansFrom,
  pi: number,
  prov: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
) {
  if (!prov) return null;
  const scouted = botScouted(input, pi, prov.id);
  if (scouted || (botIntel(input, pi).visited.has(prov.id) && theViewARealmShowsTheComputerRealm(input, pi))) {
    const now = theProvinceAsTheRealmSeesItNow(input, pi, prov);
    return {
      id: prov.id,
      row: prov.row,
      col: prov.col,
      terrain: now.terrain,
      owner: now.owner,
      tax: now.tax,
      armyTypes: now.armyTypes,
      live: scouted,
    };
  }
  const m = botIntel(input, pi).mem[prov.id];
  // a province it remembers that lies beside land it holds or has visited: its land, wealth and levies as its order
  // forms give them now, its holder as last seen; one it never saw before stays unknown (no holder to give)
  if (m && itsOrderFormsGiveTheLandBeside(input, pi, prov.id)) {
    const now = theProvinceAsTheRealmSeesItNow(input, pi, prov);
    return {
      id: prov.id,
      row: prov.row,
      col: prov.col,
      terrain: now.terrain,
      owner: now.owner,
      tax: now.tax,
      armyTypes: now.armyTypes,
      live: false,
    };
  }
  if (m)
    return {
      id: prov.id,
      row: prov.row,
      col: prov.col,
      terrain: m.terrain,
      owner: m.owner,
      tax: m.tax,
      armyTypes: asItsGuardReadsIt(m.armyTypes) ?? [],
      live: false,
    };
  return null;
}
// The map as the realm's own view gives it (R-043), for the bots' routes: each province's land or sea and its holder.
// Live where the realm sees it now or it lies at its border (beside the realm's land the report shows it live; beside
// only a hero of its, the report draws it from memory, the same unless its holder changed after the last snapshot);
// the snapshot its memory keeps where it remembers it; a province it has visited, live (its order forms give the land,
// and the view gives its holder); a
// province it remembers beside land it holds or has visited, its land as its order forms give it and its holder as
// last seen. Never seen: `terrain` null and `owner` undefined, a blank
// the routes don't cross. Built once a realm a turn, as botIntel is.
// The land is as it looks to the realm: an Illusory Terrain another realm cast shows its false land (R-141).
export interface AProvinceOnTheRealmsMap {
  readonly terrain: string | null;
  /** The holder as the map shows it: null for land no one holds, undefined where never seen. */
  readonly owner: number | null | undefined;
}
const theRealmsMapsThisTurn = new WeakMap<
  TheKeyOfAGameTheBotsKeepTheirMemoryBy,
  { readonly turn: number; readonly by: Partial<Record<number, readonly (AProvinceOnTheRealmsMap | undefined)[]>> }
>();
export function botMapAsKnown(
  input: TheInputAComputerRealmPlansFrom,
  pi: number,
): readonly (AProvinceOnTheRealmsMap | undefined)[] {
  let per = theRealmsMapsThisTurn.get(input.theGamesKeyForTheBotsMemory);
  if (per?.turn !== input.turn) {
    per = { turn: input.turn, by: {} };
    theRealmsMapsThisTurn.set(input.theGamesKeyForTheBotsMemory, per);
  }
  const drawnAlready = per.by[pi];
  if (drawnAlready) return drawnAlready;
  const I = botIntel(input, pi);
  const theWorldWasKept = theViewARealmShowsTheComputerRealm(input, pi) != null;
  const map: (AProvinceOnTheRealmsMap | undefined)[] = [];
  for (const p of botTheProvincesOnTheMap(input)) {
    const m = I.mem[p.id];
    // a province it has visited: live where the turn kept the world (the view gives its holder now)
    if (I.sight.has(p.id) || I.border.has(p.id) || (I.visited.has(p.id) && (!m || theWorldWasKept))) {
      const now = theProvinceAsTheRealmSeesItNow(input, pi, p);
      map[p.id] = { terrain: now.terrain, owner: now.owner };
    } else if (m && itsOrderFormsGiveTheLandBeside(input, pi, p.id)) {
      // remembered, and beside land it holds or has visited: its land as its order forms give it, its holder as last
      // seen. One it never saw stays a blank, as the player's map draws an unknown hex: its order forms give
      // the land but no holder, and the map's readers take a holder of none for land no realm holds.
      map[p.id] = { terrain: theProvinceAsTheRealmSeesItNow(input, pi, p).terrain, owner: m.owner };
    } else map[p.id] = m ? { terrain: m.terrain, owner: m.owner } : { terrain: null, owner: undefined };
  }
  per.by[pi] = map;
  return map;
}
/** R-043: province `prov`'s wealth as realm `pi`'s picture of it holds it (botBelief: seen now, else
 *  as its memory last saw it; none where it never saw it). */
export function botTheWealthItKnowsOf(
  input: TheInputAComputerRealmPlansFrom,
  prov: AProvinceTheBotsNameByItsIdAndPlace,
): number {
  const pi = input.seat;
  return Number(botBelief(input, pi, prov)?.tax) || 0;
}
/** R-043: who holds province `prov` as realm `pi`'s map shows it: as its view gives it, else as its
 *  memory last saw it; undefined where it never saw it. */
export function botTheHolderAsItsMapShows(
  input: TheInputAComputerRealmPlansFrom,
  prov: AProvinceTheBotsNameByItsId,
): number | null | undefined {
  const pi = input.seat;
  return botMapAsKnown(input, pi)[prov.id]?.owner;
}
/** R-043: how many companies stand garrisoned in province `prov` as realm `pi`'s view lists them, as its order
 *  forms do: in a province of its own, one it has visited, one where a hero of its own stands or one its spies saw last
 *  turn; none where its view lists no garrison. */
export function botTheCompaniesGarrisonedAsItsViewListsThem(
  input: TheInputAComputerRealmPlansFrom,
  prov: AProvinceTheBotsNameByItsId,
): number {
  const pi = input.seat;
  return theProvinceInTheRealmsView(input, pi, prov.id)?.garrison?.length ?? 0;
}
/** R-043: who holds province `provId` for a march or a border, given the holder realm `pi`'s map shows
 *  (`onItsMap`): the realm itself only where its view lists the province among its own, as its report lists them; a
 *  province its map remembers as its own but its view no longer lists has no holder the realm knows of (open land);
 *  any other holder as its map shows it. A province it has visited needs no case of its own: its map gives the holder
 *  its view names, so it is never remembered as the realm's own once lost. For a realm other than the one
 *  planning, whose view the input doesn't hold, the holder its map shows. */
export function botTheHolderWithItsOwnLandAsItsViewListsIt(
  input: TheInputAComputerRealmPlansFrom,
  pi: number,
  provId: number,
  onItsMap: number | null | undefined,
): number | null | undefined {
  const view = theViewARealmShowsTheComputerRealm(input, pi);
  if (!view) return onItsMap;
  if (view.sight.owned.has(provId)) return pi;
  return onItsMap === pi ? null : onItsMap;
}
/** R-043: the race of province `prov` (a sea's: its beasts') as realm `pi`'s map shows it: on its map
 *  now, else as its memory last saw it; none where it shows none. */
export function botTheRaceOfAProvinceAsItsMapShows(
  input: TheInputAComputerRealmPlansFrom,
  prov: AProvinceTheBotsNameByItsId,
): string | null | undefined {
  const view = input.view();
  const seen = view.provinces[prov.id];
  if (seen?.id !== prov.id) return null;
  return seen.race ?? seen.remembered?.race ?? null;
}
/** R-210: whether a computer realm's fleet or airborne column takes unheld sea `prov` as guarded when it
 *  plans its way across it: where its map shows beasts living there (the sea's race, botTheRaceOfAProvinceAsItsMapShows),
 *  on its map now or as its memory last saw it. Open water shows none, so it counts as unguarded, whatever holds it now.
 */
export function botTheSeaShowsBeastsOnItsMap(
  input: TheInputAComputerRealmPlansFrom,
  prov: AProvinceTheBotsNameByItsId,
): boolean {
  return !!botTheRaceOfAProvinceAsItsMapShows(input, prov);
}
/** R-043: whether realm `pi`'s map shows province `provId` as realm `j`'s capital, its crown as the
 *  report draws it (the founding capital, held by its founder): on its map now, else as its memory last saw it. */
export function botTheMapShowsTheCapitalOf(
  input: TheInputAComputerRealmPlansFrom,
  j: number | null | undefined,
  provId: number | null | undefined,
): boolean {
  if (j == null || provId == null) return false;
  const view = input.view();
  const seen = view.provinces[provId];
  if (seen?.id !== provId) return false;
  if (seen.isHomeCapitalOfOwner !== undefined) return seen.isHomeCapitalOfOwner && seen.owner === j;
  const lastSeen = seen.remembered;
  return !!lastSeen && lastSeen.isHomeCapitalOfOwner && lastSeen.owner === j;
}
/** R-043: the province realm `pi`'s map shows crowned as realm `j`'s capital (botTheMapShowsTheCapitalOf),
 *  or null where it shows none. */
export function botTheCapitalOfAsItsMapShows(input: TheInputAComputerRealmPlansFrom, j: number): number | null {
  const view = input.view();
  return view.provinces.find((p) => botTheMapShowsTheCapitalOf(input, j, p.id))?.id ?? null;
}
// Owner as believed (live if scouted, else last seen). `undefined` = never seen this ground.
export function botBelievedOwner(
  input: TheInputAComputerRealmPlansFrom,
  prov: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
) {
  const pi = input.seat;
  const b = botBelief(input, pi, prov);
  return b ? b.owner : undefined;
}
/** R-043: the companies garrisoned in province `prov` as the computer realm's view lists them (botTheCompanies-
 *  GarrisonedAsItsViewListsThem counts them), each as the estimates weigh a unit; none where its view lists none. */
export function botTheGarrisonAsItsViewListsIt(
  input: TheInputAComputerRealmPlansFrom,
  prov: AProvinceTheBotsNameByItsId,
): readonly AUnitAsTheEstimatesWeighIt[] {
  return (theProvinceInTheRealmsView(input, input.seat, prov.id)?.garrison ?? []).flatMap(
    aCompanyAsTheEstimatesWeighIt,
  );
}
/** R-043: the levies province `prov` raises as the computer realm's view gives them (else as its memory last
 *  saw them); none where neither gives them. */
export function botTheLeviesOfAProvinceAsItsViewGivesThem(
  input: TheInputAComputerRealmPlansFrom,
  prov: AProvinceTheBotsNameByItsId,
): readonly string[] | null | undefined {
  const seen = theProvinceInTheRealmsView(input, input.seat, prov.id);
  return asItsGuardReadsIt(seen?.armyTypes ?? seen?.remembered?.armyTypes);
}
/** R-043: province `provId`'s name as the computer realm's view gives it (none where it gives none). */
export function botTheNameOfAProvinceAsItsViewGivesIt(
  input: TheInputAComputerRealmPlansFrom,
  provId: number,
): string | null | undefined {
  return theProvinceInTheRealmsView(input, input.seat, provId)?.name;
}
/** A company of a garrison as the realm's view lists it (its type, quality, race and whether it is of the risen dead,
 *  as its order forms give them), as the estimates weigh a unit; none where the view gives no type. */
function aCompanyAsTheEstimatesWeighIt(a: ArmyAsSeen): AUnitAnEstimateWeighs[] {
  return a.type ? [{ type: a.type, quality: a.quality, race: a.race, _isSkeletal: a._isSkeletal ?? undefined }] : [];
}
// A GUESS at a province's defending strength when the realm cannot see into it. Neutral land is
// read off the wealth band the map shows everyone (the same Rich 3-4 / Prosperous 2-3 / Poor 1-2
// spread the world generator uses), each defender of Creature or Monster land, or of a sea of beasts,
// weighed as the beast its map shows (R-584); a rival's province is guessed from its tax, because a wealthy
// realm garrisons what it values. Deliberately a rough number: a bot marching on unscouted ground
// should be able to be unpleasantly surprised, exactly as a human is.
export function botGuessDefence(
  input: TheInputAComputerRealmPlansFrom,
  pi: number,
  prov: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
) {
  const b = botBelief(input, pi, prov);
  if (!b) return 0;
  const theWeights = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.battleStrength;
  const AVG_UNIT = theWeights.theStrengthOfAUnitTheBotsCantSee; // ≈ an average line unit's base strength
  const I = botIntel(input, pi);
  // GROUND THIS REALM HAS WALKED ON. The human report prints an intelligence line for every VISITED
  // province — "N neutral defenders (composition unknown — Spy this province to reveal)" — and that
  // count is read live every turn. So a bot that has been here knows HOW MANY hold it, never what
  // they are, and prices each at an average unit, or on wild land at the beast its map shows (R-584).
  // the holder as it stands is the view's, which gives it for a visited province
  const holderNow = prov && I.visited.has(prov.id) ? theProvinceAsTheRealmSeesItNow(input, pi, prov).owner : undefined;
  if (prov && I.visited.has(prov.id) && (holderNow == null || holderNow === b.owner)) {
    if (b.owner == null)
      return (
        botTheGuardsTheReportCounts(input, pi, prov) *
        theStrengthOfADefenderOfUnclaimedLandItCantSee(input, pi, prov, b) *
        BOT_DEF_BONUS
      );
    // A rival's province it has visited: its order forms list the companies garrisoned there, so they are weighed as a
    // garrison in sight is, not guessed from the wealth band (R-043). The rival's heroes there it doesn't see.
    // Where its view lists no garrison there, the guess below.
    const garrison = b.owner !== pi ? theProvinceInTheRealmsView(input, pi, prov.id)?.garrison : undefined;
    if (garrison)
      return (
        botBattleForce(input, null, garrison.flatMap(aCompanyAsTheEstimatesWeighIt), b.terrain ?? '', {
          defending: true,
          ownerPi: b.owner,
          theOwnerOfTheProvinceItDefends: b.owner,
          theProvinceItDefends: prov.id,
          viewerPi: pi,
          theRealmItFights: pi,
        }) * BOT_DEF_BONUS
      );
  }
  // Otherwise: the wealth band, which is public on the map to anyone who can see the hex at all
  // (Rich 3-4 / Prosperous 2-3 / Poor 1-2 defenders is how the world was stocked). A rival's own
  // province is assumed a shade more heavily held than neutral ground of the same wealth.
  const tax = b.tax || 0;
  // the middle of the band the world deals its neutral defenders in (neutralDefBand: Rich 3-4, Prosperous 2-3, Poor 1-2)
  const units = theMiddleOfTheGarrisonBand(tax);
  const owned = b.owner != null && b.owner !== pi;
  if (b.owner == null)
    return units * theStrengthOfADefenderOfUnclaimedLandItCantSee(input, pi, prov, b) * BOT_DEF_BONUS;
  return (
    units * AVG_UNIT * (owned ? theWeights.theFactorTheBotsGuessARivalsProvinceHeldMoreHeavilyBy : 1) * BOT_DEF_BONUS
  );
}
/** The maintainer's answer of 31 December 2026 (R-584, within R-043): what a defender the realm cannot see is reckoned at, of land
 *  no realm holds. A player knows Creature and Monster land, and a sea of beasts, start with defenders of their beast
 *  (R-521), and the map shows the beast (the land's race, one of the wild's) and the one unit the land raises. So such a
 *  defender is a company of that unit of average quality, defending on that land with no commander; a people's land's
 *  is the average unit. The weight says how far the beast counts (1 wholly, 0 not at all). */
function theStrengthOfADefenderOfUnclaimedLandItCantSee(
  input: TheInputAComputerRealmPlansFrom,
  pi: number,
  prov: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
  itsBelief: {
    readonly terrain?: string | null | undefined;
    readonly armyTypes?: readonly string[] | null | undefined;
  },
): number {
  const theWeights = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.battleStrength;
  const theAverageUnit = theWeights.theStrengthOfAUnitTheBotsCantSee;
  const theShare = theWeights.theShareOfItsBeastsStrengthADefenderOfWildLandItCantSeeIsReckonedAt;
  const seen = prov ? theProvinceInTheRealmsView(input, pi, prov.id) : undefined;
  const itsBeast = (itsBelief.armyTypes ?? [])[0];
  if (!(theShare > 0) || !itsBeast || !isTheRaceOneOfTheWildsSubRaces(seen?.race ?? seen?.remembered?.race))
    return theAverageUnit;
  const theBeast = botBattleForce(input, null, [{ type: itsBeast, quality: 'Average' }], itsBelief.terrain ?? '', {
    defending: true,
  });
  return theAverageUnit + theShare * (theBeast - theAverageUnit);
}
/** R-043: how many companies guard province `prov` as realm `pi`'s report counts them: its view's count of the
 *  guard's (the chieftain's companies, else the province's own defenders), given for a province it holds or has
 *  visited; none where the view gives no guard (and none for another realm, whose view it doesn't see). */
export function botTheGuardsTheReportCounts(
  input: TheInputAComputerRealmPlansFrom,
  pi: number,
  prov: AProvinceTheBotsNameByItsId,
) {
  return theProvinceInTheRealmsView(input, pi, prov.id)?.neutralGuard?.armyCount ?? 0;
}
// The features its map shows: an undiscovered lair is not on this realm's map at all.
// The view's own list: those it discovered, those its exploring revealed and every ritual site on land
// it holds, as its report lists them.
/** R-043: a feature of a province as the bots know it, from the realm's view (the lair list of its report): its name,
 *  whether it is cleared or a ritual site, its guardian's power band (null: no guardian), its tier, the odds Hunting
 *  Rumours last told the realm of a hero of its own against it, and whether the realm has picked its hoard clean. */
export interface AFeatureAsTheBotsKnowIt {
  readonly name: string;
  readonly cleared: boolean;
  readonly ritualSite: boolean;
  /** A barrow (R-333): no guardian, nothing to search. */
  readonly barrow: boolean;
  readonly monster: { readonly power: string } | null;
  readonly tier: string | null;
  readonly rumourOdds: {
    readonly turn: number;
    readonly charId: number;
    readonly band: number;
    readonly rating: number;
  } | null;
  readonly pickedClean: boolean;
}
/** The features of province `prov` (named by its id) realm `pi`'s map shows, as its view lists them, each with its
 *  place among the province's features. */
export function botKnownFeaturesAndTheirPlaces(
  input: TheInputAComputerRealmPlansFrom,
  pi: number,
  prov: AProvinceTheBotsNameByItsId | null | undefined,
): { readonly f: AFeatureAsTheBotsKnowIt; readonly li: number }[] {
  if (!prov) return [];
  const seen = theProvinceInTheRealmsView(input, pi, prov.id);
  if (seen)
    return seen.features.map((k) => ({
      f: {
        name: k.name ?? '',
        cleared: !!k.cleared,
        ritualSite: !!k.ritualSite,
        barrow: !!k.barrow,
        monster: k.guarded ? { power: k.monsterPower ?? '' } : null,
        tier: k.tier ?? null,
        rumourOdds: k.rumourOddsItWasTold,
        pickedClean: k.pickedCleanByItsRealm,
      },
      li: k.index,
    }));
  return [];
}
export function botKnownFeatures(
  input: TheInputAComputerRealmPlansFrom,
  prov: AProvinceTheBotsNameByItsId | null | undefined,
) {
  return botKnownFeaturesAndTheirPlaces(input, input.seat, prov).map((k) => k.f);
}
// Does this realm know battlefield graves lie here? Reads the very record the report's "Graveyards
// Known" section is built from, so a bot needs a necromancer on the ground exactly as a player
// does.
export function botKnowsGraves(input: TheInputAComputerRealmPlansFrom, provId: number | null | undefined) {
  const pi = input.seat;
  const g = asItsGuardReadsIt(botIntel(input, pi).graves);
  return !!(g && provId != null && g[provId]);
}
/** R-043: whether realm `pi` knows of graves in province `prov`: by its grave lore, as its report shows them. */
export function botKnowsOfGravesHere(input: TheInputAComputerRealmPlansFrom, prov: AProvinceTheBotsNameByItsId) {
  return botKnowsGraves(input, prov.id);
}
/** R-043: how many of the dead the realm's grave lore counted in a province, as its report's Graveyards Known
 *  lists them; null where the lore holds no count there (graves only sensed, or none known). */
export function botTheGravesTheLoreCounted(input: TheInputAComputerRealmPlansFrom, provId: number | null | undefined) {
  const pi = input.seat;
  const g = asItsGuardReadsIt(botIntel(input, pi).graves);
  const detail = g && provId != null ? g[provId]?.detail : null;
  return detail ? detail.reduce((n, d) => n + d.n, 0) : null;
}
// ══ HONEST KNOWLEDGE OF RIVAL CHARACTERS (Sept 2026, a maintainer / review II A5) ════
// The engine keeps what a realm's spies learned about a character in p._spiedHeroSkills[id] (skills + turn).
// A bot reads a rival's skills only from there (for a limited number of turns); otherwise it plans against an
// ASSUMED profile — a general, a duellist and a school's caster at the weights' defaults — as a human
// would guess from the report's silence. Spies therefore spy on generals and hunters' marks first.
// Each number is the weights of the seat in play, `rivalsSkills`, by name.
export const BOT_ASSUMED_SKILLS = {
  get melee() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.rivalsSkills.theMeleeTheBotsAssumeOfARivalsHeroByDefault;
  },
  get archery() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.rivalsSkills.theArcheryTheBotsAssumeOfARivalsHeroByDefault;
  },
  get tactical() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.rivalsSkills.theTacticalTheBotsAssumeOfARivalsHeroByDefault;
  },
  get elemental() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.rivalsSkills.theElementalTheBotsAssumeOfARivalsHeroByDefault;
  },
};
/** The skills realm `pi`'s bots know of a hero: from its own record in its view of the world it plans from;
 *  none from a realm whose view the input doesn't hold. A hero of no realm, as its view shows him. */
export function botKnownSkills(
  input: TheInputAComputerRealmPlansFrom,
  pi: number,
  e: AHeroWhoseSkillsAreKnown | null | undefined,
): Readonly<Partial<Record<string, number>>> | null {
  const view = theViewARealmShowsTheComputerRealm(input, pi);
  if (view && e && e.player == null) return theSkillsTheViewShowsOfAHeroOfNoRealm(input, view, pi, e);
  return theSkillsARealmHasEarnedOfAHero(view?.me, input.turn, pi, e);
}
/** A sheet of skills as a view holds one it types loosely: each skill's level, where every level is a number. */
function aSheetOfSkills(x: unknown): Readonly<Partial<Record<string, number>>> | null {
  if (typeof x !== 'object' || x === null) return null;
  const entries = Object.entries(x);
  return entries.every((kv): kv is [string, number] => typeof kv[1] === 'number') ? Object.fromEntries(entries) : null;
}
/** R-043: the skills realm `pi`'s view shows of a hero of no realm, as its report gives them. Its spies'
 *  record of him, while it stays known. A chieftain guarding a province: his skills where the realm holds it, else
 *  none (the assumed profile). A wanderer: his whole skills where he stands, unarmed, beside a hero of its own (the
 *  Charm card); else his best skill where it sees him, at the middle of the band its fame is told in; else none. */
function theSkillsTheViewShowsOfAHeroOfNoRealm(
  input: TheInputAComputerRealmPlansFrom,
  view: NonNullable<ReturnType<typeof theViewAComputerRealmPlansFrom>>,
  pi: number,
  e: AHeroWhoseSkillsAreKnown,
): Readonly<Partial<Record<string, number>>> | null {
  const r = theSpyRecordTheBotsReadOfAHeroNotTheirOwn(input, pi, e);
  if (r) return asItsGuardReadsIt(r.skills) ?? {};
  if (e._isNeutralGuard) {
    const there = e.location != null ? view.provinces[e.location] : undefined;
    const leader = there?.id === e.location ? there?.neutralGuard?.leader : undefined;
    return leader?.id === e.id ? aSheetOfSkills(leader?.skills) : null;
  }
  const beside = view.heroesBesideItsOwn.find((h) => h.id === e.id);
  if (beside?.skills) return beside.skills;
  const seen = view.heroesItSees.find((h) => h.id === e.id);
  if (!seen) return null;
  // his best skill as its fame band tells it, read as the band's middle: the report never shows the level
  return seen.topSkill ? { [seen.topSkill.skill]: theLevelTheBotsReadAHerosFameAs(seen.topSkill.level) } : {};
}
/** The record realm `pi`'s spies hold of a hero not its own (another realm's, or of none), from its view of the world
 *  it plans from, while the skills it tells stay known; else none. */
function theSpyRecordTheBotsReadOfAHeroNotTheirOwn(
  input: TheInputAComputerRealmPlansFrom,
  pi: number,
  e: AHeroWhoseSkillsAreKnown | null | undefined,
) {
  if (!e || e.player === pi) return null;
  const itsRecord = theViewARealmShowsTheComputerRealm(input, pi)?.me;
  const r = itsRecord?._spiedHeroSkills?.[String(e.id)];
  if (
    !r ||
    (Number(asItsGuardReadsIt(input.turn)) || 0) - (Number(asItsGuardReadsIt(r.turn)) || 0) >
      THE_MOST_TURNS_AGO_A_REALMS_SPIES_LEARNED_A_RIVAL_HEROS_SKILLS_FOR_THEM_TO_STAY_KNOWN
  )
    return null;
  return r;
}
/** The id of a thing the bots copy out of the treasury for their reckoning: no hero of the world holds it. */
const A_THING_NO_WORLD_HOLDS = -1;
/** The treasury's item of a name (each copy of a row under its own name too), else the row it copies. */
function theTreasurysItemNamed(name: string) {
  const base = _ITEM_ALT_BASE[name];
  return (
    ALL_MAGIC_ITEMS_P.find((it) => it.name === theNameAnItemIsFoundUnder(name)) ??
    (base === undefined ? undefined : ALL_MAGIC_ITEMS_P.find((it) => it.name === base))
  );
}
/** R-043: the things realm `pi`'s bots know a hero not their own carries (another realm's, one of no
 *  realm too): those named in its spies' record of him,
 *  while the skills it tells stay known (each the treasury's item of that name, copied, so the tables say what it
 *  does); else none. A name the treasury doesn't hold is left out: no table tells the realm what that thing does. */
export function theItemsTheBotsKnowARivalsHeroCarries(
  input: TheInputAComputerRealmPlansFrom,
  pi: number,
  e: AHeroWhoseSkillsAreKnown | null | undefined,
) {
  const r = theSpyRecordTheBotsReadOfAHeroNotTheirOwn(input, pi, e);
  if (!r) return [];
  return (r.items ?? []).flatMap((name) => {
    const it = theTreasurysItemNamed(name);
    return it ? [{ ...it, name, id: A_THING_NO_WORLD_HOLDS }] : [];
  });
}
export function botSkillsFor(
  input: TheInputAComputerRealmPlansFrom,
  pi: number,
  e: AHeroWhoseSkillsAreKnown | null | undefined,
) {
  return botKnownSkills(input, pi, e) ?? BOT_ASSUMED_SKILLS;
}
// The strength a commander REALLY brings — every unit discounted by the
// Druid shortfall penalty the engine will apply (same-race rule, Druidic realm, Dragon Taming
// all honoured via druIdPenaltyMult). The bots ask the discoveries' registry's runners, as the
// battles do ("strength: a realm's discoveries let a beast follow without its Druid", and "… weight the lines behind
// the front"), handed the commander's realm (none for a realmless commander).
// R-043: weighed by another realm (`viewerPi`), a rival commander's realm counts as holding the
// discoveries the viewer's realm knows of it: those the Loremaster's board listed, when the viewer's realm holds it
// (aRealmAsTheViewerKnowsItsDiscoveries, above); else none.
/** The commander's realm as the discoveries' runners read it, as the viewer knows it: his own realm's, or any realm's
 *  when no viewer is named; a rival's as the viewer's Loremaster's board listed it; none for a realmless commander. */
function theCommandersRealmAsTheViewerKnowsItsDiscoveries(
  input: TheInputAComputerRealmPlansFrom,
  c: ACommanderAsTheEstimatesReadHim | null | undefined,
  viewerPi: number | null | undefined,
) {
  if (c?.player == null) return null;
  if (viewerPi == null || c.player === viewerPi) return c.player === input.seat ? (input.realm() ?? null) : null;
  return viewerPi === input.seat ? aRealmAsTheComputerRealmKnowsItsDiscoveries(input, c.player) : null;
}
// R-043: weighed by another realm, a rival commander leads with his skills as the viewer's spies last told
// them (else the assumed profile): no report shows a rival hero's Druid. His things are those the spies' record
// names, not those he carries now, and he bears no curse or battle mark (no report shows one); a companion's aura
// doesn't lift him, as no spy's record of him tells of it.
/** A commander as the viewer (the computer realm planning) knows him: his own realm's (or anyone's, with no viewer
 *  named) as he is; a rival's, or one of no realm, with the skills `botSkillsFor` gives, the things the viewer's
 *  spies' record of him names (none without one), and no marks. */
function aCommanderAsTheViewerKnowsHim<C extends ACommanderAsTheEstimatesReadHim>(
  input: TheInputAComputerRealmPlansFrom,
  c: C,
  viewerPi: number | null | undefined,
): C {
  if (viewerPi == null || c.player === viewerPi) return c;
  return {
    ...c,
    race: theRaceOfAHeroAsTheViewerKnowsIt(input, c, viewerPi),
    alignment: theAlignmentOfAHeroAsTheViewerKnowsIt(input, c, viewerPi),
    skills: { ...(botKnownSkills(input, viewerPi, c) ?? BOT_ASSUMED_SKILLS) },
    items: theItemsTheBotsKnowARivalsHeroCarries(input, viewerPi, c),
    _curses: undefined,
    _druidNegated: undefined,
    _curseHalveStat: undefined,
  };
}
/** R-043: the race realm `viewerPi`'s report shows of hero `c`. A hero of its own, or of no realm (his
 *  race shows wherever he is seen), as he is; another realm's hero as its record of the heroes it has met names it
 *  (seenCharIntel), none without one. With no viewer named, as he is. */
function theRaceOfAHeroAsTheViewerKnowsIt(
  input: TheInputAComputerRealmPlansFrom,
  c: Pick<ACommanderAsTheEstimatesReadHim, 'id' | 'player' | 'race'>,
  viewerPi: number | null | undefined,
): string | null | undefined {
  if (viewerPi == null || c.player == null || c.player === viewerPi) return c.race;
  return input.view().me.seenCharIntel?.[String(c.id)]?.race;
}
/** R-043: a hero's own alignment as realm `viewerPi`'s report shows it, as his race is shown (above): another
 *  realm's hero as its record of the heroes it has met names it (seenCharIntel), none without one. (The Druid check
 *  doesn't read it: no creed waives a beast's Druid, R-351.) */
function theAlignmentOfAHeroAsTheViewerKnowsIt(
  input: TheInputAComputerRealmPlansFrom,
  c: Pick<ACommanderAsTheEstimatesReadHim, 'id' | 'player' | 'alignment'>,
  viewerPi: number | null | undefined,
): string | null | undefined {
  if (viewerPi == null || c.player == null || c.player === viewerPi) return c.alignment;
  return input.view().me.seenCharIntel?.[String(c.id)]?.alignment;
}
/** R-043: the race realm `viewerPi`'s report shows of realm `j`: its own; none of another realm, as no
 *  report shows a realm's race. */
export function theRaceOfARealmAsTheViewerKnowsIt(
  input: TheInputAComputerRealmPlansFrom,
  j: number,
  viewerPi: number | null | undefined,
): string | null {
  // its own realm's race from its record; no other realm's (no report shows one)
  if (j !== input.seat || (viewerPi != null && viewerPi !== input.seat)) return null;
  return (input.realm()?.race ?? '') || null;
}
/** The heroes beside a commander as the Druid check reads them, the viewer's way: the world's, for one it knows as he
 *  is; for a rival known only in part, himself alone, so no companion's aura lifts him. */
function theHeroesBesideACommanderAsTheViewerKnowsThem(
  input: TheInputAComputerRealmPlansFrom,
  c: ACommanderAsTheEstimatesReadHim,
  asKnown: ACommanderAsTheEstimatesReadHim,
): TheHeroesAsTheDruidCheckReadsThem {
  // its own heroes as they stand (an aura of a hero of his own realm beside him)
  return asKnown === c ? [...input.heroes()] : [asKnown];
}
/** R-241 (R-043): the creed realm `j` reads as for the computer realm planning: its own realm's, from its record; a
 *  realm it has met, as its Diplomacy card shows it; null for a realm it has never met, whose creed no report shows (it
 *  reads as no creed: no creed's bonus, no kinship). */
export function theCreedOfARealmAsTheComputerRealmKnowsIt(
  input: TheInputAComputerRealmPlansFrom,
  j: number | null | undefined,
): string | null {
  if (j == null) return theAlignmentARealmReadsAs(undefined);
  if (j === input.seat) return theAlignmentARealmReadsAs(input.realm()?.alignment);
  const view = input.view();
  const card = view.realms[j];
  return card?.met ? theAlignmentARealmReadsAs(card.alignment) : null;
}
/** The creed a realm reads as in a battle the computer realm reckons: a creed no report shows reads as a realm of none
 *  (R-241), which no creed's bonus lifts. */
function theCreedARealmFightsWithAsTheComputerRealmKnowsIt(
  input: TheInputAComputerRealmPlansFrom,
  j: number | null | undefined,
): string {
  return theCreedOfARealmAsTheComputerRealmKnowsIt(input, j) ?? theAlignmentARealmReadsAs(undefined);
}
/** A company's two Druid factors as both estimates weigh them (R-463): the Druid shortfall's (druIdPenaltyMult) and
 *  Beast mastery's lift of a beast its Druid leads above its need (R-355: the row's share a level for his
 *  realm's creed as the computer realm knows it, to +100%). */
function theDruidFactorsOfACompanyAsTheBotsWeighThem(
  input: TheInputAComputerRealmPlansFrom,
  c: ACommanderAsTheEstimatesReadHim,
  asKnown: ReturnType<typeof aCommanderAsTheViewerKnowsHim>,
  theRealm: ReturnType<typeof theCommandersRealmAsTheViewerKnowsItsDiscoveries>,
  align: string,
  a: AUnitAsTheEstimatesWeighIt,
): { readonly theShortfall: number; readonly theMastery: number } {
  const tamed = aRealmsDiscoveriesLetABeastFollowWithoutItsDruid(theRealm, { theUnitsType: a.type });
  const beside = theHeroesBesideACommanderAsTheViewerKnowsThem(input, c, asKnown);
  const theShortfall = druIdPenaltyMult(asKnown, a, align, tamed, beside);
  const theMastery = theDruidMasteryLiftsAUnitOfThisType(a.type, a._isSkeletal)
    ? 1 +
      druidMasteryGainOver(
        druidLevelTheMasteryCounts(theDruidACommanderLeadsWithInABattle(asKnown, beside, align)),
        druidLevelALeaderNeeds(a.type, tamed),
        align,
      )
    : 1;
  return { theShortfall, theMastery };
}
/** A commander's Tactical and Naval as the battle counts them before its magic (commandScore's levels): each as
 *  effSkillOf counts it for the commander as the viewer knows him (his training, his things, an aura beside him, his
 *  realm's rules; Tactical as a battle reads it, his companions with it), and the levels his titles add to his
 *  Tactical, the holders as the Titles card names them. A Curse and a Telekinetic Storm are cast in the battle, and a
 *  Night Attack's halving comes with the attack, so the estimate before it counts none of them. */
function theTacticalAndNavalACommanderLeadsWithAsTheBotsWeighThem(
  input: TheInputAComputerRealmPlansFrom,
  c: ACommanderAsTheEstimatesReadHim,
  asKnown: ReturnType<typeof aCommanderAsTheViewerKnowsHim>,
  align: string,
): { readonly hisTactical: number; readonly hisNaval: number } {
  const beside = theHeroesBesideACommanderAsTheViewerKnowsThem(input, c, asKnown);
  const theMinorTitles = c.player != null ? input.view().titles.minor : null;
  const hisId = asItsGuardReadsIt(asKnown.id);
  const heHoldsTheTitle = (theTitle: AMinorTitlesSlug) => hisId != null && theMinorTitles?.[theTitle]?.charId === hisId;
  return {
    hisTactical:
      (Number(effSkillOf(asKnown, 'tactical', beside, align, 'in a battle')) || 0) +
      theLevelsAHerosTitlesAddToHisTacticalInABattle(heHoldsTheTitle),
    hisNaval: Number(effSkillOf(asKnown, 'naval', beside, align)) || 0,
  };
}
/** The quick estimate of a host: each company's strength, its Druid shortfall and its Beast mastery; and, where the
 *  caller hands the battle's ground, Home of the Wild (R-352: a Druidic force's factor in forest and jungle,
 *  asked of the whole-force runner; R-463, none where the ground is not known). */
export function botEffForce(
  input: TheInputAComputerRealmPlansFrom,
  c: ACommanderAsTheEstimatesReadHim | null | undefined,
  armies: TheUnitsAsTheEstimatesWeighThem,
  viewerPi: number | null | undefined,
  theGround?: string | null,
) {
  if (!c) return botForceStrength(armies);
  const align = theCreedARealmFightsWithAsTheComputerRealmKnowsIt(input, c.player);
  const theRealm = theCommandersRealmAsTheViewerKnowsItsDiscoveries(input, c, viewerPi);
  const asKnown = aCommanderAsTheViewerKnowsHim(input, c, viewerPi);
  const theUnits = (armies ?? c.armies ?? []).filter((a): a is AUnitAsTheEstimatesWeighIt => Boolean(a));
  const theForce = theUnits.reduce((s, a) => {
    const { theShortfall, theMastery } = theDruidFactorsOfACompanyAsTheBotsWeighThem(
      input,
      c,
      asKnown,
      theRealm,
      align,
      a,
    );
    return s + theBaseStrengthTheBotsWeighACompanyAt(a) * theShortfall * theMastery;
  }, 0);
  if (theGround == null) return theForce;
  const theHomeOfTheWild = THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY['home-of-the-wild']
    .theRunner(align, {
      isItAttacking: false,
      theForce: theUnits,
      theProvince: {
        terrain: theGround,
        isItHeldByNoRealm: false,
        isItHeldByTheSidesRealm: false,
        doesItHoldARitualSite: false,
      },
      theFavourOfTheSidesRealm: 0,
    })
    .filter((s) => s.theAbility === 'home-of-the-wild')
    .reduce((m, s) => m * s.theFactor, 1);
  return theForce * theHomeOfTheWild;
}
// BATTLE MODEL: mirror of the engine's land-battle arithmetic so a bot's estimate is honest:
// per-unit Druid penalty, the terrain battle lines (shared BATTLE_FRONT_RANGE / battleGrid at the middle
// width — front, second line and reserve at ×1/×0.5/×0.25/×0.125, ranged shooting over a fighter at ×1,
// sd09 lifting each rear step, the winged riders in the air),
// and the commander's Tactical multiplier (×1+0.2/level, capped ×2.0) on land units. Before this
// bots summed raw base strength and so under-read a drilled host by 40–100% — they won 96% of the
// battles they dared and declined the rest. Fortune (log-ratio CDF) stays random and is left out; fanaticism (zeal)
// is weighed by its average (R-506).
// Sept 2026 (bot strategy review §3): the per-unit race/terrain arithmetic the engine applies in armStr,
// mirrored for the estimate — kinship (+20% king's race, +20% leader's race), the old grudges (−20%),
// unit terrain modifiers and the sea penalty, Elven Woodland Mastery (×1.5 in forest/jungle) and Dwarven
// Bulwark (×1.5 defending). All public: races, terrain and the rulebook's numbers. Each step is the battle's, rounded
// as armStr rounds it: the kin rule itself (theStrengthAUnitsKinAndARivalKinsLeaderLeaveIt, each factor
// rounded), the ground's figure the turn hands in (rounded down), then each gift's row of the owner's race, asked of
// the race gifts' runner, rounded. Before them, the commander's Druid shortfall (druIdPenaltyMult's factor,
// handed in) rounded down where it weakens the company, as armStr does.
export function theStrengthOfACompanyAfterItsKinTheGroundAndItsRaceGiftsAsTheBotsWeighIt(
  input: TheInputAComputerRealmPlansFrom,
  c: ACommanderAsTheEstimatesReadHim | null | undefined,
  a: AUnitAsTheEstimatesWeighIt,
  theStrengthBeforeThem: number,
  theDruidShortfallsFactor: number,
  terrain: string | null | undefined,
  defending: boolean | null | undefined,
  ownerPi: number | null | undefined,
  viewerPi?: number | null,
) {
  const theStrengthAfterTheDruidShortfall =
    theDruidShortfallsFactor < 1 ? Math.floor(theStrengthBeforeThem * theDruidShortfallsFactor) : theStrengthBeforeThem;
  const uRace = (a.race ?? '') || null;
  const oPi = ownerPi ?? c?.player ?? null;
  // the races as the viewer's report shows them: its own realm's, a hero it has met, none of another realm
  const oRace = oPi != null ? theRaceOfARealmAsTheViewerKnowsIt(input, oPi, viewerPi) : null;
  const hisRace = c ? theRaceOfAHeroAsTheViewerKnowsIt(input, c, viewerPi) : null;
  const lRace = hisRace != null && hisRace !== '' ? hisRace : null;
  // the owner's creed as the viewer knows it: Open ranks in place of the kin where it holds them (R-387, R-388);
  // none for a province of no realm, or a realm it never met, whose creed no report shows (R-241: no creed's bonus)
  const theOwnersCreed = oPi != null ? theCreedOfARealmAsTheComputerRealmKnowsIt(input, oPi) : null;
  let str = theStrengthAUnitsKinAndARivalKinsLeaderLeaveIt(
    theStrengthAfterTheDruidShortfall,
    uRace,
    oRace,
    lRace,
    theOwnersCreed != null ? { alignment: theOwnersCreed } : null,
  ).strength;
  // terrainMod / seaPenalty are runTurn-LOCAL (the scope trap): runTurn hands them in through hooks.terrainMult
  if (terrain) {
    const tf = botTurnCache(input).terrainMult;
    if (typeof tf === 'function') {
      try {
        str = Math.floor(str * Number(tf(a.type, terrain)));
      } catch {
        // a figure that fails leaves the company's strength as it is
      }
    }
  }
  // the race gifts of the owner's race that strengthen the unit (Woodland Mastery's, then the Bulwark's), each its
  // row's factor, rounded: defending where `defending` is, attacking where it is false, no side where it isn't given
  for (const theStep of theStepsTheGiftsOfItsRealmsRaceMakeOnACompany(oRace, {
    theCompanysRace: uRace,
    theTerrain: terrain,
    itsSide: defending ? 'defending' : defending === false ? 'attacking' : null,
  }))
    str = Math.round(str * theStep.theFactor);
  return str;
}
// Whole-force multipliers the rulebook promises without a roll: Evil's Savage Fury with any Monster,
// Good ×1.5 defending its own land (Shield of the Realm). Zeal
// is a roll, weighed by its average in botBattleForce (R-506); an Undead host's skeletal companies are weighed each in
// its row (the dead fear nothing). Each factor is the rule's, asked of the realm's alignment: Savage Fury's (×1.5
// attacking, ×1.25 defending its own province, multiplied; a garrison too), and Shield of the Realm's (its row) where
// both battles give it: to the realm defending a province it owns, a garrison too. Home of the Wild (R-352) is
// asked by the same runner, handed the battle's ground: a Druidic force's ×1.5 in forest and jungle.
// `defendingItsOwnProvince`: the host defends a province of `theRealm` (the commander's; a garrison's, its owner).
// `theProvinceItDefends`: that province's id, if known, for Ground of the Old Gods (R-374): a ritual site there,
// as the computer realm's view shows it.
export function botFervourMult(
  input: TheInputAComputerRealmPlansFrom,
  c: ACommanderAsTheEstimatesReadHim | null | undefined,
  armies: readonly (AUnitAsTheEstimatesWeighIt | null | undefined)[],
  defendingItsOwnProvince: boolean | null | undefined,
  theRealm: number | null | undefined = c?.player,
  terrain?: string | null,
  theProvinceItDefends?: number | null,
) {
  let m = 1;
  // Savage Fury (R-313): the force's realm's, a garrison's with no commander too, at its factor defending its
  // own province, else attacking. A force of no realm (a neutral army) has no creed, so its estimate reads no view.
  const theProvinces = theRealm != null ? input.view().provinces : [];
  const doesItHoldARitualSite =
    !!defendingItsOwnProvince &&
    theProvinceItDefends != null &&
    // a site its realm has found, as its view shows it (R-532)
    (theProvinces[theProvinceItDefends]?.features ?? []).some(
      (f) => !!f.ritualSite && (f.discovered || f.revealedByExploring),
    );
  if (theRealm != null)
    for (const s of THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY['savage-fury'].theRunner(
      theCreedARealmFightsWithAsTheComputerRealmKnowsIt(input, theRealm),
      {
        isItAttacking: !defendingItsOwnProvince,
        theForce: armies.flatMap((a) => (a ? [a] : [])),
        // the ground, and whether the force defends its own province (Ground of the Old Gods, R-374, reads it with
        // the ritual site); the bots don't weigh Dominion of the Pits yet: they hand no race or army types
        theProvince: {
          terrain,
          isItHeldByNoRealm: false,
          isItHeldByTheSidesRealm: !!defendingItsOwnProvince,
          doesItHoldARitualSite,
        },
        // Favour of the Old Gods (R-372): the force's realm's, as the computer realm's view shows the sites, each
        // counted once its view shows it found
        theFavourOfTheSidesRealm: theFavourOfTheOldGods(
          theProvinces,
          theRealm,
          (f) => f.discovered || f.revealedByExploring,
        ),
      },
    ))
      m *= s.theFactor;
  if (defendingItsOwnProvince && theRealm != null)
    m *=
      THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY['shield-of-the-realm'].theRunner(
        theCreedARealmFightsWithAsTheComputerRealmKnowsIt(input, theRealm),
      ) ?? 1;
  return m;
}
// Its return type written for a typed caller (drill-and-spoils.ts' bestNeutralMix): every path returns
// a number.
export function botBattleForce(
  input: TheInputAComputerRealmPlansFrom,
  c: ACommanderAsTheEstimatesReadHim | null | undefined,
  armies: TheUnitsAsTheEstimatesWeighThem,
  terrain: string,
  opts:
    | {
        readonly defending?: boolean | undefined;
        readonly viewerPi?: number | null | undefined;
        readonly ownerPi?: number | null | undefined;
        /** The realm that owns the province the host defends (none: unowned, or not given) */
        readonly theOwnerOfTheProvinceItDefends?: number | null | undefined;
        /** The province the host defends, by its id (none: not given), for Ground of the Old Gods (R-374) */
        readonly theProvinceItDefends?: number | null | undefined;
        /** The realm the host fights (none: not known, or not given), for a just war (R-279) */
        readonly theRealmItFights?: number | null | undefined;
      }
    | null
    | undefined,
): number {
  opts = opts ?? {};
  const defending = !!opts.defending;
  // the realm the host fights for (a garrison's: its owner's), and so whether it defends its own province
  const theDefendingRealm = c ? c.player : opts.ownerPi;
  const defendingItsOwnProvince =
    defending && theDefendingRealm != null && opts.theOwnerOfTheProvinceItDefends === theDefendingRealm;
  armies = armies ?? c?.armies ?? [];
  if (!armies.length) return 0;
  const align = theCreedARealmFightsWithAsTheComputerRealmKnowsIt(input, c?.player);
  const viewerPi = opts.viewerPi;
  const theRealm = theCommandersRealmAsTheViewerKnowsItsDiscoveries(input, c, viewerPi);
  const flank = doARealmsDiscoveriesWeightTheLinesBehindTheFront(theRealm);
  const width = battleFrontWidth(terrain);
  // A5: a rival's skills only as our spies reported them (a chieftain's too), and his things only as they named them
  const asKnown = c ? aCommanderAsTheViewerKnowsHim(input, c, viewerPi) : null;
  // Tactical's rise a level and its most, and Naval's rise, are the battle's rows; and so are his levels
  const theBattlesRows = KC_A_COMMANDERS_TACTICAL_AND_NAVAL_IN_A_BATTLE;
  const { hisTactical, hisNaval } =
    c && asKnown
      ? theTacticalAndNavalACommanderLeadsWithAsTheBotsWeighThem(input, c, asKnown, align)
      : { hisTactical: 0, hisNaval: 0 };
  const tac =
    terrain === 'sea'
      ? 1
      : Math.min(
          theBattlesRows.theMostTimesTacticalLiftsHisHost,
          1 + theBattlesRows.theRiseEachLevelOfTacticalGivesHisHost * hisTactical,
        );
  const nav = 1 + theBattlesRows.theRiseEachLevelOfNavalGivesHisFleetsAndSeaBeasts * hisNaval; // Naval lifts fleets on land and sea
  const rows = armies
    .filter((a): a is AUnitAsTheEstimatesWeighIt => Boolean(a))
    .map((a) => {
      // the Druid shortfall and Beast mastery (R-355), as the quick estimate weighs them too
      const { theShortfall: m, theMastery } =
        c && asKnown
          ? theDruidFactorsOfACompanyAsTheBotsWeighThem(input, c, asKnown, theRealm, align, a)
          : { theShortfall: 1, theMastery: 1 };
      const fly = BOT_AERIAL_TYPES.has(a.type),
        sea = BOT_SEA_ALL.has(a.type);
      // Tactical / Naval folded in before battleLineTotal sorts — same reason as the NPC defender.
      const theCompanysStrength = theStrengthOfACompanyAfterItsKinTheGroundAndItsRaceGiftsAsTheBotsWeighIt(
        input,
        c,
        a,
        theBaseStrengthTheBotsWeighACompanyAt(a),
        m,
        terrain,
        defending,
        opts.ownerPi,
        viewerPi,
      );
      // the dead fear nothing (R-325): a skeletal company its commander leads, at the rule's factor
      const theDead =
        c?.player != null
          ? (THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY['the-dead-fear-nothing'].theRunner(
              theCreedARealmFightsWithAsTheComputerRealmKnowsIt(input, c.player),
              {
                isItSkeletal: Boolean(a._isSkeletal),
                // (lifted by each blighted province the realm holds, as the computer realm sees them)
                theBlightedProvincesItsRealmHolds: theBlightedProvincesARealmHolds(
                  c.player,
                  input.view().provinces,
                  (id) => !!input.view().provinces[id]?.blighted,
                ),
              },
            ) ?? 1)
          : 1;
      // Condottieri (R-393): a company the League hired, by its mark, at the rule's factor (the foe's beasts
      // are not known here: its plain factor)
      const theLeaguesMark =
        theFactorTheLeaguesMarkGivesACompany(
          { hiredByTheLeague: 'hiredByTheLeague' in a ? a.hiredByTheLeague : undefined },
          false,
        ) ?? 1;
      return { a, base: theCompanysStrength * theMastery * (sea ? nav : tac) * theDead * theLeaguesMark, fly, sea };
    }); // flyers take Tactical (2026-09-23c); `a` so the grid can place by type
  // a hero's host defending a province of a realm allied with its own, as the computer realm knows
  // their standing (a pair it isn't in, it doesn't know: no factor), at the rule's factor for the two realms' creeds
  const theOwner = opts.theOwnerOfTheProvinceItDefends;
  const theAllysGround =
    defending &&
    c?.player != null &&
    theOwner != null &&
    theOwner !== c.player &&
    botRelationRaw(input, c.player, theOwner) === THE_STATES_TWO_REALMS_STAND_IN.allied
      ? (THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY[
          'a-good-realm-and-its-ally-fight-harder-defending-each-others-land'
        ].theRunner(
          theCreedARealmFightsWithAsTheComputerRealmKnowsIt(input, c.player),
          theCreedARealmFightsWithAsTheComputerRealmKnowsIt(input, theOwner),
        ) ?? 1)
      : 1;
  // Holy defence (R-284): a host or a garrison defending a province of its own realm that the computer realm's
  // map shows consecrated, at the rule's factor for the realm's creed
  const theHolyGround =
    defendingItsOwnProvince &&
    opts.theProvinceItDefends != null &&
    input.view().provinces[opts.theProvinceItDefends]?.consecrated
      ? (THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY['holy-defence'].theRunner(
          theCreedARealmFightsWithAsTheComputerRealmKnowsIt(input, theDefendingRealm),
        ) ?? 1)
      : 1;
  // Zeal (R-506), a roll, weighed by what it adds on average: the side's chance of zeal (its creed's as the
  // computer realm knows it, and the share its realm's discoveries add, as it knows them; none for an Undead realm's,
  // R-213) times the strength zeal adds. A side of a realm rolls it, a hero's host or a realm's garrison (R-164); a
  // province's neutral defenders never
  const theSidesRealm = c
    ? theRealm
    : theCommandersRealmAsTheViewerKnowsItsDiscoveries(input, { player: opts.ownerPi }, viewerPi);
  const theZealOnAverage =
    theDefendingRealm != null
      ? 1 +
        Math.min(
          1,
          theChanceOfZealOfASide(
            theCreedARealmFightsWithAsTheComputerRealmKnowsIt(input, theDefendingRealm),
            whatARealmsDiscoveriesAddToASidesFanaticism(theSidesRealm, {
              theSide: defending ? 'def' : 'atk',
              theGround: terrain,
              // each company as the discoveries read it (a quality the estimate holds as none, left out)
              theForce: armies.flatMap((a) =>
                a
                  ? [
                      {
                        type: a.type,
                        race: a.race,
                        _isSkeletal: a._isSkeletal ?? undefined,
                        ...(a.quality != null ? { quality: a.quality } : {}),
                      },
                    ]
                  : [],
              ),
            }),
          ),
        ) *
          (theFactorZealLiftsASideBy(true) - 1)
      : 1;
  return (
    battleLineTotal(rows, width, flank, { terrain, tac: hisTactical }) *
    theZealOnAverage *
    botFervourMult(input, c, armies, defendingItsOwnProvince, theDefendingRealm, terrain, opts.theProvinceItDefends) *
    theAllysGround *
    theJustWarAsTheComputerRealmKnowsIt(input, c?.player, opts.theRealmItFights) *
    theSmitingAsTheComputerRealmKnowsIt(input, theDefendingRealm, opts.theRealmItFights) *
    theHolyGround
  );
}
/** The beasts are yours (R-353): the factor the computer realm's host fights at attacking province `N`,
 *  asked of the whole-force runner with the province as the realm's view gives it: no holder on its map, its folk and
 *  its beasts. 1 for none: a realm of another creed, a province a realm holds or whose holder it doesn't know, or other
 *  country. Only this ability's factor: the rest of the runner's answer is weighed where the battle estimate asks it. */
export function theBeastsAreYoursAsTheComputerRealmKnowsIt(
  input: TheInputAComputerRealmPlansFrom,
  N: AProvinceTheBotsNameByItsId,
): number {
  const seen = theProvinceInTheRealmsView(input, input.seat, N.id);
  const now = theProvinceAsTheRealmSeesItNow(input, input.seat, N);
  if (!seen || now.owner !== null) return 1;
  return THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY['the-beasts-are-yours']
    .theRunner(theCreedARealmFightsWithAsTheComputerRealmKnowsIt(input, input.seat), {
      isItAttacking: true,
      theForce: [],
      theProvince: {
        terrain: now.terrain,
        race: seen.race ?? null,
        armyTypes: now.armyTypes,
        isItHeldByNoRealm: true,
        isItHeldByTheSidesRealm: false,
      },
      theFavourOfTheSidesRealm: 0,
    })
    .filter((s) => s.theAbility === 'the-beasts-are-yours')
    .reduce((m, s) => m * s.theFactor, 1);
}
/** Smite the Unholy and a crusade (R-285, R-290): the factor a host or a garrison of realm `theRealm` fights at
 *  against realm `theFoe`, as the computer realm knows it: the rule's best factor for the two realms' creeds, and for
 *  its own realm's crusade against a realm it is at war with. Another realm's crusades its view doesn't name, so it
 *  counts none. 1 for none. */
export function theSmitingAsTheComputerRealmKnowsIt(
  input: TheInputAComputerRealmPlansFrom,
  theRealm: number | null | undefined,
  theFoe: number | null | undefined,
): number {
  if (theRealm == null || theFoe == null || theRealm === theFoe) return 1;
  const isItAFoeTheRealmCrusadesAgainst =
    theRealm === input.seat &&
    (input.realm()?.crusades ?? []).some((x) => x.against === theFoe) &&
    botRelationRaw(input, theRealm, theFoe) === THE_STATES_TWO_REALMS_STAND_IN.atWar;
  return (
    THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY['smite-the-unholy'].theRunner(
      theCreedARealmFightsWithAsTheComputerRealmKnowsIt(input, theRealm),
      {
        theFoesAlignment: theCreedARealmFightsWithAsTheComputerRealmKnowsIt(input, theFoe),
        isItAFoeTheRealmCrusadesAgainst,
      },
    )?.theFactor ?? 1
  );
}
/** R-279: the factor a hero's host of realm `theRealm` fights at against realm `theFoe` in a just war,
 *  as the computer realm knows it: a war of a pair it is one of, at war now, whose declarers its view records; another
 *  pair's war (an ally's) it doesn't know, so no factor. 1 for none. */
function theJustWarAsTheComputerRealmKnowsIt(
  input: TheInputAComputerRealmPlansFrom,
  theRealm: number | null | undefined,
  theFoe: number | null | undefined,
): number {
  if (theRealm == null || theFoe == null || theRealm === theFoe) return 1;
  const theOther = theRealm === input.seat ? theFoe : theFoe === input.seat ? theRealm : null;
  if (theOther === null) return 1;
  if (botRelationRaw(input, theRealm, theFoe) !== THE_STATES_TWO_REALMS_STAND_IN.atWar) return 1;
  const theDeclarers = input.view().realms[theOther]?.theRealmsThatDeclaredItsWar ?? [];
  if (!theDeclarers.includes(theFoe)) return 1;
  return (
    THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY[
      'a-good-realm-fights-a-just-war-against-the-realm-that-declared-it'
    ].theRunner(theCreedARealmFightsWithAsTheComputerRealmKnowsIt(input, theRealm)) ?? 1
  );
}
// R-043, a maintainer's answer of 4 December: a host of another realm's hero, or of a hero of no realm, that
// this realm sees, as its report gives it. The report names the size band of his force (armySizeBand). His companies
// themselves it shows in a province its spies saw last turn; a hero its spies learned of within the turns his skills
// stay known, with the companies they saw then (a Clairvoyance record holds none); on land the realm holds, and for a
// guard on ground it has visited, only how many there are. A company it can't make out has no kind, no race and no
// beast, and the bots weigh it at their one value for a unit they can't see (theBaseStrengthTheBotsWeighACompanyAt);
// where it has no count, the band's middle number of them. The count
// and the band are of his companies as the world stands: no step between the world kept as the last turn ended and the
// plan changes a host's companies, so the view gives the same.
/** A company of a seen host the realm can't make out: a unit no table holds, of Average quality, weighed at the bots'
 *  value for a unit they can't see (theBaseStrengthTheBotsWeighACompanyAt). */
const A_COMPANY_THE_REALM_CANNOT_MAKE_OUT: AUnitAnEstimateWeighs = Object.freeze({
  type: 'a company the realm has not made out',
  quality: 'Average',
});
/** The number of companies the realm reckons a host of `n` companies at, from the band its report names: the band's
 *  middle (rounded), the last band (a vast host, with no most) at its least. */
export function theCompaniesTheBandOfAHostOfThisSizeIsReckonedAt(n: number): number {
  const band = THE_MOST_UNITS_EACH_BAND_OF_AN_ARMYS_SIZE_NAMES;
  const theBands: readonly (readonly [least: number, most: number])[] = [
    [1, band.aSmallEscort],
    [band.aSmallEscort + 1, band.aModestBand],
    [band.aModestBand + 1, band.aSizeableHost],
    [band.aSizeableHost + 1, band.aLargeHost],
  ];
  if (n <= 0) return 0;
  const itsBand = theBands.find(([, most]) => n <= most);
  return itsBand ? Math.round((itsBand[0] + itsBand[1]) / 2) : band.aLargeHost + 1;
}
/** The companies of a hero's host as realm `pi`'s report shows them: his own (its own hero's, or another's where the
 *  report shows them), else the band's reckoning in companies it can't make out. Another's companies seen in a
 *  province its spies saw are as the report lists them there, by kind and quality, with no race (R-043); as
 *  they are for a realm whose view the input doesn't hold (one other than the realm planning). */
export function theCompaniesOfAHostAsTheRealmSeesThem(
  input: TheInputAComputerRealmPlansFrom,
  pi: number,
  c: Character | null | undefined,
): readonly AUnitAsTheEstimatesWeighIt[] {
  const armies = (asItsGuardReadsIt(c?.armies) ?? []).filter((a): a is NonNullable<typeof a> => Boolean(a));
  if (!c || c.player === pi || !armies.length) return armies;
  const I = botIntel(input, pi);
  if (I.spied.has(c.location))
    return theViewARealmShowsTheComputerRealm(input, pi)
      ? armies.map((a) => ({ type: a.type, quality: a.quality }))
      : armies;
  const asTheySawThem = theCompaniesARealmsSpiesSawOfAHero(input, pi, c);
  if (asTheySawThem) return asTheySawThem;
  const counted =
    I.owned.has(c.location) || (c.player == null && Boolean(c._isNeutralGuard) && I.visited.has(c.location));
  return Array.from(
    { length: counted ? armies.length : theCompaniesTheBandOfAHostOfThisSizeIsReckonedAt(armies.length) },
    () => A_COMPANY_THE_REALM_CANNOT_MAKE_OUT,
  );
}
/** The companies realm `pi`'s spies saw of another realm's hero, from its own record in its view (else as the world
 *  stands), when they learned of him within the turns his skills stay known; none for a record with no companies (a
 *  Clairvoyance record), a stale one, or a hero of no realm or of its own. */
function theCompaniesARealmsSpiesSawOfAHero(
  input: TheInputAComputerRealmPlansFrom,
  pi: number,
  c: Pick<Character, 'id' | 'player'>,
): readonly AUnitAsTheEstimatesWeighIt[] | null {
  if (c.player == null || c.player === pi) return null;
  const itsRecord = theViewARealmShowsTheComputerRealm(input, pi)?.me;
  const r = itsRecord?._spiedHeroSkills?.[String(c.id)];
  if (
    !r?.armies ||
    input.turn - r.turn > THE_MOST_TURNS_AGO_A_REALMS_SPIES_LEARNED_A_RIVAL_HEROS_SKILLS_FOR_THEM_TO_STAY_KNOWN
  )
    return null;
  return r.armies.map((a) => ({ type: a.type, quality: a.quality }));
}
/** R-043: a province's own defenders (no chieftain leads them) as realm `pi`'s view lists their companies (its
 *  own land, or one it spied); none where its view lists none. */
function theProvincesOwnDefendersAsItsViewListsThem(
  input: TheInputAComputerRealmPlansFrom,
  pi: number,
  provId: number,
): AUnitAnEstimateWeighs[] {
  const guard = theProvinceInTheRealmsView(input, pi, provId)?.neutralGuard;
  return guard && !guard.leader ? (guard.armies ?? []).flatMap(aCompanyAsTheEstimatesWeighIt) : [];
}
// What an assault on province N is really up against: the standing defenders on N's own terrain
// (guard hero's Tactical included), times the engine's ×1.25 fortification bonus: the battle's defender's edge (its row).
export const BOT_DEF_BONUS = KC_THE_DEFENDERS_EDGE_AND_A_REALMS_HOME_GROUND_IN_A_BATTLE.theDefendersEdge;
// only counted from GROUND THE REALM CAN SEE INTO. On a province it has merely scouted from across
// the border — or only remembers — it gets botGuessDefence's wealth-band estimate instead of the
// true order of battle, which is all a human has to go on there.
export function botTargetDefence(
  input: TheInputAComputerRealmPlansFrom,
  N: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
) {
  return Math.max(theDefenceItReckonsWith(input, N), N ? theForceThatWasBeatenThereLastTurn(input, N) : 0);
}
/** A maintainer's answers of 17 December 2026: the strongest of the realm's hosts that attacked the province last
 *  turn and lost, weighed on its ground as the realm weighs a host that attacks; 0 for none, or once the land has changed
 *  hands. Its defenders count as at least that strong this turn, so a host comes back only stronger than the one they
 *  beat. The host is weighed as its leader's companies now, as many as marched with him then; where he leads none any
 *  more, or is dead, as the strength it fought with. */
export function theForceThatWasBeatenThereLastTurn(
  input: TheInputAComputerRealmPlansFrom,
  N: AProvinceTheBotsNameByItsIdAndPlace,
): number {
  const theLand = theProvinceAsTheRealmSeesItNow(input, input.seat, N).terrain ?? '';
  return theBattlesItsHeroesLedIn(input.realm(), input.turn - 1)
    .filter((x) => x.a && !x.w && x.p === N.id && x.o === (botBelievedOwner(input, N) ?? null))
    .reduce((most, x) => {
      const c = input.heroes().find((h) => h.id === x.h && h.alive && h.player === input.seat);
      const left = asItsGuardReadsIt(c?.armies) ?? [];
      const asItMarched = left.length
        ? Array.from({ length: Math.max(x.n, left.length) }, (_, i) => left[i % left.length]).filter((a) => a != null)
        : [];
      const itsForce = c && asItMarched.length ? botBattleForce(input, c, asItMarched, theLand, undefined) : x.s;
      return Math.max(most, itsForce);
    }, 0);
}
function theDefenceItReckonsWith(
  input: TheInputAComputerRealmPlansFrom,
  N: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
) {
  const pi = input.seat;
  if (!N) return 0;
  if (!botSees(input, pi, N.id)) return botGuessDefence(input, pi, N);
  const seen = botVisibleCharsIn(input, pi, N);
  const guard = seen.find((x) => x.player === null && (asItsGuardReadsIt(x.armies) ?? []).length);
  // its holder as its map shows it, and its garrison as its view lists the companies, as the last turn ended (R-043);
  // its land as its view gives it
  const holder = botBelievedOwner(input, N) ?? null;
  const theLand = theProvinceAsTheRealmSeesItNow(input, pi, N).terrain ?? '';
  const garrison = botTheGarrisonAsItsViewListsIt(input, N);
  // R-043: neutral land whose own defenders its view doesn't list (seen, not spied): guessed, as unseen land is
  const theDefendersListed = theProvincesOwnDefendersAsItsViewListsThem(input, pi, N.id);
  if (holder == null && !guard && !theDefendersListed.length) return botGuessDefence(input, pi, N);
  let s = 0;
  if (holder == null) {
    s = guard
      ? botBattleForce(input, guard, theCompaniesOfAHostAsTheRealmSeesThem(input, pi, guard), theLand, {
          defending: true,
          viewerPi: pi,
        })
      : botBattleForce(input, null, theDefendersListed, theLand, { defending: true });
  } else {
    seen.forEach((x) => {
      if (x.player === holder)
        s += botBattleForce(input, x, theCompaniesOfAHostAsTheRealmSeesThem(input, pi, x), theLand, {
          defending: true,
          viewerPi: pi,
          theOwnerOfTheProvinceItDefends: holder,
          theProvinceItDefends: N.id,
          theRealmItFights: pi,
        });
    });
    // the holder's race as the report shows it: none, so its companies' race weighs nothing either
    s += botBattleForce(input, null, garrison, theLand, {
      defending: true,
      ownerPi: holder,
      theOwnerOfTheProvinceItDefends: holder,
      theProvinceItDefends: N.id,
      viewerPi: pi,
      theRealmItFights: pi,
    });
  }
  return s * BOT_DEF_BONUS;
}
/** R-043: the creed a commander of realm `j` leads with, as the Druid check reads it for the computer realm:
 *  its own realm's; another's as its Diplomacy card shows it, a realm it never met's as none (R-241); a commander of
 *  no realm's as a realm of none reads. */
export function theCreedACommanderLeadsWithAsTheComputerRealmKnowsIt(
  input: TheInputAComputerRealmPlansFrom,
  j: number | null | undefined,
): string {
  return theCreedARealmFightsWithAsTheComputerRealmKnowsIt(input, j);
}
/** R-043: the realm a commander of realm `j` serves, as the Druid check reads its discoveries for the computer
 *  realm: its own record; none for another realm (its report lists no rival's discoveries but the Loremaster's board,
 *  which the estimates read) or for a commander of no realm. */
export function theCommandersRealmAsTheComputerRealmKnowsItsDiscoveries(
  input: TheInputAComputerRealmPlansFrom,
  j: number | null | undefined,
) {
  return j != null && j === input.seat ? (input.realm() ?? null) : null;
}
/** R-043: the heroes the Druid check reads beside a commander of realm `j`, for the computer realm. Only his
 *  own realm's heroes can lift him (an aura spreads to its bearer's realm), so: for a commander of its own, its own
 *  living heroes, whole, and its view is never asked; for another's, or one of no realm, the heroes of his realm it
 *  sees, as its view shows them (theHeroAsTheRealmSeesHim: the things its spies' record names, so an aura its report
 *  doesn't show lifts no one). */
export function theHeroesTheDruidCheckReadsForTheComputerRealm(
  input: TheInputAComputerRealmPlansFrom,
  j: number | null | undefined,
): Character[] {
  if (j != null && j === input.seat) return [...input.heroes()];
  return botTheHeroesItSeesAsItsViewShowsThem(input, input.seat).filter((h) => h.player === (j ?? null));
}
// Does this commander lead any unit at a Druid shortfall? Returns the worst shortfall (0 = none).
export function botDruidShortfall(
  input: TheInputAComputerRealmPlansFrom,
  c: ACommanderAsTheEstimatesReadHim | null | undefined,
  armies: TheUnitsAsTheEstimatesWeighThem,
): number {
  if (!c) return 0;
  // R-043: his realm and the heroes beside him as the computer realm knows them
  const align = theCreedACommanderLeadsWithAsTheComputerRealmKnowsIt(input, c.player);
  const theRealm = theCommandersRealmAsTheComputerRealmKnowsItsDiscoveries(input, c.player);
  const theHeroesBeside = theHeroesTheDruidCheckReadsForTheComputerRealm(input, c.player);
  let worst = 0;
  (armies ?? c.armies ?? []).forEach((a) => {
    if (!a) return;
    const m = druIdPenaltyMult(
      c,
      a,
      align,
      aRealmsDiscoveriesLetABeastFollowWithoutItsDruid(theRealm, { theUnitsType: a.type }),
      theHeroesBeside,
    );
    if (m < 1) {
      const sf = Math.round((1 - m) / KC_THE_STRENGTH_A_DRUID_SHORTFALL_LEAVES_A_UNIT.theShareEachLevelShortTakes);
      if (sf > worst) worst = sf;
    }
  });
  return worst;
}
// EXPANSION PRESSURE: each turn a bot gains no land its stall counter climbs and its attack margin
// eases (−8%/turn) toward a floor — a king never below 1.15×, a hero never below 1.0×. Neutral
// guards take casualties even when they win, so a near-even assault still wears the garrison down
// for the next attempt. Reset the moment land grows.
export function botStallTurns(input: TheInputAComputerRealmPlansFrom) {
  return Number(input.realm()?._botStall) || 0;
}
export function botMarginFor(
  input: TheInputAComputerRealmPlansFrom,
  c: Pick<Character, 'isKing' | 'armies'> | null | undefined,
  T: Pick<TheBotsWeights, 'kingAttackMargin' | 'heroAttackMargin'>,
) {
  const theWeights = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.battleStrength;
  const base = c?.isKing ? T.kingAttackMargin : T.heroAttackMargin;
  const floor = c?.isKing ? theWeights.theLeastMarginAKingsAttackWants : theWeights.theLeastMarginAHerosAttackWants;
  const mult = Math.max(
    theWeights.theLeastShareTheMarginEasesTo,
    1 - theWeights.theShareTheMarginEasesEachTurnTheRealmGainsNoLand * botStallTurns(input),
  );
  const stake = Math.min(
    theWeights.theMostAHostsStakeAddsToTheMargin,
    theWeights.whatEachUnitMoreOfAHostAddsToTheMargin *
      Math.max(
        0,
        (asItsGuardReadsIt(c?.armies) ?? []).length - theWeights.theUnitsOfAHostBeforeItsStakeAddsToTheMargin,
      ),
  ); // Sept 2026 (R5): the bigger the host, the more a loss costs
  return Math.max(Math.min(base, floor), base * mult) + stake;
}
export function botNoteLand(input: TheInputAComputerRealmPlansFrom) {
  const p = input.realm();
  if (!p) return;
  // its own land as its view lists it
  const land = input.view().provinces.filter((x) => x.seen.owned && x.terrain !== 'sea').length;
  if (p._botLandSeenTurn === input.turn) return; // once per turn
  if (p._botLandPrev != null) {
    p._botStall = land > p._botLandPrev ? 0 : (Number(p._botStall) || 0) + 1;
  }
  p._botLandPrev = land;
  p._botLandSeenTurn = input.turn;
}
// ── THE RELATIONS AS THE TURN BEGAN (R-043) ────
// Kept where the inputs are fed, beside the kept world (theBotsKeepTheRelationsAsTheTurnBegan); read here through the
// input's key.
/** The world handed in (the plan's own) with its relations as the computer realm knows them, for a rule the bots ask
 *  that reads the relations (the Reckoning's call): those kept as the turn began, but its own wars of the turn in force
 *  as they stand, and no pair with a realm it never met; the world itself when they are as they stand
 *  now. It reads no saved game but the world it is handed. */
export function botTheWorldWithTheRelationsTheRealmKnows<
  W extends { readonly relations?: Readonly<Partial<Record<string, string>>> | null | undefined },
>(world: W, input: TheInputAComputerRealmPlansFrom): W {
  const pi = input.seat;
  const kept = theRelationsKeptAsTheTurnBegan(input.theGamesKeyForTheBotsMemory);
  if (kept?.turn !== input.turn) return world;
  const now: Readonly<Partial<Record<string, string>>> = asItsGuardReadsIt(world.relations) ?? {};
  const keys = new Set([...Object.keys(kept.relations), ...Object.keys(now)]);
  if ([...keys].every((k) => kept.relations[k] === now[k])) return world; // nothing moved since the turn began
  const view = input.view();
  const relations: Record<string, string> = {};
  for (const k of keys) {
    const [x, y] = k.split('-').map(Number);
    const theOther = x === pi ? y : y === pi ? x : undefined;
    let state = kept.relations[k];
    if (theOther !== undefined) {
      if (itsOwnWarOfTheTurnIsInForce(kept, pi, theOther)) state = now[k];
      else if (!view.me._encountered.includes(theOther)) state = undefined;
    }
    if (state != null) relations[k] = state;
  }
  return { ...world, relations };
}
// How realm `a` stands with realm `b`, as `a` knows it, asked through a computer realm's input (`a` is its seat at every
// caller but a test's).
export function botRelationRaw(
  input: TheInputAComputerRealmPlansFrom,
  a: number | null | undefined,
  b: number | null | undefined,
) {
  if (a == null || b == null || a === b) return THE_STATES_TWO_REALMS_STAND_IN.neutral;
  // its own pairs as they stand, its own standings (R-043); asked with its seat second, the same pair; a pair
  // it isn't in, as a pair with no entry (no card shows another realm's alliances and wars)
  if (b === input.seat) [a, b] = [b, a];
  if (a !== input.seat) return theStateThePairsEntryHolds(null, a, b);
  const now = input.howItStandsWith(b);
  const kept = theRelationsKeptAsTheTurnBegan(input.theGamesKeyForTheBotsMemory);
  const keptThisTurn = kept?.turn === input.turn ? kept : null;
  if (keptThisTurn && itsOwnWarOfTheTurnIsInForce(keptThisTurn, a, b)) return now;
  const view = input.view();
  // one it never met, before the turn's relations are kept too: its report shows no card for it, so the pair reads as a
  // card leaves it, neutral (R-043)
  if (!view.me._encountered.includes(b)) return THE_STATES_TWO_REALMS_STAND_IN.neutral;
  if (!keptThisTurn) return now;
  // a realm it has met: as its Diplomacy card shows the pair, in its view
  const relation = view.realms[b]?.relation;
  return typeof relation === 'string' && relation ? relation : THE_STATES_TWO_REALMS_STAND_IN.neutral;
}
// ── ALIGNMENT DIPLOMACY ────
// ALIGNMENTS_P is the moral spectrum (Divine 0 … Neutral 3 … Undead 6). A computer realm courts a rival within
// BOT_ALLY_ALIGN_DIST steps of its own creed (alignDistP): it offers a Treat every turn until the pact is sealed.
// Farther, war and peace are botWarAssess's judgement (src/engine/bots/war.ts), the steps one of its terms. The rules
// in their order: botDiplomacyTreatsAndWarsByAlignmentTheGrudgeAndAReckoningClaim
// (src/engine/bots/bot-diplomacy-treats-and-wars-by-alignment-the-grudge-and-a-reckoning-claim.ts).
// The weights of the seat in play, `war`.
export const BOT_ALLY_ALIGN_DIST = (): number =>
  THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.war.theStepsOfAlignmentWithinWhichARealmCourtsAnotherRatherThanFightsIt;
/** The creed realm `pi` reads as for the computer realm planning (R-241): a realm of none's where no report shows it. */
export function botAlignOf(input: TheInputAComputerRealmPlansFrom, pi: number) {
  return theCreedARealmFightsWithAsTheComputerRealmKnowsIt(input, pi);
}
/** Whether realm `b`'s creed sits within the steps the computer realm courts; never for a realm whose creed no report
 *  shows it (R-241). */
export function botAlignFriendly(input: TheInputAComputerRealmPlansFrom, b: number) {
  const a = input.seat;
  const theirs = theCreedOfARealmAsTheComputerRealmKnowsIt(input, b);
  if (theirs == null) return false;
  return alignDistP(botAlignOf(input, a), theirs) <= BOT_ALLY_ALIGN_DIST();
}
/** R-043: whether realm `b`'s creed sits within the steps realm `a` courts, as `a`'s Diplomacy card shows it:
 *  null for a realm it never met, whose creed no card shows. */
export function botAlignFriendlyAsItsCardShows(input: TheInputAComputerRealmPlansFrom, b: number): boolean | null {
  const a = input.seat;
  const view = input.view();
  const creed = view.realms[b]?.alignment;
  if (creed == null) return null;
  return alignDistP(botAlignOf(input, a), theAlignmentARealmReadsAs(creed)) <= BOT_ALLY_ALIGN_DIST();
}

// What the input gives the shared helpers: its own land, the map's size, and its view for the realm planning.
/** Whether the computer realm holds `province`, as its view shows its own land: the kept world's rule, read through
 *  the input. */
export function whetherTheProvinceIsItsOwnAsItsViewShows<P extends { readonly id: number; readonly owner?: unknown }>(
  input: TheInputAComputerRealmPlansFrom,
  province: P | null | undefined,
): province is P {
  if (province == null) return false;
  return input.view().sight.owned.has(province.id);
}
/** The map's columns and rows (they never change in a game), as the input carries them. */
export function theMapsColumnsAndRows(
  input: TheInputAComputerRealmPlansFrom,
): ReturnType<TheInputAComputerRealmPlansFrom['theMapsSize']> {
  return input.theMapsSize();
}
/** The view realm `pi` plans from: the input's own where `pi` is its seat; none for another realm, whose view the
 *  computer realm can't see (no plan asks for one). */
export function theViewARealmShowsTheComputerRealm(input: TheInputAComputerRealmPlansFrom, pi: number) {
  return pi === input.seat ? input.view() : null;
}
/** Whether no host of the realm attacks the province this turn: a rival king's host stands there, and word of it is on
 *  its way (howItGetsWordOfTheKingsItsHostsCouldReach). */
export function doesItWaitForWordOfTheKingIn(input: TheInputAComputerRealmPlansFrom, provId: number): boolean {
  return botTurnCache(input).waitsForWordOf?.[input.seat]?.has(provId) ?? false;
}
