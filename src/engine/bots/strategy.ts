import { theVowWhoseBondForbidsAHeroToLeadCompanies } from '../rules-on-plain-values/the-vow-a-hero-holds-and-the-vows-still-free-among-his-realms-heroes.ts';
import {
  theGoldOfARealmsNextEarlyWinterEachPart,
  theWagesOfARealmsNextEarlyWinterEachPart,
} from '../sight/the-gold-and-the-wages-a-realms-next-early-winter-brings-each-part-as-its-view-forecasts-it.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import type { AFeatureAsTheBotsKnowIt } from './intel.ts';
import {
  KC_RIVAL_RACE,
  KC_UNIT_CLASS,
  THE_RACE_A_COMPANY_OR_PROVINCE_OF_NO_RACE_READS_AS,
} from '../../content/kingdoms-call-data.ts';
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { THE_MASTERY_ORDERS } from '../../content/mastery-orders-their-keys-names-skills-and-levels.ts';
import { isTheRaceTheWildsOrOneOfItsSubRaces } from '../rules-on-plain-values/whether-a-race-is-the-wilds-or-one-of-its-sub-races.ts';
import { theFactorOpenRanksGiveAHumanoidCompany } from '../rules-on-plain-values/the-strength-a-units-kin-and-a-rival-kins-leader-leave-it.ts';
import { ARMY_SPEED_MASTER, botSafeWindow, SKILL_LABELS } from '../army-tables.ts';
import { thePriceTheRecruitOrderChargesForACompany } from '../discoveries.ts';
import { marchSpeedBonus, navalSpeedBonus } from '../units/movement.ts';
import { theMovePoolsOfAColumn } from '../rules-on-plain-values/the-move-pools-a-column-marches-and-sails-by-and-the-pool-a-step-spends.ts';
import { whatARealmsDiscoveriesAddToAMarch } from '../rules/the-registry-of-discovery-effects.ts';
import { THE_ORDERS_A_HERO_GIVES_IN_A_SEASON } from '../rules-on-plain-values/the-orders-a-hero-gives-in-a-season-and-the-hit-points-he-has-when-his-maximum-is-not-written.ts';
import {
  ALIGNMENTS_P,
  heroHireWage,
  mayARealmRaiseAFallenHeroOfThisCreed,
  theAlignmentPartOfARaisedHerosWage,
  theWageOfAHeroInService,
  theWageOfAHeroToTheRealmHeServes,
} from '../rules-on-plain-values/alignments-and-a-wandering-heros-hire-wage.ts';
import { theCreedAFallenHeroRisesIn } from '../rules-on-plain-values/the-fallen-rise-undead-a-hero-of-an-undead-realm-raises-the-fallen-in-its-creed.ts';
import { THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY } from './the-bots-valuation-of-each-alignment-ability-keyed-by-the-ability.ts';
import { theAlignmentARealmReadsAs } from '../rules-on-plain-values/the-alignment-a-realm-reads-as-its-own-or-the-one-a-realm-of-none-reads-as.ts';
import { theWageOfACompany } from '../rules-on-plain-values/the-price-of-a-company-of-a-type-and-the-wage-a-company-draws-before-its-cuts.ts';
import {
  aCompanyDrawsNoWage,
  THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN,
} from '../rules-on-plain-values/the-chance-a-practice-alone-raises-a-skill-and-the-price-and-wage-a-druid-or-a-host-leader-cuts.ts';
import { aRealmsDiscoveriesLetABeastFollowWithoutItsDruid } from '../rules/the-registry-of-discovery-effects.ts';
import { beastCommandRoom, druIdPenaltyMult, theMostOfATypeAProvinceRaisesInATurn } from '../world/tables.ts';
import { countsAgainstBeastCommand } from '../rules-on-plain-values/beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts';
import { hexDistP } from '../world/map-helpers.ts';
import { isConsecrated } from '../world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import { actionSpellsAHeroMayCastInASchoolEachTurnWithTheCastsHisTitlesAdd } from '../rules-on-plain-values/spells-each-school-allows-a-turn-and-a-fight.ts';
import { effSkillOf } from '../heroes/skills-and-hp.ts';
import { skillLevel } from '../titles/perks.ts';
import {
  theCastsAHerosTitlesAddInHisBestSchool,
  theMovePointsAHerosTitlesAddToHisPool,
} from '../rules/the-registry-of-the-minor-titles-perks.ts';
import type { AMinorTitlesSlug } from '../../content/the-minor-titles-their-keys-names-perks-requirements-and-how-each-holder-is-found.ts';
import { UNIT_BASE_STR, unitBaseStrength } from '../rules-on-plain-values/unit-types-and-base-strength.ts';
import {
  BOT_AERIAL_TYPES,
  BOT_CARRIER_TYPES,
  BOT_DEF_BONUS,
  BOT_MONSTER_ARMIES,
  BOT_SEA_ALL,
  BOT_TUNING,
  botBelievedOwner,
  botEffForce,
  botForceStrength,
  botGuessDefence,
  theStrengthOfACompanyAfterItsKinTheGroundAndItsRaceGiftsAsTheBotsWeighIt,
  botRelationRaw,
  botSees,
  botTheHeroAsItsViewShowsHim,
  botTheHeroesItSeesAsItsViewShowsThem,
  theCreedACommanderLeadsWithAsTheComputerRealmKnowsIt,
  theCommandersRealmAsTheComputerRealmKnowsItsDiscoveries,
  theHeroesTheDruidCheckReadsForTheComputerRealm,
  theNameOfAHeroAsTheRealmKnowsIt,
  theRealmHasWordThatTheHeroFell,
  botTuning,
  botVisibleCharsIn,
  whetherAHeroItSeesLeadsCompanies,
  botDruidShortfall,
  BOT_HEX_DIRS,
  botBelief,
  botBattleForce,
  botKnownSkills,
  theItemsTheBotsKnowARivalsHeroCarries,
  BOT_ASSUMED_SKILLS,
  botMapAsKnown,
  botTheHolderWithItsOwnLandAsItsViewListsIt,
  theCompaniesOfAHostAsTheRealmSeesThem,
  botTheNeighbourOnTheMap,
  theProvinceAsTheRealmSeesItNow,
  botTheWealthItKnowsOf,
  botTheCompaniesGarrisonedAsItsViewListsThem,
  botTheGarrisonAsItsViewListsIt,
  botTheNameOfAProvinceAsItsViewGivesIt,
  botTheProvinceOnTheMap,
  botTheProvinceAsItsViewListsIt,
  botTheLeviesOfAProvinceAsItsViewGivesThem,
  botTheRaceOfAProvinceAsItsMapShows,
} from './intel.ts';
import type { AProvinceTheBotsNameByItsId, AProvinceTheBotsNameByItsIdAndPlace } from './intel.ts';
import { BOT_SPECIALIST_SKILLS } from './specialist-skills.ts';
import { isItsCreedTheOneOfTheDead } from './the-barrows-an-undead-realm-makes-for-first-and-looks-for-in-its-own-land.ts';
import {
  THE_WEIGHTS_OF_THE_SEAT_IN_PLAY,
  theWeightsOfThisKindARealmOfThisAlignmentReadsInTheSeatInPlay,
} from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import type { ABotRealmsLedger, ABotRealmsRoles, ABotRealmsSpending, TheBotLedgersTally } from './intel.ts';
import type { Army, Character, Province } from '../../schemas/saved-game-state.ts';
import { hisHullsCarryDoubleByHisNavalMastery } from '../units/movement-pools.ts';
import { seaLiftOfAColumn } from '../rules-on-plain-values/ships-and-flyers-that-carry-a-column-across-the-sea.ts';
import { aCopyMadeThroughJson } from '../rules-on-plain-values/a-copy-made-through-json-and-typed-as-its-original.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { aHerosRatingAgainstALairAsTheHuntingRumoursSaveIt } from '../rules-on-plain-values/a-heros-rating-against-a-lair-the-hunting-rumours-save-beside-the-odds-he-was-told.ts';

const theGeneralship = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.strategyGeneralship;
const theRoles = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.strategyRoles;
const theRecruiting = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.strategyRecruiting;
const theMusters = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.strategyHostsAndMusters;
const thePractice = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.strategyPractice;
const theReach = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.strategyReach;

// Its types: each parameter typed as wide as the body's guards, so each guard stays; the ledger's and
// the roles' shapes are bots/intel.ts', beside the turn's cache that holds them.
/** A unit as the wages read it: a summoned one is `_temporary` (a mark the schema lacks). */
type AUnitAsTheWagesReadIt = Army & { readonly _temporary?: boolean | undefined };
/** A tuning knob that holds one value today (BOT_LAIR_REASK_GAIN: 0 is off), so its test still reads it. */
type ATuningKnob = number;
/** One of the five skills a duel is fought with. */
type ADuelSkill = 'melee' | 'archery' | 'elemental' | 'necromancy' | 'psychic';
/** A duel's five skills and his level in each, sorted by level (botDrillOrder). */
type TheDuelSkillsAndTheirLevels = [
  readonly [ADuelSkill, number],
  readonly [ADuelSkill, number],
  readonly [ADuelSkill, number],
  readonly [ADuelSkill, number],
  readonly [ADuelSkill, number],
];
import { theNameOfTheSpell } from './the-name-of-a-spell-by-its-slug.ts';
import type { CharacterId, ProvinceId, RealmIndex } from '../../schemas/ids-of-provinces-heroes-and-realms.ts';
import type { TheInputAComputerRealmPlansFrom } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import {
  botTurnCache,
  theCreedOfARealmAsTheComputerRealmKnowsIt,
  theRaceOfARealmAsTheViewerKnowsIt,
  whetherTheProvinceIsItsOwnAsItsViewShows,
} from './intel.ts';
import { theMapsColumnsAndRows } from './intel.ts';
import {
  doesARealmsAlignmentMarkABandItHires,
  theShareOfAMercenaryBandsPriceARealmsAlignmentPays,
  theTiersARealmsAlignmentLiftsAHiredBand,
} from '../rules/the-registry-of-alignment-abilities.ts';
import { whatARealmsDiscoveriesAddToAMercenaryBandsPrice } from '../rules/the-registry-of-discovery-effects.ts';
import {
  thePriceOfACompanyOfAType,
  thePriceOfAMercenaryBand,
} from '../rules-on-plain-values/the-price-of-a-company-of-a-type-and-the-wage-a-company-draws-before-its-cuts.ts';
import { theQualityTiersHigher } from '../rules-on-plain-values/the-quality-a-commanders-druid-8-or-necromancy-6-lifts-a-unit-to-and-the-minor-titles-army-perks.ts';
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { theBarrowsARealmHolds } from '../rules-on-plain-values/the-world-each-creed-is-made-in-its-wild-country-its-first-skills-and-one-realm-a-game.ts';

// ══ BOT STRATEGY (Sept 2026 batch) — shared helpers ════
// Design (BOT_PLAYERS_DESIGN §8, v2.4): ONE big field army under the bot's BEST GENERAL is both its
// offence and its defence. It expands as fast as its move pool allows (multi-hop turns), garrisons
// the trail with single cheap units (garrisons only slow an enemy — they never hold ground), and
// every other character is a FEEDER: it raises troops wherever it stands and marches them to the
// nearest field army. When the realm grows too wide for the main army to cross in one turn, a
// second field army is raised under the next-best general, and so on. Bots hire every wandering
// hero they can reach, drill their hosts with Tactical while campaigning, and never war one another
// while a human king reigns.
// Land a column may march through freely: our own, as the realm's view lists its own provinces, or an ally's (free
// passage) as the realm's map shows it (R-043): land it has never seen is not passable.
export function botPassable(
  input: TheInputAComputerRealmPlansFrom,
  pi: number | null,
  N: AProvinceTheBotsNameByItsId | null | undefined,
) {
  if (!N) return false;
  // A path asked for no realm reads the computer realm's own map
  const k = botMapAsKnown(input, pi ?? input.seat)[N.id];
  if (k?.terrain == null || k.terrain === 'sea') return false;
  const holder = pi == null ? k.owner : botTheHolderWithItsOwnLandAsItsViewListsIt(input, pi, N.id, k.owner);
  return (
    holder === pi || (holder != null && botRelationRaw(input, pi, holder) === THE_STATES_TWO_REALMS_STAND_IN.allied)
  );
}
export function botHomeId(input: TheInputAComputerRealmPlansFrom) {
  const home = input.realm()?.homeProvinceId;
  // its own land, its wealth and its kind from its view
  const view = input.view();
  if (home != null && view.provinces[home]?.id === home && view.sight.owned.has(home)) return home;
  let theRichest: (typeof view.provinces)[number] | null = null;
  for (const x of view.provinces)
    if (view.sight.owned.has(x.id) && x.terrain !== 'sea' && (!theRichest || (x.tax ?? 0) > (theRichest.tax ?? 0)))
      theRichest = x;
  return theRichest ? theRichest.id : null;
}
// The hops a column a bot's hero leads may make in a season, by land and at sea: its move pools by the turn's rule
// (theMovePoolsOfAColumn), handed what computeMovePoolMax hands it (his March and Naval as they count, his realm's
// discoveries, the move points his minor titles add, no illusion setting the pace), each capped at the season's
// orders (a hop an order). The bots can't call computeMovePoolMax itself: its file sits on an import cycle with
// bots/war.ts, so the facts are read from the world here, as botCastLimit reads a caster's. `recruits`: the companies
// he is about to recruit this turn, which join his column and set its pace with it, as the turn's refreshMovePool
// lowers his pool when they join (#950).
function theHopsABotsColumnMayMakeInASeason(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  recruits?: readonly Army[] | null,
) {
  const companies = [...(asItsGuardReadsIt(c.armies) ?? []), ...(recruits ?? [])].filter(
    (a) => asItsGuardReadsIt(a) && !a._phantom,
  ); // illusions set no pace
  // the aura of a hero of his own realm beside him: its own heroes; his realm's discoveries: its own record
  const heroes = [...input.heroes()];
  const hisRealm = c.player === input.seat ? input.realm() : null;
  // his skills as the turn counts them, his realm's alignment's rules among them (R-260: the realm he serves)
  // and the barrows his realm holds as its view shows them (R-335)
  const theBarrows = hisRealm ? theBarrowsARealmHolds(input.view().provinces, c.player) : 0;
  const hisSkill = (theSkill: string) =>
    Number(effSkillOf(c, theSkill, heroes, hisRealm?.alignment, 'any', null, theBarrows)) || 0;
  // the minor titles as its Titles card lists them, the holders the turn's start works out from the same world:
  // none before the titles are public
  const theMinorTitles = input.view().titles.minor;
  // the titles he holds, by the holders worked out at the turn's start (a hero of no id holds none)
  const heHoldsTheTitle = (theTitle: AMinorTitlesSlug) =>
    asItsGuardReadsIt(c.id) != null && theMinorTitles?.[theTitle]?.charId === c.id;
  const pools = theMovePoolsOfAColumn({
    companies,
    theSpeedOfEachType: ARMY_SPEED_MASTER,
    whatHisMarchAddsOnLand: Number(marchSpeedBonus(hisSkill('march'))),
    whatHisNavalAddsToAShipOfTheSpeed: (base) => Number(navalSpeedBonus(base, hisSkill('naval'))),
    whatHisRealmsDiscoveriesAddTo: hisRealm ? (a) => whatARealmsDiscoveriesAddToAMarch(hisRealm, { theUnit: a }) : null,
    theMovePointsHisTitlesAddOnLand: theMovePointsAHerosTitlesAddToHisPool('land', heHoldsTheTitle),
    theMovePointsHisTitlesAddAtSea: theMovePointsAHerosTitlesAddToHisPool('sea', heHoldsTheTitle),
  });
  return {
    land: Math.min(THE_ORDERS_A_HERO_GIVES_IN_A_SEASON, pools.land),
    sea: Math.min(THE_ORDERS_A_HERO_GIVES_IN_A_SEASON, pools.sea),
  };
}
/** The hops a bot's hero's column may march over land in a season (an airborne column's, its flyers' pace), with the
 *  companies he is about to recruit. */
export function botLandReach(input: TheInputAComputerRealmPlansFrom, c: Character, recruits?: readonly Army[] | null) {
  return theHopsABotsColumnMayMakeInASeason(input, c, recruits).land;
}
/** The hops a bot's hero's column may sail in a season: its slowest ship's pace, as his Naval speeds it (2026-09-28,
 *  A maintainer: bots never took the sea; a hulls-only column read no land reach and held in harbour). */
export function botSeaReach(input: TheInputAComputerRealmPlansFrom, c: Character) {
  return theHopsABotsColumnMayMakeInASeason(input, c).sea;
}
// a column of ships only (nothing that can step ashore) — it may claim or clear water, never land.
export function botFleetOnly(armies: readonly (Army | null | undefined)[] | null | undefined) {
  armies = armies ?? [];
  return armies.length > 0 && armies.every((a) => a && BOT_SEA_ALL.has(a.type));
}
/** R-043: the land provinces (not sea) the computer realm holds as its view lists them, by id and place. */
function botItsOwnLandAsItsViewListsIt(input: TheInputAComputerRealmPlansFrom): AProvinceTheBotsNameByItsIdAndPlace[] {
  const view = input.view();
  return view.provinces.filter((p) => view.sight.owned.has(p.id) && p.terrain !== 'sea');
}
export function botEmpireDiameter(input: TheInputAComputerRealmPlansFrom) {
  // its own land from its view where the turn kept the world, its kind as its view gives it
  const own = botItsOwnLandAsItsViewListsIt(input);
  let d = 0;
  for (const [i, a] of own.entries())
    for (const b of own.slice(i + 1)) {
      const x = hexDistP(a, b, theMapsColumnsAndRows(input).cols);
      if (x > d) d = x;
    }
  return d;
}
// How good a field commander this character is. Tactical dominates (battle multiplier + drilling),
// March
// (reach), then personal combat; the units already under command add a little so the current holder of
// the host is not displaced by a marginally better tactician every turn.
export function botGeneralship(c: Character) {
  const s = asItsGuardReadsIt(c.skills) ?? {};
  const a = asItsGuardReadsIt(c.armies) ?? [];
  const n = a.length;
  // Sept 2026 (review §3): a lord of the column's own blood (kinship, no grudge) is a better general than the raw skills
  // say.
  const kin = n ? a.filter((x) => asItsGuardReadsIt(x) && x.race === c.race).length / n : 0;
  const RIV: Partial<Record<string, string>> = { ...KC_RIVAL_RACE };
  const grudge = n ? a.filter((x) => asItsGuardReadsIt(x) && RIV[x.race] === c.race).length / n : 0;
  // (The dead fear nothing lifts an Undead host's skeletal companies alike under the king or any hero, so a
  // king gains no worth as a general for leading them.)
  return (
    (Number(s.tactical) || 0) * theGeneralship.whatEachLevelOfTacticalIsWorthInAGeneral +
    (Number(s.march) || 0) * theGeneralship.whatEachLevelOfMarchIsWorthInAGeneral +
    (Number(s.melee) || 0) +
    (Number(s.archery) || 0) +
    Math.min(theGeneralship.theMostUnitsThatCountTowardAGeneralsWorth, n) +
    (n >= theRoles.theUnitsAHeroLeadsFromWhichHisHostKeepsItsOwnCommander
      ? theGeneralship.theFlatBonusAHostOfThatSizeGivesItsGeneral
      : 0) +
    Math.round(
      kin * theGeneralship.theTimesTheShareOfUnitsOfAGeneralsOwnRaceCountsInHisWorth -
        grudge * theGeneralship.theTimesTheShareOfUnitsOfARivalRaceCountsAgainstAGeneralsWorth,
    )
  );
} // a sticky bonus: handing a host to a marginally better general cost a turn of conquest every time a hero was hired
/** The hero who commands a realm's second host once its king leads enough companies (fewer for an Undead king: R-567), or
 *  raises it (R-414): of those free to command, the one who leads the most companies, the best general of two who lead
 *  as many; for an Undead realm, a hero who can raise the dead before any who can't. The admiral, the flying general, a
 *  defender and a hero whose vow forbids him companies are not free. None before then. */
function theCommanderOfTheSecondHost(
  input: TheInputAComputerRealmPlansFrom,
  all: readonly Character[],
): Character | null {
  const isItOfTheDead = isItsCreedTheOneOfTheDead(input);
  const theKingLeadsEnough = isItOfTheDead
    ? THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.creedOrders.theCompaniesAnUndeadKingLeadsFromWhichASecondHostIsRaised
    : theRoles.theUnitsAKingLeadsFromWhichASecondHostIsRaised;
  const raisesTheDead = (c: Character) =>
    isItOfTheDead && (Number(asItsGuardReadsIt(c.skills)?.necromancy) || 0) > 0 ? 1 : 0;
  const howManyHeLeads = (c: Character) => (asItsGuardReadsIt(c.armies) ?? []).length;
  if (!all.some((c) => c.isKing && howManyHeLeads(c) >= theKingLeadsEnough)) return null;
  const free = all.filter(
    (c) =>
      !c.isKing &&
      !['admiral', 'skygeneral', 'defender'].includes(c._botRole ?? '') &&
      theVowWhoseBondForbidsAHeroToLeadCompanies(c) === null,
  );
  return (
    free.sort(
      (a, b) =>
        raisesTheDead(b) - raisesTheDead(a) ||
        howManyHeLeads(b) - howManyHeLeads(a) ||
        botGeneralship(b) - botGeneralship(a),
    )[0] ?? null
  );
}
// ROLES — field-army LEADERS (best generals; one per desired field army) vs FEEDERS (everyone
// else). Desired field armies = 1 + floor(empire diameter / primary reach): once the realm is wider
// than the main host can cross in a turn, a second host is raised, and so on.
export function botRoles(input: TheInputAComputerRealmPlansFrom): ABotRealmsRoles {
  const pi = input.seat;
  const cache = botTurnCache(input);
  const kept = cache.roles[pi];
  if (kept) return kept;
  botUpdateIntel(input); // Sept 2026: refresh the memory of rival generals and heroes first
  const all = input.heroes().filter((c) => asItsGuardReadsIt(c) && c.alive && c.player === pi && !c._isHeir);
  // Sept 2026 (a maintainer: bot defence): standing DEFENDERS (c._botRole, set below) sit outside the
  // general ranking, so a defender who has raised three units is not pulled off his post as a new
  // field leader.
  const sticky = all.filter((c) => c._botRole === 'defender' && !c.isKing);
  let chars = all.filter((c) => !sticky.includes(c));
  if (!chars.length) chars = all;
  const ranked = [...chars].sort((a, b) => botGeneralship(b) - botGeneralship(a));
  const primary = ranked[0] ?? null;
  const reach = Math.max(
    1,
    primary ? botLandReach(input, primary) || 1 : theRoles.theReachCountedForARealmWithNoGeneralToRankFirst,
  );
  const holding = chars.filter(
    (c) =>
      (asItsGuardReadsIt(c.armies) ?? []).length >= theRoles.theUnitsAHeroLeadsFromWhichHisHostKeepsItsOwnCommander,
  ).length; // a split-off second host keeps its own commander
  const heroCount = all.filter((c) => !c.isKing).length;
  const want = Math.max(
    1,
    holding,
    Math.min(ranked.length, 1 + Math.floor(botEmpireDiameter(input) / reach)),
    heroCount >= theRoles.theHeroesBesideTheKingFromWhichAHeroGeneralIsWantedBesideAKingWhoLeads && primary?.isKing
      ? theRoles.theGeneralsWantedWhenAHeroGeneralIsWantedBesideAKingWhoLeads
      : 1,
  ); // Sept 2026 (a maintainer): a HERO general beside a king who leads, once the court has enough heroes
  const leaders = ranked.slice(0, want).map((c) => c.id);
  const theSecond = theCommanderOfTheSecondHost(input, all);
  if (theSecond && !leaders.includes(theSecond.id)) leaders.push(theSecond.id);
  // ── ROLE PRIORITY (2026-09-26, a maintainer's item 2/3): General > Slayer > Sage > Explorer > Admiral > Flying
  // General > Defender > Spy > Thief. The first three specialists are filled by botSpecialistRoles from
  // whoever is left; the admiral and the flying general are therefore only wanted once the court has
  // enough non-king heroes (the general's slot may be the king's), and defenders only from the heroes left
  // after those. The one exception: a realm whose land frontier is spent wants its admiral at any size.
  const _landSpent = !botItsOwnLandAsItsViewListsIt(input).some((p) => botIsEdge(input, p)); // no owned land (its own from its view where the turn kept the world) borders unowned or enemy land
  // ADMIRAL (Sept 2026, a maintainer): once there is sea worth taking, the best remaining non-king general (sticky via
  // _botRole) is a leader whose front is the water — see botSeaStrike / botFieldRecruitTokens.
  {
    const wantAdm =
      botSeaWorthTaking(input) &&
      ranked.length > want &&
      (heroCount >= theRoles.theHeroesAtCourtFromWhichAnAdmiralIsWanted ||
        (_landSpent && heroCount >= theRoles.theHeroesAtCourtFromWhichARealmWithNoLandFrontierLeftWantsAnAdmiral));
    let adm: Character | null | undefined = all.find((c) => c._botRole === 'admiral' && c.alive && !c.isKing);
    if (!wantAdm) {
      if (adm) {
        delete adm._botRole;
      }
      adm = null;
    } else if (!adm || leaders.includes(adm.id)) {
      adm =
        ranked
          .filter(
            (c) => !c.isKing && !leaders.includes(c.id) && c._botRole !== 'defender' && c._botRole !== 'skygeneral',
          )
          .sort(
            (a, b) =>
              (Number(asItsGuardReadsIt(b.skills)?.naval) || 0) *
                theRoles.whatEachLevelOfNavalIsWorthWhenAnAdmiralIsPicked +
              botGeneralship(b) -
              (Number(asItsGuardReadsIt(a.skills)?.naval) || 0) *
                theRoles.whatEachLevelOfNavalIsWorthWhenAnAdmiralIsPicked -
              botGeneralship(a),
          )[0] ?? null;
    }
    all.forEach((c) => {
      if (c._botRole === 'admiral' && c !== adm) delete c._botRole;
    }); // one admiral only
    if (adm) {
      adm._botRole = 'admiral';
      if (!leaders.includes(adm.id)) leaders.push(adm.id);
    }
  }
  // FLYING GENERAL (2026-09-26, a maintainer's item 8): one per realm, sticky, once a province of ours raises a
  // humanoid flyer, another crown has been met (or from a set turn) and enough heroes serve. He recruits flyers and the
  // foot they carry and makes lightning strikes over sea and behind the front — botAirStrike.
  {
    const wantSky =
      botFlyerPorts(input).length > 0 &&
      ranked.length > leaders.length &&
      heroCount >= theRoles.theHeroesAtCourtFromWhichAFlyingGeneralIsWanted &&
      (botHasMetPlayers(input) ||
        (input.turn || 0) >= theRoles.theTurnFromWhichAFlyingGeneralIsWantedBeforeAnyCrownIsMet);
    let sky: Character | null | undefined = all.find((c) => c._botRole === 'skygeneral' && c.alive && !c.isKing);
    if (!wantSky) {
      if (sky) {
        delete sky._botRole;
      }
      sky = null;
    } else if (!sky || leaders.includes(sky.id)) {
      sky =
        ranked
          .filter((c) => !c.isKing && !leaders.includes(c.id) && c._botRole !== 'defender' && c._botRole !== 'admiral')
          .sort(
            (a, b) =>
              (Number(asItsGuardReadsIt(b.skills)?.druid) || 0) *
                theRoles.whatEachLevelOfDruidIsWorthWhenAFlyingGeneralIsPicked +
              botGeneralship(b) -
              (Number(asItsGuardReadsIt(a.skills)?.druid) || 0) *
                theRoles.whatEachLevelOfDruidIsWorthWhenAFlyingGeneralIsPicked -
              botGeneralship(a),
          )[0] ?? null;
    }
    all.forEach((c) => {
      if (c._botRole === 'skygeneral' && c !== sky) delete c._botRole;
    });
    if (sky) {
      sky._botRole = 'skygeneral';
      if (!leaders.includes(sky.id)) leaders.push(sky.id);
    }
  }
  // DEFENDERS — one per set number of land provinces (to a limit) once another crown has been met (or from a
  // set turn), and never at the expense of the slayer, the scholar and the scout: only the heroes beyond the
  // first free (non-leading) ones may be posted. Existing defenders keep the role; new ones are the
  // best non-leader fighters, preferring anyone already holding a column and steering mages toward
  // companion duty instead.
  const leaderSet = new Set(leaders);
  const freeHeroes = all.filter((c) => !c.isKing && !leaderSet.has(c.id)).length;
  const wantDef = botSafeWindow({ safeStart: input.theSafeStart, turn: input.turn })
    ? 0
    : botHasMetPlayers(input) || (input.turn || 0) >= theRoles.theTurnFromWhichDefendersAreWantedBeforeAnyCrownIsMet
      ? Math.max(
          0,
          Math.min(
            theRoles.theMostDefendersARealmWants,
            Math.floor(botLandCount(input) / theRoles.theLandProvincesForEachDefenderARealmWants),
            freeHeroes - theRoles.theFreeHeroesKeptBackFromDefendersForTheSlayerTheScholarAndTheScout,
          ),
        )
      : 0;
  let defenders = sticky.filter((c) => !leaderSet.has(c.id));
  const defScore = (c: Character) => {
    const s = asItsGuardReadsIt(c.skills) ?? {};
    return (
      (asItsGuardReadsIt(c.armies) ?? []).length * theRoles.whatEachUnitAHeroLeadsAddsToHisWorthAsADefender +
      (Number(s.tactical) || 0) * theRoles.whatEachLevelOfTacticalAddsToAHeroesWorthAsADefender +
      (Number(s.melee) || 0) +
      (Number(s.archery) || 0) -
      botMagicScore(c) * theRoles.whatEachPointOfMagicTakesOffAHeroesWorthAsADefender -
      ((Number(s.sage) || 0) + (Number(s.spy) || 0) + (Number(s.thief) || 0) + (Number(s.explorer) || 0)) *
        theRoles.whatEachLevelOfSageSpyThiefAndExplorerTakesOffAHeroesWorthAsADefender
    );
  };
  defenders.sort((a, b) => defScore(b) - defScore(a));
  defenders = defenders.slice(0, wantDef);
  const pool = all
    .filter((c) => !c.isKing && !leaderSet.has(c.id) && !defenders.includes(c))
    .sort((a, b) => defScore(b) - defScore(a));
  while (defenders.length < wantDef && pool.length) {
    const next = pool.shift();
    if (next !== undefined) defenders.push(next);
  }
  const defIds = defenders.map((c) => c.id);
  all.forEach((c) => {
    if (defIds.includes(c.id)) c._botRole = 'defender';
    else if (c._botRole === 'defender') {
      delete c._botRole;
      delete c._botPost;
    }
  });
  const r = {
    leaders,
    defenders: defIds,
    primaryId: primary ? primary.id : null,
    reach,
    want,
    ...(theSecond ? { theSecondId: theSecond.id } : {}),
  };
  cache.roles[pi] = r;
  return r;
}
export function botIsLeader(input: TheInputAComputerRealmPlansFrom, id: number) {
  return botRoles(input).leaders.includes(id);
}
// LEDGER — one treasury/upkeep budget per bot per turn, shared by the movement and economy passes
// so a recruit written in phase 0 by a marching host is not double-spent by an idle holder later.
export function botLedger(input: TheInputAComputerRealmPlansFrom): ABotRealmsLedger {
  const pi = input.seat;
  const cache = botTurnCache(input);
  const kept = cache.ledger[pi];
  if (kept) return kept;
  // its chest from its view
  const view = input.view();
  const T = botTuning(input, pi),
    playersGold = view.me.gold;
  // its income: the gold its next Early Winter brings it, by the forecast its report itemises from its view: its
  // provinces' tax after their lasting marks and the discoveries', the items', the titles', the Thief's and the rest
  const income = view.me._eliminated ? 0 : theGoldOfARealmsNextEarlyWinterEachPart(view).taxIncome;
  // WAR FOOTING: at war (or facing a big enemy host) the bot spends its treasury down and lifts its
  // sustainable army ceiling toward the whole of its income; in peacetime it keeps the tuned cap + a small
  // chest.
  // What a gold is worth to this bot version: its weights file's, the numbers as they were.
  const W = theWeightsOfThisKindARealmOfThisAlignmentReadsInTheSeatInPlay('gold', input.realm()?.alignment);
  const warFooting = botAtWar(input) || botMaxEnemyStack(input) > W.theMostUnitsOfAnEnemyHostThatLeaveTheRealmAtPeace;
  const effCapFrac = warFooting ? W.theShareOfTheIncomeTheWagesMayTakeOnAWarFooting : T.upkeepCapFrac; // Sept 2026 (review II A1): at war the whole income is wages
  const reserve = warFooting
    ? Math.min(
        W.theMostGoldTheChestKeepsOnAWarFooting,
        Math.max(
          W.theLeastGoldTheChestKeepsOnAWarFooting,
          Math.floor(botUpkeep(input) * W.theShareOfTheWagesTheChestKeepsOnAWarFooting),
        ),
      )
    : T.goldReserve; // Sept 2026 (R9): at war, a share of the wages stays in the chest so a lost battle does not disband the army
  // KEEP THE WAGES UNDER THE TAXES (a maintainer's answer of 16 December 2026). What the chest holds once the
  // year's taxes are in (the discoveries' tax gold among them) and its wages are paid; nothing is bought with the last
  // coin of it, so the treasury never ends a year empty by the realm's own choice (botCanAfford, botSpend).
  const theGoldTheWagesLeave = (playersGold || 0) + income - theWagesARealmOwesThisYear(input);
  const budget = Math.min(
    (playersGold || 0) - reserve,
    theGoldTheWagesLeave - theRecruiting.theGoldARealmKeepsOnceItsWagesArePaid,
  );
  // "As much as they can afford": wages are paid from the treasury, not just income, so a chest can
  // carry a deficit. The cap is the income share PLUS a third of the free treasury — a host the
  // realm can pay for four turns while the conquests it makes pay it back.
  const L: ABotRealmsLedger = {
    income,
    warFooting,
    upkeepCap: Math.floor(
      income * effCapFrac +
        Math.max(0, budget) *
          (botLandCount(input) < W.theProvincesBelowWhichARealmIsSmall
            ? W.theShareOfTheFreeTreasuryASmallRealmsWagesMayLeanOn
            : T.chestShare),
    ),
    upkeep: botUpkeep(input),
    budget,
    theGoldTheWagesLeave,
    recruitedByProv: {},
  };
  // The slayers, the hosts in contact and the defenders below read its heroes as they stand: the roles are set this turn
  // (botRoles), after the world was kept.
  // 2026-09-28 (a maintainer: slayers must always have the gold to hunt rumours): a set sum a slayer (a few rumours) is
  // set aside BEFORE any muster can spend it; botRumourAffordable / botSpendRumour draw on it first.
  {
    const nSl = input
      .heroes()
      .filter((c) => asItsGuardReadsIt(c) && c.alive && c.player === pi && c._botRole === 'slayer').length;
    L.rumourFund = Math.max(0, Math.min(Math.max(0, budget), nSl * BOT_RUMOUR_FUND_PER_SLAYER()));
    L.budget -= L.rumourFund;
  }
  // 2026-09-29 (a maintainer): WAR CHEST — for every host of ours in CONTACT (botInContact) 10g is held back, up to
  // half the free treasury, BEFORE the planner and the economy can spend it; runBotPhaseOne('muster') opens
  // it for those hosts' Spring musters and hands back whatever is left.
  {
    const nC = input
      .heroes()
      .filter((c) => asItsGuardReadsIt(c) && c.alive && c.player === pi && !c._isHeir && botInContact(input, c)).length;
    L.warChest = Math.max(0, Math.min(Math.floor(Math.max(0, L.budget) * BOT_P1.chestShare), nC * BOT_P1.chestPerHost));
    L.budget -= L.warChest;
  }
  const diag: TheBotLedgersTally = {
    gold: playersGold || 0,
    income,
    reserve,
    budget0: budget,
    upkeep0: L.upkeep,
    cap: L.upkeepCap,
    calls: 0,
    noTypes: 0,
    noKin: 0,
    capStop: 0,
    budgetStop: 0,
    tokens: 0,
    holdersIdle: 0,
    holdersInRecruit: 0,
  }; // Sept 2026 (§99 diagnosis; read by the study through window.__botDiag)
  L.diag = diag;
  // Sept 2026 (a maintainer: bot defence): while the realm's DEFENDERS stand under-strength (fewer units each
  // than the weights' full strength), a share of the wage ceiling is held back from the field hosts' muster so the posts get
  // troops too — otherwise the leaders, who muster first, spent every coin every year.
  const _defs = botRoles(input)
    .defenders.map((id) => input.heroes().find((c) => c.id === id)) // its own heroes
    .filter((c) => c !== undefined);
  const _defUnits = _defs.reduce((n, c) => n + (asItsGuardReadsIt(c.armies) ?? []).length, 0);
  L.defReserve =
    _defs.length && _defUnits < W.theUnitsEachDefenderLeadsAtFullStrength * _defs.length
      ? Math.floor(L.upkeepCap * W.theShareOfTheWageCeilingHeldBackForTheDefenders)
      : 0;
  // 2026-09-26 (a maintainer's items 1 / 6 / 8): the NAVY and the AIR have wage caps of their own (below).
  {
    // its own living heroes
    const adm = input.heroes().find((c) => c._botRole === 'admiral');
    const sky = input.heroes().find((c) => c._botRole === 'skygeneral');
    // ── NAVY and AIR WAGE CAPS (2026-09-28, a maintainer): the admiral and the flying general each draw on a wage
    // ceiling of their OWN, carved out of the realm's ceiling while they serve — a share for the navy, a share for
    // the air (never less than one unit's wages). Their columns' army wages are billed to their own cap;
    // the land hosts, garrisons and hero wages share what is left.
    const _wage = (x: Character) =>
      (asItsGuardReadsIt(x.armies) ?? []).reduce(
        (w, a: AUnitAsTheWagesReadIt) => w + (aCompanyDrawsNoWage(a) ? 0 : theWageOfACompany(a)),
        0,
      );
    const full = L.upkeepCap;
    L.nav = adm
      ? { cap: Math.max(BOT_NAV_CAP_MIN(), Math.floor(full * BOT_NAV_CAP_FRAC())), upkeep: _wage(adm), id: adm.id }
      : null;
    L.air = sky
      ? { cap: Math.max(BOT_AIR_CAP_MIN(), Math.floor(full * BOT_AIR_CAP_FRAC())), upkeep: _wage(sky), id: sky.id }
      : null;
    const { nav, air } = L;
    L.upkeepCap = Math.max(0, full - (nav ? nav.cap : 0) - (air ? air.cap : 0));
    L.upkeep = L.upkeep - (nav ? nav.upkeep : 0) - (air ? air.upkeep : 0);
    if (L.defReserve) L.defReserve = Math.floor(L.upkeepCap * W.theShareOfTheWageCeilingHeldBackForTheDefenders); // the defenders' share is of the LAND ceiling now
    diag.navCap = nav ? nav.cap : 0;
    diag.airCap = air ? air.cap : 0;
  }
  cache.ledger[pi] = L;
  return L;
}
// 2026-09-28: see botLedger. Each is the weights of the seat in play, `gold`, by name.
export const BOT_NAV_CAP_FRAC = (): number =>
    THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.gold.theShareOfTheWageCeilingTheAdmiralsFleetMayTake,
  BOT_AIR_CAP_FRAC = (): number =>
    THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.gold.theShareOfTheWageCeilingTheSkyGeneralsHostMayTake,
  BOT_NAV_CAP_MIN = (): number => THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.gold.theLeastWagesTheAdmiralsFleetMayTake,
  BOT_AIR_CAP_MIN = (): number => THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.gold.theLeastWagesTheSkyGeneralsHostMayTake;
// A recruit's price comes out of the chest and its wage onto the upkeep (the price the Recruit Armies order
// charges, thePriceTheRecruitOrderChargesForACompany, can be less than the wage; a hero's hire is one sum for both).
export function botCanAfford(L: ABotRealmsSpending, thePrice: number, theWage: number = thePrice) {
  return (
    L.budget >= thePrice &&
    L.upkeep + theWage <= L.upkeepCap &&
    whetherAPurchaseLeavesTheWagesPaid(L, thePrice, theWage)
  );
}
/** Whether a purchase at a price, and the wage it draws this winter, still leaves a coin once the wages are
 *  paid. A ledger that doesn't say what the wages leave sets no bound. */
export function whetherAPurchaseLeavesTheWagesPaid(L: ABotRealmsSpending, thePrice: number, theWage: number) {
  return (
    L.theGoldTheWagesLeave === undefined ||
    L.theGoldTheWagesLeave - thePrice - theWage >= theRecruiting.theGoldARealmKeepsOnceItsWagesArePaid
  );
}
export function botSpend(L: ABotRealmsSpending, thePrice: number, theWage: number = thePrice) {
  L.budget -= thePrice;
  L.upkeep += theWage;
  if (L.theGoldTheWagesLeave === undefined) return;
  L.theGoldTheWagesLeave -= thePrice + theWage;
  L.budget = Math.min(L.budget, L.theGoldTheWagesLeave - theRecruiting.theGoldARealmKeepsOnceItsWagesArePaid);
}
/** What a bot's recruit of a type costs it: the price the Recruit Armies order charges (the realm's discoveries, and
 *  a Druid 6 recruiter's half for a beast), and the wage the company then draws before its cuts (as botUpkeep counts
 *  it). The recruiter is the hero who gives the order. */
function botRecruitPriceAndWage(
  input: TheInputAComputerRealmPlansFrom,
  theRecruiter: Character | null,
  theType: string,
) {
  return {
    thePrice: thePriceTheRecruitOrderChargesForACompany(input.realm(), theRecruiter, theType, input.turn || 0),
    theWage: theWageOfACompany({ type: theType }),
  };
}
// GARRISONS: a cheap garrison per province — enough to make an enemy stop and fight, never meant to
// hold; the capital and holy ground get more, and the capital more still once a player is on our
// doorstep (in or beside our land).
export function botUnderAttack(input: TheInputAComputerRealmPlansFrom) {
  const pi = input.seat;
  // an enemy host counts only once the realm can see it (in our own land, or in ground we have eyes
  // on beside it) — botSeesChar is the same rule the player's map uses.
  return botTheHeroesItSeesAsItsViewShowsThem(input, pi).some((e) => {
    if (!(
      e.player != null &&
      e.player !== pi &&
      whetherAHeroItSeesLeadsCompanies(input, e) && // his host as its report's band shows it (R-043)
      botRelationRaw(input, pi, e.player) === THE_STATES_TWO_REALMS_STAND_IN.atWar
    ))
      return false;
    const P = botTheProvinceOnTheMap(input, e.location);
    if (!P) return false;
    // its own land from its view where the turn kept the world
    if (whetherTheProvinceIsItsOwnAsItsViewShows(input, P)) return true;
    for (let i = 0; i < 6; i++) {
      if (whetherTheProvinceIsItsOwnAsItsViewShows(input, botTheNeighbourOnTheMap(input, P, i))) return true;
    }
    return false;
  });
}
export function botGarrisonTarget(
  input: TheInputAComputerRealmPlansFrom,
  prov: AProvinceTheBotsNameByItsId | null | undefined,
) {
  // its own land from its view where the turn kept the world; its land and wealth as its view gives them
  if (!whetherTheProvinceIsItsOwnAsItsViewShows(input, prov)) return 0;
  const now = theProvinceAsTheRealmSeesItNow(input, input.seat, prov);
  if (now.terrain === 'sea') return 0;
  // GARRISON WHAT IT HOLDS (a maintainer's answer of 16 December 2026). Every land province is held, the capital
  // and holy ground by more, so a rival has to fight for land instead of walking into it. Defence proper is the
  // DEFENDER heroes (botRoles / botDefenderOrders).
  const home = prov.id === botHomeId(input);
  if (home)
    return botUnderAttack(input)
      ? theRecruiting.theUnitsTheHomeProvinceGarrisonsWhileAnEnemyHostIsNear
      : botSafeWindow({ safeStart: input.theSafeStart, turn: input.turn })
        ? 0
        : theRecruiting.theUnitsTheHomeProvinceGarrisonsInPeace; // Safe Start: no peace garrison while no war can come before next turn
  return isConsecrated(input.realm(), prov.id)
    ? theRecruiting.theUnitsHolyGroundGarrisons
    : theRecruiting.theUnitsEachOtherLandProvinceGarrisons;
}
/** Whether a living company is raised in a province, as the computer realm's view shows it: never on blighted land
 *  (R-338), as the Recruit Armies order refuses it. */
function whetherALivingCompanyIsRaisedThereAsItsViewShows(input: TheInputAComputerRealmPlansFrom, id: number) {
  return !input.view().provinces[id]?.blighted;
}
/** The garrison type among the levies a province raises (its `armyTypes`, as the realm's view gives them), or null. */
export function botGarrisonType(prov: { readonly armyTypes?: readonly string[] | null | undefined }) {
  return ((asItsGuardReadsIt(prov.armyTypes) ?? []).find((x) => /garrison/i.test(x)) ?? '') || null;
}
export function botGarrisonOrder(
  input: TheInputAComputerRealmPlansFrom,
  prov: AProvinceTheBotsNameByItsId,
  L: ABotRealmsLedger,
) {
  // blighted land raises no living company, as the turn refuses it (R-338)
  if (!whetherALivingCompanyIsRaisedThereAsItsViewShows(input, prov.id)) return null;
  // its garrison, levies and name as its view lists them
  const tgt = botGarrisonTarget(input, prov),
    have = botTheCompaniesGarrisonedAsItsViewListsThem(input, prov);
  if (have >= tgt) return null;
  const gt = botGarrisonType(theProvinceAsTheRealmSeesItNow(input, input.seat, prov));
  if (!gt) return null;
  const done = L.recruitedByProv[prov.id] ?? {};
  L.recruitedByProv[prov.id] = done;
  if (done[gt]) return null;
  // no garrison type is a beast, so the order's Druid half never reaches a garrison: no recruiter is asked
  const { thePrice, theWage } = botRecruitPriceAndWage(input, null, gt);
  let q = 0;
  while (
    q < Math.min(theRecruiting.theMostGarrisonUnitsRecruitedInAProvinceInOneSeason, tgt - have) &&
    botCanAfford(L, thePrice, theWage)
  ) {
    q++;
    botSpend(L, thePrice, theWage);
  }
  if (!q) return null;
  done[gt] = 1;
  return {
    action: 'recruit',
    target: `${gt}|${String(q)},to:garrison`,
    extra: '',
    desc: `Garrison ${String(botTheNameOfAProvinceAsItsViewGivesIt(input, prov.id))} (${String(q)})`,
  };
}
/** The cheapest company a land province of the realm raises, put in its garrison and paid for: for the wild's land,
 *  which raises no garrison of its own. Null when it raises none or the realm can't pay. */
export function theCheapestCompanyRaisedInto(
  input: TheInputAComputerRealmPlansFrom,
  prov: AProvinceTheBotsNameByItsId,
  L: ABotRealmsLedger,
) {
  if (!whetherALivingCompanyIsRaisedThereAsItsViewShows(input, prov.id)) return null;
  const theCompanies = (asItsGuardReadsIt(theProvinceAsTheRealmSeesItNow(input, input.seat, prov).armyTypes) ?? [])
    .filter((type) => type && !BOT_NAVAL_TYPES.has(type))
    .map((type) => ({ type, ...botRecruitPriceAndWage(input, null, type) }))
    .sort((a, b) => a.thePrice - b.thePrice);
  const [theCheapest] = theCompanies;
  if (!theCheapest || !botCanAfford(L, theCheapest.thePrice, theCheapest.theWage)) return null;
  botSpend(L, theCheapest.thePrice, theCheapest.theWage);
  (L.recruitedByProv[prov.id] ??= {})[theCheapest.type] = 1;
  return {
    action: 'recruit',
    target: `${theCheapest.type}|1,to:garrison`,
    extra: '',
    desc: `Garrison ${String(botTheNameOfAProvinceAsItsViewGivesIt(input, prov.id))} (1)`,
  };
}
// FIELD RECRUITMENT — one Recruit order packing the strongest affordable, sustainable field units
// this province offers (more of a type where the tax allows). Navy first when there is a naval reason
// here.
// 2026-09-28 (a maintainer): troops raised for the ADMIRAL or the FLYING GENERAL are paid from their own wage cap
// (L.nav / L.air, see botLedger) — the ledger's ceiling is swapped for the pool's while the muster runs.
export function botRecruitCmdr(input: TheInputAComputerRealmPlansFrom, c: Character) {
  const pi = input.seat;
  if (asItsGuardReadsIt(c) && (c._botRole === 'admiral' || c._botRole === 'skygeneral')) return c;
  return (
    input
      .heroes()
      .find(
        (l) =>
          asItsGuardReadsIt(l) &&
          l.alive &&
          l.player === pi &&
          l.id !== c.id &&
          l.location === c.location &&
          botIsLeader(input, l.id),
      ) ?? c
  );
}
/** Whether a number is a province's id as the saved state's schema checks one (`ProvinceIdSchema`: a finite number; the
 *  brand is a type only). */
function isAProvincesIdAsTheSaveChecksIt(id: number): id is ProvinceId {
  return Number.isFinite(id);
}
/** A province as the muster reads it: its id and place, its race and the levies it raises. */
export interface AProvinceAsTheMusterReadsIt extends AProvinceTheBotsNameByItsIdAndPlace {
  readonly race?: string | null | undefined;
  readonly armyTypes?: readonly string[] | null | undefined;
}
/** R-043: province `prov` as the muster reads it, its race and levies as the computer realm's view gives them;
 *  null where its view gives no levies. */
function theProvinceAsTheMusterReadsIt(
  input: TheInputAComputerRealmPlansFrom,
  prov: AProvinceTheBotsNameByItsIdAndPlace,
): AProvinceAsTheMusterReadsIt | null {
  const armyTypes = botTheLeviesOfAProvinceAsItsViewGivesThem(input, prov);
  if (!armyTypes) return null;
  return {
    id: prov.id,
    row: prov.row,
    col: prov.col,
    race: botTheRaceOfAProvinceAsItsMapShows(input, prov),
    armyTypes,
  };
}
/** The land bands the realm's view shows in a province and no hero of it is set to hire yet: each at the price its realm
 *  pays and the wage it draws, with its worth for a gold at the quality it joins at, best first. */
export function theBandsForHireIn(input: TheInputAComputerRealmPlansFrom, provId: number, L: ABotRealmsLedger) {
  const theRealm = input.realm();
  const theAlignment = theRealm?.alignment;
  const theMark = doesARealmsAlignmentMarkABandItHires(theAlignment)
    ? ALIGNMENT_ABILITIES.condottieri.theNumbers.theStrengthOfAHiredCompany.value
    : 1;
  const theWorthPerGoldOfABand = (b: { readonly type: string; readonly quality: string }) => {
    const thePrice = thePriceOfAMercenaryBand({
      itsTypesPrice: thePriceOfACompanyOfAType(b.type),
      theShareTheRealmsAlignmentPays: theShareOfAMercenaryBandsPriceARealmsAlignmentPays(theAlignment),
      whatTheRealmsDiscoveriesAdd: whatARealmsDiscoveriesAddToAMercenaryBandsPrice(theRealm, { theUnitsType: b.type }),
    });
    const theQuality = theQualityTiersHigher(b.quality, theTiersARealmsAlignmentLiftsAHiredBand(theAlignment));
    const theWorth = botForceStrength([{ type: b.type, quality: theQuality }]) * theMark;
    return { thePrice, theWage: theWageOfACompany({ type: b.type }), perGold: theWorth / Math.max(1, thePrice) };
  };
  return input
    .view()
    .mercenariesItSees.flatMap((m) =>
      m.location === provId && !m.isSea && m.id && m.type && m.quality && !L.bandsHired?.has(m.id)
        ? [{ id: m.id, ...theWorthPerGoldOfABand({ type: m.type, quality: m.quality }) }]
        : [],
    )
    .sort((a, b) => b.perGold - a.perGold);
}
/** The tokens of the Recruit order that hires these bands, as many as `canItPay` lets the realm, each paid for. */
function theBandsHired(
  L: ABotRealmsLedger,
  theBands: readonly { readonly id: string; readonly thePrice: number; readonly theWage: number }[],
  canItPay: (thePrice: number, theWage: number) => boolean,
): string[] {
  const tokens: string[] = [];
  for (const b of theBands) {
    if (!canItPay(b.thePrice, b.theWage)) continue;
    botSpend(L, b.thePrice, b.theWage);
    (L.bandsHired ??= new Set()).add(b.id);
    tokens.push(`merc:${b.id}`);
  }
  return tokens;
}
/** A maintainer's answer of 16 December 2026: every band waiting at a realm's capital that it can pay, whatever
 *  the levies there are worth: its price from the treasury, with a coin left once the winter's wages are paid, and all
 *  its wages within its taxes (or the ceiling its ledger sets, where that is higher). */
export function theBandsARealmHiresAtItsCapital(
  input: TheInputAComputerRealmPlansFrom,
  theCapital: number,
  L: ABotRealmsLedger,
): string[] {
  return theBandsHired(
    L,
    theBandsForHireIn(input, theCapital, L),
    (thePrice, theWage) =>
      L.budget >= thePrice &&
      L.upkeep + theWage <= Math.max(L.upkeepCap, L.income) &&
      whetherAPurchaseLeavesTheWagesPaid(L, thePrice, theWage),
  );
}
/** The mercenary bands a bot's hero hires where he stands, each a token of the Recruit order
 *  (`merc:<id>`). It weighs each land band its view shows in his province as the battle weighs it, at the quality it
 *  joins at (a Neutral realm's tier higher) and with Condottieri's ×1.5 for a band a Neutral realm marks, for the gold
 *  his realm pays for it (its alignment's share, its discoveries' cut), against the best company the province raises
 *  for his realm by the same reckoning (none where it raises none). A band at least as good for its gold, which the
 *  ledger can pay and keep, is hired, the best first. */
export function theMercenaryBandsABotsHeroHiresWhereHeStands(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  prov: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
  L: ABotRealmsLedger,
): string[] {
  if (prov?.id !== c.location) return [];
  const theMuster = whetherTheProvinceIsItsOwnAsItsViewShows(input, prov)
    ? theProvinceAsTheMusterReadsIt(input, prov)
    : null;
  const theBestLevy = theMuster
    ? Math.max(
        0,
        ...botRecruitableTypes(theMuster, input, botRecruitCmdr(input, c)).map((t) => {
          const { thePrice } = botRecruitPriceAndWage(input, c, t);
          return botForceStrength([{ type: t, quality: 'Regular' }]) / Math.max(1, thePrice);
        }),
      )
    : 0;
  return theBandsHired(
    L,
    theBandsForHireIn(input, prov.id, L).filter((b) => b.perGold >= theBestLevy),
    (thePrice, theWage) => botCanAfford(L, thePrice, theWage),
  );
}
export function botFieldRecruitTokens(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  prov: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
  L: ABotRealmsLedger,
) {
  const cm = botRecruitCmdr(input, c);
  const pool = cm._botRole === 'admiral' ? L.nav : cm._botRole === 'skygeneral' ? L.air : null;
  // the bands first, where he stands: the admiral and the flying general raise for their own columns
  if (!pool)
    return [
      ...theMercenaryBandsABotsHeroHiresWhereHeStands(input, c, prov, L),
      ...botFieldRecruitTokensCore(input, c, prov, L),
    ];
  const su = L.upkeep,
    sc = L.upkeepCap;
  L.upkeep = pool.upkeep;
  L.upkeepCap = pool.cap;
  try {
    return botFieldRecruitTokensCore(input, c, prov, L);
  } finally {
    pool.upkeep = L.upkeep;
    L.upkeep = su;
    L.upkeepCap = sc;
  }
}
export function botFieldRecruitTokensCore(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  provNamed: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
  L: ABotRealmsLedger,
) {
  // its own, by its view; its race, levies and wealth as its view gives them
  if (!whetherTheProvinceIsItsOwnAsItsViewShows(input, provNamed)) return [];
  const prov = theProvinceAsTheMusterReadsIt(input, provNamed);
  if (!prov) return [];
  // blighted land raises no living company, as the turn refuses it (R-338)
  if (!whetherALivingCompanyIsRaisedThereAsItsViewShows(input, prov.id)) return [];
  const theWealthHere = theProvinceAsTheRealmSeesItNow(input, input.seat, prov).tax;
  const done = L.recruitedByProv[prov.id] ?? {};
  L.recruitedByProv[prov.id] = done;
  const perTypeLimit =
    L.upkeepCap - L.upkeep >= theRecruiting.theWageCeilingRoomFromWhichAProvinceBuysTheMostOfAKind
      ? theRecruiting.theMostUnitsOfAKindAProvinceBuysInOneSeason
      : theWealthHere >= theRecruiting.theTaxFromWhichAProvinceBuysTheMiddleNumberOfAKind ||
          L.budget >= theRecruiting.theBudgetFromWhichARealmBuysTheMiddleNumberOfAKind
        ? theRecruiting.theMiddleNumberOfUnitsOfAKindAProvinceBuysInOneSeason
        : theRecruiting.theLeastUnitsOfAKindAProvinceBuysInOneSeason; // Sept 2026 (§99): the ledger showed 17g of unused wage ceiling per turn with few holders in recruit provinces — a wide ceiling buys the most of a kind
  // no more of a kind than the turn raises here: getRecruitLimit's gate, the province as its view shows it
  const itsFoundersCapital = !!input.view().provinces[prov.id]?.foundedByThisRealm;
  const theMostTheTurnRaises = (t: string) => theMostOfATypeAProvinceRaisesInATurn(t, itsFoundersCapital);
  const theMostOf = (t: string) => Math.min(perTypeLimit, theMostTheTurnRaises(t));
  const tokens = [];
  const fleetType = botTheFleetAProvinceRaisesAsItsViewShows(input, prov);
  // Sept 2026: a fleet pins a mixed host to the coast (it cannot march overland while leading
  // ships), so hulls are bought only for a real naval reason — an at-war enemy coast across the
  // water — or once the realm has no land frontier left to expand into.
  const cmdr = botRecruitCmdr(input, c); // who will lead these recruits (the admiral / flying general raise for themselves)
  // the room his beast command leaves: a beast past it musters into the garrison, not his column, as the
  // Recruit order sends it (whereARecruitedCompanyMusters)
  let theBeastsHeHasRoomFor = beastCommandRoom(
    cmdr,
    theHeroesTheDruidCheckReadsForTheComputerRealm(input, cmdr.player),
    theCreedACommanderLeadsWithAsTheComputerRealmKnowsIt(input, cmdr.player),
  );
  const theMostOfAKindHeTakes = (t: string, theMostHeWants: number = theMostOf(t)) =>
    Math.min(
      theMostHeWants,
      theMostTheTurnRaises(t),
      countsAgainstBeastCommand({ type: t }) ? theBeastsHeHasRoomFor : Infinity,
    );
  const heTakesOne = (t: string) => {
    if (countsAgainstBeastCommand({ type: t })) theBeastsHeHasRoomFor--;
  };
  const adm = cmdr._botRole === 'admiral';
  const sky = cmdr._botRole === 'skygeneral';
  const D = L.diag ?? {};
  D.calls = (D.calls ?? 0) + 1;
  const _navalNeed =
    fleetType &&
    !sky &&
    (adm || botNavalEnemyCoast(input, prov) || (!botIsEdge(input, prov) && botFrontierTarget(input, prov) == null)); // a hull would ground the flying general's column
  // Sept 2026 (a maintainer): the ADMIRAL raises hulls at his port until every liftable land unit he leads has a berth
  // (plus a spare), up to a cap that grows with the realm; other hosts buy one hull for their usual reasons.
  // 2026-09-26 (item 1): the cap starts at a few hulls and grows a hull per few land provinces.
  const hullCap = adm
    ? Math.min(
        theRecruiting.theMostHullsAnAdmiralsRealmWantsAtMost,
        theRecruiting.theHullsAnAdmiralsRealmWantsBeforeItsLandGrowsIt +
          Math.floor(botLandCount(input) / theRecruiting.theLandProvincesForEachHullAnAdmiralsRealmAddsToItsWant),
      )
    : theRecruiting.theHullsARealmWithoutAnAdmiralWants;
  if (_navalNeed && !done[fleetType] && botFleetHullCount(input) < hullCap) {
    const { thePrice, theWage } = botRecruitPriceAndWage(input, c, fleetType);
    let q = 0;
    const theMost = hullCap - botFleetHullCount(input);
    const wantHulls = adm
      ? Math.max(
          theRecruiting.theLeastHullsAnAdmiralRaisesInOneSeason,
          theHullsAnAdmiralsColumnStillNeeds(
            cmdr,
            fleetType,
            theRecruiting.theSpareHullsAnAdmiralRaisesBeyondOneForEachLiftableUnitHeLeads,
            theMost,
          ),
        )
      : theRecruiting.theHullsAHostOtherThanTheAdmiralsBuysInOneSeason;
    const theMostHulls = theMostOfAKindHeTakes(fleetType, wantHulls);
    while (q < theMostHulls && botCanAfford(L, thePrice, theWage)) {
      q++;
      botSpend(L, thePrice, theWage);
    }
    if (q > 0) {
      tokens.push(`${fleetType}|${String(q)}`);
      done[fleetType] = 1;
    }
  }
  const hold = adm || sky ? 0 : c._botRole === 'defender' ? 0 : Number(L.defReserve) || 0; // the defenders' share (see botLedger); the navy / air pay from their own caps
  const canAff = (thePrice: number, theWage: number = thePrice) =>
    botCanAfford(L, thePrice, theWage) && L.upkeep + theWage <= L.upkeepCap - hold;
  // the admiral fills his berths with the most effective LIFTABLE units the port raises, never more than the hulls carry
  let berths = adm
    ? (asItsGuardReadsIt(cmdr.armies) ?? []).filter((a) => asItsGuardReadsIt(a) && BOT_CARRIER_TYPES.has(a.type))
        .length +
      tokens.reduce((s, tk) => s + (BOT_CARRIER_TYPES.has(tk.split('|')[0] ?? '') ? Number(tk.split('|')[1]) : 0), 0) -
      (asItsGuardReadsIt(cmdr.armies) ?? []).filter(
        (a) => asItsGuardReadsIt(a) && botLiftable(a.type) && !BOT_SEA_ALL.has(a.type),
      ).length
    : 99;
  const kinds = botRecruitableTypes(prov, input, cmdr);
  if (!kinds.length) {
    const landKinds = (asItsGuardReadsIt(prov.armyTypes) ?? []).filter(
      (t) => asItsGuardReadsIt(t) && !/garrison/i.test(t) && !BOT_NAVAL_TYPES.has(t),
    );
    if (landKinds.length) D.noKin = (D.noKin ?? 0) + 1;
    else D.noTypes = (D.noTypes ?? 0) + 1;
  }
  // 2026-09-26 (a maintainer's item 8): the FLYING GENERAL musters an airborne column — the province's humanoid flyers
  // first (they fly and each carries one foot soldier), then liftable foot up to the number of flyers he
  // will have; nothing that would ground the column (horses, hulls, creatures, monsters).
  if (sky) {
    const ft = botFlyerType(prov);
    const have = asItsGuardReadsIt(cmdr.armies) ?? [];
    let flyers = have.filter((a) => asItsGuardReadsIt(a) && BOT_FLYING_TYPES.has(a.type)).length,
      foot = have.filter((a) => asItsGuardReadsIt(a) && botLiftable(a.type) && !BOT_SEA_ALL.has(a.type)).length;
    if (ft && !done[ft]) {
      const { thePrice, theWage } = botRecruitPriceAndWage(input, c, ft);
      let q = 0;
      const wantF = Math.max(
        theRecruiting.theLeastFlyersAFlyingGeneralRaisesInOneSeason,
        Math.min(perTypeLimit, foot + theRecruiting.theFlyersMoreThanHisFootSoldiersAFlyingGeneralRaises - flyers),
      );
      const theMostFlyers = theMostOfAKindHeTakes(ft, wantF);
      while (q < theMostFlyers && canAff(thePrice, theWage)) {
        q++;
        botSpend(L, thePrice, theWage);
        heTakesOne(ft);
        flyers++;
      }
      if (q > 0) {
        tokens.push(`${ft}|${String(q)}`);
        done[ft] = 1;
        D.tokens = (D.tokens ?? 0) + q;
      }
    }
    for (const t of kinds) {
      if (done[t] || BOT_FLYING_TYPES.has(t) || !botLiftable(t) || BOT_SEA_ALL.has(t)) continue;
      if (foot >= flyers) break;
      if (!canAff(1)) break;
      const { thePrice, theWage } = botRecruitPriceAndWage(input, c, t);
      let q = 0;
      const theMost = theMostOfAKindHeTakes(t);
      while (q < theMost && foot < flyers && canAff(thePrice, theWage)) {
        q++;
        botSpend(L, thePrice, theWage);
        heTakesOne(t);
        foot++;
      }
      if (q > 0) {
        tokens.push(`${t}|${String(q)}`);
        done[t] = 1;
        D.tokens = (D.tokens ?? 0) + q;
      }
    }
    return tokens;
  }
  for (const t of kinds) {
    if (done[t]) continue;
    if (!canAff(1)) {
      if (L.budget < 1) D.budgetStop = (D.budgetStop ?? 0) + 1;
      else D.capStop = (D.capStop ?? 0) + 1;
      break;
    }
    if (adm && (!botLiftable(t) || berths <= 0)) continue;
    const { thePrice, theWage } = botRecruitPriceAndWage(input, c, t);
    let q = 0;
    const theMost = theMostOfAKindHeTakes(t);
    while (q < theMost && canAff(thePrice, theWage) && (!adm || berths > 0)) {
      q++;
      botSpend(L, thePrice, theWage);
      heTakesOne(t);
      if (adm) berths--;
    }
    if (q > 0) {
      tokens.push(`${t}|${String(q)}`);
      done[t] = 1;
      D.tokens = (D.tokens ?? 0) + q;
    }
  }
  return tokens;
}
export function botRecruitOrder(tokens: readonly string[], destId: number | null | undefined) {
  if (!tokens.length) return null;
  const n = tokens.reduce((s, tk) => s + parseInt((tk.split('|')[1] ?? '') || '1'), 0);
  return {
    action: 'recruit',
    target: tokens.join(',') + (destId != null ? `,to:${String(destId)}` : ''),
    extra: '',
    desc: 'Recruit ' + String(n) + ' unit' + (n > 1 ? 's' : ''),
  };
}
/** The most a wanderer of any rung asks a realm of this alignment by the alignments' ladder alone, before his skills:
 *  the hire wage's rule (heroHireWage) asked for a wanderer of each rung, a refusal left out. */
function theDearestWandererByTheLadder(theRealms: string): number {
  return Math.max(...ALIGNMENTS_P.map((theWanderers) => heroHireWage(theRealms, theWanderers) ?? 0));
}
/** Whether a realm of this alignment hires its dearest wandering hero for the least any realm's dearest asks, by the
 *  ladder (theDearestWandererByTheLadder). Today only a Neutral realm, the ladder's middle, whose wanderers ask 2g to
 *  3g before their skills. An alignment the ladder doesn't hold (a realm of none's empty one among them) is not such a
 *  realm. */
function doesARealmOfThisAlignmentHireItsDearestWandererForTheLeast(alignment: string | null | undefined): boolean {
  if (alignment == null || !ALIGNMENTS_P.includes(alignment)) return false;
  return theDearestWandererByTheLadder(alignment) <= Math.min(...ALIGNMENTS_P.map(theDearestWandererByTheLadder));
}
/** The heroes more the widest court wants: the bots' weight, for a realm whose wanderers ask the narrowest wages by the
 *  ladder; none for any other. */
function theHeroesMoreTheWidestCourtWants(input: TheInputAComputerRealmPlansFrom): number {
  const theAlignment = input.realm()?.alignment;
  return doesARealmOfThisAlignmentHireItsDearestWandererForTheLeast(theAlignment)
    ? theWeightsOfThisKindARealmOfThisAlignmentReadsInTheSeatInPlay('alignmentAbility', theAlignment)
        .theHeroesMoreARealmWhoseDearestWandererAsksTheLeastWants
    : 0;
}
/** Whether a wanderer asking this wage (the hire wage its Hire list shows, his skills' premium in it) may fill the
 *  widest court's places: only one who asks no more than the ladder's dearest for the realm, for the widest court is
 *  wanted for the narrow wages its wanderers ask. */
function mayAWandererAskingThisFillTheWidestCourtsPlaces(input: TheInputAComputerRealmPlansFrom, theWage: number) {
  const theAlignment = input.realm()?.alignment;
  return theAlignment != null && theWage <= theDearestWandererByTheLadder(theAlignment);
}
// HEROES FOR THE COMPANIES THERE ARE TO LEAD (a maintainer's answer of 16 December 2026). The first heroes are
// hired freely, then one more for every few companies its heroes lead (its king's among them, its garrisons not): an
// idle hero's wage is better spent on a company.
export function botHeroCap(input: TheInputAComputerRealmPlansFrom) {
  const companies = input
    .view()
    .ownHeroes.filter((c) => c.alive)
    .reduce((n, c) => n + (asItsGuardReadsIt(c.armies) ?? []).filter((a) => !a._phantom).length, 0);
  // a realm whose wanderers ask the narrowest wages wants the widest court (the bots' weight)
  return (
    theRecruiting.theHeroesACourtWantsBeforeItsCompaniesAddToThem +
    Math.floor(companies / theRecruiting.theCompaniesForEachHeroMoreACourtWants) +
    theHeroesMoreTheWidestCourtWants(input)
  );
}
// 2026-09-28 (a maintainer, option 1): a SLAYER must be a fighter — Melee or Archery at a set level. While the realm
// has no fighting slayer, a wandering fighter is worth more hops than any other wanderer (seek / broker choices).
export function botIsFighter(h: Character | null | undefined) {
  return theSkillsAreAFightersSkills(h?.skills);
}
/** Whether a sheet of skills is a fighter's: Melee or Archery at the level from which a hero counts as one. */
function theSkillsAreAFightersSkills(skills: Readonly<Partial<Record<string, number>>> | null | undefined) {
  const s = skills ?? {};
  return (
    (Number(s['melee']) || 0) >= theRecruiting.theMeleeOrArcheryLevelFromWhichAHeroCountsAsAFighter ||
    (Number(s['archery']) || 0) >= theRecruiting.theMeleeOrArcheryLevelFromWhichAHeroCountsAsAFighter
  );
}
export function botNeedsSlayer(input: TheInputAComputerRealmPlansFrom) {
  const pi = input.seat;
  return !input
    .heroes()
    .some((c) => asItsGuardReadsIt(c) && c.alive && c.player === pi && c._botRole === 'slayer' && botIsFighter(c));
}
// R-043: a wanderer counts as a fighter by the skills the realm's view shows of him (his best skill, unless he
// stands beside a hero of its own or its spies told it more); one it knows nothing of, not.
/** A wanderer the realm may hire, as the hire bias reads him: his id, whose he is (none) and where he stands (botKnownSkills
 *  reads his skills as the realm knows them from these). */
interface AWandererAsTheHireBiasReadsHim {
  readonly id: number;
  readonly player: number | null | undefined;
  readonly location: number;
}
export function botHireBias(input: TheInputAComputerRealmPlansFrom, h: AWandererAsTheHireBiasReadsHim) {
  const pi = input.seat;
  return theSkillsAreAFightersSkills(botKnownSkills(input, pi, h)) && botNeedsSlayer(input)
    ? theRecruiting.theWorthOfAFightingWandererToARealmWithNoFightingSlayer
    : 0;
}
export function botHireOrder(input: TheInputAComputerRealmPlansFrom, c: Character, L: ABotRealmsLedger) {
  const pi = input.seat;
  const hired = L.hired ?? new Set<number>();
  L.hired = hired; // one claimant per wanderer per turn
  // botSeesChar — a hero standing beside our own character is normally plainly visible, but one who
  // moved in unspotted, is Invisible or wears a Cloak of Many Faces is not, and the human's Hire
  // list would not offer them either.
  // the wanderers its Hire list offers where the hero stands, as the report lists them with their wage (R-043): the
  // hiring list's sight, no guard and none just defeated
  const view = input.view();
  const listed = (view.provinces[c.location]?.wanderersItCouldHire ?? []).flatMap((w) =>
    w.id == null ? [] : [{ id: w.id, name: w.name ?? '', wage: w.hireWage ?? null }],
  );
  // Self-play finding: an uncapped court (15 heroes, no army) ate the whole wage budget. Cap heroes
  // to the realm's size so wages stay with the field army.
  const heroes = input
    .heroes()
    .filter((x) => asItsGuardReadsIt(x) && x.alive && x.player === pi && !x.isKing && !x._isHeir).length;
  const theCourt = botHeroCap(input);
  if (heroes >= theCourt) return null;
  // the widest court's places go only to a wanderer who asks no more than the ladder's dearest, his skills counted
  const aPlaceOfTheWidestCourt = heroes >= theCourt - theHeroesMoreTheWidestCourtWants(input);
  const hh = listed.find(
    (h) =>
      !hired.has(h.id) &&
      h.wage != null &&
      (!aPlaceOfTheWidestCourt || mayAWandererAskingThisFillTheWidestCourtsPlaces(input, h.wage)),
  );
  if (!hh) return null;
  const wage = hh.wage;
  // a hero's wage (1–3g) is paid from the chest and doesn't compete with troops for the upkeep
  // cap — bots try to hire at least one wanderer every turn they can reach one.
  // (and his first winter's wage with it)
  if (wage == null || L.budget < wage || !whetherAPurchaseLeavesTheWagesPaid(L, wage, wage)) return null;
  botSpend(L, wage);
  hired.add(hh.id);
  return { action: 'hire', target: String(hh.id), extra: '', desc: 'Hire ' + hh.name };
}
// ══ SHARED BY THE BOTS' PASSES ════
// Helpers that several of the bots' passes read, kept in this file, which the passes' files import.
// ── The war pass's judgments (bots/war.ts): a province's defence, what is worth holding, the enemies in sight ──
// Defending strength of an ENEMY PLAYER's province (Phase 4): the owner's characters standing there
// (their armies) plus any standing garrison. An undefended enemy province reads 0 → walked in freely.
// `viewerPi` is the realm doing the looking. Without sight of the province it gets botGuessDefence: the garrison its
// order forms list where it has visited the province, else the wealth-band guess.
export function botEnemyDefence(
  input: TheInputAComputerRealmPlansFrom,
  prov: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
  ownerPi: number | null,
  viewerPi: number | null | undefined,
) {
  if (!prov) return 0;
  // the realm looking: the one named, else the realm planning (no bots' caller names none)
  const theViewer = viewerPi ?? input.seat;
  if (!botSees(input, theViewer, prov.id)) return botGuessDefence(input, theViewer, prov) / BOT_DEF_BONUS;
  let s = 0;
  // a seen host as the viewer's report shows it, on the province's ground as the viewer sees it (R-463: Home
  // of the Wild)
  const theGround = theProvinceAsTheRealmSeesItNow(input, theViewer, prov).terrain;
  botVisibleCharsIn(input, theViewer, prov).forEach((c) => {
    if (c.alive && c.player === ownerPi)
      s += botEffForce(input, c, theCompaniesOfAHostAsTheRealmSeesThem(input, theViewer, c), theViewer, theGround);
  });
  // its garrison as the viewer's view lists it
  botTheGarrisonAsItsViewListsIt(input, prov).forEach((a) => {
    s += unitBaseStrength(a);
  });
  return s;
}
// A province worth defending: the bot's home capital, or Rich land (tax ≥ 7). Marginal frontier
// provinces are not worth freezing a field army over — they can be lost and retaken.
export function botIsValuable(
  input: TheInputAComputerRealmPlansFrom,
  prov: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
) {
  if (!prov) return false;
  const home = input.realm()?.homeProvinceId;
  // its wealth as the realm knows it
  return prov.id === home || botTheWealthItKnowsOf(input, prov) >= BOT_TUNING.valuableTax;
}
// How under-defended an owned province is RIGHT NOW: (strongest at-war enemy force adjacent to it)
// minus (its own defenders + garrison). >0 means an enemy on its border could take it as it stands
// — a candidate to reinforce. 0 means adequately held (or unthreatened).
export function botDefenceNeed(
  input: TheInputAComputerRealmPlansFrom,
  prov: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
) {
  const pi = input.seat;
  // its own land from its view where the turn kept the world
  if (!whetherTheProvinceIsItsOwnAsItsViewShows(input, prov)) return 0;
  let threat = 0;
  for (let i = 0; i < 6; i++) {
    const N = botTheNeighbourOnTheMap(input, prov, i);
    if (!N) continue;
    // a massing enemy is only a known threat if the realm can SEE it. A hex merely bordering our
    // land shows terrain and ownership, never the host standing on it — so an army gathering in
    // unseen country now falls on the bot unannounced, as it would on a player.
    let s = 0;
    botVisibleCharsIn(input, pi, N).forEach((e) => {
      if (
        e.player != null &&
        e.player !== pi &&
        botRelationRaw(input, pi, e.player) === THE_STATES_TWO_REALMS_STAND_IN.atWar
      )
        s += botForceStrength(theCompaniesOfAHostAsTheRealmSeesThem(input, pi, e)); // as its report shows it
    });
    if (s > threat) threat = s;
  }
  if (threat <= 0) return 0;
  // its own heroes there and its garrison as its view lists it
  let def = 0;
  input.heroes().forEach((f) => {
    if (asItsGuardReadsIt(f) && f.alive && f.player === pi && f.location === prov.id) def += botForceStrength(f.armies);
  });
  botTheGarrisonAsItsViewListsIt(input, prov).forEach((a) => {
    def += unitBaseStrength(a);
  });
  return Math.max(0, threat - def);
}
// The flying, creature and cavalry unit-type sets (bots/intel.ts has the rest).
export const BOT_FLYING_TYPES = new Set(KC_UNIT_CLASS.flying);
export const BOT_CREATURE_ARMIES = new Set(KC_UNIT_CLASS.creature);
export const BOT_CAVALRY_TYPES = new Set(KC_UNIT_CLASS.cavalry);
// only the enemy characters this realm can actually see. On ground it cannot see into, the answer
// is honestly empty — the bot then judges the province on its wealth-band guess alone.
export function botEnemyChars(
  input: TheInputAComputerRealmPlansFrom,
  prov: AProvinceTheBotsNameByItsId | null | undefined,
) {
  const pi = input.seat;
  let force = 0,
    value = 0,
    hasKing = false,
    units = 0;
  botVisibleCharsIn(input, pi, prov).forEach((e) => {
    if (
      e.player != null &&
      e.player !== pi &&
      botRelationRaw(input, pi, e.player) === THE_STATES_TWO_REALMS_STAND_IN.atWar
    ) {
      // his host as the realm's report shows it
      const itsCompanies = theCompaniesOfAHostAsTheRealmSeesThem(input, pi, e);
      force += botEffForce(input, e, itsCompanies, pi);
      value += e.isKing
        ? theMusters.theWorthOfAnEnemyKingInAProvince
        : theMusters.theWorthOfAnEnemyHeroWhoIsNotAKingInAProvince;
      if (e.isKing) hasKing = true;
      units += itsCompanies.length;
    }
  });
  return { force, value, hasKing, units };
}
// ── Raise the fallen: the bodies this realm may raise (bots/movement.ts says the rule) ──
export function botRaiseTargets(input: TheInputAComputerRealmPlansFrom) {
  const pi = input.seat;
  const p = input.realm();
  const known = new Set<number>(p?.knownDeadHeroIds ?? []);
  const itsHeroesAlive = new Set<number>(input.heroes().map((c) => c.id));
  // the ledger, asked only for a body of another realm or of none, whose wage the realm must find (R-488)
  let theLedger: ABotRealmsLedger | undefined;
  const theRealmsAlignment = theAlignmentARealmReadsAs(p?.alignment);
  // the fallen it knows of as its report's dead list them (R-043): its own, and any other realm's or none's
  // (R-485, R-488)
  const theBodies = input
    .view()
    .theDeadItKnowsOf.flatMap((g) => {
      const id = g.id,
        loc = g.location;
      if (id == null || loc == null || g.soulBound) return []; // a bound soul is beyond Resurrect (R-345)
      // the creed he would rise in, raised by this realm, and whether its creed bars the raising (R-489, R-490)
      const theCreedHeRisesIn = theCreedAFallenHeroRisesIn(theRealmsAlignment, g.alignment ?? theRealmsAlignment);
      if (!mayARealmRaiseAFallenHeroOfThisCreed(theRealmsAlignment, theCreedHeRisesIn)) return [];
      if (g._monarch) {
        // only its own most recently fallen monarch (R-076)
        if (g.player !== pi || p?._resurrectableMonarchId !== id) return [];
      } else if (g.player === pi) {
        if (g.isKing || !known.has(id) || itsHeroesAlive.has(id)) return [];
      } else {
        if (g.isKing || itsHeroesAlive.has(id)) return [];
      }
      // a body of another realm or of none: raised only if the realm can afford his wage, his creed part worked out
      // afresh and doubled if the realm once slew him (R-486, R-488)
      const theWageHeWouldDraw =
        g._monarch || g.player === pi
          ? 0
          : theWageOfAHeroToTheRealmHeServes(
              theWageOfAHeroInService(theAlignmentPartOfARaisedHerosWage(theRealmsAlignment, theCreedHeRisesIn), {
                skills: g.skills,
              }),
              g.slainByItsRealm,
            );
      return [
        {
          g: {
            id,
            name: g.name ?? undefined,
            player: g.player,
            location: loc,
            _monarch: g._monarch ?? undefined,
            skills: g.skills ?? undefined,
          },
          loc,
          // the wage of a body of another realm or of none, which the errand pass counts once (none for its own)
          ...(theWageHeWouldDraw > 0 ? { theWageHeWouldDraw } : {}),
          val:
            (g._monarch ? theMusters.theWorthOfAMonarchsBodyAmongTheFallenToRaise : 0) +
            Object.values(g.skills ?? {}).reduce((a: number, b) => a + (Number(b) || 0), 0),
        },
      ];
    })
    .sort((a, b) => b.val - a.val);
  // the wages add up (R-488): the strongest first, each body whose wage the realm must find raised only if the chest can
  // bear it on top of the wages of the bodies before him
  let theWagesSoFar = 0;
  return theBodies.filter(({ theWageHeWouldDraw = 0 }) => {
    if (theWageHeWouldDraw <= 0) return true;
    theLedger ??= botLedger(input);
    if (!botCanAfford(theLedger, 0, theWagesSoFar + theWageHeWouldDraw)) return false;
    theWagesSoFar += theWageHeWouldDraw;
    return true;
  });
}
// ── Spellcraft: the casts a bot hero may make in a school this turn, the Cast Spell order's rule (R-123) ──
// `practised`: Practice orders on this school earlier in the turn. Like the player's order form
// (item 16, 2026-10-13), the limit assumes each one succeeds (+1 a time, training stops at 5).
/** The level hero `c`'s school counts at in the Cast Spell order, as the turn counts it (effStat): his trained level
 *  (with `practised` levels the practice orders before add), his items, the aura of a hero of his own realm beside him,
 *  his realm's alignment's rules and its barrows (`theHeroesHeStandsAmong`: himself alone, for one who will walk away
 *  from the hero whose aura lifts him). The order checks the trained level only for a mastery spell, which no
 *  plan of the bots casts; so a school known only through an item counts. */
export function botSchoolLevelTheOrderCounts(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  school: string,
  practised?: number,
  theHeroesHeStandsAmong: readonly Character[] = input.heroes(),
): number {
  const raw = skillLevel(c, school),
    pr = Number(practised) || 0;
  return Number(
    effSkillOf(
      pr && raw < THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN
        ? {
            ...c,
            skills: { ...c.skills, [school]: Math.min(THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN, raw + pr) },
          }
        : c,
      school,
      [...theHeroesHeStandsAmong], // the aura of a hero of his own realm beside him
      c.player === input.seat ? input.realm()?.alignment : undefined, // his realm's alignment's rules (R-260)
      'any',
      null,
      c.player === input.seat ? theBarrowsARealmHolds(input.view().provinces, c.player) : 0, // its barrows (R-335)
    ),
  ); // a hero's figure, a number (effSkillOf gives none only for no hero)
}
/** The orders a hero's plan holds before a cast, as the cast's level reads them. */
export type TheOrdersBeforeACast = readonly ({ readonly action?: unknown } | null | undefined)[];
/** The level hero `c` casts the school at once his orders before the cast are done, as his plan counts it: the level the
 *  order counts (botSchoolLevelTheOrderCounts); but his trained level alone where one of those orders sends his items
 *  to a comrade or changes what he wears, since the item that lifts the school may be gone by then. */
export function theSchoolLevelAHeroCastsAtAfterTheseOrders(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  school: string,
  theOrdersBefore: TheOrdersBeforeACast,
  theHeroesHeStandsAmong: readonly Character[] = input.heroes(),
): number {
  const hisKitChanges = theOrdersBefore.some(
    (o) => o?.action === THE_HERO_ORDERS.give_item.key || o?.action === THE_HERO_ORDERS.equip_items.key,
  );
  return hisKitChanges
    ? skillLevel(c, school)
    : botSchoolLevelTheOrderCounts(input, c, school, undefined, theHeroesHeStandsAmong);
}
/** The heroes whose auras hero `c` counts when he casts in a province: his comrades where he stands now; himself alone
 *  where he walks to first, since a comrade's aura stays behind with him. */
export function theHeroesHeCastsAmongIn(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  theProvinceHeCastsIn: number,
): readonly Character[] {
  return theProvinceHeCastsIn === c.location ? input.heroes() : [c];
}
export function botCastLimit(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  school: string,
  practised?: number,
  theHeroesHeStandsAmong: readonly Character[] = input.heroes(),
) {
  const l = botSchoolLevelTheOrderCounts(input, c, school, practised, theHeroesHeStandsAmong);
  return theCastsAHeroMayMakeAtALevel(input, c, school, l);
}
/** The casts hero `c` may make in the school this turn once his orders before them are done, at the level he casts at
 *  then (theSchoolLevelAHeroCastsAtAfterTheseOrders). */
export function theCastsAHeroMayMakeAfterTheseOrders(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  school: string,
  theOrdersBefore: TheOrdersBeforeACast,
  theHeroesHeStandsAmong: readonly Character[] = input.heroes(),
): number {
  const l = theSchoolLevelAHeroCastsAtAfterTheseOrders(input, c, school, theOrdersBefore, theHeroesHeStandsAmong);
  return theCastsAHeroMayMakeAtALevel(input, c, school, l);
}
function theCastsAHeroMayMakeAtALevel(input: TheInputAComputerRealmPlansFrom, c: Character, school: string, l: number) {
  // the casts his minor titles add in his best school as he stands before the practice (the Warlock's): the Cast Spell
  // order's rule (R-123), its casts the minor titles' registry's, by the holders worked out at the turn's start
  return actionSpellsAHeroMayCastInASchoolEachTurnWithTheCastsHisTitlesAdd(
    c,
    school,
    l,
    theCastsAHerosTitlesAddInHisBestSchool((theTitle) => input.view().titles.minor?.[theTitle]?.charId === c.id),
  );
}
// ── The phase-one pass's tuning, and whether a host is in contact (bots/phase-one.ts says the pass) ──
/** What the bots count as a march, where the Spring pass's block of orders before a march ends (the orders'
 *  rows' keys, the bots' own set): a Move, an Encounter and a Forced March. Never a Lightning Advance: the
 *  rule has it stay put (a flag on the hero's attacks this turn). */
const whatTheBotsCountAsAMarch: ReadonlySet<string> = new Set([
  THE_HERO_ORDERS.move.key,
  THE_HERO_ORDERS.encounter.key,
  THE_HERO_ORDERS.forced_march.key,
]);
// Each number is the weights of the seat in play, `springPass`, by name.
export const BOT_P1 = {
  get retreatRatio() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.springPass.theStrengthAgainstTheFoeBelowWhichAHostInContactFallsBack;
  },
  get fleeRatio() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.springPass.theStrengthAgainstTheFoeBelowWhichAHostWhoseFoeNoFloodPinsFlees;
  },
  get levyCap() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.springPass.theFactorTheEmergencyLevyRaisesTheWageCeilingBy;
  },
  get levyWages() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.springPass
      .theLeastWagesTheEmergencyLevyRaisesTheCeilingAboveWhatTheRealmPays;
  },
  get chestPerHost() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.springPass.theGoldTheWarChestHoldsForEachHostInContact;
  },
  get chestShare() {
    return THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.springPass.theMostShareOfTheFreeTreasuryTheWarChestHolds;
  },
  strike: new Set([
    theNameOfTheSpell('flood'),
    theNameOfTheSpell('plague'),
    theNameOfTheSpell('curse'),
    theNameOfTheSpell('psychic-blast'),
    theNameOfTheSpell('telekinetic-storm'),
    theNameOfTheSpell('charm'),
  ]),
  guard: new Set([
    theNameOfTheSpell('illusory-terrain'),
    theNameOfTheSpell('oratory'),
    theNameOfTheSpell('phantasmal-armies'),
  ]),
  gainSpell: new Set([theNameOfTheSpell('elemental-summon'), theNameOfTheSpell('skeletal-armies')]),
  reloc: whatTheBotsCountAsAMarch,
};
export function botEnemyHostsIn(
  input: TheInputAComputerRealmPlansFrom,
  X: AProvinceTheBotsNameByItsId | null | undefined,
) {
  const pi = input.seat;
  return X
    ? botVisibleCharsIn(input, pi, X).filter(
        (e) =>
          e.player != null &&
          e.player !== pi &&
          (asItsGuardReadsIt(e.armies) ?? []).length &&
          botRelationRaw(input, pi, e.player) === THE_STATES_TWO_REALMS_STAND_IN.atWar,
      )
    : [];
}
/** R-043: whether a battle stands unresolved in province `provId` and who holds it, as the realm's view shows
 *  them (a province where a hero of its own stands). */
function botTheProvinceAsTheRealmSeesItHere(input: TheInputAComputerRealmPlansFrom, provId: number) {
  const seen = botTheProvinceAsItsViewListsIt(input, provId);
  return { battleUnresolved: !!seen?.battleUnresolved, owner: seen?.owner };
}
// A host in CONTACT: battle running here, a visible at-war host here or next door, or standing on enemy ground.
export function botInContact(input: TheInputAComputerRealmPlansFrom, c: Character | null | undefined) {
  const pi = input.seat;
  if (!c || !(asItsGuardReadsIt(c.armies) ?? []).length) return false;
  const P = botTheProvinceOnTheMap(input, c.location);
  if (!P) return false;
  // the battle and the holder where its own host stands, as its view shows them
  const here = botTheProvinceAsTheRealmSeesItHere(input, P.id);
  if (here.battleUnresolved || botEnemyHostsIn(input, P).length) return true;
  if (
    here.owner != null &&
    here.owner !== pi &&
    botRelationRaw(input, pi, here.owner) === THE_STATES_TWO_REALMS_STAND_IN.atWar
  )
    return true;
  for (let i = 0; i < 6; i++) {
    const N = botTheNeighbourOnTheMap(input, P, i);
    if (N && botEnemyHostsIn(input, N).length) return true;
  }
  return false;
}
// ── The economy pass's helpers: what a province can raise, wages and taxes (bots/economy.ts says the pass) ──
export const BOT_NAVAL_TYPES = new Set(KC_UNIT_CLASS.sea);
export function botRecruitableTypes(
  prov: AProvinceAsTheMusterReadsIt | Province,
  input: TheInputAComputerRealmPlansFrom | null | undefined,
  cmdr: Character | null | undefined,
) {
  // rank by the strength the intended COMMANDER gets out of the unit (Druid shortfall applied, race
  // = the province's race as the engine assigns it), not the raw table value — a Druid-0 king
  // buying Cave Trolls at −60% was throwing gold away.
  const effOf = (t: string) => {
    const base = (UNIT_BASE_STR[t] ?? 0) || theMusters.theStrengthAUnitOfNoWrittenStrengthIsRankedBy;
    if (!input || !cmdr) return base;
    // R-043: his realm and the heroes beside him as the computer realm knows them
    const align = theCreedACommanderLeadsWithAsTheComputerRealmKnowsIt(input, cmdr.player);
    const theRealm = theCommandersRealmAsTheComputerRealmKnowsItsDiscoveries(input, cmdr.player);
    const m = druIdPenaltyMult(
      cmdr,
      { type: t, race: (prov.race ?? '') || THE_RACE_A_COMPANY_OR_PROVINCE_OF_NO_RACE_READS_AS },
      align,
      aRealmsDiscoveriesLetABeastFollowWithoutItsDruid(theRealm, { theUnitsType: t }),
      theHeroesTheDruidCheckReadsForTheComputerRealm(input, cmdr.player),
    );
    // Sept 2026: kinship / grudge for THIS commander (the fury the unit adds to his host: below) — an Orc lord
    // buying human levies at −20% was paying full price.
    const theCompanysStrength = theStrengthOfACompanyAfterItsKinTheGroundAndItsRaceGiftsAsTheBotsWeighIt(
      input,
      cmdr,
      { type: t, race: (prov.race ?? '') || THE_RACE_A_COMPANY_OR_PROVINCE_OF_NO_RACE_READS_AS },
      base,
      m,
      null,
      false,
      cmdr.player,
    );
    // the fury the unit adds to its commander's host, as the battles weigh it once a host (savage fury's row: an
    // Evil host with any Monster in it, at its factor attacking): the host's with the unit over its without.
    // The bots' default: the host is the companies he leads as he musters, and the factor lifts the unit's own
    // strength, not the whole host's. A host already in fury gains none from another Monster.
    const theHostHeLeads = (asItsGuardReadsIt(cmdr.armies) ?? []).flatMap((a) => (asItsGuardReadsIt(a) ? [a] : []));
    const theFervourOf = (theForce: readonly { readonly type: string }[]) =>
      THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY['savage-fury']
        .theRunner(align, {
          isItAttacking: true,
          theForce,
          theProvince: { isItHeldByNoRealm: false, isItHeldByTheSidesRealm: false },
          // the host's with the unit over its without: Favour lifts both alike, so it is left out
          theFavourOfTheSidesRealm: 0,
        })
        .reduce((m, s) => m * s.theFactor, 1);
    return (theCompanysStrength * theFervourOf([...theHostHeLeads, { type: t }])) / theFervourOf(theHostHeLeads);
  };
  // Sept 2026 (a maintainer): a general raises troops of his own blood and the king's (+20% kinship each) and never
  // troops of the grudge race (Elf↔Dwarf, Human↔Orc: −20% under him) while any other muster is possible — a
  // grudge-race province yields nothing to that commander; the feeder pipeline brings him kin instead.
  // A realm whose creed holds Open ranks (R-387) knows no grudge race: its companies fight alike under anyone
  if (
    input &&
    cmdr &&
    theFactorOpenRanksGiveAHumanoidCompany({
      alignment: theCreedACommanderLeadsWithAsTheComputerRealmKnowsIt(input, cmdr.player),
    }) === null
  ) {
    const RIV: Partial<Record<string, string>> = { ...KC_RIVAL_RACE };
    const pr = (prov.race ?? '') || THE_RACE_A_COMPANY_OR_PROVINCE_OF_NO_RACE_READS_AS;
    if (cmdr.race && RIV[pr] === cmdr.race && !isTheRaceTheWildsOrOneOfItsSubRaces(pr)) {
      const pi2 = cmdr.player;
      // its own land, each province's race and levies as its view gives them
      const theInput = input;
      const near = (pi2 === theInput.seat ? botItsOwnLandAsItsViewListsIt(theInput) : []).some(
        (x) =>
          x.id !== prov.id &&
          (botTheLeviesOfAProvinceAsItsViewGivesThem(theInput, x) ?? []).some(
            (t) => asItsGuardReadsIt(t) && !/garrison/i.test(t) && !BOT_NAVAL_TYPES.has(t),
          ) &&
          RIV[
            (botTheRaceOfAProvinceAsItsMapShows(theInput, x) ?? '') ||
              THE_RACE_A_COMPANY_OR_PROVINCE_OF_NO_RACE_READS_AS
          ] !== cmdr.race &&
          ((botPathLen(input, pi2, prov, x.id, false) ?? 0) || 99) <=
            theMusters.theHopsWithinWhichAProvinceOfKinLetsAGeneralPassOverAGrudgeRaceMuster,
      );
      if (near) return [];
    }
  } // "when possible": only while kin can be raised within reach
  const all = (asItsGuardReadsIt(prov.armyTypes) ?? [])
    .filter((t) => asItsGuardReadsIt(t) && !/garrison/i.test(t) && !BOT_NAVAL_TYPES.has(t)) // land field units only (v1)
    .sort((a, b) => effOf(b) - effOf(a)); // strongest FOR THIS COMMANDER first (kinship already in effOf)
  // Sept 2026 (bot strategy): a slow unit (Mountain Guns, Stone Giants…) pins the whole host to
  // one hop a turn, which costs far more conquest than its strength buys. Skip them when anything
  // else exists.
  if (cmdr?._botRole === 'defender') return all; // a posted defender never marches: Mountain Guns are welcome
  const mobile = all.filter(
    // (the table's type gives every humanoid unit a speed, and the wild's units take their rows')
    (t) => (ARMY_SPEED_MASTER[t] ?? 0) >= theMusters.theLeastSpeedFromWhichAUnitCountsAsMobile,
  );
  return mobile.length ? mobile : all;
}
// The bots' upkeep: the wages its next Early Winter charges for its companies and heroes as they stand, as its report
// forecasts them from its view: each company's wage after its leader's Druid half or The Wood Provides, Shield
// of the Realm on its own ground and the upkeep discoveries, less the Host-Leader's cut; each hero's pay after the
// hero-wage discoveries, its king and a captive (R-406) drawing none. The war spoils of a battle not yet fought are
// left out, as the report leaves them out.
export function botUpkeep(input: TheInputAComputerRealmPlansFrom) {
  const { armyWages, heroWages } = theWagesOfARealmsNextEarlyWinterEachPart(input.view());
  return armyWages + heroWages;
}
/** The wages the realm expects to owe this year: its own sum (botUpkeep), or the bill its last Early Winter
 *  charged it where that is less, for the bill has the war spoils its sum leaves out. */
export function theWagesARealmOwesThisYear(input: TheInputAComputerRealmPlansFrom) {
  const theLastBill = input.view().me._lastWages;
  const itsSum = botUpkeep(input);
  return theLastBill ? Math.min(itsSum, theLastBill.armyWages + theLastBill.heroWages) : itsSum;
}
// ── ECONOMY helpers for the 2026-08 batch ────
// is this bot AT WAR (any at-war relation with a realm not yet beaten)? At-war bots spend their treasury
// down and raise their sustainable army ceiling to build for the fight.
export function botAtWar(input: TheInputAComputerRealmPlansFrom) {
  const pi = input.seat;
  // a realm's fall as its Diplomacy card shows it; one it never met has no card, so no fall it knows of,
  // and its pair reads neutral there unless its own war of the turn on it is in force
  const view = input.view();
  return view.realms.some(
    (card, j) =>
      j !== pi &&
      !(view.me._encountered.includes(j) && card.eliminated) && // a beaten realm, as its Diplomacy card says (R-043); not its king's life, unseen
      botRelationRaw(input, pi, j) === THE_STATES_TWO_REALMS_STAND_IN.atWar,
  );
}
// the biggest army stack (unit count) any at-war enemy is currently leading. Used to decide when to
// go to a war footing and roughly how big an army to build toward.
export function botMaxEnemyStack(input: TheInputAComputerRealmPlansFrom) {
  const pi = input.seat;
  // the biggest host this realm has EYES ON, not the biggest in the world, as its report shows it: where the report
  // names only a band, the band's reckoning, so the weight is met by band (R-043)
  let mx = 0;
  botTheHeroesItSeesAsItsViewShowsThem(input, pi).forEach((c) => {
    if (
      c.player != null &&
      c.player !== pi &&
      botRelationRaw(input, pi, c.player) === THE_STATES_TWO_REALMS_STAND_IN.atWar
    ) {
      const n = theCompaniesOfAHostAsTheRealmSeesThem(input, pi, c).length;
      if (n > mx) mx = n;
    }
  });
  return mx;
}
// a CARRIER fleet type this province can raise (for sea conquest / troop transport), else null.
export function botCoastalFleetType(prov: { readonly armyTypes?: readonly string[] | null | undefined }) {
  return ((asItsGuardReadsIt(prov.armyTypes) ?? []).find((t) => BOT_CARRIER_TYPES.has(t)) ?? '') || null;
}
/** R-043: the fleet province `prov` raises, among its levies as the computer realm's view gives them, or
 *  null. */
export function botTheFleetAProvinceRaisesAsItsViewShows(
  input: TheInputAComputerRealmPlansFrom,
  prov: AProvinceTheBotsNameByItsId,
) {
  return botCoastalFleetType(theProvinceAsTheRealmSeesItNow(input, input.seat, prov));
}
// Sept 2026: an at-war ENEMY coast one sea-hop from this province (the only naval reason worth a
// fleet while land remains to conquer).
export function botNavalEnemyCoast(input: TheInputAComputerRealmPlansFrom, prov: AProvinceTheBotsNameByItsIdAndPlace) {
  const pi = input.seat;
  // the land and sea as the realm's map shows them
  const theMap = botMapAsKnown(input, pi);
  for (let i = 0; i < 6; i++) {
    const N = botTheNeighbourOnTheMap(input, prov, i);
    if (!N || theMap[N.id]?.terrain !== 'sea') continue;
    for (let j = 0; j < 6; j++) {
      const K = botTheNeighbourOnTheMap(input, N, j);
      const ko = botBelievedOwner(input, K);
      if (
        K &&
        theMap[K.id]?.terrain !== 'sea' &&
        ko != null &&
        ko !== pi &&
        botRelationRaw(input, pi, ko) === THE_STATES_TWO_REALMS_STAND_IN.atWar
      )
        return true;
    }
  } // believed owner, not the true one
  return false;
}
/** The hulls of `fleetType` admiral `cmdr` raises so that his column puts to sea with `spare` hulls' room left over,
 *  the room counted as the turn counts it under him (seaLiftOfAColumn: a Naval 8 leader's hulls carry double, a
 *  turtle offers two berths, light foot take half a berth, horses a whole one, an illusion none); `theMost` at most. */
export function theHullsAnAdmiralsColumnStillNeeds(
  cmdr: Character,
  fleetType: string,
  spare: number,
  theMost: number,
): number {
  const hisColumn: readonly (Army | null | undefined)[] = asItsGuardReadsIt(cmdr.armies) ?? [];
  const double = hisHullsCarryDoubleByHisNavalMastery(cmdr);
  const aHull = { type: fleetType };
  const theRoomAHullAdds = seaLiftOfAColumn([aHull], double).berthsUnderItsLeader;
  for (let k = 0; k < theMost; k++) {
    const theLift = seaLiftOfAColumn([...hisColumn, ...Array.from({ length: k }, () => aHull)], double);
    if (theLift.answer !== 'land' && theLift.roomLeft >= spare * theRoomAHullAdds) return k;
  }
  return Math.max(0, theMost);
}
// how many fleet hulls the bot already leads across its whole roster (so it stops over-building
// ships).
export function botFleetHullCount(input: TheInputAComputerRealmPlansFrom) {
  let h = 0;
  input.heroes().forEach((c) => {
    (asItsGuardReadsIt(c.armies) ?? []).forEach((a) => {
      if (asItsGuardReadsIt(a) && BOT_CARRIER_TYPES.has(a.type)) h++;
    });
  });
  return h;
}
// ── The specialists' pass's helpers (bots/specialists.ts says the pass): the specialist roles, a character's magic, the
// realm's land, the drill and the role skill, contact, a march's orders, the pathing and the frontier ──
export const BOT_SPECIALIST_ROLES = new Set(Object.keys(BOT_SPECIALIST_SKILLS));
export function botMagicScore(c: Character) {
  const s = asItsGuardReadsIt(c.skills) ?? {};
  return (
    (Number(s.elemental) || 0) +
    (Number(s.necromancy) || 0) +
    (Number(s.psychic) || 0) +
    (Number(s.illusory) || 0) +
    (Number(s.white) || 0)
  );
}
export function botLandCount(input: TheInputAComputerRealmPlansFrom) {
  // its own land provinces from its view
  return input.view().provinces.filter((p) => p.seen.owned && p.terrain !== 'sea').length;
}
// DRILL: a commander leading enough land/air units practises Tactical in every spare phase (levels the
// skill AND promotes unit quality); a fleet commander drills Naval. Else the phase is a Hold.
export function botDrillOrder(input: TheInputAComputerRealmPlansFrom, c: Character) {
  const land = (asItsGuardReadsIt(c.armies) ?? []).filter(
    (a) => asItsGuardReadsIt(a) && !BOT_SEA_ALL.has(a.type) && !a._isSkeletal,
  ).length;
  const sea = (asItsGuardReadsIt(c.armies) ?? []).filter((a) => asItsGuardReadsIt(a) && BOT_SEA_ALL.has(a.type)).length;
  // a commander whose host carries units he cannot lead cleanly trains DRUID before anything else —
  // every missing level is −20% on those units, which no amount of Tactical drill recovers.
  if (
    (asItsGuardReadsIt(c.armies) ?? []).length &&
    (Number(asItsGuardReadsIt(c.skills)?.druid) || 0) < THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN &&
    botDruidShortfall(input, c, undefined) > 0
  )
    return { action: 'practice', target: 'druid', extra: '', desc: 'Practice Druid (lead the host cleanly)' };
  // Sept 2026 (a maintainer): a general who cannot win a duel trains for one — his best of Melee / Archery / a battle
  // school — until it stands high enough; Tactical drill then resumes. He must be able to fight the duel his host invites.
  if (
    (asItsGuardReadsIt(c.armies) ?? []).length &&
    botDuelSkill(c) < thePractice.theBestDuelSkillLevelBelowWhichAGeneralPractisesForADuel &&
    (Number(asItsGuardReadsIt(c.skills)?.tactical) || 0) >=
      thePractice.theLevelOfTacticalFromWhichAGeneralWhoCannotWinADuelPractisesForOne
  ) {
    const s = asItsGuardReadsIt(c.skills) ?? {};
    const duelSkills: TheDuelSkillsAndTheirLevels = [
      ['melee', Number(s.melee) || 0],
      ['archery', Number(s.archery) || 0],
      ['elemental', Number(s.elemental) || 0],
      ['necromancy', Number(s.necromancy) || 0],
      ['psychic', Number(s.psychic) || 0],
    ];
    const pick = duelSkills.sort((a, b) => b[1] - a[1])[0][0];
    return {
      action: 'practice',
      target: pick,
      extra: '',
      desc: 'Practice ' + SKILL_LABELS[pick] + ' (fit for a duel)',
    };
  }
  if (land >= thePractice.theLandUnitsFromWhichACommanderDrillsTactical)
    return { action: 'practice', target: 'tactical', extra: '', desc: 'Practice Tactical (drill the host)' };
  if (sea >= thePractice.theSeaUnitsFromWhichACommanderDrillsNaval)
    return { action: 'practice', target: 'naval', extra: '', desc: 'Practice Naval (drill the fleet)' };
  return null;
}
// 2026-09-26 (study): an officer below his role's working level trains THAT skill in every filler phase — an
// admiral to his working Naval level. (The flying general trained Druid 3 while the winged riders were beasts; since 2026-10-11
// they are soldiers of their race and need none.) Without this the explore-first filler left admirals at Naval 1.
export function botRoleTrainSkill(c: Character) {
  const s: Readonly<Partial<Record<string, number>>> = asItsGuardReadsIt(c.skills) ?? {};
  if (
    c._botRole === 'admiral' &&
    (Number(s['naval']) || 0) < thePractice.theLevelOfNavalBelowWhichAnAdmiralPractisesNaval
  )
    return 'naval';
  // 2026-09-26 (idea 8): the holder of a craft keeps at it in his filler phases up to the level its first mastery order
  // asks: Research Breakthrough, Chart the Unknown, Sabotage and Grand Heist were orders nobody reached.
  const theFirstMasteryOrderOfEachCraft: Readonly<
    Partial<Record<string, { readonly skill: string; readonly level: number }>>
  > = {
    scholar: THE_MASTERY_ORDERS.research_breakthrough,
    scout: THE_MASTERY_ORDERS.chart_unknown,
    spy: THE_MASTERY_ORDERS.sabotage,
    thief: THE_MASTERY_ORDERS.grand_heist,
  };
  const theOrder = theFirstMasteryOrderOfEachCraft[String(c._botRole)];
  if (
    theOrder &&
    (Number(s[theOrder.skill]) || 0) >= thePractice.theLevelOfACraftFromWhichItsHolderPractisesItOnTowardsMastery &&
    (Number(s[theOrder.skill]) || 0) < theOrder.level
  )
    return theOrder.skill;
  return null;
}
// CONTACT: until another crown has been met, Defend watches are pointless. The realm has met one when a relation, as
// it knows it, is not neutral, or else when its own record of the realms it has met (_encountered) names any. No
// distance is measured. Once a turn: the answer is kept in the turn's cache.
export function botHasMetPlayers(input: TheInputAComputerRealmPlansFrom) {
  const pi = input.seat;
  const cache = botTurnCache(input);
  const metBefore = cache.met ?? {};
  cache.met = metBefore;
  const known = metBefore[pi];
  if (known != null) return known;
  // how it stands with each realm, as it knows it (a war declared on it without warning this turn: not yet)
  let met = input
    .view()
    .realms.some((_, j) => j !== pi && botRelationRaw(input, pi, j) !== THE_STATES_TWO_REALMS_STAND_IN.neutral);
  // else the engine's own encounter record (player._encountered), which updateProvinceMemory fills from the provinces
  // and characters this realm observed: the same list that opens a player's Treat and Declare War controls
  if (!met) {
    met = (input.realm()?._encountered ?? []).length > 0;
  }
  metBefore[pi] = met;
  return met;
}
// A non-allied player's armed host near this character — reason for an early watch.
export function botNearbyThreat(input: TheInputAComputerRealmPlansFrom, c: Character) {
  const pi = input.seat;
  const P = botTheProvinceOnTheMap(input, c.location);
  if (!P) return false;
  // a host nearby sets a watch only if the realm can see it standing there.
  return botTheHeroesItSeesAsItsViewShowsThem(input, pi).some(
    (e) =>
      e.player != null &&
      e.player !== pi &&
      whetherAHeroItSeesLeadsCompanies(input, e) && // his host as its report's band shows it (R-043)
      botRelationRaw(input, pi, e.player) !== THE_STATES_TWO_REALMS_STAND_IN.allied &&
      (() => {
        const X = botTheProvinceOnTheMap(input, e.location);
        return (
          X && hexDistP(P, X, theMapsColumnsAndRows(input).cols) <= theReach.theHexesWithinWhichAnArmedHostSetsAWatch
        );
      })(),
  );
}
export const botMoveOrder = (dirIdx: number, desc?: string) => ({
  action: 'move',
  target: 'dir:' + String(BOT_HEX_DIRS[dirIdx]),
  extra: '',
  desc: (desc ?? '') || 'Advance',
});
// PATHING — shortest march from `from` to province `toId` through passable land (own/allied); the
// destination itself may be anything. Returns up to maxHops direction indices, or null if
// unreachable.
export function botPathDirs(
  input: TheInputAComputerRealmPlansFrom,
  pi: number | null,
  from: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
  toId: number | null | undefined,
  maxHops: number,
  unarmed?: boolean,
) {
  if (!from || toId == null || from.id === toId) return [];
  const prev: Partial<Record<number, number | null>> = {};
  prev[from.id] = null;
  const dirOf: Partial<Record<number, number>> = {};
  const q: AProvinceTheBotsNameByItsIdAndPlace[] = [from];
  // an unarmed hero also crosses land no one holds, as the realm's map shows it (R-043); no realm: its own map
  const theMap = botMapAsKnown(input, pi ?? input.seat);
  const passable = (N: AProvinceTheBotsNameByItsId) => {
    if (botPassable(input, pi, N)) return true;
    if (!unarmed) return false;
    const k = theMap[N.id];
    return k?.terrain != null && k.terrain !== 'sea' && k.owner == null;
  };
  while (q.length) {
    const cur = q.shift();
    if (cur === undefined) break; // the loop's test has made sure of one
    let found = false;
    for (let i = 0; i < 6; i++) {
      const N = botTheNeighbourOnTheMap(input, cur, i);
      if (!N || prev[N.id] !== undefined) continue;
      if (N.id !== toId && !passable(N)) continue;
      prev[N.id] = cur.id;
      dirOf[N.id] = i;
      if (N.id === toId) {
        found = true;
        break;
      }
      q.push(N);
    }
    if (found) break;
  }
  if (prev[toId] === undefined) return null;
  const dirs: (number | undefined)[] = [];
  let id: number | undefined = toId;
  let back = prev[id];
  while (back !== null) {
    dirs.unshift(id === undefined ? undefined : dirOf[id]);
    id = back;
    back = id === undefined ? undefined : prev[id];
  }
  return dirs.slice(0, Math.max(0, maxHops));
}
// BFS distance through passable land (null = unreachable).
export function botPathLen(
  input: TheInputAComputerRealmPlansFrom,
  pi: number | null,
  from: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
  toId: number | null | undefined,
  unarmed?: boolean,
) {
  const d = botPathDirs(input, pi, from, toId, theReach.theMostHopsAPathIsSearchedAcross, unarmed);
  return d ? d.length : null;
}
// THE EDGE — whether a province borders open country, read off the realm's map (R-043): unowned land, an at-war
// enemy's land, or a blank (a province the realm has never mapped: country still to explore, whoever holds it). Sea is
// no edge.
export function botIsEdge(input: TheInputAComputerRealmPlansFrom, prov: AProvinceTheBotsNameByItsIdAndPlace) {
  const pi = input.seat;
  const theMap = botMapAsKnown(input, pi);
  for (let i = 0; i < 6; i++) {
    const N = botTheNeighbourOnTheMap(input, prov, i);
    if (!N) continue;
    const onTheMap = theMap[N.id];
    if (onTheMap?.terrain == null) return true;
    if (onTheMap.terrain === 'sea') continue;
    // its own land as its view lists it, any other holder as its map shows it, as botPassable reads it
    const holder = botTheHolderWithItsOwnLandAsItsViewListsIt(input, pi, N.id, onTheMap.owner);
    if (holder == null || (holder !== pi && botRelationRaw(input, pi, holder) === THE_STATES_TWO_REALMS_STAND_IN.atWar))
      return true;
  }
  return false;
}
// FRONTIER — the nearest own or allied land province (through ground botPassable allows) with open neighbours
// (unowned or at-war enemy land; ties → the one whose open neighbours are worth most). null if `P` is itself on the edge
// (botIsEdge) or nothing is reachable.
export function botFrontierTarget(input: TheInputAComputerRealmPlansFrom, P: AProvinceTheBotsNameByItsIdAndPlace) {
  const pi = input.seat;
  if (botIsEdge(input, P)) return null;
  // counted on BELIEVED ownership — staging through an ally's land can look two hops past our own
  // border. A neighbour the realm has never mapped (a blank) is open, as the edge test (botIsEdge, above) counts it:
  // worth an open neighbour's base, no tax known.
  const openCount = (prov: AProvinceTheBotsNameByItsIdAndPlace) => {
    let n = 0;
    for (let j = 0; j < 6; j++) {
      const K = botTheNeighbourOnTheMap(input, prov, j);
      if (!K) continue;
      const onTheMap = botMapAsKnown(input, pi)[K.id];
      if (onTheMap?.terrain === 'sea') continue;
      if (onTheMap?.terrain == null) {
        n += theReach.theWorthOfAnOpenNeighbourOfAFrontierSearchBeforeItsTaxAdds;
        continue;
      }
      const ko = botBelievedOwner(input, K);
      if (ko === undefined) continue;
      if (ko == null || (ko !== pi && botRelationRaw(input, pi, ko) === THE_STATES_TWO_REALMS_STAND_IN.atWar)) {
        const b = botBelief(input, pi, K);
        n +=
          theReach.theWorthOfAnOpenNeighbourOfAFrontierSearchBeforeItsTaxAdds +
          Math.min(
            theReach.theMostThatAnOpenNeighboursTaxAddsToItsWorthInAFrontierSearch,
            (Number(b?.tax) || 0) / theReach.theTaxThatAddsOnePointToAnOpenNeighboursWorthInAFrontierSearch,
          );
      }
    }
    return n;
  }; // Sept 2026 (R8): weighted by the wealth band the border shows
  const seen = new Set<number>([P.id]);
  let q: AProvinceTheBotsNameByItsIdAndPlace[] = [P],
    depth = 0;
  const best: { id: number | null; oc: number } = { id: null, oc: 0 };
  while (q.length && depth < theReach.theMostHopsTheSearchForAFrontierProvinceGoes) {
    const next: AProvinceTheBotsNameByItsIdAndPlace[] = [];
    depth++;
    for (const cur of q) {
      for (let i = 0; i < 6; i++) {
        const N = botTheNeighbourOnTheMap(input, cur, i);
        if (!N || seen.has(N.id) || !botPassable(input, pi, N)) continue;
        seen.add(N.id);
        const oc = openCount(N);
        if (oc > 0 && (best.id === null || oc > best.oc)) {
          best.id = N.id;
          best.oc = oc;
        }
        next.push(N);
      }
    }
    if (best.id !== null) return best.id;
    q = next;
  }
  return null;
}
// ── The missions pass's helpers (bots/missions.ts says the rules): enemy intel, lair rumours, admirals and flyers, a
// rival's known skills, duels and lessons ──
// Enemy intel: what the realm saw of rival characters (bots/missions.ts's ENEMY INTEL says what is kept).
export function botUpdateIntel(input: TheInputAComputerRealmPlansFrom) {
  const pi = input.seat;
  const p = input.realm();
  if (!p) return null;
  const I = p._botIntel ?? { generals: {}, heroes: {} };
  p._botIntel = I;
  const turn = input.turn || 0;
  // R-043: a note stands until the realm has word of his death (else it lapses with its age)
  [I.generals, I.heroes].forEach((M) => {
    Object.keys(M).forEach((k) => {
      if (theRealmHasWordThatTheHeroFell(input, Number(k))) Reflect.deleteProperty(M, k);
    });
  });
  // each rival hero it sees, as its view shows him
  botTheHeroesItSeesAsItsViewShowsThem(input, pi).forEach((e) => {
    if (e.player == null || e.player === pi) return;
    // R-043: the note keeps his host as the report showed it, the band's reckoning where it named only a band
    const itsCompanies = theCompaniesOfAHostAsTheRealmSeesThem(input, pi, e);
    const rec = {
      turn,
      provId: e.location,
      units: itsCompanies.length,
      name: e.name,
      player: e.player,
      isKing: Boolean(asItsGuardReadsIt(e.isKing)),
      strength: botBattleForce(input, e, itsCompanies, 'plain', { viewerPi: pi }),
      skillsKnown: !botSkillsUnknown(input, e),
    };
    if (rec.units) {
      I.generals[e.id] = rec;
      Reflect.deleteProperty(I.heroes, e.id);
    } else {
      I.heroes[e.id] = rec;
      Reflect.deleteProperty(I.generals, e.id);
    }
  });
  [I.generals, I.heroes].forEach((M) => {
    Object.entries(M).forEach(([k, rec]) => {
      if (turn - rec.turn > theReach.theTurnsANoteOnAnEnemyCharacterIsKept) Reflect.deleteProperty(M, k);
    });
  });
  // R-043: the notes are the realm's own; an ally's notes on a realm it is at war with are not copied in
  return I;
}
export function botEnemyIntel(input: TheInputAComputerRealmPlansFrom) {
  const p = input.realm();
  return p?._botIntel ?? { generals: {}, heroes: {} };
}
export function botRumourFor(
  input: TheInputAComputerRealmPlansFrom,
  pi: number | null | undefined,
  c: Character,
  f: AFeatureAsTheBotsKnowIt | null | undefined,
) {
  // the odds Hunting Rumours told realm `pi` (R-043: its own record, as its view carries it); `f` is a feature as
  // botKnownFeaturesAndTheirPlaces gave it for that realm
  const r = f?.rumourOdds;
  if (r?.charId !== c.id) return null;
  if ((input.turn || 0) - r.turn > theReach.theTurnsALairsRumourOddsHoldForTheHeroWhoAskedIt) return null;
  if (asItsGuardReadsIt(r.rating) != null && aHerosRatingAgainstALairAsTheHuntingRumoursSaveIt(c) < r.rating)
    return null;
  if (
    BOT_LAIR_REASK_GAIN() > 0 &&
    asItsGuardReadsIt(r.rating) != null &&
    aHerosRatingAgainstALairAsTheHuntingRumoursSaveIt(c) >= r.rating + BOT_LAIR_REASK_GAIN()
  )
    return null;
  return r;
} // 2026-09-28: stale only if he has WEAKENED since (a level gained doesn't void it)
// (Its return type is written for a freed caller, Hunting Rumours' note of the odds told.)
// The weights of the seat in play, `lair`.
export const BOT_RUMOUR_FUND_PER_SLAYER = (): number =>
  THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.lair.theGoldSetAsideForEachSlayersRumours;
// 2026-09-29 tuning knobs: BOT_LAIR_GO_BAND_HI is the rumour band that sends a hero
// into a Moderate-or-higher lair (BOT_LAIR_GO_BAND stays the Weak one); BOT_LAIR_REASK_GAIN > 0 lets a hero re-ask a
// lair once his rating against a lair (the hunting rumours') has risen that much since he was told (0 = off: he waits
// out the rumour's turns). Both are the weights of the seat in play, `lair`.
export const BOT_LAIR_GO_BAND_HI = (): number =>
    THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.lair.theRumourBandThatSendsAHeroIntoAStrongerLair,
  BOT_LAIR_REASK_GAIN = (): ATuningKnob =>
    THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.lair.theRiseInHisRatingAfterWhichAHeroAsksALairsRumourAgain; // 2026-09-29 (a maintainer, study C4): re-ask once his rating has risen enough
// Admirals and flying generals (bots/missions.ts's NAVAL DOCTRINE and FLYING GENERAL).
export function botCoastalPorts(input: TheInputAComputerRealmPlansFrom) {
  // its own land, from its view, and the fleet each raises as its view gives it
  return theNamedPorts(
    input,
    botItsOwnLandAsItsViewListsIt(input).filter((p) => botTheFleetAProvinceRaisesAsItsViewShows(input, p)),
  );
}
// 2026-09-26 (a maintainer's item 1/6): ONE port is enough to want an admiral (was two — most realms never got there).
export function botSeaWorthTaking(input: TheInputAComputerRealmPlansFrom) {
  const ports = botCoastalPorts(input);
  if (ports.length < 1) return false;
  const theMap = botMapAsKnown(input, input.seat);
  return ports.some((p) => {
    for (let i = 0; i < 6; i++) {
      const N = botTheNeighbourOnTheMap(input, p, i);
      if (!N || theMap[N.id]?.terrain !== 'sea') continue; // the sea as its map shows it
      if (!whetherTheProvinceIsItsOwnAsItsViewShows(input, N)) return true; // its own water, from its view
    }
    return botNavalEnemyCoast(input, p);
  });
}
export function botFlyerType(prov: { readonly armyTypes?: readonly string[] | null | undefined } | null | undefined) {
  return ((prov?.armyTypes ?? []).find((t) => BOT_FLYING_TYPES.has(t)) ?? '') || null;
}
export function botFlyerPorts(input: TheInputAComputerRealmPlansFrom) {
  // its own land, from its view, and the flyers each raises as its view gives them
  return theNamedPorts(
    input,
    botItsOwnLandAsItsViewListsIt(input).filter((p) =>
      botFlyerType({ armyTypes: botTheLeviesOfAProvinceAsItsViewGivesThem(input, p) }),
    ),
  );
}
/** Each port by its id, place and name as the realm's view gives it, for the orders that name it. */
function theNamedPorts(input: TheInputAComputerRealmPlansFrom, ports: readonly AProvinceTheBotsNameByItsIdAndPlace[]) {
  return ports.map((p) => ({
    id: p.id,
    row: p.row,
    col: p.col,
    name: botTheNameOfAProvinceAsItsViewGivesIt(input, p.id) ?? '',
  }));
}
export function botLiftable(t: string) {
  return !(
    BOT_SEA_ALL.has(t) ||
    BOT_AERIAL_TYPES.has(t) ||
    BOT_CREATURE_ARMIES.has(t) ||
    BOT_MONSTER_ARMIES.has(t) ||
    BOT_CAVALRY_TYPES.has(t)
  );
}
// A copy of a rival with only what we know of him (for the duel forecast), made from the realm's view and notes, never
// from his record (R-043): in sight, as its view shows him (botTheHeroAsItsViewShowsHim: his skills as spied,
// else the assumed profile; the things the spies' record of him names; his host as its report shows it); out of
// sight, as the realm's note last placed him (alive to the realm, his death unseen, leading no companies in the
// copy, as the note gives only their count and strength, which no duel reads).
// R-043: no report shows a rival hero's hit points, his temper or his fight plan, so the copy is at full health
// (the bots' assumed figure), of no temper, and fights the automatic plan; nor a curse or a battle mark.
// R-243: the report shows neither race nor creed for another realm's hero, so the copy carries those of the realm he
// serves, as far as the computer realm has learned them.
/** A hero the bots copy: his id, name, crown, realm and place, as a record or the realm's note of him gives them. */
export type AHeroTheBotsCopy = Pick<Character, 'id' | 'name' | 'isKing' | 'player' | 'location'>;
export function botAssumedChar(input: TheInputAComputerRealmPlansFrom, e: AHeroTheBotsCopy): Character {
  const pi = input.seat;
  if (e.player === pi) {
    const own = input.heroes().find((h) => h.id === e.id);
    if (own) return own; // our own, whole
  }
  const c = aCopyMadeThroughJson(botTheHeroAsItsViewShowsHim(input, e.id) ?? aRivalAsTheRealmsNoteGivesHim(input, e));
  if (c.player != null) {
    c.race = theRaceOfARealmAsTheViewerKnowsIt(input, c.player, pi) ?? '';
    c.alignment = theCreedOfARealmAsTheComputerRealmKnowsIt(input, c.player) ?? '';
  }
  const theAssumed = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.rivalsSkills;
  // a wild province's chieftain is judged as a fresh one (R-584); any other hero as a rival's
  c.hp = c.maxHp =
    c.player == null && c._isNeutralGuard === true
      ? theAssumed.theHitPointsTheBotsAssumeOfAFreshChieftain
      : theAssumed.theHitPointsTheBotsAssumeOfARivalsHero;
  c.temper = '';
  return c;
}
/** R-043: a hero the computer realm doesn't see now, as a hero's record made from its note of him (a general's,
 *  else a hero's): his name, realm and crown as it gives them and the place it last saw him; with no note, those the
 *  caller names. Alive, leading no companies, of no race, creed or temper, with his skills as its spies told them (else
 *  the assumed profile), the things its spies' record names, and the assumed hit points. */
function aRivalAsTheRealmsNoteGivesHim(
  input: TheInputAComputerRealmPlansFrom,
  e: Pick<Character, 'id' | 'name' | 'isKing' | 'player' | 'location'>,
): Character {
  const pi = input.seat;
  const I = botEnemyIntel(input);
  const theNote = I.generals[e.id] ?? I.heroes[e.id];
  const theProvinceNoted = theNote ? botTheProvinceOnTheMap(input, theNote.provId) : undefined;
  const location =
    theProvinceNoted && isAProvincesIdAsTheSaveChecksIt(theProvinceNoted.id) ? theProvinceNoted.id : e.location;
  const player = theNote && isARealmsIndexAsTheSaveChecksIt(theNote.player) ? theNote.player : e.player;
  const theHero = { id: e.id, player, location };
  const theHitPoints = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.rivalsSkills.theHitPointsTheBotsAssumeOfARivalsHero;
  return {
    id: e.id,
    name: theNameOfAHeroAsTheRealmKnowsIt(input, e.id, theNote?.name) ?? '',
    isKing: theNote ? theNote.isKing : e.isKing,
    player,
    race: '',
    alignment: '',
    temper: '',
    hp: theHitPoints,
    maxHp: theHitPoints,
    skills: { ...(botKnownSkills(input, pi, theHero) ?? BOT_ASSUMED_SKILLS) },
    aptitude: {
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
    },
    armies: [],
    items: theItemsTheBotsKnowARivalsHeroCarries(input, pi, theHero),
    location,
    alive: true,
    merits: 0,
    taxBonus: 0,
    pay: 0,
    spellsUsedThisTurn: [],
    locationName: botTheNameOfAProvinceAsItsViewGivesIt(input, location) ?? '',
  };
}
/** R-043: hero `heroId`, whom the computer realm has a note of but doesn't see now, as its note gives him
 *  (aRivalAsTheRealmsNoteGivesHim); undefined without a note that places him on its map. */
export function botTheRivalAsItsNoteGivesHim(
  input: TheInputAComputerRealmPlansFrom,
  heroId: number,
): Character | undefined {
  const I = botEnemyIntel(input);
  const theNote = I.generals[heroId] ?? I.heroes[heroId];
  const theProvinceNoted = theNote ? botTheProvinceOnTheMap(input, theNote.provId) : undefined;
  if (
    !theNote ||
    !theProvinceNoted ||
    !isAProvincesIdAsTheSaveChecksIt(theProvinceNoted.id) ||
    !isARealmsIndexAsTheSaveChecksIt(theNote.player) ||
    !isAHerosIdAsTheSaveChecksIt(heroId)
  )
    return undefined;
  return aRivalAsTheRealmsNoteGivesHim(input, {
    id: heroId,
    name: '',
    isKing: theNote.isKing,
    player: theNote.player,
    location: theProvinceNoted.id,
  });
}
/** Whether a number is a hero's id as the saved state's schema checks one (`CharacterIdSchema`: a finite number; the
 *  brand is a type only). */
function isAHerosIdAsTheSaveChecksIt(n: number): n is CharacterId {
  return Number.isFinite(n);
}
/** Whether a number is a realm's index as the saved state's schema checks one (`RealmIndexSchema`: a finite number;
 *  the brand is a type only). */
function isARealmsIndexAsTheSaveChecksIt(n: number): n is RealmIndex {
  return Number.isFinite(n);
}
export function botSkillsUnknown(input: TheInputAComputerRealmPlansFrom, e: Parameters<typeof botKnownSkills>[2]) {
  const pi = input.seat;
  return botKnownSkills(input, pi, e) === null;
}
export function botDuelSkill(c: Character) {
  const s = asItsGuardReadsIt(c.skills) ?? {};
  return Math.max(
    Number(s.melee) || 0,
    Number(s.archery) || 0,
    Number(s.elemental) || 0,
    Number(s.necromancy) || 0,
    Number(s.psychic) || 0,
  );
}
export function botIsTeach(o: { readonly action?: string; readonly desc?: string } | null | undefined) {
  return o?.action === THE_HERO_ORDERS.practice.key && (o.desc ?? '').includes('(teach ');
}

// ══ BOT PLAYERS — Phase 3c: character actions (Practice / Rest / Explore) ═════ Runs AFTER
// movement (3a) and economy (3b): any bot character STILL idle — no move, no recruit — is given
// something useful instead of a bare Defend. All three actions are self-contained and zero-risk
// (a character that is attacked still fights, whatever its order), so this is purely additive.
// • wounded (hp < 60% max) → Rest (heal)
// • otherwise, a skill to raise → Practice it (permanent growth toward the drill cap of 5)
// • otherwise, province unmapped → Explore (reveal fog / find feature sites)
// • otherwise → leave to the default-to-Defend pass
// STAGED (not wired here): Search (fights a feature's guardian monster — a hero can DIE; needs a
// monster-strength gate like the guard gate, so it belongs with Phase 4 combat assessment) and
// action-phase spells / battle magic (school knowledge, per-turn limits, fizzle, and summon-before-
// battle timing that ties into Phase 4 — deferred to a dedicated spell pass).
// ══ BOT HERO ROLES (Sept 2026, a maintainer: "put heroes to use") ════
// Before this every unarmed bot hero fell through seek-wanderer → companion → (at war) hunter/raider →
// march-to-muster → idle practice, and the idle practice converged on the strongest skill in the room
// (melee/tactical). A twelve-hero court sat at the capital drilling Melee while nobody explored, spied,
// stole or researched. Two new kinds of role fix that:
//   DEFENDERS — armed non-leaders posted where a Defend watch (the province + its six neighbours) covers
//     the most owned tax nobody else guards. Chosen in botRoles, sticky via c._botRole, never fed to a
//     leader. One Defend in the first (or second) phase, then Bless/Oratory/Illusory Terrain, cross-training
//     with anyone standing there, or Tactical drill.
//   SPECIALISTS — scholar (Sage → Research), scout (Explorer → Explore unmapped land to find lairs),
//     spy (Spy → spy on rival provinces), thief (Thief → rob rival heroes and paymasters). Assigned each turn
//     by aptitude toward whichever role the realm lacks, sticky via c._botRole. A specialist below the
//     working level trains its skill at the capital (so the mentor rule fires); at the working level it goes
//     to work. Fighters (Melee/Archery 3+) additionally travel to any beatable discovered lair in reach.
// Everything a role reads is gated on what the realm can see (botKnows / botSees / botSeesChar).
