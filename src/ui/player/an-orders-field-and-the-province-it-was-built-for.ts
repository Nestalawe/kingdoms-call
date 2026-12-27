// ── AN ORDER'S FIELD AND THE PROVINCE IT WAS BUILT FOR ────
// Many orders' fields read the province the hero will stand in as the order's phase begins: the garrison he picks up,
// the companies raised there, its lairs, the heroes beside him. Where that is follows every earlier order, so the
// place a field is drawn in (`po-target-wrap-…`) keeps the province its field was built for, and pre-orders.ts builds
// the field again once he stands elsewhere (refreshTheFieldsBuiltForAnotherProvince).
import { kcHtml } from '../shared/kc-safe.ts';
import { L79_ORDERS } from './l79-orders.ts';
import { buildTargetField, leaveToggleAll, updateRecruitTarget } from './order-targets.ts';
import { doesAnOrderMarch, inWords } from './the-order-forms-forecast-where-a-hero-stands-what-he-carries-and-leads.ts';
import {
  getOrderExtra,
  getOrderTarget,
  predictedLocation,
} from './the-orders-the-form-holds-handed-to-its-forecasts.ts';

type AHeroOfAnOrdersField = Parameters<typeof buildTargetField>[0];
type AnOrderAsItsFieldIsBuilt = Parameters<typeof buildTargetField>[2];

/** The orders whose fields read where the hero stands, by the form's names, but the marches (doesAnOrderMarch) and the
 *  mastery orders (each says so by its target). */
const THE_ORDERS_WHOSE_FIELDS_READ_WHERE_HE_STANDS: ReadonlySet<unknown> = new Set([
  'Bind the Bones',
  'Blight the Land',
  'Cast Spell',
  'Consecrate',
  'Defend',
  'Explore',
  'Grow the Wild',
  'Hire Hero',
  'Hunting Rumours',
  'Leave/Transfer Army',
  'Perform Rite',
  'Pick Up Army',
  'Recruit Armies',
  'Search Feature',
  'Search Lair',
  'Send Item',
  'Spy',
  'Steal',
  'Trade Pact',
  'Use Item',
]);
/** Whether the field of the order named `action` reads the province the hero stands in. */
function doesAnOrdersFieldReadWhereHeStands(action: unknown): boolean {
  if (doesAnOrderMarch(action) || THE_ORDERS_WHOSE_FIELDS_READ_WHERE_HE_STANDS.has(action)) return true;
  const mastery = L79_ORDERS[inWords(action)];
  if (!mastery) return false;
  return (
    ['here', 'here_or_adjacent', 'character'].includes(mastery.target) ||
    ['move_adjacent', 'sea_adjacent'].includes(mastery.provKind ?? '')
  );
}

/** The province the hero is forecast to stand in as the phase begins, as a field's place keeps it ('' for none). */
const whereHeIsForecastToStand = (charId: unknown, ph: number) => String(predictedLocation(charId, ph)?.id ?? '');

/** Draws the field of an order in its place on the form, and keeps there the province it was built for. */
export function drawAnOrdersField(
  itsPlace: HTMLElement,
  c: AHeroOfAnOrdersField,
  ph: number,
  order: AnOrderAsItsFieldIsBuilt,
): void {
  itsPlace.innerHTML = String(buildTargetField(c, ph, order));
  itsPlace.dataset['builtFor'] = whereHeIsForecastToStand(c.id, ph);
}

/** Whether the field of the order `action` on the form was built for another province than the one the hero is now
 *  forecast to stand in, and reads it. */
export function wasAnOrdersFieldBuiltForAnotherProvince(charId: unknown, ph: number, action: unknown): boolean {
  if (!doesAnOrdersFieldReadWhereHeStands(action)) return false;
  const builtFor = document.getElementById(`po-target-wrap-${String(charId)}-${String(ph)}`)?.dataset['builtFor'];
  return builtFor !== undefined && builtFor !== whereHeIsForecastToStand(charId, ph);
}

/** Whether a choice names a thing of the old province by its place in that province's list (a garrison's third company,
 *  its first lair) or by what it is there (its paymaster): in another province the same words name another thing. */
function doesAChoiceNameAThingOfTheOldProvinceOnly(action: unknown, target: unknown): boolean {
  switch (action) {
    case 'Pick Up Army':
      return target !== 'all';
    case 'Search Feature':
    case 'Search Lair':
    case 'Hunting Rumours':
      return true;
    case 'Steal':
      return target === 'garrison';
    default:
      return false;
  }
}

/** Whether a dropdown on the form no longer offers the choice `held`. */
function doesADropdownNoLongerOffer(id: string, held: unknown): boolean {
  const field = document.getElementById(id);
  if (!held || !(field instanceof HTMLSelectElement)) return false;
  return ![...field.options].some((o) => !o.disabled && o.value === inWords(held));
}
/** Leaves a dropdown with nothing chosen, never on another choice the player didn't make. */
function clearTheDropdown(id: string): void {
  const field = document.getElementById(id);
  if (field instanceof HTMLSelectElement) field.value = '';
}

const THE_CHECK_NOTES_CLASS = 'po-check-note';
/** Takes away the line that asks the player to check an order, once he changes something in its field. */
export function takeAwayTheCheckNoteOfTheFieldChanged(changed: Element): void {
  changed.closest('[id^="po-target-wrap-"]')?.querySelector(`.${THE_CHECK_NOTES_CLASS}`)?.remove();
}

/** Builds the field of an order that isn't a march again for the province the hero now stands in: a choice that still
 *  stands there is kept, any other is cleared, and where he had chosen something the player is asked to check it.
 *  Returns whether what the order sends has changed. */
export function anOrdersFieldBuiltAgainWhereHeNowStands(c: AHeroOfAnOrdersField, ph: number, action: string): boolean {
  const [id, phase] = [String(c.id), String(ph)];
  const itsPlace = document.getElementById(`po-target-wrap-${id}-${phase}`);
  if (!itsPlace) return false;
  const held = { target: getOrderTarget(c.id, ph), extra: getOrderExtra(c.id, ph) };
  const wasAsked = itsPlace.querySelector(`.${THE_CHECK_NOTES_CLASS}`) !== null;
  const [itsTarget, itsExtra] = [`po-target-${id}-${phase}`, `po-extra-${id}-${phase}`];
  drawAnOrdersField(itsPlace, c, ph, { action, ...held });
  // (a spell or an item is his own, wherever he stands: only what it is aimed at may go)
  const hisTargetGoes =
    action !== 'Cast Spell' &&
    action !== 'Use Item' &&
    (doesAChoiceNameAThingOfTheOldProvinceOnly(action, held.target) ||
      doesADropdownNoLongerOffer(itsTarget, held.target));
  if (held.target && hisTargetGoes) {
    drawAnOrdersField(itsPlace, c, ph, { action, target: '', extra: held.extra }); // its words speak of the target too
    clearTheDropdown(itsTarget);
  }
  if (doesADropdownNoLongerOffer(itsExtra, held.extra)) clearTheDropdown(itsExtra);
  if (action === 'Recruit Armies') updateRecruitTarget(c.id, ph); // it sends the boxes the field still shows ticked
  // companies meant for a comrade no longer beside him are handed to no one, not left to the garrison instead
  if (action === 'Leave/Transfer Army' && held.extra && !getOrderExtra(c.id, ph)) {
    const all = document.getElementById(`po-leave-all-${id}-${phase}`);
    if (all instanceof HTMLInputElement) all.checked = false;
    leaveToggleAll(c.id, ph, false);
  }
  if (action !== 'Explore' && (wasAsked || held.target || held.extra))
    itsPlace.insertAdjacentHTML(
      'beforeend',
      String(
        kcHtml`<div class="${THE_CHECK_NOTES_CLASS}" style="font-size:.72rem;color:#8a4a00;background:#fff3e0;border:1px solid #e0b070;border-radius:2px;padding:3px 6px;margin-top:3px">⚠ <strong>Update me</strong> — an earlier order changed, so this order now finds ${c.name ?? 'your hero'} in a different province. Choices that don't fit there were cleared: check it again.</div>`,
      ),
    );
  return getOrderTarget(c.id, ph) !== held.target || getOrderExtra(c.id, ph) !== held.extra;
}
