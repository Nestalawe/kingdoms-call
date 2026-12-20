import { theLevelAHerosSkillCountsAt } from '../rules-on-plain-values/the-level-a-heros-skill-counts-at-and-his-items-each-name-once.ts';
import {
  theCastOfInvisibilityAComputerMageGives,
  theKingAComputerMageHidesWithInvisibility,
} from './the-king-a-computer-mage-hides-with-invisibility.ts';
import type { ProvinceAsSeen } from '../sight/what-each-realm-may-see-of-the-world.ts';
import { hexDistP } from '../world/map-helpers.ts';
import {
  inDefendZone,
  theProvincesAHostOnDefendRidesOutAcross,
} from '../units/defend-ride-outs-ambushes-and-reinforcements.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { theWayOfAMageToTheDead } from './the-dead-the-necromancers-of-an-undead-realm-raise-in-their-spare-phases.ts';
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { GUARDIAN_POWER_RANK, SKILL_LABELS, STEAL_TIER_PEN } from '../army-tables.ts';
import { GRAND_HEIST_RICH_TAX } from '../items/tiers-and-hoards.ts';
import {
  BOT_DEF_BONUS,
  BOT_SEA_ALL,
  botAlignFriendlyAsItsCardShows,
  botBattleForce,
  botTheMapShowsTheCapitalOf,
  botTheHolderAsItsMapShows,
  botTheCompaniesGarrisonedAsItsViewListsThem,
  botTheWealthItKnowsOf,
  botBelief,
  botBelievedOwner,
  botEffForce,
  botForceStrength,
  botKnows,
  botKnownFeatures,
  botKnownFeaturesAndTheirPlaces,
  botKnowsGraves,
  botMapAsKnown,
  botMarginFor,
  botSees,
  botTheHeroAsItsViewShowsHim,
  botTheHeroesItSeesAsItsViewShowsThem,
  theRealmHasWordThatTheHeroFell,
  botTargetDefence,
  botVisibleCharsIn,
  theCompaniesOfAHostAsTheRealmSeesThem,
  theNameOfAHeroAsTheRealmKnowsIt,
  theItemsTheBotsKnowARivalsHeroCarries,
  whetherAHeroItSeesLeadsCompanies,
  botTheRaceOfAProvinceAsItsMapShows,
  botTheNeighbourOnTheMap,
  theForceThatWasBeatenThereLastTurn,
  theProvinceAsTheRealmSeesItNow,
  doesItWaitForWordOfTheKingIn,
} from './intel.ts';
import { botIsLoadedFleet } from './war.ts';
import { BOT_SPECIALIST_SKILLS } from './specialist-skills.ts';
import { THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY } from './the-bots-valuation-of-each-alignment-ability-keyed-by-the-ability.ts';
import {
  THE_WEIGHTS_OF_THE_SEAT_IN_PLAY,
  theWeightsOfThisKindARealmOfThisAlignmentReadsInTheSeatInPlay,
} from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import {
  BOT_NAVAL_TYPES,
  BOT_SLAYER_FIGHTERS_ONLY,
  BOT_SPECIALIST_ROLES,
  botDefenceNeed,
  botEnemyChars,
  botEnemyIntel,
  botFieldRecruitTokens,
  botFleetOnly,
  botFrontierTarget,
  botHeroCap,
  botHomeId,
  botIsEdge,
  botIsFighter,
  botIsValuable,
  botLandCount,
  botLandReach,
  botMagicScore,
  botMoveOrder,
  botNearbyThreat,
  botPassable,
  botPathDirs,
  botPathLen,
  botRecruitOrder,
  botRoles,
  botCastLimit,
  botSkillsUnknown,
} from './strategy.ts';
import { botPracticeSkill } from '../orders/the-skill-a-computer-realms-hero-practises-next-and-whether-drilling-his-troops-helps.ts';
import { BOT_SCHOOLS } from './schools.ts';
import {
  botAllyNear,
  botHostMargin,
  botLairCandidates,
  botLairPlan,
  botMasteryPre,
  botPickupOrder,
  botRememberedHostAt,
  botSeaCap,
  botSlayerHasLairsToGrowInto,
  botSlayerTrainSkill,
} from './missions.ts';
import {
  botBeatableLairIn,
  botCastPlan,
  botCrossTrainSkill,
  botPathAny,
  botPathLenAny,
  botPlannedAttackTarget,
  botSpyTarget,
  aTitleTheRealmChasesCountsTheDeedsOfTheRole,
  botTargetTitles,
} from './spellcraft.ts';
import { botPins } from './phase-one.ts';
import { hasItWordOfAKingIn } from './a-realm-with-brokers-has-word-of-a-rival-king-before-its-hosts-attack-him.ts';
import { THE_TITLE_WHOSE_BOARD_TELLS_ITS_HOLDER_EACH_RIVALS_TREASURY } from '../rules/the-imperial-titles/the-boards-of-the-titles-that-read-each-rival-realm-and-the-facts-their-lines-record.ts';
import { theNameOfTheSpell } from './the-name-of-a-spell-by-its-slug.ts';
import { isTheRaceOneOfTheWildsSubRaces } from '../rules-on-plain-values/whether-a-race-is-the-wilds-or-one-of-its-sub-races.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import type { PhaseOrder } from '../../schemas/orders-a-realm-submits.ts';
import type { Army, Character, Province } from '../../schemas/saved-game-state.ts';
import type {
  ABotRealmsLedger,
  AProvinceTheBotsNameByItsId,
  AProvinceTheBotsNameByItsIdAndPlace,
  TheBotsSpecialistRoles,
} from './intel.ts';
import { THE_ORDERS_A_HERO_GIVES_IN_A_SEASON } from '../rules-on-plain-values/the-orders-a-hero-gives-in-a-season-and-the-hit-points-he-has-when-his-maximum-is-not-written.ts';
import type { TheInputAComputerRealmPlansFrom } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { botRelationRaw, botTurnCache, whetherTheProvinceIsItsOwnAsItsViewShows } from './intel.ts';
import { doesAHostOnDefendOfThisAlignmentRideOutToItsAllysLand } from '../rules-on-plain-values/a-good-realm-and-its-ally-defend-each-others-land.ts';
import { botAtWar, botHasMetPlayers, botLedger } from './strategy.ts';
import { aPaddingOrder } from './the-bots-record-of-their-choices-per-realm-per-turn-kept-outside-the-save.ts';
import {
  theBeastsAreYoursAsTheComputerRealmKnowsIt,
  theMapsColumnsAndRows,
  theSmitingAsTheComputerRealmKnowsIt,
} from './intel.ts';
/** R-043: the provinces as the realm's view lists them, each with what its report shows of it. */
function theProvincesItsViewLists(input: TheInputAComputerRealmPlansFrom): readonly (ProvinceAsSeen | Province)[] {
  return input.view().provinces;
}
/** The provinces as the realm's view lists them (theProvincesItsViewLists), for the code that tests the list for a
 *  gap. */
function theProvincesItsViewListsWithGaps(
  input: TheInputAComputerRealmPlansFrom,
): readonly (ProvinceAsSeen | Province | null | undefined)[] {
  return input.view().provinces;
}
/** R-043: province `provId`'s name as the realm's view gives it, else as its memory last saw it (none where neither
 *  gives one). */
function theNameItsViewOrMemoryGives(input: TheInputAComputerRealmPlansFrom, provId: number): string {
  const seen = input.view().provinces[provId];
  return seen?.name ?? seen?.remembered?.name ?? '';
}
/** R-043: how far its own realm has explored province `provId` (0 to 100), as its view shows its own record; where no
 *  turn kept the world, as the province's record stands. */
function howFarItsRealmHasExplored(input: TheInputAComputerRealmPlansFrom, provId: number): number {
  return Number(input.view().provinces[provId]?.explored) || 0;
}
/** R-043: whether a hero of its own realm has ever set foot in province `provId`, as its view shows it; where no turn
 *  kept the world, as the province's record stands. */
function whetherItsRealmHasVisited(input: TheInputAComputerRealmPlansFrom, provId: number): boolean {
  return input.view().provinces[provId]?.seen.visited === true;
}

// Its types (plan P1-10b46): each parameter typed as wide as the body's guards, so each guard stays.
/** A phase's order as the passes read a plan: an order, or a gap the plan holds. */
type AnOrderAsThePassesReadIt = PhaseOrder | null | undefined;
/** The weights a march reads (the bot's temper): its margins, and what a province's tax and a rival are worth. */
export type TheWeightsAMarchReads = Parameters<typeof botMarginFor>[2] & {
  readonly taxScoreWeight: number;
  readonly rivalBias: number;
};
/** A hero's skills, read by any skill's name. */
type TheSkillsByName = Character['skills'] & Readonly<Partial<Record<string, number>>>;
/** A hero whose skills the code reads as if they may be missing. */
type AHeroOfSkills = { readonly skills?: Character['skills'] | null | undefined } | null | undefined;
/** A hero's units, where the code tests the list for a gap. */
function theUnitsWithGapsOf(c: Character): readonly (Army | null | undefined)[] {
  return asItsGuardReadsIt(c.armies) ?? [];
}
/** A hero's skills by name, where the code reads them as if they may be missing. */
function theSkillsOf(c: AHeroOfSkills): TheSkillsByName {
  return { ...c?.skills };
}
/** A move along a path botPathDirs found, whose steps may hold a gap: a gap reads no way, as `BOT_HEX_DIRS[undefined]`
 *  did (`-1` names none either). */
function aMoveOrderOnThePath(d: number | undefined, desc: string) {
  return botMoveOrder(d ?? -1, desc);
}
/** A skill's label, else its name. */
function theLabelOf(sk: string): string {
  const labels: Readonly<Partial<Record<string, string>>> = SKILL_LABELS;
  return (labels[sk] ?? '') || sk;
}

// ── MAGE (2026-09-26, Toby): a specialist who focuses on TWO schools of magic — his strongest, and the next
// strongest (a complementary pick when he holds only one: Elemental with White, otherwise White with Elemental).
// He casts wherever a cast is worth making (botCastPlan already ranks every school's spells by the situation),
// stands with the general when nothing is, and trains the weaker of his two schools between times.
export function botMageSchools(c: AHeroOfSkills): [string, string] {
  const s = theSkillsOf(c);
  const ranked: [string, ...string[]] = [...BOT_SCHOOLS];
  ranked.sort((a, b) => (Number(s[b]) || 0) - (Number(s[a]) || 0) || BOT_SCHOOLS.indexOf(a) - BOT_SCHOOLS.indexOf(b));
  const s1 = ranked[0];
  let s2 = (ranked.find((x) => x !== s1 && (Number(s[x]) || 0) > 0) ?? '') || null;
  s2 ??= s1 === 'elemental' ? 'white' : 'elemental';
  return [s1, s2];
}
export function botMageAptitude(c: AHeroOfSkills) {
  const s = theSkillsOf(c);
  const [a, b] = botMageSchools(c);
  const theWeights = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.specialistsAptitude;
  return (
    (Number(s[a]) || 0) * theWeights.theWorthOfEachLevelOfAMagesBestSchool +
    (Number(s[b]) || 0) * theWeights.theWorthOfEachLevelOfAMagesSecondSchool
  );
}
// BOT_SPECIALIST_ROLES, botMagicScore and botLandCount are in bots/strategy.ts.
export const BOT_DEFEND_ORDER = { action: 'defend', target: '', extra: '', desc: 'Hold the post' };
/** The provinces (by id) a watch kept from each province covers, per map: the rule's answer for every province of the
 *  map, worked out once (the map's shape never changes in a game). */
// Keyed by the view's province list (one a turn and realm): the map's shape never changes in a game; owners and land are read fresh by id.
const theZonesOfAMap = new WeakMap<readonly unknown[], Map<string, readonly number[]>>();
// The Defend zone about a province: the provinces the rule (inDefendZone, in
// engine/units/defend-ride-outs-ambushes-and-reinforcements.ts) says a hero of the realm holding the post there watches
// over: the six next door, or as far as the realm's alignment lengthens its ride-out (Shield of the Realm: R-264).
export function botZoneOf(input: TheInputAComputerRealmPlansFrom, X: AProvinceTheBotsNameByItsId) {
  // the map as the realm's view draws it (R-043): its provinces, columns and rows
  const provinces = input.view().provinces;
  const zones = theZonesOfAMap.get(provinces) ?? new Map<string, readonly number[]>();
  theZonesOfAMap.set(provinces, zones);
  const reach = theProvincesAHostOnDefendRidesOutAcross(input.realm());
  const key = `${String(X.id)}:${String(reach)}`;
  let ids = zones.get(key);
  if (!ids) {
    const watch = { centre: X.id, active: true, setPhase: 0, carried: false };
    const watcher = { _defend: watch, location: X.id };
    const theMap = { world: { provinces, ...theMapsColumnsAndRows(input) } };
    ids = provinces.flatMap((q) => (inDefendZone({ G: theMap }, watcher, q, reach) ? [q.id] : []));
    zones.set(key, ids);
  }
  return ids.map((id) => provinces[id]).filter((q): q is ProvinceAsSeen => !!q);
}
/** Whether a host of the computer realm on Defend answers an attack on province `q`, as its view shows it: its own
 *  land, or (R-277) an ally's where its alignment rides out to its ally's land. */
function aProvinceItsWatchAnswers(input: TheInputAComputerRealmPlansFrom, q: ProvinceAsSeen): boolean {
  const theHolder = q.owner;
  if (whetherTheProvinceIsItsOwnAsItsViewShows(input, q)) return true;
  return (
    theHolder != null &&
    botRelationRaw(input, input.seat, theHolder) === THE_STATES_TWO_REALMS_STAND_IN.allied &&
    doesAHostOnDefendOfThisAlignmentRideOutToItsAllysLand(input.realm()?.alignment)
  );
}
/** Whether only a fighter may be a slayer (BOT_SLAYER_FIGHTERS_ONLY, off), read as a flag. */
function theSlayersMustFight(): boolean {
  return BOT_SLAYER_FIGHTERS_ONLY;
}
/** The skill a specialist's role trains (BOT_SPECIALIST_SKILLS), read by any role's name. */
function theSkillOfTheRole(role: string): string | undefined {
  const skills: Readonly<Partial<Record<string, string>>> = BOT_SPECIALIST_SKILLS;
  return skills[role];
}
/** The roles a hero may hold, in the order the court is filled. */
type ASpecialistsRole = 'slayer' | 'scout' | 'scholar' | 'spy' | 'thief' | 'mage';
// SPECIALIST ASSIGNMENT — cached per turn. `excluded` = ids already claimed (companions).
/** B-17cd (R-043): how many guarded lairs, not yet cleared, realm `pi`'s map shows on land it knows: those it
 *  discovered and those its exploring revealed, as its view lists them (botKnownFeatures). The court wants a second
 *  slayer once there are enough of them. */
export function botTheLairsItsMapShows(input: TheInputAComputerRealmPlansFrom): number {
  return theProvincesItsViewListsWithGaps(input).reduce(
    (n, x) =>
      n +
      (x && x.terrain !== 'sea' && botKnows(input, x.id)
        ? botKnownFeatures(input, x).filter((f) => !f.cleared && !f.ritualSite && f.monster).length
        : 0),
    0,
  );
}
export function botSpecialistRoles(
  input: TheInputAComputerRealmPlansFrom,
  excluded?: ReadonlySet<number> | null,
): TheBotsSpecialistRoles {
  const pi = input.seat;
  const cache = botTurnCache(input);
  const spec = cache.spec ?? {};
  cache.spec = spec;
  const held = spec[pi];
  if (held) return held;
  const roles = botRoles(input);
  const p = input.realm();
  // Sept 2026 (Toby): the court's core is a general, a slayer and a scholar — and the KING may be any of the three.
  // He is a leader whenever his generalship ranks him one (botRoles); otherwise he takes slayer or scholar here.
  const heroes = input
    .heroes()
    .filter(
      (c): c is Character =>
        c.alive &&
        c.player === pi &&
        !c._isHeir &&
        !roles.leaders.includes(c.id) &&
        !roles.defenders.includes(c.id) &&
        !theUnitsWithGapsOf(c).length &&
        !excluded?.has(c.id),
    );
  const land = botLandCount(input),
    met = botHasMetPlayers(input),
    war = botAtWar(input),
    turn = input.turn || 0;
  // its own land, its land and how far it has explored each, as its view lists them (B-17bp, R-043)
  const unmapped = theProvincesItsViewListsWithGaps(input).filter(
    (x) =>
      whetherTheProvinceIsItsOwnAsItsViewShows(input, x) &&
      x.terrain !== 'sea' &&
      howFarItsRealmHasExplored(input, x.id) < 100,
  ).length;
  const lairs = botTheLairsItsMapShows(input);
  const titles = botTargetTitles(input); // review II A6: a chased title buys a second specialist
  // of the role whose work earns the title's deeds (its row's), as many more as the bots' weights of a title say
  const theMoreAChasedTitleWants = theWeightsOfThisKindARealmOfThisAlignmentReadsInTheSeatInPlay(
    'title',
    p?.alignment,
  ).theSpecialistsMoreAChasedTitleWants;
  const theCourt = theWeightsOfThisKindARealmOfThisAlignmentReadsInTheSeatInPlay('specialistsWanted', p?.alignment);
  const theAptitudes = theWeightsOfThisKindARealmOfThisAlignmentReadsInTheSeatInPlay(
    'specialistsAptitude',
    p?.alignment,
  );
  const theWork = theWeightsOfThisKindARealmOfThisAlignmentReadsInTheSeatInPlay('specialistsWork', p?.alignment);
  const aChasedTitleWantsMore = (theRole: Parameters<typeof aTitleTheRealmChasesCountsTheDeedsOfTheRole>[1]) =>
    aTitleTheRealmChasesCountsTheDeedsOfTheRole(titles, theRole) ? theMoreAChasedTitleWants : 0;
  const want = {
    slayer:
      1 + (lairs >= theCourt.theLairsFromWhichTheCourtWantsASecondSlayer ? 1 : 0) + aChasedTitleWantsMore('slayer'), // Sept 2026 (Toby): EVERY realm trains a guardian-killer from turn 1; a second once enough lairs are known   // Sept 2026 (Toby): guardian-killers, trained for the lairs on the map
    scout:
      unmapped > 0
        ? Math.min(
            theCourt.theMostScoutsTheCourtWants,
            1 + Math.floor(unmapped / theCourt.theUnmappedProvincesAScoutIsWantedFor),
          )
        : 0,
    scholar:
      (land >= theCourt.theProvincesFromWhichTheCourtWantsASecondScholar ? theCourt.theScholarsALargerCourtWants : 1) +
      aChasedTitleWantsMore('scholar'), // 2026-09-26 (Toby item 4): a second scholar only in a larger realm — gold and armies come first (12 in the first cut cost a third of the discoveries)
    spy:
      (met || turn >= theCourt.theTurnFromWhichTheCourtWantsASpyWithNoRealmMet
        ? war
          ? theCourt.theSpiesTheCourtWantsAtWar
          : 1
        : 0) + aChasedTitleWantsMore('spy'),
    thief: met || turn >= theCourt.theTurnFromWhichTheCourtWantsAThiefWithNoRealmMet ? 1 : 0,
    mage:
      heroes.some((c) => BOT_SCHOOLS.some((k) => (Number(theSkillsOf(c)[k]) || 0) >= 1)) ||
      turn >= theCourt.theTurnFromWhichTheCourtWantsAMageWithNoHeroKnowingASchool
        ? 1 + (land >= theCourt.theProvincesFromWhichTheCourtWantsASecondMage ? 1 : 0)
        : 0, // 2026-09-26 (Toby): a mage from the first hero who knows a school
  };
  if (aTitleTheRealmChasesCountsTheDeedsOfTheRole(titles, 'scout')) want.scout += theMoreAChasedTitleWants;
  // keep one hero free to muster / carry troops once there is a realm to feed
  const slots = Math.max(
    Math.min(theCourt.theHeroesTheFeederReserveNeverSqueezesOut, heroes.length),
    heroes.length - (land >= theCourt.theProvincesFromWhichOneHeroIsKeptToMusterTroops ? 1 : 0),
  ); // the slayer and the scholar are never squeezed out by the feeder reserve
  const order: readonly ASpecialistsRole[] = [
    'slayer',
    'scholar',
    'scout',
    'mage',
    'spy',
    'thief',
    'scholar',
    'mage',
    'spy',
    'slayer',
    'scout',
    'scholar',
    'scout',
  ]; // 2026-09-26: the mage after the scout   // slayer first (Toby), the scholar straight after (discoveries halved when he came third)
  const apt = (c: Character, role: string) => {
    const s = theSkillsOf(c);
    const k = theSkillOfTheRole(role);
    if (c.isKing && role !== 'slayer') return -1e9; // Sept 2026 (Toby): a king is the general or the slayer — never scholar, scout, spy or thief
    if (role === 'mage')
      return (
        botMageAptitude(c) +
        (c._botRole === role ? theAptitudes.theWorthOfHoldingARoleAlready : 0) -
        ((Number(s.melee) || 0) + (Number(s.archery) || 0) + (Number(s.tactical) || 0)) *
          theAptitudes.whatEachLevelOfAFightingSkillTakesOffAThinkingRolesCandidate
      );
    if (theSlayersMustFight() && role === 'slayer' && !botIsFighter(c)) return -1e9; // 2026-09-28 (option 1, strict — off by default)
    if (role === 'slayer')
      return (
        (Number(s.melee) || 0) * theAptitudes.theWorthOfEachLevelOfMeleeForASlayer +
        (Number(s.archery) || 0) * theAptitudes.theWorthOfEachLevelOfArcheryForASlayer +
        c.maxHp * theAptitudes.theWorthOfEachHitPointForASlayer +
        (c._botRole === role ? theAptitudes.theWorthOfHoldingARoleAlready : 0) +
        ((Number(s.elemental) || 0) + (Number(s.necromancy) || 0) + (Number(s.psychic) || 0) + (Number(s.white) || 0)) *
          theAptitudes.theWorthOfEachLevelOfADuellingSchoolForASlayer
      ); // 2026-09-26: a duelling school counts a little FOR a slayer (×1.5 handed the role to mages: Melee 1.9 at game end)
    return (
      (Number(s[String(k)]) || 0) * theAptitudes.theWorthOfEachLevelOfTheRolesOwnSkillForAnyOtherRole +
      (c._botRole === role ? theAptitudes.theWorthOfHoldingARoleAlready : 0) -
      ((Number(s.melee) || 0) + (Number(s.archery) || 0) + (Number(s.tactical) || 0)) *
        theAptitudes.whatEachLevelOfAFightingSkillTakesOffAThinkingRolesCandidate -
      botMagicScore(c) * theAptitudes.whatEachPointOfMagicTakesOffAnyOtherRolesCandidate
    );
  };
  const byId: Partial<Record<number, string>> = {},
    filled: Partial<Record<string, number>> = {};
  const taken = new Set<number>();
  let n = 0;
  for (const role of order) {
    if (n >= slots) break;
    if ((filled[role] ?? 0) >= (want[role] || 0)) continue;
    let best: { readonly c: Character; readonly a: number } | null = null;
    for (const c of heroes) {
      if (taken.has(c.id)) continue;
      const a = apt(c, role);
      if (a <= -1e8) continue;
      if (!best || a > best.a) best = { c, a };
    } // a barred candidate is never picked (the 1231 build could make a lone king a scout)
    if (!best) break;
    taken.add(best.c.id);
    byId[best.c.id] = role;
    filled[role] = (filled[role] ?? 0) + 1;
    n++;
  }
  // 2026-09-26 (Toby item 1/3): nobody sits idle. Every free hero the wanted counts did not claim (the one
  // muster reserve excepted) becomes a further scout while ground is unmapped, else a further slayer —
  // both explore and hunt lairs rather than drilling at the capital.
  for (const c of heroes) {
    if (n >= slots) break;
    if (taken.has(c.id) || c.isKing) continue;
    let role = unmapped > 0 ? 'scout' : 'slayer';
    if (theSlayersMustFight() && role === 'slayer' && !botIsFighter(c)) {
      let b: { readonly r: string; readonly a: number } | null = null;
      for (const r of ['mage', 'scholar', 'scout', 'spy', 'thief']) {
        const a = apt(c, r);
        if (a > -1e8 && (!b || a > b.a)) b = { r, a };
      }
      if (!b) continue;
      role = b.r;
    } // a non-fighter takes his best other craft
    taken.add(c.id);
    byId[c.id] = role;
    filled[role] = (filled[role] ?? 0) + 1;
    n++;
  }
  // 2026-09-26 (Toby): every hero also carries a SECONDARY specialist role (c._botRole2) — his next-best aptitude
  // — used whenever his primary role has no good action this year (botSpecialistOrders / the unarmed leader).
  const allMine = input.heroes().filter((c): c is Character => c.alive && c.player === pi && !c._isHeir && !c.isKing);
  for (const c of allMine) {
    const prim = (byId[c.id] ?? '') || (c._botRole ?? '') || null;
    let best: { readonly role: string; readonly a: number } | null = null;
    for (const role of ['slayer', 'scholar', 'scout', 'mage', 'spy', 'thief']) {
      if (role === prim) continue;
      const a = apt(c, role);
      if (a <= -1e8) continue;
      if (!best || a > best.a) best = { role, a };
    }
    theSecondRoleWritten(c, best ? best.role : null);
  }
  for (const c of heroes) {
    const mine = byId[c.id];
    if (mine) c._botRole = mine;
    else if (c._botRole !== undefined && BOT_SPECIALIST_ROLES.has(c._botRole)) delete c._botRole;
    // review II A11: a working thief fights by stealing and fleeing; anyone else keeps the engine's auto plan
    const ep: NonNullable<Character['encounterPlan']> = c.encounterPlan ?? {};
    if (
      c._botRole === 'thief' &&
      theSkillASpecialistCountsAt(input, c, 'thief') >= theWork.theThiefSkillFromWhichAThiefFightsByStealingAndFleeing
    ) {
      c.encounterPlan = { ...ep, tactics: ['ST', 'FL', 'FL', 'FL', 'FL', 'FL'], _botTactics: true };
    } else if (ep._botTactics) {
      c.encounterPlan = { ...ep, tactics: [], _botTactics: false };
    }
  }
  const r = { byId, want, filled };
  spec[pi] = r;
  return r;
}
/** A hero's secondary role written, or none (`null`, which the saved schema's `_botRole2` doesn't name: written
 *  through a wider view of the hero, the schema untouched). */
function theSecondRoleWritten(c: { _botRole2?: string | null | undefined }, role: string | null): void {
  c._botRole2 = role;
}
// TRAINING RENDEZVOUS — walk to the capital (through any land; unarmed) and practise `skill`.
export function botTrainOrders(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  pre: readonly AnOrderAsThePassesReadIt[],
  skill: string,
  why: string,
) {
  const pi = input.seat;
  const P = theProvincesItsViewLists(input)[c.location];
  const home = botHomeId(input);
  const H = home != null ? theProvincesItsViewLists(input)[home] : null;
  const mv: PhaseOrder[] = [];
  // 2026-09-26 (Toby): train WITH A MENTOR. The best realm character above the trainee's level in this skill who is
  // not marching this year and stands within a few hops (own / allied / unowned land) is the rendezvous; the
  // mentor pass in runBotEconomy then makes his filler phases Practice the same skill, and the engine's mentor
  // rule makes every such phase an automatic level. Else the capital, as before.
  let dest: number | null = null,
    why2 = '';
  if (P) {
    const lvl = Number(theSkillsOf(c)[skill]) || 0;
    let best: { readonly m: Character; readonly d: number; readonly sc: number } | null = null;
    for (const m of input.heroes()) {
      if (!(m.id !== c.id && !m._isHeir)) continue;
      const ml = Number(theSkillsOf(m)[skill]) || 0;
      if (ml <= lvl) continue;
      const mo = input.door.theOrdersOf(m.id);
      if (
        Array.isArray(mo) &&
        mo.some((x) => x && (x.action === THE_HERO_ORDERS.move.key || x.action === THE_HERO_ORDERS.encounter.key))
      )
        continue;
      const d = m.location === c.location ? 0 : botPathLen(input, pi, P, m.location, true);
      if (d == null || d > THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.specialistsWork.theProvincesAwayAMentorMayStand) continue;
      const sc = ml * THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.specialistsWork.theWorthOfEachLevelOfAMentorsSkill - d;
      if (!best || sc > best.sc) best = { m, d, sc };
    }
    if (best) {
      dest = best.m.location;
      why2 = ' with ' + best.m.name;
    }
  }
  if (dest == null && whetherTheProvinceIsItsOwnAsItsViewShows(input, H)) dest = home; // its home still its own from its view (B-17bp)
  if (dest != null && P && c.location !== dest) {
    const D = theProvincesItsViewLists(input)[dest];
    const path =
      botPathDirs(input, pi, P, dest, Math.max(0, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 1 - pre.length), true) ?? [];
    path.forEach((d) => mv.push(aMoveOrderOnThePath(d, 'Rendezvous at ' + (D?.name ?? '') + why2)));
  }
  const pr = {
    action: 'practice',
    target: skill,
    extra: '',
    desc: 'Practice ' + theLabelOf(skill) + (why ? ' (' + why + ')' : ''),
  };
  const out = [...pre, ...mv];
  while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) out.push({ ...pr });
  return out.slice(0, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON);
}
/** The Sage level from which a realm's scholar researches, and below which he trains Sage: the bots' choice, by their
 *  weights (P1-19bb8; the same for every realm since B-09k, when the Neutral scholars, who added to a Research, went). */
function theSageLevelFromWhichTheRealmsScholarResearches(input: TheInputAComputerRealmPlansFrom): number {
  return theWeightsOfThisKindARealmOfThisAlignmentReadsInTheSeatInPlay('alignmentAbility', input.realm()?.alignment)
    .theSageLevelFromWhichAnyOtherRealmsScholarResearches;
}
/** The Sage a scholar counts when the bots choose his work: his trained level and the levels his realm's alignment adds
 *  to it, asked of the rule's runner (B-09k: a Neutral realm's alignment skill, a Sage 1 counting 2); never his items'
 *  (read as before). */
function theSageAScholarCountsAt(input: TheInputAComputerRealmPlansFrom, c: AHeroOfSkills): number {
  const theTrainedLevel = Number(theSkillsOf(c).sage) || 0;
  return (
    theTrainedLevel +
    THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY['neutral-alignment-skill'].theRunner(input.realm()?.alignment, {
      theSkill: 'sage',
      theTrainedLevel,
      theSituation: 'any',
      theVowHeHolds: null,
      theTrainedLevelsOfHisCompanions: [],
      theEffectiveLevelsOfHisCompanions: [],
      theBarrowsHisRealmHolds: 0,
    })
  );
}
/** The Spy or Thief a spy or a thief counts when the bots choose his work: the level the rule counts it at
 *  (theLevelAHerosSkillCountsAt: his trained level and the levels his realm's alignment adds, asked of the rule's
 *  runner, B-09l: Guilds, a Spy 1 counting 2; never past 5, R-261), or his trained level where that is higher (the
 *  masteries read it); never his items' (read as before). */
function theSkillASpecialistCountsAt(
  input: TheInputAComputerRealmPlansFrom,
  c: AHeroOfSkills,
  theSkill: 'spy' | 'thief',
): number {
  const theTrainedLevel = Number(theSkillsOf(c)[theSkill]) || 0;
  const theLevelsGuildsAdd = THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY.guilds.theRunner(input.realm()?.alignment, {
    theSkill,
    theTrainedLevel,
    theSituation: 'any',
    theVowHeHolds: null,
    theTrainedLevelsOfHisCompanions: [],
    theEffectiveLevelsOfHisCompanions: [],
    theBarrowsHisRealmHolds: 0,
  });
  return Math.max(theTrainedLevel, theLevelAHerosSkillCountsAt(theSkill, theTrainedLevel, 0, 0, 0, theLevelsGuildsAdd));
}
// SCHOLAR — Research at Sage 2+ as he counts it (every Sage level is 5%), else train Sage.
export function botScholarOrders(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  pre: readonly AnOrderAsThePassesReadIt[],
) {
  const pi = input.seat;
  const sg = theSageAScholarCountsAt(input, c);
  const working = sg >= theSageLevelFromWhichTheRealmsScholarResearches(input);
  if (!working) {
    // Sept 2026 (Toby): the scholar studies WITH THE KING (every king starts at Sage 1) — if the king's plan this
    // year keeps him in one province within a few hops, the scholar goes there; otherwise the capital.
    const king = input.heroes().find((k) => k.alive && k.isKing && k.player === pi);
    const ko = king && input.door.theOrdersOf(king.id);
    if (
      king &&
      king.location !== c.location &&
      Array.isArray(ko) &&
      !ko.some((x) => x?.action === THE_HERO_ORDERS.move.key)
    ) {
      const P = theProvincesItsViewLists(input)[c.location];
      const theWork = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.specialistsWork;
      const path = P
        ? (botPathDirs(
            input,
            pi,
            P,
            king.location,
            Math.min(
              theWork.theProvincesAwayTheKingMayBeForAScholarToJoinHim,
              THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 1 - pre.length,
            ),
            true,
          ) ?? [])
        : [];
      const d = P ? botPathLen(input, pi, P, king.location, true) : null;
      if (d != null && path.length === d && d <= theWork.theProvincesAwayTheKingMayBeForAScholarToJoinHim) {
        const out = [...pre, ...path.map((x) => aMoveOrderOnThePath(x, 'Study with the king'))];
        while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
          out.push({ action: 'practice', target: 'sage', extra: '', desc: 'Practice Sage (scholar)' });
        return out.slice(0, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON);
      }
    }
    return botTrainOrders(input, c, pre, 'sage', 'scholar');
  }
  const research = { action: 'research', target: '', extra: '', desc: 'Research' };
  const pr = { action: 'practice', target: 'sage', extra: '', desc: 'Practice Sage (scholar)' };
  // a scholar still short of the Sage level splits the year between Research and practice
  const out = [...pre];
  const theWork = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.specialistsWork;
  let k = 0;
  while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) {
    out.push(
      sg >= theWork.theSageLevelFromWhichAScholarOnlyResearches ||
        k < theWork.theResearchesAScholarBelowThatLevelDoesEachSeason
        ? { ...research }
        : { ...pr },
    );
    k++;
  }
  return out;
}
// the same answer as plain true or false, so that a "no" leaves the province's type as it was (B-17bp)
function whetherItsViewShowsTheProvinceAsItsOwn(
  input: TheInputAComputerRealmPlansFrom,
  X: ProvinceAsSeen | Province,
): boolean {
  return whetherTheProvinceIsItsOwnAsItsViewShows(input, X);
}
// SCOUT — the nearest known land province (ours, or unowned) still short of fully mapped; walk there
// and Explore for the rest of the year. Wild (Creature/Monster) ground is where lairs lie: +bonus.
export function botScoutTarget(input: TheInputAComputerRealmPlansFrom, c: Character, maxD: number) {
  const pi = input.seat;
  const from = theProvincesItsViewLists(input)[c.location];
  if (!from) return null;
  let best: { readonly X: ProvinceAsSeen | Province; readonly d: number; readonly sc: number } | null = null;
  // land or sea as the realm's own map gives it (R-043): a province flooded since the realm last saw it is still land
  const theMap = botMapAsKnown(input, pi);
  for (const X of theProvincesItsViewListsWithGaps(input)) {
    if (!X) continue;
    // its own land from its view where the turn kept the world (B-17bp), here and in the score below
    const itsOwn = whetherItsViewShowsTheProvinceAsItsOwn(input, X);
    if (!itsOwn) {
      if (!botKnows(input, X.id)) continue;
      const bo = botBelievedOwner(input, X);
      if (bo != null) continue;
    }
    if (theMap[X.id]?.terrain === 'sea') continue;
    const mapped = howFarItsRealmHasExplored(input, X.id);
    if (mapped >= 100) continue;
    const d = X.id === from.id ? 0 : botPathLen(input, pi, from, X.id, true);
    if (d == null || d > maxD) continue;
    const theWork = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.specialistsWork;
    const wild = isTheRaceOneOfTheWildsSubRaces(botTheRaceOfAProvinceAsItsMapShows(input, X))
      ? theWork.theWorthOfWildGroundToAScout
      : 0;
    const sc =
      (100 - mapped) / theWork.theUnmappedPointsThatMakeAPointOfAScoutsTargetScore +
      wild +
      (itsOwn ? theWork.theWorthOfOwnGroundToAScout : 0) -
      d * theWork.whatEachStepAwayTakesOffAScoutsTarget;
    if (!best || sc > best.sc) best = { X, d, sc };
  }
  return best;
}
export function botScoutOrders(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  pre: readonly AnOrderAsThePassesReadIt[],
) {
  const pi = input.seat;
  const P = theProvincesItsViewLists(input)[c.location];
  const theProvincesAway = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.specialistsWork.theProvincesAwayAScoutGoes;
  const t = botScoutTarget(input, c, theProvincesAway);
  if (!t) return null;
  const path = t.d > 0 ? (botPathDirs(input, pi, P, t.X.id, theProvincesAway, true) ?? []) : [];
  if (t.d > 0 && path.length !== t.d) return null;
  if (pre.length + path.length >= THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) return null;
  const out = [
    ...pre,
    ...path.map((d) => aMoveOrderOnThePath(d, 'Scout ' + theNameItsViewOrMemoryGives(input, t.X.id))),
  ];
  while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
    out.push({
      action: 'explore',
      target: '',
      extra: '',
      desc: 'Explore ' + theNameItsViewOrMemoryGives(input, t.X.id),
    });
  return out;
}
// ROAM (2026-09-26, Toby item 5) — a hero sent out to FIND wandering heroes: the nearest known land
// province (not an enemy's) that none of the realm's characters has ever stood in, up to a few hops
// through any land; explore on arrival so the walk maps ground too. Falls back to the scout target.
export function botRoamOrders(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  pre: readonly AnOrderAsThePassesReadIt[],
) {
  const pi = input.seat;
  const P = theProvincesItsViewLists(input)[c.location];
  if (!P) return null;
  const theWork = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.specialistsWork;
  // B-17ca (R-043): the features the realm knows of there, as its view lists them (found, or seen by exploring), not
  // every feature the province holds
  const view = input.view();
  const theFeaturesItKnowsOf = (X: ProvinceAsSeen | Province) => (view.provinces[X.id]?.features ?? []).length;
  let best: { readonly X: ProvinceAsSeen | Province; readonly d: number; readonly sc: number } | null = null;
  for (const X of theProvincesItsViewListsWithGaps(input)) {
    if (!X || X.terrain === 'sea' || X.id === P.id || !botKnows(input, X.id)) continue;
    const bo = botBelievedOwner(input, X);
    if (bo != null && bo !== pi && botRelationRaw(input, pi, bo) !== THE_STATES_TWO_REALMS_STAND_IN.allied) continue;
    if (whetherItsRealmHasVisited(input, X.id)) continue;
    const d = botPathLenAny(input, P, X.id, theWork.theProvincesAwayARoamingHeroLooksForNewGround);
    if (d == null) continue;
    const sc =
      botTheWealthItKnowsOf(input, X) -
      d * theWork.whatEachStepAwayTakesOffARoamsTarget +
      (theFeaturesItKnowsOf(X) ? 1 : 0);
    if (!best || sc > best.sc) best = { X, d, sc };
  }
  if (!best) return botScoutOrders(input, c, pre);
  const path = botPathAny(input, P, best.X.id, theWork.theProvincesAwayARoamingHeroLooksForNewGround) ?? [];
  if (path.length !== best.d || pre.length + path.length >= THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
    return botScoutOrders(input, c, pre);
  const to = best.X;
  const out = [
    ...pre,
    ...path.map((d) => botMoveOrder(d, 'Roam to ' + theNameItsViewOrMemoryGives(input, to.id) + ' (seek heroes)')),
  ];
  while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
    out.push({
      action: 'explore',
      target: '',
      extra: '',
      desc: 'Explore ' + theNameItsViewOrMemoryGives(input, to.id),
    });
  return out;
}
// botSpyTarget (the rival province a spy goes to) is in bots/spellcraft.ts.
// INVISIBILITY FIRST (2026-09-26, idea 3): an Illusory 1+ character who will end a walk on ground that is not
// ours casts Invisibility before setting out — twice as hard to hit, +30% to flee, +15% to steal.
export function botCloakPre(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  pre: readonly AnOrderAsThePassesReadIt[],
  destProv: AProvinceTheBotsNameByItsId | null | undefined,
) {
  if ((Number(theSkillsOf(c).illusory) || 0) < 1 || pre.length >= THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 1) return pre;
  if (pre.some((o) => o?.action === THE_HERO_ORDERS.cast_spell.key && o.target === theNameOfTheSpell('invisibility')))
    return pre;
  if (whetherTheProvinceIsItsOwnAsItsViewShows(input, destProv)) return pre; // its own land from its view (B-17bp)
  // R-481: on his king standing with him, where it would hide the king now; else on himself
  const theKing = theKingAComputerMageHidesWithInvisibility(input, c, pre);
  return [
    ...pre,
    theCastOfInvisibilityAComputerMageGives(theKing, theNameOfTheSpell('invisibility'), 'Cast Invisibility'),
  ];
}
export function botSpyOrders(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  pre: readonly AnOrderAsThePassesReadIt[],
) {
  const pi = input.seat;
  const P = theProvincesItsViewLists(input)[c.location];
  const theWork = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.specialistsWork;
  // Sept 2026 (Toby): learn a rival's skills before anyone decides to fight him — a character standing here whose
  // skills our spies have not reported (generals and kings first) is spied on this phase.
  {
    const mark = botVisibleCharsIn(input, pi, P)
      .filter(
        (e) =>
          e.alive &&
          e.player != null &&
          e.player !== pi &&
          botRelationRaw(input, pi, e.player) !== THE_STATES_TWO_REALMS_STAND_IN.allied &&
          botSkillsUnknown(input, e),
      )
      .sort(
        (a, b) =>
          theUnitsWithGapsOf(b).length * theWork.theWorthOfEachUnitAMarkLeadsToSpyOn +
          (b.isKing ? theWork.theWorthOfAKingAsAMarkToSpyOn : 0) -
          (theUnitsWithGapsOf(a).length * theWork.theWorthOfEachUnitAMarkLeadsToSpyOn +
            (a.isKing ? theWork.theWorthOfAKingAsAMarkToSpyOn : 0)),
      )[0];
    if (mark && pre.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 1) {
      const out = [
        ...pre,
        { action: 'spy', target: 'char:' + String(mark.id), extra: '', desc: 'Spy on ' + mark.name },
        { action: 'spy', target: '', extra: '', desc: 'Spy on ' + (P?.name ?? '') },
      ];
      while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
        out.push(
          aPaddingOrder(input, 'lie-in-wait', {
            action: 'defend',
            target: '',
            extra: '',
            desc: 'Lie in wait',
          }),
        );
      return out;
    }
  }
  // Sept 2026: SHADOW A GENERAL — an at-war (or future-foe) general seen within the last few turns whose skills are
  // unreported: walk to where he was last seen and spy on him there (he may have moved; the order then fails
  // harmlessly and the spy reports the province instead).
  {
    const I = botEnemyIntel(input);
    let best: {
      readonly e: { readonly id: number; readonly name: string; readonly player: number };
      readonly X: ProvinceAsSeen | Province;
      readonly d: number;
      readonly sc: number;
    } | null = null;
    for (const [k, r] of Object.entries(I.generals)) {
      if ((input.turn || 0) - r.turn > theWork.theTurnsAGeneralMayBeShadowedAfterHisLastPlacing) continue;
      // the general as the realm's note of him gives him: his id and realm, and his name as it knows it (R-043): none
      // known, no order names him
      const name = theNameOfAHeroAsTheRealmKnowsIt(input, +k, r.name);
      if (name == null) continue;
      const e = { id: +k, name, player: r.player };
      if (theRealmHasWordThatTheHeroFell(input, e.id) || !botSkillsUnknown(input, e)) continue; // dead as its realm knows (R-043)
      if (botRelationRaw(input, pi, r.player) === THE_STATES_TWO_REALMS_STAND_IN.allied) continue;
      if (r.provId === c.location) continue;
      const X = theProvincesItsViewLists(input)[r.provId];
      if (!X) continue;
      const d = botPathLenAny(input, P, X.id, theWork.theProvincesAwayASpyShadowsAGeneral);
      if (d == null || d + pre.length > THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 2) continue;
      const sc =
        r.units * theWork.theWorthOfEachUnitAGeneralToShadowLeads +
        (r.isKing ? theWork.theWorthOfAKingToShadow : 0) +
        (botRelationRaw(input, pi, r.player) === THE_STATES_TWO_REALMS_STAND_IN.atWar
          ? theWork.theWorthOfAGeneralAtWarToShadow
          : 0) -
        d * theWork.whatEachStepAwayTakesOffAShadowedGeneral;
      if (!best || sc > best.sc) best = { e, X, d, sc };
    }
    if (best) {
      const path = botPathAny(input, P, best.X.id, theWork.theProvincesAwayASpyShadowsAGeneral) ?? [];
      if (path.length === best.d) {
        const shadowed = best.e;
        const out = [
          ...pre,
          ...path.map((d) => botMoveOrder(d, 'Shadow ' + shadowed.name)),
          { action: 'spy', target: 'char:' + String(best.e.id), extra: '', desc: 'Spy on ' + best.e.name },
        ];
        if (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
          out.push({
            action: 'spy',
            target: '',
            extra: '',
            desc: 'Spy on ' + theNameItsViewOrMemoryGives(input, best.X.id),
          });
        while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
          out.push(
            aPaddingOrder(input, 'lie-in-wait', {
              action: 'defend',
              target: '',
              extra: '',
              desc: 'Lie in wait',
            }),
          );
        return out;
      }
    }
  }
  const t = botSpyTarget(input, c, theWork.theProvincesAwayASpyLooksForANewTarget);
  if (!t) return null;
  const path = t.d > 0 ? (botPathAny(input, P, t.X.id, theWork.theProvincesAwayASpyLooksForANewTarget) ?? []) : [];
  if (t.d > 0 && path.length !== t.d) return null;
  if (pre.length + path.length >= THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) return null;
  const p = input.realm();
  if (p) {
    const memo = p._botSpyMemo ?? {};
    p._botSpyMemo = memo;
    memo[t.X.id] = input.turn;
  }
  pre = botCloakPre(input, c, pre, t.X);
  if (pre.length + path.length >= THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
    pre = pre.filter((o) => !(o?.target === theNameOfTheSpell('invisibility')));
  const out = [...pre, ...path.map((d) => botMoveOrder(d, 'Slip into ' + t.X.name))];
  const spy = { action: 'spy', target: '', extra: '', desc: 'Spy on ' + t.X.name };
  // a few attempts, then lie in wait (a Defend with no column is an ambush watch)
  let k = 0;
  while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) {
    out.push(
      k < theWork.theSpyAttemptsBeforeASpyLiesInWait
        ? { ...spy }
        : aPaddingOrder(input, 'lie-in-wait', {
            action: 'defend',
            target: '',
            extra: '',
            desc: 'Lie in wait',
          }),
    );
    k++;
  }
  return out;
}
// THIEF — a visible rival hero (at-war, or a crown the spectrum makes a future foe) or a rival garrison
// paymaster, within reach. Heroes leading troops halve the chance, so they score lower.
/** A thief's target: a rival hero where he stands, or a rival garrison's paymaster in its province. */
type AThiefsTarget =
  | {
      readonly kind: 'char';
      readonly e: Character;
      readonly provId: number;
      readonly d: number;
      readonly sc: number;
    }
  | {
      readonly kind: 'garrison';
      readonly provId: number;
      readonly d: number;
      readonly sc: number;
      readonly X: ProvinceAsSeen | Province;
    };
export function botStealTarget(input: TheInputAComputerRealmPlansFrom, c: Character, maxD: number) {
  const pi = input.seat;
  const from = theProvincesItsViewLists(input)[c.location];
  if (!from) return null;
  const theTheft = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.specialistsTheft;
  let best: AThiefsTarget | null = null;
  // B-17ca (R-043): a realm's creed as its Diplomacy card shows it; one it never met shows none, so its creed marks
  // no hero (war still does)
  const hostile = (j: number | null | undefined) =>
    j != null &&
    j !== pi &&
    botRelationRaw(input, pi, j) !== THE_STATES_TWO_REALMS_STAND_IN.allied &&
    (botRelationRaw(input, pi, j) === THE_STATES_TWO_REALMS_STAND_IN.atWar ||
      botAlignFriendlyAsItsCardShows(input, j) === false);
  // B-17ca (R-043): a rival's things only as its spies' record of him names them, as the report does
  const theThingsItKnowsHeCarries = (e: Character) => theItemsTheBotsKnowARivalsHeroCarries(input, pi, e).length;
  // the heroes it sees, as its view shows them (B-17cg, R-043)
  for (const e of botTheHeroesItSeesAsItsViewShowsThem(input, pi)) {
    if (!(e.player != null && hostile(e.player))) continue;
    const d = e.location === from.id ? 0 : botPathLenAny(input, from, e.location, maxD);
    if (d == null) continue;
    const sc =
      (e.isKing ? theTheft.theWorthOfARivalKingAsAThievesMark : theTheft.theWorthOfARivalHeroAsAThievesMark) +
      theThingsItKnowsHeCarries(e) * theTheft.theWorthOfEachItemAMarkCarriesToAThief -
      (whetherAHeroItSeesLeadsCompanies(input, e) ? theTheft.whatALeadingMarkTakesOffAThievesTarget : 0) - // his host as its report's band shows it (R-043)
      d * theTheft.whatEachStepAwayTakesOffAThievesTarget +
      // a rival's capital as its map shows the crown (B-17cb, R-043): seen now, else as last seen
      (botTheMapShowsTheCapitalOf(input, e.player, e.location) ? theTheft.theWorthOfARivalCapitalAsAThievesMark : 0); // idea 7: a rival crown's capital is where the purses are
    if (!best || sc > best.sc) best = { kind: 'char', e, provId: e.location, d, sc };
  }
  for (const X of theProvincesItsViewListsWithGaps(input)) {
    if (!X || X.terrain === 'sea' || !botSees(input, pi, X.id)) continue;
    // in sight: its holder as its map shows it, and its garrison as its view lists the companies (B-17cb, R-043)
    const garrisoned = botTheCompaniesGarrisonedAsItsViewListsThem(input, X);
    if (!hostile(botTheHolderAsItsMapShows(input, X)) || !garrisoned) continue;
    const d = X.id === from.id ? 0 : botPathLenAny(input, from, X.id, maxD);
    if (d == null) continue;
    const sc =
      Math.min(theTheft.theMostGarrisonsThatAddToAThievesTarget, garrisoned) -
      d * theTheft.whatEachStepAwayTakesOffAThievesTarget;
    if (!best || sc > best.sc) best = { kind: 'garrison', provId: X.id, d, sc, X };
  }
  return best;
}
/** A rival's treasury as the bot's realm is told it (R-043): the Vaultkeeper's board tells its holder each rival's
 *  treasury once the titles are public, for the realms his crown has met; no other realm is told any. Read from its
 *  view, the board as the last turn ended wrote it.
 *  `theHolder` is the Vaultkeeper's holder's seat, worked out once by the caller (null for none). */
function aRivalsTreasuryAsTheVaultkeepersHolderIsToldIt(
  input: TheInputAComputerRealmPlansFrom,
  rival: number,
  theHolder: number | null,
): number {
  const pi = input.seat;
  if (theHolder !== pi || !(input.realm()?._encountered ?? []).includes(rival)) return 0;
  return input.view().titles.theRivalsTreasuriesTheVaultkeepersBoardTellsIt.find((t) => t.seat === rival)?.gold ?? 0;
}
/** The seat of the Vaultkeeper's holder, while the titles are public (as the board reads it); else none. */
function theVaultkeepersHolderWhileTheTitlesArePublic(input: TheInputAComputerRealmPlansFrom): number | null {
  // as the realm's Titles card shows it, from the world as the last turn ended (R-043)
  const view = input.view();
  return view.titles.public
    ? (view.titles.holders?.[THE_TITLE_WHOSE_BOARD_TELLS_ITS_HOLDER_EACH_RIVALS_TREASURY]?.playerIndex ?? null)
    : null;
}
export function botThiefOrders(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  pre: readonly AnOrderAsThePassesReadIt[],
) {
  const pi = input.seat;
  const P = theProvincesItsViewLists(input)[c.location];
  const theTheft = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.specialistsTheft;
  // 2026-09-26 (idea 7): GRAND HEIST — a master Thief at war walks (cloaked) into the best enemy capital or Rich
  // province in reach and breaks into its vaults; the attempt is once a turn. A vault weighs its treasury only where
  // the Vaultkeeper's board tells his realm the treasury (B-17i1).
  if (
    (Number(theSkillsOf(c).thief) || 0) >= theTheft.theThiefSkillFromWhichAThiefAtWarBreaksIntoAVault &&
    botAtWar(input) &&
    P
  ) {
    let best: { readonly X: ProvinceAsSeen | Province; readonly d: number; readonly sc: number } | null = null;
    // the rivals' treasuries only as the Vaultkeeper's board tells them (R-043): a realm that doesn't hold it knows none
    const theVaultkeeper = (input.realm()?._encountered ?? []).length
      ? theVaultkeepersHolderWhileTheTitlesArePublic(input)
      : null;
    for (const X of theProvincesItsViewListsWithGaps(input)) {
      if (!X || X.terrain === 'sea' || !botKnows(input, X.id)) continue;
      const bo = botBelievedOwner(input, X);
      if (bo == null || bo === pi || botRelationRaw(input, pi, bo) !== THE_STATES_TWO_REALMS_STAND_IN.atWar) continue;
      const home = botTheMapShowsTheCapitalOf(input, bo, X.id); // a rival's capital as its map shows the crown (B-17cb)
      const b = botBelief(input, pi, X);
      if (!home && (Number(b?.tax) || 0) < GRAND_HEIST_RICH_TAX) continue;
      const d =
        X.id === P.id ? 0 : botPathLenAny(input, P, X.id, theTheft.theProvincesAwayAThiefLooksForAVaultToBreakInto);
      if (d == null) continue;
      // a garrison only as its view lists the companies (R-043): a province merely in sight shows none
      const guarded =
        botTheCompaniesGarrisonedAsItsViewListsThem(input, X) > 0 && botSees(input, pi, X.id)
          ? theTheft.whatAGuardedVaultTakesOffAThievesTarget
          : 0;
      const sc =
        aRivalsTreasuryAsTheVaultkeepersHolderIsToldIt(input, bo, theVaultkeeper) /
          theTheft.theGoldThatMakesAPointOfAVaultsWorthToAThief +
        (home ? theTheft.theWorthOfARivalCapitalAsAVaultToAThief : 0) -
        guarded -
        d * theTheft.whatEachStepAwayTakesOffAThievesTarget;
      if (!best || sc > best.sc) best = { X, d, sc };
    }
    if (best) {
      const vaults = best.X;
      const path =
        best.d > 0
          ? (botPathAny(input, P, best.X.id, theTheft.theProvincesAwayAThiefLooksForAVaultToBreakInto) ?? [])
          : [];
      let pre2 = botCloakPre(input, c, pre, best.X);
      if (pre2.length + path.length >= THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) pre2 = pre;
      if (path.length === best.d && pre2.length + path.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) {
        const out = [
          ...pre2,
          ...path.map((d) =>
            botMoveOrder(d, 'Creep toward the vaults of ' + theNameItsViewOrMemoryGives(input, vaults.id)),
          ),
          {
            action: 'grand_heist',
            target: '',
            extra: '',
            desc: 'Grand Heist — ' + theNameItsViewOrMemoryGives(input, best.X.id),
          },
        ];
        while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
          out.push(aPaddingOrder(input, 'lie-low', { action: 'defend', target: '', extra: '', desc: 'Lie low' }));
        return out;
      }
    }
  }
  // review II A11: a skilled Thief robs a guardian's hoard by the STEAL tactic (50 + 10×Thief − tier penalty, Weak 0 /
  // Moderate 15 / Powerful 30 / Legendary 45) when that reads high enough — his encounter plan is Steal-then-flee
  // (set in botSpecialistRoles), so a failed steal ends in flight rather than a fight.
  {
    const th = Math.min(5, theSkillASpecialistCountsAt(input, c, 'thief'));
    if (th >= theTheft.theThiefSkillFromWhichAThiefRobsAGuardiansHoard) {
      const PEN: Readonly<Partial<Record<string, number>>> = { ...STEAL_TIER_PEN };
      const lair = botLairCandidates(input, c, theTheft.theProvincesAwayAThiefLooksForAHoardToRob)
        .filter(
          (k) =>
            k.f.monster &&
            50 + 10 * th - (PEN[k.f.monster.power || 'Weak'] ?? 0) >=
              theTheft.theChanceFromWhichAThiefRobsAGuardiansHoard &&
            !(k.rumour && k.rumour.band >= 101) &&
            !k.f.pickedClean,
        )
        .sort((a, b) => b.grade - a.grade || a.d - b.d)[0]; // 2026-09-29: never a hoard this realm has already emptied
      if (lair) {
        const path =
          lair.d > 0
            ? (botPathDirs(input, pi, P, lair.X.id, theTheft.theProvincesAwayAThiefLooksForAHoardToRob, true) ?? [])
            : [];
        if (
          (lair.d === 0 || path.length === lair.d) &&
          pre.length + path.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON
        ) {
          // 2026-09-29 (Toby, lair study): the robber goes in to STEAL AND RUN. The steal-then-flee plan was set
          // only for a hero whose PRIMARY role is thief (botSpecialistRoles), but this order also reaches a hero
          // with a skilled Thief working his secondary role — who then walked into a Moderate guardian with an ordinary
          // melee plan and fought it (40 bot games: every "untrained" Moderate death was one of these). The plan
          // now travels with the order; the role pass resets `_botTactics` plans next turn as before.
          c.encounterPlan = {
            ...c.encounterPlan,
            tactics: ['ST', 'FL', 'FL', 'FL', 'FL', 'FL'],
            _botTactics: true,
          };
          const out = [
            ...pre,
            ...path.map((d) => aMoveOrderOnThePath(d, 'Creep toward the lair in ' + lair.X.name)),
            { action: 'search', target: String(lair.li), extra: '', desc: 'Rob the hoard', prov: lair.X.id },
          ];
          while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
            out.push(
              aPaddingOrder(input, 'lie-in-wait', {
                action: 'defend',
                target: '',
                extra: '',
                desc: 'Lie in wait',
              }),
            );
          return out;
        }
      }
    }
  }
  const t = botStealTarget(input, c, theTheft.theProvincesAwayAThiefLooksForAMarkToRob);
  if (!t) return null;
  const path = t.d > 0 ? (botPathAny(input, P, t.provId, theTheft.theProvincesAwayAThiefLooksForAMarkToRob) ?? []) : [];
  if (t.d > 0 && path.length !== t.d) return null;
  if (pre.length + path.length >= THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) return null;
  const X = theProvincesItsViewLists(input)[t.provId];
  pre = botCloakPre(input, c, pre, X);
  if (pre.length + path.length >= THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
    pre = pre.filter((o) => !(o?.target === theNameOfTheSpell('invisibility')));
  const steal =
    t.kind === 'char'
      ? { action: 'steal', target: String(t.e.id), extra: '', desc: 'Rob ' + t.e.name }
      : {
          action: 'steal',
          target: 'garrison',
          extra: '',
          desc: 'Rob the paymaster of ' + (X ? theNameItsViewOrMemoryGives(input, X.id) : ''),
        };
  const out = [
    ...pre,
    ...path.map((d) => botMoveOrder(d, 'Creep toward ' + (X ? theNameItsViewOrMemoryGives(input, X.id) : ''))),
  ];
  let k = 0;
  while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) {
    out.push(
      k < theTheft.theStealAttemptsBeforeAThiefLiesInWait
        ? { ...steal }
        : aPaddingOrder(input, 'lie-in-wait', {
            action: 'defend',
            target: '',
            extra: '',
            desc: 'Lie in wait',
          }),
    );
    k++;
  }
  return out;
}
// LAIR TRAVEL — a beatable, discovered, uncleared lair in ground that is ours, unowned or an ally's,
// within reach of an unarmed fighter, and one he has a good enough rumour of his odds for (botBeatableLairIn).
export function botLairTarget(input: TheInputAComputerRealmPlansFrom, c: Character, maxD: number) {
  const pi = input.seat;
  const from = theProvincesItsViewLists(input)[c.location];
  if (!from) return null;
  const theUnarmed = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.specialistsUnarmedFighters;
  let best: {
    readonly X: ProvinceAsSeen | Province;
    readonly li: number;
    readonly d: number;
    readonly sc: number;
  } | null = null;
  const POWER_RANK: Readonly<Partial<Record<string, number>>> = { ...GUARDIAN_POWER_RANK };
  for (const X of theProvincesItsViewListsWithGaps(input)) {
    if (!X || X.terrain === 'sea' || !botKnows(input, X.id)) continue;
    const bo = botBelievedOwner(input, X);
    if (bo != null && bo !== pi && botRelationRaw(input, pi, bo) !== THE_STATES_TWO_REALMS_STAND_IN.allied) continue;
    const li = botBeatableLairIn(input, c, X);
    if (li < 0) continue;
    const d = X.id === from.id ? 0 : botPathLen(input, pi, from, X.id, true);
    if (d == null || d > maxD) continue;
    const f = theLairAt(input, X, li);
    const sc =
      (POWER_RANK[f.monster?.power ?? ''] ?? 0) * theUnarmed.theWorthOfEachRankOfAGuardianToALairTarget -
      d * theUnarmed.whatEachStepAwayTakesOffALairTarget;
    if (!best || sc > best.sc) best = { X, li, d, sc };
  }
  return best;
}
/** The lair botBeatableLairIn found in a province, by its place there, as the realm's view lists it: for none, the
 *  TypeError its read threw. */
function theLairAt(input: TheInputAComputerRealmPlansFrom, X: AProvinceTheBotsNameByItsId, li: number) {
  const f = botKnownFeaturesAndTheirPlaces(input, input.seat, X).find((k) => k.li === li)?.f;
  if (f === undefined) throw new TypeError("Cannot read properties of undefined (reading 'monster')");
  return f;
}
// ROLE WORK — the orders a role does when it has real work this year, or null (2026-09-26, Toby: primary role,
// then the SECONDARY role, then the primary's training — nobody trains while another craft has work to do).
export function botRoleWork(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  pre: readonly AnOrderAsThePassesReadIt[],
  role: string | null | undefined,
  L: ABotRealmsLedger | null | undefined,
) {
  const pi = input.seat;
  const theRoles = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.specialistsRoleWork;
  switch (role) {
    case 'slayer': {
      const lp = botLairPlan(input, c, pre, L);
      if (lp) return lp;
      if (
        (Number(theSkillsOf(c).melee) || 0) >= theRoles.theMeleeFromWhichASlayerWithNoLairsToGrowIntoScouts &&
        !botSlayerHasLairsToGrowInto(input, c)
      ) {
        const so = botScoutOrders(input, c, pre);
        if (so) return so;
      }
      return null;
    }
    case 'scholar': {
      if (!(theSageAScholarCountsAt(input, c) >= theSageLevelFromWhichTheRealmsScholarResearches(input))) return null;
      return botScholarOrders(input, c, pre);
    }
    case 'scout': {
      if (
        (Number(theSkillsOf(c).explorer) || 0) >= theRoles.theExplorerLevelFromWhichAScoutChartsGroundBesideHim &&
        pre.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 1
      ) {
        const P = theProvincesItsViewLists(input)[c.location];
        const cand: (AProvinceTheBotsNameByItsIdAndPlace | undefined)[] = [P];
        for (let i = 0; i < 6; i++) {
          const N = theNeighbourOfAPlaceHeMayNotStand(input, P, i);
          if (N) cand.push(N);
        }
        // the land as the realm sees it now and how far it has explored each, from its view (R-043)
        const X = cand
          .filter(
            (N): N is AProvinceTheBotsNameByItsIdAndPlace =>
              !!N &&
              theProvinceAsTheRealmSeesItNow(input, pi, N).terrain !== 'sea' &&
              howFarItsRealmHasExplored(input, N.id) < 100 &&
              // its own land from its view (B-17bp); land no realm holds as its map shows it (B-17cb)
              (botTheHolderAsItsMapShows(input, N) === null || whetherTheProvinceIsItsOwnAsItsViewShows(input, N)),
          )
          .sort((a, b) => howFarItsRealmHasExplored(input, a.id) - howFarItsRealmHasExplored(input, b.id))[0];
        if (X) {
          const theName = theNameItsViewOrMemoryGives(input, X.id);
          const so = botScoutOrders(input, c, [
            ...pre,
            { action: 'chart_unknown', target: String(X.id), extra: '', desc: 'Chart the Unknown — ' + theName },
          ]);
          if (so) return so;
        }
      } // review II A8
      return botScoutOrders(input, c, pre);
    }
    case 'spy': {
      const lvl = theSkillASpecialistCountsAt(input, c, 'spy');
      if (lvl < theRoles.theSpySkillFromWhichASpyHasWork) return null;
      if (lvl >= theRoles.theSpySkillFromWhichASpyAssassinates) {
        const P = theProvincesItsViewLists(input)[c.location];
        const mark = botVisibleCharsIn(input, pi, P)
          .filter(
            (e) =>
              e.alive &&
              e.player != null &&
              e.player !== pi &&
              botRelationRaw(input, pi, e.player) === THE_STATES_TWO_REALMS_STAND_IN.atWar,
          )
          .sort((a, b) => (b.isKing ? 1 : 0) - (a.isKing ? 1 : 0))[0];
        if (mark) {
          const out = [
            ...pre,
            { action: 'assassinate', target: String(mark.id), extra: '', desc: 'Assassinate ' + mark.name },
          ];
          while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
            out.push(
              aPaddingOrder(input, 'lie-in-wait', {
                action: 'defend',
                target: '',
                extra: '',
                desc: 'Lie in wait',
              }),
            );
          return out;
        }
      }
      if (lvl >= theRoles.theSpySkillFromWhichASpyAtWarSabotages && botAtWar(input)) {
        let best: { readonly X: ProvinceAsSeen | Province; readonly v: number } | null = null;
        for (const X of theProvincesItsViewListsWithGaps(input)) {
          if (!X || X.terrain === 'sea' || !botKnows(input, X.id)) continue;
          const bo = botBelievedOwner(input, X);
          if (bo == null || bo === pi || botRelationRaw(input, pi, bo) !== THE_STATES_TWO_REALMS_STAND_IN.atWar)
            continue;
          const b = botBelief(input, pi, X);
          const v =
            (Number(b?.tax) || 0) +
            // a rival's capital as its map shows the crown, seen now or as last seen (B-17cb)
            (botTheMapShowsTheCapitalOf(input, bo, X.id) ? theRoles.theWorthOfARivalCapitalToSabotage : 0);
          if (!best || v > best.v) best = { X, v };
        }
        if (best) {
          const out = [
            ...pre,
            {
              action: 'sabotage',
              target: String(best.X.id),
              extra: '',
              desc: 'Sabotage ' + theNameItsViewOrMemoryGives(input, best.X.id),
            },
          ];
          while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
            out.push(
              aPaddingOrder(input, 'lie-in-wait', {
                action: 'defend',
                target: '',
                extra: '',
                desc: 'Lie in wait',
              }),
            );
          return out;
        }
      }
      return botSpyOrders(input, c, pre);
    }
    case 'thief': {
      const lvl = theSkillASpecialistCountsAt(input, c, 'thief');
      if (lvl < theRoles.theThiefSkillFromWhichAThiefHasWork) return null;
      return botThiefOrders(input, c, pre);
    }
    case 'mage':
      return botMageOrders(input, c, pre);
  }
  return null;
}
/** The neighbour in a direction of a province a hero may not stand in (a hero off the map): for none, the
 *  TypeError the neighbour's read of its row threw. */
function theNeighbourOfAPlaceHeMayNotStand(
  input: TheInputAComputerRealmPlansFrom,
  P: AProvinceTheBotsNameByItsIdAndPlace | undefined,
  i: number,
) {
  if (P === undefined) throw new TypeError("Cannot read properties of undefined (reading 'row')");
  return botTheNeighbourOnTheMap(input, P, i);
}
// MAGE WORK: every cast worth making from where he stands (up to three, both schools, offence first — the plan
// already refuses spells the situation cannot use), then practice the weaker school; with nothing to cast, walk
// to the nearest general leading a host (a few hops through any land) to be his caster next year; else null (train).
export function botMageOrders(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  pre: readonly AnOrderAsThePassesReadIt[],
) {
  const pi = input.seat;
  const P = theProvincesItsViewLists(input)[c.location]; // where he stands, as the realm's view lists it (R-043)
  if (!P) return null;
  const [s1, s2] = botMageSchools(c);
  const sk = theSkillsOf(c);
  const theMage = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.specialistsMageWork;
  const weakSch = (Number(sk[s1]) || 0) <= (Number(sk[s2]) || 0) ? s1 : s2;
  const prac = {
    action: 'practice',
    target: weakSch,
    extra: '',
    desc: 'Practice ' + theLabelOf(weakSch) + ' (mage)',
  };
  // idea 6: CHARM a seen wanderer in reach instead of paying his wage (court under the cap)
  if ((Number(sk.psychic) || 0) >= 1) {
    const heroesNow = input.heroes().filter((x) => x.alive && x.player === pi && !x.isKing && !x._isHeir).length;
    let bestW: { readonly h: Character; readonly d: number } | null = null;
    if (heroesNow < botHeroCap(input))
      // the heroes it sees, as its view shows them (B-17cg, R-043)
      for (const h of botTheHeroesItSeesAsItsViewShowsThem(input, pi)) {
        if (!(
          h.player === null &&
          !h._isNeutralGuard &&
          // no "just defeated" mark: its report, built on the world as the last turn ended, shows none, as the end of
          // every turn clears it (R-043)
          !h.isKing &&
          !whetherAHeroItSeesLeadsCompanies(input, h) // his companies as its report's band shows them (R-043)
        ))
          continue;
        const d =
          h.location === c.location
            ? 0
            : botPathLenAny(input, P, h.location, theMage.theProvincesAwayAMageLooksForAWandererToCharm);
        if (d == null) continue;
        if (!bestW || d < bestW.d) bestW = { h, d };
      }
    if (bestW && pre.length + bestW.d < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) {
      const path =
        bestW.d > 0
          ? (botPathAny(input, P, bestW.h.location, theMage.theProvincesAwayAMageLooksForAWandererToCharm) ?? [])
          : [];
      if (path.length === bestW.d) {
        const wanderer = bestW.h;
        const out = [
          ...pre,
          ...path.map((d) => botMoveOrder(d, 'Seek ' + wanderer.name + ' to charm')),
          {
            action: 'cast_spell',
            target: theNameOfTheSpell('charm'),
            extra: String(bestW.h.id),
            desc: 'Charm ' + bestW.h.name,
          },
        ];
        while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) out.push({ ...prac });
        return out.slice(0, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON);
      }
    }
  }
  // idea 5: HEX THE ENEMY GENERAL — a rival host seen lately and in reach, and a school to hurt him
  if ((Number(sk.psychic) || 0) >= 1 || (Number(sk.necromancy) || 0) >= 1) {
    const I = botEnemyIntel(input);
    let bestG: {
      readonly X: AProvinceTheBotsNameByItsIdAndPlace;
      readonly d: number;
      readonly sc: number;
      readonly e: { readonly id: number; readonly name: string | null };
    } | null = null;
    for (const [k, r] of Object.entries(I.generals)) {
      if (
        (input.turn || 0) - r.turn > theMage.theTurnsAGeneralMayBeHexedAfterHisLastPlacing ||
        botRelationRaw(input, pi, r.player) !== THE_STATES_TWO_REALMS_STAND_IN.atWar
      )
        continue;
      // R-043 (B-17k1): he stands where the note placed him unless the realm sees him elsewhere, and lives unless it
      // has word of his death
      // B-17cg: seen as its view shows him, named as it knows him (the hexes strike his province, so a general it knows
      // no name for is still hexed, and the order names the province instead)
      if (theRealmHasWordThatTheHeroFell(input, +k)) continue;
      const inSight = botTheHeroAsItsViewShowsHim(input, +k);
      if (inSight && inSight.location !== r.provId) continue;
      const e = { id: +k, name: theNameOfAHeroAsTheRealmKnowsIt(input, +k, r.name) };
      const X = theProvincesItsViewLists(input)[r.provId]; // where its notes placed him, as its view lists it
      if (!X) continue;
      const d = X.id === P.id ? 0 : botPathLenAny(input, P, X.id, theMage.theProvincesAwayAMageGoesToHexAGeneral);
      if (d == null || pre.length + d >= THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 1) continue;
      const sc =
        r.units * theMage.theWorthOfEachUnitAGeneralToHexLeads +
        (r.isKing ? theMage.theWorthOfAKingToHex : 0) -
        d * theMage.whatEachStepAwayTakesOffAGeneralToHex;
      if (!bestG || sc > bestG.sc) bestG = { X, d, sc, e };
    }
    if (bestG) {
      const path =
        bestG.d > 0 ? (botPathAny(input, P, bestG.X.id, theMage.theProvincesAwayAMageGoesToHexAGeneral) ?? []) : [];
      if (path.length === bestG.d) {
        const hexes = botCastPlan(input, c, bestG.X, { max: theMage.theMostCastsAMageGivesToHexAGeneral }).filter((o) =>
          [
            theNameOfTheSpell('curse'),
            theNameOfTheSpell('psychic-blast'),
            theNameOfTheSpell('telekinetic-storm'),
          ].includes(o.target),
        );
        if (hexes.length) {
          let pre2 = pre;
          if (!whetherTheProvinceIsItsOwnAsItsViewShows(input, bestG.X)) pre2 = botCloakPre(input, c, pre, bestG.X); // its own land from its view (B-17bp)
          const general = bestG.e;
          const theWords =
            general.name != null
              ? 'Close on ' + general.name
              : 'Close on the general in ' + theNameItsViewOrMemoryGives(input, bestG.X.id);
          const out = [...pre2, ...path.map((d) => botMoveOrder(d, theWords)), ...hexes];
          while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) out.push({ ...prac });
          return out.slice(0, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON);
        }
      }
    }
  }
  // siege beside a general who attacks this year (idea 4): his target is in my reach from here
  const _roles = botRoles(input);
  const genHere = input
    .heroes()
    .find(
      (l) => l.alive && l.player === pi && l.id !== c.id && l.location === c.location && _roles.leaders.includes(l.id),
    );
  const siege = genHere ? botPlannedAttackTarget(input, genHere) : null;
  const casts = botCastPlan(input, c, P, {
    max: theMage.theMostCastsAMageGivesBesideAGeneral,
    siege,
    fighting: genHere && siege != null ? genHere : null,
    threat: botNearbyThreat(input, c),
  });
  if (casts.length) {
    const out = [...pre, ...casts];
    while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) out.push({ ...prac });
    return out.slice(0, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON);
  }
  // idea 9: a NECROMANCER walks to the nearest known battlefield graves in our own or unowned ground (in reach)
  // and raises them — Skeletal Armies needs him standing on the dead.
  const theWay = theWayOfAMageToTheDead(input, c, botLedger(input)); // an Undead realm's: a barrow first (B-50m)
  if (theWay && pre.length + theWay.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) {
    const out = [...pre, ...theWay];
    while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) out.push({ ...prac });
    return out;
  }
  if ((Number(sk.necromancy) || 0) >= 1) {
    let bestX: { readonly X: ProvinceAsSeen | Province; readonly d: number } | null = null;
    for (const X of theProvincesItsViewListsWithGaps(input)) {
      if (!X || X.id === P.id || X.terrain === 'sea' || !botKnowsGraves(input, X.id)) continue;
      // its own land from its view (B-17bp); land no realm holds as its map shows the holder, seen now or as last seen
      // (B-17cb): a holder it never saw is no land it knows to be free
      if (botTheHolderAsItsMapShows(input, X) !== null && !whetherTheProvinceIsItsOwnAsItsViewShows(input, X)) continue;
      const d = botPathLenAny(input, P, X.id, theMage.theProvincesAwayANecromancerGoesToBattlefieldDead);
      if (d == null || pre.length + d >= THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) continue;
      if (!bestX || d < bestX.d) bestX = { X, d };
    }
    if (bestX) {
      const path = botPathAny(input, P, bestX.X.id, theMage.theProvincesAwayANecromancerGoesToBattlefieldDead) ?? [];
      if (path.length === bestX.d) {
        const graves = bestX.X;
        const out = [
          ...pre,
          ...path.map((d) =>
            botMoveOrder(d, 'To the battlefield dead of ' + theNameItsViewOrMemoryGives(input, graves.id)),
          ),
        ];
        const lim = botCastLimit(input, c, 'necromancy');
        for (let i = 0; i < lim && out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON; i++)
          out.push({
            action: 'cast_spell',
            target: theNameOfTheSpell('skeletal-armies'),
            extra: '',
            desc: 'Cast Skeletal Armies',
          });
        while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) out.push({ ...prac });
        return out;
      }
    }
  }
  // idea 10: a WHITE mage with nothing better to do keeps the realm's richest province blessed — he walks there
  // (in reach) and Blesses it and its richest neighbour every year (Bless reaches the adjacent province too).
  if ((Number(sk.white) || 0) >= 1) {
    let bestR: { readonly X: ProvinceAsSeen; readonly d: number; readonly sc: number } | null = null;
    // its own land, its land and tax, here and beside it, as its view lists them (B-17bp, R-043)
    const theView = input.view();
    for (const X of theView.provinces) {
      if (!whetherTheProvinceIsItsOwnAsItsViewShows(input, X) || X.terrain === 'sea') continue;
      const d = X.id === P.id ? 0 : botPathLen(input, pi, P, X.id, true);
      if (
        d == null ||
        d > theMage.theProvincesAwayAWhiteMageGoesToBlessGround ||
        pre.length + d >= THE_ORDERS_A_HERO_GIVES_IN_A_SEASON
      )
        continue;
      let v = X.tax ?? 0;
      for (let i = 0; i < 6; i++) {
        const theNext = botTheNeighbourOnTheMap(input, X, i);
        const N = theNext ? theView.provinces[theNext.id] : undefined;
        if (whetherTheProvinceIsItsOwnAsItsViewShows(input, N) && N.terrain !== 'sea')
          v = Math.max(
            v,
            (X.tax ?? 0) + (N.tax ?? 0) * theMage.theShareOfAnOwnedNeighboursTaxThatAddsToAProvincesBlessingWorth,
          );
      }
      const sc = v - d;
      if (!bestR || sc > bestR.sc) bestR = { X, d, sc };
    }
    if (bestR && bestR.d > 0) {
      const path =
        botPathDirs(input, pi, P, bestR.X.id, theMage.theProvincesAwayAWhiteMageGoesToBlessGround, true) ?? [];
      if (path.length === bestR.d) {
        const bl = botCastPlan(input, c, bestR.X, { max: theMage.theMostCastsAMageGivesToBlessAProvince }).filter(
          (o) => o.target === theNameOfTheSpell('bless-province'),
        );
        const blessed = bestR.X;
        const out = [...pre, ...path.map((d) => aMoveOrderOnThePath(d, 'To bless ' + (blessed.name ?? ''))), ...bl];
        while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) out.push({ ...prac });
        return out.slice(0, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON);
      }
    }
  }
  const roles = _roles;
  let best: { readonly l: Character; readonly d: number } | null = null;
  for (const l of input.heroes()) {
    if (!(
      roles.leaders.includes(l.id) &&
      theUnitsWithGapsOf(l).length >= theMage.theUnitsAGeneralMustLeadForAMageToJoinHim &&
      l.location !== c.location
    ))
      continue;
    const d = botPathLenAny(input, P, l.location, theMage.theProvincesAwayAMageGoesToJoinAGeneral);
    if (d == null) continue;
    if (!best || d < best.d) best = { l, d };
  }
  if (best && pre.length + best.d < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) {
    const path = botPathAny(input, P, best.l.location, theMage.theProvincesAwayAMageGoesToJoinAGeneral) ?? [];
    if (path.length === best.d) {
      const general = best.l;
      const out = [...pre, ...path.map((d) => botMoveOrder(d, 'Join ' + general.name + ' as his caster'))];
      const weak = (Number(sk[s1]) || 0) <= (Number(sk[s2]) || 0) ? s1 : s2;
      while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
        out.push({
          action: 'practice',
          target: weak,
          extra: '',
          desc: 'Practice ' + theLabelOf(weak) + ' (mage)',
        });
      return out;
    }
  }
  return null;
}
export function botRoleTrain(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  pre: readonly AnOrderAsThePassesReadIt[],
  role: string | null | undefined,
) {
  switch (role) {
    case 'slayer': {
      const k = botSlayerTrainSkill(c);
      return k ? botTrainOrders(input, c, pre, k, 'slayer') : null;
    }
    case 'scholar':
      return botScholarOrders(input, c, pre); // below the working level this studies with the king / at the capital
    case 'scout':
      return botTrainOrders(input, c, pre, 'explorer', 'scout');
    case 'spy':
      return botTrainOrders(input, c, pre, 'spy', 'spy');
    case 'thief':
      return botTrainOrders(input, c, pre, 'thief', 'thief');
    case 'mage': {
      const [s1, s2] = botMageSchools(c);
      const sk = theSkillsOf(c);
      const theFirstSchoolsLevel =
        THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.specialistsRoleWork.theLevelOfAMagesFirstSchoolBeforeTheTwoRiseTogether;
      const pick =
        (Number(sk[s1]) || 0) < theFirstSchoolsLevel ? s1 : (Number(sk[s2]) || 0) < (Number(sk[s1]) || 0) ? s2 : s1;
      return botTrainOrders(input, c, pre, pick, 'mage');
    } // the first school to its level, then the two rise together
  }
  return null;
}
// Is a hero AT his primary role's working level? Below it, training the primary is the immediate good action and
// the secondary role waits (the first cut let secondaries starve slayers of Melee: 1.8 average at game end).
export function botRoleReady(
  input: TheInputAComputerRealmPlansFrom,
  c: AHeroOfSkills,
  role: string | null | undefined,
) {
  const s = theSkillsOf(c);
  const theRoles = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.specialistsRoleWork;
  switch (role) {
    case 'slayer':
      return (
        (Number(s.melee) || 0) >= theRoles.theLevelOfMeleeOrArcheryFromWhichASlayerIsReady ||
        (Number(s.archery) || 0) >= theRoles.theLevelOfMeleeOrArcheryFromWhichASlayerIsReady
      );
    case 'scholar':
      return theSageAScholarCountsAt(input, c) >= theSageLevelFromWhichTheRealmsScholarResearches(input);
    case 'spy':
      return theSkillASpecialistCountsAt(input, c, 'spy') >= theRoles.theSpySkillFromWhichASpyHasWork;
    case 'thief':
      return theSkillASpecialistCountsAt(input, c, 'thief') >= theRoles.theThiefSkillFromWhichAThiefHasWork;
    case 'scout':
      return true;
    case 'mage': {
      const [s1] = botMageSchools(c);
      return (Number(s[s1]) || 0) >= theRoles.theLevelOfAMagesFirstSchoolBeforeTheTwoRiseTogether;
    }
  }
  return true;
}
/** An order a hero's secondary role gave, marked so (`_role2`, which the order's schema doesn't name). */
function theSecondRoleMarked(o: { readonly action: string; _role2?: string }, r2: string): void {
  o._role2 = r2;
}
export function botSpecialistOrders(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  pre: readonly AnOrderAsThePassesReadIt[],
  role: string | null | undefined,
  L: ABotRealmsLedger | null | undefined,
) {
  const w = botRoleWork(input, c, pre, role, L);
  if (w) return w;
  const r2 = c._botRole2;
  if (r2 && r2 !== role && botRoleReady(input, c, role)) {
    const w2 = botRoleWork(input, c, pre, r2, L);
    if (w2) {
      w2.forEach((o) => {
        if (o && !pre.includes(o)) theSecondRoleMarked(o, r2);
      });
      return w2;
    }
  }
  return botRoleTrain(input, c, pre, role);
}
// DEFENDER POST — the owned land province whose Defend zone covers the most owned tax not already
// covered (`covered`: provinces a field host stands on plus earlier defenders' zones). Sticky: the
// current post is kept while it scores well against the best. Returns {X,d,sc} or null.
export function botDefenderPost(input: TheInputAComputerRealmPlansFrom, c: Character, covered: ReadonlySet<number>) {
  const pi = input.seat;
  const P = theProvincesItsViewLists(input)[c.location];
  if (!P) return null;
  const home = botHomeId(input);
  const theDefenders = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.specialistsDefenders;
  const armed = theUnitsWithGapsOf(c).length > 0;
  // its own land, its land, tax and levies, as its view lists them (B-17bq, R-043)
  const owned = input
    .view()
    .provinces.filter((p) => whetherTheProvinceIsItsOwnAsItsViewShows(input, p) && p.terrain !== 'sea');
  const val = (q: ProvinceAsSeen) =>
    (q.tax ?? 0) +
    (q.id === home ? theDefenders.theWorthOfTheCapitalToADefendersPost : 0) +
    (botIsEdge(input, q) ? theDefenders.theWorthOfAFrontierProvinceToADefendersPost : 0);
  const cover = (X: ProvinceAsSeen) => {
    let sc = 0;
    botZoneOf(input, X).forEach((q) => {
      // its own land as `owned` above, and an ally's its watch rides out to (R-277)
      if (aProvinceItsWatchAnswers(input, q) && q.terrain !== 'sea' && !covered.has(q.id)) sc += val(q);
    });
    return sc;
  };
  const raise = (X: ProvinceAsSeen) =>
    theArmyTypesOf(X).some((t) => !/garrison/i.test(t) && !BOT_NAVAL_TYPES.has(t))
      ? armed
        ? theDefenders.theWorthOfARaisingPlaceToAnArmedDefender
        : theDefenders.theWorthOfARaisingPlaceToAnUnarmedDefender
      : 0; // an unarmed defender needs somewhere to raise a column
  const plainDef = armed ? botBattleForce(input, c, null, 'plain', { defending: true }) : 0;
  const ground = (X: ProvinceAsSeen) =>
    armed && plainDef > 0
      ? (botBattleForce(input, c, null, X.terrain ?? '', { defending: true }) / plainDef - 1) *
        theDefenders.theWorthOfTheShareByWhichAProvincesGroundRaisesADefendersForce
      : 0; // Sept 2026: hold ground where our troops fight best
  let best: { readonly X: ProvinceAsSeen; readonly d: number; readonly sc: number } | null = null;
  for (const X of owned) {
    const d = X.id === P.id ? 0 : botPathLen(input, pi, P, X.id, !armed);
    if (d == null) continue;
    const sc = cover(X) + raise(X) + ground(X) - d * theDefenders.whatEachStepAwayTakesOffADefendersPost;
    if (!best || sc > best.sc) best = { X, d, sc };
  }
  if (best && c._botPost != null && c._botPost !== best.X.id) {
    const cur = owned.find((x) => x.id === c._botPost);
    if (cur) {
      const d = cur.id === P.id ? 0 : botPathLen(input, pi, P, cur.id, !armed);
      const sc =
        cover(cur) +
        raise(cur) +
        ground(cur) -
        (d == null ? 99 : d * theDefenders.whatEachStepAwayTakesOffADefendersPost);
      if (d != null && sc >= best.sc * theDefenders.theShareOfTheBestPostsWorthWhichKeepsADefenderAtHisPost)
        best = { X: cur, d, sc };
    }
  }
  return best;
}
/** The unit types a province raises, where the code reads them as if they may be missing. */
function theArmyTypesOf(X: Pick<Province, 'armyTypes'> | Pick<ProvinceAsSeen, 'armyTypes'>): readonly string[] {
  return asItsGuardReadsIt(X.armyTypes) ?? [];
}
// DEFENDER ORDERS — hire, walk to the post (if not there), ONE Defend, recruit to self at an owned post,
// then the useful tail: Bless / Illusory Terrain / Resurrect (and Oratory while a hostile host is near), cross-training with anyone standing here, else Tactical drill / the best skill to raise.
export function botDefenderOrders(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  pre: readonly AnOrderAsThePassesReadIt[],
  post:
    | { readonly X: { readonly id: number; readonly name?: string | null | undefined }; readonly d: number }
    | null
    | undefined,
  L: ABotRealmsLedger | null | undefined,
) {
  const pi = input.seat;
  // where he stands and the land about him, as the realm's view lists them (R-043)
  const theView = input.view();
  const P = theView.provinces[c.location];
  if (!P) return null;
  const theDefenders = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.specialistsDefenders;
  const armed = theUnitsWithGapsOf(c).length > 0;
  const out = [...pre];
  let here: AProvinceTheBotsNameByItsIdAndPlace = P;
  if (post && post.d > 0) {
    const reach = Math.min(
      theDefenders.theMostStepsADefenderWalksToHisPostInASeason,
      armed ? botLandReach(input, c) || 1 : THE_ORDERS_A_HERO_GIVES_IN_A_SEASON, // the walk of a hero with no troops: the season's orders
    );
    const path =
      botPathDirs(
        input,
        pi,
        P,
        post.X.id,
        Math.min(reach, Math.max(0, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 1 - out.length)),
        !armed,
      ) ?? [];
    for (const d of path) {
      const N = botTheNeighbourOnTheMap(input, here, theWayOnThePath(d));
      if (!N) break;
      out.push(aMoveOrderOnThePath(d, 'Take post at ' + (post.X.name ?? '')));
      here = N;
    }
  }
  // Sept 2026: at his post with no hostile host near, a defender first rides one hex to an owned
  // province holding a surplus of garrison units, takes the surplus up and returns — the Defend then comes later than the
  // usual first/second phase (judgement call: only when nothing threatens).
  if (
    post?.d === 0 &&
    here.id === P.id &&
    out.length <= THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 4 &&
    !botNearbyThreat(input, c)
  ) {
    for (let i = 0; i < 6; i++) {
      const theNext = botTheNeighbourOnTheMap(input, P, i);
      const N = theNext ? theView.provinces[theNext.id] : undefined;
      // its own land and its own garrison, as its view lists them (B-17bq, R-043)
      if (
        !whetherTheProvinceIsItsOwnAsItsViewShows(input, N) ||
        N.terrain === 'sea' ||
        (N.garrison ?? []).length <= theDefenders.theGarrisonUnitsAnOwnedNeighbourMustHoldAboveForADefenderToGatherThem
      )
        continue;
      const po = botPickupOrder(input, c, N);
      if (po) {
        out.push(botMoveOrder(i, 'Gather the garrison of ' + (N.name ?? '')));
        out.push(po);
        out.push(botMoveOrder(5 - i, 'Return to the post'));
        break;
      }
    }
  }
  if (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
    out.push(aPaddingOrder(input, 'hold-the-post', { ...BOT_DEFEND_ORDER }));
  if (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON && here.id === P.id) {
    const po = botPickupOrder(input, c, P);
    if (po) out.push(po);
  } // review II A2: the post's surplus garrison joins the defender
  if (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON && here.id === P.id && armed) {
    const mo = botMasteryPre(input, c, P, { holding: true, threat: botNearbyThreat(input, c) });
    if (mo) out.push(mo);
  } // review II A7: a Tactical-7 defender lays a Feigned Retreat
  // its own post from its view (B-17bq)
  if (
    here.id === P.id &&
    whetherTheProvinceIsItsOwnAsItsViewShows(input, P) &&
    L &&
    out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON
  ) {
    const toks = botFieldRecruitTokens(input, c, P, L).filter((t) => !BOT_SEA_ALL.has(t.split('|')[0] ?? ''));
    const ro = botRecruitOrder(toks, null);
    if (ro) out.push(ro);
  }
  if (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON && here.id === P.id) {
    const threat = botNearbyThreat(input, c);
    const casts = botCastPlan(input, c, P, {
      max: theDefenders.theMostCastsADefenderGives,
      fighting: threat && armed ? c : null,
      threat,
    }).filter((o) =>
      [
        theNameOfTheSpell('bless-province'),
        theNameOfTheSpell('illusory-terrain'),
        theNameOfTheSpell('resurrect'),
        theNameOfTheSpell('oratory'),
        theNameOfTheSpell('curse'),
        theNameOfTheSpell('psychic-blast'),
        theNameOfTheSpell('telekinetic-storm'),
      ].includes(o.target),
    );
    casts.forEach((o) => {
      if (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) out.push(o);
    });
  }
  const land = theUnitsWithGapsOf(c).filter((a) => a && !BOT_SEA_ALL.has(a.type) && !a._isSkeletal).length;
  const sk =
    (botCrossTrainSkill(input, c) ?? '') ||
    (land >= theDefenders.theLandUnitsFromWhichADefenderDrillsTactical ? 'tactical' : '') ||
    (botPracticeSkill(c) ?? '') ||
    'tactical';
  const pr =
    sk === 'sage' && (Number(theSkillsOf(c).sage) || 0) >= theDefenders.theSageLevelFromWhichADefenderResearches
      ? { action: 'research', target: '', extra: '', desc: 'Research' }
      : { action: 'practice', target: sk, extra: '', desc: 'Practice ' + theLabelOf(sk) };
  while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) out.push({ ...pr });
  return out.slice(0, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON);
}
/** A step of a path botPathDirs found, whose steps may hold a gap, as the neighbour's read takes it: a gap reads no
 *  way (`BOT_OFF_EVEN[undefined]`, as `-1` does), which the neighbour's read of it throws for. */
function theWayOnThePath(d: number | undefined): number {
  return d ?? -1;
}
// Filling a character's five phases: botFillOrders and its practice fallback are in bots/spellcraft.ts; the drill, the
// role skill, the contact tests, botMoveOrder, the pathing (botPathDirs, botPathLen) and the frontier (botIsEdge,
// botFrontierTarget) in bots/strategy.ts.
// HOME THREAT — the strongest at-war enemy host standing near the capital (a human
// massing on the border). {force, provId} or null.
export function botHomeThreat(input: TheInputAComputerRealmPlansFrom) {
  const pi = input.seat;
  const hid = botHomeId(input);
  const H = hid != null ? theProvincesItsViewLists(input)[hid] : null;
  if (!H) return null;
  let best: { readonly force: number; readonly provId: number } | null = null;
  // only a host it sees, as its view shows it (B-17cg, R-043)
  for (const e of botTheHeroesItSeesAsItsViewShowsThem(input, pi)) {
    if (!(
      e.player != null &&
      e.player !== pi &&
      botRelationRaw(input, pi, e.player) === THE_STATES_TWO_REALMS_STAND_IN.atWar
    ))
      continue;
    if (!whetherAHeroItSeesLeadsCompanies(input, e)) continue; // his host as its report's band shows it (R-043)
    const P = theProvincesItsViewLists(input)[e.location];
    if (
      !P ||
      hexDistP(P, H, theMapsColumnsAndRows(input).cols) >
        THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.specialistsDefenders.theHexesFromTheCapitalWithinWhichAnEnemyHostIsAHomeThreat
    )
      continue;
    const f = botForceStrength(theCompaniesOfAHostAsTheRealmSeesThem(input, pi, e)); // as its report shows them (B-17bv)
    if (!best || f > best.force) best = { force: f, provId: P.id };
  }
  return best;
}
// THE HOSTS BESIDE A TARGET THAT RIDE TO ITS DEFENCE (bot improvements, 2026-11): a general on Defend rides into a neighbouring province of his realm when it is
// attacked, so the hosts of N's owner the realm can see (or saw lately) beside N count in N's defence, as players count
// them. A host pinned by our flood cannot ride; one standing in `fromId` (where we attack from) is fought there.
// N's owner is its holder on the realm's map (R-043): the hosts of the realm the report last gave it to.
export function botHostsBesideATargetThatRideToItsDefence(
  input: TheInputAComputerRealmPlansFrom,
  N: AProvinceTheBotsNameByItsIdAndPlace,
  fromId: number,
  pins: ReadonlyMap<number, number>,
): { force: number; units: number } {
  const pi = input.seat;
  let force = 0,
    units = 0;
  const owner = botMapAsKnown(input, pi)[N.id]?.owner;
  if (owner == null || owner === pi) return { force, units };
  for (let j = 0; j < 6; j++) {
    const K = botTheNeighbourOnTheMap(input, N, j);
    if (!K || K.id === fromId || pins.has(K.id)) continue;
    for (const e of botVisibleCharsIn(input, pi, K)) {
      if (e.player !== owner || !theUnitsWithGapsOf(e).length) continue;
      // a seen host's companies, their force and count, as the report shows them (B-17bv)
      const itsCompanies = theCompaniesOfAHostAsTheRealmSeesThem(input, pi, e);
      force += botEffForce(input, e, itsCompanies, pi);
      units += itsCompanies.length;
    }
    const r = botRememberedHostAt(input, K.id, owner); // the owner's alone: another realm's host does not ride in
    force += r.strength;
    units += r.units;
  }
  return { force, units };
}
/** The best target of a scan: its way, its score, the province, and the strength defending it. */
interface AScansBest {
  readonly dirIdx: number;
  readonly score: number;
  readonly N: AProvinceTheBotsNameByItsIdAndPlace;
  /** The province's land as the realm's map shows it. */
  readonly terrain: string;
  readonly targetStr: number;
}
// TARGET SCAN — from province P with a column of strength myStr: the best winnable adjacent target
// (attack an at-war enemy province, take unowned land, hunt enemy leaders, put to sea), the strongest
// at-war enemy host on the doorstep, and the neighbouring valuable province most in need of help.
// Each province is read off the realm's map (R-043): its land and holder as the report last gave them; a province
// the realm has never seen is no target.
export function botScanTargets(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  P: AProvinceTheBotsNameByItsIdAndPlace,
  myStr: number,
  T: TheWeightsAMarchReads,
  visited: ReadonlySet<number> | null | undefined,
) {
  const pi = input.seat;
  const margin = botMarginFor(input, c, T);
  const theMarch = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.specialistsHostsMarch;
  // `myStr` is the column's plain-ground battle force (possibly discounted for fights already
  // chained this turn); re-project it onto each target's terrain so a mountain front line is read
  // honestly.
  const plainStr = botBattleForce(input, c, null, 'plain', undefined);
  const k = plainStr > 0 ? myStr / plainStr : 1;
  const strIn = (t: string) => botBattleForce(input, c, null, t, undefined) * k;
  let best: AScansBest | null = null,
    reinforce: { readonly dirIdx: number; readonly need: number } | null = null,
    maxThreat = 0,
    threatDir = -1,
    theWaitsScore: number | null = null, // the best target it waits for word of (B-50k)
    theKingIsStronger = false; // word told it of a king beside it whom this host can't beat (B-50k)
  const _pins = botPins(input);
  const theMap = botMapAsKnown(input, pi);
  for (let i = 0; i < 6; i++) {
    const N = botTheNeighbourOnTheMap(input, P, i);
    if (!N) continue;
    // the doorstep threat is what the realm can SEE next door — a hex bordering our land shows
    // terrain and ownership, never the column standing on it.
    let enemyForceInN = 0;
    for (const e of botVisibleCharsIn(input, pi, N)) {
      if (
        e.player != null &&
        e.player !== pi &&
        botRelationRaw(input, pi, e.player) === THE_STATES_TWO_REALMS_STAND_IN.atWar
      )
        enemyForceInN += botEffForce(input, e, theCompaniesOfAHostAsTheRealmSeesThem(input, pi, e), pi); // as its report shows (B-17bv)
    }
    if (enemyForceInN > maxThreat) {
      maxThreat = enemyForceInN;
      threatDir = i;
    }
    if (visited?.has(N.id)) continue;
    const onTheMap = theMap[N.id];
    if (onTheMap?.terrain == null) continue; // never seen: a blank on the realm's map is no target
    const terrain = onTheMap.terrain,
      owner = onTheMap.owner;
    if (_pins.has(N.id)) continue; // 2026-09-29: flooded this Spring by our own mage — sea all year
    if (terrain === 'sea' && botSeaCap(c.armies, c) === 'land') continue; // no shipping — can't put to sea
    if (terrain !== 'sea' && botFleetOnly(c.armies)) continue; // 2026-09-28: bare hulls cannot step ashore
    if (owner === pi) {
      if (botIsValuable(input, N)) {
        const need = botDefenceNeed(input, N);
        if (need > 0 && (!reinforce || need > reinforce.need)) reinforce = { dirIdx: i, need };
      }
      continue;
    }
    if (owner != null && botRelationRaw(input, pi, owner) === THE_STATES_TWO_REALMS_STAND_IN.allied) continue; // an ally's land is not a target
    // R-250: a host of a realm at peace with ours that the realm sees standing there would turn the column back
    if (
      botVisibleCharsIn(input, pi, N).some(
        (e) =>
          e.player != null &&
          e.player !== pi &&
          botRelationRaw(input, pi, e.player) === THE_STATES_TWO_REALMS_STAND_IN.neutral &&
          theCompaniesOfAHostAsTheRealmSeesThem(input, pi, e).length > 0,
      )
    )
      continue;
    let targetStr: number,
      enemyTarget = false;
    const ec = botEnemyChars(input, N);
    if (owner == null) {
      targetStr = botTargetDefence(input, N) + ec.force * BOT_DEF_BONUS;
    } else {
      if (botRelationRaw(input, pi, owner) !== THE_STATES_TWO_REALMS_STAND_IN.atWar) continue;
      targetStr = botTargetDefence(input, N);
      enemyTarget = true;
    }
    const rem = enemyTarget ? botRememberedHostAt(input, N.id) : { units: 0, strength: 0 };
    targetStr += rem.strength * BOT_DEF_BONUS; // Sept 2026: a host seen here lately may still be here
    const ride = enemyTarget
      ? botHostsBesideATargetThatRideToItsDefence(input, N, P.id, _pins)
      : { force: 0, units: 0 };
    targetStr += ride.force * BOT_DEF_BONUS; // 2026-11: the owner's hosts beside it ride in
    let effMargin = ec.hasKing ? margin * theMarch.theShareOfTheMarginAHostFacesWhenTheFoeHasAKing : margin;
    effMargin = botHostMargin(effMargin, ec.units + rem.units + ride.units); // 1.5–2× against a general
    if (theForceThatWasBeatenThereLastTurn(input, N) > 0) effMargin = Math.max(effMargin, 1); // even odds at the least (B-50g)
    // (its own host smites the holder, where its realm's creed does: B-09d, R-290; and wins the beasts of Creature
    // country no realm holds over, where its creed does: B-09i, R-353)
    if (
      targetStr > 0 &&
      strIn(terrain) *
        theSmitingAsTheComputerRealmKnowsIt(input, pi, owner) *
        theBeastsAreYoursAsTheComputerRealmKnowsIt(input, N) <
        targetStr * effMargin
    ) {
      theKingIsStronger ||= hasItWordOfAKingIn(input, N.id);
      continue;
    }
    const terrainEdge =
      plainStr > 0
        ? (strIn(terrain) / (plainStr * k) - 1) * theMarch.theWorthOfTheShareByWhichATargetsGroundRaisesAHostsForce
        : 0; // fight where OUR troops stand tallest
    // a winnable enemy HOST is the prize — the bigger the stack we can smash, the better.
    // 2026-09-12: an ally's enemy is the enemy to press — a shared front ends the war sooner.
    // Sept 2026 (Toby: avoid stronger armies): a province standing beside an enemy host we could not beat is a trap
    let trap = 0;
    if (enemyTarget) {
      for (let j = 0; j < 6; j++) {
        const K = botTheNeighbourOnTheMap(input, N, j);
        if (!K || theMap[K.id]?.terrain === 'sea' || K.id === P.id || _pins.has(K.id)) continue;
        const kc = botEnemyChars(input, K);
        /* a pinned host cannot come to its neighbour's aid */ const kr = botRememberedHostAt(input, K.id);
        const f = kc.force + kr.strength;
        if (f > 0 && strIn(terrain) < f * theMarch.theTimesAHostBesideATargetsStrengthTheColumnMustReachToAvoidATrap) {
          trap = -theMarch.whatATargetBesideAnUnbeatableHostTakesOffItsScore;
          break;
        }
      }
    }
    let score =
      botTheWealthItKnowsOf(input, N) * T.taxScoreWeight - // as last seen (B-17cb)
      targetStr +
      (enemyTarget ? T.rivalBias : 0) +
      ec.value +
      ec.units * theMarch.theWorthOfEachUnitATargetsDefendersLead +
      terrainEdge +
      (ec.units > 0 ? T.rivalBias : 0) +
      trap +
      (enemyTarget && botAllyNear(input, N)
        ? T.rivalBias / theMarch.theNumberTheRivalBiasIsDividedByWhenAnAllyIsNearATarget
        : 0); // Sept 2026 (R7): press the front an ally is already on
    if (terrain === 'sea') {
      score -= c._botRole === 'admiral' ? 0 : theMarch.whatSeaTakesOffATargetsScoreForAHostThatIsNotAnAdmirals; // sea is the ADMIRAL's front; others claim it only when land is exhausted
      if (botIsLoadedFleet(c.armies))
        for (let j = 0; j < 6; j++) {
          const K = botTheNeighbourOnTheMap(input, N, j);
          const shore = K ? theMap[K.id] : undefined;
          if (
            shore?.terrain != null &&
            shore.terrain !== 'sea' &&
            shore.owner != null &&
            shore.owner !== pi &&
            botRelationRaw(input, pi, shore.owner) === THE_STATES_TWO_REALMS_STAND_IN.atWar
          ) {
            score +=
              theMarch.theWorthOfASeaTargetBesideAnEnemyShoreToALoadedFleet +
              T.rivalBias * theMarch.theTimesTheRivalBiasASeaTargetBesideAnEnemyShoreAdds;
            break;
          }
        }
    }
    if (doesItWaitForWordOfTheKingIn(input, N.id)) theWaitsScore = Math.max(theWaitsScore ?? score, score);
    else if (!best || score > best.score) best = { dirIdx: i, score, N, terrain, targetStr };
  }
  /** Whether the target it would choose is a king it waits for word of. */
  const itWaitsForWordOfAKing = theWaitsScore !== null && (!best || theWaitsScore > best.score);
  return { best, reinforce, maxThreat, threatDir, itWaitsForWordOfAKing, theKingIsStronger };
}
// CHAINED HOPS — continue a march from a predicted position: attack the next winnable neighbour,
// else walk toward the frontier. Strength is discounted for each fight fought (losses) and each
// extra hop that fights demands a stiffer margin; at most three (BOT_MAX_FIGHTS) per turn are chained.
// The weights of the seat in play, `tuning` (B-17s).
export const BOT_MAX_FIGHTS = (): number =>
  THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.tuning.theFightsAHostChainsInATurnBeforeItTakesOnlyUnguardedGround;
export function botChainHops(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  startProv: AProvinceTheBotsNameByItsIdAndPlace | null | undefined,
  myStr: number,
  T: TheWeightsAMarchReads,
  hopsLeft: number,
  visited: Set<number>,
  fights: number | null | undefined,
) {
  const pi = input.seat;
  const moves: PhaseOrder[] = [];
  const theMarch = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.specialistsHostsMarch;
  let cur = startProv,
    str = myStr,
    fought = Number(fights) || 0;
  while (hopsLeft > 0 && cur) {
    const scan = botScanTargets(
      input,
      c,
      cur,
      str / (fought ? theMarch.theFactorEachFightFoughtDividesAHostsStrengthBy : 1),
      T,
      visited,
    );
    if (scan.best && str === 0 && scan.best.targetStr > 0) scan.best = null; // exhausted host: no third fight
    if (scan.best) {
      moves.push(botMoveOrder(scan.best.dirIdx, scan.best.targetStr > 0 ? 'Attack' : 'Advance'));
      visited.add(scan.best.N.id);
      cur = scan.best.N;
      hopsLeft--;
      if (scan.best.targetStr > 0) {
        str *= theMarch.theShareOfAHostsStrengthLeftAfterAFight;
        fought++;
        if (fought >= BOT_MAX_FIGHTS()) str = 0;
      } // 2026-09-29 (Toby: attack more than one enemy province a year): three fights a year (was two), then only unguarded ground — every hop is used
      continue;
    }
    const ft = botFrontierTarget(input, cur);
    if (ft == null) break;
    const path = botPathDirs(input, pi, cur, ft, hopsLeft);
    if (!path?.length) break;
    for (const d of path) {
      const N = botTheNeighbourOnTheMap(input, cur, theWayOnThePath(d));
      if (!N) break;
      moves.push(aMoveOrderOnThePath(d, 'Advance to frontier'));
      visited.add(N.id);
      cur = N;
      hopsLeft--;
    }
  }
  return moves;
}
// DISTANT STRIKE: BFS through the bot's own (and allied) land a long way from P for the staging
// province whose winnable neighbour scores best (tax, weakness, rival bias, minus each hop of
// marching). Returns the move list: the path as far as this turn's hops allow, then — if a hop
// remains on arrival — the attack itself and any chained follow-ups. null when nothing winnable
// exists in reach.
export function botDistantStrike(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  where: AProvinceTheBotsNameByItsIdAndPlace,
  myStr: number,
  T: TheWeightsAMarchReads,
  maxHops: number,
) {
  const pi = input.seat;
  if (maxHops <= 0) return null;
  const P = where; // the province he stands in, as the realm's view lists it; the walk reads the view's map (R-043)
  const _pins = botPins(input);
  const margin = botMarginFor(input, c, T);
  const theMarch = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.specialistsHostsMarch;
  const plainStr = botBattleForce(input, c, null, 'plain', undefined);
  const k = plainStr > 0 ? myStr / plainStr : 1;
  const strIn = (t: string) => botBattleForce(input, c, null, t, undefined) * k;
  // A target beyond the staging province is weighed by the realm's own map (R-043): its land and its holder as the
  // report last gave them, so a province that changed hands since the realm last saw it is weighed as it was then.
  const theMap = botMapAsKnown(input, pi);
  const seen = new Set([P.id]);
  let q = [P],
    depth = 0,
    best: { readonly id: number; readonly sc: number } | null = null;
  while (q.length && depth < theMarch.theMostStepsAStrikeLooksAcrossForAStagingProvince) {
    const next: AProvinceTheBotsNameByItsIdAndPlace[] = [];
    depth++;
    for (const cur of q) {
      for (let i = 0; i < 6; i++) {
        const N = botTheNeighbourOnTheMap(input, cur, i);
        if (!N || seen.has(N.id) || !botPassable(input, pi, N)) continue;
        seen.add(N.id);
        next.push(N);
        // does N border something we can take?
        let sc: number | null = null;
        for (let j = 0; j < 6; j++) {
          const X = botTheNeighbourOnTheMap(input, N, j);
          // a staging province may be an ALLY's, whose far side is two hops past our own border and
          // may never have been seen. Unmapped ground is not a target.
          if (!X || !botKnows(input, X.id) || doesItWaitForWordOfTheKingIn(input, X.id)) continue;
          const theLand = theMap[X.id]?.terrain ?? null,
            theHolder = theMap[X.id]?.owner ?? null;
          if (theLand == null || theLand === 'sea' || theHolder === pi) continue;
          if (theHolder != null && botRelationRaw(input, pi, theHolder) !== THE_STATES_TWO_REALMS_STAND_IN.atWar)
            continue;
          const ec = botEnemyChars(input, X);
          let tStr: number,
            enemyTarget = false;
          if (theHolder == null) tStr = botTargetDefence(input, X) + ec.force * BOT_DEF_BONUS;
          else {
            tStr = botTargetDefence(input, X);
            enemyTarget = true;
          }
          const rem = enemyTarget ? botRememberedHostAt(input, X.id) : { units: 0, strength: 0 };
          tStr += rem.strength * BOT_DEF_BONUS;
          const ride = enemyTarget
            ? botHostsBesideATargetThatRideToItsDefence(input, X, N.id, _pins)
            : { force: 0, units: 0 };
          tStr += ride.force * BOT_DEF_BONUS; // 2026-11: the owner's hosts beside it ride in
          let effMargin = ec.hasKing ? margin * theMarch.theShareOfTheMarginAHostFacesWhenTheFoeHasAKing : margin;
          effMargin = botHostMargin(effMargin, ec.units + rem.units + ride.units);
          if (
            tStr > 0 &&
            strIn(theLand) *
              theSmitingAsTheComputerRealmKnowsIt(input, pi, theHolder) *
              theBeastsAreYoursAsTheComputerRealmKnowsIt(input, X) <
              tStr * effMargin
          )
            continue;
          const terrainEdge =
            plainStr > 0
              ? (strIn(theLand) / (plainStr * k) - 1) *
                theMarch.theWorthOfTheShareByWhichATargetsGroundRaisesAHostsForce
              : 0;
          // its wealth as the realm's picture of it holds it, seen now or as last seen (B-17cb)
          const v =
            botTheWealthItKnowsOf(input, X) * T.taxScoreWeight -
            tStr +
            (enemyTarget ? T.rivalBias : 0) +
            ec.value +
            ec.units * theMarch.theWorthOfEachUnitATargetsDefendersLead -
            depth * theMarch.whatEachStepOfMarchingTakesOffAStrikesTarget +
            terrainEdge +
            (ec.units > 0 ? T.rivalBias : 0) +
            (enemyTarget && botAllyNear(input, X)
              ? T.rivalBias / theMarch.theNumberTheRivalBiasIsDividedByWhenAnAllyIsNearATarget
              : 0);
          if (sc == null || v > sc) sc = v;
        }
        if (sc != null && (!best || sc > best.sc)) best = { id: N.id, sc };
      }
    }
    q = next;
  }
  if (!best) return null;
  const path = botPathDirs(input, pi, P, best.id, 99, false);
  if (!path?.length) return null;
  const moves: PhaseOrder[] = [];
  let cur = P;
  const visited = new Set([P.id]);
  for (const d of path) {
    if (moves.length >= maxHops) break;
    const N = botTheNeighbourOnTheMap(input, cur, theWayOnThePath(d));
    if (!N) break;
    moves.push(aMoveOrderOnThePath(d, 'March on ' + theNameItsViewOrMemoryGives(input, best.id)));
    visited.add(N.id);
    cur = N;
  }
  if (cur.id === best.id && moves.length < maxHops)
    moves.push(...botChainHops(input, c, cur, myStr, T, maxHops - moves.length, visited, 0));
  return moves.length ? { moves, stageId: best.id } : null;
}
