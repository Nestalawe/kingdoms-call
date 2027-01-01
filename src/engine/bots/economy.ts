import type { ProvinceAsSeen } from '../sight/what-each-realm-may-see-of-the-world.ts';
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { SPELL_DEFS_P } from '../../content/kingdoms-call-data.ts';
import { SKILL_LABELS } from '../army-tables.ts';
import {
  theBaseChanceAPracticeAloneRaisesASkill,
  THE_FACTOR_A_PEER_BESIDE_HIM_MULTIPLIES_A_HEROS_PRACTICE_BY,
  THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN,
} from '../rules-on-plain-values/the-chance-a-practice-alone-raises-a-skill-and-the-price-and-wage-a-druid-or-a-host-leader-cuts.ts';
import {
  BOT_HEX_DIRS,
  BOT_SEA_ALL,
  botTheHeroAsItsViewShowsHim,
  botTheNeighbourOnTheMap,
  botTheProvinceOnTheMap,
} from './intel.ts';
import { doesHisHostWaitForTheOther } from './the-second-host-a-realm-raises-once-its-king-leads-six-companies.ts';
import { BOT_SPECIALIST_SKILLS } from './specialist-skills.ts';
import {
  BOT_SPECIALIST_ROLES,
  botCastLimit,
  botFieldRecruitTokens,
  botGarrisonOrder,
  botHireOrder,
  botInContact,
  botIsTeach,
  botLedger,
  botNearbyThreat,
  botRecruitOrder,
  botRoles,
} from './strategy.ts';
import {
  botDrillUseful,
  botPracticeSkill,
} from '../orders/the-skill-a-computer-realms-hero-practises-next-and-whether-drilling-his-troops-helps.ts';
import { BOT_SCHOOLS } from './schools.ts';
import {
  doesAComputerRealmPayARansom,
  mayACaptivesRealmPayHisRansomInTheTurn,
  theRansomOfACaptive,
} from '../rules-on-plain-values/ransom-who-may-be-taken-captive-and-the-province-nearest-a-realms-home.ts';
import { botOrderLocs, botPickupOrder } from './missions.ts';
import { theVowAHeroHolds } from '../rules-on-plain-values/the-vow-a-hero-holds-and-the-vows-still-free-among-his-realms-heroes.ts';
import { theVowWhoseBondForbidsTheOrder } from '../rules/the-registry-of-alignment-abilities.ts';
import { botFillOrders, botPracticeFallback } from './spellcraft.ts';
import { unitBaseStrength } from '../rules-on-plain-values/unit-types-and-base-strength.ts';
import { theWageOfACompany } from '../rules-on-plain-values/the-price-of-a-company-of-a-type-and-the-wage-a-company-draws-before-its-cuts.ts';
import { aCompanyDrawsNoWage } from '../rules-on-plain-values/the-chance-a-practice-alone-raises-a-skill-and-the-price-and-wage-a-druid-or-a-host-leader-cuts.ts';
import { theNameOfTheSpell } from './the-name-of-a-spell-by-its-slug.ts';
import { theSpellCostsItsCasterNoCastingSlot } from '../rules-on-plain-values/spells-each-school-allows-a-turn-and-a-fight.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import type { PhaseOrder } from '../../schemas/orders-a-realm-submits.ts';
import type { Army, Character, Province } from '../../schemas/saved-game-state.ts';
import type {
  TheInputAComputerRealmPlansFrom,
  TheInputsOfTheComputerRealmsBySeat,
} from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import type { ABotRealmsLedger, AProvinceTheBotsNameByItsIdAndPlace, TheBotLedgersTally } from './intel.ts';
import { theRisenDeadFollowAHandOverTo } from '../rules-on-plain-values/the-items-a-send-item-hands-over-and-the-companies-a-hand-over-or-a-pick-up-moves.ts';
import {
  theBotsRecordClosesARealmsTurn,
  theBotsRecordClosesTheTurn,
  theBotsRecordCountsAHygienesOutcome,
  theBotsRecordIsOpen,
  theBotsRecordOpensTheTurn,
  theWanderersARealmSeesAndThoseItCouldPay,
  type AnOrderHygienesOutcome,
  type TheBotsRecordOfARealmsTurn,
} from './the-bots-record-of-their-choices-per-realm-per-turn-kept-outside-the-save.ts';
import {
  THE_ORDERS_A_HERO_GIVES_IN_A_SEASON,
  THE_PHASES_OF_A_SEASON,
  aSeasonsPhasesWithNoOrderYet,
} from '../rules-on-plain-values/the-orders-a-hero-gives-in-a-season-and-the-hit-points-he-has-when-his-maximum-is-not-written.ts';
import {
  THE_WEIGHTS_OF_THE_SEAT_IN_PLAY,
  eachComputerRealmPlansFromItsInputInItsSeat,
} from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import { whetherTheProvinceIsItsOwnAsItsViewShows } from './intel.ts';
import { aPaddingOrder } from './the-bots-record-of-their-choices-per-realm-per-turn-kept-outside-the-save.ts';
/** R-043: the provinces as the realm's view lists them, each with what its report shows of it. */
function theProvincesItsViewLists(input: TheInputAComputerRealmPlansFrom): readonly ProvinceAsSeen[] {
  return input.view().provinces;
}

const theEconomy = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.economyMusterAndPractice;

// Its types: each parameter typed as wide as the body's guards, so each guard stays.
declare global {
  /** The bots' hooks for the study's harness (the engine's reviewed exception to its purity, eslint.config.js),
   *  read only where a page has set them: each bot realm's ledger a turn (`__botDiag`), the order hygiene's tally,
   *  and the bots' record of their choices (`__botChoices`, the balance matrix's page half sets it). */
  interface Window {
    __botDiag?: unknown;
    __botHyg?: Partial<Record<string, number>> | null | undefined;
    __botChoices?: unknown;
  }
}
/** The bots' record of their choices opens for the turn where a page asks for it (`window.__botChoices`), and stays
 *  off where none does (the engine alone, and the site). Every computer realm's input keeps it by the one game's key:
 *  the first's opens it for all (no computer realm: none to record). */
export function theBotsRecordOpensForThePageThatAsks(theInputs: TheInputsOfTheComputerRealmsBySeat): void {
  const theFirstInput = theInputs.values().next().value;
  if (!theFirstInput) return;
  const asked = typeof window !== 'undefined' ? window.__botChoices : undefined;
  theBotsRecordOpensTheTurn(theFirstInput, aListOfTheBotsRecords(asked) ? asked : null);
}
/** Whether the page's hook holds a list, where the bots' records go. */
function aListOfTheBotsRecords(x: unknown): x is TheBotsRecordOfARealmsTurn[] {
  return Array.isArray(x);
}
/** A phase's order as the passes read a plan: an order, or a gap the plan holds. */
type AnOrderAsThePassesReadIt = PhaseOrder | null | undefined;
/** The orders that leave a bot hero a phase to spare for a muster or a pick-up, unless the phase teaches (the
 *  orders' rows' keys, the bots' own set): a Practice, a Defend, a Research and an Explore. */
const theOrdersThatLeaveABotHeroAPhaseToSpare: readonly string[] = [
  THE_HERO_ORDERS.practice.key,
  THE_HERO_ORDERS.defend.key,
  THE_HERO_ORDERS.research.key,
  THE_HERO_ORDERS.explore.key,
];
/** A hero's plan where the pass has made sure he holds one (each of `mine` holds a plan): for none, the TypeError its
 *  read would throw. */
function thePlanOf(input: TheInputAComputerRealmPlansFrom, c: Character): AnOrderAsThePassesReadIt[] {
  const o = input.door.theOrdersOf(c.id);
  if (o === undefined) throw new TypeError("Cannot read properties of undefined (reading '0')");
  return o;
}
/** A hero's units, where the code tests the list for a gap. */
function theUnitsWithGapsOf(c: Character): readonly (Army | null | undefined)[] {
  return asItsGuardReadsIt(c.armies) ?? [];
}
/** A province's recruitable kinds, where the code guards the list as if it may be missing. */
function theArmyTypesOf(
  P: Pick<Province, 'armyTypes'> | Pick<ProvinceAsSeen, 'armyTypes'>,
): readonly (string | null | undefined)[] {
  return asItsGuardReadsIt(P.armyTypes) ?? [];
}
/** A hero's level in a skill read by any name (`(c.skills || {})[S] || 0`: none for none). */
function theLevelOf(c: Character, S: string): number {
  const skills: Readonly<Partial<Record<string, number>>> = { ...asItsGuardReadsIt(c.skills) };
  return Number(skills[S]) || 0;
}
/** A skill's label, else its key (`SKILL_LABELS[sk] || sk`: a label of no words gives the key). */
function theLabelOf(sk: string): string {
  const labels: Readonly<Partial<Record<string, string>>> = SKILL_LABELS;
  return (labels[sk] ?? '') || sk;
}
/** Whether a skill has a label (`SKILL_LABELS[S]`, read as words). */
function hasALabel(sk: string): boolean {
  const labels: Readonly<Partial<Record<string, string>>> = SKILL_LABELS;
  return !!labels[sk];
}
/** An order's target as words (`String`: a plan another pass wrote may hold its target as a number). */
function theTargetAsWords(o: { readonly target: unknown }): string {
  return String(o.target);
}
/** A specialist's own craft (`BOT_SPECIALIST_SKILLS[c._botRole]`: none for a hero of no role). */
function theCraftOf(c: Character): string | undefined {
  const crafts: Readonly<Partial<Record<string, string>>> = BOT_SPECIALIST_SKILLS;
  return c._botRole === undefined ? undefined : crafts[c._botRole];
}
/** The ledger's tally for the study, which botLedger always writes: for none, the TypeError its write would throw. */
function theTallyOf(L: ABotRealmsLedger): TheBotLedgersTally {
  if (L.diag === undefined) throw new TypeError("Cannot set properties of undefined (setting 'holdersIdle')");
  return L.diag;
}

// ══ BOT PLAYERS — Phase 3b: economy (recruit / hire) ════
// Runs AFTER runBotMovement: any bot character still HOLDING (no movement order) in an owned
// province spends the treasury on reinforcements. Tax income is PASSIVE in this engine (applied
// automatically each turn ~line 11672), so there is no "tax" order — expanding already grows a
// bot's income.

/** RANSOM (R-407): the captives of its own a computer realm pays for this turn, by id, as its view shows them:
 *  each it may pay for now (one of the three turns after his capture), cheapest first, while its treasury, as its view
 *  shows it, still holds its last wage bill after the price (none recorded: whenever it can afford it). The plan writes
 *  the choice into the turn's ransoms to pay; the door only carries it (BOT-V1). */
export function theRansomsAComputerRealmPaysAsItsViewShows(input: TheInputAComputerRealmPlansFrom): number[] {
  const view = input.view();
  const wages = view.me._lastWages;
  const theLastWageBill = wages ? wages.armyWages + wages.heroWages : 0;
  const itsCaptives = view.ownHeroes
    .flatMap((c) =>
      c.alive && c.captive != null && mayACaptivesRealmPayHisRansomInTheTurn(c.captive.turn, input.turn)
        ? [{ id: c.id, price: theRansomOfACaptive(c.skills) }]
        : [],
    )
    .sort((a, b) => a.price - b.price || a.id - b.id);
  let gold = view.me.gold || 0;
  const paid: number[] = [];
  for (const { id, price } of itsCaptives) {
    if (!doesAComputerRealmPayARansom(gold, price, theLastWageBill)) continue;
    gold -= price;
    paid.push(id);
  }
  return paid;
}
/** DISBAND BY CHOICE. Where this winter's wages would take more than the chest and the year's taxes hold, its
 *  heroes send home the realm's weakest companies, as few as cover the shortfall, in a phase to spare; unpaid, the
 *  realm would lose them by lot, its best among them. Not those of a hero in contact with an enemy, nor a ship (it may
 *  carry others), nor the risen dead, whom no order sends home. */
function theRealmDisbandsByChoiceWhereItsWagesWouldFallShort(
  input: TheInputAComputerRealmPlansFrom,
  L: ABotRealmsLedger,
) {
  let left = L.theGoldTheWagesLeave ?? 0;
  if (left >= 0) return;
  const theWeakestFirst = input
    .heroes()
    .filter((c) => c.alive && c.player === input.seat && !c._isHeir && !botInContact(input, c))
    .flatMap((c) =>
      theUnitsWithGapsOf(c).flatMap((a) =>
        a && !aCompanyDrawsNoWage(a) && !a._isSkeletal && !BOT_SEA_ALL.has(a.type)
          ? [{ c, a, strength: unitBaseStrength(a), wage: theWageOfACompany(a) }]
          : [],
      ),
    )
    .sort((x, y) => x.strength - y.strength);
  const goes = new Map<Character, string[]>();
  for (const { c, a, wage } of theWeakestFirst) {
    if (left >= 0) break;
    if (wage <= 0) continue;
    const named = goes.get(c);
    if (!named && thePhaseToSpareIn(input.door.theOrdersOf(c.id)) < 0) continue;
    goes.set(c, [...(named ?? []), a.unitName || a.type]);
    left += wage;
  }
  for (const [c, names] of goes) {
    const order = {
      action: THE_HERO_ORDERS.disband_army.key,
      target: names.join(','),
      extra: '',
      desc: `Disband ${String(names.length)} (the wages would fall short)`,
    };
    const plan = input.door.theOrdersOf(c.id);
    if (plan?.some((o) => o)) plan[thePhaseToSpareIn(plan)] = order;
    else input.door.writeTheOrdersOf(c.id, botFillOrders(input, c, [order], []));
  }
  L.theGoldTheWagesLeave = left;
}
/** The last phase of a plan with no order, or one that gives way to another (a teaching phase doesn't); -1 for none. */
function thePhaseToSpareIn(plan: readonly AnOrderAsThePassesReadIt[] | null | undefined): number {
  if (!plan?.length) return 0;
  return plan.findLastIndex(
    (o) => !o || (theOrdersThatLeaveABotHeroAPhaseToSpare.includes(o.action) && !botIsTeach(o)),
  );
}
//
// SOLVENCY BY CONSTRUCTION: the chest pays a recruit's price (the Recruit Armies order's, which the realm's discoveries
// and a Druid 6 recruiter's half for a beast can cut), and the upkeep ceiling counts its wage before its cuts (as
// botUpkeep counts it). So recruitment is gated on BOTH an upfront gold reserve AND an upkeep
// cap (total wages kept ≤ 90% of the bot's tax income). This ties army size to economic base — a
// bot recruits more only as it expands — and prevents a wage spiral that would bankrupt it. And nothing is bought that
// would leave this winter's wages unpaid (whetherAPurchaseLeavesTheWagesPaid).
// The economy's helpers (BOT_NAVAL_TYPES, botRecruitableTypes, botUpkeep, botAtWar, botMaxEnemyStack and the fleet
// helpers) are in bots/strategy.ts; the next skill to practise (botPracticeSkill) is the rules'.
export function runBotEconomy(theInputs: TheInputsOfTheComputerRealmsBySeat) {
  if (!theInputs.size) return;
  eachComputerRealmPlansFromItsInputInItsSeat(theInputs, (input, pi) => {
    const player = input.realm();
    if (!player || player.conceded) return; // conceded realms spend nothing
    const L = botLedger(input),
      roles = botRoles(input);
    theRealmDisbandsByChoiceWhereItsWagesWouldFallShort(input, L);
    // whether it holds a province, from its view where the turn kept the world aside
    const itHolds = (P: ProvinceAsSeen | null | undefined): P is ProvinceAsSeen =>
      whetherTheProvinceIsItsOwnAsItsViewShows(input, P);
    if (
      L.budget < 1 ||
      (L.upkeep >= L.upkeepCap && !(L.nav && L.nav.upkeep < L.nav.cap) && !(L.air && L.air.upkeep < L.air.cap))
    )
      return; // broke or every wage cap committed
    // A holder is a bot character not doing anything yet. NOTE: runTurn pre-populates
    // G.turnOrders[c.id] with an all-null array before the bot passes, and runBotMovement writes
    // movers' plans — so "idle" means every phase is still null (or a plain Defend), never a real
    // action.
    const isIdle = (c: Character) => {
      const o = input.door.theOrdersOf(c.id);
      return !o || o.every((x) => x == null || x.action === THE_HERO_ORDERS.defend.key || botIsTeach(x));
    }; // a teaching phase (slayer school) is kept, the rest is filled
    // Leaders first (their host is the priority), then feeders raising troops to carry to a host.
    const holders = input
      .heroes()
      .filter((c): c is Character => c.alive && c.player === pi && !c._isHeir && isIdle(c))
      .sort((a, b) => (roles.leaders.includes(b.id) ? 1 : 0) - (roles.leaders.includes(a.id) ? 1 : 0));
    theTallyOf(L).holdersIdle = holders.length;
    theTallyOf(L).holdersInRecruit = holders.filter((c) => {
      const p = theProvincesItsViewLists(input)[c.location];
      return itHolds(p) && theArmyTypesOf(p).some((t) => t && !/garrison/i.test(t));
    }).length;
    holders.forEach((c) => {
      const prov = theProvincesItsViewLists(input)[c.location];
      if (!itHolds(prov)) return; // must control the province to raise troops
      const orders: AnOrderAsThePassesReadIt[] = aSeasonsPhasesWithNoOrderYet();
      let ph = 0;
      const hire = botHireOrder(input, c, L);
      if (hire) orders[ph++] = hire;
      // Field troops muster to a co-located LEADER's banner when one stands here; else to the
      // holder
      // (a feeder, who then carries them to the nearest host next turn).
      // (not to the larger of the king's host and the second, while the other is the smaller)
      const ld = input
        .heroes()
        .find(
          (l) =>
            l.alive &&
            l.player === pi &&
            roles.leaders.includes(l.id) &&
            l.location === c.location &&
            !doesHisHostWaitForTheOther(input, l),
        );
      const dest = ld && ld.id !== c.id ? ld.id : null;
      // the garrison each province is meant to hold (botGarrisonTarget) comes before the field army's recruits:
      // cheap tripwires, never a substitute for it.
      const go = botGarrisonOrder(input, prov, L);
      if (go && ph < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) orders[ph++] = go;
      const toks =
        dest === null && doesHisHostWaitForTheOther(input, c) ? [] : botFieldRecruitTokens(input, c, prov, L);
      const ro = botRecruitOrder(toks, dest);
      if (ro && ph < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON) orders[ph++] = ro;
      {
        const prev = input.door.theOrdersOf(c.id) ?? [];
        const tp = THE_PHASES_OF_A_SEASON.filter((p) => botIsTeach(prev[p])); // 2026-09-28: teaching phases stay where the slayer school put them
        if (tp.length && orders.some((o) => o)) {
          const q = orders.filter((o) => o);
          const merged: AnOrderAsThePassesReadIt[] = aSeasonsPhasesWithNoOrderYet();
          tp.forEach((p) => {
            merged[p] = prev[p];
          });
          let k = 0;
          for (let p = 0; p < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON && k < q.length; p++) {
            merged[p] ??= q[k++];
          }
          orders.splice(0, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON, ...merged);
          ph = merged.filter(Boolean).length;
        }
      }
      if (orders.some((o) => o)) {
        const tail = botPracticeFallback(input, c);
        for (let p = 0; p < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON; p++)
          orders[p] ??=
            p === ph
              ? aPaddingOrder(input, 'hold', { action: 'defend', target: '', extra: '', desc: 'Hold' })
              : tail
                ? { ...tail }
                : aPaddingOrder(input, 'hold', { action: 'defend', target: '', extra: '', desc: 'Hold' });
        input.door.writeTheOrdersOf(c.id, orders);
      }
    });
    // Sept 2026 (§94, idle gold): recruit OPPORTUNITIES were the binding constraint, not the ceiling.
    // (a) A marching leader recruits in the first owned recruit province his plan stands in with a filler
    //     phase to spare (the filler after his last move is usually Practice/Defend).
    // (b) With 20g+ in the chest, a specialist still TRAINING in an owned recruit province spends one phase
    //     mustering troops to carry to the nearest host next year (an armed hero is a feeder).
    const filler = (o: AnOrderAsThePassesReadIt) =>
      !o || (theOrdersThatLeaveABotHeroAPhaseToSpare.includes(o.action) && !botIsTeach(o)); // a teaching phase is not spare
    // review II A2: a leader, defender, armed hero or unassigned hero standing (or arriving) in an owned province
    // holding more than two garrison units takes the surplus up at his first filler phase there.
    input.heroes().forEach((c) => {
      if (c._isHeir) return;
      if (c._botRole !== undefined && BOT_SPECIALIST_ROLES.has(c._botRole)) return; // scholars, scouts, spies, thieves and slayers stay unarmed
      const o = input.door.theOrdersOf(c.id);
      if (!Array.isArray(o)) return;
      // its places on the map as its view lists them
      let cur = botTheProvinceOnTheMap(input, c.location);
      if (!cur) return;
      for (let p = 0; p < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON; p++) {
        const x = o[p];
        if (x?.action === THE_HERO_ORDERS.move.key) {
          let N: AProvinceTheBotsNameByItsIdAndPlace | null | undefined;
          if (theTargetAsWords(x).startsWith('dir:')) {
            const d = BOT_HEX_DIRS.indexOf(theTargetAsWords(x).slice(4));
            N = botTheNeighbourOnTheMap(input, cur, d);
          } else N = botTheProvinceOnTheMap(input, +x.target);
          if (!N) return;
          cur = N;
          continue;
        }
        if (x?.action === THE_HERO_ORDERS.pickup_army.key) return;
        if (filler(x) && !(x?.action === THE_HERO_ORDERS.defend.key && p === 0 && c._botRole === 'defender')) {
          const po = botPickupOrder(input, c, cur);
          if (po) {
            o[p] = po;
            return;
          }
        }
      }
    });
    input.heroes().forEach((c) => {
      if (c._isHeir) return;
      const o = input.door.theOrdersOf(c.id);
      if (!o?.some((x) => x?.action === THE_HERO_ORDERS.move.key)) return;
      if (!roles.leaders.includes(c.id) || doesHisHostWaitForTheOther(input, c)) return;
      let cur = theProvincesItsViewLists(input)[c.location];
      if (!cur) return;
      for (let p = 0; p < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON; p++) {
        const x = o[p];
        if (x?.action === THE_HERO_ORDERS.move.key) {
          let N: ProvinceAsSeen | null | undefined;
          if (theTargetAsWords(x).startsWith('dir:')) {
            const d = BOT_HEX_DIRS.indexOf(theTargetAsWords(x).slice(4));
            const theNext = botTheNeighbourOnTheMap(input, cur, d); // the next step, on the map its view draws (R-043)
            N = theNext ? theProvincesItsViewLists(input)[theNext.id] : null;
          } else N = theProvincesItsViewLists(input)[+x.target];
          if (!N) return;
          cur = N;
          continue;
        }
        if (
          filler(x) &&
          itHolds(cur) &&
          theArmyTypesOf(cur).length &&
          L.budget >= theEconomy.theLeastBudgetFromWhichAHeroInAnIdlePhaseMustersMen &&
          L.upkeep < L.upkeepCap
        ) {
          const toks = botFieldRecruitTokens(input, c, cur, L).filter(
            (t) => !BOT_SEA_ALL.has(t.split('|')[0] ?? '') || c._botRole === 'admiral',
          );
          const ro = botRecruitOrder(toks, null);
          if (ro) {
            o[p] = ro;
          }
          return;
        }
      }
    });
    // Sept 2026 (a maintainer): the KING TEACHES THE SCHOLAR — generalised 2026-09-26 (a maintainer: slayers must train
    // fast enough to clear a lair a year): EVERY TRAINEE IS MENTORED. The engine's mentor rule makes a practice
    // automatic when a friendly character in the same province practises the same skill in the same phase at a HIGHER
    // level. So for every character practising skill S at level L, any co-located realm character above L whose phase
    // is a filler (a practice that is not a host drill, or a Hold with nothing near) practises S too. Levels 1→3 that
    // took a slayer five or six years solo (15–20% a phase) now take one, whenever a better swordsman stands with him
    // (botTrainOrders walks him to one).
    {
      const locs = (ch: Character) => {
        const o = thePlanOf(input, ch);
        const out: (number | null)[] = [];
        // its places on the map as its view lists them
        let cur: AProvinceTheBotsNameByItsIdAndPlace | null | undefined = botTheProvinceOnTheMap(input, ch.location);
        for (let p = 0; p < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON; p++) {
          out.push(cur ? cur.id : null);
          const x = o[p];
          if (x?.action === THE_HERO_ORDERS.move.key && cur) {
            let N: AProvinceTheBotsNameByItsIdAndPlace | null | undefined;
            if (theTargetAsWords(x).startsWith('dir:'))
              N = botTheNeighbourOnTheMap(input, cur, BOT_HEX_DIRS.indexOf(theTargetAsWords(x).slice(4)));
            else N = botTheProvinceOnTheMap(input, +x.target);
            cur = N ?? cur;
          }
        }
        return out;
      };
      const mine = input
        .heroes()
        .filter(
          (x): x is Character =>
            x.alive && x.player === pi && !x._isHeir && Array.isArray(input.door.theOrdersOf(x.id)),
        );
      const L_ = new Map<number, (number | null)[]>();
      mine.forEach((x) => L_.set(x.id, locs(x)));
      /** A hero's places by phase, which L_ holds for each of `mine`: for none, the TypeError its read would throw. */
      const placesOf = (ch: Character) => {
        const l = L_.get(ch.id);
        if (l === undefined) throw new TypeError("Cannot read properties of undefined (reading '0')");
        return l;
      };
      const filler = (m: Character, p: number) => {
        const k = thePlanOf(input, m)[p];
        if (!k) return true;
        if (k.action === THE_HERO_ORDERS.practice.key)
          return !/drill the host|drill the fleet|lead the host cleanly/.test(k.desc || '') && !botIsTeach(k);
        return k.action === THE_HERO_ORDERS.defend.key && p > 0 && !botNearbyThreat(input, m);
      };
      mine.forEach((t) => {
        const to = thePlanOf(input, t);
        const tl = placesOf(t);
        for (let p = 0; p < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON; p++) {
          const x = to[p];
          if (!(x?.action === THE_HERO_ORDERS.practice.key && x.target)) continue;
          const S = x.target;
          const lvl = theLevelOf(t, S);
          if (lvl >= THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN) continue;
          // the best mentor standing here this phase — highest level above the trainee's
          let best: Character | null = null;
          for (const m of mine) {
            if (m.id === t.id) continue;
            const ml = theLevelOf(m, S);
            if (ml <= lvl) continue;
            if (placesOf(m)[p] == null || placesOf(m)[p] !== tl[p]) continue;
            if (!filler(m, p)) continue;
            if (!best || ml > theLevelOf(best, S)) best = m;
          }
          if (!best) continue;
          const mo = thePlanOf(input, best);
          const taught = mo[p];
          if (taught?.action === THE_HERO_ORDERS.practice.key && taught.target === S) continue; // already teaching
          mo[p] = {
            action: 'practice',
            target: S,
            extra: '',
            desc: 'Practice ' + theLabelOf(S) + ' (teach ' + t.name + ')',
          };
        }
      });
      // 2026-09-28 (a maintainer): SLAYER TRAINING PARTNERS. When a slayer practises Melee, Archery or a magic school,
      // every other realm character standing with him with that phase spare practises it too, whatever his own level:
      // one below the slayer is taught by him (the mentor rule — a guaranteed level), one at his level makes a
      // pair (+half the solo chance each), one above teaches him. A specialist's own craft practice (Sage, Spy…)
      // is left alone.
      const PARTNER_SK = new Set(['melee', 'archery', ...BOT_SCHOOLS]);
      mine
        .filter((t) => t._botRole === 'slayer')
        .forEach((t) => {
          const to = input.door.theOrdersOf(t.id);
          const tl = L_.get(t.id);
          if (!Array.isArray(to) || !tl) return;
          for (let p = 0; p < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON; p++) {
            const x = to[p];
            if (!(x?.action === THE_HERO_ORDERS.practice.key && PARTNER_SK.has(x.target))) continue;
            const S = x.target;
            if (theLevelOf(t, S) >= THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN) continue;
            mine.forEach((m) => {
              if (m.id === t.id) return;
              const ml = L_.get(m.id);
              if (ml?.[p] == null || ml[p] !== tl[p]) return;
              if (!filler(m, p)) return;
              const mo = thePlanOf(input, m);
              const cur = mo[p];
              if (cur?.action === THE_HERO_ORDERS.practice.key && (cur.target === S || cur.target === theCraftOf(m)))
                return;
              mo[p] = {
                action: 'practice',
                target: S,
                extra: '',
                desc: 'Practice ' + theLabelOf(S) + ' (with ' + t.name + ')',
              };
            });
          }
        });
    }
    if (L.budget >= theEconomy.theBudgetFromWhichHeroesTrainingPhasesGiveWayToAMuster) {
      input.heroes().forEach((c) => {
        if (c.isKing || c._isHeir || theUnitsWithGapsOf(c).length) return;
        if (L.budget < theEconomy.theLeastBudgetFromWhichAHeroInAnIdlePhaseMustersMen || L.upkeep >= L.upkeepCap)
          return;
        const o = input.door.theOrdersOf(c.id);
        if (!o?.length || o.some((x) => x?.action === THE_HERO_ORDERS.move.key)) return;
        const training = o.some(
          (x) => x && (x.action === THE_HERO_ORDERS.practice.key || x.action === THE_HERO_ORDERS.explore.key),
        );
        if (!training) return; // 2026-09-26: Explore is a filler phase too (the explore-first fallback had closed this muster path)
        if (c._botRole === 'scholar' || c._botRole === 'spy') return; // the court's scholars and spies keep at their books
        const prov = theProvincesItsViewLists(input)[c.location];
        if (!itHolds(prov) || !theArmyTypesOf(prov).length) return;
        const p = o.findIndex(
          (x) =>
            x &&
            (x.action === THE_HERO_ORDERS.practice.key || x.action === THE_HERO_ORDERS.explore.key) &&
            !botIsTeach(x) &&
            !(x.desc || '').includes('(taught by '),
        );
        if (p < 0) return;
        const toks = botFieldRecruitTokens(input, c, prov, L).filter((t) => !BOT_SEA_ALL.has(t.split('|')[0] ?? ''));
        const ro = botRecruitOrder(toks, null);
        if (ro) {
          ro.desc += ' (for the host)';
          o[p] = ro;
        }
      });
    }
    if (typeof window !== 'undefined' && Array.isArray(window.__botDiag))
      window.__botDiag.push({ turn: input.turn, pi, ...L.diag, budgetEnd: L.budget, upkeepEnd: L.upkeep }); // harness-only diagnostics
  });
}

// ══ BOT ORDER HYGIENE (2026-09-29, a maintainer) ════
// The last bot pass of the turn, after every planner has written its orders. A 30-game audit found 8.6% of bot
// orders could not have worked when they were given: Practice on a skill already at the drill cap of 5 (240 a
// game, many sources: the generic fillers, cross-training, the host/fleet drills), casts past the per-turn school
// limit (154 a game, mostly a second or third Elemental Summon / Skeletal Armies), a Hire of a hero the SAME realm
// had already hired, a hero the hirer will not be standing with, or one the treasury cannot pay (73), and column
// hand-overs whose Skeletal Armies then refuse a living commander and disband (2 a game).
// Rules (a maintainer's): a hero at 5+ in a skill practises it ONLY to teach a comrade practising it beside him (or,
// for Tactical / Naval, to drill troops that can still improve). Heroes still train TOGETHER: a phase freed here is
// first offered to a comrade training in the same place (learn from him, teach him, or pair at equal level for
// +50% each), and a final pass pulls a free hero standing with a trainee into teaching or pairing with him.
export const BOT_HYG_CRAFT = new Set(['sage', 'explorer', 'spy', 'thief']);
/** The engine's solo chance at a level, asked of the rule itself: for a level below 0, none, read as a number (`NaN`,
 *  as a product with it and `x >= undefined` read it). */
export function theSoloChanceAt(l: number): number {
  return theBaseChanceAPracticeAloneRaisesASkill(l);
}
export function runBotOrderHygiene(theInputs: TheInputsOfTheComputerRealmsBySeat) {
  const theFirstInput = theInputs.values().next().value;
  if (!theFirstInput) return; // no computer realm: nothing to check
  const tally = typeof window !== 'undefined' && window.__botHyg ? window.__botHyg : null;
  eachComputerRealmPlansFromItsInputInItsSeat(theInputs, (input, pi) => {
    // each outcome counted in the realm's record of the turn, and in the page's tally
    const bump = (k: AnOrderHygienesOutcome) => {
      theBotsRecordCountsAHygienesOutcome(input, pi, k);
      if (tally) tally[k] = (tally[k] ?? 0) + 1;
    };
    const P = input.realm();
    if (!P) return;
    const mine = input
      .heroes()
      .filter(
        (x): x is Character => x.alive && x.player === pi && !x._isHeir && Array.isArray(input.door.theOrdersOf(x.id)),
      );
    if (!mine.length) return;
    const LOC = new Map<number, (number | null)[]>();
    mine.forEach((x) => LOC.set(x.id, botOrderLocs(input, x)));
    const lv = (ch: Character, S: string) => theLevelOf(ch, S);
    const ord = (ch: Character, p: number) => thePlanOf(input, ch)[p];
    const at = (ch: Character, p: number) => {
      const l = LOC.get(ch.id);
      return l ? l[p] : null;
    };
    const here = (a: Character, b: Character, p: number) => at(a, p) != null && at(a, p) === at(b, p);
    const isPr = (o: AnOrderAsThePassesReadIt): o is PhaseOrder =>
      !!(o?.action === THE_HERO_ORDERS.practice.key && o.target);
    const isDrill = (o: AnOrderAsThePassesReadIt) =>
      /drill the host|drill the fleet|lead the host cleanly/.test(o?.desc ?? '');
    /** Whether a hero's order in a phase is a practice of the skill. */
    const practises = (ch: Character, p: number, S: string) => {
      const k = ord(ch, p);
      return isPr(k) && k.target === S;
    };
    const dead: [Character, number][] = []; // [char, phase] slots to refill
    // ── 1. SPELLS: the per-turn school limit, and one Elemental Summon a turn
    const spells: Readonly<Partial<Record<string, { readonly school?: string | null | undefined }>>> = SPELL_DEFS_P;
    // a spell that costs its caster no casting slot (a Grand Cathedral's Bless Province) counts against no limit, as the
    // Cast Spell order counts it
    const theRealmsGrandCathedralStands = input.view().books.wonderBlesses.Divine;
    mine.forEach((c) => {
      const o = thePlanOf(input, c);
      const used: Partial<Record<string, number>> = {};
      let summoned = false;
      for (let p = 0; p < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON; p++) {
        const x = o[p];
        if (x?.action !== THE_HERO_ORDERS.cast_spell.key) continue;
        const d = spells[x.target];
        if (!d?.school) continue;
        if (theSpellCostsItsCasterNoCastingSlot(x.target, theRealmsGrandCathedralStands)) continue;
        if (x.target === theNameOfTheSpell('elemental-summon')) {
          if (summoned) {
            dead.push([c, p]);
            bump('summonTwice');
            continue;
          }
          summoned = true;
        }
        const school = d.school;
        const lim = botCastLimit(
          input,
          c,
          school,
          o.slice(0, p).filter((y) => y?.action === THE_HERO_ORDERS.practice.key && y.target === school).length,
        );
        const castInTheSchool = used[school] ?? 0;
        used[school] = castInTheSchool;
        if (castInTheSchool >= lim) {
          dead.push([c, p]);
          bump('overLimit');
          continue;
        }
        used[school] = castInTheSchool + 1;
      }
    });
    // ── 2. HIRES: one order per hero per realm, the hirer standing where the hero is, a wage the treasury can meet
    {
      const taken = new Set();
      let gold = P.gold || 0;
      const H: [Character, number, PhaseOrder][] = [];
      mine.forEach((c) => {
        const o = thePlanOf(input, c);
        for (let p = 0; p < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON; p++) {
          const x = o[p];
          if (x?.action === THE_HERO_ORDERS.hire.key) H.push([c, p, x]);
        }
      });
      H.sort((a, b) => a[1] - b[1]);
      // the wanderer a hire names, where he stands and his wage, as its report shows him (R-043): among the heroes it
      // sees, else on a province's Hire list
      const view = input.view();
      const theWandererAsItKnowsHim = (id: number): { id: number; location: number; wage: number | null } | null => {
        const seen = view.heroesItSees.find((z) => z.id === id && z.player === null);
        if (seen?.location != null) return { id, location: seen.location, wage: seen.hireWage ?? null };
        for (const q of view.provinces) {
          const listed = (asItsGuardReadsIt(q.wanderersItCouldHire) ?? []).find((z) => z.id === id);
          if (listed) return { id, location: q.id, wage: listed.hireWage ?? null };
        }
        return null;
      };
      H.forEach(([c, p, x]) => {
        const h = theWandererAsItKnowsHim(parseInt(x.target));
        if (!h) {
          dead.push([c, p]);
          bump('hireGone');
          return;
        }
        if (taken.has(h.id)) {
          dead.push([c, p]);
          bump('hireTwice');
          return;
        }
        if (at(c, p) !== h.location) {
          dead.push([c, p]);
          bump('hireElsewhere');
          return;
        }
        const w = h.wage;
        if (w == null || gold < w) {
          dead.push([c, p]);
          bump('hireUnaffordable');
          return;
        }
        taken.add(h.id);
        gold -= w;
      });
    }
    // ── 3. HAND-OVERS: Skeletal Armies follow only an Undead commander — keep them, pass on the rest
    mine.forEach((c) => {
      const o = thePlanOf(input, c);
      for (let p = 0; p < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON; p++) {
        const x = o[p];
        if (!(x?.action === THE_HERO_ORDERS.leave_army.key && x.extra)) continue;
        // the hero it hands the host to, as the realm knows him (R-043): one of its own, else as its view shows him
        const theId = parseInt(x.extra);
        const r = input.heroes().find((z) => z.id === theId) ?? botTheHeroAsItsViewShowsHim(input, theId);
        if (!r) continue;
        // whether the risen dead follow him: the Undead's row (the-risen-dead-follow-only-the-undead), his own
        // alignment or his realm's, as the hand-over reads it; another realm's creed as its Diplomacy card
        // shows it (none for a realm it has never met, R-241)
        const undead = theRisenDeadFollowAHandOverTo({
          alignment: r.alignment,
          hisRealmsAlignment:
            r.player == null
              ? null
              : r.player === input.seat
                ? input.realm()?.alignment
                : input.view().realms[r.player]?.alignment,
        });
        if (undead) continue;
        const skel = theUnitsWithGapsOf(c).filter((a) => a?._isSkeletal);
        if (!skel.length) continue;
        const live = theUnitsWithGapsOf(c).filter(
          (a): a is Army =>
            a != null &&
            !a._isSkeletal &&
            (x.target === 'all' ||
              theTargetAsWords(x)
                .split(',')
                .map((t) => t.trim())
                .some((t) => t === a.type || t === a.unitName)),
        );
        if (!live.length) {
          dead.push([c, p]);
          bump('handoverAllSkeletal');
          continue;
        }
        x.target = live.map((a) => (a.unitName && !a.unitName.includes(',') ? a.unitName : a.type)).join(',');
        x.desc = (x.desc || 'Hand column') + ' (the living only)';
        bump('handoverTrimmed');
      }
    });
    // ── 4. PRACTICE at the drill cap: only to teach, or to drill troops that can still improve
    mine.forEach((c) => {
      const o = thePlanOf(input, c);
      for (let p = 0; p < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON; p++) {
        const x = o[p];
        if (!isPr(x)) continue;
        const S = x.target;
        if (lv(c, S) < THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN) continue;
        if ((S === 'tactical' || S === 'naval') && botDrillUseful(c, S)) continue;
        if (mine.some((t) => t.id !== c.id && here(t, c, p) && practises(t, p, S) && lv(t, S) < lv(c, S))) continue; // teaching
        dead.push([c, p]);
        bump('practiceCapped');
      }
    });
    // ── refill each dead slot: join a comrade training here, else own best skill below 5, else drill, else hold
    const filler = (c: Character, p: number): PhaseOrder => {
      let best: { readonly S: string; readonly sc: number; readonly t: Character } | null = null;
      for (const t of mine) {
        if (t.id === c.id || !here(t, c, p)) continue;
        const o = ord(t, p);
        if (!isPr(o) || isDrill(o)) continue;
        const S = o.target;
        if (!hasALabel(S)) continue;
        const me = lv(c, S),
          him = lv(t, S);
        let sc = 0;
        if (me < THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN && him > me)
          sc = theEconomy.theWorthOfJoiningAComradeWhoTeachesTheHeroInARefilledPhase;
        else if (him < me) sc = theEconomy.theWorthOfTeachingAComradeBelowTheHeroInARefilledPhase;
        else if (me < THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN && him === me)
          sc = theEconomy.theWorthOfTrainingBesideAComradeOfTheHerosLevelInARefilledPhase;
        if (sc && (!best || sc > best.sc)) best = { S, sc, t };
      }
      if (best)
        return {
          action: 'practice',
          target: best.S,
          extra: '',
          desc:
            'Practice ' +
            theLabelOf(best.S) +
            ' (' +
            (best.sc === theEconomy.theWorthOfJoiningAComradeWhoTeachesTheHeroInARefilledPhase
              ? 'taught by '
              : best.sc === theEconomy.theWorthOfTeachingAComradeBelowTheHeroInARefilledPhase
                ? 'teach '
                : 'with ') +
            best.t.name +
            ')',
        };
      const S = botPracticeSkill(c);
      if (S) return { action: 'practice', target: S, extra: '', desc: 'Practice ' + theLabelOf(S) };
      if (botDrillUseful(c, 'tactical'))
        return { action: 'practice', target: 'tactical', extra: '', desc: 'Practice Tactical (drill the host)' };
      if (botDrillUseful(c, 'naval'))
        return { action: 'practice', target: 'naval', extra: '', desc: 'Practice Naval (drill the fleet)' };
      // a hero alone with nothing left to practise researches, when he knows enough to
      if (!theUnitsWithGapsOf(c).length && lv(c, 'sage') >= 1)
        return { action: 'research', target: '', extra: '', desc: 'Research' };
      return aPaddingOrder(input, 'hold', { action: 'defend', target: '', extra: '', desc: 'Hold' });
    };
    dead.forEach(([c, p]) => {
      thePlanOf(input, c)[p] = null;
    });
    dead.forEach(([c, p]) => {
      const plan = thePlanOf(input, c);
      plan[p] ??= filler(c, p);
    });
    // ── 5. TRAIN TOGETHER: a free hero standing with a trainee teaches him (a certain level), or pairs with him at
    // equal level when the pair's +50% beats his own solo chance. "Free" = a plain practice (not a drill, a lesson,
    // a pairing, a specialist's own craft, a slayer's ladder) or a Hold after Spring with no threat near.
    const free = (m: Character, p: number) => {
      const k = ord(m, p);
      if (!k) return true;
      if (k.action === THE_HERO_ORDERS.defend.key)
        return p > 0 && !/Watch|lies in wait/i.test(k.desc || '') && !botNearbyThreat(input, m);
      if (!isPr(k) || isDrill(k) || /\((teach|taught by|with) /.test(k.desc || '')) return false;
      if (m._botRole === 'slayer' || m._botRole === 'mage') return false;
      if (BOT_HYG_CRAFT.has(k.target) && m._botRole !== undefined && BOT_SPECIALIST_ROLES.has(m._botRole)) return false;
      return true;
    };
    for (let p = 0; p < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON; p++) {
      mine.forEach((t) => {
        const x = ord(t, p);
        if (!isPr(x) || isDrill(x)) return;
        const S = x.target;
        const tl = lv(t, S);
        if (tl >= THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN || !hasALabel(S)) return;
        if (mine.some((m) => m.id !== t.id && here(m, t, p) && practises(m, p, S) && lv(m, S) > tl)) return; // already taught
        let mentor: Character | null = null;
        for (const m of mine) {
          if (m.id === t.id || !here(m, t, p) || !free(m, p)) continue;
          if (lv(m, S) > tl && (!mentor || lv(m, S) > lv(mentor, S))) mentor = m;
        }
        if (mentor) {
          thePlanOf(input, mentor)[p] = {
            action: 'practice',
            target: S,
            extra: '',
            desc: 'Practice ' + theLabelOf(S) + ' (teach ' + t.name + ')',
          };
          bump('teachAdded');
          return;
        }
        if (mine.some((m) => m.id !== t.id && here(m, t, p) && practises(m, p, S) && lv(m, S) === tl)) return; // already paired
        let peer: Character | null = null;
        for (const m of mine) {
          if (peer || m.id === t.id || !here(m, t, p) || !free(m, p) || lv(m, S) !== tl) continue;
          const k = ord(m, p);
          const own = isPr(k)
            ? lv(m, k.target) < THE_LEVEL_PRACTICE_RAISES_A_SKILL_NO_HIGHER_THAN
              ? theSoloChanceAt(lv(m, k.target))
              : 0
            : 0;
          if (theSoloChanceAt(tl) * THE_FACTOR_A_PEER_BESIDE_HIM_MULTIPLIES_A_HEROS_PRACTICE_BY >= own) peer = m;
        }
        if (peer) {
          thePlanOf(input, peer)[p] = {
            action: 'practice',
            target: S,
            extra: '',
            desc: 'Practice ' + theLabelOf(S) + ' (with ' + t.name + ')',
          };
          bump('pairAdded');
        }
      });
    }
    // ── 6. VOWS: an order a sworn hero's own vow forbids, as the turn's runner reads it, is refused by the turn
    // and his phase lost: dropped and refilled, last, so no refill or lesson above gives him one; a refill his bond
    // forbids too is a Hold
    const hisVowForbids = (c: Character, x: AnOrderAsThePassesReadIt): boolean => {
      const theVow = theVowAHeroHolds(c);
      return (
        theVow !== null &&
        x != null &&
        theVowWhoseBondForbidsTheOrder({
          theVow,
          theOrdersKind: x.action,
          theTarget: x.target,
          theExtra: x.extra,
        }) !== null
      );
    };
    mine.forEach((c) => {
      const plan = thePlanOf(input, c);
      for (let p = 0; p < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON; p++) {
        if (!hisVowForbids(c, plan[p])) continue;
        bump('vowForbids');
        plan[p] = null;
        const refill = filler(c, p);
        plan[p] = hisVowForbids(c, refill)
          ? aPaddingOrder(input, 'hold', { action: 'defend', target: '', extra: '', desc: 'Hold' })
          : refill;
      }
    });
    // the realm's record of the turn closes on its heroes' plans as the hygiene leaves them (where a page asked)
    if (theBotsRecordIsOpen(input))
      theBotsRecordClosesARealmsTurn(
        input,
        pi,
        mine.map((hero) => ({ hero, plan: thePlanOf(input, hero) })),
        {
          schools: BOT_SCHOOLS,
          theLimitOf: (hero, school, practised) => botCastLimit(input, hero, school, practised),
          theSchoolOfACast: (x) => theSchoolOfACastOrder(x, spells),
          practises: (x, school) =>
            !!x && 'action' in x && x.action === THE_HERO_ORDERS.practice.key && 'target' in x && x.target === school,
        },
        {
          thePracticesOfEachHero: mine.map((hero) => {
            const where = botOrderLocs(input, hero);
            return thePlanOf(input, hero).map((x, p) =>
              x?.action === THE_HERO_ORDERS.practice.key && typeof x.target === 'string' && x.target !== ''
                ? { skill: x.target, level: theLevelOf(hero, x.target), at: where[p] ?? null }
                : null,
            );
          }),
          theWanderers: theWanderersARealmSeesAndThoseItCouldPay(input.view().heroesItSees, input.view().me.gold || 0),
        },
      );
  });
  // every realm's input keeps the record by the one game's key: the first's closes it for all
  theBotsRecordClosesTheTurn(theFirstInput);
}
/** A cast order's school, as the hygiene reads it (the spell's row's), or none for any other order. */
function theSchoolOfACastOrder(
  x: object | null | undefined,
  spells: Readonly<Partial<Record<string, { readonly school?: string | null | undefined }>>>,
): string | null {
  if (!x || !('action' in x) || x.action !== THE_HERO_ORDERS.cast_spell.key || !('target' in x)) return null;
  return typeof x.target === 'string' ? (spells[x.target]?.school ?? null) : null;
}
