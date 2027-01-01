// The page's side of the order form's forecasts (its ledger, chance notes, order list and magic levels too): the
// forecasts' file reads no field of the page, so the
// page hands each forecast the report it shows (currentReport) and a snapshot of the orders its form holds, taken as the
// forecast is asked: one snapshot for the forecast and everything it asks in turn. The page's files ask the forecasts
// by these names; a test asks the forecasts' file with orders of its own.
import { KC_PHASE_NAMES } from '../../content/kingdoms-call-data.ts';
import {
  theColumnAHeroMarchesWithInAPhase,
  theFirstStepOfAMarchTowardAFarProvince,
  whatAGarrisonHoldsAsAPhaseBegins,
  theHeroesWhoActBeforeHimInAPhase,
  whatAHeroCarriesAsAPhaseBegins,
  whatAHeroCarriesAsHeActsInAPhase,
  whatAHeroLeadsAsAPhaseBegins,
  whereAHeroStandsAfterTheOrdersBefore,
  whyAMarchIsExpectedToBeTurnedBack,
} from './the-order-forms-forecast-where-a-hero-stands-what-he-carries-and-leads.ts';
import {
  theHeroesAHireInAPhaseCannotReach,
  theMagicLevelsAHerosPractisesBeforeAPhaseMayRaise,
  theNoteUnderAnOrderThatQuotesItsChance,
  theOrdersTheFormOffersAHero,
  theTreasuryLedgerOnTheseOrders,
  type AHeroAsTheOrderFormReadsHim,
} from './the-order-forms-ledger-practice-note-order-list-and-magic-levels-on-the-orders-handed-them.ts';

// The value a page's field holds (an input's, a select's), or undefined where the element holds none.
export function theValueOfAField(el: Element): unknown {
  return 'value' in el ? el.value : undefined;
}
/** What an order's extra field holds: its value, but a tick-box's (a Move's "only if I won the battle before it",
 *  R-582) only while it is ticked. */
function theValueOfAnExtraField(el: Element): unknown {
  if ('type' in el && el.type === 'checkbox' && 'checked' in el) return el.checked ? theValueOfAField(el) : '';
  return theValueOfAField(el);
}
/** The value of the page's field with the id `id`, as `document.getElementById(id)?.value` read it. */
export function theValueOfThePagesField(id: string): unknown {
  const el = document.getElementById(id);
  return el ? theValueOfAField(el) : undefined;
}

// Get target value — handles both regular selects/inputs and recruit checkbox lists
export function getOrderTarget(charId: unknown, ph: unknown): unknown {
  // For recruit, the hidden input holds the comma-joined checkbox values
  const hidden = document.getElementById(`po-target-${String(charId)}-${String(ph)}`);
  if (hidden) {
    const value = theValueOfAField(hidden);
    if (value) return value;
    return '';
  }
  return '';
}
export function getOrderExtra(charId: unknown, ph: unknown): unknown {
  const el = document.getElementById(`po-extra-${String(charId)}-${String(ph)}`);
  const value = el ? theValueOfAnExtraField(el) : undefined;
  if (value) return value;
  return '';
}

/** One phase's order of a hero as the form holds it: each part the form shows a field for (its value), and a Recruit's
 *  boxes. */
interface AnOrderTheFormHolds {
  action?: unknown;
  target?: unknown;
  extra?: unknown;
  recruit?: { musterTo: unknown; ticked: unknown[] };
}
/** The orders the form holds, as the forecasts' file reads them (its theOrderField and theRecruitBoxesOf). */
export interface TheOrdersTheFormHolds {
  byHero: Record<string, AnOrderTheFormHolds[]>;
  declarations: unknown;
  ransoms: string[];
}

// The orders the form holds now, for each hero of the report and each phase: the snapshot a forecast reads.
export function theOrdersTheFormHolds(report: unknown): TheOrdersTheFormHolds {
  const byHero: Record<string, AnOrderTheFormHolds[]> = {};
  const characters: unknown =
    typeof report === 'object' && report !== null && 'characters' in report ? report.characters : null;
  (Array.isArray(characters) ? characters : []).forEach((o: unknown) => {
    const id = String(typeof o === 'object' && o !== null && 'id' in o ? o.id : undefined);
    const phases: AnOrderTheFormHolds[] = [];
    for (let ph = 0; ph < KC_PHASE_NAMES.length; ph++) {
      const order: AnOrderTheFormHolds = {};
      const action = document.getElementById(`po-action-${id}-${String(ph)}`);
      if (action) order.action = theValueOfAField(action);
      const target = document.getElementById(`po-target-${id}-${String(ph)}`);
      if (target) order.target = theValueOfAField(target);
      const extra = document.getElementById(`po-extra-${id}-${String(ph)}`);
      if (extra) order.extra = theValueOfAnExtraField(extra);
      const wrap = document.getElementById(`po-target-wrap-${id}-${String(ph)}`);
      if (wrap) {
        const dest = wrap.querySelector('.po-recruit-dest');
        order.recruit = {
          musterTo: dest ? theValueOfAField(dest) : null,
          ticked: [...wrap.querySelectorAll('input[type="checkbox"]:checked')].map(theValueOfAField),
        };
      }
      phases.push(order);
    }
    byHero[id] = phases;
  });
  return {
    byHero,
    declarations: typeof diploChoices === 'object' && diploChoices ? diploChoices : null,
    ransoms: theRansomsTheFormPays(Object.keys(byHero)),
  };
}
/** The captives whose ransom the form pays, of the heroes with the ids `heroIds`: each whose Ransom button is pressed. */
export function theRansomsTheFormPays(heroIds: readonly string[]): string[] {
  return heroIds.filter((id) => document.getElementById(`ransom-pay-${id}`)?.getAttribute('aria-pressed') === 'true');
}

// Each forecast as the page's files ask it: on the report the page shows and the orders its form holds.
export function predictedLocation(
  charId: unknown,
  upToPhaseExclusive: number,
): ReturnType<typeof whereAHeroStandsAfterTheOrdersBefore> {
  return whereAHeroStandsAfterTheOrdersBefore(
    currentReport,
    theOrdersTheFormHolds(currentReport),
    charId,
    upToPhaseExclusive,
  );
}
// the province the first step of his march of the phase toward a far province takes, as the turn takes it (R-446)
export function theFirstStepTowardAFarProvince(
  charId: unknown,
  ph: number,
  toId: number,
): ReturnType<typeof theFirstStepOfAMarchTowardAFarProvince> {
  return theFirstStepOfAMarchTowardAFarProvince(currentReport, theOrdersTheFormHolds(currentReport), charId, ph, toId);
}
// why the turn is expected to turn back his march of the phase toward a province, if it is
export function whyHisMarchIsExpectedToBeTurnedBack(
  charId: unknown,
  ph: number,
  toId: number,
): ReturnType<typeof whyAMarchIsExpectedToBeTurnedBack> {
  return whyAMarchIsExpectedToBeTurnedBack(currentReport, theOrdersTheFormHolds(currentReport), charId, ph, toId);
}
export function projectedMoveHost(charId: unknown, ph: number): ReturnType<typeof theColumnAHeroMarchesWithInAPhase> {
  return theColumnAHeroMarchesWithInAPhase(currentReport, theOrdersTheFormHolds(currentReport), charId, ph);
}
export function predictedItems(
  charId: unknown,
  upToPhaseExclusive: number,
): ReturnType<typeof whatAHeroCarriesAsAPhaseBegins> {
  return whatAHeroCarriesAsAPhaseBegins(
    currentReport,
    theOrdersTheFormHolds(currentReport),
    charId,
    upToPhaseExclusive,
  );
}
// what he carries as he acts in the phase, with what the heroes before him have handed over
export function predictedItemsAsHeActs(
  charId: unknown,
  ph: number,
): ReturnType<typeof whatAHeroCarriesAsHeActsInAPhase> {
  return whatAHeroCarriesAsHeActsInAPhase(currentReport, theOrdersTheFormHolds(currentReport), charId, ph);
}
// the realm's heroes who act before him in the phase, as the turn orders them
export function theHeroesActingBeforeHim(
  charId: unknown,
  ph: number,
): ReturnType<typeof theHeroesWhoActBeforeHimInAPhase> {
  return theHeroesWhoActBeforeHimInAPhase(currentReport, theOrdersTheFormHolds(currentReport), charId, ph);
}
export function projectedGarrison(
  provId: unknown,
  phase: number,
  includeSamePhase?: boolean,
  excludeCharId?: unknown,
): ReturnType<typeof whatAGarrisonHoldsAsAPhaseBegins> {
  return whatAGarrisonHoldsAsAPhaseBegins(
    currentReport,
    theOrdersTheFormHolds(currentReport),
    provId,
    phase,
    includeSamePhase,
    excludeCharId,
  );
}
export function projectedLedArmies(
  charId: unknown,
  upToPhaseExclusive: number,
): ReturnType<typeof whatAHeroLeadsAsAPhaseBegins> {
  return whatAHeroLeadsAsAPhaseBegins(currentReport, theOrdersTheFormHolds(currentReport), charId, upToPhaseExclusive);
}

// The orders the form holds for the hero `c` alone (a pre-order card's too, which the report may not list yet): the
// snapshot read by what reads only his own orders.
function theOrdersTheFormHoldsForTheHero(c: unknown): TheOrdersTheFormHolds {
  return theOrdersTheFormHolds({ characters: [c] });
}
// the heroes for hire his order of the phase can't hire: himself, and those the realm's earlier orders pick
export function theHeroesOutOfReachOfAHire(
  charId: unknown,
  ph: number,
): ReturnType<typeof theHeroesAHireInAPhaseCannotReach> {
  return theHeroesAHireInAPhaseCannotReach(currentReport, theOrdersTheFormHolds(currentReport), charId, ph);
}
/** The heroes the report shows whom his order of the phase may still be aimed at: not himself (a hero hired, raised or
 *  charmed this turn, whom the report still shows where he stood), nor one the realm's earlier orders hire. */
export function theHeroesSeenWhomAnOrderMayStillName<H extends { readonly id?: unknown }>(
  theSeen: readonly H[] | null | undefined,
  charId: unknown,
  ph: number,
): H[] {
  const outOfReach = theHeroesOutOfReachOfAHire(charId, ph);
  return (theSeen ?? []).filter((x) => !outOfReach.has(String(x.id)));
}
// The ledger, the note under an order that quotes its chance, the orders the form offers a hero and the levels of
// magic his earlier practices may raise, as the page's files ask them.
export function computeOrderLedgerP(): ReturnType<typeof theTreasuryLedgerOnTheseOrders> {
  return theTreasuryLedgerOnTheseOrders(currentReport, theOrdersTheFormHolds(currentReport));
}
export function orderChanceNote(
  c: AHeroAsTheOrderFormReadsHim | null | undefined,
  action: unknown,
  ph: number,
): unknown {
  return theNoteUnderAnOrderThatQuotesItsChance(currentReport, theOrdersTheFormHoldsForTheHero(c), c, action, ph);
}
export function actionsFor(c: AHeroAsTheOrderFormReadsHim | null | undefined): string[] {
  return theOrdersTheFormOffersAHero(currentReport, c);
}
export function projectedMagicLevels(
  c: AHeroAsTheOrderFormReadsHim | null | undefined,
  ph: number,
): ReturnType<typeof theMagicLevelsAHerosPractisesBeforeAPhaseMayRaise> {
  return theMagicLevelsAHerosPractisesBeforeAPhaseMayRaise(theOrdersTheFormHoldsForTheHero(c), c, ph);
}
