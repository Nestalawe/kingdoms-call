import { invisibilityWouldHideTheHeroNow } from '../rules-on-plain-values/whether-a-heros-invisibility-hides-him-now.ts';
import {
  theCastOfInvisibilityAComputerMageGives,
  theKingAComputerMageHidesWithInvisibility,
} from './the-king-a-computer-mage-hides-with-invisibility.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { unitBaseStrength } from '../rules-on-plain-values/unit-types-and-base-strength.ts';
import {
  BOT_DEF_BONUS,
  BOT_HEX_DIRS,
  BOT_SEA_ALL,
  botBattleForce,
  botEffForce,
  botForceStrength,
  botMarginFor,
  botSees,
  botTheNeighbourOnTheMap,
  botTheProvinceOnTheMap,
  botTheProvincesOnTheMap,
  botTheProvinceAsItsViewListsIt,
  botTheGarrisonAsItsViewListsIt,
  botTheNameOfAProvinceAsItsViewGivesIt,
  theProvinceAsTheRealmSeesItNow,
  botTargetDefence,
  botTuning,
  botVisibleCharsIn,
  botMapAsKnown,
  theCompaniesOfAHostAsTheRealmSeesThem,
  botTheHolderAsItsMapShows,
  botTheWealthItKnowsOf,
  doesItWaitForWordOfTheKingIn,
} from './intel.ts';
import { whetherTheRealmHasConceded } from '../rules-on-plain-values/whether-a-realm-has-conceded.ts';
import {
  BOT_P1,
  botEnemyChars,
  botEnemyHostsIn,
  botFieldRecruitTokens,
  botGarrisonOrder,
  botHomeId,
  botInContact,
  botIsTeach,
  botIsValuable,
  botLedger,
  botMoveOrder,
  botNearbyThreat,
  botRecruitOrder,
  botRoles,
  botCastLimit,
  botSchoolLevelTheOrderCounts,
} from './strategy.ts';
import { skillLevel } from '../titles/perks.ts';
import { theNameOfTheSpell } from './the-name-of-a-spell-by-its-slug.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { hexDistP } from '../world/map-helpers.ts';
import type { PhaseOrder } from '../../schemas/orders-a-realm-submits.ts';
import type { ABotRealmsLedger, AProvinceTheBotsNameByItsId, AProvinceTheBotsNameByItsIdAndPlace } from './intel.ts';
import type { Army, Character } from '../../schemas/saved-game-state.ts';
import type {
  TheInputAComputerRealmPlansFrom,
  TheInputsOfTheComputerRealmsBySeat,
} from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import {
  THE_WEIGHTS_OF_THE_SEAT_IN_PLAY,
  eachComputerRealmPlansFromItsInputInItsSeat,
} from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import { THE_ORDERS_A_HERO_GIVES_IN_A_SEASON } from '../rules-on-plain-values/the-orders-a-hero-gives-in-a-season-and-the-hit-points-he-has-when-his-maximum-is-not-written.ts';
import { botRelationRaw, botTurnCache, whetherTheProvinceIsItsOwnAsItsViewShows } from './intel.ts';
import { botAtWar } from './strategy.ts';
import { theMapsColumnsAndRows } from './intel.ts';
import { aPaddingOrder } from './the-bots-record-of-their-choices-per-realm-per-turn-kept-outside-the-save.ts';
/** A province as the pass names it: by its id and its place on the map, as the realm's view lists it. */
type AProvinceOnTheMap = AProvinceTheBotsNameByItsIdAndPlace;
/** A province's land as the realm sees it now (its view, as the report and its order forms give it), '' where
 *  its view gives none. */
function theLandOf(input: TheInputAComputerRealmPlansFrom, P: AProvinceTheBotsNameByItsId): string {
  return theProvinceAsTheRealmSeesItNow(input, input.seat, P).terrain ?? '';
}
/** A province's name as the realm's view gives it, '' where it gives none. */
function theNameOf(input: TheInputAComputerRealmPlansFrom, P: AProvinceTheBotsNameByItsId): string {
  return botTheNameOfAProvinceAsItsViewGivesIt(input, P.id) ?? '';
}
/** Whether the realm's map shows a battle left unresolved in a province (its view). */
function aBattleStandsUnresolvedIn(input: TheInputAComputerRealmPlansFrom, P: AProvinceTheBotsNameByItsId): boolean {
  return Boolean(botTheProvinceAsItsViewListsIt(input, P.id)?.battleUnresolved);
}
/** The companies a province raises, as the realm's view gives them. */
function theLeviesOf(input: TheInputAComputerRealmPlansFrom, P: AProvinceTheBotsNameByItsId): readonly string[] {
  return theProvinceAsTheRealmSeesItNow(input, input.seat, P).armyTypes;
}

const theOrdersAndReach = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.springPassOrdersAndReach;
const theUrgencies = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.springPassUrgency;
const theSteps = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.springPassSafeStepAndSecondFront;

// Its types: each parameter typed as wide as the body's guards, so each guard stays.
/** A phase's order as the pass reads a plan: an order, or a gap the plan holds. */
type AnOrderAsThePassReadsIt = PhaseOrder | null | undefined;
/** A unit as the pass reads it: a summoned one is `_temporary` (a mark the schema lacks). */
type AUnitAsThePassReadsIt = Army & { readonly _temporary?: boolean };
/** An order's target as words (`String`: a plan another pass wrote may hold its target as a number). */
function theTargetAsWords(o: { readonly target: unknown }): string {
  return String(o.target);
}
/** A hero's units, where the code guards them as if they may be missing. */
function theUnitsOf(c: Character): readonly AUnitAsThePassReadsIt[] {
  return asItsGuardReadsIt(c.armies) ?? [];
}
/** A hero's plan, which every hero the pass writes for holds (the pass takes only those with one): for none, the
 *  TypeError its read threw. */
function thePlanOf(input: TheInputAComputerRealmPlansFrom, id: number): AnOrderAsThePassReadsIt[] {
  const plan = input.door.theOrdersOf(id);
  if (plan === undefined) throw new TypeError("Cannot read properties of undefined (reading '0')");
  return plan;
}
/** The fewest attacks a march can lie between: a weights file's least below it still asks for two, so the
 *  forced march never reads a second attack that isn't there. */
const THE_FEWEST_ATTACKS_A_MARCH_LIES_BETWEEN = 2;
/** One of a host's attacks this year, where a count read just before makes sure of it. */
function theAttackAt<Attack>(atk: readonly Attack[], n: number): Attack {
  const a = atk[n];
  if (a === undefined) throw new TypeError("Cannot read properties of undefined (reading 'i')");
  return a;
}

// The bots' own sets of the hero orders: each a list of the orders' rows' keys, as the pass has always read it.
/** The errands that keep an unarmed hero beside an enemy host on purpose, so the evacuation (V) leaves him there: a
 *  Steal, a Spy, an Encounter, a Challenge, a Grand Heist, an Assassinate and a Sabotage. */
const theErrandsThatKeepAnUnarmedBotHeroBesideAnEnemyHostOnPurpose: readonly string[] = [
  THE_HERO_ORDERS.steal.key,
  THE_HERO_ORDERS.spy.key,
  THE_HERO_ORDERS.encounter.key,
  THE_HERO_ORDERS.challenge.key,
  THE_HERO_ORDERS.grand_heist.key,
  THE_HERO_ORDERS.assassinate.key,
  THE_HERO_ORDERS.sabotage.key,
];
/** The errands that keep a hero at a general's side from carrying a feint (T3) or a second front (S): a Steal, a Spy,
 *  an Encounter, a Challenge and a Hire. */
const theErrandsThatKeepABotHeroFromAFeintOrASecondFront: readonly string[] = [
  THE_HERO_ORDERS.steal.key,
  THE_HERO_ORDERS.spy.key,
  THE_HERO_ORDERS.encounter.key,
  THE_HERO_ORDERS.challenge.key,
  THE_HERO_ORDERS.hire.key,
];

// ══ PHASE-ONE PASS (2026-09-29, a maintainer: "use phase 1 orders wisely") ═════════════════════════════════
// Engine facts it relies on: within a phase every NON-MOVING order (recruit, hand-over, cast,
// challenge…) resolves before anyone's Move, the Defend step sits between the two, a host caught on a
// war front fights at the END of Spring, a stalled battle resumes at the top of every phase, and a
// Flooded province is sea for the rest of the year (land armies there are stranded, none may enter).
// So what a bot writes into Spring (phase 1) happens before any enemy can march.
// Stage 'muster' (after the movement planner, BEFORE the economy — first claim on the chest):
//   W. WAR CHEST — the ledger holds back gold for every host in contact (botLedger); it is released
//      here, spent on those hosts' musters first, and whatever is left goes back to the economy.
//   A. TRIAGE — (1) a host on an enemy's ground or beside an enemy host, not locked in battle and
//      clearly outmatched, withdraws in Spring; (2) a host outmatched by an enemy host NEXT DOOR: if that
//      host is pinned by a Flood (botPins) the Flood goes off in Spring and the host withdraws in the
//      second phase ("flood, then retreat"); unpinned and badly outmatched, it withdraws in Spring. The
//      capital and Rich land are held instead (muster + pin).
//   R. RELIEF — a host locked in battle is joined in Spring by any armed character of ours standing
//      next door with nothing better to do; a feeder hands it his column in the second phase.
//   V. EVACUATION — an unarmed character (the king included) sharing a province with an enemy host, or
//      the king beside one on ground we cannot hold, leaves in Spring (or cloaks with Invisibility).
//   B. MUSTER — a host in contact in an OWNED province (a battle there does not stop it) with no
//      muster in its plan gets one in Spring, with an emergency levy past the wage ceiling.
// Stage 'order' (after every other pass):
//   E. NO SELF-FLOOD — a Flood on ground our own host stands on or marches into is struck out.
//   P. PINS — every Flood pin (botPins) is written into its caster's Spring.
//   B–D. REORDER — a stable sort of each plan's pre-move block: strikes first, musters in contact next,
//      guard magic and the watch under threat after them, then a hire, the rest last (the weights' `springPassUrgency`).
// Reordering is confined to the orders before the first move (all resolve in the starting province).
// The pass's tuning, BOT_P1, and its contact tests, botEnemyHostsIn and botInContact, are in bots/strategy.ts.
export function botOrderDest(
  input: TheInputAComputerRealmPlansFrom,
  cur: AProvinceOnTheMap | null | undefined,
  o: AnOrderAsThePassReadsIt,
) {
  if (!cur || !o) return null;
  if (theTargetAsWords(o).startsWith('dir:'))
    return botTheNeighbourOnTheMap(input, cur, BOT_HEX_DIRS.indexOf(theTargetAsWords(o).slice(4)));
  const n = Number(o.target);
  return Number.isFinite(n) ? botTheProvinceOnTheMap(input, n) : null;
}
export function botIsFiller(o: AnOrderAsThePassReadsIt) {
  return (
    !o ||
    (o.action === THE_HERO_ORDERS.defend.key && o.desc !== 'Watch') ||
    ((o.action === THE_HERO_ORDERS.practice.key ||
      o.action === THE_HERO_ORDERS.explore.key ||
      o.action === THE_HERO_ORDERS.research.key) &&
      !botIsTeach(o))
  );
}
// FLOOD PINS (2026-09-29, a maintainer: flood to slow the enemy, and to lock a host in place while we strike
// elsewhere). Chosen from the start-of-year board, lazily, before the movement planner reads them:
// every visible at-war enemy host on land not ours, bordering our land or within two hexes of a host
// of ours, that no host / garrison of ours beside it could meet at BOT_PIN_EDGE, strongest first, each
// given to one of our Elemental casters standing NEXT to it (never in it) with a casting to spare.
// The planner treats a pinned province as sea this year — no attack into it, and no longer a "trap"
// beside a target — so the generals strike the unflooded provinces around it instead.
// The weights of the seat in play, `springPass`, `springPassOrdersAndReach`, `springPassUrgency` and `springPassSafeStepAndSecondFront`.
export const BOT_PIN_EDGE = (): number =>
  THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.springPass.theTimesAnEnemyHostsStrengthAtWhichItIsBeatableWhereItStands;
export function botPins(input: TheInputAComputerRealmPlansFrom) {
  const pi = input.seat;
  const cache = botTurnCache(input);
  cache.pins ??= {};
  const held = cache.pins[pi];
  if (held) return held;
  const pins = new Map<number, number>();
  cache.pins[pi] = pins;
  if (!botAtWar(input)) return pins;
  const mine = input.heroes().filter((c) => asItsGuardReadsIt(c) && c.alive && c.player === pi && !c._isHeir);
  const casters = mine.filter((c) => botSchoolLevelTheOrderCounts(input, c, 'elemental') >= 1); // its items' levels too (KD-576)
  if (!casters.length) return pins;
  const hosts = mine.filter((c) => theUnitsOf(c).length);
  const cands: { X: AProvinceOnTheMap; s: number }[] = [];
  // its own land from its view; a seen host as its report shows it; each province as its view lists it,
  // its true land where an illusion fools only the map
  const itHolds = (P: AProvinceOnTheMap): boolean => whetherTheProvinceIsItsOwnAsItsViewShows(input, P);
  botTheProvincesOnTheMap(input).forEach((X) => {
    if (theLandOf(input, X) === 'sea' || itHolds(X) || !botSees(input, pi, X.id)) return;
    const foes = botEnemyHostsIn(input, X);
    if (!foes.length) return;
    if (hosts.some((h) => h.location === X.id)) return;
    const s = foes.reduce((t, e) => t + botForceStrength(theCompaniesOfAHostAsTheRealmSeesThem(input, pi, e)), 0);
    let border = false,
      best = 0;
    for (let i = 0; i < 6; i++) {
      const K = botTheNeighbourOnTheMap(input, X, i);
      if (!K) continue;
      const itsOwn = itHolds(K);
      if (itsOwn) border = true;
      let f = itsOwn ? botForceStrength(botTheGarrisonAsItsViewListsIt(input, K)) : 0;
      hosts.forEach((h) => {
        if (h.location === K.id) f += botForceStrength(h.armies);
      });
      if (f > best) best = f;
    }
    const near = hosts.some((h) => {
      const H = botTheProvinceOnTheMap(input, h.location);
      return (
        H &&
        hexDistP(H, X, theMapsColumnsAndRows(input).cols) <=
          theOrdersAndReach.theHopsWithinWhichAHostCountsAsNearAProvince
      );
    });
    if (!border && !near) return;
    if (best >= s * BOT_PIN_EDGE()) return; // beatable where it stands — let it come, or go and break it
    cands.push({ X, s });
  });
  cands.sort((a, b) => b.s - a.s);
  const used = new Map<number, number>();
  cands.forEach(({ X }) => {
    const cs = casters
      .filter((c) => {
        const P = botTheProvinceOnTheMap(input, c.location);
        return P && P.id !== X.id && botAdj(input, P, X) && (used.get(c.id) ?? 0) < botCastLimit(input, c, 'elemental');
      })
      .sort((a, b) => (theUnitsOf(a).length ? 1 : 0) - (theUnitsOf(b).length ? 1 : 0))[0]; // an unarmed mage before a general
    if (cs) {
      pins.set(X.id, cs.id);
      used.set(cs.id, (used.get(cs.id) ?? 0) + 1);
    }
  });
  return pins;
}
// Write "Flood X" into a character's Spring: drop a filler from the pre-move block (or the last
// phase if it is a filler, shifting the plan a phase); make room in the school's casting limit.
export function botAdj(
  input: TheInputAComputerRealmPlansFrom,
  A: AProvinceOnTheMap | null | undefined,
  B: AProvinceOnTheMap | null | undefined,
) {
  if (!A || !B) return false;
  if (A.id === B.id) return true;
  for (let i = 0; i < 6; i++) {
    const N = botTheNeighbourOnTheMap(input, A, i);
    if (N?.id === B.id) return true;
  }
  return false;
}
export function botPutSpring(o: AnOrderAsThePassReadsIt[], order: PhaseOrder) {
  let end = o.findIndex((x) => x && BOT_P1.reloc.has(x.action));
  if (end < 0) end = THE_ORDERS_A_HERO_GIVES_IN_A_SEASON;
  const fi = o.findIndex((x, i) => i < end && botIsFiller(x));
  if (fi >= 0) {
    o.splice(fi, 1);
    o.unshift(order);
    return true;
  }
  if (botIsFiller(o[THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 1])) {
    o.splice(THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 1, 1);
    o.unshift(order);
    return true;
  }
  return false;
}
export function botSafeStep(
  input: TheInputAComputerRealmPlansFrom,
  P: AProvinceOnTheMap,
  awayFrom: AProvinceOnTheMap | null,
) {
  const pi = input.seat;
  // a neighbour as its view lists it, its true land where an illusion fools only the map
  let best: { N: AProvinceOnTheMap; i: number; sc: number } | null = null;
  for (let i = 0; i < 6; i++) {
    const N = botTheNeighbourOnTheMap(input, P, i);
    if (!N || theLandOf(input, N) === 'sea') continue;
    // its own land from its view where the turn kept the world; an ally's holding as its map shows it (its view,
    // else as last seen)
    const holder = botTheHolderAsItsMapShows(input, N);
    const own = whetherTheProvinceIsItsOwnAsItsViewShows(input, N),
      ally = holder != null && botRelationRaw(input, pi, holder) === THE_STATES_TWO_REALMS_STAND_IN.allied;
    if (!own && !ally) continue;
    if (botEnemyHostsIn(input, N).length) continue;
    let near = 0;
    for (let j = 0; j < 6; j++) {
      const K = botTheNeighbourOnTheMap(input, N, j);
      if (K && botEnemyHostsIn(input, K).length) near++;
    }
    const sc =
      (own ? theSteps.theWorthOfAnOwnProvinceAsASafeStep : 0) +
      (N.id === botHomeId(input) ? theSteps.theWorthOfTheHomeProvinceAsASafeStep : 0) +
      // its wealth as the realm's picture of it holds it, seen now or as last seen
      botTheWealthItKnowsOf(input, N) -
      near * theSteps.theWorthLostForEachNeighbourWithAnEnemyHostAsASafeStep +
      (awayFrom
        ? hexDistP(N, awayFrom, theMapsColumnsAndRows(input).cols) *
          theSteps.theWorthOfEachHopAwayFromAThreatenedProvinceAsASafeStep
        : 0);
    if (!best || sc > best.sc) best = { N, i, sc };
  }
  return best;
}
// THE EMERGENCY LEVY: `body` runs with the realm's wage ceiling raised as for an enemy at hand (BOT_P1.levyCap, at least
// BOT_P1.levyWages above what it pays now), and the ceiling is put back however `body` ends. The muster in contact and
// the garrison levy before a king's flight both raise companies under it.
export function botUnderTheEmergencyLevy<T>(L: ABotRealmsLedger, body: () => T): T {
  const cap0 = L.upkeepCap;
  L.upkeepCap = Math.max(cap0 * BOT_P1.levyCap, (L.upkeep || 0) + BOT_P1.levyWages);
  try {
    return body();
  } finally {
    L.upkeepCap = cap0;
  }
}
// GARRISON LEVY (bot improvements, 2026-11): what a character leaving province P of ours raises into its garrison as
// he goes, under the emergency levy past the wage ceiling: the field companies P recruits, else its garrison companies.
export function botGarrisonLevy(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  P: AProvinceOnTheMap,
  L: ABotRealmsLedger,
): PhaseOrder | null {
  if (!whetherTheProvinceIsItsOwnAsItsViewShows(input, P) || !theLeviesOf(input, P).length) return null;
  return botUnderTheEmergencyLevy(L, () => {
    const toks = botFieldRecruitTokens(input, c, P, L).filter((t) => !BOT_SEA_ALL.has(t.split('|')[0] ?? ''));
    const ro = botRecruitOrder(toks, null);
    if (ro)
      return {
        ...ro,
        target: ro.target + ',to:garrison',
        desc: 'Raise the garrison of ' + theNameOf(input, P) + ' (' + ro.desc.toLowerCase() + ', the enemy is at hand)',
      };
    const go = botGarrisonOrder(input, P, L);
    return go ? { ...go, desc: go.desc + ' (the enemy is at hand)' } : null;
  });
}
export function runBotPhaseOne(theInputs: TheInputsOfTheComputerRealmsBySeat, stage: string) {
  const MUSTER = stage === 'muster';
  if (!theInputs.size) return;
  eachComputerRealmPlansFromItsInputInItsSeat(theInputs, (input, pi) => {
    if (whetherTheRealmHasConceded(input.realm())) return;
    const L = botLedger(input);
    if (MUSTER && L.warChest) {
      L.budget += L.warChest;
      L.warChest = 0;
    } // W: the chest opens for the hosts in contact
    const mine = input
      .heroes()
      .filter((c) => c.alive && c.player === pi && !c._isHeir && Array.isArray(input.door.theOrdersOf(c.id)));
    const leaderIds = new Set<number>(asItsGuardReadsIt(botRoles(input).leaders) ?? []);
    const pins = botPins(input),
      pinCasters = new Set(pins.values());
    const spring = new Set<number>(); // characters whose plans this pass rewrote outright
    // its own land from its view; another realm's holding as its map shows it, seen now or as last seen;
    // each province as its view lists it, its true land where an illusion fools only the map
    const itHolds = (P: AProvinceOnTheMap | null | undefined) => whetherTheProvinceIsItsOwnAsItsViewShows(input, P);
    const valuable = (P: AProvinceOnTheMap) => itHolds(P) && botIsValuable(input, P);
    const hold = (d?: string): PhaseOrder => ({ action: 'defend', target: '', extra: '', desc: (d ?? '') || 'Hold' });
    /** A plain hold, a hero's free phase padded (marked in the bots' record of their choices). */
    const aPaddingHold = () => aPaddingOrder(input, 'hold', hold());
    if (MUSTER) {
      // ── A: triage ──
      mine.forEach((c) => {
        const o = thePlanOf(input, c.id);
        const P = botTheProvinceOnTheMap(input, c.location);
        if (!P || !theUnitsOf(c).length || aBattleStandsUnresolvedIn(input, P)) return;
        const first = o[0];
        if (first?.action === THE_HERO_ORDERS.move.key && !(first.desc || '').startsWith('Advance')) return; // already marching somewhere on purpose
        // its own hosts here, each defending the province where it is the realm's own (Shield of the Realm and
        // a race gift's defending side, as its garrison there is weighed), else on no side
        const asItsOwnHostsStandHere = itHolds(P)
          ? { defending: true, theOwnerOfTheProvinceItDefends: pi, theProvinceItDefends: P.id }
          : {};
        let mineStr = 0;
        botVisibleCharsIn(input, pi, P).forEach((x) => {
          if (x.player === pi) mineStr += botBattleForce(input, x, null, theLandOf(input, P), asItsOwnHostsStandHere);
        });
        // the holder of the province its own hero stands in, as its map shows it
        const theHolderHere = theProvinceAsTheRealmSeesItNow(input, pi, P).owner;
        const onEnemy =
            theHolderHere != null &&
            theHolderHere !== pi &&
            botRelationRaw(input, pi, theHolderHere) === THE_STATES_TWO_REALMS_STAND_IN.atWar,
          here = botEnemyHostsIn(input, P);
        if (onEnemy || here.length) {
          // A1
          let foe = onEnemy ? botTargetDefence(input, P) : 0;
          if (!onEnemy)
            here.forEach((e) => {
              // each seen host as the realm's report shows it, here and next door
              foe += botBattleForce(
                input,
                e,
                theCompaniesOfAHostAsTheRealmSeesThem(input, pi, e),
                theLandOf(input, P),
                {
                  defending: true,
                  viewerPi: pi,
                  theOwnerOfTheProvinceItDefends: theHolderHere,
                  theProvinceItDefends: P.id,
                  theRealmItFights: pi,
                },
              );
            });
          if (foe > 0 && mineStr < foe * BOT_P1.retreatRatio) {
            const st = botSafeStep(input, P, null);
            if (st) {
              const out = [
                botMoveOrder(
                  st.i,
                  'Withdraw from ' + theNameOf(input, P) + ' to ' + theNameOf(input, st.N) + ' (outmatched)',
                ),
              ];
              if (itHolds(st.N)) {
                const ro = botRecruitOrder(
                  botFieldRecruitTokens(input, c, st.N, L).filter((t) => !BOT_SEA_ALL.has(t.split('|')[0] ?? '')),
                  null,
                );
                if (ro) out.push(ro);
              }
              while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) out.push(aPaddingHold());
              input.door.writeTheOrdersOf(c.id, out);
              spring.add(c.id);
            }
          }
          return;
        }
        // A2 — the strongest enemy host next door
        let worst: { N: AProvinceOnTheMap; f: number } | null = null;
        for (let i = 0; i < 6; i++) {
          const N = botTheNeighbourOnTheMap(input, P, i);
          if (!N) continue;
          const f = botEnemyHostsIn(input, N).reduce(
            (t, e) =>
              t +
              botBattleForce(input, e, theCompaniesOfAHostAsTheRealmSeesThem(input, pi, e), theLandOf(input, P), {
                viewerPi: pi,
                theRealmItFights: pi,
              }),
            0,
          );
          if (f > 0 && (!worst || f > worst.f)) worst = { N, f };
        }
        if (!worst) return;
        const gar = itHolds(P)
          ? botBattleForce(input, null, botTheGarrisonAsItsViewListsIt(input, P), theLandOf(input, P), {
              defending: true,
              ownerPi: pi,
              theOwnerOfTheProvinceItDefends: pi,
              theProvinceItDefends: P.id,
            })
          : 0;
        const ratio = (mineStr + gar) / worst.f;
        if (ratio >= BOT_P1.retreatRatio || valuable(P)) return; // hold the capital and Rich land (muster + pin)
        const pinned = pins.has(worst.N.id);
        if (!pinned && ratio >= BOT_P1.fleeRatio) return;
        const st = botSafeStep(input, P, worst.N);
        if (!st) return;
        const mv = botMoveOrder(
          st.i,
          'Withdraw to ' + theNameOf(input, st.N) + (pinned ? ' behind the flood' : ' (outmatched)'),
        );
        const out: PhaseOrder[] = pinned ? [hold('Stand while the flood rises'), mv] : [mv];
        while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) out.push(aPaddingHold());
        input.door.writeTheOrdersOf(c.id, out);
        spring.add(c.id);
        if (pinned) {
          const cid = pins.get(worst.N.id);
          // the caster is a hero of its own (botPins takes its casters from them)
          const k = input.heroes().find((x) => x.id === cid);
          if (k && k.id !== c.id && k.location === c.location) {
            // the caster floods, then goes with the host
            const fl = {
              action: 'cast_spell',
              target: theNameOfTheSpell('flood'),
              extra: String(worst.N.id),
              desc: 'Flood ' + theNameOf(input, worst.N) + ' — strand the enemy host',
            };
            const ko: PhaseOrder[] = [fl, { ...mv, desc: 'Withdraw with ' + c.name }];
            while (ko.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) ko.push(aPaddingHold());
            input.door.writeTheOrdersOf(k.id, ko);
            spring.add(k.id);
          } else if (k?.id === c.id) {
            out[0] = {
              action: 'cast_spell',
              target: theNameOfTheSpell('flood'),
              extra: String(worst.N.id),
              desc: 'Flood ' + theNameOf(input, worst.N) + ' — strand the enemy host',
            };
          }
        }
      });
      // ── R: relieve a host locked in battle ──
      mine
        .filter(
          (h) =>
            theUnitsOf(h).length &&
            aBattleStandsUnresolvedIn(input, { id: h.location }) &&
            botEnemyHostsIn(input, botTheProvinceOnTheMap(input, h.location)).length,
        )
        .forEach((h) => {
          const B = botTheProvinceOnTheMap(input, h.location);
          if (!B) return; // the filter found it
          mine.forEach((x) => {
            if (x.id === h.id || spring.has(x.id) || !theUnitsOf(x).length || x.location === B.id) return;
            const X = botTheProvinceOnTheMap(input, x.location);
            if (!X || X.id === B.id || !botAdj(input, X, B) || aBattleStandsUnresolvedIn(input, X)) return;
            if (x._botRole === 'defender' && !itHolds(B)) return; // a post leaves only to save our own ground
            const o = input.door.theOrdersOf(x.id) ?? [];
            if (o.some((y) => y && BOT_P1.reloc.has(y.action))) return; // already marching
            if (botInContact(input, x) && itHolds(X) && botEnemyHostsIn(input, X).length) return; // besieged himself
            let d = -1;
            for (let i = 0; i < 6; i++) {
              const N = botTheNeighbourOnTheMap(input, X, i);
              if (N?.id === B.id) {
                d = i;
                break;
              }
            }
            if (d < 0) return;
            const out: PhaseOrder[] = [
              botMoveOrder(d, 'Reinforce ' + h.name + ' in the battle for ' + theNameOf(input, B)),
            ];
            if (!leaderIds.has(x.id))
              out.push({
                action: 'leave_army',
                target: 'all',
                extra: String(h.id),
                desc: 'Hand the column to ' + h.name,
              });
            while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) out.push(aPaddingHold());
            input.door.writeTheOrdersOf(x.id, out);
            spring.add(x.id);
          });
        });
      // ── V: evacuate the unarmed ──
      mine.forEach((c) => {
        if (theUnitsOf(c).length || spring.has(c.id) || pinCasters.has(c.id)) return;
        const o = thePlanOf(input, c.id);
        const P = botTheProvinceOnTheMap(input, c.location);
        if (!P) return;
        if (
          o.some(
            (x) =>
              x &&
              (BOT_P1.strike.has(x.target) ||
                theErrandsThatKeepAnUnarmedBotHeroBesideAnEnemyHostOnPurpose.includes(x.action)),
          )
        )
          return; // there on purpose
        if (o[0]?.action === THE_HERO_ORDERS.move.key) return;
        // a host always has a leader with armies, whom Invisibility never hides (R-158), so none is filtered out
        const here = botEnemyHostsIn(input, P);
        let danger = here.length > 0;
        if (!danger && c.isKing) {
          let f = 0;
          for (let i = 0; i < 6; i++) {
            const N = botTheNeighbourOnTheMap(input, P, i);
            if (N)
              botEnemyHostsIn(input, N).forEach((e) => {
                f += botForceStrength(theCompaniesOfAHostAsTheRealmSeesThem(input, pi, e)); // as its report shows it
              });
          }
          if (f > 0) {
            let def = itHolds(P) ? botForceStrength(botTheGarrisonAsItsViewListsIt(input, P)) : 0;
            botVisibleCharsIn(input, pi, P).forEach((x) => {
              if (x.player === pi) def += botForceStrength(x.armies);
            });
            danger = def < f;
          }
        }
        if (!danger) return;
        // Bot improvements (2026-11): leaving the capital or rich land of ours with an enemy host next door, he first raises
        // its garrison in Spring (orders that don't move resolve before anyone marches), with the emergency levy, and leaves
        // in the second phase. With an enemy host already here he leaves (or cloaks) at once: no phase is spent in its reach.
        const levy = valuable(P) && !here.length ? botGarrisonLevy(input, c, P, L) : null;
        // R-481: the cast comes first, so a king standing with him is hidden instead, where it would hide the king now
        const theKing = theKingAComputerMageHidesWithInvisibility(input, c, []);
        if (
          (Number(asItsGuardReadsIt(c.skills)?.illusory) || 0) >= 1 &&
          (invisibilityWouldHideTheHeroNow(c) || theKing !== null) && // R-158: it waits while he leads armies, so a leader leaves instead
          !o.some((x) => x?.target === theNameOfTheSpell('invisibility'))
        ) {
          o.unshift(
            theCastOfInvisibilityAComputerMageGives(
              theKing,
              theNameOfTheSpell('invisibility'),
              'Cast Invisibility (evacuate: an enemy host is at hand)',
            ),
          );
          if (levy) o.unshift(levy);
          o.length = THE_ORDERS_A_HERO_GIVES_IN_A_SEASON;
          spring.add(c.id);
          return;
        }
        const st = botSafeStep(input, P, P);
        if (!st) return;
        const out: PhaseOrder[] = [
          ...(levy ? [levy] : []),
          botMoveOrder(st.i, 'Evacuate to ' + theNameOf(input, st.N) + ' (an enemy host is at hand)'),
        ];
        while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) out.push(aPaddingHold());
        input.door.writeTheOrdersOf(c.id, out);
        spring.add(c.id);
      });
      // ── B: muster in contact (the war chest pays first) ──
      mine.forEach((c) => {
        if (spring.has(c.id) || !botInContact(input, c)) return;
        const o = thePlanOf(input, c.id);
        const P = botTheProvinceOnTheMap(input, c.location);
        if (!itHolds(P) || !theLeviesOf(input, P).length) return; // only in a province we control — a battle there does not stop it
        if (!(
          leaderIds.has(c.id) ||
          theUnitsOf(c).length >= theOrdersAndReach.theLeastUnitsAHeroLeadsToMusterInContactWhenHeIsNotAGeneral
        ))
          return;
        let end = o.findIndex((x) => x && BOT_P1.reloc.has(x.action));
        if (end < 0) end = THE_ORDERS_A_HERO_GIVES_IN_A_SEASON;
        if (end === 0 && /^(Attack|Assault|Lightning strike)/.test(o[0]?.desc ?? '')) return; // striking first outranks mustering
        if (
          o
            .slice(0, end)
            .some(
              (x) => x && (x.action === THE_HERO_ORDERS.recruit.key || x.action === THE_HERO_ORDERS.pickup_army.key),
            )
        )
          return;
        const toks = botUnderTheEmergencyLevy(L, () =>
          botFieldRecruitTokens(input, c, P, L).filter(
            (t) => !BOT_SEA_ALL.has(t.split('|')[0] ?? '') || c._botRole === 'admiral',
          ),
        );
        const ro = botRecruitOrder(toks, null);
        if (!ro) return;
        ro.desc += ' (war chest — the enemy is at hand)';
        botPutSpring(o, ro);
      });
      return;
    }
    // ═══ stage 'order' ═══
    const entered = new Set<number>();
    mine
      .filter((c) => theUnitsOf(c).length)
      .forEach((c) => {
        let cur = botTheProvinceOnTheMap(input, c.location);
        (input.door.theOrdersOf(c.id) ?? []).forEach((o) => {
          if (o?.action === THE_HERO_ORDERS.move.key) {
            const N = botOrderDest(input, cur, o);
            if (N) {
              entered.add(N.id);
              cur = N;
            }
          }
        });
      });
    mine.forEach((c) => {
      if (theUnitsOf(c).length) entered.add(c.location);
    });
    // E: never flood our own march or our own host
    mine.forEach((c) => {
      const o = thePlanOf(input, c.id);
      o.forEach((x, i) => {
        if (
          x?.action === THE_HERO_ORDERS.cast_spell.key &&
          x.target === theNameOfTheSpell('flood') &&
          entered.has(Number(x.extra))
        )
          o[i] = aPaddingHold();
      });
    });
    // P: every pin is cast in Spring by its caster
    pins.forEach((cid, Xid) => {
      if (entered.has(Xid)) return;
      const k = mine.find((x) => x.id === cid);
      if (!k) return;
      const o = thePlanOf(input, k.id);
      const X = botTheProvinceOnTheMap(input, Xid);
      if (!X) return;
      const first = o[0];
      if (
        first?.action === THE_HERO_ORDERS.cast_spell.key &&
        first.target === theNameOfTheSpell('flood') &&
        Number(first.extra) === Xid
      )
        return;
      o.forEach((x, i) => {
        if (
          x?.action === THE_HERO_ORDERS.cast_spell.key &&
          x.target === theNameOfTheSpell('flood') &&
          Number(x.extra) === Xid
        )
          o[i] = aPaddingHold();
      });
      const lim = botCastLimit(input, k, 'elemental'),
        EL = new Set([
          theNameOfTheSpell('flood'),
          theNameOfTheSpell('earthquake'),
          theNameOfTheSpell('elemental-summon'),
        ]);
      let n = o.filter((x) => x?.action === THE_HERO_ORDERS.cast_spell.key && EL.has(x.target)).length;
      for (let i = THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 1; i >= 0 && n >= lim; i--) {
        const x = o[i];
        if (
          x?.action === THE_HERO_ORDERS.cast_spell.key &&
          EL.has(x.target) &&
          !(x.target === theNameOfTheSpell('flood') && pins.has(Number(x.extra)))
        ) {
          o[i] = aPaddingHold();
          n--;
        }
      }
      if (n >= lim) return;
      botPutSpring(o, {
        action: 'cast_spell',
        target: theNameOfTheSpell('flood'),
        extra: String(Xid),
        desc: 'Flood ' + theNameOf(input, X) + ' — strand the enemy host',
      });
    });
    // T: TACTICS ON THE WRITTEN PLANS (2026-09-29, a maintainer: "implement all of your other tactics"). Every
    // attack a general has written this year is prepared in Spring by whoever of ours can reach it:
    //   T1 SOFTEN — Plague (humanoid units lose a level) and Illusory Terrain (defenders fight disoriented)
    //      over each attack target, cast in Spring by any caster of ours standing in or next to it with a
    //      casting to spare — before any move, so even a Spring assault meets a weakened garrison.
    //   T2 FORCED MARCH — a general with the march to spare and several attacks this year makes the march between
    //      them (or the approach to the first) a Forced March: a 50% chance to slip past a battle that
    //      would otherwise stop him short of his second target.
    //   T3 FEINT — (after the reorder) a general whose first target sits beside an enemy host that would
    //      turn the battle if it rode to its aid sends one unit with a hero at his side, in Spring, into
    //      ANOTHER province of that realm beside the host but not beside his target: a host on Defend
    //      answers the incursion and can no longer reach his target from where it has gone.
    const attacksOf = (g: Character) => {
      const out: { N: AProvinceOnTheMap; i: number }[] = [];
      let cur: AProvinceOnTheMap | null | undefined = botTheProvinceOnTheMap(input, g.location);
      (input.door.theOrdersOf(g.id) ?? []).forEach((x, i) => {
        if (
          !x ||
          !BOT_P1.reloc.has(x.action) ||
          x.action === THE_HERO_ORDERS.encounter.key ||
          x.action === THE_HERO_ORDERS.pursue.key
        )
          return;
        const N = botOrderDest(input, cur, x);
        if (!N) return;
        if (/^(Attack|Assault|Lightning strike)/.test(x.desc || '')) out.push({ N, i });
        cur = N;
      });
      return out;
    };
    const castsOf = (k: Character, school: string, spells: ReadonlySet<string>) =>
      (input.door.theOrdersOf(k.id) ?? []).filter(
        (x) => x?.action === THE_HERO_ORDERS.cast_spell.key && spells.has(x.target),
      ).length;
    const SCH: Readonly<Record<'illusory' | 'necromancy', ReadonlySet<string>>> = {
      illusory: new Set([
        theNameOfTheSpell('illusory-terrain'),
        theNameOfTheSpell('invisibility'),
        theNameOfTheSpell('phantasmal-armies'),
      ]),
      necromancy: new Set([
        theNameOfTheSpell('plague'),
        theNameOfTheSpell('curse'),
        theNameOfTheSpell('skeletal-armies'),
      ]),
    };
    const softened = new Set<string>();
    mine
      .filter((g) => theUnitsOf(g).length)
      .forEach((g) => {
        attacksOf(g).forEach(({ N }) => {
          if (theLandOf(input, N) === 'sea' || pins.has(N.id)) return;
          // another's holding as its map shows the holder, seen now or as last seen
          const holder = botTheHolderAsItsMapShows(input, N);
          const enemyThere = (holder != null && holder !== pi) || botEnemyHostsIn(input, N).length;
          if (!enemyThere) return;
          const softeners: readonly (readonly ['illusory' | 'necromancy', string])[] = [
            ['illusory', theNameOfTheSpell('illusory-terrain')],
            ['necromancy', theNameOfTheSpell('plague')],
          ];
          softeners.forEach(([school, spell]) => {
            if (softened.has(spell + ':' + String(N.id))) return;
            const k = mine.find((m) => {
              const P = botTheProvinceOnTheMap(input, m.location);
              if (!P || !botAdj(input, P, N)) return false;
              if (botSchoolLevelTheOrderCounts(input, m, school) < 1) return false; // its items' levels too (KD-576)
              if (
                (input.door.theOrdersOf(m.id) ?? []).some(
                  (x) => x?.action === THE_HERO_ORDERS.cast_spell.key && x.target === spell && Number(x.extra) === N.id,
                )
              )
                return true; // already on it
              return castsOf(m, school, SCH[school]) < botCastLimit(input, m, school);
            });
            if (!k) return;
            softened.add(spell + ':' + String(N.id));
            const o = thePlanOf(input, k.id);
            if (
              o.some(
                (x) => x?.action === THE_HERO_ORDERS.cast_spell.key && x.target === spell && Number(x.extra) === N.id,
              )
            ) {
              const i = o.findIndex(
                (x) => x?.action === THE_HERO_ORDERS.cast_spell.key && x.target === spell && Number(x.extra) === N.id,
              );
              const x = o[i];
              o.splice(i, 1);
              o.unshift(x);
              return;
            } // move it to Spring
            botPutSpring(o, {
              action: 'cast_spell',
              target: spell,
              extra: String(N.id),
              desc: spell + ' over ' + theNameOf(input, N) + ' (before ' + g.name + ' attacks)',
            });
          });
        });
        // T2 forced march
        if (skillLevel(g, 'march') >= theOrdersAndReach.theLeastMarchLevelFromWhichAGeneralPlansAForcedMarch) {
          const atk = attacksOf(g);
          const o = thePlanOf(input, g.id);
          if (
            atk.length >= THE_FEWEST_ATTACKS_A_MARCH_LIES_BETWEEN &&
            atk.length >= theOrdersAndReach.theLeastAttacksAGeneralPlansForAForcedMarchBetweenThem &&
            !o.some((x) => x?.action === THE_HERO_ORDERS.forced_march.key)
          ) {
            let j = -1;
            for (let i = theAttackAt(atk, 0).i + 1; i < theAttackAt(atk, atk.length - 1).i; i++) {
              if (o[i]?.action === THE_HERO_ORDERS.move.key) {
                j = i;
                break;
              }
            }
            if (j < 0) j = theAttackAt(atk, 1).i; // no march between them: the second assault itself goes in as a forced march
            const oj = o[j];
            if (j >= 0 && oj?.action === THE_HERO_ORDERS.move.key)
              o[j] = { ...oj, action: 'forced_march', desc: 'Forced March — ' + (oj.desc || 'march') };
          }
        }
      });
    // B–D: reorder each pre-move block
    mine.forEach((c) => {
      const o = thePlanOf(input, c.id);
      const P = botTheProvinceOnTheMap(input, c.location);
      if (!P) return;
      const hostsHere = botEnemyHostsIn(input, P);
      let hostsAdj = 0;
      for (let i = 0; i < 6; i++) {
        const N = botTheNeighbourOnTheMap(input, P, i);
        if (N) hostsAdj += botEnemyHostsIn(input, N).length;
      }
      const contact = botInContact(input, c),
        nearby = contact || botNearbyThreat(input, c);
      let end = o.findIndex((x) => x && BOT_P1.reloc.has(x.action));
      if (end < 0) end = THE_ORDERS_A_HERO_GIVES_IN_A_SEASON;
      const isEnemyChar = (id: string) => {
        // the realm of the hero its Charm names, as its report shows him: among the heroes it sees or those beside
        // its own (R-043)
        const view = input.view();
        const hisRealm = [...view.heroesItSees, ...view.heroesBesideItsOwn].find((x) => x.id === Number(id))?.player;
        return (
          hisRealm != null &&
          hisRealm !== pi &&
          botRelationRaw(input, pi, hisRealm) !== THE_STATES_TWO_REALMS_STAND_IN.allied
        );
      };
      const urgency = (x: AnOrderAsThePassReadsIt) => {
        if (!x) return 0;
        const a = x.action;
        if (a === THE_HERO_ORDERS.cast_spell.key && x.target === theNameOfTheSpell('invisibility'))
          return theUrgencies.theUrgencyOfAnOrderThatMustComeFirst; // the cloak stays ahead of the strikes it covers
        if (a === THE_HERO_ORDERS.cast_spell.key && BOT_P1.strike.has(x.target))
          return x.target === theNameOfTheSpell('charm') && !isEnemyChar(x.extra)
            ? theUrgencies.theUrgencyOfAHire
            : theUrgencies.theUrgencyOfAnOrderThatMustComeFirst; // a wanderer's Charm is a hire
        if (a === THE_HERO_ORDERS.challenge.key) return theUrgencies.theUrgencyOfAnOrderThatMustComeFirst;
        if (a === THE_HERO_ORDERS.steal.key && x.target !== 'garrison')
          return theUrgencies.theUrgencyOfAnOrderThatMustComeFirst;
        if (contact) {
          if (a === THE_HERO_ORDERS.recruit.key && !theTargetAsWords(x).includes('to:garrison'))
            return theUrgencies.theUrgencyOfAnOrderThatEasesAFightInContact;
          if (a === THE_HERO_ORDERS.pickup_army.key || a === THE_ALIGNMENT_ORDERS['perform-rite'].key)
            return theUrgencies.theUrgencyOfAnOrderThatEasesAFightInContact;
          if (a === THE_HERO_ORDERS.leave_army.key && leaderIds.has(Number(x.extra)))
            return theUrgencies.theUrgencyOfAnOrderThatEasesAFightInContact;
          if (a === THE_HERO_ORDERS.cast_spell.key && BOT_P1.gainSpell.has(x.target))
            return theUrgencies.theUrgencyOfAnOrderThatEasesAFightInContact;
        }
        if (
          a === THE_HERO_ORDERS.recruit.key &&
          theTargetAsWords(x).includes('to:garrison') &&
          itHolds(P) &&
          (hostsHere.length || hostsAdj)
        )
          return theUrgencies.theUrgencyOfAnOrderThatEasesAFightInContact;
        if (nearby) {
          if (a === THE_HERO_ORDERS.cast_spell.key && BOT_P1.guard.has(x.target))
            return theUrgencies.theUrgencyOfAnOrderThatGuardsAHeroWithAHostNearby;
          if (a === THE_HERO_ORDERS.feigned_retreat.key)
            return theUrgencies.theUrgencyOfAnOrderThatGuardsAHeroWithAHostNearby;
          if (a === THE_HERO_ORDERS.defend.key && x.desc === 'Watch')
            return theUrgencies.theUrgencyOfAnOrderThatGuardsAHeroWithAHostNearby;
        }
        if (a === THE_HERO_ORDERS.hire.key) return theUrgencies.theUrgencyOfAHire;
        return 0;
      };
      const block = o.slice(0, end).map((x, i) => ({ x, i, u: urgency(x) }));
      if (block.some((b) => b.u > theUrgencies.theUrgencyOfAHire)) {
        block.sort((a, b) => b.u - a.u || a.i - b.i);
        block.forEach((b, k) => {
          o[k] = b.x;
        });
      }
    });
    // T3: FEINT (see above)
    {
      const T = botTuning(input, pi);
      mine
        .filter(
          (g) =>
            leaderIds.has(g.id) && theUnitsOf(g).length >= theOrdersAndReach.theLeastUnitsAGeneralLeadsToPlanAFeint,
        )
        .forEach((g) => {
          const S = botTheProvinceOnTheMap(input, g.location);
          if (!S || aBattleStandsUnresolvedIn(input, S)) return;
          const atk = attacksOf(g);
          if (!atk.length) return;
          const t1 = theAttackAt(atk, 0).N;
          const mG = botMarginFor(input, g, T),
            def1 = botTargetDefence(input, t1),
            myF = botBattleForce(input, g, null, theLandOf(input, t1), {});
          if (myF < def1 * mG) return;
          let foe: { X: AProvinceOnTheMap; e: Character; f: number } | null = null;
          for (let i = 0; i < 6; i++) {
            const X = botTheNeighbourOnTheMap(input, t1, i);
            if (!X || X.id === S.id || theLandOf(input, X) === 'sea' || pins.has(X.id)) continue;
            for (const e of botEnemyHostsIn(input, X)) {
              if (botTheHolderAsItsMapShows(input, X) !== e.player) continue; // his realm's, as its map shows
              const f = botEffForce(input, e, theCompaniesOfAHostAsTheRealmSeesThem(input, pi, e), pi); // as its report shows
              if (!foe || f > foe.f) foe = { X, e, f };
            }
          }
          if (!foe || myF >= (def1 + foe.f * BOT_DEF_BONUS) * mG) return; // it could not turn the battle anyway
          const hero = mine.find(
            (h) =>
              h.id !== g.id &&
              h.location === g.location &&
              !h.isKing &&
              !theUnitsOf(h).length &&
              !spring.has(h.id) &&
              !pinCasters.has(h.id) &&
              (asItsGuardReadsIt(h.hp) ?? h.maxHp) >=
                h.maxHp * theOrdersAndReach.theShareOfHisMostHitPointsFromWhichAHeroTakesADetachmentFromAGeneral &&
              !(input.door.theOrdersOf(h.id) ?? []).some(
                (x) => x && theErrandsThatKeepABotHeroFromAFeintOrASecondFront.includes(x.action),
              ),
          );
          if (!hero) return;
          let A: { N: AProvinceOnTheMap; i: number } | null = null;
          for (let i = 0; i < 6; i++) {
            const N = botTheNeighbourOnTheMap(input, S, i);
            if (
              !N ||
              theLandOf(input, N) === 'sea' ||
              N.id === t1.id ||
              doesItWaitForWordOfTheKingIn(input, N.id) || // a rival king, and no word of his host yet
              botTheHolderAsItsMapShows(input, N) !== foe.e.player || // his realm's, as its map shows
              pins.has(N.id) ||
              entered.has(N.id)
            )
              continue;
            if (!botAdj(input, N, foe.X) || N.id === foe.X.id || botAdj(input, N, t1)) continue;
            A = { N, i };
            break;
          }
          if (!A) return;
          const unit = theUnitsOf(g)
            .filter((a) => asItsGuardReadsIt(a) && !a._temporary && !BOT_SEA_ALL.has(a.type))
            .sort((x, y) => unitBaseStrength(x) - unitBaseStrength(y))[0];
          if (!unit) return;
          const o = thePlanOf(input, g.id);
          const lv: PhaseOrder = {
            action: 'leave_army',
            target: unit.unitName || unit.type,
            extra: String(hero.id),
            desc:
              'Feint — ' +
              (unit.unitName || unit.type) +
              ' to ' +
              hero.name +
              ' to draw ' +
              foe.e.name +
              ' into ' +
              theNameOf(input, A.N),
          };
          if (!botPutSpring(o, lv)) return;
          const li = o.indexOf(lv);
          const blow = attacksOf(g)[0];
          if (blow && blow.i <= li) {
            o.splice(li, 1);
            while (o.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) o.push(aPaddingHold());
            return;
          } // the feint must go in before the blow falls
          const out: PhaseOrder[] = [];
          while (out.length < li) out.push(hold('Wait for the column'));
          out.push(
            botMoveOrder(
              A.i,
              'Feint on ' + theNameOf(input, A.N) + ' (draw ' + foe.e.name + ' away from ' + theNameOf(input, t1) + ')',
            ),
          );
          while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) out.push(aPaddingHold());
          input.door.writeTheOrdersOf(hero.id, out.slice(0, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON));
          spring.add(hero.id);
          entered.add(A.N.id);
        });
    }
    // S: SECOND FRONT (2026-09-29, a maintainer: attack more than one province a year). A general whose host can
    // spare a detachment strong enough to take ANOTHER province next to where he stands — and still beat
    // his own first target — hands it in Spring to an unarmed hero at his side (never the king, never a
    // pin caster), who marches on that province in the same phase (hand-overs resolve before moves).
    {
      const T = botTuning(input, pi),
        taken = new Set(entered);
      mine
        .filter(
          (g) =>
            leaderIds.has(g.id) &&
            theUnitsOf(g).length >= theOrdersAndReach.theLeastUnitsAGeneralLeadsToSendADetachmentToASecondFront &&
            !spring.has(g.id),
        )
        .forEach((g) => {
          const o = thePlanOf(input, g.id);
          const P = botTheProvinceOnTheMap(input, g.location);
          if (!P || aBattleStandsUnresolvedIn(input, P)) return;
          let cur: AProvinceOnTheMap = P,
            t1: AProvinceOnTheMap | null = null;
          for (const x of o) {
            if (!x) continue;
            if (x.action === THE_HERO_ORDERS.move.key) {
              const N = botOrderDest(input, cur, x);
              if (!N) break;
              if (/^(Attack|Assault)/.test(x.desc || '')) {
                t1 = N;
                break;
              }
              cur = N;
            }
          }
          const hero = mine.find(
            (h) =>
              h.id !== g.id &&
              h.location === g.location &&
              !h.isKing &&
              !theUnitsOf(h).length &&
              !spring.has(h.id) &&
              !pinCasters.has(h.id) &&
              (asItsGuardReadsIt(h.hp) ?? h.maxHp) >=
                h.maxHp * theOrdersAndReach.theShareOfHisMostHitPointsFromWhichAHeroTakesADetachmentFromAGeneral &&
              !(input.door.theOrdersOf(h.id) ?? []).some(
                (x) => x && theErrandsThatKeepABotHeroFromAFeintOrASecondFront.includes(x.action),
              ),
          );
          if (!hero) return;
          const mH = botMarginFor(input, hero, T),
            mG = botMarginFor(input, g, T);
          let best: { N: AProvinceOnTheMap; i: number; d: number; terrain: string; sc: number } | null = null;
          // each neighbour's land and holder as the realm's own map gives them (R-043)
          const theMap = botMapAsKnown(input, pi);
          for (let i = 0; i < 6; i++) {
            const N = botTheNeighbourOnTheMap(input, P, i);
            const shown = N ? theMap[N.id] : undefined;
            const terrain = shown?.terrain;
            const holder = shown?.owner;
            if (
              !N ||
              terrain == null ||
              terrain === 'sea' ||
              holder === pi ||
              taken.has(N.id) ||
              pins.has(N.id) ||
              N.id === t1?.id ||
              doesItWaitForWordOfTheKingIn(input, N.id) // a rival king, and no word of his host yet
            )
              continue;
            if (holder != null && botRelationRaw(input, pi, holder) !== THE_STATES_TWO_REALMS_STAND_IN.atWar) continue;
            const d = botTargetDefence(input, N) + botEnemyChars(input, N).force * BOT_DEF_BONUS;
            const sc =
              // its wealth as the realm's picture of it holds it, seen now or as last seen
              botTheWealthItKnowsOf(input, N) * theSteps.theWorthOfEachPointOfTaxInChoosingASecondFrontsTarget +
              (holder != null ? theSteps.theWorthOfAProvinceSomeRealmHoldsInChoosingASecondFrontsTarget : 0) -
              d / theSteps.theNumberByWhichADefenceIsDividedInChoosingASecondFrontsTarget;
            if (!best || sc > best.sc) best = { N, i, d, terrain, sc };
          }
          if (!best) return;
          // weakest units first until the detachment would take N
          const ranked = theUnitsOf(g)
            .filter((a) => asItsGuardReadsIt(a) && !a._temporary && !BOT_SEA_ALL.has(a.type))
            .map((a) => ({ a, v: unitBaseStrength(a) }))
            .sort((x, y) => x.v - y.v);
          const give: AUnitAsThePassReadsIt[] = [];
          for (const r of ranked) {
            if (best.d <= 0 && give.length >= 1) break;
            give.push(r.a);
            if (botBattleForce(input, hero, give, best.terrain, {}) >= best.d * mH) break;
          }
          if (
            !give.length ||
            give.length >=
              theUnitsOf(g).length - theOrdersAndReach.theMostUnitsAGeneralKeepsForASecondFrontsDetachmentToBeRefused
          )
            return;
          if (best.d > 0 && botBattleForce(input, hero, give, best.terrain, {}) < best.d * mH) return;
          if (t1) {
            const keep = theUnitsOf(g).filter((a) => !give.includes(a));
            if (botBattleForce(input, g, keep, theLandOf(input, t1), {}) < botTargetDefence(input, t1) * mG) return;
          }
          const lv: PhaseOrder = {
            action: 'leave_army',
            target: give.map((a) => a.unitName || a.type).join(','),
            extra: String(hero.id),
            desc:
              'Second front — ' +
              String(give.length) +
              ' unit' +
              (give.length !== 1 ? 's' : '') +
              ' to ' +
              hero.name +
              ' for ' +
              theNameOf(input, best.N),
          };
          if (!botPutSpring(o, lv)) return;
          const li = o.indexOf(lv);
          const ho = input.door.theOrdersOf(hero.id) ?? [];
          const keepCasts = ho.filter(
            (x, i) =>
              x?.action === THE_HERO_ORDERS.cast_spell.key &&
              BOT_P1.strike.has(x.target) &&
              i < theOrdersAndReach.theFirstOrdersOfAHeroWhereStrikeCastsAreKeptWhenHeTakesASecondFront,
          );
          const out: AnOrderAsThePassReadsIt[] = [...keepCasts];
          while (out.length < li) out.push(hold('Wait for the column'));
          out.push(
            botMoveOrder(
              best.i,
              (best.d > 0 ? 'Attack ' : 'Advance on ') + theNameOf(input, best.N) + ' (second front)',
            ),
          );
          while (out.length < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON)
            out.push(aPaddingOrder(input, 'hold-the-ground-won', hold('Hold ' + theNameOf(input, best.N))));
          input.door.writeTheOrdersOf(hero.id, out.slice(0, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON));
          spring.add(hero.id);
          taken.add(best.N.id);
        });
    }
  });
}
