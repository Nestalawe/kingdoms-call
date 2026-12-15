// ── THE COMPUTER REALMS' ORDERS THROUGH THE PLAYER PORTAL'S DOOR (B-17o2) ────
// Once the bots have planned the turn (each computer realm's heroes' orders in the turn's orders, their plans on the
// heroes, the king's declarations and Reckoning call in the turn's collectors), each computer realm that hasn't
// conceded sends what it planned as the player portal sends a player's orders (src/schemas/orders-a-realm-submits.ts),
// and the merge takes it through the same one-realm step as a player's
// (`mergeOneRealmsSubmittedOrdersDeclarationsMessagesAndEncounterPlans`). What the order form can't say travels beside
// it, named: the bots' extension (TheOrdersAComputerRealmSubmitsSchema), which the merge keeps only on a computer
// realm's payload. What the merge sets aside from it is logged for the GM, as a player's is.
//
// What a computer realm sends:
// - each living hero's five phases, as the bots wrote them (the form's fields and the bots' marks on a Search; a phase
//   left empty is the Defend every empty phase becomes);
// - each living hero's plan as the bots wrote it, its fields in their order, but a plan that is the engine's own auto
//   plan (marked `_auto`), which it doesn't send: the hero keeps it, as a player's hero with no plan sent keeps his;
// - the king's declarations (none when the realm declared nothing), and his Reckoning call;
// - the turn the orders are for.
// It sends no order of heroes and no heir's choices (a computer realm's heir is crowned with none to wait for: R-208),
// no concession (the bots concede in their plan, a conceded realm sends nothing) and no research picks (the bots pick
// them at the turn's start, before the door: a later row). The bots' plan runs in each realm's seat; this reads only
// what the plan wrote, so it needs no seat. A hero on the engine's auto plan keeps it outside the door, and so does
// the duel stance the bots set on it in place (`botSetDuelStances`, with its `_botStance` mark).
import {
  doesAComputerRealmPayARansom,
  isAHeroHeldCaptive,
  mayACaptivesRealmPayHisRansomInTheTurn,
  theRansomOfACaptive,
} from '../rules-on-plain-values/ransom-who-may-be-taken-captive-and-the-province-nearest-a-realms-home.ts';
import type { TheOrdersAComputerRealmSubmits } from '../../schemas/orders-a-realm-submits.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import type { TurnContext } from '../turn/context.ts';
import {
  mergeOneRealmsSubmittedOrdersDeclarationsMessagesAndEncounterPlans,
  THE_BOTS_MARKS_ON_AN_ORDER,
} from '../turn/set-up-the-turns-start-repairs-and-the-merge-of-the-realms-orders.ts';
import { theLinesTheOrderMergeHeldLogged } from '../turn/before-the-first-phase-war-without-warning-research-choices-messages-move-pools-and-default-defend.ts';

/** A phase's order as a computer realm sends it: the form's fields, with the bots' marks. */
type APhaseOrderAComputerRealmSends = TheOrdersAComputerRealmSubmits['orders'][string][number];
/** A plan as a computer realm sends it: the fields its hero's plan holds, with the bots' marks. */
type APlanAComputerRealmSends = TheOrdersAComputerRealmSubmits['encounterPlans'][string];
/** A value read by its fields. */
type AValueReadByItsFields = Readonly<Partial<Record<string, unknown>>>;
function aValueReadByItsFields(v: unknown): v is AValueReadByItsFields {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** How many phases a turn has. */
const THE_PHASES_OF_A_TURN = 5;

/** A field as text: the field itself when it is text, else no words (a bot's order names each as text). */
function asText(v: unknown): string {
  return typeof v === 'string' ? v : '';
}
/** A phase's order as a computer realm sends it: the bots' order, kept to the form's fields and the bots' marks; an
 *  empty phase the Defend every empty phase becomes. */
function aPhaseOrderAsAComputerRealmSendsIt(o: unknown): APhaseOrderAComputerRealmSends {
  if (!aValueReadByItsFields(o)) return { action: 'defend', target: '', extra: '', desc: 'Defend' };
  const sent: APhaseOrderAComputerRealmSends = {
    action: asText(o['action']),
    target: asText(o['target']),
    extra: asText(o['extra']),
    desc: asText(o['desc']),
  };
  const prov = o['prov'];
  if (typeof prov === 'number') sent.prov = prov;
  for (const mark of THE_BOTS_MARKS_ON_AN_ORDER) {
    const value = o[mark];
    if (typeof value === 'number') sent[mark] = value;
  }
  return sent;
}
/** A hero's plan as a computer realm sends it, its fields in the order the bots wrote them; none for no plan, or for
 *  the engine's own auto plan (which the hero keeps). */
function aPlanAsAComputerRealmSendsIt(plan: Character['encounterPlan']): APlanAComputerRealmSends | null {
  if (!plan || plan._auto) return null;
  const sent: APlanAComputerRealmSends = {};
  for (const field of Object.keys(plan)) {
    switch (field) {
      case 'tactics':
        if (plan.tactics) sent.tactics = [...plan.tactics];
        break;
      case 'notes':
        if (plan.notes !== undefined) sent.notes = plan.notes;
        break;
      case 'duelStance':
        if (plan.duelStance !== undefined) sent.duelStance = plan.duelStance;
        break;
      case 'victorsChoice':
        if (plan.victorsChoice !== undefined) sent.victorsChoice = plan.victorsChoice;
        break;
      case 'takeCaptives':
        if (plan.takeCaptives !== undefined) sent.takeCaptives = plan.takeCaptives;
        break;
      case '_botStance':
        if (plan._botStance !== undefined) sent._botStance = plan._botStance;
        break;
      case '_botTactics':
        if (plan._botTactics !== undefined) sent._botTactics = plan._botTactics;
        break;
      default:
        break;
    }
  }
  return sent;
}

/** The captives a computer realm pays for this turn (Ransom, R-407), by id: each it may pay for now, cheapest first,
 *  while its treasury keeps its last wage bill after the price. */
function theRansomsAComputerRealmPays(G: TurnContext['G'], realmIndex: number): string[] {
  const realm = G.players[realmIndex];
  if (!realm) return [];
  const wages = realm._lastWages;
  const theLastWageBill = wages ? wages.armyWages + wages.heroWages : 0;
  const characters: readonly (Character | null | undefined)[] = G.characters;
  const itsCaptives = characters
    .filter((c): c is Character => c?.alive === true && c.player === realmIndex && c.captive != null)
    .filter((c) => c.captive != null && mayACaptivesRealmPayHisRansomInTheTurn(c.captive.turn, G.turn))
    .map((c) => ({ id: c.id, price: theRansomOfACaptive(c.skills) }))
    .sort((a, b) => a.price - b.price || a.id - b.id);
  let gold = realm.gold || 0;
  const paid: string[] = [];
  for (const { id, price } of itsCaptives) {
    if (!doesAComputerRealmPayARansom(gold, price, theLastWageBill)) continue;
    gold -= price;
    paid.push(String(id));
  }
  return paid;
}

/** A computer realm's planned turn as the player portal sends a player's orders, with the bots' extension: each of its
 *  living heroes' five phases and his plan (none for the engine's auto plan), its declarations (none when it declared
 *  nothing) and Reckoning call, and the turn they are for. */
export function aComputerRealmsPlannedTurnAsThePortalsPayload(
  turnContext: Pick<TurnContext, 'G' | 'diploDeclarations' | 'reckoningCalls' | 'expectedTurnToRun'>,
  realmIndex: number,
): TheOrdersAComputerRealmSubmits {
  const { G, diploDeclarations, reckoningCalls, expectedTurnToRun } = turnContext;
  // (each hero's phases as the bots wrote them: a list of anything, or none)
  const turnOrders: Partial<Record<string, readonly unknown[]>> = G.turnOrders;
  const orders: TheOrdersAComputerRealmSubmits['orders'] = {};
  const encounterPlans: TheOrdersAComputerRealmSubmits['encounterPlans'] = {};
  // (the world's characters, where the code tests the list for a gap)
  const characters: readonly (Character | null | undefined)[] = G.characters;
  for (const c of characters) {
    if (!c?.alive || c.player !== realmIndex || isAHeroHeldCaptive(c)) continue; // a captive gives no orders (Ransom)
    const id = String(c.id);
    const phases = turnOrders[id] ?? [];
    orders[id] = Array.from({ length: Math.max(THE_PHASES_OF_A_TURN, phases.length) }, (_, ph) =>
      aPhaseOrderAsAComputerRealmSendsIt(phases[ph]),
    );
    const plan = aPlanAsAComputerRealmSendsIt(c.encounterPlan);
    if (plan) encounterPlans[id] = plan;
  }
  const payload: TheOrdersAComputerRealmSubmits = { orders, encounterPlans, forTurn: expectedTurnToRun };
  const declarations = diploDeclarations[realmIndex];
  if (declarations) payload.diplomacy = { ...declarations };
  if (reckoningCalls.has(realmIndex)) payload.callReckoning = true;
  const ransoms = theRansomsAComputerRealmPays(G, realmIndex);
  if (ransoms.length) payload.payRansoms = ransoms;
  return payload;
}

/** Each computer realm that hasn't conceded sends its planned turn through the player portal's door, after the bots'
 *  plan: its declarations and Reckoning call taken back out of the turn's collectors, then the merge's one-realm step
 *  takes the payload as it takes a player's; what the merge sets aside is logged for the GM. */
export function everyComputerRealmsOrdersThroughThePlayerPortalsDoor(turnContext: TurnContext): void {
  const { G, _botPlayerIdx, diploDeclarations, reckoningCalls, staleOrderWarnings } = turnContext;
  const heldBefore = staleOrderWarnings.length;
  for (const realmIndex of _botPlayerIdx) {
    const realm = G.players[realmIndex];
    if (!realm || realm.conceded) continue;
    const payload = aComputerRealmsPlannedTurnAsThePortalsPayload(turnContext, realmIndex);
    // (what the bots wrote straight into the collectors comes back through the merge)
    Reflect.deleteProperty(diploDeclarations, realmIndex);
    reckoningCalls.delete(realmIndex);
    mergeOneRealmsSubmittedOrdersDeclarationsMessagesAndEncounterPlans(turnContext, realmIndex, payload);
  }
  theLinesTheOrderMergeHeldLogged(turnContext, staleOrderWarnings.slice(heldBefore));
}
