import { whyAHeroMayNotGrowTheWild } from '../rules-on-plain-values/grow-the-wild-its-checks.ts';
import { theQualityThePhilosophersStoneRaisesACompanyTo } from '../rules-on-plain-values/the-companies-the-philosophers-stone-raises-a-tier-and-whether-it-finds-one.ts';
import {
  theCastOfInvisibilityAComputerMageGives,
  theKingAComputerMageHidesWithInvisibility,
} from './the-king-a-computer-mage-hides-with-invisibility.ts';
import { whyAHeroMayNotMakeATradePact } from '../rules-on-plain-values/trade-pact-its-checks.ts';
import {
  whyAHeroMayNotSupplantARitualSite,
  whyAHeroMayNotWakeARitualSite,
  theRitesAreOpenToARealm,
  theWildProvincesAWildHuntMayBindFrom,
  whyAHeroMayNotPerformARiteAtARitualSite,
  theRitualSitesTheLeyReaches,
} from '../rules-on-plain-values/the-ritual-sites-a-pagan-realm-wakes-holds-and-may-use.ts';
import { theDruidAMasteryReads } from '../rules-on-plain-values/beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts';
import { theTrainedLevelOfASkill } from '../rules-on-plain-values/the-quality-a-commanders-druid-8-or-necromancy-6-lifts-a-unit-to-and-the-minor-titles-army-perks.ts';
import { whyAHeroMayNotBlightAProvince } from '../rules-on-plain-values/blight-the-land-its-checks-and-the-tax-of-blighted-land.ts';
import { theCompaniesBindTheBonesRaises } from '../rules-on-plain-values/bind-the-bones-the-skeletal-companies-with-the-king-that-rise-strongest-first.ts';
import { theLevelTheBotsReadAHerosFameAs } from '../rules-on-plain-values/skills-in-order-and-a-heros-fame-in-words.ts';
import type { AFeatureAsTheBotsKnowIt, AProvinceTheBotsNameByItsIdAndPlace } from './intel.ts';
import { invisibilityWouldHideTheHeroNow } from '../rules-on-plain-values/whether-a-heros-invisibility-hides-him-now.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN } from '../rules-on-plain-values/the-chance-a-practice-alone-raises-a-skill-and-the-price-and-wage-a-druid-or-a-host-leader-cuts.ts';
import { THE_MASTERY_ORDERS } from '../../content/mastery-orders-their-keys-names-skills-and-levels.ts';
import { THE_HIGHEST_RUMOUR_BAND } from '../rules-on-plain-values/the-bands-hunting-rumours-reads-a-heros-odds-in-and-the-key-a-lair-is-remembered-by.ts';
import { THE_STATS_OF_THE_DUELLING_KIT_A_COMPUTER_REALM_GIVES_ITS_SLAYER } from '../../content/magic-item-effects-their-names-numbers-and-words.ts';
import {
  KC_MAGIC_SCHOOLS,
  KC_SKILLS,
  KC_THE_BEASTS_OF_THE_POOR_SEAS_WITH_THEIR_RACE_TAGS,
  THE_RACE_OF_THE_WILD,
} from '../../content/kingdoms-call-data.ts';
import { isTheRaceOneOfTheWildsSubRaces } from '../rules-on-plain-values/whether-a-race-is-the-wilds-or-one-of-its-sub-races.ts';
import {
  ALIGNMENT_ABILITIES,
  THE_ALIGNMENT_ORDERS,
  THE_NAME_OF_EACH_VOW,
  THE_VOWS,
  type AVow,
} from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import {
  theVowAHeroHolds,
  theVowsStillFreeAmong,
  theVowWhoseBondForbidsAHeroToLeadCompanies,
} from '../rules-on-plain-values/the-vow-a-hero-holds-and-the-vows-still-free-among-his-realms-heroes.ts';
import { aRealmOfThisCreedMayGiveTheAlignmentOrder } from '../rules-on-plain-values/the-alignment-orders-the-names-the-form-writes-and-who-may-give-each.ts';
import { doesAnAlignmentMakeAVictorsChoice } from '../rules-on-plain-values/the-victors-choice-a-hero-takes-and-the-creed-whose-heroes-make-one.ts';
import { SKILL_LABELS } from '../army-tables.ts';
import { unitBaseStrength } from '../rules-on-plain-values/unit-types-and-base-strength.ts';
import { WILD_HUNT_UNITS, wildHuntPrice } from '../items/tiers-and-hoards.ts';
import { whyAHeroMayNotConsecrateAProvince } from '../rules-on-plain-values/a-blood-offerings-companies-and-a-consecrations-checks.ts';
import { thePriceOfACrusadeForARealm } from '../realms/the-price-of-a-crusade-for-a-realm.ts';
import {
  isARealmUnderAnEmbargo,
  THE_PRICE_OF_AN_EMBARGO,
} from '../rules-on-plain-values/an-embargo-its-turns-its-cut-of-the-tax-and-the-price-of-a-beast.ts';
import {
  isItLandItCouldNotCover,
  isItsLandSafe,
} from './the-land-a-rivals-host-threatens-and-the-host-that-guards-it.ts';
import { getNeighborsP, hexDistP } from '../world/map-helpers.ts';
import { theReturnARealmsAlignmentGivesItsFallen } from '../rules/the-registry-of-alignment-abilities.ts';
import { consecratedIds } from '../world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import { getFlyCapability } from '../rules-on-plain-values/units-that-fly-sail-or-can-be-carried-through-the-air.ts';
import { itemSlot, itemUsableBy } from '../rules-on-plain-values/items-slots-races-and-who-may-use-them.ts';
import { ITEM_SLOT_CAP, activeItems, itemPowerScore } from '../items/equipment.ts';
import { thePowerAnItemWorksWhenUsed } from '../rules/the-registry-of-magic-item-effects.ts';
import { effSkillOf } from '../heroes/skills-and-hp.ts';
import { RUMOUR_COST_BY_POWER, isMithril } from '../personal-combat/helpers.ts';
import {
  BOT_DEF_BONUS,
  BOT_HEX_DIRS,
  BOT_SEA_ALL,
  botBattleForce,
  botBelief,
  botBelievedOwner,
  botKnows,
  botKnownFeaturesAndTheirPlaces,
  botKnowsGraves,
  botMapAsKnown,
  botMarginFor,
  theStrengthOfACompanyAfterItsKinTheGroundAndItsRaceGiftsAsTheBotsWeighIt,
  botSees,
  theRealmHasWordThatTheHeroFell,
  botTargetDefence,
  theForceThatWasBeatenThereLastTurn,
  botVisibleCharsIn,
  botTheGuardsTheReportCounts,
  botIntel,
  botTheGravesTheLoreCounted,
  theCompaniesOfAHostAsTheRealmSeesThem,
  botTheRaceOfAProvinceAsItsMapShows,
  botTheSeaShowsBeastsOnItsMap,
  botTheWealthItKnowsOf,
  whetherAHeroItSeesLeadsCompanies,
  doesItWaitForWordOfTheKingIn,
} from './intel.ts';
import { getSeaCapability, hisHullsCarryDoubleByHisNavalMastery } from '../units/movement-pools.ts';
import { seaLiftOfAColumn } from '../rules-on-plain-values/ships-and-flyers-that-carry-a-column-across-the-sea.ts';
import {
  BOT_LAIR_GO_BAND_HI,
  BOT_LAIR_REASK_GAIN,
  BOT_SPECIALIST_ROLES,
  botAssumedChar,
  botDuelSkill,
  botEnemyChars,
  botEnemyIntel,
  theSchoolLevelAHeroCastsAtAfterTheseOrders,
  type TheOrdersBeforeACast,
  botFleetOnly,
  botGarrisonTarget,
  botGarrisonType,
  botHeroCap,
  botHireBias,
  botIsLeader,
  botIsTeach,
  botLiftable,
  botMoveOrder,
  botNearbyThreat,
  botPathDirs,
  botPathLen,
  botRumourFor,
  botSpend,
} from './strategy.ts';
import { aHerosRatingAgainstALairAsTheHuntingRumoursSaveIt } from '../rules-on-plain-values/a-heros-rating-against-a-lair-the-hunting-rumours-save-beside-the-odds-he-was-told.ts';
import { BOT_SCHOOLS } from './schools.ts';
import { doItsBrokersReach } from './a-realm-with-brokers-has-word-of-a-rival-king-before-its-hosts-attack-him.ts';
import { botDuelRating, botFillOrders, botPathAny, botPathLenAny, botSpyTarget } from './spellcraft.ts';
import { isCharmedNow } from '../heroes/charms-and-neutrals.ts';
import { DISC_BY_ID, discMayBeOffered } from '../discoveries.ts';
import type { ADiscoverysRow } from '../../content/discovery-effects-their-kinds-numbers-and-words.ts';
import { theNameOfTheSpell } from './the-name-of-a-spell-by-its-slug.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import type { TheFactOfABotsConcessionLine } from './the-facts-a-bots-concession-line-records.ts';
import type { PhaseOrder } from '../../schemas/orders-a-realm-submits.ts';
import type { Army, Character, Item } from '../../schemas/saved-game-state.ts';
import type {
  TheInputAComputerRealmPlansFrom,
  TheInputsOfTheComputerRealmsBySeat,
} from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import type { ABotRealmsLedger, ABotRealmsRoles, ABotRealmsSpending, AProvinceTheBotsNameByItsId } from './intel.ts';
import type { CharacterId, ProvinceId, RealmIndex } from '../../schemas/ids-of-provinces-heroes-and-realms.ts';
import type { BotIntelHero } from '../../schemas/saved-game-state.ts';
import type { AHeroTheBotsCopy } from './strategy.ts';
/** A province as the passes name it: by its id and its place on the map, as the realm's view lists it. */
type AProvinceOnTheMap = AProvinceTheBotsNameByItsIdAndPlace;
/** A province's land as the realm sees it now (its view, as the report and its order forms give it, its true land where
 *  an illusion fools only the map), '' where its view gives none. */
function theLandOf(input: TheInputAComputerRealmPlansFrom, P: AProvinceTheBotsNameByItsId): string {
  return theProvinceAsTheRealmSeesItNow(input, input.seat, P).terrain ?? '';
}
/** THE GOLD A CREED ORDER MAY SPEND: the gold the realm may spend this turn, less what the year's wages take
 *  beyond the year's taxes. The ledger's wages are a whole year's and its budget a chest: the chest less the whole
 *  year's wages reads every realm whose taxes pay its host as broke. One rule for every creed order that costs gold
 *  (Bind the Bones, Grow the Wild, the Rites of Awakening and Supplanting, Blight the Land, Trade Pact). */
export function theGoldACreedOrderMaySpend(L: Pick<ABotRealmsLedger, 'budget' | 'income' | 'upkeep'>): number {
  return Math.min(L.budget, L.budget + L.income - L.upkeep);
}
/** A province's wealth as the realm sees it now (its view, else as last seen). */
function theWealthOf(input: TheInputAComputerRealmPlansFrom, P: AProvinceTheBotsNameByItsId): number {
  return theProvinceAsTheRealmSeesItNow(input, input.seat, P).tax;
}
/** A province's name as the realm's view gives it, '' where it gives none. */
function theNameOf(input: TheInputAComputerRealmPlansFrom, P: AProvinceTheBotsNameByItsId): string {
  return botTheNameOfAProvinceAsItsViewGivesIt(input, P.id) ?? '';
}
/** A province a plan names in its orders: its id, its place and its name as the realm's view gives it. */
type AProvinceAPlanNames = AProvinceOnTheMap & { readonly name: string };
function theProvinceAPlanNames(input: TheInputAComputerRealmPlansFrom, P: AProvinceOnTheMap): AProvinceAPlanNames {
  return { id: P.id, row: P.row, col: P.col, name: theNameOf(input, P) };
}
/** Whether a number is a province's id as the saved state's schema checks one (`ProvinceIdSchema`: a finite number; the
 *  brand is a type only). */
function isAProvincesIdAsTheSaveChecksIt(id: number): id is ProvinceId {
  return Number.isFinite(id);
}
/** Whether a number is a hero's id, or a realm's index, as the saved state's schema checks one (a finite number; the
 *  brand is a type only). */
function isAHerosIdAsTheSaveChecksIt(id: number): id is CharacterId {
  return Number.isFinite(id);
}
function isARealmsIndexAsTheSaveChecksIt(index: number): index is RealmIndex {
  return Number.isFinite(index);
}
/** A general out of sight as the realm's note of him gives him: his id, name, crown and realm, and the
 *  province it last saw him in; null where the note holds no such numbers. */
function aGeneralAsTheRealmsNoteGivesHim(id: number, note: BotIntelHero): AHeroTheBotsCopy | null {
  if (
    !isAHerosIdAsTheSaveChecksIt(id) ||
    !isARealmsIndexAsTheSaveChecksIt(note.player) ||
    !isAProvincesIdAsTheSaveChecksIt(note.provId)
  )
    return null;
  return { id, name: note.name, isKing: note.isKing, player: note.player, location: note.provId };
}
import {
  THE_WEIGHTS_OF_THE_SEAT_IN_PLAY,
  eachComputerRealmPlansFromItsInputInItsSeat,
} from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import {
  REST_HEAL_PCT,
  THE_ORDERS_A_HERO_GIVES_IN_A_SEASON,
  THE_PHASES_OF_A_SEASON,
  aSeasonsPhasesWithNoOrderYet,
} from '../rules-on-plain-values/the-orders-a-hero-gives-in-a-season-and-the-hit-points-he-has-when-his-maximum-is-not-written.ts';
import {
  botRelationRaw,
  botTheCompaniesGarrisonedAsItsViewListsThem,
  botTurnCache,
  whetherTheProvinceIsItsOwnAsItsViewShows,
} from './intel.ts';
import { botAtWar, botHasMetPlayers, botHomeId, whetherAPurchaseLeavesTheWagesPaid } from './strategy.ts';
import { aPaddingOrder } from './the-bots-record-of-their-choices-per-realm-per-turn-kept-outside-the-save.ts';
import { theMapsColumnsAndRows, theSmitingAsTheComputerRealmKnowsIt } from './intel.ts';
import {
  botTheHeroAsItsViewShowsHim,
  botTheGarrisonAsItsViewListsIt,
  botTheNameOfAProvinceAsItsViewGivesIt,
  botTheNeighbourOnTheMap,
  botTheProvinceOnTheMap,
  botTheProvincesOnTheMap,
  botTheProvinceAsItsViewListsIt,
  theProvinceAsTheRealmSeesItNow,
} from './intel.ts';

// Its types: each parameter typed as wide as the body's guards, so each guard stays.
/** A phase's order as the passes read a plan: an order, or a gap the plan holds. */
type AnOrderAsThePassesReadIt = PhaseOrder | null | undefined;
/** A unit with the turn's marks the schema lacks: a company that stays only this turn. */
type AUnitWithItsTurnsMarks = Army & { readonly _temporary?: boolean | undefined };
/** A lair a hero may hunt (botLairCandidates): its province, its place there, its grade and rumour's price, the hops
 *  to it, and the rumour he holds of it (none for a lair of no guardian, which is searched as if certain). */
interface ALairCandidate {
  readonly X: AProvinceAPlanNames;
  readonly li: number;
  readonly f: AFeatureAsTheBotsKnowIt;
  readonly grade: number;
  readonly price: number;
  readonly d: number;
  readonly rumour: { readonly band: number } | null;
}
/** A lair candidate with the hops to it found. */
interface ALairInReach {
  readonly x: ALairCandidate;
  readonly d: number;
}
/** An order of a hero's lair plan: a search may carry the health he must keep, and the rumour's band it waits on. */
type ALairOrder = PhaseOrder & {
  _botMinHp?: number;
  _botIfRumour?: number;
  _botIfRumourLow?: number;
  _botIfRumourLowHp?: number;
};
/** A lair's key among those a plan has used: its province and its place there. */
function theLairsKey(x: ALairCandidate): string {
  return `${String(x.X.id)}:${String(x.li)}`;
}
/** The ledger a rumour is paid from: a rumour is asked only where the plan holds one (askable), so for none the
 *  TypeError its read would throw. */
function theLedgerARumourIsPaidFrom(L: ABotRealmsLedger | null | undefined): ABotRealmsLedger {
  if (!L) throw new TypeError("Cannot read properties of null (reading 'rumourFund')");
  return L;
}
/** A move along a path botPathDirs found, whose steps may hold a gap: a gap reads no way, as `BOT_HEX_DIRS[undefined]`
 *  did (`-1` names none either). */
function aMoveOrderOnThePath(d: number | undefined, desc: string) {
  return botMoveOrder(d ?? -1, desc);
}
/** The best target a sea strike has found: its province, score and hops, a fight there, a rendezvous with a general. */
interface ASeaTarget {
  readonly N: AProvinceOnTheMap;
  /** Its land as the realm's map shows it. */
  readonly terrain: string;
  readonly sc: number;
  readonly d: number;
  readonly fight: boolean;
  readonly rv: boolean;
}
/** The best target an air strike has found: its province, score and hops, and a fight there. */
interface AnAirTarget {
  readonly N: AProvinceOnTheMap;
  /** Its land as the realm's map shows it. */
  readonly terrain: string;
  readonly sc: number;
  readonly d: number;
  readonly fight: boolean;
}
/** The ways from a strike's start to a province its search reached, walked back through each step's province before
 *  (`prev`, none at the start) and the way from it (`dirOf`, which a step may lack, read as a gap). */
function theWaysBackFrom(
  prev: Readonly<Partial<Record<number, number | null>>>,
  dirOf: Readonly<Partial<Record<number, number>>>,
  to: number,
): (number | undefined)[] {
  const dirs: (number | undefined)[] = [];
  let id = to;
  let back = prev[id];
  while (back !== null && back !== undefined) {
    dirs.unshift(dirOf[id]);
    id = back;
    back = prev[id];
  }
  return dirs;
}
/** A lesson a teacher can give a slayer this year: its phase, its skill, a helper who takes the king's recruit
 *  phase, and whether it opens the hunting gate (a Melee lesson below 3). */
interface ALesson {
  readonly q: number;
  readonly S: string;
  readonly helper: Character | null;
  readonly gate: boolean;
}
/** The slayer's best year at the school: his teacher, the province, the path there, the lessons and their score. */
interface ASlayersBestLesson {
  readonly m: Character;
  readonly X: number;
  readonly path: readonly (number | undefined)[];
  readonly plan: readonly ALesson[];
  readonly sc: number;
}
/** An order's target as words (`String`: a plan another pass wrote may hold its target as a number). */
function theTargetAsWords(o: { readonly target: unknown }): string {
  return String(o.target);
}
/** A skill's label, else its key (`SKILL_LABELS[sk] || sk`: a label of no words gives the key). */
function theLabelOf(sk: string): string {
  const labels: Readonly<Partial<Record<string, string>>> = SKILL_LABELS;
  return (labels[sk] ?? '') || sk;
}
/** The king's recruit a helper raises in his place: the school hands one on only where the king's plan holds a
 *  recruit there, so for none the TypeError its read would throw. */
function theRecruitHandedOn(ro: AnOrderAsThePassesReadIt): PhaseOrder {
  if (ro == null) throw new TypeError(`Cannot read properties of ${String(ro)} (reading 'target')`);
  return ro;
}
/** A duel's forecast (the movement pass's `duelSim`): the odds of a kill and of being felled. */
interface ADuelsForecast {
  readonly win: number;
  readonly felled: number;
}
/** The movement pass's duel forecast: a fight on copies of both heroes, over a number of rounds. */
type ADuelForecaster = (hero: Character, foe: Character, rounds: number) => ADuelsForecast | null | undefined;
/** The bots' weights a sea or air strike reads (botTuning's, bots/intel.ts). */
interface TheWeightsAStrikeReads {
  readonly kingAttackMargin: number;
  readonly heroAttackMargin: number;
  readonly taxScoreWeight: number;
  readonly rivalBias: number;
}
/** What a mastery order weighs: a fight ahead, from the sea, a host holding with a threat near, a duel's forecast. */
interface TheMasterysChoices {
  readonly fightAhead?: unknown;
  readonly fromSea?: boolean | undefined;
  readonly holding?: boolean | undefined;
  readonly threat?: boolean | undefined;
  readonly duelSim?: ADuelForecaster | null | undefined;
}
/** A hero's units, where the code also tests the list for a gap. */
function theUnitsWithGapsOf(c: Character): readonly (Army | null | undefined)[] {
  return asItsGuardReadsIt(c.armies) ?? [];
}
/** A hero's items, where the code also tests the list for a gap. */
function theItemsWithGapsOf(c: Character): readonly (Item | null | undefined)[] {
  return asItsGuardReadsIt(c.items) ?? [];
}

// ══ INFILTRATOR — conjure a host behind the enemy line ════
// A caster with Necromancy or Elemental magic takes provinces by himself, with no army at all. He
// walks UNARMED into undefended enemy ground (no guard engages an unarmed character, so he can
// cross the front line freely), then spends his remaining phases casting:
// Necromancy → Skeletal Armies — raises 1–3 dead units per success (by Necromancy level) from the province's battleGraves
// Elemental → Elemental Summon — tears an elemental out of the air (no prerequisite; always available)
// Either way the caster GAINS a unit while standing on ground he does not own, and the engine's
// resolveUnitGainInProvince hands him the province that same phase when nothing is there to contest
// it.
//
// The two schools then diverge, and both are wanted:
// • An elemental DISSOLVES at turn's end — the land stays taken, the caster is unarmed again next turn
// and simply walks on to the next undefended province. A one-man province-taking machine.
// • Skeletons STAY (1g/turn upkeep). A necromancer therefore snowballs: once he holds 3+ units
// botRoles promotes him to a field LEADER and the ordinary expansion/recruit AI takes him over —
// which is a maintainer's "or start recruiting armies and capturing more provinces".
// Between those two states (1–2 skeletons) he keeps infiltrating, but only into ADJACENT undefended
// ground: an armed column that marches into a defended province fights, and this force must not.
//
// TARGETING — "undefended" means nothing present can contest the province: no foreign armed
// character, no garrison, no neutral defenders. Scoring prefers ground DEEP inside enemy land
// (counted as enemy-owned neighbours: that is the "behind the front line" test), rich ground, and —
// for a necromancer — graves, less so much per hop of walking. Unowned undefended land is a legal
// secondary target and needs no war.
const theInfiltration = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.missionsInfiltration;
const theSignatureOrders = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.missionsSignatureOrders;
const theResearchAndKit = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.missionsResearchAndKit;
const theAlliesAndLairs = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.missionsAlliesAndLairs;
const theLairPlan = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.missionsLairPlan;
const theStrikes = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.missionsStrikes;
const theDuels = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.missionsDuels;
const theOrphanedHost = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.missionsOrphanedHost;
const theSlayerSchool = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.missionsSlayerSchool;
/** The school a hero conjures a host with behind the enemy's line, or null: the one he casts higher once the orders his
 *  plan already holds are done, his items' levels too. He walks there alone, so no comrade's aura counts. */
export function botInfiltrateSchool(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  theOrdersBefore: TheOrdersBeforeACast,
) {
  const nec = theSchoolLevelAHeroCastsAtAfterTheseOrders(input, c, 'necromancy', theOrdersBefore, [c]),
    ele = theSchoolLevelAHeroCastsAtAfterTheseOrders(input, c, 'elemental', theOrdersBefore, [c]);
  if (nec < 1 && ele < 1) return null;
  return nec >= ele ? 'necromancy' : 'elemental';
}
// All of this character's units are conjured skeletons (i.e. everything he has, he raised himself).
export function botOnlySkeletal(c: Character) {
  const a = theUnitsWithGapsOf(c);
  return a.length > 0 && a.every((x) => x?._isSkeletal);
}
// Nothing in this province can fight for it. 2026-09-17: "undefended" is now a BELIEF, not a fact.
// Where the realm has eyes it still reads the ground truthfully; where it does not, an
// empty-looking province is only believed empty if the realm has seen it before AND its wealth band
// suggests little there — and the caster can still walk into a garrison nobody told him about,
// exactly as a player's infiltrator can.
export function botProvUndefended(input: TheInputAComputerRealmPlansFrom, prov: AProvinceOnTheMap | null | undefined) {
  const pi = input.seat;
  if (!prov || theLandOf(input, prov) === 'sea') return false;
  if (!botKnows(input, prov.id)) return false; // never seen — not a plan, a guess in the dark
  if (!botSees(input, pi, prov.id)) {
    const b = botBelief(input, pi, prov);
    return !!b && (b.tax || 0) < theInfiltration.theTaxBelowWhichUnownedGroundCountsAsEmpty && b.owner == null; // only poor, unowned ground is ASSUMED empty
  }
  // a province in sight: its garrison as its view lists it; its guard as the report counts him, given
  // only where the realm holds the province or has visited it
  if (botTheGarrisonAsItsViewListsIt(input, prov).length > 0) return false;
  if (botTheGuardsTheReportCounts(input, pi, prov) > 0) return false;
  return !botVisibleCharsIn(input, pi, prov).some(
    (e) => e.player !== pi && theUnitsWithGapsOf(e).length > 0 && !e._justDefeated,
  );
}
// Best province to conjure a host in, within `range` hops. {P,d,sc} or null.
export function botInfiltrateTarget(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  school: string | null,
  range: number,
) {
  const pi = input.seat;
  const from = botTheProvinceOnTheMap(input, c.location);
  if (!from) return null;
  // the scan is confined to ground this realm has SEEN, judged on what it believes rather than on
  // the live arrays. Graves are read from the realm's own Graveyard lore
  // (_graveIntel — filled only by a necromancer standing on the ground or a Control Undead scan), not
  // from prov.battleGraves, so a bot can't smell every corpse in the world.
  const gravesKnown = (X: AProvinceOnTheMap) => botKnowsGraves(input, X.id);
  // R-043: the graves its lore counted there, in sight or not, as the report lists them; where it only sensed
  // them, the weights' stand-in for a count
  const graveCount = (X: AProvinceOnTheMap) =>
    botTheGravesTheLoreCounted(input, X.id) ??
    (gravesKnown(X) ? theInfiltration.theGravesCountedForAProvinceInPlaceOfAnExactCount : 0);
  let best: { readonly P: AProvinceAPlanNames; readonly d: number; readonly sc: number } | null = null;
  for (const X of botTheProvincesOnTheMap(input)) {
    if (theLandOf(input, X) === 'sea') continue;
    if (!botKnows(input, X.id)) continue; // unmapped country — not a target
    const b = botBelief(input, pi, X);
    if (!b) continue;
    if (b.owner === pi) continue;
    const enemyLand = b.owner != null && botRelationRaw(input, pi, b.owner) === THE_STATES_TWO_REALMS_STAND_IN.atWar;
    if (b.owner != null && !enemyLand) continue; // never an ally's or a at-peace crown's land
    if (school === 'necromancy' && !gravesKnown(X)) continue; // no dead here that this realm knows of
    if (!botProvUndefended(input, X)) continue;
    const d = X.id === from.id ? 0 : botPathLenAny(input, from, X.id, range);
    if (d == null) continue;
    let depth = 0;
    for (let i = 0; i < 6; i++) {
      const N = botTheNeighbourOnTheMap(input, X, i);
      const no = botBelievedOwner(input, N);
      if (N && no != null && no !== pi && botRelationRaw(input, pi, no) === THE_STATES_TWO_REALMS_STAND_IN.atWar)
        depth++;
    }
    const sc =
      (b.tax || 0) * theInfiltration.theWorthOfEachPointOfTaxToAnInfiltrationTarget +
      depth * theInfiltration.theWorthOfEachNeighbourAtWarToAnInfiltrationTarget +
      (enemyLand ? theInfiltration.theWorthOfEnemyLandToAnInfiltrationTarget : 0) +
      Math.min(theInfiltration.theMostGravesThatAddToAnInfiltrationTarget, graveCount(X)) *
        theInfiltration.theWorthOfEachGraveToAnInfiltrationTarget -
      d * theInfiltration.whatEachStepAwayTakesOffAnInfiltrationTarget;
    if (!best || sc > best.sc) best = { P: theProvinceAPlanNames(input, X), d, sc };
  }
  return best;
}
// Build the full 5-phase infiltration order list, or null if it will not fit. `pre` is consumed.
export function botInfiltrateOrders(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  pre: readonly AnOrderAsThePassesReadIt[],
  school: string | null,
  range: number,
) {
  const P = botTheProvinceOnTheMap(input, c.location);
  if (!P) return null;
  const tgt = botInfiltrateTarget(input, c, school, range);
  if (!tgt) return null;
  const spell = school === 'necromancy' ? theNameOfTheSpell('skeletal-armies') : theNameOfTheSpell('elemental-summon');
  const path = tgt.d > 0 ? (botPathAny(input, P, tgt.P.id, range) ?? []) : [];
  if (tgt.d > 0 && path.length !== tgt.d) return null; // could not reconstruct the walk
  if (pre.length + path.length >= THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) return null; // no phase left to cast in
  const mv = path.map((d) => botMoveOrder(d, 'Infiltrate ' + theNameOf(input, tgt.P)));
  const casts: PhaseOrder[] = [];
  while (pre.length + mv.length + casts.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
    casts.push({ action: 'cast_spell', target: spell, extra: '', desc: 'Cast ' + spell });
  if (!casts.length) return null;
  return botFillOrders(input, c, [...pre, ...mv, ...casts], []);
}

// ══ SIGNATURE ACTIONS (Sept 2026, bot strategy review R2) ════
// Until now no bot ever used its alignment's signature order. Each helper returns a pre-order (or null)
// for the character standing in `P`, spending through the turn ledger where gold is involved. One
// signature pre-order per character per turn; the engine's own once-per-turn rules still apply.
/** May the bot's hero consecrate X, the province he would stand in? The Consecrate order's own checks
 *  (whyAHeroMayNotConsecrateAProvince) on the facts the turn hands them: his realm's province, not its capital,
 *  not consecrated already, beside the capital while the realm holds it or beside its holy ground, his White Magic as
 *  it counts (his realm's alignment skill counted) and the price in the treasury. Every fact is his own realm's. */
export function botConsecrateOK(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  X: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
  asThoughItHeldIt: 'as though it held it' | null = null, // land a host of its takes this turn
) {
  const pl = input.realm();
  // a realm of Consecrate's creed (its row); any hero of it
  if (!X || !aRealmOfThisCreedMayGiveTheAlignmentOrder(THE_ALIGNMENT_ORDERS.consecrate, pl?.alignment)) return false;
  // the provinces beside one, by the map's shape (public)
  const theProvincesBeside = (p: AProvinceTheBotsNameByItsIdAndPlace) =>
    getNeighborsP(
      p,
      theMapsColumnsAndRows(input).cols,
      theMapsColumnsAndRows(input).rows,
      botTheProvincesOnTheMap(input),
    ).map((x) => x.id);
  return (
    whyAHeroMayNotConsecrateAProvince({
      theProvinceId: X.id,
      itIsHisRealms: asThoughItHeldIt !== null || whetherTheProvinceIsItsOwnAsItsViewShows(input, X), // his realm's ground from its view
      theCapital: () => {
        // its founding capital as its view gives it, as the turn reads it, while its view shows it its own
        const theHomeId = input.view().homeProvinceId;
        const theHome = theHomeId != null ? botTheProvinceOnTheMap(input, theHomeId) : null;
        return theHome && whetherTheProvinceIsItsOwnAsItsViewShows(input, theHome) ? theHome.id : null;
      },
      // never blighted (R-340) nor desecrated (R-349) land, as its view shows the province
      isItBlighted: () => !!input.view().provinces[X.id]?.blighted,
      isItDesecrated: () => !!input.view().provinces[X.id]?.desecrated,
      theConsecrated: () => consecratedIds(pl),
      theProvincesBesideIt: () => theProvincesBeside(X),
      // his White as the turn counts it: his items, his realm's heroes' auras and its alignment skill (R-280)
      hisWhiteAsItCounts: () => hisWhiteAsTheTurnCountsIt(input, c),
      theTreasury: () => Number(pl?.gold) || 0,
    }).refused === null
  );
}
const hisWhiteAsTheTurnCountsIt = (input: TheInputAComputerRealmPlansFrom, c: Character): number =>
  Number(effSkillOf(c, 'white', [...input.heroes()], input.realm()?.alignment)) || 0;
/** Whether a hero's White Magic counts enough for him to consecrate. */
export const isHisWhiteEnoughToConsecrate = (input: TheInputAComputerRealmPlansFrom, c: Character): boolean =>
  hisWhiteAsTheTurnCountsIt(input, c) >= THE_ALIGNMENT_ORDERS.consecrate.theNumbers.theLeastWhiteMagic.value;
/** What a crusade costs the realm this turn (R-287). */
export const thePriceOfACrusadeTheBotsKingPays = (input: TheInputAComputerRealmPlansFrom): number =>
  thePriceOfACrusadeForARealm(input.realm()?._goldCollectedAtTheLastEarlyWinter);
// The richest consecratable owned province within `maxD` hops of the hero through his realm's land, or the sea province
// he stands in (a land column can't march into the sea, so a sea province is a target only where he is), and none
// another hero of the realm is set to consecrate this turn (`theClaimed`). {X,d} or null.
export function botConsecrateTarget(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  maxD: number,
  theClaimed: readonly number[] = [],
) {
  const pi = input.seat;
  const P = botTheProvinceOnTheMap(input, c.location);
  if (!P) return null;
  let best: { readonly X: AProvinceAPlanNames; readonly d: number; readonly sc: number } | null = null;
  for (const X of botTheProvincesOnTheMap(input)) {
    if (theClaimed.includes(X.id) || !botConsecrateOK(input, c, X)) continue;
    if (theLandOf(input, X) === 'sea' && X.id !== P.id) continue;
    const d = X.id === P.id ? 0 : botPathLen(input, pi, P, X.id, false);
    if (d == null || d > maxD) continue;
    const sc = // its own land's tax as its view gives it
      theWealthOf(input, X) * theInfiltration.theWorthOfEachPointOfTaxToAConsecrationTarget -
      d * theInfiltration.whatEachStepAwayTakesOffAConsecrationTarget;
    if (!best || sc > best.sc) best = { X: theProvinceAPlanNames(input, X), d, sc };
  }
  return best;
}
/** A wanderer as the Broker's list shows him: his id and name, of no realm, and where he stands. */
interface AWandererOnTheBrokersList {
  readonly id: number;
  readonly name: string;
  readonly player: null;
  readonly location: number;
}
/** A wanderer the Broker may hire: the hero, his wage to the realm (null: he won't serve it), and the worth of his skills
 *  as the realm knows them. */
interface AWandererTheBrokerMayHire {
  readonly h: AWandererOnTheBrokersList;
  readonly w: number | null;
  readonly shown: number;
}
/** R-043, R-190: the wanderers realm `pi`'s Broker may choose from, away from king `c`'s province (a plain
 *  Hire takes those). The Broker reaches any province the realm holds or has visited; it chooses among those its view
 *  lists for hire there (the portal's list: those it could see as the last turn ended), each by what the list shows:
 *  his best skill's fame band (read as its middle) and his wage. */
function theWanderersTheBrokerMayChooseFrom(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
): AWandererTheBrokerMayHire[] {
  const pi = input.seat;
  const pl = input.realm();
  if (!pl) return [];
  const view = input.view();
  const I = botIntel(input, pi);
  return view.provinces.flatMap((X) =>
    X.id === c.location || !(I.visited.has(X.id) || whetherTheProvinceIsItsOwnAsItsViewShows(input, X))
      ? []
      : X.wanderersItCouldHire.flatMap((offer) => {
          // the wanderer as its list shows him: his id and name, of no realm, standing there
          const h = offer.id == null ? null : { id: offer.id, name: offer.name ?? '', player: null, location: X.id };
          // his best skill as the list tells it, a fame band, read as the band's middle
          const shown = offer.topSkill ? theLevelTheBotsReadAHerosFameAs(offer.topSkill.level) : 0;
          return h ? [{ h, w: offer.hireWage, shown }] : [];
        }),
  );
}
// the vows by their place in the content's list (THE_VOWS: the Quest, the Banner, the Champion, Mercy, the Lore), so the
// bots' code writes no vow's word (a vow's key may be a title's word, which the ratchet counts)
const [QUEST, BANNER, CHAMPION, MERCY, LORE] = THE_VOWS;
/** The vows a bot's hero wants, by his best skill (Swear a Vow), first choice first: a fighter the Champion,
 *  else the Quest; a general the Banner; a mage or a sage the Lore. A skill not named here (and a hero with no level
 *  in any) wants Mercy. A bot's own judgement, with no weight. */
const THE_VOWS_A_BOTS_HERO_WANTS_BY_HIS_BEST_SKILL: Partial<Record<(typeof KC_SKILLS)[number], readonly AVow[]>> = {
  melee: [CHAMPION, QUEST],
  archery: [CHAMPION, QUEST],
  tactical: [BANNER],
  sage: [LORE],
  ...Object.fromEntries(KC_MAGIC_SCHOOLS.map((school) => [school, [LORE]])),
};
const A_BOTS_HERO_OF_ANY_OTHER_SKILL_WANTS: readonly AVow[] = [MERCY];
/** The vow a bot's hero swears: the first his best skill wants (his highest trained level, the first in the
 *  skills' order on a tie) of those still `free`, or null when none of them is. */
export function theVowABotSwearsByHisBestSkill(
  skills: Readonly<Partial<Record<string, number>>>,
  free: readonly AVow[],
): AVow | null {
  let best: (typeof KC_SKILLS)[number] | null = null;
  let bestLevel = 0;
  for (const skill of KC_SKILLS) {
    const level = Number(skills[skill]) || 0;
    if (level > bestLevel) {
      best = skill;
      bestLevel = level;
    }
  }
  const wanted =
    (best === null ? undefined : THE_VOWS_A_BOTS_HERO_WANTS_BY_HIS_BEST_SKILL[best]) ??
    A_BOTS_HERO_OF_ANY_OTHER_SKILL_WANTS;
  return wanted.find((vow) => free.includes(vow)) ?? null;
}
/** The skill a bot's king lends (Lend the King's Arm): Tactical, the one a host's commander fights by. */
const THE_SKILL_A_BOTS_KING_LENDS = 'tactical';
/** Lend the King's Arm as a bot's king gives it (R-272, R-473, R-475): a king who leads no companies (he
 *  counts the skill at 0 while it is lent) and holds Tactical lends it to the living hero of his realm who leads the
 *  most companies (the first in the list on a tie), who adds it to his own; else none. */
export function theKingsArmABotsKingLends(
  king: Pick<Character, 'isKing' | 'skills' | 'armies' | 'id' | 'name'>,
  theHeroesOfHisRealm: readonly Pick<Character, 'id' | 'name' | 'alive' | 'isKing' | 'skills' | 'armies'>[],
): { action: string; target: string; extra: string; desc: string } | null {
  if (!king.isKing || (asItsGuardReadsIt(king.armies) ?? []).length > 0) return null;
  const theKingsLevel = Number(asItsGuardReadsIt(king.skills)?.[THE_SKILL_A_BOTS_KING_LENDS]) || 0;
  if (theKingsLevel < 1) return null;
  const theCompaniesOf = (h: Pick<Character, 'armies'>) => (asItsGuardReadsIt(h.armies) ?? []).length;
  let theHero: Pick<Character, 'id' | 'name' | 'skills' | 'armies'> | null = null;
  for (const h of theHeroesOfHisRealm) {
    if (!h.alive || h.isKing || h.id === king.id || theCompaniesOf(h) === 0) continue;
    if (theHero === null || theCompaniesOf(h) > theCompaniesOf(theHero)) theHero = h;
  }
  if (theHero === null) return null;
  const theOrder = THE_ALIGNMENT_ORDERS['lend-the-kings-arm'];
  return {
    action: theOrder.key,
    target: String(theHero.id),
    extra: THE_SKILL_A_BOTS_KING_LENDS,
    desc: `${theOrder.name} — ${SKILL_LABELS[THE_SKILL_A_BOTS_KING_LENDS]} ${String(theKingsLevel)} to ${theHero.name}`,
  };
}
/** BIND THE BONES (R-329, R-568): the order a bot's king gives, or none: when he can pay for three companies that may
 *  rise, or for all where fewer may, of the skeletal companies with him (his host, the garrison of a province his view
 *  shows his realm holds, and his realm's other heroes' hosts there, as the turn raises them, the strongest first:
 *  R-327), and still meet the wages. */
function theBindingABotsKingGives(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  P: AProvinceTheBotsNameByItsIdAndPlace,
  L: ABotRealmsLedger,
) {
  const pi = input.seat;
  const theHosts = [
    c,
    ...input.heroes().filter((h) => h.alive && h.player === pi && h.id !== c.id && h.location === P.id),
  ];
  const theGarrison = input.view().sight.owned.has(P.id) ? botTheGarrisonAsItsViewListsIt(input, P) : [];
  // (a company its view lists with no quality is one it can't weigh: left out)
  const theCompanies = [...theHosts.flatMap((h) => asItsGuardReadsIt(h.armies) ?? []), ...theGarrison].flatMap((a) =>
    a.quality ? [{ type: a.type, quality: a.quality, isItSkeletal: !!a._isSkeletal }] : [],
  );
  const theAnswer = theCompaniesBindTheBonesRaises(theCompanies, theGoldACreedOrderMaySpend(L));
  const theLeast = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.creedOrders.theCompaniesAnUndeadKingBindsForThoughMoreMayRise;
  if (theAnswer.theRising.length === 0 || theAnswer.theRising.length < Math.min(theLeast, theAnswer.thoseThatMayRise))
    return null;
  botSpend(L, theAnswer.thePrice, 0);
  return {
    action: THE_ALIGNMENT_ORDERS['bind-the-bones'].key,
    target: '',
    extra: '',
    desc: `${THE_ALIGNMENT_ORDERS['bind-the-bones'].name} — ${String(theAnswer.theRising.length)} skeletal companies`,
  };
}

/** HIDDEN PATHS (R-361): the order a bot's king gives, or none: when he leads companies in a forest or jungle
 *  province (as his realm's view shows its land) next to a province another realm holds (as his realm believes). A
 *  bot's own simple judgement (R-329's spirit). */
function theHiddenPathsABotsKingTakes(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  P: AProvinceTheBotsNameByItsIdAndPlace,
) {
  const theGround = theLandOf(input, P);
  if ((asItsGuardReadsIt(c.armies) ?? []).length === 0 || (theGround !== 'forest' && theGround !== 'jungle'))
    return null;
  let nextToAnotherRealm = false;
  for (let i = 0; i < 6; i++) {
    const N = botTheNeighbourOnTheMap(input, P, i);
    const theHolder = N ? botBelievedOwner(input, N) : null;
    if (theHolder != null && theHolder !== input.seat) nextToAnotherRealm = true;
  }
  if (!nextToAnotherRealm) return null;
  const theOrder = THE_ALIGNMENT_ORDERS['hidden-paths'];
  return { action: theOrder.key, target: '', extra: '', desc: theOrder.name };
}

/** CALL THE MIST (R-382): the order a bot's king gives, or none: when one of the provinces given, those his hosts
 *  attack this turn and those they attack from (R-425), lies where the mist would lie: one with a woken ritual
 *  site his realm's view shows sacred to it, or beside one. */
export function theMistABotsKingCalls(input: TheInputAComputerRealmPlansFrom, whereItsHostsAttack: readonly number[]) {
  const view = input.view();
  const isSacredToIt = (Q: AProvinceTheBotsNameByItsIdAndPlace | null | undefined) =>
    (Q ? (view.provinces[Q.id]?.features ?? []) : []).some((f) => !!f.ritualSite && f.sacredTo === input.seat);
  const doesTheMistLieThere = whereItsHostsAttack.some((id) => {
    const Q = botTheProvinceOnTheMap(input, id);
    return (
      !!Q && (isSacredToIt(Q) || [0, 1, 2, 3, 4, 5].some((i) => isSacredToIt(botTheNeighbourOnTheMap(input, Q, i))))
    );
  });
  if (!doesTheMistLieThere) return null;
  const theOrder = THE_ALIGNMENT_ORDERS['call-the-mist'];
  return { action: theOrder.key, target: '', extra: '', desc: theOrder.name };
}

/** Whether a host of the realm large enough stands in a province with land of a realm at war with it near, from the turn
 *  the maintainer named (R-422): then the forest or jungle grown there serves a battle. */
function isAHostThereToFightInTheWild(
  input: TheInputAComputerRealmPlansFrom,
  P: AProvinceTheBotsNameByItsIdAndPlace,
): boolean {
  const W = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.creedOrders;
  if ((input.turn || 0) < W.theTurnFromWhichADruidicRealmGrowsTheWild) return false;
  const aHostStandsThere = input
    .heroes()
    .some(
      (h) =>
        h.alive &&
        h.player === input.seat &&
        h.location === P.id &&
        theUnitsWithGapsOf(h).length >= W.theCompaniesOfAHostWorthGrowingTheWildFor,
    );
  if (!aHostStandsThere) return false;
  const { cols } = theMapsColumnsAndRows(input);
  return botTheProvincesOnTheMap(input).some((X) => {
    if (hexDistP(P, X, cols) > W.theProvincesWithinWhichAnEnemysLandMakesTheWildWorthGrowing) return false;
    const theirs = botBelievedOwner(input, X);
    return (
      theirs != null &&
      theirs !== input.seat &&
      botRelationRaw(input, input.seat, theirs) === THE_STATES_TWO_REALMS_STAND_IN.atWar
    );
  });
}

/** GROW THE WILD (R-363, R-364): the order a bot's hero gives, or none: he grows the province he stands in when
 *  his realm's view shows the turn's checks pass there (his realm's, plains or desert, his Druid as it counts, the
 *  treasury beyond the wages), a host of the realm stands there with an enemy's land near (R-422), and no other
 *  hero of the realm grows it this turn. Plains grow forest, desert jungle. */
function theGrowingABotsHeroGives(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  P: AProvinceTheBotsNameByItsIdAndPlace,
  L: ABotRealmsLedger,
  theAlignmentOfHisRealm: string | null | undefined,
) {
  const sig = L.sig ?? {};
  const theClaimed = (sig.grown ??= []);
  if (theClaimed.includes(P.id)) return null;
  const theGroundNow = theLandOf(input, P);
  const theGround = theGroundNow === 'desert' ? 'jungle' : 'forest';
  const theAnswer = whyAHeroMayNotGrowTheWild({
    whatTheOrderNames: theGround,
    itIsHisRealms: input.view().sight.owned.has(P.id),
    theGroundBeneath: () => theGroundNow,
    theDruidHeCounts: () => theDruidAMasteryReads(theTrainedLevelOfASkill(c.skills.druid), theAlignmentOfHisRealm),
    theTreasury: () => theGoldACreedOrderMaySpend(L),
  });
  if (theAnswer.refused !== null || !isAHostThereToFightInTheWild(input, P)) return null;
  theClaimed.push(P.id);
  botSpend(L, theAnswer.thePrice, 0);
  const theOrder = THE_ALIGNMENT_ORDERS['grow-the-wild'];
  return {
    action: theOrder.key,
    target: theGround,
    extra: '',
    desc: `${theOrder.name} — ${theGround} in ${botTheNameOfAProvinceAsItsViewGivesIt(input, P.id) ?? ''}`,
  };
}

/** TRADE PACT (R-395..R-398): the order a bot's hero gives, or none: he buys the province he stands in
 *  when his realm's view shows the turn's checks pass there (not his realm's, its people humanoid, no realm's home
 *  province, no garrison of its holder in sight and no host of a hero of its holder there, as its view shows them: a
 *  lone hero of the holder stops nothing; the treasury beyond the wages), and
 *  no other hero of the realm buys it this turn. A bot's own simple judgement (R-329's spirit): land for gold, with no
 *  battle, is always worth it when the wages are met. An ally's land (R-395) it buys only when no unclaimed land beside
 *  him can be bought, to keep the alliance sweet. */
function theTradePactABotsHeroMakes(
  input: TheInputAComputerRealmPlansFrom,
  P: AProvinceTheBotsNameByItsIdAndPlace,
  L: ABotRealmsLedger,
) {
  const thePrice =
    thePriceOfATradePactAsItsViewShows(input, P, L) ??
    (theRichestLandBesideATradePactBuys(input, P, L, 'no realm') === null
      ? thePriceOfATradePactAsItsViewShows(input, P, L, true)
      : null);
  if (thePrice === null) return null;
  return theTradePactClaimedAndPaid(input, P, L, thePrice);
}

/** The Trade Pact's order for P, its price claimed from the ledger and P marked bought this turn. */
export function theTradePactClaimedAndPaid(
  input: TheInputAComputerRealmPlansFrom,
  P: AProvinceTheBotsNameByItsIdAndPlace,
  L: ABotRealmsLedger,
  thePrice: number,
) {
  const sig = (L.sig ??= {});
  (sig.bought ??= []).push(P.id);
  botSpend(L, thePrice, 0);
  const theOrder = THE_ALIGNMENT_ORDERS['trade-pact'];
  return {
    action: theOrder.key,
    target: '',
    extra: '',
    desc: `${theOrder.name} — ${botTheNameOfAProvinceAsItsViewGivesIt(input, P.id) ?? ''}`,
  };
}

/** A STEP TO AN ALLY'S LAND (R-395): the two orders a Neutral bot's hero gives, or none: a hero who leads no
 *  companies, not the king, and who found no land no realm holds to buy (theLandTheseHeroesBuy), steps into the
 *  richest neighbouring province an ally holds whose Trade Pact's checks pass there (none of the ally's companies
 *  there, as its view shows; the first on a tie), and buys it in the next phase. An ally's land comes last, to keep
 *  the alliance sweet. */
export function theStepToAnAllysLandABotsHeroTakes(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  P: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
  L: ABotRealmsLedger,
) {
  if (
    !P ||
    c.isKing ||
    theUnitsWithGapsOf(c).length > 0 ||
    !aRealmOfThisCreedMayGiveTheAlignmentOrder(THE_ALIGNMENT_ORDERS['trade-pact'], input.realm()?.alignment)
  )
    return null;
  const best = theRichestLandBesideATradePactBuys(input, P, L, 'an ally');
  if (!best) return null;
  const thePlace = botTheNameOfAProvinceAsItsViewGivesIt(input, best.N.id) ?? '';
  return [
    botMoveOrder(best.d, `To ${thePlace}, to buy it`),
    theTradePactClaimedAndPaid(input, best.N, L, best.thePrice),
  ];
}

/** The richest province beside P a Trade Pact buys, as its realm's view shows them (the first on a tie), or null for
 *  none: of the provinces no realm holds, or of those an ally of its realm holds. */
function theRichestLandBesideATradePactBuys(
  input: TheInputAComputerRealmPlansFrom,
  P: AProvinceTheBotsNameByItsIdAndPlace,
  L: ABotRealmsLedger,
  heldBy: 'no realm' | 'an ally',
) {
  let best: { N: AProvinceTheBotsNameByItsIdAndPlace; d: number; thePrice: number; theTax: number } | null = null;
  for (const d of [0, 1, 2, 3, 4, 5]) {
    const N = botTheNeighbourOnTheMap(input, P, d);
    if (!N) continue;
    const theTax = Number(input.view().provinces[N.id]?.tax) || 0;
    const theHolder = botBelievedOwner(input, N) ?? null;
    if (whetherTheProvinceIsItsOwnAsItsViewShows(input, N) || (heldBy === 'no realm') !== (theHolder === null))
      continue;
    // (an ally's land alone: the price of another holder's land is asked only where the hero stands)
    const thePrice = thePriceOfATradePactAsItsViewShows(input, N, L, heldBy === 'an ally', heldBy === 'an ally');
    if (thePrice === null) continue;
    if (!best || theTax > best.theTax) best = { N, d, thePrice, theTax };
  }
  return best;
}

/** The price of a Trade Pact for P as its realm's view shows it, or null when the turn's checks would refuse it there,
 *  another hero of the realm buys it this turn, a rival's host stands beside it and no host of its own can reach it,
 *  or an ally holds it and `anAllysLandToo` isn't asked (a bot buys an
 *  ally's land last, to keep the alliance sweet); with `onlyAnAllysLand`, null too where no ally holds it. */
export function thePriceOfATradePactAsItsViewShows(
  input: TheInputAComputerRealmPlansFrom,
  P: AProvinceTheBotsNameByItsIdAndPlace,
  L: ABotRealmsLedger,
  anAllysLandToo = false,
  onlyAnAllysLand = false,
): number | null {
  const v = input.view().provinces[P.id];
  if (!v || (L.sig?.bought ?? []).includes(P.id)) return null;
  const pi = input.seat;
  const theOwner = whetherTheProvinceIsItsOwnAsItsViewShows(input, P) ? pi : (botBelievedOwner(input, P) ?? null);
  const anAllyHoldsIt =
    theOwner !== null && botRelationRaw(input, pi, theOwner) === THE_STATES_TWO_REALMS_STAND_IN.allied;
  if (anAllyHoldsIt ? !anAllysLandToo : onlyAnAllysLand) return null;
  const theAnswer = whyAHeroMayNotMakeATradePact({
    theOwner,
    hisRealm: pi,
    itIsSea: theLandOf(input, P) === 'sea',
    theRace: typeof v.race === 'string' ? v.race : null,
    theTax: Number(v.tax) || 0,
    isItAHomeProvince: () => !!v.isAFoundingCapital,
    doTheHoldersCompaniesStandThere: () =>
      botTheCompaniesGarrisonedAsItsViewListsThem(input, P) > 0 ||
      // a host of the holder's its view shows there (a lone hero of his stops nothing, as in the turn)
      input.view().heroesItSees.some((h) => h.player === theOwner && h.location === P.id && h.leadsArmies),
    theTreasury: () => theGoldACreedOrderMaySpend(L),
  });
  // beside a rival's host it buys only what a host of its own can reach this turn
  return theAnswer.refused === null && !isItLandItCouldNotCover(input, P) ? theAnswer.thePrice : null;
}

const thePriceOfAConsecration = (): number => THE_ALIGNMENT_ORDERS.consecrate.theNumbers.thePrice.value;
/** Whether the realm can pay for a consecration now, beyond what it keeps back or with it. */
export const canItPayForAConsecration = (L: ABotRealmsLedger): boolean =>
  L.budget >= thePriceOfAConsecration() || (L.sig?.keptForTheHolyWar?.theConsecrations ?? 0) > 0;
/** Pays for a consecration the realm can pay for: from its budget, else with the gold kept back for a conquest's. */
export function aConsecrationIsPaidFor(L: ABotRealmsLedger): void {
  const kept = L.sig?.keptForTheHolyWar;
  if (L.budget >= thePriceOfAConsecration() || !kept || !L.sig) botSpend(L, thePriceOfAConsecration(), 0);
  else L.sig.keptForTheHolyWar = { ...kept, theConsecrations: 0 };
}

/** THE RITES OF AWAKENING AND SUPPLANTING (R-367, R-368, R-371): the order a hero standing in the
 *  province gives, with its price, or none: he wakes its ritual site, or takes it over when it is sacred to a realm not
 *  his ally, when his realm's view shows the turn's checks pass there (his realm's, the price in the purse given), and no
 *  other hero of the realm performs a rite there this turn. The caller pays the price. */
export function theWakingOfASite(
  input: TheInputAComputerRealmPlansFrom,
  P: AProvinceTheBotsNameByItsIdAndPlace,
  L: ABotRealmsLedger,
  thePurse: number,
): { readonly order: PhaseOrder; readonly thePrice: number } | null {
  const theClaimed = ((L.sig ??= {}).woken ??= []);
  if (theClaimed.includes(P.id)) return null;
  const view = input.view();
  const theSite = (view.provinces[P.id]?.features ?? []).find((f) => !!f.ritualSite);
  if (!theSite) return null;
  const itIsHisRealms = view.sight.owned.has(P.id);
  const theTreasury = () => thePurse;
  // a woken site sacred to another realm, not an ally, is supplanted (R-371); an unwoken one, woken
  const theAnswer =
    theSite.sacredTo != null
      ? whyAHeroMayNotSupplantARitualSite({
          itIsHisRealms,
          theSite,
          hisRealm: input.seat,
          isAnAlly: (other) => botRelationRaw(input, input.seat, other) === THE_STATES_TWO_REALMS_STAND_IN.allied,
          theTreasury,
        })
      : whyAHeroMayNotWakeARitualSite({ itIsHisRealms, theSite, theTreasury });
  if (theAnswer.refused !== null) return null;
  theClaimed.push(P.id);
  const theOrder = THE_ALIGNMENT_ORDERS['perform-rite'];
  const theRite = theSite.sacredTo != null ? 'Supplanting' : 'Awakening';
  return {
    thePrice: theAnswer.thePrice,
    order: {
      action: theOrder.key,
      target: theRite,
      extra: '',
      desc: `${theOrder.name} — the Rite of ${theRite} in ${botTheNameOfAProvinceAsItsViewGivesIt(input, P.id) ?? ''}`,
    },
  };
}
/** The waking a bot's hero gives where he stands: the one paid for before the march (R-423), else one the treasury
 *  pays beyond the wages; or none. */
function theAwakeningABotsHeroGives(
  input: TheInputAComputerRealmPlansFrom,
  P: AProvinceTheBotsNameByItsIdAndPlace,
  L: ABotRealmsLedger,
) {
  const thePaid = L.sig?.theRitesPaidFor?.get(P.id);
  if (thePaid) {
    L.sig?.theRitesPaidFor?.delete(P.id);
    return thePaid.order;
  }
  const theWaking = theWakingOfASite(input, P, L, theGoldACreedOrderMaySpend(L));
  if (theWaking) botSpend(L, theWaking.thePrice, 0);
  return theWaking?.order ?? null;
}

/** BLIGHT THE LAND (R-338): the order a bot's hero gives, or none: he blights the province he stands in when his
 *  view shows the turn's checks pass there (his realm's, no sea, no capital, not blighted), it is taxed no more
 *  than blighting makes up for (R-415), it holds a garrison, has one ordered this turn or raises none, no other
 *  hero of the realm blights it this turn, and the treasury, the gold kept back for blights with it (R-569), pays the
 *  price beyond the wages. The land then pays the realm more than before: 1 tax and Grave Goods (R-527). */
export function theBlightABotsHeroGives(
  input: TheInputAComputerRealmPlansFrom,
  P: AProvinceTheBotsNameByItsIdAndPlace,
  L: ABotRealmsLedger,
) {
  const sig = (L.sig ??= {});
  const theClaimed = (sig.blighted ??= []);
  const view = input.view();
  const here = view.provinces[P.id];
  const { thePrice } = THE_ALIGNMENT_ORDERS['blight-the-land'].theNumbers;
  const theGoldKept = sig.keptForItsBlights ?? 0;
  const theGold = { ...L, budget: L.budget + theGoldKept };
  if (
    !here ||
    !whetherAPurchaseLeavesTheWagesPaid(L, thePrice.value, 0) ||
    theClaimed.includes(P.id) ||
    whyAHeroMayNotBlightAProvince({
      itIsHisRealms: view.sight.owned.has(P.id),
      isItACapital: () => !!here.isAFoundingCapital,
      isItSea: () => here.terrain === 'sea',
      isItBlightedAlready: () => !!here.blighted,
      theTreasury: () => theGoldACreedOrderMaySpend(theGold),
    }).refused !== null
  )
    return null;
  if ((Number(here.tax) || 0) > THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.creedOrders.theMostTaxOfLandAnUndeadRealmBlights)
    return null;
  // blighted land raises no living company: its garrison first
  const theGarrisonItRaises = botGarrisonType(here);
  if (
    theGarrisonItRaises !== null &&
    !L.recruitedByProv[P.id]?.[theGarrisonItRaises] &&
    botTheCompaniesGarrisonedAsItsViewListsThem(input, P) === 0
  )
    return null;
  theClaimed.push(P.id);
  const fromTheGoldKept = Math.min(theGoldKept, thePrice.value);
  sig.keptForItsBlights = theGoldKept - fromTheGoldKept;
  L.budget += fromTheGoldKept;
  botSpend(L, thePrice.value, 0);
  return {
    action: THE_ALIGNMENT_ORDERS['blight-the-land'].key,
    target: '',
    extra: '',
    desc:
      THE_ALIGNMENT_ORDERS['blight-the-land'].name +
      ' in ' +
      (botTheNameOfAProvinceAsItsViewGivesIt(input, P.id) ?? ''),
  };
}

/** Proclaim Crusade and End Crusade as a bot's king gives them (R-285 to R-287): a king ends the realm's first
 *  crusade when the gold he may spend can't pay all its crusades' price again; else he proclaims one, when he can pay
 *  it, against a foe at war with his realm he doesn't crusade against yet, of those named (the foes a host of his attacks
 *  this turn: R-418): an Evil or Undead realm first (the first such in the realms' order), else the one its map
 *  shows holding the most provinces (the first on a tie). Else none. */
export function theCrusadeOrderABotsKingGives(
  input: TheInputAComputerRealmPlansFrom,
  king: Pick<Character, 'isKing'>,
  theGoldHeMaySpend: number,
  theFoesAttacked: ReadonlySet<number>,
): { action: string; target: string; extra: string; desc: string } | null {
  const pl = input.realm();
  if (!king.isKing || !pl) return null;
  const pi = input.seat;
  const theCrusades = pl.crusades ?? [];
  const thePrice = thePriceOfACrusadeForARealm(pl._goldCollectedAtTheLastEarlyWinter);
  const theRealms = input.view().realms;
  const theNameOf = (r: number) => theRealms[r]?.name ?? '';
  const theFirst = theCrusades[0];
  if (theFirst !== undefined && theGoldHeMaySpend < thePrice * theCrusades.length) {
    const theEnd = THE_ALIGNMENT_ORDERS['end-crusade'];
    return {
      action: theEnd.key,
      target: String(theFirst.against),
      extra: '',
      desc: `${theEnd.name} — ${theNameOf(theFirst.against)}`,
    };
  }
  if (theGoldHeMaySpend < thePrice) return null;
  const theFoes = theRealms.flatMap((r, i) =>
    i !== pi &&
    !r.eliminated &&
    theFoesAttacked.has(i) &&
    botRelationRaw(input, pi, i) === THE_STATES_TWO_REALMS_STAND_IN.atWar &&
    !theCrusades.some((x) => x.against === i)
      ? [i]
      : [],
  );
  const theUnholy: readonly string[] = ALIGNMENT_ABILITIES['smite-the-unholy'].theCreedsItActsAgainst;
  const theLandOf = (r: number) => input.view().provinces.filter((p) => p.owner === r).length;
  const theFoe =
    theFoes.find((r) => theUnholy.includes(theRealms[r]?.alignment ?? '')) ??
    theFoes.reduce<number | null>((best, r) => (best === null || theLandOf(r) > theLandOf(best) ? r : best), null);
  if (theFoe === null) return null;
  const theProclaim = THE_ALIGNMENT_ORDERS['proclaim-crusade'];
  return {
    action: theProclaim.key,
    target: String(theFoe),
    extra: '',
    desc: `${theProclaim.name} — ${theNameOf(theFoe)}`,
  };
}
/** Embargo as a bot's king lays it (R-391, R-392): when the gold he may spend pays its price, on a realm
 *  at war with his that his crown has met, not fallen, and that no Embargo holds at this turn's Early Winter: one of a
 *  creed whose rows field beasts first (the beasts are yours, Beast-masters: its Creature and Monster companies cost it
 *  double), else the one its map shows holding the most provinces (the first on a tie). Else none; and none until his
 *  land is safe (isItsLandSafe). */
export function theEmbargoABotsKingLays(
  input: TheInputAComputerRealmPlansFrom,
  king: Pick<Character, 'isKing'>,
  theGoldHeMaySpend: number,
): { action: string; target: string; extra: string; desc: string } | null {
  if (!king.isKing || !input.realm() || theGoldHeMaySpend < THE_PRICE_OF_AN_EMBARGO) return null;
  const pi = input.seat;
  const theRealms = input.view().realms;
  const theRivals = theRealms.flatMap((r, i) =>
    i !== pi &&
    r.met &&
    !r.eliminated &&
    botRelationRaw(input, pi, i) === THE_STATES_TWO_REALMS_STAND_IN.atWar &&
    !isARealmUnderAnEmbargo({ _embargoedUntil: r.embargoedUntil }, input.turn || 0)
      ? [i]
      : [],
  );
  const theCreedsOfBeasts: readonly string[] = [
    ALIGNMENT_ABILITIES['the-beasts-are-yours'].alignment,
    ALIGNMENT_ABILITIES['beast-mastery'].alignment,
  ];
  const theLandOf = (r: number) => input.view().provinces.filter((p) => p.owner === r).length;
  const theRival =
    theRivals.find((r) => theCreedsOfBeasts.includes(theRealms[r]?.alignment ?? '')) ??
    theRivals.reduce<number | null>((best, r) => (best === null || theLandOf(r) > theLandOf(best) ? r : best), null);
  if (theRival === null || !isItsLandSafe(input)) return null; // its gold goes to its companies first (R-412)
  const theEmbargo = THE_ALIGNMENT_ORDERS.embargo;
  return {
    action: theEmbargo.key,
    target: String(theRival),
    extra: '',
    desc: `${theEmbargo.name} — ${theRealms[theRival]?.name ?? ''}`,
  };
}
export function botSignaturePre(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  P: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
  L: ABotRealmsLedger,
) {
  const pi = input.seat;
  const pl = input.realm();
  if (!pl || !P) return null;
  const sk: Character['skills'] = asItsGuardReadsIt(c.skills) ?? {};
  const sig = L.sig ?? {}; // per-realm once-per-turn flags
  L.sig = sig;
  // each creed's order, by its row: a realm of the row's creed gives it (each `if` was a `case` of its creed)
  if (aRealmOfThisCreedMayGiveTheAlignmentOrder(THE_ALIGNMENT_ORDERS.consecrate, pl.alignment)) {
    // END a CRUSADE: the king, once a turn; he proclaims one once the march is planned
    const kept = sig.keptForTheHolyWar;
    const theGoldHeMaySpend = L.budget + (kept ? kept.theCrusades + kept.theConsecrations : 0);
    const theEnd = sig.crusade ? null : theCrusadeOrderABotsKingGives(input, c, theGoldHeMaySpend, new Set());
    if (theEnd !== null) {
      sig.crusade = true;
      return theEnd;
    }
    // CONSECRATE the ground the hero stands on (any hero whose White counts enough), at its price from the
    // ledger, unless another hero of the realm is set to consecrate it this turn
    const theClaimed = (sig.consecrated ??= []);
    if (canItPayForAConsecration(L) && !theClaimed.includes(P.id) && botConsecrateOK(input, c, P)) {
      aConsecrationIsPaidFor(L);
      theClaimed.push(P.id);
      return {
        action: THE_ALIGNMENT_ORDERS.consecrate.key,
        target: '',
        extra: '',
        desc: 'Consecrate ' + (botTheNameOfAProvinceAsItsViewGivesIt(input, P.id) ?? ''),
      };
    }
    return null;
  }
  if (aRealmOfThisCreedMayGiveTheAlignmentOrder(THE_ALIGNMENT_ORDERS['swear-a-vow'], pl.alignment)) {
    // SWEAR A VOW: a hero of no vow, standing on his realm's own ground, swears the free vow his best skill
    // suits, the king the Banner; two heroes of the realm never pick the same one in a turn, and neither the king (who leads the realm's
    // hosts) nor a hero who leads companies (the turn would refuse it) one whose bond forbids companies
    // LEND THE KING'S ARM: a king already sworn, once a turn
    const theLend =
      theVowAHeroHolds(c) !== null &&
      !sig.lent &&
      aRealmOfThisCreedMayGiveTheAlignmentOrder(THE_ALIGNMENT_ORDERS['lend-the-kings-arm'], pl.alignment)
        ? theKingsArmABotsKingLends(
            c,
            input.heroes().filter((h) => h.player === pi),
          )
        : null;
    if (theLend !== null) {
      sig.lent = true;
      return theLend;
    }
    if (theVowAHeroHolds(c) !== null || !whetherTheProvinceIsItsOwnAsItsViewShows(input, P)) return null;
    const swornThisTurn = sig.vows ?? [];
    sig.vows = swornThisTurn;
    const heLeadsOrMayLeadTheHosts = c.isKing || (asItsGuardReadsIt(c.armies) ?? []).length > 0;
    const free = theVowsStillFreeAmong(input.heroes().filter((h) => h.player === pi)).filter(
      (v) =>
        !swornThisTurn.includes(v) &&
        !(heLeadsOrMayLeadTheHosts && theVowWhoseBondForbidsAHeroToLeadCompanies({ vow: v }) !== null),
    );
    // THE BANNER IS THE KING'S (R-420): he swears it first, and no other hero takes it while he has no vow
    const isItLeftToTheKing =
      !c.isKing && input.heroes().some((h) => h.alive && h.player === pi && h.isKing && theVowAHeroHolds(h) === null);
    const theVow =
      c.isKing && free.includes(BANNER)
        ? BANNER
        : theVowABotSwearsByHisBestSkill(sk, isItLeftToTheKing ? free.filter((v) => v !== BANNER) : free);
    if (theVow === null) return null;
    swornThisTurn.push(theVow);
    return {
      action: THE_ALIGNMENT_ORDERS['swear-a-vow'].key,
      target: theVow,
      extra: '',
      desc: `${THE_ALIGNMENT_ORDERS['swear-a-vow'].name} — the ${THE_NAME_OF_EACH_VOW[theVow]}`,
    };
  }
  if (aRealmOfThisCreedMayGiveTheAlignmentOrder(THE_ALIGNMENT_ORDERS['hidden-paths'], pl.alignment)) {
    // HIDDEN PATHS (R-361): the king, once a turn, when his host stands in forest or jungle next to another
    // realm's land
    const theHiding = c.isKing && !sig.hidden ? theHiddenPathsABotsKingTakes(input, c, P) : null;
    if (theHiding !== null) {
      sig.hidden = true;
      return theHiding;
    }
    // GROW THE WILD (R-363, R-364): a hero grows the plains or desert of his realm he stands in, when his Druid
    // counts enough and the treasury pays its price beyond the wages
    return theGrowingABotsHeroGives(input, c, P, L, pl.alignment);
  }
  if (aRealmOfThisCreedMayGiveTheAlignmentOrder(THE_ALIGNMENT_ORDERS['perform-rite'], pl.alignment)) {
    // THE RITES OF AWAKENING AND SUPPLANTING (R-367, R-371): a hero wakes the ritual site of his
    // realm's province he stands in, or takes it from a realm not his ally, when the treasury pays beyond the wages
    return theAwakeningABotsHeroGives(input, P, L);
  }
  if (aRealmOfThisCreedMayGiveTheAlignmentOrder(THE_ALIGNMENT_ORDERS['spread-dread'], pl.alignment)) {
    // SPREAD DREAD (R-312): a hero with nothing better to do (not the king, leading no companies) in a province
    // neither his realm nor its ally holds (R-426), where its view shows no Terror, spreads dread there; two heroes never
    // the same province
    const theDreaded = (sig.dreaded ??= []);
    const theTerrorThere = input.view().provinces[P.id]?.terror?._terrorStacks ?? 0;
    const theHolder = botBelievedOwner(input, P);
    if (
      c.isKing ||
      (asItsGuardReadsIt(c.armies) ?? []).length > 0 ||
      input.view().sight.owned.has(P.id) || // his realm's own ground, as its view shows it
      (theHolder != null && botRelationRaw(input, pi, theHolder) === THE_STATES_TWO_REALMS_STAND_IN.allied) ||
      theTerrorThere > 0 ||
      theDreaded.includes(P.id)
    )
      return null;
    theDreaded.push(P.id);
    return {
      action: THE_ALIGNMENT_ORDERS['spread-dread'].key,
      target: '',
      extra: '',
      desc:
        THE_ALIGNMENT_ORDERS['spread-dread'].name + ' in ' + (botTheNameOfAProvinceAsItsViewGivesIt(input, P.id) ?? ''),
    };
  }
  if (aRealmOfThisCreedMayGiveTheAlignmentOrder(THE_ALIGNMENT_ORDERS['bind-the-bones'], pl.alignment)) {
    // BIND THE BONES (R-329, R-568): the king, once a turn, when he can pay for three of the skeletal companies with him
    // (his host, the garrison of a province his view shows his realm holds, and his realm's other heroes' hosts there, as
    // the turn raises them: R-327) that may rise, or for all where fewer may, and still meet the wages
    const theBinding = c.isKing && !sig.bound ? theBindingABotsKingGives(input, c, P, L) : null;
    if (theBinding !== null) {
      sig.bound = true;
      return theBinding;
    }
    // BLIGHT THE LAND (R-338, R-415): a hero blights the poor humanoid province of his realm he stands in,
    // not a capital, once it is garrisoned, when the treasury pays its price beyond the wages
    return theBlightABotsHeroGives(input, P, L);
  }
  if (aRealmOfThisCreedMayGiveTheAlignmentOrder(THE_ALIGNMENT_ORDERS.broker, pl.alignment)) {
    // WORD OF A RIVAL KING: the king's brokers first of all, the price paid as the march began
    const theWord = theWordOfAKingABotsKingBuys(input, c, sig);
    if (theWord !== null) return theWord;
    // TRADE PACT: any hero buys the humanoid province he stands in, unclaimed or another realm's not
    // his ally's, when the treasury pays its price beyond the wages
    const thePact = theTradePactABotsHeroMakes(input, P, L);
    if (thePact !== null) return thePact;
    // BROKER first, then EMBARGO: the king, once a turn each, on what the Broker leaves him; both in one turn, in two
    // phases (theEmbargoABotsKingLaysAfterHisBroker)
    const theBrokersOrder = theBrokerABotsKingGives(input, c, L, sig);
    if (theBrokersOrder !== null) return theBrokersOrder;
    return theEmbargoHePaysFor(input, c, L);
  }
  return null;
}
/** The Embargo a bot's king lays, its price claimed from the ledger: once a turn. */
function theEmbargoHePaysFor(input: TheInputAComputerRealmPlansFrom, king: Character, L: ABotRealmsLedger) {
  const sig = (L.sig ??= {});
  const theEmbargo = sig.embargo ? null : theEmbargoABotsKingLays(input, king, L.budget);
  if (theEmbargo !== null) {
    sig.embargo = true;
    botSpend(L, THE_PRICE_OF_AN_EMBARGO, 0);
  }
  return theEmbargo;
}
/** The Embargo a bot's king lays in the phase after his Broker's order, `theSignature` botSignaturePre gave him, on the
 *  gold it leaves him: he gives both in one turn. None after any other order. */
export function theEmbargoABotsKingLaysAfterHisBroker(
  input: TheInputAComputerRealmPlansFrom,
  king: Character,
  L: ABotRealmsLedger,
  theSignature: { readonly action: string } | null,
) {
  return theSignature?.action === THE_ALIGNMENT_ORDERS.broker.key ? theEmbargoHePaysFor(input, king, L) : null;
}
/** BROKER, bought from a rival king's province before a host attacks him there: the king's once a turn, its price
 *  already paid (howItGetsWordOfTheKingsItsHostsCouldReach); none when there is no such king, or once it is given. */
export function theWordOfAKingABotsKingBuys(
  input: TheInputAComputerRealmPlansFrom,
  c: Pick<Character, 'isKing'>,
  sig: NonNullable<ABotRealmsLedger['sig']>,
) {
  if (!c.isKing || sig.broker || sig.wordOf === undefined) return null;
  return theBrokersWordFrom(input, sig.wordOf, sig);
}
/** The Broker order that buys word from a province, noted as given this turn and as the province last spied. */
function theBrokersWordFrom(
  input: TheInputAComputerRealmPlansFrom,
  provId: number,
  sig: NonNullable<ABotRealmsLedger['sig']>,
) {
  sig.broker = 1;
  const pl = input.realm();
  if (pl) (pl._botSpyMemo ??= {})[provId] = input.turn;
  return {
    action: THE_ALIGNMENT_ORDERS.broker.key,
    target: `spy:${String(provId)}`,
    extra: '',
    desc: 'Broker — buy word from ' + (botTheNameOfAProvinceAsItsViewGivesIt(input, provId) ?? ''),
  };
}
/** BROKER as a bot's king gives it: hire a seen wanderer from afar, else buy a Spy report (2g); none if he isn't the
 *  king, gave it this turn, or finds nothing worth it. */
function theBrokerABotsKingGives(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  L: ABotRealmsLedger,
  sig: NonNullable<ABotRealmsLedger['sig']>,
): { action: string; target: string; extra: string; desc: string } | null {
  const pi = input.seat;
  const pl = input.realm();
  if (!pl) return null;
  if (!c.isKing || sig.broker) return null;
  const hired = L.hired ?? new Set();
  L.hired = hired;
  const heroes = input.heroes().filter((x) => x.alive && x.player === pi && !x.isKing && !x._isHeir).length;
  if (heroes < botHeroCap(input)) {
    let best: { readonly h: AWandererOnTheBrokersList; readonly w: number; readonly v: number } | null = null;
    for (const { h, w, shown } of theWanderersTheBrokerMayChooseFrom(input, c)) {
      if (hired.has(h.id)) continue;
      if (w == null || L.budget < w || !whetherAPurchaseLeavesTheWagesPaid(L, w, w)) continue;
      const v = shown - w + botHireBias(input, h) * theSignatureOrders.theWorthOfEachPointOfHireBiasToABrokersHire;
      if (!best || v > best.v) best = { h, w, v };
    }
    if (best) {
      botSpend(L, best.w);
      hired.add(best.h.id);
      sig.broker = 1;
      return {
        action: THE_ALIGNMENT_ORDERS.broker.key,
        target: `hire:${String(best.h.id)}`,
        extra: '',
        desc: 'Broker — hire ' + best.h.name,
      };
    }
  }
  const thePriceOfWord = THE_ALIGNMENT_ORDERS.broker.theNumbers.thePriceOfWordFromAProvince.value;
  if (L.budget >= thePriceOfWord) {
    const t = botSpyTarget(input, c, 99, (provId) => doItsBrokersReach(input, provId));
    if (t) {
      botSpend(L, thePriceOfWord, 0);
      return theBrokersWordFrom(input, t.X.id, sig);
    }
  }
  return null;
}
/** Whether the rites a bot's hero may perform at the ritual site he stands at are open to him there, by each rite's
 *  checks as his realm's view shows them; null where there is no site. */
function theRitesHeMayPerformIn(input: TheInputAComputerRealmPlansFrom, P: AProvinceTheBotsNameByItsIdAndPlace) {
  const pi = input.seat;
  // a ritual site as its view lists the features where he stands (R-043): one its realm has found (R-532)
  const itsOwn = whetherTheProvinceIsItsOwnAsItsViewShows(input, P);
  const site = (botTheProvinceAsItsViewListsIt(input, P.id)?.features ?? []).find(
    (f) => !!f.ritualSite && (f.discovered || f.revealedByExploring),
  );
  if (!site) return null;
  // the Wild Hunt only at a ritual site it may use, as its view shows (R-376 to R-378): its realm's rites open,
  // the site woken for it or an ally, the province held, no company there of a realm neither its own nor allied; it binds from the site's
  // own province if wild, else from a wild one beside it (R-379), the first it can pay for
  const theOwner = itsOwn ? pi : botBelievedOwner(input, P); // its own as its view shows it, else as it believes
  const isItsAlly = (other: number) => botRelationRaw(input, pi, other) === THE_STATES_TWO_REALMS_STAND_IN.allied;
  const isItsOwnOrAllied = (other: number) => other === pi || isItsAlly(other);
  const mayPerform = (theRite: 'the Wild Hunt' | 'the Rite of Blood') =>
    whyAHeroMayNotPerformARiteAtARitualSite({
      theRite,
      theRitesAreOpen: theRitesAreOpenToARealm(input.view().provinces, pi),
      theSite: site,
      hisRealm: pi,
      isAnAlly: isItsAlly,
      isTheProvinceHeldByARealm: theOwner != null,
      // a garrison its view lists there of a holder neither it nor its ally, or a host of such a realm it sees there
      doesACompanyOfARealmNotHisAllyStandThere: () =>
        (theOwner != null && !isItsOwnOrAllied(theOwner) && botTheGarrisonAsItsViewListsIt(input, P).length > 0) ||
        botVisibleCharsIn(input, pi, P).some(
          (e) =>
            e.player != null && !isItsOwnOrAllied(e.player) && theUnitsWithGapsOf(e).length > 0 && !e._justDefeated,
        ),
    }).refused === null;
  return mayPerform;
}
/** The Wild Hunt a hero standing in the province may call (R-376 to R-379), with its price and the beasts it binds;
 *  null where he may not, or the realm can't pay. The caller pays the price. */
export function theWildHuntHeMayCall(
  input: TheInputAComputerRealmPlansFrom,
  P: AProvinceTheBotsNameByItsIdAndPlace,
  L: ABotRealmsSpending,
): { readonly order: PhaseOrder; readonly thePrice: number; readonly theBeasts: readonly Army[] } | null {
  const pi = input.seat;
  const mayHuntHere = theRitesHeMayPerformIn(input, P)?.('the Wild Hunt');
  const levies = (Q: AProvinceTheBotsNameByItsIdAndPlace) => ({
    id: Q.id,
    armyTypes: theProvinceAsTheRealmSeesItNow(input, pi, Q).armyTypes, // its levies, as it sees them
    blighted: !!input.view().provinces[Q.id]?.blighted, // blighted land gives no beast (R-550)
  });
  const theSources = mayHuntHere
    ? theWildProvincesAWildHuntMayBindFrom(
        levies(P),
        [0, 1, 2, 3, 4, 5].map((i) => {
          const N = botTheNeighbourOnTheMap(input, P, i);
          return N ? levies(N) : null;
        }),
      )
    : [];
  const theSource = theSources.find((s) => L.budget >= wildHuntPrice(s.theBeast));
  if (!theSource) return null;
  const theGrade = THE_ALIGNMENT_ORDERS['perform-rite'].theNumbers.theWildHuntsGrade.value;
  return {
    thePrice: wildHuntPrice(theSource.theBeast),
    theBeasts: Array.from({ length: WILD_HUNT_UNITS }, () => ({
      type: theSource.theBeast,
      quality: theGrade,
      race: THE_RACE_OF_THE_WILD,
      unitName: '',
      _wildHuntUntilTurn: input.turn || 0,
    })),
    order: {
      action: THE_ALIGNMENT_ORDERS['perform-rite'].key,
      target: `wild hunt:${String(theSource.id)}`,
      extra: '',
      desc: 'Perform Rite — the Wild Hunt',
    },
  };
}
// PERFORM RITE (Pagan): only for an armed host standing at a ritual site with a fight ahead. The Wild
// Hunt binds two wage-free Veterans of the province's wild kind for the price of one; a large enough host that
// cannot hunt makes a Blood Offering — its two weakest for two tiers on its two strongest.
export function botRitePre(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  P: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
  L: ABotRealmsSpending,
  fightAhead: unknown,
) {
  const pl = input.realm();
  // a realm of Perform Rite's creed (its row)
  if (
    !aRealmOfThisCreedMayGiveTheAlignmentOrder(THE_ALIGNMENT_ORDERS['perform-rite'], pl?.alignment) ||
    !P ||
    !fightAhead
  )
    return null;
  const theHunt = theWildHuntHeMayCall(input, P, L);
  if (theHunt) {
    botSpend(L, theHunt.thePrice, 0);
    return theHunt.order;
  }
  const units: readonly (AUnitWithItsTurnsMarks | null | undefined)[] = theUnitsWithGapsOf(c);
  const army = units.filter((a) => a && !a._temporary && a._wildHuntUntilTurn == null && !a._isSkeletal);
  // the Rite of Blood at a usable site too (R-376 to R-378)
  if (
    army.length >= theSignatureOrders.theUnitsAHostMustHoldToMakeABloodOffering &&
    theRitesHeMayPerformIn(input, P)?.('the Rite of Blood')
  ) {
    const idx = theUnitsWithGapsOf(c)
      .map((a, i) => ({ a, i }))
      .filter((x): x is { a: Army; i: number } => Boolean(x.a && army.includes(x.a)))
      .map((x) => ({ i: x.i, v: unitBaseStrength(x.a) }))
      .sort((x, y) => x.v - y.v);
    const S = idx.slice(0, 2).map((x) => x.i),
      E = idx.slice(-2).map((x) => x.i);
    if (S.some((i) => E.includes(i))) return null;
    return {
      action: THE_ALIGNMENT_ORDERS['perform-rite'].key,
      target: 'blood offering',
      extra: `S:${S.join(',')}|E:${E.join(',')}`,
      desc: 'Perform Rite — the Rite of Blood',
    };
  }
  return null;
}
/** THE RITE OF THE LEY (R-380, R-381): the order a bot's hero gives, or none. A hero leading companies,
 *  at a ritual site his realm's view shows usable (the checks of every rite there), steps along the ley: home, to the
 *  site in his capital or the nearest beside it, when `homeIsThreatened` (a host of a realm at war near his capital);
 *  else to a site from which he has a fight he can win (`hasHeAFightFrom`: R-425). Never to a site in the land of a
 *  realm it is merely neutral with (the march would turn him back), and one rite a province a turn among its heroes. A
 *  bot's own simple judgement (R-329's spirit). */
export function theLeyABotsHeroTakes(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  P: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
  L: ABotRealmsLedger,
  homeIsThreatened: boolean,
  hasHeAFightFrom: (E: AProvinceTheBotsNameByItsIdAndPlace) => boolean,
) {
  const pi = input.seat;
  if (
    !P ||
    !aRealmOfThisCreedMayGiveTheAlignmentOrder(THE_ALIGNMENT_ORDERS['perform-rite'], input.realm()?.alignment) ||
    theUnitsWithGapsOf(c).length === 0
  )
    return null;
  const sig = (L.sig ??= {});
  const theClaimed = (sig.woken ??= []);
  if (theClaimed.includes(P.id)) return null;
  const view = input.view();
  const theSite = (view.provinces[P.id]?.features ?? []).find((f) => !!f.ritualSite);
  if (!theSite) return null;
  const isAnAlly = (other: number) => botRelationRaw(input, pi, other) === THE_STATES_TWO_REALMS_STAND_IN.allied;
  const itsOwn = whetherTheProvinceIsItsOwnAsItsViewShows(input, P);
  const theRefusal = whyAHeroMayNotPerformARiteAtARitualSite({
    theRite: 'the Rite of the Ley',
    theRitesAreOpen: theRitesAreOpenToARealm(view.provinces, pi),
    theSite,
    hisRealm: pi,
    isAnAlly,
    isTheProvinceHeldByARealm: (itsOwn ? pi : botBelievedOwner(input, P)) != null,
    doesACompanyOfARealmNotHisAllyStandThere: () => false, // (the Wild Hunt's check alone)
  }).refused;
  if (theRefusal !== null) return null;
  const isAtWarWith = (other: number | null | undefined) =>
    other != null && other !== pi && botRelationRaw(input, pi, other) === THE_STATES_TWO_REALMS_STAND_IN.atWar;
  const theEnds = theRitualSitesTheLeyReaches(view.provinces, pi, isAnAlly, P.id).flatMap((id) => {
    const E = botTheProvinceOnTheMap(input, id);
    if (!E) return [];
    const theirs = whetherTheProvinceIsItsOwnAsItsViewShows(input, E) ? pi : botBelievedOwner(input, E);
    // a column steps only into its own land, an ally's, a realm's at war with it, or no realm's
    return theirs == null || theirs === pi || isAnAlly(theirs) || isAtWarWith(theirs) ? [E] : [];
  });
  const { cols } = theMapsColumnsAndRows(input);
  const theHome = homeIsThreatened ? botTheProvinceOnTheMap(input, botHomeId(input)) : null;
  const theEnd = theHome
    ? theEnds
        .filter((E) => hexDistP(E, theHome, cols) <= 1)
        .sort((a, b) => hexDistP(a, theHome, cols) - hexDistP(b, theHome, cols))[0]
    : theEnds.find(hasHeAFightFrom);
  if (!theEnd) return null;
  theClaimed.push(P.id);
  return {
    action: THE_ALIGNMENT_ORDERS['perform-rite'].key,
    target: `ley:${String(theEnd.id)}`,
    extra: '',
    desc: `Perform Rite — the Rite of the Ley to ${botTheNameOfAProvinceAsItsViewGivesIt(input, theEnd.id) ?? ''}`,
  };
}
// RESEARCH CHOICE (R1): a bot keeps the discovery whose category / wording fits its situation — war-craft
// while at war, statecraft and wealth while expanding, espionage once other crowns are met. Public fields only.
// The turn calls it at its start, beside the plan, with the realm's own input, which it makes for the pick (R-240).
export function botResearchPick(input: TheInputAComputerRealmPlansFrom, options: Iterable<string>) {
  const war = botAtWar(input),
    met = botHasMetPlayers(input);
  const CAT: Readonly<Partial<Record<string, number>>> = {
    Military: war
      ? theResearchAndKit.theWorthOfAMilitaryDiscoveryAtWar
      : theResearchAndKit.theWorthOfAMilitaryDiscoveryAtPeace,
    Economy: war
      ? theResearchAndKit.theWorthOfAnEconomicDiscoveryAtWar
      : theResearchAndKit.theWorthOfAnEconomicDiscoveryAtPeace,
    Espionage: met
      ? theResearchAndKit.theWorthOfAnEspionageDiscoveryOnceOtherCrownsAreMet
      : theResearchAndKit.theWorthOfAnEspionageDiscoveryBeforeOtherCrownsAreMet,
    Scholarship: theResearchAndKit.theWorthOfAScholarshipDiscovery,
    Heroic: theResearchAndKit.theWorthOfAHeroicDiscovery,
    Special: theResearchAndKit.theWorthOfASpecialDiscovery,
  }; // review II A9: the data file's six categories, explicitly
  const byId: Readonly<Partial<Record<string, ADiscoverysRow>>> = DISC_BY_ID;
  const score = (id: string) => {
    const d = byId[id];
    if (!d) return -99;
    const txt = ((d.category || '') + ' ' + (d.name || '') + ' ' + (d.desc || '')).toLowerCase();
    let v = (CAT[d.category] ?? 0) * theResearchAndKit.theTimesACategorysWorthCountsInADiscoverysWorth;
    if (/war|battle|arm|siege|strength|fight|host|troop|unit|command/.test(txt))
      v += war ? theResearchAndKit.theWorthOfAWarlikeWordingAtWar : theResearchAndKit.theWorthOfAWarlikeWordingAtPeace;
    if (/tax|gold|trade|wealth|state|treasur|income|harvest/.test(txt))
      v += war
        ? theResearchAndKit.theWorthOfAWordingOfWealthAtWar
        : theResearchAndKit.theWorthOfAWordingOfWealthAtPeace;
    if (/spy|cipher|scout|explor|map|thief|steal/.test(txt))
      v += met ? theResearchAndKit.theWorthOfAWordingOfEspionageOnceOtherCrownsAreMet : 0;
    if (/sage|research|lore|scholar/.test(txt)) v += theResearchAndKit.theWorthOfAWordingOfLore;
    return v;
  };
  return [...options].filter((id) => discMayBeOffered(byId[id])).sort((a, b) => score(b) - score(a))[0]; // R-140
}
// ══ ITEMS (Sept 2026, review R3) ════
// Bots picked up hoards and never touched them. Three habits a human has: don the best kit (the engine's
// normaliseEquipment dons whatever came first), send combat kit from the court's scholars and scouts to
// the general who fights, and crack the Philosopher's Stone once the realm has an army worth promoting.
// One item pre-order per character per turn. Reads only the bot's own items.
export function botItemPre(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  roles: ABotRealmsRoles | null | undefined,
) {
  const pi = input.seat;
  const carried: readonly (Item | null | undefined)[] = theItemsWithGapsOf(c);
  const items = carried.filter((it): it is Item => Boolean(it));
  if (!items.length) return null;
  // 1. Philosopher's Stone — every unit of the realm one tier up but a skeletal one (R-191), once per game. It counts
  // only the companies the Stone would raise, by the Stone's own rule: none of the risen dead, none at the top.
  const stone = items.find((it) => thePowerAnItemWorksWhenUsed(it) === 'every unit of the realm rises a quality tier');
  if (stone) {
    const itWouldRaise = (
      a:
        | { readonly quality?: string | null | undefined; readonly _isSkeletal?: boolean | null | undefined }
        | null
        | undefined,
    ) =>
      !!a &&
      theQualityThePhilosophersStoneRaisesACompanyTo({ quality: a.quality ?? undefined, skeletal: !!a._isSkeletal }) !==
        null;
    let units = 0;
    input.heroes().forEach((x) => {
      units += theUnitsWithGapsOf(x).filter(itWouldRaise).length;
    });
    botTheProvincesOnTheMap(input).forEach((p) => {
      // its own land and garrison from its view
      if (whetherTheProvinceIsItsOwnAsItsViewShows(input, p))
        units += botTheGarrisonAsItsViewListsIt(input, p).filter(itWouldRaise).length;
    });
    if (units >= theResearchAndKit.theUnitsTheRealmMustHoldForThePhilosophersStoneToBeUsed)
      return {
        action: 'use_item',
        target: String(asItsGuardReadsIt(stone.id) ?? stone.name),
        extra: '',
        desc: 'Use ' + stone.name,
      };
  }
  // 2. Wear the best of what we carry, slot by slot
  const caps: Readonly<Partial<Record<string, number>>> = ITEM_SLOT_CAP;
  const slotted = items.filter((it) => itemSlot(it) && itemUsableBy(it, c));
  if (slotted.length) {
    const bySlot: Record<string, Item[]> = {};
    slotted.forEach((it) => {
      const k = String(itemSlot(it));
      const here = bySlot[k] ?? [];
      bySlot[k] = here;
      here.push(it);
    });
    const want: Item[] = [];
    Object.entries(bySlot).forEach(([sl, list]) => {
      list
        .sort((a, b) => itemPowerScore(b) - itemPowerScore(a))
        .slice(0, (caps[sl] ?? 0) || 1)
        .forEach((it) => want.push(it));
    });
    const wornNow = slotted.filter((it) => it.equipped === true);
    const differs = want.length !== wornNow.length || want.some((it) => !wornNow.includes(it));
    if (differs)
      return {
        action: 'equip_items',
        target: want.map((it) => String(asItsGuardReadsIt(it.id) ?? it.name)).join(','),
        extra: '',
        desc: 'Don the best kit',
      };
  }
  // 3. ITEMS GO TO THE ROLE THEY FIT (2026-09-26, a maintainer). Every character sends any item its own role does not
  // use to the realm character whose role does — duelling kit to the slayer, command kit to the general, a
  // Naval charm to the admiral, a Sage tome to the scholar, Spy / Thief / Explorer kit to those crafts — when
  // the recipient has slot room (or the item beats his worst in that slot). At most two a year, by courier.
  const myRole = botItemRoleOf(input, c, roles);
  const statsOf: Readonly<Partial<Record<string, ReadonlySet<string>>>> = BOT_ROLE_ITEM_STATS;
  const primaryOf: Readonly<Partial<Record<string, ReadonlySet<string>>>> = BOT_ROLE_ITEM_PRIMARY;
  const myStats = statsOf[myRole] ?? BOT_ROLE_ITEM_STATS.none;
  const mates = input
    .heroes()
    .filter((x): x is Character => x.alive && x.player === pi && x.id !== c.id && !x._isHeir && !isCharmedNow(input, x))
    .map((x) => ({ x, role: botItemRoleOf(input, x, roles) }));
  const gives: Record<string, number[]> = {}; // recipient id → indices
  items
    .map((it, i) => ({ it, i }))
    .sort((a, b) => itemPowerScore(b.it) - itemPowerScore(a.it))
    .forEach(({ it, i }) => {
      const e: Partial<Item['effect']> = asItsGuardReadsIt(it.effect) ?? {};
      const stat = e.stat;
      if (!stat || isMithril(it)) return;
      // 2026-09-28 (option 4): duelling kit (Melee, Archery, armour, HP, combat charms, spell schools) goes to a
      // SLAYER ahead of the general — the lair fights it wins are income; a general who holds it sends it on.
      const _toSlayer =
        myRole !== 'slayer' &&
        _BOT_DUEL_KIT.includes(stat) &&
        mates.some(({ x, role }) => role === 'slayer' && itemUsableBy(it, x));
      if (myStats.has(stat) && itemUsableBy(it, c) && !_toSlayer) return; // my own role uses it — keep it
      const sl = itemSlot(it);
      let best: { readonly x: Character; readonly sc: number } | null = null;
      for (const { x, role } of mates) {
        const st = statsOf[role] ?? BOT_ROLE_ITEM_STATS.none;
        if (!st.has(stat) || !itemUsableBy(it, x)) continue;
        let room = 1;
        if (sl) {
          const theirs = theItemsWithGapsOf(x)
            .filter((y): y is Item => Boolean(y && itemSlot(y) === sl && itemUsableBy(y, x)))
            .sort((p, q) => itemPowerScore(p) - itemPowerScore(q));
          const cap = (caps[sl] ?? 0) || 1;
          const worst = theirs[0];
          room = Math.max(0, cap - theirs.length) + (worst && itemPowerScore(worst) < itemPowerScore(it) ? 1 : 0);
        }
        if (room <= 0) continue;
        const sc =
          (primaryOf[role]?.has(stat) ? theResearchAndKit.theWorthOfTheComradeWhoseRoleMostUsesAKitsStat : 0) +
          (role === 'slayer' && _BOT_DUEL_KIT.includes(stat)
            ? theResearchAndKit.theWorthOfASlayerAsTheComradeToGetDuellingKit
            : 0) +
          room;
        if (!best || sc > best.sc) best = { x, sc };
      }
      if (best) {
        const k = String(best.x.id);
        const here = gives[k] ?? [];
        gives[k] = here;
        here.push(i);
      }
    });
  const ranked = Object.entries(gives).sort(([, a], [, b]) => b.length - a.length)[0];
  if (!ranked) return null;
  const [rid, given] = ranked;
  const idx = given.sort((a, b) => a - b).slice(0, theResearchAndKit.theMostKitSentToOneComradeInATurn);
  const rc = input.heroes().find((x) => x.id === +rid); // a hero of its own
  return {
    action: 'give_item',
    target: idx.join(','),
    extra: rid,
    desc: 'Send kit to ' + (rc ? rc.name : 'a comrade'),
  };
}
// Which role a character's KIT should serve. Leaders are generals (the admiral and flying general keep their
// own names), armed kings and defenders fight, specialists are their craft.
export function botItemRoleOf(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  roles: ABotRealmsRoles | null | undefined,
): string {
  if (c._botRole === 'admiral' || c._botRole === 'skygeneral') return c._botRole;
  if (roles?.leaders.includes(c.id)) return 'general';
  if (c.isKing) return theUnitsWithGapsOf(c).length ? 'general' : 'slayer';
  if (c._botRole === 'defender') return 'defender';
  if (c._botRole !== undefined && BOT_SPECIALIST_ROLES.has(c._botRole)) return c._botRole;
  return theUnitsWithGapsOf(c).length ? 'general' : 'none';
}
/** The duelling kit's stats, which content lists. */
export const _BOT_DUEL_KIT = THE_STATS_OF_THE_DUELLING_KIT_A_COMPUTER_REALM_GIVES_ITS_SLAYER;
// `navalBonus` is what a copy of the Kraken Figurehead dealt before 12 September 2026 carries for `fleetQuality`
export const BOT_ROLE_ITEM_STATS = {
  general: new Set([
    ..._BOT_DUEL_KIT,
    'tactical',
    'march',
    'armyBonus',
    'aura',
    'undeadBonus',
    'siegeBonus',
    'homeDefBonus',
    'druid',
  ]),
  slayer: new Set(_BOT_DUEL_KIT),
  admiral: new Set([..._BOT_DUEL_KIT, 'naval', 'fleetQuality', 'navalBonus', 'navalMove', 'tactical']),
  skygeneral: new Set([..._BOT_DUEL_KIT, 'druid', 'tactical', 'march']),
  defender: new Set([..._BOT_DUEL_KIT, 'tactical', 'homeDefBonus', 'armyBonus']),
  mage: new Set([
    'white',
    'psychic',
    'illusory',
    'elemental',
    'necromancy',
    'castSpell',
    'maxHp',
    'armour',
    'combatUse',
  ]),
  scholar: new Set(['sage', 'castSpell']),
  scout: new Set(['explorer', 'spyAuto', 'oracle']),
  spy: new Set(['spy', 'untargetable', 'hidden', 'spyAuto', 'oracle']),
  thief: new Set(['thief', 'untargetable', 'hidden']),
  none: new Set([]),
};
// the stats a role is the FIRST home for (breaks ties between several willing recipients)
export const BOT_ROLE_ITEM_PRIMARY = {
  general: new Set(['tactical', 'march', 'armyBonus', 'aura', 'undeadBonus', 'siegeBonus']),
  slayer: new Set(_BOT_DUEL_KIT),
  admiral: new Set(['naval', 'fleetQuality', 'navalBonus', 'navalMove']),
  skygeneral: new Set(['druid']),
  mage: new Set(['white', 'psychic', 'illusory', 'elemental', 'necromancy', 'castSpell']),
  scholar: new Set(['sage']),
  scout: new Set(['explorer']),
  spy: new Set(['spy', 'untargetable', 'hidden']),
  thief: new Set(['thief']),
};
// ALLIED FRONT (review R7): a target within two hexes of an allied realm's field host is worth more — two
// crowns pressing one border beat two crowns pressing two. Only hosts the bot can see, each counted as its report
// shows him, as a rival's host is (theCompaniesOfAHostAsTheRealmSeesThem: the band's reckoning where it names only
// the band).
export function botAllyNear(
  input: TheInputAComputerRealmPlansFrom,
  X: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
) {
  const pi = input.seat;
  if (!X) return false;
  // the heroes it sees in X and beside it (botVisibleCharsIn: its own and those its view shows there)
  const near: AProvinceTheBotsNameByItsId[] = [X];
  for (let i = 0; i < 6; i++) {
    const N = botTheNeighbourOnTheMap(input, X, i);
    if (N) near.push(N);
  }
  return near.some((P) =>
    botVisibleCharsIn(input, pi, P).some(
      (e) =>
        e.player != null &&
        e.player !== pi &&
        theCompaniesOfAHostAsTheRealmSeesThem(input, pi, e).length >=
          theAlliesAndLairs.theUnitsAnAlliedHostMustLeadToCountAsAnAlliedFront &&
        botRelationRaw(input, pi, e.player) === THE_STATES_TWO_REALMS_STAND_IN.allied,
    ),
  );
}
// ══ ENEMY INTEL (Sept 2026, a maintainer: track enemy generals and heroes) ════
// What the realm SAW this turn of rival characters, remembered on the player record for six turns:
// p._botIntel.generals[charId] = {turn, provId, units, strength, name, player, isKing} for anyone leading
// troops, p._botIntel.heroes for the unarmed. Only characters botSeesChar can see are recorded, so the
// memory is exactly what a human's past reports hold. A remembered host that is no longer visible still
// counts against a target for three turns (it may still be there), and remembered heroes are hunted.
// botUpdateIntel, which records what the realm saw, and botEnemyIntel, which reads it back, are in bots/strategy.ts.
// Remembered at-war hosts last seen in province `provId` within three turns and not visible now: {units,strength};
// with `onlyOf`, only that realm's hosts.
export function botRememberedHostAt(input: TheInputAComputerRealmPlansFrom, provId: number, onlyOf?: number | null) {
  const pi = input.seat;
  const I = botEnemyIntel(input);
  let units = 0,
    strength = 0;
  const turn = input.turn || 0;
  Object.entries(I.generals).forEach(([k, r]) => {
    if (
      r.provId !== provId ||
      turn - r.turn > theAlliesAndLairs.theTurnsAnEarlierHostStillCountsAgainstATarget ||
      botRelationRaw(input, pi, r.player) !== THE_STATES_TWO_REALMS_STAND_IN.atWar
    )
      return;
    if (onlyOf != null && r.player !== onlyOf) return;
    if (theRealmHasWordThatTheHeroFell(input, +k)) return; // dead only as the realm knows (R-043)
    // visible hosts are counted by the scorer itself: a hero its view shows
    if (input.view().heroesItSees.some((h) => h.id === +k)) return;
    units += r.units;
    strength += r.strength;
  });
  return { units, strength };
}
// The margin demanded against an enemy HOST (a maintainer): a base margin for a small column, rising per unit to a
// ceiling (the schema's `missionsAlliesAndLairs`).
export function botHostMargin(base: number, hostUnits: number) {
  if (!(hostUnits > 0)) return base;
  return Math.max(
    base,
    Math.min(
      theAlliesAndLairs.theMostMarginAHostAsksOfAFoesHost,
      theAlliesAndLairs.theMarginAHostAsksOfAFoesColumnAtOrBelowTheMarginsThreshold +
        theAlliesAndLairs.theMarginEachUnitBeyondTheMarginsThresholdAddsToWhatAHostAsks *
          Math.max(0, hostUnits - theAlliesAndLairs.theUnitsOfAFoesHostBeyondWhichTheMarginRises),
    ),
  );
}
// ══ LAIRS BY RUMOUR (Sept 2026, a maintainer: Hunting Rumours first, clear at 80%+, weakest first) ════
// A rumour is bought (1–4g by grade) by the hero who would fight, and the engine records the odds band it
// told him (f._rumourOdds[pi] — the same five bands the player reads). Only a band of "almost certain"
// (80%+) sends him in. A rumour by another hero, or older than three turns, or bought before the hero
// gained a level, is stale. Lairs are taken weakest grade first.
export const BOT_LAIR_GRADE = { '': 0, Weak: 0, Moderate: 1, Powerful: 2, Legendary: 3 };
// botRumourFor (a hero's rumour of a lair, while it holds) is in bots/strategy.ts; the rating the rumour saves is the
// rule's (rules-on-plain-values/a-heros-rating-against-a-lair-the-hunting-rumours-save-beside-the-odds-he-was-told.ts).
// Candidate lairs for this hero: {X,li,f,grade,d,rumour}. `maxD` hops through own/allied/unowned ground.
export function botLairCandidates(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  maxD: number,
  standsAt: number = c.location,
) {
  const pi = input.seat;
  const from = botTheProvinceOnTheMap(input, standsAt);
  if (!from) return [];
  const grades: Readonly<Partial<Record<string, number>>> = BOT_LAIR_GRADE;
  const costs: Readonly<Partial<Record<string, number>>> = RUMOUR_COST_BY_POWER;
  const out: ALairCandidate[] = [];
  botTheProvincesOnTheMap(input).forEach((X) => {
    if (theLandOf(input, X) === 'sea' || !botKnows(input, X.id)) return;
    const bo = botBelievedOwner(input, X);
    if (bo != null && bo !== pi && botRelationRaw(input, pi, bo) !== THE_STATES_TWO_REALMS_STAND_IN.allied) return;
    // its land as its view gives it; the lairs its map shows, found or revealed by its exploring, as
    // its view lists them
    botKnownFeaturesAndTheirPlaces(input, pi, X).forEach(({ f, li }) => {
      if (f.cleared || f.ritualSite || f.barrow) return;
      const d = X.id === from.id ? 0 : botPathLen(input, pi, from, X.id, true);
      if (d == null || d > maxD) return;
      const grade = (f.monster?.power ?? '') || (f.tier ?? '');
      out.push({
        X: theProvinceAPlanNames(input, X),
        li,
        f,
        grade: grades[grade] ?? 0,
        price: (costs[grade] ?? 0) || 1,
        d,
        rumour: f.monster ? botRumourFor(input, pi, c, f) : { band: THE_HIGHEST_RUMOUR_BAND },
      });
    });
  });
  return out.sort((a, b) => a.grade - b.grade || a.d - b.d);
}
// The slayer's (or any fighter's) year: search a lair his rumour rates 80%+; else buy the rumour on the
// weakest lair he has not assessed; else null (train). Fighters only: Melee or Archery 3+.
// Sept 2026 (a maintainer): the guardian-killer's LADDER. The guardian ladder is tuned to a benchmark hero per grade
// (each grade has the hit points, items and skills its guardians ask), so the slayer trains Melee and Archery
// first, then Melee further, a battle school, and on. He clears a lair only on his own fresh top-band rumour (80%+), takes the lowest grade on the
// map first, and does not buy a rumour on a grade above one his current rating has already been told is too
// hard — he trains until the rating changes (a level, an item) and asks again.
// 2026-09-26 (a maintainer): the slayer's ladder now carries a BATTLE SCHOOL from the start, rung by rung
// between Melee, Archery and the school (the rungs' levels are the schema's). The school is Elemental unless
// another duelling school (Necromancy, Psychic, White) is already the hero's strongest: the auto encounter
// plan casts that school's spell in every lair fight (autoEncounterPlan → CA:), so every level is used.
export function botSlayerSchool(c: { readonly skills?: Character['skills'] | null | undefined } | null | undefined) {
  const s: Readonly<Partial<Record<string, number>>> = { ...c?.skills };
  const schools: [string, ...string[]] = ['elemental', 'necromancy', 'psychic', 'white'];
  return schools.sort(
    (a, b) => (Number(s[b]) || 0) - (Number(s[a]) || 0) || (a === 'elemental' ? -1 : b === 'elemental' ? 1 : 0),
  )[0];
}
export function botSlayerTrainSkill(c: Character) {
  const s: Readonly<Partial<Record<string, number>>> = { ...asItsGuardReadsIt(c.skills) };
  const sch = botSlayerSchool(c);
  // 2026-09-28 (a maintainer): never a skill already at 5 — Practice cannot take it further (levels 6–9 come only from
  // experience). The ladder's rungs are the schema's
  // `missionsAlliesAndLairs`, then his other combat schools; null when all are at 5.
  const L: readonly (readonly [skill: string, to: number])[] = [
    ['melee', theAlliesAndLairs.theLevelOfMeleeTheSlayersLadderFirstAsksOf],
    ['archery', theAlliesAndLairs.theLevelOfArcheryTheSlayersLadderFirstAsksOf],
    [sch, theAlliesAndLairs.theLevelOfASchoolTheSlayersLadderFirstAsksOf],
    ['melee', theAlliesAndLairs.theLevelOfMeleeTheSlayersLadderNextAsksOf],
    [sch, theAlliesAndLairs.theLevelOfASchoolTheSlayersLadderNextAsksOf],
    ['melee', theAlliesAndLairs.theLevelOfMeleeTheSlayersLadderThenAsksOf],
    [sch, theAlliesAndLairs.theLevelOfASchoolTheSlayersLadderThenAsksOf],
    [sch, theAlliesAndLairs.theLevelOfASchoolTheSlayersLadderFinallyAsksOf],
    ['archery', theAlliesAndLairs.theLevelOfArcheryTheSlayersLadderFinallyAsksOf],
    ['elemental', theAlliesAndLairs.theLevelOfEachOtherBattleSchoolTheSlayersLadderEndsWith],
    ['necromancy', theAlliesAndLairs.theLevelOfEachOtherBattleSchoolTheSlayersLadderEndsWith],
    ['psychic', theAlliesAndLairs.theLevelOfEachOtherBattleSchoolTheSlayersLadderEndsWith],
    ['white', theAlliesAndLairs.theLevelOfEachOtherBattleSchoolTheSlayersLadderEndsWith],
  ];
  for (const [k, to] of L) {
    if ((Number(s[k]) || 0) < Math.min(THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN, to)) return k;
  }
  return null;
}
// 2026-09-28 (a maintainer: slayers clear too few lairs): a rumour costs 1–4g and is paid from the TREASURY when the
// Hunt Rumours phase resolves, not from the muster budget, which the leaders (who plan first) usually spend to
// nothing: the rumour goes ahead whenever the treasury itself can pay it with a little to spare.
// BOT_RUMOUR_FUND_PER_SLAYER (each slayer's share of the rumour fund) is in bots/strategy.ts.
export function botRumourAffordable(input: TheInputAComputerRealmPlansFrom, L: ABotRealmsLedger, price: number) {
  return (
    (Number(L.rumourFund) || 0) >= price ||
    L.budget >= price + theAlliesAndLairs.theGoldAboveARumoursPriceTheMusterBudgetMustHold ||
    (Number(input.realm()?.gold) || 0) >= price + theAlliesAndLairs.theGoldAboveARumoursPriceTheTreasuryMustHold
  );
}
export function botSpendRumour(L: ABotRealmsLedger, price: number) {
  const f = Math.min(Number(L.rumourFund) || 0, price);
  L.rumourFund = (Number(L.rumourFund) || 0) - f;
  if (L.theGoldTheWagesLeave !== undefined) L.theGoldTheWagesLeave -= f; // the fund is the chest's gold too
  botSpend(L, price - f, 0);
}
// ══ THE SLAYER'S LADDER (2026-09-28, a maintainer) ════
// Each of the ladder's numbers is named, with what it weighs, in the schema's `lair` kind
// (src/schemas/the-weights-of-a-bot-version-…ts); its value is the weights file's.
// • He searches a lair on a rumour from the band that sends him in.
// • Enough lairs cleared of a grade and that grade is his: he searches its lairs with no rumour at all (and any
//   grade below).
// • Enough more cleared of his own grade and he hunts a rumour of the grade above. A good reading → he goes;
//   a poor one → he clears more of his own grade before asking again (c._botLadder.retryAt). One clear of the
//   grade above keeps him asking about it until it is his.
// • He rests before a hunt when hurt (Rest heals 30% a phase), and searches the lairs he can reach in the year,
//   up to his most; every search after the first carries `_botMinHp`: the engine turns it into a Rest if the
//   earlier fight left him under that share of his hit points.
// Each number of the ladder is the weights of the seat in play, `lair`, by name.
export const BOT_LAIR_WEAK_BAND = (): number =>
    THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.lair.theRumourBandFromWhichAHeroRisksAWeakLair,
  BOT_LAIR_WEAK_HP = (): number => THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.lair.theShareOfHisHitPointsAHeroRisksAWeakLairWith,
  BOT_LAIR_REACH = (): number => THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.lair.theProvincesAwayAHeroLooksForALair,
  BOT_LAIR_MAX_RUMOURS = (): number => THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.lair.theMostRumoursAHeroBuysAYear; // 2026-09-28 (options 3, 5)
// 2026-09-29 (a maintainer, study C4): PROMOTE_AT and RETRY_EXTRA lowered — the rumour still decides whether he goes
// in, so asking sooner costs a few gold, not a life.
// The tuning knobs BOT_LAIR_GO_BAND_HI and BOT_LAIR_REASK_GAIN are in bots/strategy.ts.
export function botGoBand(g: number) {
  return g > 0 ? BOT_LAIR_GO_BAND_HI() : BOT_LAIR_GO_BAND();
}
export const BOT_LAIR_GO_BAND = (): number =>
    THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.lair.theRumourBandThatSendsAHeroIntoAWeakLair,
  BOT_LAIR_OWN_AFTER = (): number => THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.lair.theLairsOfAGradeClearedThatMakeItAHerosOwn,
  BOT_LAIR_PROMOTE_AT = (): number =>
    THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.lair.theLairsOfHisOwnGradeClearedBeforeAHeroAsksOfTheGradeAbove,
  BOT_LAIR_RETRY_EXTRA = (): number =>
    THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.lair.theLairsMoreOfHisOwnGradeAHeroClearsAfterAPoorReading,
  BOT_LAIR_MIN_HP = (): number =>
    THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.lair.theShareOfHisHitPointsBelowWhichAHeroRestsBeforeAHunt,
  BOT_LAIR_NEXT_HP = (): number =>
    THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.lair.theShareOfHisHitPointsBelowWhichAHerosNextSearchBecomesARest,
  BOT_LAIR_MAX_SEARCHES = (): number => THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.lair.theMostLairsAHeroSearchesAYear;
export const BOT_LAIR_GN = ['Weak', 'Moderate', 'Powerful', 'Legendary'];
// 2026-09-29 (a maintainer): PROMOTION ON STRENGTH as well as kills. A hero who owns his grade and is already
// kitted or trained for the grade above asks about it without waiting for the kill count: equipped items
// at least BOT_LAIR_STRONG_ITEMS[g], OR his best fighting skill (Melee, Archery or a duelling school,
// items included) at least BOT_LAIR_STRONG_SKILL[g]. Indexed by the grade he would move UP to; each value is the
// schema's `lair` kind's, named there.
// The first of each (towards Weak) is never read: no hero moves up to the weakest grade (botLairStrongFor).
export const BOT_LAIR_STRONG_ITEMS = (): readonly number[] => [
    0,
    THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.lair.theItemsAHeroCarriesToAskOfModerateLairsEarly,
    THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.lair.theItemsAHeroCarriesToAskOfPowerfulLairsEarly,
    THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.lair.theItemsAHeroCarriesToAskOfLegendaryLairsEarly,
  ],
  BOT_LAIR_STRONG_SKILL = (): readonly number[] => [
    0,
    THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.lair.theFightingSkillAHeroHasToAskOfModerateLairsEarly,
    THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.lair.theFightingSkillAHeroHasToAskOfPowerfulLairsEarly,
    THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.lair.theFightingSkillAHeroHasToAskOfLegendaryLairsEarly,
  ]; // 2026-09-29 (a maintainer, study C4): lowered
/** Whether a hero is strong enough to ask of a lair of the grade: his items, or his best fighting skill as the turn
 *  counts it (`theAlignmentOfHisRealm`: the realm he serves, R-260). */
export function botLairStrongFor(
  c: Character | null | undefined,
  g: number,
  theAlignmentOfHisRealm: string | null | undefined,
) {
  if (!c || g < 1 || g > 3) return false;
  const n = activeItems(c).length;
  const best = Math.max(
    ...['melee', 'archery', 'elemental', 'necromancy', 'psychic', 'white'].map(
      (k) => Number(effSkillOf(c, k, [], theAlignmentOfHisRealm, "against a lair's guardians")) || 0, // a vow's boon there too
    ),
  );
  return n >= Number(BOT_LAIR_STRONG_ITEMS()[g]) || best >= Number(BOT_LAIR_STRONG_SKILL()[g]);
}
export function botLairTiers(c: Character, theAlignmentOfHisRealm: string | null | undefined) {
  const K: Readonly<Partial<Record<string, number>>> = asItsGuardReadsIt(c._botLairKills) ?? {};
  const k = (g: number) => Number(K[String(BOT_LAIR_GN[g])]) || 0;
  const lad: NonNullable<Character['_botLadder']> = asItsGuardReadsIt(c._botLadder) ?? {};
  let cur = -1;
  for (let g = 0; g < 4; g++) if (k(g) >= BOT_LAIR_OWN_AFTER()) cur = g;
  // R-586: the Weak grade is his own, with no rumour, from the skill a hero alone needs to be sent hunting
  const hisSkills: Character['skills'] = asItsGuardReadsIt(c.skills) ?? {};
  if (
    cur < 0 &&
    Math.max(Number(hisSkills.melee) || 0, Number(hisSkills.archery) || 0) >=
      THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.missionsLairPlan.theMeleeOrArcheryLevelBelowWhichAHeroIsNotSentHuntingAlone
  )
    cur = 0;
  let up: number | null = null;
  if (cur < 0) up = 0;
  else if (
    cur < 3 &&
    (k(cur) >= BOT_LAIR_PROMOTE_AT() ||
      k(cur + 1) >= theAlliesAndLairs.theLairsOfTheGradeAboveClearedThatKeepAHeroAskingAboutIt ||
      botLairStrongFor(c, cur + 1, theAlignmentOfHisRealm)) &&
    k(cur) >= (Number(lad.retryAt) || 0)
  )
    up = cur + 1;
  return { cur, up, k };
}
export function botLairPlan(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  pre: readonly AnOrderAsThePassesReadIt[],
  L: ABotRealmsLedger | null | undefined,
) {
  const mv = theLairOrdersOfAHero(input, c, pre, L);
  return mv ? botFillOrders(input, c, pre, mv) : null;
}
/** The orders of a hero's hunt after `pre`: his rests, his steps, the rumours he asks and the lairs he searches; null
 *  where he has none to give. `at` (a hero who leads companies): the province he stands in once `pre` is done, and how
 *  far from it he looks; `onlyInItsOwnLand`: he walks to no lair outside his realm's land. */
export function theLairOrdersOfAHero(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  pre: readonly AnOrderAsThePassesReadIt[],
  L: ABotRealmsLedger | null | undefined,
  at?: { readonly province: number; readonly reach: number; readonly onlyInItsOwnLand?: boolean },
): ALairOrder[] | null {
  const pi = input.seat;
  const sk: Character['skills'] = asItsGuardReadsIt(c.skills) ?? {};
  const melee = Number(sk.melee) || 0,
    archery = Number(sk.archery) || 0;
  const _cs = Math.max(Number(sk.elemental) || 0, Number(sk.necromancy) || 0, Number(sk.psychic) || 0);
  if (
    melee < theLairPlan.theMeleeOrArcheryLevelBelowWhichAHeroIsNotSentHuntingAlone &&
    archery < theLairPlan.theMeleeOrArcheryLevelBelowWhichAHeroIsNotSentHuntingAlone &&
    melee + archery < theLairPlan.theMeleeAndArcheryLevelsTogetherBelowWhichAHeroIsNotSentHuntingAlone &&
    !(
      melee >= theLairPlan.theMeleeLevelFromWhichACombatSchoolCanOpenTheHuntingGate &&
      melee + archery + _cs >= theLairPlan.theLevelsOfMeleeArcheryAndACombatSchoolTogetherThatOpenTheHuntingGate
    )
  )
    return null; // a combat school counts toward the gate (the rumour still decides)
  const P = botTheProvinceOnTheMap(input, at?.province ?? c.location);
  if (!P) return null;
  const cands = botLairCandidates(input, c, at?.reach ?? BOT_LAIR_REACH(), P.id).filter(
    (x) => x.f.monster && (!at?.onlyInItsOwnLand || x.X.id === P.id || input.view().sight.owned.has(x.X.id)),
  );
  if (!cands.length) return null; // option 5: six hops
  const rating = aHerosRatingAgainstALairAsTheHuntingRumoursSaveIt(c);
  const lad = c._botLadder ?? {};
  c._botLadder = lad;
  const told = (f: AFeatureAsTheBotsKnowIt) => {
    const r = f.rumourOdds; // the odds its report told it, as its view carries them (R-043)
    return r?.charId === c.id &&
      (input.turn || 0) - r.turn <= theLairPlan.theTurnsAnAssessmentOfALairStaysGoodForTheHeroWhoAskedIt &&
      !(asItsGuardReadsIt(r.rating) != null && rating < r.rating) &&
      !(BOT_LAIR_REASK_GAIN() > 0 && asItsGuardReadsIt(r.rating) != null && rating >= r.rating + BOT_LAIR_REASK_GAIN())
      ? r
      : null;
  }; // an assessment still good for him
  // A FIGHT THAT COULD GO EITHER WAY (R-583): a hero who is no king takes one where his realm could bear his loss.
  // Another of its heroes has beaten a guardian; or one of its heroes knows White magic and the lair lies in the realm's
  // own land (Resurrect raises a body in the caster's own province); or its creed returns its fallen and it holds
  // consecrated ground for him to rise on, where the lair's land is not blighted as its map shows it (the return never
  // reaches a hero slain on blighted land). A king never does.
  const itsOthers = input.heroes().filter((h) => h.player === pi && h.id !== c.id);
  const anotherHasBeatenAGuardian = itsOthers.some(
    (h) =>
      !h.isKing && // a king's own wins are no second hunter: he hunts only where his march leaves him
      Object.values(asItsGuardReadsIt(h._botLairKills) ?? {}).some((n) => (n ?? 0) > 0),
  );
  const anotherKnowsWhiteMagic = itsOthers.some(
    (h) => theSchoolLevelAHeroCastsAtAfterTheseOrders(input, h, 'white', []) >= 1,
  );
  const itsCreedReturnsHim =
    theReturnARealmsAlignmentGivesItsFallen(input.realm()?.alignment) !== null &&
    consecratedIds(input.realm()).length > 0;
  const hisRealmCouldBearHisLossAt = (x: ALairCandidate) =>
    !c.isKing &&
    (anotherHasBeatenAGuardian ||
      (itsCreedReturnsHim && !input.view().provinces[x.X.id]?.blighted) ||
      (anotherKnowsWhiteMagic && input.view().sight.owned.has(x.X.id)));
  /** The rumour band that sends him into this lair: the confident one, or "it could go either way" where his realm
   *  could bear his loss. */
  const theGoBandOf = (x: ALairCandidate) =>
    hisRealmCouldBearHisLossAt(x)
      ? Math.min(
          botGoBand(x.grade),
          THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.lair.theRumourBandAHeroWhoseRealmCouldBearHisLossRisks,
        )
      : botGoBand(x.grade);
  let T = botLairTiers(c, input.realm()?.alignment);
  // a fresh "below the bar" on the grade above: clear two more of his own grade before he asks again
  if (
    T.up != null &&
    T.cur >= 0 &&
    T.up > T.cur &&
    cands.some(
      (x) =>
        x.grade === T.up &&
        (() => {
          const r = told(x.f);
          return (
            r &&
            r.band < theGoBandOf(x) &&
            (input.turn || 0) - r.turn <= theLairPlan.theTurnsAFreshLowAssessmentOfTheGradeAboveHoldsBackAskingAgain
          );
        })(),
    ) &&
    !((Number(lad.retryAt) || 0) > T.k(T.cur))
  ) {
    lad.retryAt = T.k(T.cur) + BOT_LAIR_RETRY_EXTRA();
    T = botLairTiers(c, input.realm()?.alignment);
  }
  const mhp0 = c.maxHp,
    hp0 = asItsGuardReadsIt(c.hp) ?? mhp0;
  // option 3: a WEAK lair on a middling rumour ("the odds favour you") when he stands at full health
  const weakRisk = (x: ALairCandidate) =>
    x.grade === 0 && x.rumour !== null && x.rumour.band >= BOT_LAIR_WEAK_BAND() && x.rumour.band < BOT_LAIR_GO_BAND();
  const searchable = (x: ALairCandidate) =>
    (T.cur >= 0 && x.grade <= T.cur) ||
    (x.rumour !== null && x.rumour.band >= theGoBandOf(x)) ||
    (weakRisk(x) && hp0 >= mhp0 * BOT_LAIR_WEAK_HP());
  const askable = (x: ALairCandidate) =>
    T.up != null && x.grade === T.up && !x.rumour && !told(x.f) && L && botRumourAffordable(input, L, x.price);
  if (!cands.some(searchable) && !cands.some(askable)) return null;
  // rest first when hurt: up to the health bar, a share of his hit points a phase
  const mhp = c.maxHp,
    hp = asItsGuardReadsIt(c.hp) ?? mhp;
  const per = Math.max(1, Math.ceil(mhp * REST_HEAL_PCT));
  const restN = hp < mhp * BOT_LAIR_MIN_HP() ? Math.ceil((mhp * BOT_LAIR_MIN_HP() - hp) / per) : 0;
  const mv: ALairOrder[] = [];
  for (let i = 0; i < restN && pre.length + mv.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON; i++)
    mv.push({ action: 'rest', target: '', extra: '', desc: 'Rest before the hunt' });
  const left = () => THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - pre.length - mv.length;
  let pos = P,
    searches = 0,
    asked = 0;
  const used = new Set<string>(),
    askedProv = new Set<number>();
  // 2026-09-29 (a maintainer: bots never climb past Weak lairs): once his ladder says the grade above is due
  // (T.up > T.cur), the year's FIRST move is to hear the talk of that grade, before farming his own. The loop
  // below only reached the rumour branch when no searchable own-grade lair was left in reach, so a slayer with
  // Weak lairs about him cleared Weak lairs forever and never asked about a Moderate one (40 bot games, 30
  // turns: 50 heroes past six Weak kills, 17 Moderate rumours heard in all).
  const preferAsk = T.cur >= 0 && T.up != null && T.up > T.cur;
  while (left() > 0) {
    const aopts =
      asked < BOT_LAIR_MAX_RUMOURS()
        ? cands
            .filter((x) => !askedProv.has(x.X.id) && askable(x))
            .map((x) => ({ x, d: x.X.id === pos.id ? 0 : botPathLen(input, pi, pos, x.X.id, true) }))
            .filter((o): o is ALairInReach => o.d != null && o.d + 1 <= left())
            .sort((a, b) => a.d - b.d)
        : [];
    const opts =
      preferAsk && asked === 0 && aopts.length
        ? []
        : searches < BOT_LAIR_MAX_SEARCHES()
          ? cands
              .filter((x) => !used.has(theLairsKey(x)) && searchable(x))
              .map((x) => ({ x, d: x.X.id === pos.id ? 0 : botPathLen(input, pi, pos, x.X.id, true) }))
              .filter((o): o is ALairInReach => o.d != null && o.d + 1 <= left())
              .sort((a, b) => a.d - b.d || b.x.grade - a.x.grade)
          : [];
    const o = opts[0];
    if (o !== undefined) {
      const path = o.d > 0 ? (botPathDirs(input, pi, pos, o.x.X.id, left() - 1, true) ?? []) : [];
      if (o.d > 0 && path.length !== o.d) {
        used.add(theLairsKey(o.x));
        continue;
      }
      path.forEach((d) => mv.push(aMoveOrderOnThePath(d, 'Seek the lair in ' + theNameOf(input, o.x.X))));
      // R-158: Invisibility waits while he leads armies, so a leader doesn't cast it before the lair; R-481: but he
      // casts it on his king standing with him (no march before it), where it would hide the king now
      const theKing = theKingAComputerMageHidesWithInvisibility(input, c, [...pre, ...mv]);
      if (
        searches === 0 &&
        theSchoolLevelAHeroCastsAtAfterTheseOrders(input, c, 'illusory', pre) >= 1 && // his items' levels too
        (invisibilityWouldHideTheHeroNow(c) || theKing !== null) &&
        left() >= theLairPlan.theOrdersAHeroMustHaveLeftToCastThePreHuntSpell
      )
        mv.push(
          theCastOfInvisibilityAComputerMageGives(
            theKing,
            theNameOfTheSpell('invisibility'),
            'Cast Invisibility (before the lair)',
          ),
        );
      const own = T.cur >= 0 && o.x.grade <= T.cur;
      const so: ALairOrder = {
        action: 'search',
        target: String(o.x.li),
        extra: '',
        desc: 'Search Lair' + (own ? ' (his own grade)' : ''),
        prov: o.x.X.id,
      };
      if (searches > 0) so._botMinHp = BOT_LAIR_NEXT_HP();
      if (!own && weakRisk(o.x)) so._botMinHp = BOT_LAIR_WEAK_HP(); // a middling-rumour Weak lair only at full health
      mv.push(so);
      used.add(theLairsKey(o.x));
      pos = o.x.X;
      searches++;
      continue;
    }
    const a = aopts[0];
    if (a !== undefined) {
      const path = a.d > 0 ? (botPathDirs(input, pi, pos, a.x.X.id, left() - 1, true) ?? []) : [];
      if (a.d > 0 && path.length !== a.d) {
        askedProv.add(a.x.X.id);
        continue;
      }
      botSpendRumour(theLedgerARumourIsPaidFrom(L), a.x.price);
      path.forEach((d) => mv.push(aMoveOrderOnThePath(d, 'Hear the talk of ' + theNameOf(input, a.x.X))));
      mv.push({ action: 'hunt_rumours', target: String(a.x.li), extra: '', desc: 'Hunt Rumours — ' + a.x.f.name });
      askedProv.add(a.x.X.id);
      pos = a.x.X;
      asked++;
      // option 2: SEARCH IN THE SAME YEAR if the talk is good — a conditional order the engine checks against the
      // rumour this hero heard this turn (the top band, or the middling band on a Weak lair at full health); otherwise he rests.
      if (left() > 0 && searches < BOT_LAIR_MAX_SEARCHES()) {
        const so: ALairOrder = {
          action: 'search',
          target: String(a.x.li),
          extra: '',
          desc: 'Search Lair (if the talk is good)',
          prov: a.x.X.id,
          _botIfRumour: theGoBandOf(a.x),
          _botMinHp:
            searches > 0
              ? BOT_LAIR_NEXT_HP()
              : theLairPlan.theShareOfAHerosHitPointsHeMustHoldForAFirstSearchOrderedOnAFreshAssessment,
        };
        if (a.x.grade === 0) {
          so._botIfRumourLow = BOT_LAIR_WEAK_BAND();
          so._botIfRumourLowHp = BOT_LAIR_WEAK_HP();
        }
        mv.push(so);
        used.add(theLairsKey(a.x));
        searches++;
      }
      continue;
    }
    break;
  }
  if (!searches && !asked) return null;
  return mv;
}
// Are there known, uncleared lairs within a slayer's reach that he cannot yet clear? Then training is what
// makes them clearable — he trains; with NO lair known in reach he explores to find one (2026-09-26, a maintainer).
export function botSlayerHasLairsToGrowInto(input: TheInputAComputerRealmPlansFrom, c: Character) {
  return botLairCandidates(input, c, theLairPlan.theStepsFromASlayerWithinWhichALairIsOneHeMayGrowInto).some(
    (k) => k.f.monster,
  );
}
// ══ NAVAL DOCTRINE (Sept 2026, a maintainer) ════
// An ADMIRAL is a leader whose job is the sea: he raises carrier fleets at a coastal port, fills the hulls
// with the most effective liftable land units the port can raise, claims unowned sea provinces, and lands on
// enemy coasts — the scorer's −40 on sea targets does not apply to him. A realm wants one admiral once it
// holds two coastal provinces that can build ships and there is sea worth taking (unowned sea in reach, or
// an at-war coast across the water). Fleets are still bought for ordinary hosts only for their usual reasons.
// botCoastalPorts and botSeaWorthTaking (does the realm want an admiral?) are in bots/strategy.ts.
// ── FLYING GENERAL (2026-09-26, a maintainer's item 8) ── the owned provinces that raise a humanoid flyer (the
// only units that both fly AND carry a foot soldier): botFlyerType and botFlyerPorts are in bots/strategy.ts. An
// airborne column's reach is its land pool (botLandReach, the turn's: its slowest self-flying unit's pace).
// Nearest of `list` (owned land provinces) by path length; {X,d} or null. Unarmed walks through any land.
export function botNearestOf<P extends AProvinceOnTheMap>(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  list: readonly P[] | null | undefined,
  unarmed: unknown,
) {
  const pi = input.seat;
  const P = botTheProvinceOnTheMap(input, c.location);
  if (!P) return null;
  let best: { readonly X: P; readonly d: number } | null = null;
  for (const X of list ?? []) {
    const d = X.id === P.id ? 0 : botPathLen(input, pi, P, X.id, !!unarmed);
    if (d == null) continue;
    // its wealth as its view gives it
    if (!best || d < best.d || (d === best.d && theWealthOf(input, X) > theWealthOf(input, best.X))) best = { X, d };
  }
  return best;
}
// The berths an admiral still has free, whole ones: the room his hulls leave once his column is aboard, as the turn
// counts it under him (seaLiftOfAColumn): a Great Turtle's two berths, a Naval 8 leader's hulls carrying double,
// light foot taking half a berth, horses and beasts a whole one, and no berth for an illusion. Below 0 where his column
// doesn't fit.
export function botSpareBerths(c: Character | null | undefined) {
  if (!c) return 0;
  const a: readonly (Army | null | undefined)[] = asItsGuardReadsIt(c.armies) ?? [];
  return Math.floor(seaLiftOfAColumn(a, hisHullsCarryDoubleByHisNavalMastery(c)).roomLeft);
}
// botLiftable (a land unit a fleet can carry) is in bots/strategy.ts.
// Whether the column a bot's hero leads can put to sea: 'all' (empty, or only flyers and sea units), 'sea' (its hulls
// and flyers carry every land unit) or 'land'. The turn's own answer (getSeaCapability, under its leader): a Great
// Turtle's two berths, a Naval 8 leader's hulls carrying double, and no berth for an illusion.
export function botSeaCap(
  armies: Parameters<typeof getSeaCapability>[0],
  itsLeader: Parameters<typeof getSeaCapability>[1],
) {
  return getSeaCapability(armies, itsLeader);
}
// BFS over sea hexes from `P` (a coast or a sea hex): the best landing — an enemy or unowned land province
// beside the water that this column can beat — or an unowned sea hex to claim. Returns {moves,N} or null.
// 2026-09-26 (a maintainer's item 6): SEA TARGETS ARE NOW STRENGTH-GATED — before this an admiral would sail into a
// Kraken sea on its tax alone. Order of preference among winnable seas: OPEN water first (no defenders),
// the poor WHALE and SHARK waters next, then the prosperous primal seas. Coastal land: poor before rich
// falls out of the same gate — a weak fleet can only take a poorly-held coast, a strong one prefers the
// wealth. Item 7: an admiral with spare berths also sails to an owned coast where a GENERAL stands with
// liftable troops (a rendezvous: the general hands his foot soldiers over next turn).
export function botSeaStrike(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  where: AProvinceTheBotsNameByItsIdAndPlace,
  myStr: number,
  T: TheWeightsAStrikeReads,
  maxHops: number,
) {
  const pi = input.seat;
  if (maxHops <= 0 || botSeaCap(c.armies, c) === 'land') return null;
  const P = where; // the province he stands in, as the realm's view lists it; the walk reads the view's map (R-043)
  const margin = botMarginFor(input, c, T);
  const plainStr = botBattleForce(input, c, null, 'plain', undefined);
  const k = plainStr > 0 ? myStr / plainStr : 1;
  const strIn = (t: string) => botBattleForce(input, c, null, t, undefined) * k;
  const adm = c._botRole === 'admiral';
  const spare = adm ? botSpareBerths(c) : 0;
  const prev: Partial<Record<number, number | null>> = {};
  prev[P.id] = null;
  const dirOf: Partial<Record<number, number>> = {};
  let q = [P],
    depth = 0;
  const top: { best: ASeaTarget | null } = { best: null };
  // Each water and coast is read off the realm's map (R-043): its land and holder as the report last gave them; the
  // fleet neither sails through nor makes for a province the realm has never seen.
  const theMap = botMapAsKnown(input, pi);
  /** The open seas a fleet sails on to claim beyond the sea it made for (0: it stops there, and weighs an open sea it
   *  can't see into by the wealth band's guess). */
  const sailsOn = theStrikes.theMostOpenSeasAFleetSailsOnToClaimBeyondTheSeaItMadeFor;
  /** Open water: a sea on its map that no realm holds and that shows no beasts, with no host seen or remembered there. */
  const isOpenWater = (
    N: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
  ): N is AProvinceTheBotsNameByItsIdAndPlace =>
    !!N &&
    theMap[N.id]?.terrain === 'sea' &&
    theMap[N.id]?.owner === null &&
    !botTheSeaShowsBeastsOnItsMap(input, N) &&
    botEnemyChars(input, N).units === 0 &&
    botRememberedHostAt(input, N.id).units === 0;
  const consider = (N: AProvinceTheBotsNameByItsIdAndPlace | null | undefined, d: number) => {
    if (!N || N.id === P.id) return;
    const onTheMap = theMap[N.id];
    if (onTheMap?.terrain == null) return;
    const terrain = onTheMap.terrain;
    let sc: number | null = null,
      fight = false,
      rv = false;
    if (terrain === 'sea') {
      if (onTheMap.owner === null) {
        // the guards as the report shows them; its wealth as the realm's picture of it holds it, seen now or as
        // last seen; the sea's beasts by the race its map shows
        // open water a fleet with ships to fight sweeps is unguarded (R-210), so only a host that beat it there last
        // turn counts
        const tStr =
          sailsOn > 0 && strIn('sea') > 0 && isOpenWater(N)
            ? theForceThatWasBeatenThereLastTurn(input, N)
            : botTargetDefence(input, N);
        if (tStr > 0 && strIn('sea') < tStr * margin) return;
        const itsRace = botTheRaceOfAProvinceAsItsMapShows(input, N);
        const kind = KC_THE_BEASTS_OF_THE_POOR_SEAS_WITH_THEIR_RACE_TAGS.some((beast) => beast.raceTag === itsRace)
          ? 'whale'
          : isTheRaceOneOfTheWildsSubRaces(itsRace)
            ? 'primal'
            : 'open'; // poor waters (whale or shark) score alike
        sc =
          (botTheWealthItKnowsOf(input, N) || 1) * T.taxScoreWeight -
          tStr -
          d * theStrikes.whatEachStepOfSailingTakesOffAnUnownedSeaAsAFleetsTarget +
          (kind === 'open'
            ? theStrikes.theWorthOfOpenWaterAsAFleetsTarget
            : kind === 'whale'
              ? theStrikes.theWorthOfPoorWatersAsAFleetsTarget
              : 0);
        fight = tStr > 0;
      }
    } else {
      const bo = onTheMap.owner;
      // rendezvous: an owned coast where a general with liftable foot soldiers stands, when the hulls have room
      if (bo === pi) {
        if (spare >= 1) {
          const gen = input
            .heroes()
            .find(
              (l) =>
                l.alive &&
                l.player === pi &&
                l.id !== c.id &&
                l.location === N.id &&
                l._botRole !== 'admiral' &&
                botIsLeader(input, l.id) &&
                theUnitsWithGapsOf(l).some((a) => a && botLiftable(a.type) && !BOT_SEA_ALL.has(a.type)),
            );
          if (gen) {
            const lift = theUnitsWithGapsOf(gen).filter(
              (a) => a && botLiftable(a.type) && !BOT_SEA_ALL.has(a.type),
            ).length;
            sc =
              theStrikes.theWorthOfAnOwnedCoastWithAGeneralWhoseFootSoldiersAFleetMayLift +
              Math.min(spare, lift) * theStrikes.theWorthOfEachBerthFilledAtAFleetsRendezvous -
              d * theStrikes.whatEachStepOfSailingTakesOffAFleetsRendezvous;
            rv = true;
          }
        }
        if (sc == null) return;
      } else {
        if (botFleetOnly(c.armies)) return; // 2026-09-28: bare hulls cannot land — they claim and clear water
        if (bo != null && botRelationRaw(input, pi, bo) !== THE_STATES_TWO_REALMS_STAND_IN.atWar) return;
        if (doesItWaitForWordOfTheKingIn(input, N.id)) return; // a rival king, and no word of his host yet
        // the coast's defenders, seen and remembered, as the report showed them; its wealth as the
        // realm's picture of it holds it, seen now or as last seen
        const ec = botEnemyChars(input, N);
        let tStr = botTargetDefence(input, N) + (bo == null ? ec.force * BOT_DEF_BONUS : 0);
        const rem = bo != null ? botRememberedHostAt(input, N.id) : { units: 0, strength: 0 };
        tStr += rem.strength * BOT_DEF_BONUS;
        const eff = botHostMargin(
          ec.hasKing ? margin * theStrikes.theShareOfAMarginAHostAsksWhenItsFoeHoldsAKing : margin,
          ec.units + rem.units,
        );
        if (
          tStr > 0 &&
          strIn(terrain) * theSmitingAsTheComputerRealmKnowsIt(input, pi, bo) <
            tStr * eff * theStrikes.theMarginAnAmphibiousAssaultAsksBeyondALandAssault
        )
          return; // an amphibious assault asks a little more
        fight = tStr > 0;
        sc =
          botTheWealthItKnowsOf(input, N) *
            T.taxScoreWeight *
            theStrikes.theTimesATaxPointCountsWhenAFleetChoosesALandingCoast -
          tStr +
          (bo != null ? T.rivalBias * theStrikes.theTimesARivalBiasCountsInAStrikesTarget : 0) +
          ec.value +
          ec.units * theStrikes.theWorthOfEachUnitOfAFoesHostInAStrikesTarget -
          d * theStrikes.whatEachStepOfSailingTakesOffAFleetsLandingCoast;
      }
    }
    if (sc != null && (!top.best || sc > top.best.sc)) top.best = { N, terrain, sc, d, fight, rv };
  };
  while (q.length && depth < maxHops) {
    const next: AProvinceTheBotsNameByItsIdAndPlace[] = [];
    depth++;
    q.forEach((cur) => {
      for (let i = 0; i < 6; i++) {
        const N = botTheNeighbourOnTheMap(input, cur, i);
        if (!N || prev[N.id] !== undefined) continue;
        const onTheMap = theMap[N.id];
        if (onTheMap?.terrain == null) continue; // a blank on the realm's map: not sailed through
        if (onTheMap.terrain === 'sea') {
          prev[N.id] = cur.id;
          dirOf[N.id] = i;
          consider(N, depth);
          // sail ON through waters that will not stop the fleet: ours, an ally's, or unowned and undefended (a guarded sea may be the target, never the road)
          // an unheld sea by the beasts its map shows, now or as last seen (R-210)
          const holder = onTheMap.owner;
          if (
            holder === pi ||
            (holder != null && botRelationRaw(input, pi, holder) === THE_STATES_TWO_REALMS_STAND_IN.allied) ||
            (holder === null && !botTheSeaShowsBeastsOnItsMap(input, N))
          )
            next.push(N);
        } else {
          prev[N.id] = cur.id;
          dirOf[N.id] = i;
          consider(N, depth);
        }
      }
    });
    q = next;
  }
  const best = top.best;
  if (!best) return null;
  const dirs = theWaysBackFrom(prev, dirOf, best.N.id);
  const moves = dirs.map((d, i) =>
    aMoveOrderOnThePath(
      d,
      i === dirs.length - 1
        ? best.rv
          ? 'Rendezvous with the general'
          : best.fight
            ? best.terrain === 'sea'
              ? 'Clear the waters'
              : 'Assault from the sea'
            : best.terrain === 'sea'
              ? 'Claim the sea'
              : 'Land'
        : 'Sail',
    ),
  );
  // THE SWEEP OF OPEN SEA: a fleet that sails for open water claims it for one step, so with steps left it sails on
  // into the open seas beside it, one a step, the sea with the most open water beyond it first.
  if (best.terrain === 'sea' && !best.fight && !best.rv) {
    const sailed = new Set<number>([P.id]);
    for (let at: number | null | undefined = best.N.id; at != null; at = prev[at]) sailed.add(at);
    let cur = best.N;
    for (let more = sailsOn; more > 0 && moves.length < maxHops; more--) {
      let next: {
        readonly i: number;
        readonly N: AProvinceTheBotsNameByItsIdAndPlace;
        readonly beyond: number;
      } | null = null;
      for (let i = 0; i < 6; i++) {
        const N = botTheNeighbourOnTheMap(input, cur, i);
        if (!isOpenWater(N) || sailed.has(N.id) || theForceThatWasBeatenThereLastTurn(input, N) > 0) continue;
        let beyond = 0;
        for (let j = 0; j < 6; j++) {
          const K = botTheNeighbourOnTheMap(input, N, j);
          if (isOpenWater(K) && !sailed.has(K.id)) beyond++;
        }
        if (!next || beyond > next.beyond) next = { i, N, beyond };
      }
      if (!next) break;
      moves.push(botMoveOrder(next.i, 'Claim the sea'));
      sailed.add(next.N.id);
      cur = next.N;
    }
  }
  return { moves, N: best.N, terrain: best.terrain };
}
// ── AIR STRIKE (2026-09-26, a maintainer's item 8) ── the FLYING GENERAL's planner. An airborne column (humanoid
// flyers carrying every foot soldier) crosses sea and land alike, so the BFS passes over open sea, its
// own and allied land and unowned land it could simply take, and looks for the best winnable target within
// its reach: an enemy province BEHIND THE FRONT (one that touches none of our land — a lightning
// strike on the rear), any other enemy province, or unowned land / sea to claim. Returns {moves,N} or null.
export function botAirStrike(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  where: AProvinceTheBotsNameByItsIdAndPlace,
  myStr: number,
  T: TheWeightsAStrikeReads,
  maxHops: number,
) {
  const pi = input.seat;
  if (maxHops <= 0 || !getFlyCapability(c.armies)) return null;
  const P = where; // the province he stands in, as the realm's view lists it; the walk reads the view's map (R-043)
  const margin = botMarginFor(input, c, T);
  const plainStr = botBattleForce(input, c, null, 'plain', undefined);
  const k = plainStr > 0 ? myStr / plainStr : 1;
  const strIn = (t: string) => botBattleForce(input, c, null, t, undefined) * k;
  // Each province is read off the realm's map (R-043): its land and holder as the report last gave them; the column
  // neither flies over nor makes for a province the realm has never seen.
  const theMap = botMapAsKnown(input, pi);
  const touchesOurs = (N: AProvinceTheBotsNameByItsIdAndPlace) => {
    for (let j = 0; j < 6; j++) {
      const K = botTheNeighbourOnTheMap(input, N, j);
      if (K && theMap[K.id]?.owner === pi) return true;
    }
    return false;
  };
  const prev: Partial<Record<number, number | null>> = {};
  prev[P.id] = null;
  const dirOf: Partial<Record<number, number>> = {};
  let q = [P],
    depth = 0;
  const top: { best: AnAirTarget | null } = { best: null };
  const winnable = (N: AProvinceTheBotsNameByItsIdAndPlace, terrain: string) => {
    const bo = theMap[N.id]?.owner;
    if (bo === pi || (bo != null && botRelationRaw(input, pi, bo) !== THE_STATES_TWO_REALMS_STAND_IN.atWar))
      return null;
    if (doesItWaitForWordOfTheKingIn(input, N.id)) return null; // a rival king, and no word of his host yet
    // the target's defenders, seen and remembered, as the report showed them
    const ec = botEnemyChars(input, N);
    let tStr = botTargetDefence(input, N) + (bo == null ? ec.force * BOT_DEF_BONUS : 0);
    const rem = bo != null ? botRememberedHostAt(input, N.id) : { units: 0, strength: 0 };
    tStr += rem.strength * BOT_DEF_BONUS;
    const eff = botHostMargin(
      ec.hasKing ? margin * theStrikes.theShareOfAMarginAHostAsksWhenItsFoeHoldsAKing : margin,
      ec.units + rem.units,
    );
    if (tStr > 0 && strIn(terrain) * theSmitingAsTheComputerRealmKnowsIt(input, pi, bo) < tStr * eff) return null;
    return { tStr, ec, bo };
  };
  const consider = (N: AProvinceTheBotsNameByItsIdAndPlace | null | undefined, d: number) => {
    if (!N || N.id === P.id) return;
    const terrain = theMap[N.id]?.terrain;
    if (terrain == null) return;
    const w = winnable(N, terrain);
    if (!w) return;
    const enemy = w.bo != null;
    const rear = enemy && !touchesOurs(N);
    const sc =
      // its wealth as the realm's picture of it holds it, seen now or as last seen
      botTheWealthItKnowsOf(input, N) *
        T.taxScoreWeight *
        (terrain === 'sea'
          ? theStrikes.theTimesATaxPointCountsWhenAnAirborneColumnChoosesASeaTarget
          : theStrikes.theTimesATaxPointCountsWhenAnAirborneColumnChoosesALandTarget) -
      w.tStr +
      (enemy ? T.rivalBias * theStrikes.theTimesARivalBiasCountsInAStrikesTarget : 0) +
      (rear ? theStrikes.theWorthOfAnEnemyProvinceBehindTheFrontToAnAirborneColumn : 0) +
      w.ec.value +
      w.ec.units * theStrikes.theWorthOfEachUnitOfAFoesHostInAStrikesTarget -
      d * theStrikes.whatEachStepOfFlyingTakesOffAnAirborneColumnsTarget;
    if (!top.best || sc > top.best.sc) top.best = { N, terrain, sc, d, fight: w.tStr > 0 };
  };
  const passable = (N: AProvinceTheBotsNameByItsIdAndPlace) => {
    const onTheMap = theMap[N.id];
    if (onTheMap?.terrain == null) return false;
    const holder = onTheMap.owner;
    return onTheMap.terrain === 'sea'
      ? holder == null
        ? !botTheSeaShowsBeastsOnItsMap(input, N) // an unheld sea by the beasts its map shows (R-210)
        : holder === pi || botRelationRaw(input, pi, holder) === THE_STATES_TWO_REALMS_STAND_IN.allied
      : holder === pi ||
          (holder != null && botRelationRaw(input, pi, holder) === THE_STATES_TWO_REALMS_STAND_IN.allied);
  };
  while (q.length && depth < maxHops) {
    const next: AProvinceTheBotsNameByItsIdAndPlace[] = [];
    depth++;
    q.forEach((cur) => {
      for (let i = 0; i < 6; i++) {
        const N = botTheNeighbourOnTheMap(input, cur, i);
        if (!N || prev[N.id] !== undefined) continue;
        prev[N.id] = cur.id;
        dirOf[N.id] = i;
        consider(N, depth);
        if (passable(N)) next.push(N);
      }
    });
    q = next;
  }
  const best = top.best;
  if (!best) return null;
  const dirs = theWaysBackFrom(prev, dirOf, best.N.id);
  const moves = dirs.map((d, i) =>
    aMoveOrderOnThePath(
      d,
      i === dirs.length - 1
        ? best.fight
          ? 'Lightning strike'
          : best.terrain === 'sea'
            ? 'Claim the sea'
            : 'Seize'
        : 'Fly',
    ),
  );
  return { moves, N: best.N, terrain: best.terrain };
}
// HONEST KNOWLEDGE OF RIVAL CHARACTERS: the rule, BOT_ASSUMED_SKILLS, botKnownSkills and botSkillsFor are in bots/intel.ts;
// botAssumedChar and botSkillsUnknown, which read them, in bots/strategy.ts.
// ══ MASTERY ORDERS (review II A7) ════
export function botMasteryPre(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  P: AProvinceTheBotsNameByItsIdAndPlace,
  ctx: TheMasterysChoices | null | undefined,
) {
  const pi = input.seat;
  const sk: Character['skills'] = asItsGuardReadsIt(c.skills) ?? {};
  const choices: TheMasterysChoices = ctx ?? {};
  if (choices.fightAhead) {
    if ((Number(sk.tactical) || 0) >= THE_MASTERY_ORDERS.grand_stratagem.level)
      return { action: 'grand_stratagem', target: '', extra: '', desc: 'Grand Stratagem' };
    if ((Number(sk.march) || 0) >= THE_MASTERY_ORDERS.lightning_advance.level)
      return { action: 'lightning_advance', target: '', extra: '', desc: 'Lightning Advance' };
    if (
      choices.fromSea &&
      (Number(sk.naval) || 0) >= THE_MASTERY_ORDERS.raid_coast.level &&
      theUnitsWithGapsOf(c).some((a) => a && BOT_SEA_ALL.has(a.type))
    )
      return { action: 'raid_coast', target: '', extra: '', desc: 'Raid the Coast' };
  }
  if (choices.holding && (Number(sk.tactical) || 0) >= THE_MASTERY_ORDERS.feigned_retreat.level && choices.threat)
    return { action: 'feigned_retreat', target: '', extra: '', desc: 'Feigned Retreat' };
  if (
    c._botRole === 'admiral' &&
    (Number(sk.naval) || 0) >= THE_MASTERY_ORDERS.blockade.level &&
    botAtWar(input) &&
    theUnitsWithGapsOf(c).some((a) => a && BOT_SEA_ALL.has(a.type))
  ) {
    // review II A8: seal a rival's waters
    const cand: AProvinceTheBotsNameByItsIdAndPlace[] = [P];
    for (let i = 0; i < 6; i++) {
      const N = botTheNeighbourOnTheMap(input, P, i);
      if (N) cand.push(N);
    }
    // the waters and their holder as the realm's own map gives them (R-043)
    const theMap = botMapAsKnown(input, pi);
    const sea = cand
      .filter((N) => {
        const shown = theMap[N.id];
        const holder = shown?.owner;
        return (
          shown?.terrain === 'sea' &&
          holder != null &&
          holder !== pi &&
          botRelationRaw(input, pi, holder) === THE_STATES_TWO_REALMS_STAND_IN.atWar
        );
      })
      .sort((a, b) => botTheWealthItKnowsOf(input, b) - botTheWealthItKnowsOf(input, a))[0]; // as last seen
    if (sea)
      return {
        action: 'blockade',
        target: String(sea.id),
        extra: '',
        desc: 'Blockade ' + (botTheNameOfAProvinceAsItsViewGivesIt(input, sea.id) ?? ''),
      };
  }
  if (choices.duelSim && (Number(sk.melee) || 0) >= THE_MASTERY_ORDERS.challenge.level && botAtWar(input)) {
    // the foes it sees come from its view; their realm, crown and whether they lead companies the view agrees
    // on: not moved in this row; the foe's skills and items as the realm assumes them
    const foe = botVisibleCharsIn(input, pi, P)
      .filter(
        (e) =>
          e.alive &&
          e.player != null &&
          e.player !== pi &&
          !theUnitsWithGapsOf(e).length &&
          botRelationRaw(input, pi, e.player) === THE_STATES_TWO_REALMS_STAND_IN.atWar &&
          (!e.isKing || c.isKing),
      )
      .sort((a, b) => (b.isKing ? 1 : 0) - (a.isKing ? 1 : 0))[0];
    if (foe) {
      const f = choices.duelSim(c, botAssumedChar(input, foe), theDuels.theDuelsPlayedToForecastAMasteryChallenge);
      if (
        f &&
        f.win >= theDuels.theChanceToWinFromWhichAMasteryChallengeIsMade &&
        f.felled <= theDuels.theMostChanceOfFallingFromWhichAMasteryChallengeIsMade
      )
        return { action: 'challenge', target: String(foe.id), extra: '', desc: 'Challenge ' + foe.name };
    }
  }
  return null;
}
// ══ DUELS (Sept 2026, a maintainer): a general's duel stance is a judgement, not a temper ════
// The engine let a bot commander's Temper pick the stance — a Brave lord with Melee 0 rode out to die.
// Now every bot character carries a stance set here each turn, from the duel forecast (the engine's own personal
// combat on copies) against every enemy general seen within two hexes, on the skills our spies know. A challenger rides
// out only when he expects to win, so a challenge answered unforecast is a gamble (bot improvements, 2026-11):
//   REFUSE — too little duelling skill, or too little health, or a forecast that falls short of the terms below (the
//     morale cost is cheaper than a dead general).
//   ACCEPT — a hero at the accept bar to win against each general seen; a king at its higher bar and at or under its limit of falling (a fallen king
//     costs the crown). Seeing no general: a hero accepts from a modest duelling skill, a king only from a high one.
//   CHALLENGE — a real duellist (a high duelling skill, near full health) forecast above the challenge bar against each general seen; a
//     king also risks no more than its limit of falling. Seeing no general, a hero challenges as before; a king only accepts.
// botDuelSkill (a character's best duelling skill) is in bots/strategy.ts.
// Each number of BOT_DUEL and BOT_DUEL_WITHOUT_A_FORECAST is the weights of the seat in play, `duel`, by name.
export const BOT_DUEL = {
  get heroAccept() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.duel.theChanceToWinFromWhichAHeroAcceptsADuel;
  },
  get kingAccept() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.duel.theChanceToWinFromWhichAKingAcceptsADuel;
  },
  get kingFelled() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.duel.theMostChanceOfFallingAKingRisksInADuel;
  },
  get challenge() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.duel.theChanceToWinFromWhichADuellistChallenges;
  },
};
// With no forecaster handed in (the plan always hands one in; a direct call may not), the duelling ratings stand in, as
// before: a commander rated clearly above his foe counts as likely to win, any other as unlikely. His odds of falling
// are set either side of the king's limit (BOT_DUEL.kingFelled): only the one rated clearly stronger counts as safe
// enough for a king to answer.
export const BOT_DUEL_WITHOUT_A_FORECAST = {
  get felledWhenStronger() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.duel.theChanceOfFallingCountedWithNoForecastByOneRatedClearlyStronger;
  },
  get felledOtherwise() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.duel.theChanceOfFallingCountedWithNoForecastByAnyOther;
  },
};
export function botDuelStance(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  duelSim: ADuelForecaster | null | undefined,
  theProvinceHisMarchEndsIn?: number | null,
) {
  const pi = input.seat;
  const hp = asItsGuardReadsIt(c.hp) ?? c.maxHp,
    mhp = c.maxHp;
  const d = botDuelSkill(c);
  if (
    d < theDuels.theDuellingSkillBelowWhichAHeroRefusesEveryDuel ||
    hp < mhp * theDuels.theShareOfHitPointsBelowWhichAHeroRefusesEveryDuel
  )
    return 'refuse';
  const fit =
    d >= theDuels.theDuellingSkillOfARealDuellist && hp >= mhp * theDuels.theShareOfHitPointsAFitDuellistMustHold; // a real duellist, fit to ride out
  const P = botTheProvinceOnTheMap(input, c.location);
  const near = P ? [P] : [];
  if (P)
    for (let i = 0; i < 6; i++) {
      const N = botTheNeighbourOnTheMap(input, P, i);
      if (N) near.push(N);
    }
  const I = botEnemyIntel(input);
  let win: number | null = null,
    felled = 0,
    chieftains = 0,
    foes = 0;
  // the heroes it knows of (R-043): those its view shows, and the generals its notes hold
  const known = new Set<number>();
  for (const h of input.view().heroesItSees) if (h.id != null) known.add(h.id);
  for (const k of Object.keys(I.generals)) known.add(Number(k));
  for (const id of known) {
    // in sight, as its view shows him
    const seenAs = botTheHeroAsItsViewShowsHim(input, id);
    const r = I.generals[id];
    // R-043: a general in sight by his host; one out of it by the realm's note (a host then, no word of his death);
    // a noted general's realm as its note gives it, as last seen; his skills and items
    const aGeneralAsTheRealmKnowsHim = seenAs
      ? whetherAHeroItSeesLeadsCompanies(input, seenAs) // his host as its report's band shows it (R-043)
      : r != null && r.units > 0 && !theRealmHasWordThatTheHeroFell(input, id);
    const hisRealm = seenAs ? seenAs.player : r?.player;
    // a wild province's chieftain its view shows (R-043): the duel a march on his land would bring
    const aChieftainItSees =
      seenAs != null &&
      seenAs.player == null &&
      seenAs._isNeutralGuard === true &&
      theProvinceHisMarchEndsIn != null &&
      seenAs.location === theProvinceHisMarchEndsIn;
    if (
      !aChieftainItSees &&
      !(
        aGeneralAsTheRealmKnowsHim &&
        hisRealm != null &&
        hisRealm !== pi &&
        botRelationRaw(input, pi, hisRealm) === THE_STATES_TWO_REALMS_STAND_IN.atWar
      )
    )
      continue;
    const loc = seenAs
      ? seenAs.location
      : r && (input.turn || 0) - r.turn <= theDuels.theTurnsAnEnemyGeneralsPlacingStillCountsAsNear
        ? r.provId
        : null;
    if (loc == null || !near.some((x) => x.id === loc)) continue;
    const e = seenAs ?? (r ? aGeneralAsTheRealmsNoteGivesHim(id, r) : null);
    if (!e) continue;
    const f =
      typeof duelSim === 'function'
        ? duelSim(c, botAssumedChar(input, e), theDuels.theDuelsPlayedToForecastAStance)
        : null;
    const w = f
      ? f.win
      : botDuelRating(c) >=
          botDuelRating(botAssumedChar(input, e)) *
            theDuels.theRatingAHeroMustHaveOverAFoeToCountAsStrongerWithNoForecast
        ? theDuels.theChanceToWinCountedWithNoForecastForOneRatedStronger
        : theDuels.theChanceToWinCountedWithNoForecastForAnyOther;
    const fl = f
      ? f.felled
      : w >= theDuels.theChanceToWinCountedWithNoForecastForOneRatedStronger
        ? BOT_DUEL_WITHOUT_A_FORECAST.felledWhenStronger
        : BOT_DUEL_WITHOUT_A_FORECAST.felledOtherwise;
    foes++;
    if (aChieftainItSees) chieftains++;
    if (win == null || w < win) win = w;
    if (fl > felled) felled = fl;
  }
  if (win == null) {
    if (c.isKing)
      return d >= theDuels.theDuellingSkillFromWhichAKingAcceptsWhenNoEnemyGeneralIsNear ? 'accept' : 'refuse';
    return fit ? 'challenge' : 'accept';
  }
  const safe = !c.isKing || felled <= BOT_DUEL.kingFelled;
  // against chieftains alone the forecast decides, not his skill's level: he challenges where it favours him
  const fitForThese =
    fit || (foes > 0 && chieftains >= foes && hp >= mhp * theDuels.theShareOfHitPointsAFitDuellistMustHold);
  if (fitForThese && safe && win >= BOT_DUEL.challenge) return 'challenge';
  if (safe && win >= (c.isKing ? BOT_DUEL.kingAccept : BOT_DUEL.heroAccept)) return 'accept';
  return 'refuse';
}
/** R-584: once the plans are written, the realm's one lair hero judges the duel the chieftain of the wild province
 *  his march ends in would bring, from what the realm's view shows of that chieftain. Where the forecast clears the
 *  guard set for duels, his plan carries the mark that lets his stance stand against a chieftain; no other hero's
 *  does, and a stance of Refuse never carries it. */
export function theRealmsLairHeroJudgesTheChieftainHisMarchEndsOn(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  duelSim: ADuelForecaster | null | undefined,
): void {
  if (!c.alive || theUnitsWithGapsOf(c).length === 0) return;
  const end = botOrderLocs(input, c).at(-1);
  if (end == null || end === c.location) return;
  const aChieftainIsSeenThere = input
    .view()
    .heroesItSees.some((h) => h.player == null && h.isNeutralGuard && h.location === end);
  if (!aChieftainIsSeenThere) return;
  const stance = botDuelStance(input, c, duelSim, end);
  c.encounterPlan = asItsGuardReadsIt(c.encounterPlan) ?? {};
  c.encounterPlan.duelStance = stance;
  c.encounterPlan._botStance = true;
  if (stance !== 'refuse') c.encounterPlan._botDuelsAChieftain = true;
}
export function botSetDuelStances(input: TheInputAComputerRealmPlansFrom, duelSim: ADuelForecaster | null | undefined) {
  input.heroes().forEach((c) => {
    c.encounterPlan = asItsGuardReadsIt(c.encounterPlan) ?? {};
    c.encounterPlan.duelStance = botDuelStance(input, c, duelSim);
    c.encounterPlan._botStance = true;
    delete c.encounterPlan._botDuelsAChieftain; // judged anew each turn, once the plans are written (R-584)
  });
}
// The Victor's Choice. A computer realm whose alignment makes it (doesAnAlignmentMakeAVictorsChoice, its row's)
// sets one on each hero's plan: the king Tends the Wounded (his host is the realm's own, and the one it can least
// spare), every other hero shows Mercy (the beaten grow his host at half their price; when the realm can't pay, they
// drop their step as they would have).
export function botSetVictorsChoices(input: TheInputAComputerRealmPlansFrom) {
  if (!doesAnAlignmentMakeAVictorsChoice(input.realm()?.alignment)) return;
  input.heroes().forEach((c) => {
    c.encounterPlan = asItsGuardReadsIt(c.encounterPlan) ?? {};
    c.encounterPlan.victorsChoice = c.isKing ? 'tend-the-wounded' : 'mercy';
  });
}
// ══ GARRISON SWEEP (Sept 2026, review II A2 — corrected: the engine's Pick Up Army order does it) ════
// Garrisons fill past what the province is meant to hold (botGarrisonTarget) from engine deliveries the recruit cap
// never sees (Call to Arms, Elven Homeward Flight, a dispersed column). A character standing in such a province takes the
// surplus into his column with `pickup_army` target "g:<i>,g:<j>" — the best units for HIM (strength ×
// kinship/grudge), leaving the weakest behind as the garrison. One sweep per province per turn.
export function botPickupOrder(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  where: AProvinceTheBotsNameByItsId | null | undefined,
) {
  const pi = input.seat;
  const prov = where;
  // its own land from its view; its land, garrison and name as its view gives them
  if (!whetherTheProvinceIsItsOwnAsItsViewShows(input, prov) || theLandOf(input, prov) === 'sea') return null;
  const garr = botTheGarrisonAsItsViewListsIt(input, prov);
  const keep = botGarrisonTarget(input, prov);
  if (garr.length <= keep) return null; // 2026-09-26 (a maintainer): only the garrison the province is meant to hold stays behind (was always 2) — a fallen commander's host garrisoned here is taken up whole
  const cache = botTurnCache(input);
  const swept = cache.swept ?? new Set();
  cache.swept = swept;
  if (swept.has(prov.id)) return null;
  const val = (a: (typeof garr)[number]) =>
    theStrengthOfACompanyAfterItsKinTheGroundAndItsRaceGiftsAsTheBotsWeighIt(
      input,
      c,
      a,
      unitBaseStrength(a),
      1,
      null,
      false,
      pi,
    );
  const ranked = garr.map((a, i) => ({ i, v: val(a) })).sort((x, y) => y.v - x.v);
  const take = ranked
    .slice(0, garr.length - keep)
    .map((x) => x.i)
    .sort((a, b) => a - b);
  if (!take.length) return null;
  swept.add(prov.id);
  return {
    action: 'pickup_army',
    target: take.map((i) => `g:${String(i)}`).join(','),
    extra: '',
    desc:
      'Take up ' +
      String(take.length) +
      ' surplus garrison unit' +
      (take.length !== 1 ? 's' : '') +
      ' in ' +
      theNameOf(input, prov),
  };
}
// ORPHANED HOST (2026-09-26, a maintainer): when a commander falls his host garrisons the nearest friendly province
// (disperseDeadCharArmies). Any owned land province holding three or more garrison units beyond its target is
// such a host; the nearest free hero walks there and takes it up. One claimant per province per turn.
export function botOrphanHostOrders(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  pre: readonly AnOrderAsThePassesReadIt[],
) {
  const pi = input.seat;
  const P = botTheProvinceOnTheMap(input, c.location);
  if (!P) return null;
  const cache = botTurnCache(input);
  const orphan = cache.orphan ?? new Set();
  cache.orphan = orphan;
  let best: { readonly X: AProvinceOnTheMap; readonly d: number; readonly sc: number; readonly n: number } | null =
    null;
  for (const X of botTheProvincesOnTheMap(input)) {
    // its own land from its view; its land and garrison as its view gives them
    if (!whetherTheProvinceIsItsOwnAsItsViewShows(input, X) || theLandOf(input, X) === 'sea' || orphan.has(X.id))
      continue;
    const n = botTheGarrisonAsItsViewListsIt(input, X).length - botGarrisonTarget(input, X);
    if (n < theOrphanedHost.theUnitsBeyondItsGarrisonTargetAProvinceMustHoldToCountAsALeaderlessHost) continue;
    const d = X.id === P.id ? 0 : botPathLen(input, pi, P, X.id, true);
    if (d == null || d > theOrphanedHost.theMostStepsAHeroWalksToTakeUpALeaderlessHost) continue;
    const sc =
      n * theOrphanedHost.theWorthOfEachUnitOfALeaderlessHost -
      d * theOrphanedHost.whatEachStepTakesOffALeaderlessHostsWorth;
    if (!best || sc > best.sc) best = { X, d, sc, n };
  }
  if (!best) return null;
  const host = best.X;
  const path =
    best.d > 0
      ? (botPathDirs(input, pi, P, host.id, theOrphanedHost.theMostStepsAHeroWalksToTakeUpALeaderlessHost, true) ?? [])
      : [];
  if (best.d > 0 && path.length !== best.d) return null;
  if (pre.length + path.length >= THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) return null;
  orphan.add(host.id);
  const out: AnOrderAsThePassesReadIt[] = [
    ...pre,
    ...path.map((d) => aMoveOrderOnThePath(d, 'Take up the leaderless host at ' + theNameOf(input, host))),
  ];
  if (!isAProvincesIdAsTheSaveChecksIt(host.id)) return null;
  const po = botPickupOrder(input, { ...c, location: host.id }, host);
  if (!po) return null;
  out.push(po);
  while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
    out.push(
      aPaddingOrder(input, 'hold-with-the-host', {
        action: 'defend',
        target: '',
        extra: '',
        desc: 'Hold with the host',
      }),
    );
  return out;
}
// ══ BOT CONCESSION ════
// A bot realm with no province anywhere in the world has nothing to rule, nothing to tax and
// nothing to rebuild from: it concedes. It then leaves the world this same turn,
// before any hero moves (R-576: its king gone, its heroes and units serving nobody), it stops being waited on
// (realmExemptFromOrders) and it no longer counts toward the last-realm-standing victory test.
// MUST run before the bot movement/economy/action passes so a conceding realm never writes orders.
/** How the concessions tell the world that a realm conceded: the plan's entry point writes the line on the turn's log. */
export type TheWayTheConcessionsTellTheWorld = (fact: TheFactOfABotsConcessionLine) => void;
export function runBotConcessions(
  theInputs: TheInputsOfTheComputerRealmsBySeat,
  tellTheWorld: TheWayTheConcessionsTellTheWorld | null | undefined,
) {
  const first = theInputs.values().next().value;
  if (!first) return;
  if (!botTheProvincesOnTheMap(first).length) return; // world not built (its view lists no province) — never concede on a blank state
  if (!(first.turn >= 1)) return;
  eachComputerRealmPlansFromItsInputInItsSeat(theInputs, (input, pi) => {
    const p = input.realm();
    if (!p || p.conceded) return;
    // its own provinces from its view
    if ((asItsGuardReadsIt(input.view().me.provinces) ?? []).length > 0) return;
    // Belt and braces: the realm's own province list is the engine's record, but cross-check the
    // map so a stale/desynced list can never concede a bot that still holds ground.
    if (input.view().provinces.some((pv) => pv.owner === pi)) return; // the holder as its map shows it
    p.conceded = true;
    p.concededTurn = input.turn;
    if (tellTheWorld) tellTheWorld({ kind: 'a bot realm with no province concedes the game', realmName: p.name });
  });
}

// Write movement (and phase-0 muster) orders for every bot character. Called from runTurn after
// human orders are merged into G.turnOrders and before the default-to-Defend pass.
// ══ SLAYER SCHOOL (2026-09-28, a maintainer) ════
// The engine's mentor rule makes a Practice phase a GUARANTEED level when a friendly character in the same
// province practises the same skill in the same phase at a higher level. The study found only 7% of slayer
// training years had a mentor — the king, the usual teacher, is the general and was marching or mustering.
// Once every other plan is made, each training slayer is sent to the realm character who can teach him the
// most levels this year, in the phases that character has spare:
//   • the KING teaches Melee, Archery and every magic school he knows better;
//   • any other HERO teaches the magic schools he knows better.
// It never touches a general's march: only phases that are already filler (a Hold, a plain Practice, nothing)
// are used, and only in a province the realm owns at the start of the year. A phase the KING meant to spend
// recruiting is handed to another hero standing with him — he raises the same troops for the king's host — so
// the king is free to teach ("heroes other than the king recruit to the general").
export const BOT_TEACH_KING = ['melee', 'archery', ...BOT_SCHOOLS];
// botIsTeach (is this order a lesson?) is in bots/strategy.ts.
export function botSlayerSkillPri(S: string, sk: Character['skills']) {
  if (S === 'melee') return theSlayerSchool.theRankOfMeleeAmongTheSkillsASlayerIsTaught;
  if (S === botSlayerSchool({ skills: sk }))
    return theSlayerSchool.theRankOfTheSlayersOwnSchoolAmongTheSkillsASlayerIsTaught;
  if (S === 'archery') return theSlayerSchool.theRankOfArcheryAmongTheSkillsASlayerIsTaught;
  if (S === 'elemental' || S === 'necromancy' || S === 'psychic')
    return theSlayerSchool.theRankOfEachOtherBattleSchoolAmongTheSkillsASlayerIsTaught;
  return theSlayerSchool.theRankOfEveryOtherSkillAmongTheSkillsASlayerIsTaught;
}
/** Where a hero stands before each phase of his plan; with one place more asked for, where the last leaves him. */
export function botOrderLocs(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  thePlaces: number = THE_ORDERS_A_HERO_GIVES_IN_A_SEASON,
) {
  const o = input.door.theOrdersOf(c.id) ?? [];
  const out: (number | null)[] = [];
  let cur: AProvinceOnTheMap | null | undefined = botTheProvinceOnTheMap(input, c.location);
  for (let p = 0; p < thePlaces; p++) {
    out.push(cur ? cur.id : null);
    const x = o[p];
    if (x?.action === THE_HERO_ORDERS.move.key && cur) {
      const N: AProvinceOnTheMap | null | undefined = theTargetAsWords(x).startsWith('dir:')
        ? botTheNeighbourOnTheMap(input, cur, BOT_HEX_DIRS.indexOf(theTargetAsWords(x).slice(4)))
        : botTheProvinceOnTheMap(input, +x.target);
      cur = N ?? cur;
    }
  }
  return out;
}
export function botTeachFree(input: TheInputAComputerRealmPlansFrom, m: Character, p: number) {
  const k = (input.door.theOrdersOf(m.id) ?? [])[p];
  if (!k) return true;
  if (k.action === THE_HERO_ORDERS.practice.key)
    return !/drill the host|drill the fleet|lead the host cleanly/.test(k.desc || '') && !botIsTeach(k);
  return k.action === THE_HERO_ORDERS.defend.key && p > 0 && !botNearbyThreat(input, m);
}
export function botRunSlayerSchool(input: TheInputAComputerRealmPlansFrom, roles: ABotRealmsRoles) {
  const pi = input.seat;
  const res = botTurnCache(input).teach ?? {}; // mentorId → {phase: skill}
  botTurnCache(input).teach = res;
  const mine = input.heroes().filter((x): x is Character => x.alive && x.player === pi && !x._isHeir);
  const king = mine.find((x) => x.isKing) ?? null;
  const BUSY = new Set<string>([
    THE_HERO_ORDERS.search.key,
    THE_HERO_ORDERS.hunt_rumours.key,
    THE_HERO_ORDERS.hire.key,
    THE_HERO_ORDERS.encounter.key,
    THE_HERO_ORDERS.cast_spell.key,
    THE_HERO_ORDERS.rest.key,
    THE_HERO_ORDERS.assassinate.key,
    THE_HERO_ORDERS.sabotage.key,
    THE_HERO_ORDERS.steal.key,
    THE_HERO_ORDERS.spy.key,
    THE_HERO_ORDERS.research.key,
    THE_ALIGNMENT_ORDERS.consecrate.key,
    THE_HERO_ORDERS.chart_unknown.key,
    THE_HERO_ORDERS.leave_army.key,
    THE_HERO_ORDERS.recruit.key,
    THE_HERO_ORDERS.pickup_army.key,
  ]);
  const slayers = mine.filter(
    (c) =>
      c._botRole === 'slayer' &&
      !c.isKing &&
      !roles.leaders.includes(c.id) &&
      !theUnitsWithGapsOf(c).length &&
      (asItsGuardReadsIt(c.hp) ?? c.maxHp) >=
        c.maxHp * theSlayerSchool.theShareOfHitPointsASlayerWhoLeadsNoUnitsMustHoldToBeTaught,
  );
  slayers.forEach((sl) => {
    const so = input.door.theOrdersOf(sl.id) ?? [];
    if (so.some((x) => x && BUSY.has(x.action))) return; // lair work, a hire or a spell comes first
    const Ps = botTheProvinceOnTheMap(input, sl.location);
    if (!Ps) return;
    let best: ASlayersBestLesson | null = null;
    // Below the hunting gate (botLairPlan) the lessons that open it come first: Melee / Archery from the king.
    // Magic lessons (anyone) once he hunts — a magic level in place of his Melee practice had kept slayers
    // below the gate longer (study 2026-09-28).
    const _ss: Character['skills'] = asItsGuardReadsIt(sl.skills) ?? {};
    const slMelee = Number(_ss.melee) || 0,
      slArchery = Number(_ss.archery) || 0;
    const belowGate =
      slMelee < theLairPlan.theMeleeOrArcheryLevelBelowWhichAHeroIsNotSentHuntingAlone &&
      slArchery < theLairPlan.theMeleeOrArcheryLevelBelowWhichAHeroIsNotSentHuntingAlone &&
      slMelee + slArchery < theLairPlan.theMeleeAndArcheryLevelsTogetherBelowWhichAHeroIsNotSentHuntingAlone;
    const sls: Readonly<Partial<Record<string, number>>> = asItsGuardReadsIt(sl.skills) ?? {};
    for (const m of mine) {
      if (m.id === sl.id) continue;
      const teach: readonly string[] = belowGate
        ? m.isKing
          ? ['melee', 'archery']
          : []
        : m.isKing
          ? BOT_TEACH_KING
          : BOT_SCHOOLS;
      const ms: Readonly<Partial<Record<string, number>>> = asItsGuardReadsIt(m.skills) ?? {};
      if (!teach.length) continue;
      if (
        !teach.some(
          (S) =>
            (Number(ms[S]) || 0) > (Number(sls[S]) || 0) &&
            (Number(sls[S]) || 0) < THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN,
        )
      )
        continue;
      const locs = botOrderLocs(input, m);
      const mo = input.door.theOrdersOf(m.id) ?? [];
      const r = res[m.id] ?? {};
      // the king teaches in his drill phases too (a drill is not a march — a maintainer: teaching must not slow the
      // conquest)
      const free = THE_PHASES_OF_A_SEASON.map(
        (p) =>
          botTeachFree(input, m, p) ||
          (m.isKing &&
            mo[p]?.action === THE_HERO_ORDERS.practice.key &&
            /drill the host|lead the host cleanly/.test(mo[p].desc || '')),
      );
      // the KING's recruit phase can be handed to a hero standing with him who has that phase spare
      const helper = THE_PHASES_OF_A_SEASON.map((p) => {
        if (!m.isKing || mo[p]?.action !== THE_HERO_ORDERS.recruit.key) return null;
        return (
          mine.find(
            (h) =>
              h.id !== m.id &&
              h.id !== sl.id &&
              !h.isKing &&
              h._botRole !== 'slayer' &&
              botOrderLocs(input, h)[p] === locs[p] &&
              botTeachFree(input, h, p),
          ) ?? null
        );
      });
      for (let p0 = 0; p0 < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON; p0++) {
        const X = locs[p0];
        if (X == null) continue;
        if (!(free[p0] || helper[p0])) continue;
        const PX = botTheProvinceOnTheMap(input, X);
        // its land and holder as the realm's own map gives them (R-043)
        const shownPX = botMapAsKnown(input, pi)[X];
        if (!PX || shownPX?.terrain == null || shownPX.terrain === 'sea') continue;
        // our own ground; or ground the KING's march takes this year — the slayer follows him there and arrives
        // a phase after the king, never into the fight (an enemy province is never on an unarmed path anyway)
        const arrive = locs.indexOf(X);
        if (shownPX.owner !== pi && !(m.isKing && (shownPX.owner == null || shownPX.owner === pi))) continue;
        const path =
          X === Ps.id
            ? []
            : botPathDirs(input, pi, Ps, X, Math.min(p0, theSlayerSchool.theMostStepsASlayerWalksToALesson), true);
        if (!path || path.length > p0 || path.length > theSlayerSchool.theMostStepsASlayerWalksToALesson) continue; // lessons within a few hops — a slayer is not drawn off to the front
        if (shownPX.owner !== pi && X !== Ps.id && path.length < arrive + 1) continue;
        const lv: Partial<Record<string, number>> = { ...asItsGuardReadsIt(sl.skills) };
        const plan: ALesson[] = [];
        for (let q = path.length; q < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON; q++) {
          if (locs[q] !== X || !(free[q] || helper[q])) continue;
          const ok = (S: string) =>
            (Number(ms[S]) || 0) > (Number(lv[S]) || 0) &&
            (Number(lv[S]) || 0) < THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN;
          let S: string | null = null;
          const taught = r[q];
          if (taught) {
            if (ok(taught)) S = taught;
          } else
            S =
              (teach
                .filter(ok)
                .sort(
                  (a, b) =>
                    botSlayerSkillPri(a, asItsGuardReadsIt(sl.skills) ?? {}) -
                    botSlayerSkillPri(b, asItsGuardReadsIt(sl.skills) ?? {}),
                )[0] ??
                '') ||
              null;
          if (!S) continue;
          plan.push({
            q,
            S,
            helper: free[q] ? null : (helper[q] ?? null),
            gate:
              S === 'melee' &&
              (Number(lv['melee']) || 0) < theLairPlan.theMeleeOrArcheryLevelBelowWhichAHeroIsNotSentHuntingAlone,
          });
          lv[S] = (Number(lv[S]) || 0) + 1;
        }
        if (!plan.length) continue;
        const sc =
          plan.length * theSlayerSchool.theWorthOfEachPhaseOfLessonsInATeachersPlan +
          plan.filter((x) => x.gate).length * theSlayerSchool.theWorthOfEachLessonThatOpensTheHuntingGate -
          path.length +
          (m.isKing ? theSlayerSchool.theWorthOfTheKingAsTheTeacherOfAPlan : 0); // a Melee lesson below the hunting gate is worth most
        if (!best || sc > best.sc) best = { m, X, path, plan, sc };
      }
    }
    if (!best) {
      // NO LESSON THIS YEAR: when the king can teach him Melee, Archery or a combat school, the slayer walks to
      // where the king will stand at the end of the year (our ground, or ground the king takes — arriving after him),
      // so next year they start together and the king's spare phases become lessons.
      if (!king || king.id === sl.id) return;
      const ks: Readonly<Partial<Record<string, number>>> = asItsGuardReadsIt(king.skills) ?? {},
        ss: Readonly<Partial<Record<string, number>>> = asItsGuardReadsIt(sl.skills) ?? {};
      if (!belowGate || !['melee', 'archery'].some((S) => (Number(ks[S]) || 0) > (Number(ss[S]) || 0))) return; // only to open the hunting gate
      const kl = botOrderLocs(input, king);
      const ko = input.door.theOrdersOf(king.id) ?? [];
      let kEnd: AProvinceOnTheMap | null | undefined = botTheProvinceOnTheMap(
        input,
        kl[THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 1] ?? -1,
      );
      {
        const x = ko[THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 1];
        if (x?.action === THE_HERO_ORDERS.move.key && kEnd) {
          const N: AProvinceOnTheMap | null | undefined = theTargetAsWords(x).startsWith('dir:')
            ? botTheNeighbourOnTheMap(input, kEnd, BOT_HEX_DIRS.indexOf(theTargetAsWords(x).slice(4)))
            : botTheProvinceOnTheMap(input, +x.target);
          if (N) kEnd = N;
        }
      }
      // where the king will stand: its land and holder as the realm's own map gives them (R-043)
      const shownKEnd = kEnd ? botMapAsKnown(input, pi)[kEnd.id] : undefined;
      if (!kEnd || shownKEnd?.terrain == null || shownKEnd.terrain === 'sea' || kEnd.id === sl.location) return;
      if (!(shownKEnd.owner === pi || shownKEnd.owner == null)) return;
      const path = botPathDirs(
        input,
        pi,
        Ps,
        kEnd.id,
        theSlayerSchool.theMostStepsASlayerWalksToWhereTheKingWillStand,
        true,
      );
      if (!path?.length || path.length > THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) return;
      const kArr = !kl.includes(kEnd.id) ? THE_ORDERS_A_HERO_GIVES_IN_A_SEASON : kl.indexOf(kEnd.id);
      if (shownKEnd.owner !== pi && path.length < Math.min(THE_ORDERS_A_HERO_GIVES_IN_A_SEASON, kArr + 1)) return;
      const solo = botSlayerTrainSkill(sl);
      const out: PhaseOrder[] = path.map((d) => aMoveOrderOnThePath(d, 'Join ' + king.name + ' for training'));
      while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
        out.push(
          solo
            ? {
                action: 'practice',
                target: solo,
                extra: '',
                desc: 'Practice ' + theLabelOf(solo) + ' (slayer)',
              }
            : aPaddingOrder(input, 'hold', { action: 'defend', target: '', extra: '', desc: 'Hold' }),
        );
      input.door.writeTheOrdersOf(sl.id, out);
      const D = botTurnCache(input).teachDiag ?? [];
      botTurnCache(input).teachDiag = D;
      D.push({ pi, slayer: sl.id, mentor: king.id, king: true, phases: 0, handed: 0, follow: true });
      return;
    }
    // the slayer's year: walk to the teacher, practise the taught skill in each taught phase, the ladder skill between
    const solo = botSlayerTrainSkill(sl);
    const out: PhaseOrder[] = [];
    const byQ: Partial<Record<number, ALesson>> = {};
    best.plan.forEach((x) => {
      byQ[x.q] = x;
    });
    best.path.forEach((d) => out.push(aMoveOrderOnThePath(d, 'To ' + best.m.name + ' for training')));
    for (let q = out.length; q < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON; q++) {
      const x = byQ[q];
      out.push(
        x
          ? {
              action: 'practice',
              target: x.S,
              extra: '',
              desc: 'Practice ' + theLabelOf(x.S) + ' (taught by ' + best.m.name + ')',
            }
          : solo
            ? {
                action: 'practice',
                target: solo,
                extra: '',
                desc: 'Practice ' + theLabelOf(solo) + ' (slayer)',
              }
            : aPaddingOrder(input, 'hold', { action: 'defend', target: '', extra: '', desc: 'Hold' }),
      );
    }
    input.door.writeTheOrdersOf(sl.id, out);
    // the teacher's phases (and any recruit handed to a helper, raised into the king's host)
    const mentor = best.m;
    const held = input.door.theOrdersOf(mentor.id);
    const mo = Array.isArray(held) ? held : aSeasonsPhasesWithNoOrderYet<PhaseOrder>();
    input.door.writeTheOrdersOf(mentor.id, mo);
    const r = res[mentor.id] ?? {};
    res[mentor.id] = r;
    best.plan.forEach((x) => {
      if (x.helper) {
        const handed = mo[x.q];
        const helpers = input.door.theOrdersOf(x.helper.id);
        const ho = Array.isArray(helpers) ? helpers : aSeasonsPhasesWithNoOrderYet<PhaseOrder>();
        input.door.writeTheOrdersOf(x.helper.id, ho);
        const ro = theRecruitHandedOn(handed);
        ho[x.q] = {
          ...ro,
          target: theTargetAsWords(ro).replace(/,to:\d+$/, '') + `,to:${String(mentor.id)}`,
          desc: ro.desc + ' (for ' + mentor.name + "'s host)",
        };
      }
      mo[x.q] = {
        action: 'practice',
        target: x.S,
        extra: '',
        desc: 'Practice ' + theLabelOf(x.S) + ' (teach ' + sl.name + ')',
      };
      r[x.q] = x.S;
    });
    const D = botTurnCache(input).teachDiag ?? [];
    botTurnCache(input).teachDiag = D;
    D.push({
      pi,
      slayer: sl.id,
      mentor: best.m.id,
      king: best.m.isKing,
      phases: best.plan.length,
      handed: best.plan.filter((x) => x.helper).length,
    });
  });
}
