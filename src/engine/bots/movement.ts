import type { ProvinceAsSeen } from '../sight/what-each-realm-may-see-of-the-world.ts';
import {
  theCastOfInvisibilityAComputerMageGives,
  theKingAComputerMageHidesWithInvisibility,
} from './the-king-a-computer-mage-hides-with-invisibility.ts';
import { invisibilityWouldHideTheHeroNow } from '../rules-on-plain-values/whether-a-heros-invisibility-hides-him-now.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { theNightAttackOnceTheMarchIsPlanned } from './the-night-attack-an-evil-king-gives-for-his-first-step-into-land-he-attacks.ts';
import {
  itsLoneHeroesBlightItsPoorLand,
  theBlightsAHeroGoesToLay,
  theGoldForItsBlightsIsKeptBack,
} from './the-poor-land-an-undead-realms-lone-heroes-go-to-blight.ts';
import { theDeadAreBroughtToTheKing } from './the-skeletal-companies-an-undead-realms-heroes-bring-to-their-king.ts';
import { theBattlesItsHeroesLedIn } from '../world/the-news-the-world-keeps-of-each-battle-between-two-realms.ts';
import { theStepsAlongTheLeyItsHeroesTookIn } from '../world/the-steps-along-the-ley-a-realms-heroes-took-in-the-turn-just-played.ts';
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { THE_RACE_A_COMPANY_OR_PROVINCE_OF_NO_RACE_READS_AS } from '../../content/kingdoms-call-data.ts';
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { unitBaseStrength } from '../rules-on-plain-values/unit-types-and-base-strength.ts';
import { getFlyCapability } from '../rules-on-plain-values/units-that-fly-sail-or-can-be-carried-through-the-air.ts';
import {
  theDiscoveriesTheLoremastersBoardListedOfARival,
  BOT_AERIAL_TYPES,
  BOT_CARRIER_TYPES,
  BOT_HEX_DIRS,
  BOT_SEA_ALL,
  botBattleForce,
  botForceStrength,
  botMapAsKnown,
  botNoteLand,
  botTargetDefence,
  botTuning,
  botTurnCache,
  botVisibleCharsIn,
  botTheCapitalOfAsItsMapShows,
  botTheHolderAsItsMapShows,
  doesItWaitForWordOfTheKingIn,
} from './intel.ts';
import { whetherTheRealmHasConceded } from '../rules-on-plain-values/whether-a-realm-has-conceded.ts';
import { botLairDir, botPlanAssaults } from './war.ts';
import { botPutSpring } from './phase-one.ts';
import {
  itsSitesAreWokenFirst,
  leadsAWildHuntAlone,
  theHuntOfAHeroWithNoHost,
  theRitesOnceTheMarchIsPlanned,
} from './the-rites-of-a-pagan-realm-its-sites-woken-before-its-companies-a-lone-heros-hunt-and-its-mist-for-an-attack.ts';
import { itsLoneHeroesGarrisonItsEmptyLand } from './the-empty-land-a-good-realm-sends-its-lone-heroes-to-garrison.ts';
import {
  theHolyWarOnceTheMarchIsPlanned,
  thePricesOfTheHolyWarAreKeptBack,
  theWayToRecruitOnHolyGround,
} from './the-holy-war-of-a-divine-realm-its-crusade-before-an-attack-its-conquests-consecrated-and-its-companies-raised-on-holy-ground.ts';
import { theGarrisonRaisedBeforeABlight } from './the-blight-a-realm-lays-only-after-the-companies-raised-there.ts';
import {
  theNecromancersRaiseTheDead,
  theWagesOfTheDeadAreKeptBack,
} from './the-dead-the-necromancers-of-an-undead-realm-raise-in-their-spare-phases.ts';
import {
  BOT_FLYING_TYPES,
  BOT_NAVAL_TYPES,
  botAssumedChar,
  botCoastalPorts,
  botTheFleetAProvinceRaisesAsItsViewShows,
  botEnemyDefence,
  botFieldRecruitTokens,
  botFlyerPorts,
  botFrontierTarget,
  botGarrisonOrder,
  botHeroCap,
  botHireBias,
  botHireOrder,
  botHomeId,
  botIsValuable,
  botLandReach,
  botCanAfford,
  botLedger,
  botLiftable,
  botMoveOrder,
  botNearbyThreat,
  botPassable,
  botPathDirs,
  botPathLen,
  botRaiseTargets,
  botRecruitOrder,
  botRoles,
  botCastLimit,
  botSeaReach,
  botSpend,
  botUnderAttack,
  botSchoolLevelTheOrderCounts,
  theHeroesHeCastsAmongIn,
  theSchoolLevelAHeroCastsAtAfterTheseOrders,
} from './strategy.ts';
import {
  botChainHops,
  botDefenderOrders,
  botDefenderPost,
  botDistantStrike,
  botHomeThreat,
  botRoamOrders,
  botRoleWork,
  botScanTargets,
  botSpecialistOrders,
  botSpecialistRoles,
  botZoneOf,
} from './specialists.ts';
import {
  botAirStrike,
  aConsecrationIsPaidFor,
  botConsecrateTarget,
  canItPayForAConsecration,
  botInfiltrateOrders,
  botInfiltrateSchool,
  botItemPre,
  botLairPlan,
  botMasteryPre,
  botNearestOf,
  botOnlySkeletal,
  botOrphanHostOrders,
  botRitePre,
  botRunSlayerSchool,
  botSeaCap,
  botSeaStrike,
  botSetDuelStances,
  botSetVictorsChoices,
  botSignaturePre,
  theEmbargoABotsKingLaysAfterHisBroker,
  botSpareBerths,
  theWordOfAKingABotsKingBuys,
  theLeyABotsHeroTakes,
  theStepToAnAllysLandABotsHeroTakes,
} from './missions.ts';
import {
  theHeroWhoHiresTheBands,
  theOrderThatHiresTheBands,
} from './the-hero-who-hires-the-bands-waiting-at-his-realms-capital.ts';
import {
  hasItWordOfAKingIn,
  howItGetsWordOfTheKingsItsHostsCouldReach,
} from './a-realm-with-brokers-has-word-of-a-rival-king-before-its-hosts-attack-him.ts';
import {
  doesHisHostWaitForTheOther,
  theWayToRaiseTheSecondHost,
} from './the-second-host-a-realm-raises-once-its-king-leads-six-companies.ts';
import { theOrdersOfAHalvedHost } from './the-way-home-of-a-host-that-lost-half-its-companies.ts';
import { theHostThatGuardsItsLand } from './the-land-a-rivals-host-threatens-and-the-host-that-guards-it.ts';
import {
  doesLandComeFirstThisTurn,
  isAHeroSentToBuyLand,
  mayItsHeroesBuyLand,
  theLandTheseHeroesBuy,
} from './the-land-a-realm-buys-by-trade-pact-before-it-raises-companies.ts';
import {
  botBeatableLairIn,
  botCastPlan,
  botFillOrders,
  botHuntTarget,
  botOffensiveMagic,
  botPathAny,
  botPathLenAny,
  botPlannedAttackTarget,
  botPracticeFallback,
  botRaidTarget,
} from './spellcraft.ts';
import { theNameOfTheSpell } from './the-name-of-a-spell-by-its-slug.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import type { PhaseOrder } from '../../schemas/orders-a-realm-submits.ts';
import type { Army, Character, Province } from '../../schemas/saved-game-state.ts';
import type {
  TheInputAComputerRealmPlansFrom,
  TheInputsOfTheComputerRealmsBySeat,
} from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import type { ABotRealmsRoles } from './intel.ts';
import { THE_ORDERS_A_HERO_GIVES_IN_A_SEASON } from '../rules-on-plain-values/the-orders-a-hero-gives-in-a-season-and-the-hit-points-he-has-when-his-maximum-is-not-written.ts';

import {
  THE_WEIGHTS_OF_THE_SEAT_IN_PLAY,
  eachComputerRealmPlansFromItsInputInItsSeat,
} from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import {
  aCopyOfAnOrderKeepingItsPaddingKind,
  aPaddingOrder,
} from './the-bots-record-of-their-choices-per-realm-per-turn-kept-outside-the-save.ts';
import {
  botBelievedOwner,
  botRelationRaw,
  botTheGarrisonAsItsViewListsIt,
  botTheNeighbourOnTheMap,
  theProvinceAsTheRealmSeesItNow,
  whetherTheProvinceIsItsOwnAsItsViewShows,
} from './intel.ts';
import type { AProvinceTheBotsNameByItsIdAndPlace } from './intel.ts';
import { botAtWar, whetherAPurchaseLeavesTheWagesPaid } from './strategy.ts';
/** R-043: the provinces as the realm's view lists them, each with what its report shows of it. */
function theProvincesItsViewLists(input: TheInputAComputerRealmPlansFrom): readonly ProvinceAsSeen[] {
  return input.view().provinces;
}
/** A wanderer the realm sees, as its report's list of the heroes it sees shows him: his id, name and place, and the wage
 *  he would ask of it (null: he won't serve it). */
interface AWandererItSees {
  readonly id: number;
  readonly name: string;
  readonly player: null;
  readonly location: number;
  readonly wage: number | null;
}
/** R-043: the wanderers the realm sees, as its report's list of the heroes it sees shows them: serving no realm and no
 *  guard (the report marks none just defeated: the turn's end clears the mark). */
function theWanderersItSees(input: TheInputAComputerRealmPlansFrom): readonly AWandererItSees[] {
  return input
    .view()
    .heroesItSees.flatMap((h) =>
      h.id != null && h.player == null && !h.isNeutralGuard
        ? [{ id: h.id, name: h.name ?? '', player: null, location: h.location, wage: h.hireWage ?? null }]
        : [],
    );
}
/** R-043: the realms as its Diplomacy card lists them, each by its seat with its name (none before it has met it). */
function theRealmsItsViewLists(input: TheInputAComputerRealmPlansFrom): readonly { j: number; name: string }[] {
  return input.view().realms.map((r) => ({ j: r.index, name: r.name ?? '' }));
}

const theFallen = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.movementRaisingTheFallen;
const theCompanions = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.movementCompanions;
const theSplits = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.movementSplitsAndMusters;
const thePreparations = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.movementPreparations;
const theColumns = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.movementReachAndStrength;
const theUnarmed = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.movementWanderersAndWarRoles;

// Its types: each parameter typed as wide as the body's guards, so each guard stays.
/** A phase's order as the passes read a plan: an order, or a gap the plan holds. */
type AnOrderAsThePassesReadIt = PhaseOrder | null | undefined;
/** A duel's forecast (`duelSim`): the odds of a kill and of being felled. */
interface ADuelsForecast {
  readonly win: number;
  readonly felled: number;
}
/** What the turn hands the bots' march: the engine's duel forecast on copies of both heroes, and its unit×terrain
 *  figure. */
interface TheMarchsHooks {
  readonly duelSim?:
    ((hero: Character, foe: Character, rounds: number) => ADuelsForecast | null | undefined) | undefined;
  readonly terrainMult?: ((armyType: string, terrain: string) => unknown) | undefined;
}
/** A hero's skills by name, where the code reads them as if they may be missing. */
type TheSkillsByName = Character['skills'] & Readonly<Partial<Record<string, number>>>;
/** A hero's units, where the code tests the list for a gap. */
function theUnitsWithGapsOf(c: Character): readonly (Army | null | undefined)[] {
  return asItsGuardReadsIt(c.armies) ?? [];
}
/** A province's units it recruits, where the code reads them as if they may be missing. */
function theArmyTypesOf(
  X: Pick<Province, 'armyTypes'> | Pick<ProvinceAsSeen, 'armyTypes'>,
): readonly (string | null | undefined)[] {
  return asItsGuardReadsIt(X.armyTypes) ?? [];
}
/** A hero's skills by name, where the code reads them as if they may be missing. */
function theSkillsOf(c: Character): TheSkillsByName {
  return { ...asItsGuardReadsIt(c.skills) };
}
/** A hero's hit points, where the code reads them as if they may be missing (his most, else 20). */
function theHitPointsOf(c: Character): number {
  return asItsGuardReadsIt(c.hp) ?? c.maxHp;
}
/** A move along a path botPathDirs found, whose steps may hold a gap: a gap reads no way, as `BOT_HEX_DIRS[undefined]`
 *  did (`-1` names none either). */
function aMoveOrderOnThePath(d: number | undefined, desc: string) {
  return botMoveOrder(d ?? -1, desc);
}
/** The province a threat to the capital stands in (botHomeThreat found it there), as its view lists it: one off the
 *  map throws the `TypeError` the read of its neighbours threw. */
function theProvinceOfTheThreat(
  input: TheInputAComputerRealmPlansFrom,
  provId: number,
): AProvinceTheBotsNameByItsIdAndPlace {
  const TP = theProvincesItsViewLists(input)[provId];
  if (!TP) throw new TypeError('no province ' + String(provId) + ' for the threat to the capital');
  return TP;
}

// ══ RAISE THE FALLEN (2026-09-28, a maintainer: bots with white mages resurrect their heroes) ════
// Before any other plan, each body the realm may raise — one of ITS OWN fallen heroes whose death it knows of, any
// other realm's or a wanderer's whose wage it can afford (R-488: his creed part worked out afresh, doubled if the
// realm once slew him, R-486; never one its creed bars, R-490), or its most recently fallen MONARCH (the engine lets
// only his own realm recall him; the regent steps down) — gets the nearest white mage (White 1+, not a general with
// a host, not badly hurt). He walks there through our own / unowned land (a monarch's body lies at the home or the
// richest held province) and casts Resurrect on that body as often as his White allows in the phases left — a
// second cast only matters if the first fizzles (the engine allows one raise per body per turn). A body too far
// to cast on in the same season is walked toward over several years. Richest bodies first: the king, then by skill.
// botRaiseTargets (the bodies this realm may raise) is in bots/strategy.ts; botResurrectErrands, below, sends the mages.
export function botResurrectErrands(
  input: TheInputAComputerRealmPlansFrom,
  all: readonly Character[],
  roles: ABotRealmsRoles,
  assigned: Set<number>,
) {
  const pi = input.seat;
  const targets = botRaiseTargets(input);
  if (!targets.length) return;
  const cache = botTurnCache(input);
  const D = (cache.raiseDiag = cache.raiseDiag ?? []);
  targets.forEach(({ g, loc, theWageHeWouldDraw }) => {
    const X = theProvincesItsViewLists(input)[loc];
    if (!X || X.terrain === 'sea') return;
    // the wages spent so far this turn, these raisings' among them, still leave room for his (R-488)
    if (theWageHeWouldDraw && !botCanAfford(botLedger(input), 0, theWageHeWouldDraw)) return;
    let best: { c: Character; path: (number | undefined)[] } | null = null;
    for (const c of all) {
      if (assigned.has(c.id) || c._isHeir) continue;
      // its items' levels too, and a comrade's aura only where the grave lies beside them both
      const beside = theHeroesHeCastsAmongIn(input, c, X.id);
      if (botSchoolLevelTheOrderCounts(input, c, 'white', undefined, beside) < 1) continue;
      if (roles.leaders.includes(c.id) && theUnitsWithGapsOf(c).length) continue; // a general with a host keeps to the war
      const hp = theHitPointsOf(c);
      if (hp < c.maxHp * theFallen.theShareOfHisMostHitPointsAMageMustHaveToWalkToRaiseTheFallen) continue;
      const P = theProvincesItsViewLists(input)[c.location];
      if (!P) continue;
      const path =
        P.id === X.id ? [] : botPathDirs(input, pi, P, X.id, theFallen.theMostHopsAMageWalksToRaiseTheFallen, true);
      if (!path || path.length > theFallen.theMostHopsAMageWalksToRaiseTheFallen) continue;
      if (!best || path.length < best.path.length) best = { c, path };
    }
    if (!best) {
      D.push({ pi, grave: g.id, monarch: !!g._monarch, mage: null });
      return;
    }
    const c = best.c;
    const mv: AnOrderAsThePassesReadIt[] = [];
    best.path
      .slice(0, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
      .forEach((d) => mv.push(aMoveOrderOnThePath(d, 'To raise ' + String(g.name))));
    if (best.path.length <= THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 1) {
      const theLimit = botCastLimit(input, c, 'white', undefined, theHeroesHeCastsAmongIn(input, c, X.id));
      const casts = Math.min(theLimit, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - mv.length);
      for (let i = 0; i < casts; i++)
        mv.push({
          action: 'cast_spell',
          target: theNameOfTheSpell('resurrect'),
          extra: String(g.id),
          desc: 'Resurrect ' + String(g.name),
        });
    }
    input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, [], mv));
    assigned.add(c.id);
    if (theWageHeWouldDraw) botSpend(botLedger(input), 0, theWageHeWouldDraw); // his wage, counted once (R-488)
    D.push({ pi, grave: g.id, monarch: !!g._monarch, mage: c.id, hops: best.path.length });
  });
}
/** Whether the best target beside the hero's host is a rival king its realm has word of, whom the host can beat:
 *  it isn't kept back to guard the realm's land. */
function mayItAttackAKingItHasWordOf(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  T: ReturnType<typeof botTuning>,
): boolean {
  const P = theProvincesItsViewLists(input)[c.location];
  if (!P) return false;
  const { best } = botScanTargets(input, c, P, botBattleForce(input, c, null, 'plain', undefined), T, new Set([P.id]));
  return best !== null && hasItWordOfAKingIn(input, best.N.id);
}
/** Whether a host sees land it may win from where it stands, or by a march this turn. */
function hasHeAFightAhead(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  P: AProvinceTheBotsNameByItsIdAndPlace,
  T: ReturnType<typeof botTuning>,
): boolean {
  const myStr = botBattleForce(input, c, null, 'plain', undefined);
  const theScan = botScanTargets(input, c, P, myStr, T, new Set([P.id]));
  return theScan.best !== null || botDistantStrike(input, c, P, myStr, T, botLandReach(input, c)) !== null;
}
/** Whether a host could win land of a realm at war with it beside a province. */
function hasHeAFightAtWarFrom(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  E: AProvinceTheBotsNameByItsIdAndPlace,
  T: ReturnType<typeof botTuning>,
): boolean {
  const myStr = botBattleForce(input, c, null, 'plain', undefined);
  const { best } = botScanTargets(input, c, E, myStr, T, new Set([E.id]));
  const theirs = best ? botBelievedOwner(input, best.N) : null;
  return theirs != null && botRelationRaw(input, input.seat, theirs) === THE_STATES_TWO_REALMS_STAND_IN.atWar;
}
/** Whether a hero stepped along the ley last turn and led no battle, as his realm's record of that turn keeps its report
 *  (R-462). */
function didHeStepAlongTheLeyLastTurnAndFightNoBattle(input: TheInputAComputerRealmPlansFrom, c: Character): boolean {
  const realm = input.realm();
  const lastTurn = input.turn - 1;
  return (
    theStepsAlongTheLeyItsHeroesTookIn(realm, lastTurn).some((x) => x.h === c.id) &&
    !theBattlesItsHeroesLedIn(realm, lastTurn).some((x) => x.h === c.id)
  );
}
/** Whether a host and the garrison of its realm's capital together match a force near it. */
function canHeAndItsCapitalMeet(input: TheInputAComputerRealmPlansFrom, c: Character, force: number): boolean {
  const homeId = botHomeId(input);
  const theGarrison = homeId == null ? [] : botTheGarrisonAsItsViewListsIt(input, { id: homeId });
  return botForceStrength(theUnitsWithGapsOf(c)) + botForceStrength(theGarrison) >= force;
}
export function runBotMovement(
  theInputs: TheInputsOfTheComputerRealmsBySeat,
  hooksHanded: TheMarchsHooks | null | undefined,
) {
  const theFirstInput = theInputs.values().next().value;
  const hooks = hooksHanded ?? {};
  if (!theFirstInput) return;
  // every realm's input keeps the turn's cache by the one game's key: the first's serves them all
  if (typeof hooks.terrainMult === 'function') botTurnCache(theFirstInput).terrainMult = hooks.terrainMult; // the engine's unit×terrain figure, for botBattleForce
  eachComputerRealmPlansFromItsInputInItsSeat(theInputs, (input, pi) => {
    if (whetherTheRealmHasConceded(input.realm())) return; // a realm that has conceded leaves the world this turn (R-576)
    const T = botTuning(input, pi); // per-realm overlays (alignment / race)
    botSetDuelStances(input, hooks.duelSim); // Sept 2026 (a maintainer): duel by judgement, not temper
    botSetVictorsChoices(input); // a Good realm's heroes' Victor's Choice
    botNoteLand(input); // expansion-pressure bookkeeping (once per turn)
    const L = botLedger(input),
      roles = botRoles(input);
    const all = input.heroes().filter((c): c is Character => c.alive && c.player === pi && !c._isHeir);
    const chars = all.filter((c) => theUnitsWithGapsOf(c).length > 0);
    const assigned = new Set<number>();
    const homeThreat = botHomeThreat(input);
    // WORD OF A KING: its brokers' price is set aside, or a lone hero sent to spy, before any attack is planned; its
    // admiral may go too (one who leads no company: the choice there), after every other lone hero
    howItGetsWordOfTheKingsItsHostsCouldReach(
      input,
      all.filter((c) => !roles.leaders.includes(c.id) || c._botRole === 'admiral'),
      L,
    ).forEach((theOrders, id) => {
      input.door.writeTheOrdersOf(id, theOrders);
      assigned.add(id);
    });
    const theHosts = chars.filter((c) => !(c.isKing && homeThreat)); // the king's goes home while it is threatened
    // THE GUARD: a realm that buys its land sets one host on Defend by the richest of it near a rival king's host
    const theGuard = mayItsHeroesBuyLand(input)
      ? theHostThatGuardsItsLand(
          input,
          theHosts.filter(
            (c) => c._botRole !== 'admiral' && c._botRole !== 'skygeneral' && !mayItAttackAKingItHasWordOf(input, c, T),
          ),
        )
      : null;
    if (theGuard) assigned.add(theGuard.c.id); // his orders below, once the land and the bands are paid for
    // THE WAY HOME: a host that lost half its companies goes home to raise more, before any march is planned; not
    // the king's, nor the primary host's, while the capital is threatened
    for (const c of theHosts) {
      if (assigned.has(c.id) || c._botRole === 'admiral' || c._botRole === 'skygeneral') continue;
      if (homeThreat && (c.isKing || c.id === roles.primaryId)) continue;
      const theOrders = theOrdersOfAHalvedHost(input, c, L);
      if (!theOrders) continue;
      input.door.writeTheOrdersOf(c.id, theOrders);
      assigned.add(c.id);
    }
    // concentrated assaults (gang up on strong provinces)
    botPlanAssaults(
      input,
      theHosts.filter((c) => !assigned.has(c.id)),
      assigned,
    );
    // 2026-09-28: the ADMIRAL and the FLYING GENERAL plan first, so their hulls / flyers are bought before the
    // land general's muster spends the year's gold (the study found them at port with no money 2 years in 3).
    const _rolePri = (c: Character) => (c._botRole === 'admiral' || c._botRole === 'skygeneral' ? 0 : 1);
    const leaders = all.filter((c) => roles.leaders.includes(c.id)).sort((a, b) => _rolePri(a) - _rolePri(b));
    const leaderAt = (provId: number) => leaders.find((l) => l.location === provId) ?? null;
    const homeId = botHomeId(input);
    theWagesOfTheDeadAreKeptBack(input, L); // before a host raises a company
    theGoldForItsBlightsIsKeptBack(input, L); // R-569: an Undead realm's
    thePricesOfTheHolyWarAreKeptBack(input, L); // a Divine realm's
    itsSitesAreWokenFirst(input, L, roles, assigned).forEach((theOrders, id) => {
      const c = all.find((x) => x.id === id); // a Pagan realm's ritual sites
      if (c) input.door.writeTheOrdersOf(id, botFillOrders(input, c, theOrders, []));
      assigned.add(id);
    });
    const heroClaimed = new Set<number>(); // one seeker per wandering hero
    // ── COMPANIONS: every general leading a host gets an unarmed hero at his side —
    // ideally a mage, who casts offensive / supporting / defensive spells for him in the early phases
    // and then follows a phase behind. A co-located companion is also the natural recipient when a
    // grown host splits. One companion per general, the biggest host choosing first; scored on magic
    // (weighted) minus distance, within reach through any land. ──
    const magicScore = (x: Character) => {
      const s = theSkillsOf(x);
      return (
        (Number(s.elemental) || 0) +
        (Number(s.necromancy) || 0) +
        (Number(s.psychic) || 0) +
        (Number(s.illusory) || 0) +
        (Number(s.white) || 0)
      );
    };
    const escortOf: Partial<Record<number, Character>> = {}; // companion id → the general it escorts
    const defCovered = new Set<number>(); // provinces a field host or a posted defender already guards
    leaders.forEach((l) => {
      if (theUnitsWithGapsOf(l).length >= theCompanions.theUnitsFromWhichAGeneralsHostGuardsTheProvinceItStandsIn)
        defCovered.add(l.location);
    });
    {
      const spare = all.filter(
        (x) =>
          !roles.leaders.includes(x.id) &&
          !theUnitsWithGapsOf(x).length &&
          !x.isKing &&
          !roles.defenders.includes(x.id),
      );
      leaders
        .filter((l) => theUnitsWithGapsOf(l).length > 0)
        .sort((a, b) => theUnitsWithGapsOf(b).length - theUnitsWithGapsOf(a).length)
        .forEach((l) => {
          let best: { h: Character; sc: number } | null = null;
          for (const h of spare) {
            if (escortOf[h.id] != null) continue;
            const d =
              h.location === l.location
                ? 0
                : botPathLenAny(
                    input,
                    theProvincesItsViewLists(input)[h.location],
                    l.location,
                    theCompanions.theMostHopsASpareHeroIsSearchedForAsAGeneralsCompanion,
                  );
            if (d == null) continue;
            const sc = magicScore(h) * theCompanions.theWorthOfEachLevelOfMagicInChoosingAGeneralsCompanion - d;
            if (!best || sc > best.sc) best = { h, sc };
          }
          if (best) escortOf[best.h.id] = l;
        });
    }
    const spec = botSpecialistRoles(input, new Set(Object.keys(escortOf).map(Number))); // scholar / scout / spy / thief
    // Feeders and unarmed characters are planned after the leaders so a leader's muster claims the
    // province's recruit slots first.
    botResurrectErrands(input, all, roles, assigned); // 2026-09-28 (a maintainer): white mages raise the realm's fallen first
    // LAND FIRST: before a host raises a company, the lone heroes buy land; one who finds a wanderer where he
    // stands hires him before he sets out, with the gold the land leaves
    const theLandIsBoughtBy = (theHeroes: readonly Character[]) => {
      if (!doesLandComeFirstThisTurn(input)) return;
      theLandTheseHeroesBuy(input, theHeroes, L).forEach((theOrders, id) => {
        const c = all.find((h) => h.id === id);
        if (!c) return;
        const hire = theOrders.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON ? botHireOrder(input, c, L) : null;
        input.door.writeTheOrdersOf(id, botFillOrders(input, c, hire ? [hire, ...theOrders] : theOrders, []));
        assigned.add(id);
      });
    };
    // THE BANDS NEXT: one hero is kept back for the bands waiting at the capital, and hires them once the land is
    // bought, before any company is raised. A host's leader goes on to plan his march; a lone hero ends his turn there,
    // and where the realm can pay no band he buys land too
    const free = all.filter((c) => !assigned.has(c.id));
    const theHirer = theHeroWhoHiresTheBands(input, free, L);
    theLandIsBoughtBy(free.filter((c) => c !== theHirer?.c && c.id !== roles.theSecondId)); // he raises a host
    const theBandsOrder = theHirer ? theOrderThatHiresTheBands(input, L) : null;
    const theHirerLeadsAHost = theHirer !== null && theUnitsWithGapsOf(theHirer.c).length > 0;
    if (theHirer && !theHirerLeadsAHost) {
      const { c, way } = theHirer;
      if (theBandsOrder) {
        input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, [...way, theBandsOrder], []));
        assigned.add(c.id);
      } else theLandIsBoughtBy([c]);
    }
    if (theGuard) {
      const theOrders = botDefenderOrders(input, theGuard.c, [], { X: theGuard.X, d: theGuard.d }, L);
      if (theOrders) input.door.writeTheOrdersOf(theGuard.c.id, theOrders);
      else assigned.delete(theGuard.c.id);
    }
    const ordered = [...leaders, ...all.filter((c) => !roles.leaders.includes(c.id))];
    ordered.forEach((c) => {
      if (assigned.has(c.id)) return;
      const P = theProvincesItsViewLists(input)[c.location];
      if (!P) return;
      // the Wild Hunt's beasts serve one more turn: he who leads them alone marches as a host of his own
      const isLeader = roles.leaders.includes(c.id) || leadsAWildHuntAlone(c);
      const armed = theUnitsWithGapsOf(c).length > 0;
      const pre = [];
      if (theHirerLeadsAHost && c === theHirer.c && theBandsOrder) pre.push(theBandsOrder);
      const hire = botHireOrder(input, c, L);
      if (hire) pre.push(hire);
      // Sept 2026 (review R10): a king in poor health with no host on the doorstep rests the year out.
      if (c.isKing && !homeThreat && !botUnderAttack(input)) {
        const _khp = theHitPointsOf(c),
          _kmhp = c.maxHp;
        if (_khp < _kmhp * thePreparations.theShareOfHisMostHitPointsBelowWhichAKingWithNoThreatRestsTheSeasonOut) {
          const o = [...pre];
          while (o.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
            o.push({ action: 'rest', target: '', extra: '', desc: 'Rest & heal (the crown)' });
          input.door.writeTheOrdersOf(c.id, o);
          assigned.add(c.id);
          return;
        }
      }
      // LAND AFTER THE HOSTS: while an enemy host is near, and on the first turn, a lone hero buys land only now,
      // the hosts' companies raised, and a garrison first where he stands
      if (isAHeroSentToBuyLand(c) && mayItsHeroesBuyLand(input) && !doesLandComeFirstThisTurn(input)) {
        const theGarrison =
          botUnderAttack(input) && whetherTheProvinceIsItsOwnAsItsViewShows(input, P)
            ? botGarrisonOrder(input, P, L)
            : null;
        if (theGarrison) pre.push(theGarrison);
        const theOrders = theLandTheseHeroesBuy(input, [c], L, pre.length).get(c.id);
        if (theOrders) {
          input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, [...pre, ...theOrders], []));
          assigned.add(c.id);
          return;
        }
      }
      // Sept 2026 (review R2): the alignment's signature order, where it applies here and now.
      {
        const theGarrison = theGarrisonRaisedBeforeABlight(input, P, L); // blighted land raises none
        if (theGarrison) pre.push(theGarrison);
        const sig = botSignaturePre(input, c, P, L);
        if (sig) pre.push(sig);
        // his Broker's order leaves a Neutral king his Embargo, in the next phase, while a phase is left after it
        const theEmbargo =
          pre.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 1
            ? theEmbargoABotsKingLaysAfterHisBroker(input, c, L, sig)
            : null;
        if (theEmbargo) pre.push(theEmbargo);
        // THE RITE OF THE LEY (R-380, R-381): a Pagan hero with no signature order steps along the ley,
        // home when a host threatens his capital and the two can beat it, else to a fight he can win where none is ahead
        // (R-425); he marches no further this turn. A host that stepped along it last turn and fought no battle
        // found the fight it stepped for not there to win: it stays off the ley this turn (R-462)
        const theLey =
          sig ||
          !isLeader || // a hero who only brings his companies to a commander fights nothing next turn
          didHeStepAlongTheLeyLastTurnAndFightNoBattle(input, c) ||
          (armed && !homeThreat && hasHeAFightAhead(input, c, P, T))
            ? null
            : theLeyABotsHeroTakes(
                input,
                c,
                P,
                L,
                homeThreat != null && canHeAndItsCapitalMeet(input, c, homeThreat.force),
                (E) => !homeThreat && hasHeAFightAtWarFrom(input, c, E, T),
              );
        if (theLey) {
          input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, [...pre, theLey], []));
          assigned.add(c.id);
          return;
        }
        // THE WILD HUNT OF A HERO WITH NO HOST (R-424): when he and the beasts can win land
        const theHunt = sig
          ? null
          : theHuntOfAHeroWithNoHost(input, c, P, T, L, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - pre.length);
        if (theHunt) {
          input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, [...pre, ...theHunt], []));
          assigned.add(c.id);
          return;
        }
        // A STEP TO AN ALLY'S LAND (R-395): a Neutral hero who leads no companies and found no unclaimed land to
        // buy steps into his ally's richest ungarrisoned land beside him the treasury pays for, and buys it there
        const theStep = sig ? null : theStepToAnAllysLandABotsHeroTakes(input, c, P, L);
        if (theStep) {
          input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, [...pre, ...theStep], []));
          assigned.add(c.id);
          return;
        }
      }
      {
        const ip = botItemPre(input, c, roles);
        if (ip && pre.length < thePreparations.theOrdersAHeroHasPlannedBelowWhichAnItemOrderIsAdded) pre.push(ip);
      } // Sept 2026 (review R3): kit
      // ── INFILTRATOR: a Necromancy / Elemental caster who is not running a
      // field army goes behind the enemy line and conjures a host in undefended ground, taking the
      // province outright. Unarmed he ranges the full 5 hops; carrying skeletons he raised himself he
      // only steps to an ADJACENT undefended province (an armed column marching into defended ground
      // would have to fight, and this force cannot). Ranked ahead of companion/feeder duty because
      // taking provinces is the bot's whole purpose. ──
      if (!isLeader && !c.isKing && !c._isHeir) {
        const _infSchool = !armed || botOnlySkeletal(c) ? botInfiltrateSchool(input, c, pre) : null;
        if (_infSchool) {
          const _inf = botInfiltrateOrders(
            input,
            c,
            pre,
            _infSchool,
            armed ? theColumns.theMostHopsACasterLeadingSkeletonsStepsToAnUndefendedProvince : botLandReach(input, c),
          );
          if (_inf) {
            input.door.writeTheOrdersOf(c.id, _inf);
            assigned.add(c.id);
            return;
          }
        }
      }
      // ── DEFENDER: hold a post whose watch covers the most unguarded owned land (Sept 2026, a maintainer). ──
      if (!isLeader && !c.isKing && roles.defenders.includes(c.id)) {
        const post = botDefenderPost(input, c, defCovered);
        if (post) c._botPost = post.X.id;
        const dO = botDefenderOrders(input, c, pre, post, L);
        if (dO) {
          const at = post?.d === 0 ? post.X : P;
          botZoneOf(input, at).forEach((q) => defCovered.add(q.id));
          input.door.writeTheOrdersOf(c.id, dO);
          assigned.add(c.id);
          return;
        }
      }
      // ── FEEDER standing with a leader: hand the whole column over, then drill/hold. ──
      if (!isLeader && armed) {
        const ld = leaderAt(c.location);
        if (ld && !doesHisHostWaitForTheOther(input, ld)) {
          input.door.writeTheOrdersOf(
            c.id,
            botFillOrders(
              input,
              c,
              [
                ...pre,
                { action: 'leave_army', target: 'all', extra: String(ld.id), desc: 'Hand column to ' + ld.name },
              ],
              [],
            ),
          );
          assigned.add(c.id);
          return;
        }
      }
      // ── SPLIT: a leader whose column has grown well past the
      // front line (terrain width ≤6, the rest fight at ×0.5) hands the weaker half to an unarmed
      // character standing here, who holds and drills it this year and marches it as a second host
      // next year (botRoles makes any holder of ≥3 units a leader). Two fronts, one battle per phase
      // each — the single mega-stack was conquering one province a turn with 16 units in reserve. ──
      if (
        isLeader &&
        armed &&
        theUnitsWithGapsOf(c).length >=
          (roles.defenders.length
            ? theSplits.theUnitsFromWhichAGeneralSplitsHisHostWhenTheRealmPostsDefenders
            : theSplits.theUnitsFromWhichAGeneralSplitsHisHostWhenTheRealmPostsNoDefenders)
      ) {
        // Sept 2026: an unarmed DEFENDER standing here takes the column first (it is his post's
        // garrison); otherwise a mage stays the general's companion and a fighter takes it.
        const rcpt = all
          .filter(
            (o) =>
              o.id !== c.id &&
              o.location === c.location &&
              !theUnitsWithGapsOf(o).length &&
              !assigned.has(o.id) &&
              !heroClaimed.has(o.id) &&
              (input.door.theOrdersOf(o.id) ?? []).every((x) => x == null),
          )
          .sort(
            (a, b) =>
              (roles.defenders.includes(a.id)
                ? theSplits.theRankOfADefenderAmongTheHeroesWhoMayTakeASplitHostsWeakerHalf
                : 0) +
              magicScore(a) -
              ((roles.defenders.includes(b.id)
                ? theSplits.theRankOfADefenderAmongTheHeroesWhoMayTakeASplitHostsWeakerHalf
                : 0) +
                magicScore(b)),
          )[0];
        if (rcpt) {
          const ranked = theUnitsWithGapsOf(c)
            .filter((a): a is Army => a != null && !a._isSkeletal && !BOT_SEA_ALL.has(a.type))
            .map((a) => ({ a, v: unitBaseStrength(a) }))
            .sort((x, y) => x.v - y.v);
          const give = ranked
            .slice(
              0,
              Math.floor(theUnitsWithGapsOf(c).length / theSplits.theNumberOfPartsAHostIsDividedIntoWhenItSplits),
            )
            .map((x) => x.a);
          if (give.length >= theSplits.theLeastUnitsAHostGivesAwayWhenItSplits) {
            pre.push({
              action: 'leave_army',
              target: give.map((a) => a.unitName || a.type).join(','),
              extra: String(rcpt.id),
              desc: 'Split the host — ' + String(give.length) + ' units to ' + rcpt.name,
            });
            const proxy = { ...rcpt, armies: give };
            input.door.writeTheOrdersOf(
              rcpt.id,
              botFillOrders(
                input,
                proxy,
                [aPaddingOrder(input, 'hold', { action: 'defend', target: '', extra: '', desc: 'Hold' })],
                [],
              ),
            );
            assigned.add(rcpt.id);
          }
        }
      }
      // ── MUSTER before marching: anyone leaves the province its garrison (only when the march still keeps enough
      // hops), before the gold goes on the field; then a leader raises field troops where it stands. ──
      let recruitTypes: string[] = [];
      // its own land from its view where the turn kept the world, here and in the steps below
      if (whetherTheProvinceIsItsOwnAsItsViewShows(input, P)) {
        if (
          THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - pre.length - 1 >=
            theSplits.theLeastPhasesLeftAfterAGarrisonOrderForOneToBeAdded &&
          Math.min(theColumns.theMostHopsAnyHeroIsPlannedToMarchInASeason, botLandReach(input, c)) >=
            theSplits.theLeastReachFromWhichAGarrisonOrderIsAdded
        ) {
          const go = botGarrisonOrder(input, P, L);
          if (go) pre.push(go);
        }
        // ON HOLY GROUND: a Divine realm's host with no fight ahead raises its companies there
        const theWay =
          isLeader && armed && !homeThreat && !doesHisHostWaitForTheOther(input, c) && !hasHeAFightAhead(input, c, P, T)
            ? theWayToRecruitOnHolyGround(input, c, P, L, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - pre.length)
            : null;
        if (theWay) {
          const left = THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - pre.length - theWay.steps.length - 1;
          const myStr = botBattleForce(input, c, null, 'plain', undefined);
          const visited = new Set([P.id, theWay.at.id]);
          const on = botChainHops(input, c, theWay.at, myStr, T, left, visited, 0);
          input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre, [...theWay.steps, theWay.recruit, ...on]));
          return;
        }
        if (isLeader) {
          // the larger of the king's host and the second raises none, but for the other where the two stand together
          const itWaits = doesHisHostWaitForTheOther(input, c);
          const theOther = itWaits
            ? leaders.find(
                (l) => l.id !== c.id && l.location === c.location && (l.isKing || l.id === roles.theSecondId),
              )
            : undefined;
          const toks = itWaits && !theOther ? [] : botFieldRecruitTokens(input, c, P, L);
          const ro = botRecruitOrder(toks, theOther?.id ?? null);
          if (ro) {
            pre.push(ro);
            if (!theOther) recruitTypes = toks.map((t) => t.split('|')[0] ?? '');
          }
        }
      }
      // the companies he is about to recruit join his column and set its pace with it (#950), as the Recruit order
      // raises them here: of the province's race, Average (whether one rises to Veteran is the dice's)
      const recruits: Army[] = recruitTypes.map((type) => ({
        type,
        quality: 'Average',
        race: (P.race ?? '') || THE_RACE_A_COMPANY_OR_PROVINCE_OF_NO_RACE_READS_AS,
        unitName: '',
      }));
      const reach = Math.min(theColumns.theMostHopsAnyHeroIsPlannedToMarchInASeason, botLandReach(input, c, recruits));
      const maxHops = Math.max(0, Math.min(reach, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - pre.length));
      // 2026-09-28: the hops a SEA-GOING column may sail — its ships set the pace, not the foot they carry.
      const seaHops =
        armed && botSeaCap(c.armies, c) !== 'land'
          ? Math.max(
              0,
              Math.min(
                theColumns.theMostHopsASeaGoingColumnSailsInASeason,
                botSeaReach(input, c) || reach,
                THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - pre.length,
              ),
            )
          : 0;
      const myStr = botBattleForce(input, c, null, 'plain', undefined); // battle-model strength on open ground (Druid, front line, Tactical)
      // ── UNARMED: chase a wandering hero within reach (hire on arrival); an unarmed LEADER goes
      // home to
      // raise a host; a feeder with nothing to do here walks to a free muster province. ──
      // A SECOND HOST: its commander goes to the nearest land that raises companies before any other errand; an Undead
      // realm's stays at a barrow until his host has gathered
      const theWayToRaiseIt = theWayToRaiseTheSecondHost(input, c, maxHops);
      if (theWayToRaiseIt) {
        input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre, theWayToRaiseIt));
        assigned.add(c.id);
        return;
      }
      if (!armed) {
        const hp = theHitPointsOf(c),
          mhp = c.maxHp;
        // ── SEEK A WANDERER first — a new hero outranks a
        // turn of escort duty; the recruit becomes the next companion. ──
        let bestH: { h: AWandererItSees; d: number; de: number } | null = null;
        const _heroesNow = input.heroes().filter((x) => x.alive && x.player === pi && !x.isKing && !x._isHeir).length;
        // ── 2026-09-17: THE WANDERER MUST BE ONE THE REALM CAN SEE. ────
        // (owned ground, a character of ours standing there, or a Spy this turn; never a hero who
        // moved in unspotted or is cloaked), so a bot now only chases wanderers it has actually
        // seen.
        if (_heroesNow < botHeroCap(input))
          for (const h of theWanderersItSees(input)) {
            // his wage as the list of the heroes it sees names it (R-043)
            if (h.wage == null) continue;
            if (h.location === c.location || heroClaimed.has(h.id)) continue;
            // the gold for him, now and in his first winter
            if (L.budget < h.wage || !whetherAPurchaseLeavesTheWagesPaid(L, h.wage, h.wage)) continue;
            // seekers walk through neutral country too (an unarmed character is never engaged by a
            // guard), up to the whole of an unarmed character's reach.
            const d = botPathLenAny(input, P, h.location, theUnarmed.theMostHopsAnUnarmedHeroSearchesForAWanderer);
            if (d == null) continue;
            const de = d - botHireBias(input, h);
            if (!bestH || de < bestH.de) bestH = { h, d, de };
          }
        if (bestH && maxHops > 0) {
          const wanderer = bestH.h;
          const path = botPathAny(input, P, wanderer.location, theUnarmed.theMostHopsAnUnarmedHeroSearchesForAWanderer);
          if (path?.length === bestH.d) {
            heroClaimed.add(wanderer.id);
            const mv = path.map((d) => aMoveOrderOnThePath(d, 'Seek ' + wanderer.name));
            if (pre.length + mv.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) {
              mv.push({ action: 'hire', target: String(wanderer.id), extra: '', desc: 'Hire ' + wanderer.name });
              if (wanderer.wage != null) botSpend(L, wanderer.wage);
              L.hired ??= new Set();
              L.hired.add(wanderer.id);
            }
            input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre, mv));
            return;
          }
        }
        // ── BLIGHT POOR LAND (R-569): a hero of an Undead realm does so, where the realm can pay, before he roams. ──
        if (!c.isKing && !isLeader && !roles.defenders.includes(c.id)) {
          const theBlights = theBlightsAHeroGoesToLay(input, c, L, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - pre.length);
          if (theBlights.length) {
            input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre, theBlights));
            assigned.add(c.id);
            return;
          }
        }
        // ── ROAM FOR WANDERERS (2026-09-26, a maintainer's item 5): a court with few heroes sends every hero who is
        // not the general out to find them — no wanderer is in sight, so he walks to the nearest land the
        // realm has never set foot in (wanderers are seen only from where our characters stand) and
        // explores it on arrival. Kings never roam. ──
        /** He duels a rival hero in the province he stands in, by challenge or by running an unarmed one down: whether
         *  his orders are written. */
        const heDuelsARivalWhereHeStands = (held: readonly AnOrderAsThePassesReadIt[]): boolean => {
          // ── review II A7: a Melee-7 hero Challenges a rival here when the forecast (on known skills) says 70%+. ──
          if (!isLeader && hp >= mhp * theUnarmed.theShareOfHisMostHitPointsFromWhichAHeroChallengesARival) {
            const mo = botMasteryPre(input, c, P, { duelSim: hooks.duelSim });
            if (mo?.action === THE_HERO_ORDERS.challenge.key) {
              input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, [...held, mo], []));
              assigned.add(c.id);
              return true;
            }
          }
          // ── review II A4: a fighter standing where an at-war unarmed rival stands runs him down first (the duel forecast favours him, and the risk of being felled is low). ──
          if (
            !isLeader &&
            !c.isKing &&
            whetherTheProvinceIsItsOwnAsItsViewShows(input, P) &&
            botAtWar(input) &&
            hp >= mhp * theUnarmed.theShareOfHisMostHitPointsFromWhichAFighterRunsDownAnUnarmedRival &&
            (Number(theSkillsOf(c).melee) >=
              theUnarmed.theLeastMeleeOrArcheryLevelFromWhichAFighterRunsDownAnUnarmedRival ||
              Number(theSkillsOf(c).archery) >=
                theUnarmed.theLeastMeleeOrArcheryLevelFromWhichAFighterRunsDownAnUnarmedRival) &&
            typeof hooks.duelSim === 'function'
          ) {
            const sneak = botVisibleCharsIn(input, pi, P).find(
              (e) =>
                e.alive &&
                e.player != null &&
                e.player !== pi &&
                !e.isKing &&
                !theUnitsWithGapsOf(e).length &&
                botRelationRaw(input, pi, e.player) === THE_STATES_TWO_REALMS_STAND_IN.atWar,
            );
            if (sneak) {
              const f = hooks.duelSim(
                c,
                botAssumedChar(input, sneak),
                theUnarmed.theRoundsOfTheDuelForecastThatDecidesWhetherAFighterRunsDownARival,
              );
              if (
                f &&
                f.win >= theUnarmed.theLeastOddsOfWinningTheDuelFromWhichAFighterRunsDownAnUnarmedRival &&
                f.felled <= theUnarmed.theMostOddsOfBeingFelledAtWhichAFighterRunsDownAnUnarmedRival
              ) {
                input.door.writeTheOrdersOf(
                  c.id,
                  botFillOrders(
                    input,
                    c,
                    [
                      ...held,
                      { action: 'encounter', target: String(sneak.id), extra: '', desc: 'Run down ' + sneak.name },
                    ],
                    [],
                  ),
                );
                assigned.add(c.id);
                return true;
              }
            }
          }
          return false;
        };
        // ── A FIGHTER HUNTS BEFORE HE ROAMS: a hero alone with a lair he may ask of or search does that before he is
        // sent to look for wandering heroes (a small court sent its one fighter roaming turn after turn). Hurt, his
        // hunt opens with the rests that heal him (botLairPlan): a roam walked him on unhealed, and he never hunted
        // again. ──
        if (!c.isKing && !isLeader) {
          const lo = botLairPlan(input, c, pre, L);
          if (lo) {
            // a rival hero where he stands is duelled before he leaves for the lair: the hunt came first, and he never fought him
            if (heDuelsARivalWhereHeStands(pre)) return;
            input.door.writeTheOrdersOf(c.id, lo);
            assigned.add(c.id);
            return;
          }
        }
        if (
          !c.isKing &&
          !isLeader &&
          _heroesNow < theUnarmed.theHeroesBelowWhichACourtSendsItsHeroesOutToFindWanderers &&
          maxHops > 0
        ) {
          const rm = botRoamOrders(input, c, pre);
          if (rm) {
            input.door.writeTheOrdersOf(c.id, rm);
            assigned.add(c.id);
            return;
          }
        }
        // ── A LEADERLESS HOST (2026-09-26, a maintainer): a fallen commander's army garrisoned nearby is taken up by
        // the nearest free hero before anything else he might do this year. ──
        if (!c.isKing && !isLeader && !roles.defenders.includes(c.id)) {
          const oh = botOrphanHostOrders(input, c, pre);
          if (oh) {
            input.door.writeTheOrdersOf(c.id, oh);
            assigned.add(c.id);
            return;
          }
        }
        // ── An unarmed ADMIRAL walks to the nearest port, an unarmed FLYING GENERAL to the nearest eyrie —
        // that is where each raises his column (2026-09-26, a maintainer's items 6 / 8). ──
        if (c._botRole === 'admiral' || c._botRole === 'skygeneral') {
          const grounds = c._botRole === 'admiral' ? botCoastalPorts(input) : botFlyerPorts(input);
          const g = botNearestOf(input, c, grounds, true);
          if (g && g.d > 0) {
            const path = botPathDirs(input, pi, P, g.X.id, maxHops, true);
            if (path?.length) {
              input.door.writeTheOrdersOf(
                c.id,
                botFillOrders(
                  input,
                  c,
                  pre,
                  path.map((d) =>
                    aMoveOrderOnThePath(
                      d,
                      (c._botRole === 'admiral' ? 'To the port of ' : 'To the eyrie at ') + g.X.name,
                    ),
                  ),
                ),
              );
              assigned.add(c.id);
              return;
            }
          }
          if (g?.d === 0) {
            input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre, []));
            assigned.add(c.id);
            return;
          } // at his muster ground: recruit (pre) and hold
        }
        // ── COMPANION: stand with the general, cast for him, follow a phase behind. ──
        const gen = escortOf[c.id];
        if (gen && !isLeader) {
          const lo = input.door.theOrdersOf(gen.id) ?? [];
          if (c.location === gen.location) {
            const firstMovePh = (() => {
              const i = lo.findIndex((o) => o?.action === THE_HERO_ORDERS.move.key);
              return i < 0 ? THE_ORDERS_A_HERO_GIVES_IN_A_SEASON : i;
            })();
            const genAttacks = lo.some(
              (o) => o?.action === THE_HERO_ORDERS.move.key && /^(Attack|Assault)/.test(o.desc || ''),
            );
            // Casts: offence on enemies standing here, buffs for the general (only while he is
            // still here — the engine resolves a friendly cast before its co-located target's own
            // move), defence, economy.
            const casts = botCastPlan(input, c, P, {
              max: theCompanions.theMostCastsACompanionPlansForHisGeneralInOneSeason,
              fighting: genAttacks ? gen : null,
              siege: genAttacks ? botPlannedAttackTarget(input, gen) : null,
              threat: botNearbyThreat(input, c),
              theOrdersBefore: pre,
            })
              .filter((o) => !(genAttacks && o.target === theNameOfTheSpell('flood')))
              .filter((o, i) => o.extra !== String(gen.id) || pre.length + i < firstMovePh); // Sept 2026: a Flood would strand OUR assault too
            // Follow the general's path one phase behind, only into ground that is ours / allied,
            // land he simply walks into, or his first assault when the battle model gives him a clear
            // edge. Each step is read off the realm's map (R-043): a later step only into ground the map
            // shows as ours or an ally's (botPassable), never into a blank or onto the sea.
            const follow: PhaseOrder[] = [];
            let cur: AProvinceTheBotsNameByItsIdAndPlace = P;
            for (const o of lo) {
              if (o?.action !== THE_HERO_ORDERS.move.key) continue;
              let N: AProvinceTheBotsNameByItsIdAndPlace | null | undefined;
              if (o.target.startsWith('dir:')) {
                const d = BOT_HEX_DIRS.indexOf(o.target.slice(4));
                N = botTheNeighbourOnTheMap(input, cur, d);
              } else N = theProvincesItsViewLists(input)[+o.target];
              const theLand = N ? botMapAsKnown(input, pi)[N.id]?.terrain : null;
              if (!N || theLand == null || theLand === 'sea') break;
              const safe =
                botPassable(input, pi, N) ||
                (follow.length === 0 && (asItsGuardReadsIt(o.desc) ?? '').startsWith('Advance')) ||
                (follow.length === 0 &&
                  /^(Attack|Assault)/.test(o.desc || '') &&
                  botBattleForce(input, gen, null, theLand, undefined) >=
                    theCompanions.theMultipleOfAProvincesDefenceAGeneralsAssaultMustHaveForHisCompanionToFollowIt *
                      botTargetDefence(input, N));
              if (!safe) break;
              follow.push({ ...o, desc: 'Follow ' + gen.name });
              cur = N;
            }
            const lead = [...pre, ...casts];
            const lag =
              botPracticeFallback(input, c, { moving: follow.length > 0 }) ??
              aPaddingOrder(input, 'hold', {
                action: 'defend',
                target: '',
                extra: '',
                desc: 'Hold',
              });
            while (follow.length && lead.length < firstMovePh + 1 && lead.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
              lead.push(aCopyOfAnOrderKeepingItsPaddingKind(input, lag));
            input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, lead, follow));
            assigned.add(c.id);
            return;
          } else {
            const path = (
              botPathAny(input, P, gen.location, theCompanions.theMostHopsACompanionWalksToJoinHisGeneral) ?? []
            )
              .slice(0, Math.max(0, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - pre.length))
              .map((d) => aMoveOrderOnThePath(d, 'Join ' + gen.name));
            if (path.length) {
              input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre, path));
              assigned.add(c.id);
              return;
            }
          }
        }
        // ── WAR ROLES for unarmed characters (self-play batch): RAIDER (offensive magic into enemy
        // land),
        // HUNTER (run down a beatable enemy hero), SPY (rifle an enemy capital's archives). Only when at
        // war, only for non-leaders, and only when the target is within reach.
        if (!isLeader && botAtWar(input)) {
          if (hp >= mhp * theUnarmed.theShareOfHisMostHitPointsFromWhichAnUnarmedHeroTakesAWarRole) {
            // HUNTER: a beatable enemy hero within reach — Encounter runs the chase over the phases.
            // Hunter tactics (Sept 2026): the quarry must be beatable on the ENGINE's own duel
            // model — runTurn hands in a Monte-Carlo forecast (`hooks.duelSim`) that fights cloned
            // copies with both sides' real plans, items and tempers; the hunt goes ahead only at
            // a good chance of winning and a low risk of being felled. The rating pre-filter keeps the sim cheap.
            // Hunters also set out only in good health.
            const hunt =
              hp >= mhp * theUnarmed.theShareOfHisMostHitPointsFromWhichAHunterSetsOut
                ? botHuntTarget(input, c, theUnarmed.theMostHopsAHunterSearchesForAQuarry, hooks.duelSim)
                : null;
            if (hunt?.mem) {
              const path = (
                botPathAny(input, P, hunt.loc, theUnarmed.theMostHopsAHunterSearchesForAQuarry) ?? []
              ).slice(0, Math.max(0, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 1 - pre.length));
              if (path.length) {
                const o = [...pre, ...path.map((d) => aMoveOrderOnThePath(d, 'Stalk ' + hunt.e.name))];
                while (o.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
                  o.push(
                    aPaddingOrder(input, 'lie-in-wait-for-a-quarry', {
                      action: 'defend',
                      target: '',
                      extra: '',
                      desc: 'Lie in wait for ' + hunt.e.name,
                    }),
                  );
                input.door.writeTheOrdersOf(c.id, o);
                assigned.add(c.id);
                return;
              }
            } else if (hunt) {
              input.door.writeTheOrdersOf(
                c.id,
                botFillOrders(
                  input,
                  c,
                  [...pre, { action: 'encounter', target: String(hunt.e.id), extra: '', desc: 'Hunt ' + hunt.e.name }],
                  [],
                ),
              );
              assigned.add(c.id);
              return;
            }
            // RAIDER: walk into enemy land and cast; Invisibility first if the school allows.
            if (botOffensiveMagic(input, c, pre) >= 1) {
              const raid = botRaidTarget(input, P, theUnarmed.theMostHopsARaiderSearchesForALandToRaid);
              // a comrade's aura stays behind when he walks there
              if (raid && botOffensiveMagic(input, c, pre, theHeroesHeCastsAmongIn(input, c, raid.P.id)) >= 1) {
                const path = botPathAny(input, P, raid.P.id, theUnarmed.theMostHopsARaiderSearchesForALandToRaid) ?? [];
                const mv = path
                  .slice(0, Math.max(0, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 1 - pre.length))
                  .map((d) => aMoveOrderOnThePath(d, 'Raid ' + raid.P.name));
                let dest: AProvinceTheBotsNameByItsIdAndPlace = P;
                for (const m of mv) {
                  const d = BOT_HEX_DIRS.indexOf(m.target.slice(4));
                  const N = botTheNeighbourOnTheMap(input, dest, d);
                  if (!N) break;
                  dest = N;
                }
                // a rival's holding as its map shows the holder, seen now or as last seen
                const destHolder = botTheHolderAsItsMapShows(input, dest);
                const inEnemy =
                  destHolder != null &&
                  destHolder !== pi &&
                  botRelationRaw(input, pi, destHolder) === THE_STATES_TWO_REALMS_STAND_IN.atWar;
                // R-481: cast before he sets out, so a king standing with him is hidden instead, where it would hide him now
                const theKing = theKingAComputerMageHidesWithInvisibility(input, c, pre);
                const cloak =
                  inEnemy &&
                  theSchoolLevelAHeroCastsAtAfterTheseOrders(input, c, 'illusory', pre) >= 1 && // his items' levels too
                  (invisibilityWouldHideTheHeroNow(c) || theKing !== null) && // R-158: it waits while he leads armies
                  pre.length + mv.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON
                    ? [
                        theCastOfInvisibilityAComputerMageGives(
                          theKing,
                          theNameOfTheSpell('invisibility'),
                          'Cast Invisibility',
                        ),
                      ]
                    : [];
                const casts = botCastPlan(input, c, dest, {
                  max: THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - pre.length - mv.length - cloak.length,
                  theOrdersBefore: pre,
                });
                if (casts.length || mv.length) {
                  input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, [...pre, ...cloak, ...mv, ...casts], []));
                  assigned.add(c.id);
                  return;
                }
              }
            }
            // SPY: the nearest at-war enemy capital within reach — go and rifle its archives. No report tells a realm
            // another's discoveries, but the Loremaster's board and a Spy's theft (R-043): a realm that
            // holds the Loremaster passes over a capital whose realm the board lists with nothing his realm lacks; for
            // any other, any enemy capital will do.
            if ((Number(theSkillsOf(c).spy) || 0) >= theUnarmed.theLeastSpyLevelFromWhichAHeroGoesToSpyOnACapital) {
              const mine = new Set((input.realm()?.discoveries ?? []).map((d) => d.id));
              let bestK: { hid: number; d: number; name: string } | null = null;
              for (const { j, name } of theRealmsItsViewLists(input)) {
                if (j === pi || botRelationRaw(input, pi, j) !== THE_STATES_TWO_REALMS_STAND_IN.atWar) continue;
                const listed = theDiscoveriesTheLoremastersBoardListedOfARival(input, j);
                if (listed && ![...listed].some((id) => !mine.has(id))) continue;
                // the rival's capital as its map shows the crown, seen now or as last seen, still the rival's
                // as the realm's own map shows its holder (R-043)
                const hid = botTheCapitalOfAsItsMapShows(input, j);
                if (hid == null || botMapAsKnown(input, pi)[hid]?.owner !== j) continue;
                const d = botPathLenAny(input, P, hid, theUnarmed.theMostHopsASpySearchesForACapitalToSpyOn);
                if (d == null) continue;
                if (!bestK || d < bestK.d) bestK = { hid, d, name };
              }
              if (bestK) {
                const capitalsRealm = bestK.name;
                const path = (
                  botPathAny(input, P, bestK.hid, theUnarmed.theMostHopsASpySearchesForACapitalToSpyOn) ?? []
                )
                  .slice(0, Math.max(0, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 1 - pre.length))
                  .map((d) => aMoveOrderOnThePath(d, 'Infiltrate ' + capitalsRealm));
                const spy = { action: 'spy', target: '', extra: '', desc: 'Spy on ' + bestK.name };
                const rest: PhaseOrder[] = [];
                while (
                  pre.length + path.length + rest.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON &&
                  rest.length < theUnarmed.theMostSpyOrdersASpyGivesOnArrival
                )
                  rest.push({ ...spy });
                input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, [...pre, ...path, ...rest], []));
                assigned.add(c.id);
                return;
              }
            }
          }
        }
        if (heDuelsARivalWhereHeStands(pre)) return;
        // ── LAIR RAIDER: a fighter walks to a beatable discovered lair within 4 hops (hoard + Monster-Bane merit). ──
        if (
          !isLeader &&
          !c.isKing &&
          hp >= mhp * theUnarmed.theShareOfHisMostHitPointsFromWhichAnUnarmedFighterRaidsALair
        ) {
          const lo = botLairPlan(input, c, pre, L);
          if (lo) {
            input.door.writeTheOrdersOf(c.id, lo);
            assigned.add(c.id);
            return;
          }
        }
        // ── SPECIALISTS: scholar / scout / spy / thief (Sept 2026, a maintainer) ──
        // Wounded heroes fall through to Rest.
        if (!isLeader && hp >= mhp * theUnarmed.theShareOfHisMostHitPointsFromWhichASpecialistTakesHisOrders) {
          const role = spec.byId[c.id]; // Sept 2026: a non-leading king may be the slayer or the scholar
          if (role) {
            const so = botSpecialistOrders(input, c, pre, role, L);
            if (so) {
              input.door.writeTheOrdersOf(c.id, so);
              assigned.add(c.id);
              return;
            }
          }
        }
        if (isLeader && homeId != null && c.location !== homeId) {
          const path = botPathDirs(input, pi, P, homeId, maxHops, true);
          if (path?.length) {
            input.door.writeTheOrdersOf(
              c.id,
              botFillOrders(
                input,
                c,
                pre,
                path.map((d) => aMoveOrderOnThePath(d, 'Return to raise a host')),
              ),
            );
            return;
          }
        }
        if (
          !isLeader &&
          whetherTheProvinceIsItsOwnAsItsViewShows(input, P) &&
          (leaderAt(c.location) || !theArmyTypesOf(P).length)
        ) {
          // Find the nearest owned land province with recruitable units and no other friendly
          // character.
          let bestM: { x: ProvinceAsSeen | Province; sc: number; d: number } | null = null;
          for (const x of theProvincesItsViewLists(input)) {
            if (
              !whetherTheProvinceIsItsOwnAsItsViewShows(input, x) ||
              x.terrain === 'sea' ||
              x.id === P.id ||
              !theArmyTypesOf(x).length
            )
              continue;
            if (all.some((o) => o.id !== c.id && o.location === x.id)) continue;
            const d = botPathLen(input, pi, P, x.id, true);
            if (d == null || d > theSplits.theMostHopsAnUnarmedHeroSearchesForAProvinceToMusterIn) continue;
            const sc = (x.tax ?? 0) - d * theSplits.theWorthLostForEachHopToAProvinceToMusterIn;
            if (!bestM || sc > bestM.sc) bestM = { x, sc, d };
          }
          if (bestM) {
            const muster = bestM.x;
            const path = botPathDirs(input, pi, P, muster.id, maxHops, true);
            if (path?.length) {
              input.door.writeTheOrdersOf(
                c.id,
                botFillOrders(
                  input,
                  c,
                  pre,
                  path.map((d) => aMoveOrderOnThePath(d, 'March to muster at ' + (muster.name ?? ''))),
                ),
              );
              return;
            }
          }
        }
        // 2026-09-26 (a maintainer): an unarmed LEADER (or feeder) with no muster to make works his SECONDARY role this
        // year.
        if (!c.isKing && c._botRole2 && c._botRole !== 'admiral' && c._botRole !== 'skygeneral') {
          const w2 = botRoleWork(input, c, pre, c._botRole2, L);
          if (w2) {
            input.door.writeTheOrdersOf(c.id, w2);
            assigned.add(c.id);
            return;
          }
        }
        if (pre.length) {
          input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre, []));
        }
        return; // else: idle — economy / actions passes give it work
      }
      // ── FEEDER with a column: march it to the nearest field army (defenders were handled above). ──
      if (!isLeader && !roles.defenders.includes(c.id)) {
        let bestL: { l: Character; d: number } | null = null;
        const theSmallerHosts = leaders.filter((l) => !doesHisHostWaitForTheOther(input, l));
        for (const l of theSmallerHosts) {
          const d = botPathLen(input, pi, P, l.location, false);
          if (d != null && (!bestL || d < bestL.d)) bestL = { l, d };
        }
        if (bestL && maxHops > 0) {
          const general = bestL.l;
          const path = botPathDirs(input, pi, P, general.location, maxHops, false);
          if (path?.length) {
            input.door.writeTheOrdersOf(
              c.id,
              botFillOrders(
                input,
                c,
                pre,
                path.map((d) => aMoveOrderOnThePath(d, 'Bring troops to ' + general.name)),
              ),
            );
            return;
          }
        }
        // no leader reachable — behave as a small host of its own (falls through)
      }
      // ── LEADER (or stranded feeder): threat / hold / reinforce / attack / expand. ──
      const visited = new Set([P.id]);
      const scan = botScanTargets(input, c, P, myStr, T, visited);
      const { best, reinforce, maxThreat, threatDir, itWaitsForWordOfAKing, theKingIsStronger } = scan;
      // DEFENCE: don't abandon a threatened capital or Rich province if it would fall the moment we leave
      // and our move isn't the counter-attack that destroys that very force.
      if (whetherTheProvinceIsItsOwnAsItsViewShows(input, P) && botIsValuable(input, P) && maxThreat > 0) {
        let remaining = 0;
        // its own heroes there and its own garrison, as its view lists the companies (R-043)
        input.heroes().forEach((f) => {
          if (f.id !== c.id && f.location === P.id) remaining += botForceStrength(f.armies);
        });
        botTheGarrisonAsItsViewListsIt(input, P).forEach((a) => {
          remaining += unitBaseStrength(a);
        });
        const provinceWouldFall = maxThreat >= remaining;
        const bestAttacksTheThreat = best?.dirIdx === threatDir;
        if (provinceWouldFall && !bestAttacksTheThreat) {
          input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre, []));
          return;
        } // hold, drill, watch
      }
      // HOME THREAT: the king's host and the PRIMARY host answer a human host massing within 2 hops of the capital —
      // march on it if they can win, otherwise fall back to stand on the capital. The king for any such host,
      // another primary host only when the capital would actually fall as it stands.
      if (
        (c.isKing || c.id === roles.primaryId) &&
        homeThreat &&
        homeId != null &&
        !(best?.dirIdx === threatDir && maxThreat > 0)
      ) {
        const H = theProvincesItsViewLists(input)[homeId];
        if (c.isKing || homeThreat.force > botEnemyDefence(input, H, pi, pi) - (c.location === homeId ? myStr : 0)) {
          const margin = c.isKing ? T.kingAttackMargin : T.heroAttackMargin;
          if (myStr >= homeThreat.force * margin && !doesItWaitForWordOfTheKingIn(input, homeThreat.provId)) {
            // Path to a province adjacent to the threat, then strike.
            const TP = theProvinceOfTheThreat(input, homeThreat.provId);
            let bestAdj = null;
            for (let i = 0; i < 6; i++) {
              const N = botTheNeighbourOnTheMap(input, TP, i);
              if (!N || !botPassable(input, pi, N)) continue;
              const d = botPathLen(input, pi, P, N.id, false);
              if (d != null && (!bestAdj || d < bestAdj.d)) bestAdj = { N, d };
            }
            if (bestAdj && bestAdj.d < maxHops) {
              const path = botPathDirs(input, pi, P, bestAdj.N.id, maxHops, false) ?? [];
              const mv = path.map((d) => aMoveOrderOnThePath(d, 'March on the invader'));
              for (let i = 0; i < 6; i++) {
                const K = botTheNeighbourOnTheMap(input, bestAdj.N, i);
                if (K?.id === TP.id) {
                  mv.push(botMoveOrder(i, 'Attack the invader'));
                  break;
                }
              }
              input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre, mv));
              return;
            }
          }
          if (c.location !== homeId) {
            const path = botPathDirs(input, pi, P, homeId, maxHops, false);
            if (path?.length) {
              input.door.writeTheOrdersOf(
                c.id,
                botFillOrders(
                  input,
                  c,
                  pre,
                  path.map((d) => aMoveOrderOnThePath(d, 'Fall back to the capital')),
                ),
              );
              return;
            }
          } else {
            input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre, []));
            return;
          } // stand on the capital
        }
      }
      // REINFORCE a neighbouring valuable province about to fall (unless the counter-attack is
      // available).
      if (reinforce && !(best?.dirIdx === threatDir && maxThreat > 0)) {
        input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre, [botMoveOrder(reinforce.dirIdx, 'Reinforce')]));
        return;
      }
      // WORD OF A KING: the host that would attack a king it has no word of Defends where it stands until it has;
      // told he is stronger, it Defends here on its own land (land it buys here this turn is its own: R-411), else on the
      // nearest of it
      if (itWaitsForWordOfAKing || theKingIsStronger) {
        const isItOnItsOwnLand =
          (L.sig?.bought ?? []).includes(P.id) || whetherTheProvinceIsItsOwnAsItsViewShows(input, P);
        const theOwnLand =
          theKingIsStronger && !isItOnItsOwnLand
            ? botNearestOf(
                input,
                c,
                theProvincesItsViewLists(input).filter(
                  (X) => X.terrain !== 'sea' && whetherTheProvinceIsItsOwnAsItsViewShows(input, X),
                ),
                false,
              )
            : null;
        input.door.writeTheOrdersOf(
          c.id,
          (theOwnLand && botDefenderOrders(input, c, pre, theOwnLand, L)) ?? botFillOrders(input, c, pre, []),
        );
        return;
      }
      if (maxHops <= 0 && seaHops <= 0) {
        input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre, []));
        return;
      }
      // ── ADMIRAL without hulls (2026-09-26, a maintainer's item 6): a fleet is raised at a port, so an admiral
      // leading a land column elsewhere marches to the nearest port first (his muster order there buys the hulls). ──
      if (c._botRole === 'admiral' && !theUnitsWithGapsOf(c).some((a) => a != null && BOT_CARRIER_TYPES.has(a.type))) {
        const g = botNearestOf(input, c, botCoastalPorts(input), false);
        if (g && g.d > 0) {
          const path = botPathDirs(input, pi, P, g.X.id, maxHops, false);
          if (path?.length) {
            input.door.writeTheOrdersOf(
              c.id,
              botFillOrders(
                input,
                c,
                pre,
                path.map((d) => aMoveOrderOnThePath(d, 'To the port of ' + g.X.name)),
              ),
            );
            return;
          }
        }
      }
      // ── ADMIRAL waits for the general (item 7): with berths to spare and a general standing here with
      // foot soldiers to embark, the fleet stays in harbour this year (the general hands them over below —
      // leaders plan in order, the admiral first) and sails loaded next year. ──
      if (
        c._botRole === 'admiral' &&
        botSpareBerths(c) > 0 &&
        all.some(
          (o) =>
            o.id !== c.id &&
            o.location === c.location &&
            roles.leaders.includes(o.id) &&
            o._botRole !== 'admiral' &&
            o._botRole !== 'skygeneral' &&
            theUnitsWithGapsOf(o).some((a) => a != null && botLiftable(a.type) && !BOT_SEA_ALL.has(a.type)) &&
            !botScanTargets(input, o, P, botBattleForce(input, o, null, 'plain', undefined), T, new Set([P.id])).best,
        )
      ) {
        input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre, []));
        return;
      }
      // ── FLYING GENERAL (2026-09-26, a maintainer's item 8): airborne, he strikes over sea and behind the front;
      // grounded (too few flyers for the foot he leads), he goes to the nearest eyrie and musters flyers there. ──
      if (c._botRole === 'skygeneral') {
        if (getFlyCapability(c.armies)) {
          const as = botAirStrike(
            input,
            c,
            P,
            myStr,
            T,
            Math.max(
              theColumns.theLeastHopsAnAirStrikeIsPlannedAcross,
              Math.min(botLandReach(input, c), THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - pre.length),
            ),
          );
          if (as?.moves.length) {
            const buff =
              theUnitsWithGapsOf(c).length >=
                thePreparations.theLeastUnitsAFlyingGeneralLeadsToPlanABuffCastBeforeAStrike &&
              pre.length <= thePreparations.theMostOrdersAFlyingGeneralHasPlannedForABuffCastToBeAddedBeforeAStrike
                ? botCastPlan(input, c, P, {
                    max: thePreparations.theMostBuffCastsAHeroPlansBeforeAFight,
                    fighting: c,
                    theOrdersBefore: pre,
                  }).find((o) =>
                    [theNameOfTheSpell('oratory'), theNameOfTheSpell('phantasmal-armies')].includes(o.target),
                  )
                : null;
            const pre2 = buff ? [...pre, buff] : pre;
            input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre2, as.moves));
            return;
          }
        } else {
          const g = botNearestOf(input, c, botFlyerPorts(input), false);
          if (g && g.d > 0) {
            const path = botPathDirs(input, pi, P, g.X.id, maxHops, false);
            if (path?.length) {
              input.door.writeTheOrdersOf(
                c.id,
                botFillOrders(
                  input,
                  c,
                  pre,
                  path.map((d) => aMoveOrderOnThePath(d, 'To the eyrie at ' + g.X.name)),
                ),
              );
              return;
            }
          }
          if (g?.d === 0) {
            // 2026-09-28 (a maintainer: bots never take the sea by air): he usually arrives leading a whole land column
            // and waited years for a flyer per foot soldier. Now the foot his flyers (held + raised this year)
            // cannot carry, and anything that can never fly, is left in the eyrie's garrison — next year the
            // column is airborne.
            const _fly =
              theUnitsWithGapsOf(c).filter((a) => a != null && BOT_FLYING_TYPES.has(a.type)).length +
              (recruitTypes.some((t) => BOT_FLYING_TYPES.has(t)) ? 1 : 0);
            if (_fly > 0 && pre.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) {
              const ground = theUnitsWithGapsOf(c).filter((a): a is Army => a != null && !BOT_AERIAL_TYPES.has(a.type));
              const lift = ground
                .filter((a) => botLiftable(a.type))
                .sort((x, y) => unitBaseStrength(y) - unitBaseStrength(x));
              const drop = [...ground.filter((a) => !botLiftable(a.type)), ...lift.slice(_fly)];
              if (drop.length)
                pre.push({
                  action: 'leave_army',
                  target: drop.map((a) => a.unitName || a.type).join(','),
                  extra: '-1',
                  desc: 'Leave the foot at the eyrie',
                });
            }
            input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre, []));
            return;
          }
        } // at the eyrie: muster flyers (pre) and hold
      }
      // ── ADMIRAL WITH A FLEET (2026-09-28, a maintainer: bots never take the sea): the water is his front. He sails
      // for the best winnable sea / landing FIRST; with nothing to sail for he keeps the fleet in harbour.
      // Before this he fell through to the land general's target, left his hulls in the garrison to march
      // (shedFleet), then walked back to a port to buy new ones — a loop in which the fleet never sailed. ──
      if (c._botRole === 'admiral' && theUnitsWithGapsOf(c).some((a) => a != null && BOT_CARRIER_TYPES.has(a.type))) {
        const ss = seaHops > 0 ? botSeaStrike(input, c, P, myStr, T, seaHops) : null;
        if (ss?.moves.length) {
          const mo = botMasteryPre(input, c, P, { fightAhead: ss.terrain !== 'sea', fromSea: true });
          const pre2 =
            mo && pre.length <= thePreparations.theMostOrdersAHeroHasPlannedForAMasteryOrderToBeAddedBeforeAFight
              ? [...pre, mo]
              : pre;
          input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre2, ss.moves));
          return;
        }
        if (!(best?.terrain === 'sea')) {
          input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre, []));
          return;
        }
      }
      // A host carrying ships cannot march overland: leave the hulls in this province's garrison
      // first
      // (one phase) when the chosen move is land→land. They are picked up again if a naval move is chosen later.
      const shedFleet = () => {
        if (P.terrain === 'sea' || !whetherTheProvinceIsItsOwnAsItsViewShows(input, P)) return false;
        const hulls = theUnitsWithGapsOf(c).filter((a): a is Army => a != null && BOT_SEA_ALL.has(a.type));
        if (!hulls.length || hulls.length === theUnitsWithGapsOf(c).length) return false;
        pre.push({
          action: 'leave_army',
          target: hulls.map((a) => a.type).join(','),
          extra: '-1',
          desc: 'Leave the fleet in harbour',
        });
        return true;
      };
      if (
        best &&
        best.terrain !== 'sea' &&
        P.terrain !== 'sea' &&
        shedFleet() &&
        pre.length >= THE_ORDERS_A_HERO_GIVES_IN_A_SEASON
      ) {
        input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre, []));
        return;
      }
      if (best) {
        // A real fight ahead: one buff cast first (Oratory > Elemental Summon > Phantasmal Armies)
        // when the host is big enough and a phase is to spare — a Veteran elemental or +1 quality tier
        // decides battles.
        if (
          best.targetStr > 0 &&
          theUnitsWithGapsOf(c).length >= thePreparations.theLeastUnitsAHostNeedsForItsHeroToPrepareForAFight &&
          pre.length <= thePreparations.theMostOrdersAHeroHasPlannedForHisPreparationsForAFightToBegin
        ) {
          // 2026-09-26 (idea 1): every planned fight, from a small host
          const rite = botRitePre(input, c, P, L, true);
          if (rite) pre.push(rite); // Pagan: the Wild Hunt / a Blood Offering before the clash
          {
            const mo = botMasteryPre(input, c, P, { fightAhead: true });
            if (mo && pre.length <= thePreparations.theMostOrdersAHeroHasPlannedForAMasteryOrderToBeAddedBeforeAFight)
              pre.push(mo);
          } // review II A7
          const buff = botCastPlan(input, c, P, {
            max: thePreparations.theMostBuffCastsAHeroPlansBeforeAFight,
            fighting: c,
            theOrdersBefore: pre,
          }).find((o) =>
            [
              theNameOfTheSpell('oratory'),
              theNameOfTheSpell('elemental-summon'),
              theNameOfTheSpell('phantasmal-armies'),
            ].includes(o.target),
          );
          if (buff && pre.length <= thePreparations.theMostOrdersAHeroHasPlannedForABuffCastToBeAddedBeforeAFight)
            pre.push(buff);
        }
        const moves = [botMoveOrder(best.dirIdx, best.targetStr > 0 ? 'Attack' : 'Advance')];
        visited.add(best.N.id);
        let str = myStr,
          fights = 0;
        if (best.targetStr > 0) {
          str *= theColumns.theShareOfAHostsStrengthItKeepsAfterAPlannedFight;
          fights = 1;
        }
        moves.push(...botChainHops(input, c, best.N, str, T, maxHops - 1, visited, fights));
        input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre, moves));
        return;
      }
      // ── JOIN FORCES (2026-09-26, a maintainer's item 7): a general with nothing to attack, standing with the
      // ADMIRAL, puts his foot soldiers aboard — every liftable unit the hulls have room for — so the fleet carries
      // them over the water. He keeps whatever cannot sail and raises a fresh column. ──
      if (isLeader && c._botRole !== 'admiral' && c._botRole !== 'skygeneral') {
        const adm = all.find(
          (o) =>
            o.id !== c.id &&
            o.location === c.location &&
            o._botRole === 'admiral' &&
            theUnitsWithGapsOf(o).some((a) => a != null && BOT_CARRIER_TYPES.has(a.type)),
        );
        const spare = adm ? botSpareBerths(adm) : 0;
        if (adm && spare > 0) {
          const give = theUnitsWithGapsOf(c)
            .filter((a): a is Army => a != null && botLiftable(a.type) && !BOT_SEA_ALL.has(a.type) && !a._isSkeletal)
            .sort((x, y) => unitBaseStrength(y) - unitBaseStrength(x))
            .slice(0, spare);
          if (give.length) {
            input.door.writeTheOrdersOf(
              c.id,
              botFillOrders(
                input,
                c,
                [
                  ...pre,
                  {
                    action: 'leave_army',
                    target: give.map((a) => a.unitName || a.type).join(','),
                    extra: String(adm.id),
                    desc:
                      'Embark ' + String(give.length) + ' unit' + (give.length > 1 ? 's' : '') + ' with ' + adm.name,
                  },
                ],
                [],
              ),
            );
            return;
          }
        }
      }
      // Nothing winnable HERE (a field host expands before it raids lairs — lairs are for the
      // unarmed): look across the whole realm for a winnable province and march on it. Before this
      // a host parked on an edge beside one over-strong guard held for the rest of the game while
      // easier land sat three hops away behind its own borders.
      const ds = botDistantStrike(input, c, P, myStr, T, maxHops);
      if (ds) {
        if (
          ds.moves.some((m) => {
            const d = BOT_HEX_DIRS.indexOf(m.target.slice(4));
            const N = botTheNeighbourOnTheMap(input, P, d);
            return N && theProvinceAsTheRealmSeesItNow(input, pi, N).terrain !== 'sea';
          }) &&
          P.terrain !== 'sea' &&
          shedFleet() &&
          pre.length >= THE_ORDERS_A_HERO_GIVES_IN_A_SEASON
        ) {
          input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre, []));
          return;
        }
        input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre, ds.moves));
        return;
      }
      // Sept 2026 (a maintainer: hire as much as possible): a host with nothing to attack walks to a seen wanderer and
      // hires him.
      {
        const heroesNow = input.heroes().filter((x) => x.alive && x.player === pi && !x.isKing && !x._isHeir).length;
        let bestH: { h: AWandererItSees; d: number; de: number } | null = null;
        if (heroesNow < botHeroCap(input))
          for (const h of theWanderersItSees(input)) {
            if (heroClaimed.has(h.id) || h.location === c.location) continue;
            // his wage as the list of the heroes it sees names it (R-043)
            if (h.wage == null) continue;
            const d = botPathLen(input, pi, P, h.location, false);
            if (d == null || d > maxHops - 1) continue;
            const de = d - botHireBias(input, h);
            if (!bestH || de < bestH.de) bestH = { h, d, de };
          }
        if (bestH) {
          const wanderer = bestH.h;
          const wage = wanderer.wage;
          const path = botPathDirs(input, pi, P, wanderer.location, maxHops - 1, false) ?? [];
          if (
            path.length === bestH.d &&
            wage != null &&
            L.budget >= wage &&
            whetherAPurchaseLeavesTheWagesPaid(L, wage, wage)
          ) {
            heroClaimed.add(wanderer.id);
            botSpend(L, wage);
            L.hired ??= new Set();
            L.hired.add(wanderer.id);
            input.door.writeTheOrdersOf(
              c.id,
              botFillOrders(input, c, pre, [
                ...path.map((d) => aMoveOrderOnThePath(d, 'Ride to ' + wanderer.name)),
                { action: 'hire', target: String(wanderer.id), extra: '', desc: 'Hire ' + wanderer.name },
              ]),
            );
            return;
          }
        }
      }
      // Sept 2026 (a maintainer: naval): a sea-capable host with no land target sails — claim the sea, land on an enemy
      // coast.
      {
        const ss =
          c._botRole === 'admiral' || botSeaCap(c.armies, c) !== 'land'
            ? botSeaStrike(input, c, P, myStr, T, Math.max(maxHops, seaHops))
            : null;
        if (ss?.moves.length) {
          const mo = botMasteryPre(input, c, P, { fightAhead: ss.terrain !== 'sea', fromSea: true });
          const pre2 =
            mo && pre.length <= thePreparations.theMostOrdersAHeroHasPlannedForAMasteryOrderToBeAddedBeforeAFight
              ? [...pre, mo]
              : pre;
          input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre2, ss.moves));
          return;
        }
      }
      // A hero of a Divine realm with holy ground still to claim walks to the richest consecratable province (review
      // §2; any hero whose White counts enough: the province beside the capital or beside holy ground),
      // one consecration a hero a turn, none another hero is set to consecrate, at its price from the ledger.
      if (
        maxHops >= 1 &&
        canItPayForAConsecration(L) &&
        !pre.some((planned) => planned.action === THE_ALIGNMENT_ORDERS.consecrate.key)
      ) {
        L.sig ??= {};
        const theClaimed = (L.sig.consecrated ??= []);
        const ct = botConsecrateTarget(input, c, maxHops - 1, theClaimed);
        if (ct && ct.d > 0) {
          const path = botPathDirs(input, pi, P, ct.X.id, maxHops - 1, false) ?? [];
          if (path.length === ct.d) {
            aConsecrationIsPaidFor(L);
            theClaimed.push(ct.X.id);
            input.door.writeTheOrdersOf(
              c.id,
              botFillOrders(input, c, pre, [
                ...path.map((d) => aMoveOrderOnThePath(d, 'Carry the light to ' + ct.X.name)),
                { action: THE_ALIGNMENT_ORDERS.consecrate.key, target: '', extra: '', desc: 'Consecrate ' + ct.X.name },
              ]),
            );
            return;
          }
        }
      }
      // A beatable lair in our own adjacent land — go clear it (hoard + strength).
      const ld = botLairDir(input, P, c);
      if (ld >= 0) {
        const LP = botTheNeighbourOnTheMap(input, P, ld);
        const li = botBeatableLairIn(input, c, LP);
        const mv: PhaseOrder[] = [botMoveOrder(ld, 'Raid lair')];
        if (li >= 0 && LP)
          mv.push({ action: 'search', target: String(li), extra: '', desc: 'Search Lair', prov: LP.id });
        input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre, mv));
        return;
      }
      // Nothing winnable anywhere in reach: march for the frontier (multi-hop) and strike from
      // there if hops remain.
      const ft = botFrontierTarget(input, P);
      if (ft != null) {
        if (P.terrain !== 'sea' && shedFleet() && pre.length >= THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) {
          input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre, []));
          return;
        }
        const path = botPathDirs(input, pi, P, ft, maxHops, false);
        if (path?.length) {
          const moves: PhaseOrder[] = [];
          let cur: AProvinceTheBotsNameByItsIdAndPlace = P;
          for (const d of path) {
            const N = botTheNeighbourOnTheMap(input, cur, d ?? -1);
            if (!N) break;
            moves.push(aMoveOrderOnThePath(d, 'Advance to frontier'));
            visited.add(N.id);
            cur = N;
          }
          moves.push(...botChainHops(input, c, cur, myStr, T, maxHops - moves.length, visited, 0));
          input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre, moves));
          return;
        }
      }
      // ── RAISE ARMIES WHERE THEY CAN BE RAISED (2026-09-26, a maintainer's items 1/7): a leader with nothing to
      // attack and no frontier does not stand and drill — he marches to the best owned province that recruits field
      // troops (a coastal port first when the realm has an admiral to carry him) and musters there. ──
      if (
        isLeader &&
        !(
          whetherTheProvinceIsItsOwnAsItsViewShows(input, P) &&
          theArmyTypesOf(P).some((t) => t && !/garrison/i.test(t) && !BOT_NAVAL_TYPES.has(t))
        )
      ) {
        const hasAdm = all.some((o) => o._botRole === 'admiral');
        let bestM: { x: ProvinceAsSeen | Province; sc: number; d: number } | null = null;
        for (const x of theProvincesItsViewLists(input)) {
          if (
            !whetherTheProvinceIsItsOwnAsItsViewShows(input, x) ||
            x.terrain === 'sea' ||
            x.id === P.id ||
            !theArmyTypesOf(x).some((t) => t && !/garrison/i.test(t) && !BOT_NAVAL_TYPES.has(t))
          )
            continue;
          const d = botPathLen(input, pi, P, x.id, false);
          if (d == null || d > theSplits.theMostHopsAGeneralSearchesForAProvinceToRaiseAHostIn) continue;
          const sc =
            (x.tax ?? 0) -
            d * theSplits.theWorthLostForEachHopToAProvinceToMusterIn +
            (hasAdm && botTheFleetAProvinceRaisesAsItsViewShows(input, x)
              ? theSplits.theWorthAPortAddsToAProvinceToRaiseAHostInWhenTheRealmHasAnAdmiral
              : 0);
          if (!bestM || sc > bestM.sc) bestM = { x, sc, d };
        }
        if (bestM) {
          const muster = bestM.x;
          const path = botPathDirs(input, pi, P, muster.id, maxHops, false);
          if (path?.length) {
            input.door.writeTheOrdersOf(
              c.id,
              botFillOrders(
                input,
                c,
                pre,
                path.map((d) => aMoveOrderOnThePath(d, 'March to muster at ' + (muster.name ?? ''))),
              ),
            );
            return;
          }
        }
      }
      // At the edge with nothing winnable: hold, watch and drill (muster orders still apply).
      input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, pre, []));
    });
    // the Broker's word of a king, where his king's turn was planned before his signature orders were asked
    const theKing = all.find((c) => c.isKing);
    const theWord = theKing && theWordOfAKingABotsKingBuys(input, theKing, (L.sig ??= {}));
    if (theWord) {
      const orders = [...(input.door.theOrdersOf(theKing.id) ?? [])];
      if (!botPutSpring(orders, theWord)) orders.splice(THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 1, 1, theWord);
      input.door.writeTheOrdersOf(theKing.id, orders);
    }
    theHolyWarOnceTheMarchIsPlanned(input, L); // a Divine realm's crusade and its conquests' consecrations
    theRitesOnceTheMarchIsPlanned(input, L); // a Pagan realm's rites paid for, and its king's mist
    theNightAttackOnceTheMarchIsPlanned(input); // R-464: an Evil king's first step into land he attacks, by night
    itsLoneHeroesGarrisonItsEmptyLand(input, L); // a Good realm's
    theNecromancersRaiseTheDead(input, L); // an Undead realm's, in the phases their plans have to spare
    itsLoneHeroesBlightItsPoorLand(input, L); // R-569: its heroes with nothing else to do
    theDeadAreBroughtToTheKing(input); // R-566: and its king's host gathers them
    botRunSlayerSchool(input, roles); // 2026-09-28 (a maintainer): mentors for the slayer, in their spare phases
  });
}
