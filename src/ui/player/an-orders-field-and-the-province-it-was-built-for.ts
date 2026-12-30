// ── AN ORDER'S FIELD, THE PROVINCE IT WAS BUILT FOR AND WHAT IT LISTED ────
// Many orders' fields read the province the hero will stand in as the order's phase begins: the garrison he picks up,
// the companies raised there, its lairs, the heroes beside him. Where that is follows every earlier order, and so does
// what is there and what he has: a garrison already taken up, companies disbanded, an item given away. So the place a
// field is drawn in (`po-target-wrap-…`) keeps the province its field was built for and what the field listed, and
// pre-orders.ts builds the field again once either differs (refreshTheFieldsOutOfDate).
import { kcHtml } from '../shared/kc-safe.ts';
import { L79_ORDERS } from './l79-orders.ts';
import { buildTargetField, leaveToggleAll, updateLeaveTarget, updateRecruitTarget } from './order-targets.ts';
import { doesAnOrderMarch, inWords } from './the-order-forms-forecast-where-a-hero-stands-what-he-carries-and-leads.ts';
import {
  getOrderExtra,
  getOrderTarget,
  predictedLocation,
  theHeroesOutOfReachOfAHire,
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

/** The orders whose fields list what earlier orders change though he stays where he is: a garrison, his companies, his
 *  items, the companies a province still raises, the comrades beside him, the heroes still for hire. */
const THE_ORDERS_WHOSE_LISTS_EARLIER_ORDERS_CHANGE: ReadonlySet<unknown> = new Set([
  'Broker',
  'Disband Army',
  'Equip Items',
  'Hire Hero',
  'Leave/Transfer Army',
  'Perform Rite',
  'Pick Up Army',
  'Recruit Armies',
  'Release Hero',
  'Send Item',
  'Use Item',
]);
/** The orders aimed at a hero the report shows, but the mastery orders (each says so by its target): a wandering hero an
 *  earlier order hires leaves their lists. */
const THE_ORDERS_AIMED_AT_A_HERO_SEEN: ReadonlySet<unknown> = new Set([
  'Cast Spell',
  'Encounter Character',
  'Spy',
  'Steal',
  'Use Item',
]);
const isAnOrderAimedAtAHeroSeen = (action: unknown): boolean =>
  THE_ORDERS_AIMED_AT_A_HERO_SEEN.has(action) || L79_ORDERS[inWords(action)]?.target === 'character';
/** What the field of such an order lists now, whatever is chosen in it: the field with nothing chosen, and the heroes
 *  the realm serves by then, whom an order aimed at a hero leaves out ('' for the other orders). */
const whatItsFieldLists = (c: AHeroOfAnOrdersField, ph: number, action: AnOrderAsItsFieldIsBuilt['action']): string =>
  [
    THE_ORDERS_WHOSE_LISTS_EARLIER_ORDERS_CHANGE.has(action) ? String(buildTargetField(c, ph, { action })) : '',
    isAnOrderAimedAtAHeroSeen(action) ? [...theHeroesOutOfReachOfAHire(c.id, ph)].sort().join(',') : '',
  ].join('');
/** What each field on the form listed when it was drawn, by the place it is drawn in. */
const whatEachFieldListed = new WeakMap<HTMLElement, string>();

/** The province the hero is forecast to stand in as the phase begins, as a field's place keeps it ('' for none). */
const whereHeIsForecastToStand = (charId: unknown, ph: number) => String(predictedLocation(charId, ph)?.id ?? '');

/** Draws the field of an order in its place on the form, and keeps the province it was built for and what it lists. */
export function drawAnOrdersField(
  itsPlace: HTMLElement,
  c: AHeroOfAnOrdersField,
  ph: number,
  order: AnOrderAsItsFieldIsBuilt,
): void {
  itsPlace.innerHTML = String(buildTargetField(c, ph, order));
  itsPlace.dataset['builtFor'] = whereHeIsForecastToStand(c.id, ph);
  whatEachFieldListed.set(itsPlace, whatItsFieldLists(c, ph, order.action));
}

/** Whether the field of the order `action` on the form was built for another province than the one the hero is now
 *  forecast to stand in, and reads it. */
export function wasAnOrdersFieldBuiltForAnotherProvince(charId: unknown, ph: number, action: unknown): boolean {
  if (!doesAnOrdersFieldReadWhereHeStands(action)) return false;
  const builtFor = document.getElementById(`po-target-wrap-${String(charId)}-${String(ph)}`)?.dataset['builtFor'];
  return builtFor !== undefined && builtFor !== whereHeIsForecastToStand(charId, ph);
}
/** Whether the field of the order `action` on the form is out of date: built for another province, or listing what is no
 *  longer there. */
export function isAnOrdersFieldOutOfDate(
  c: AHeroOfAnOrdersField,
  ph: number,
  action: AnOrderAsItsFieldIsBuilt['action'],
): boolean {
  if (wasAnOrdersFieldBuiltForAnotherProvince(c.id, ph, action)) return true;
  const itsPlace = document.getElementById(`po-target-wrap-${String(c.id)}-${String(ph)}`);
  const listed = itsPlace ? whatEachFieldListed.get(itsPlace) : undefined;
  return listed !== undefined && listed !== whatItsFieldLists(c, ph, action);
}

/** A company or an item a field lists: the words an order sends for it, and those the player reads. */
interface AThingAFieldLists {
  readonly sentAs: string;
  readonly readAs: string;
}
/** What a field lists by its place in the list (a garrison's third company, his second item), in the list's order. */
function theThingsAFieldLists(itsPlace: HTMLElement): AThingAFieldLists[] {
  const theWordsOf = (el: Element | null | undefined) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
  const theOfferings = [...itsPlace.querySelectorAll('.bo-sel')].map((s) => ({
    sentAs: s.getAttribute('data-idx') ?? '',
    readAs: theWordsOf(s.previousElementSibling),
  }));
  const theBoxes = [...itsPlace.querySelectorAll('input[type=checkbox]:not([value=all])')].map((b) => ({
    sentAs: b.getAttribute('value') ?? '',
    readAs: theWordsOf(b.closest('label')),
  }));
  return [...theOfferings, ...theBoxes];
}
/** The words an order now sends for the thing it sent `sentAs` for: the same company or item in the new list, wherever it
 *  now stands there, or none once it has gone. Of several that read the same, the one as far down among them, else the
 *  last. */
function theSameThingInTheNewList(
  sentAs: string,
  before: readonly AThingAFieldLists[],
  now: readonly AThingAFieldLists[],
): string | undefined {
  const at = before.findIndex((t) => t.sentAs === sentAs);
  const readAs = before[at]?.readAs;
  const itsLikesBefore = before.slice(0, Math.max(at, 0)).filter((t) => t.readAs === readAs).length;
  const itsLikes = now.filter((t) => t.readAs === readAs);
  return (itsLikes[itsLikesBefore] ?? itsLikes.at(-1))?.sentAs;
}
/** The choice `held` with each thing it names by its place in the list named by its place in the new one, and those gone
 *  left out: `g:0,g:2` of a garrison, `0,2` of his items, `S:0|E:1` of the companies he offers. */
function theChoiceInTheNewList(
  held: unknown,
  before: readonly AThingAFieldLists[],
  now: readonly AThingAFieldLists[],
): string {
  return inWords(held)
    .split('|')
    .map((part) => {
      const itsSide = /^[SE]:/.exec(part)?.[0] ?? '';
      const theThings = part.slice(itsSide.length).split(',').filter(Boolean);
      const kept = theThings.map((t) => theSameThingInTheNewList(t, before, now)).filter((t) => t !== undefined);
      return itsSide + [...new Set(kept)].join(',');
    })
    .join('|');
}
/** How many things a choice names: companies, items, a hero, a province. */
const howManyThingsAreChosen = (held: unknown): number =>
  inWords(held)
    .split(/[,|]/)
    .filter((t) => t && !/^[SE]:$/.test(t)).length;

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
/** Whether a dropdown on the form stands with nothing chosen. */
function hasADropdownNothingChosen(id: string): boolean {
  const field = document.getElementById(id);
  return field instanceof HTMLSelectElement && field.value === '';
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

/** The line that asks the player to check an order. */
const theCheckNote = (itsWords: string) =>
  String(
    kcHtml`<div class="${THE_CHECK_NOTES_CLASS}" style="font-size:.72rem;color:#8a4a00;background:#fff3e0;border:1px solid #e0b070;border-radius:2px;padding:3px 6px;margin-top:3px">⚠ <strong>Update me</strong> — ${itsWords}</div>`,
  );

/** Builds the field of an order that isn't a march again for where the hero now stands and what is there: a choice that
 *  still stands is kept, any other is cleared. The player is asked to check it where he had chosen something in another
 *  province, or where something he chose has gone. Returns whether what the order sends has changed. */
export function anOrdersFieldBuiltAgain(c: AHeroOfAnOrdersField, ph: number, action: string): boolean {
  const [id, phase] = [String(c.id), String(ph)];
  const itsPlace = document.getElementById(`po-target-wrap-${id}-${phase}`);
  if (!itsPlace) return false;
  const held = { target: getOrderTarget(c.id, ph), extra: getOrderExtra(c.id, ph) };
  const theNoteBefore = itsPlace.querySelector(`.${THE_CHECK_NOTES_CLASS}`);
  const heHasMoved = wasAnOrdersFieldBuiltForAnotherProvince(c.id, ph, action);
  const itListed = theThingsAFieldLists(itsPlace);
  const [itsTarget, itsExtra] = [`po-target-${id}-${phase}`, `po-extra-${id}-${phase}`];
  const stoodClear = [itsTarget, itsExtra].filter(hasADropdownNothingChosen);
  drawAnOrdersField(itsPlace, c, ph, { action, ...held });
  const itLists = theThingsAFieldLists(itsPlace);
  // what he chose by its place in a list is chosen by its place in the new one
  if ((action === 'Pick Up Army' || action === 'Send Item') && held.target && held.target !== 'all')
    drawAnOrdersField(itsPlace, c, ph, {
      action,
      target: theChoiceInTheNewList(held.target, itListed, itLists),
      extra: held.extra,
    });
  if (action === 'Perform Rite' && held.extra)
    drawAnOrdersField(itsPlace, c, ph, {
      action,
      target: held.target,
      extra: theChoiceInTheNewList(held.extra, itListed, itLists),
    });
  // what he wears by name: the names of what he still has
  if (action === 'Equip Items' && held.target) {
    const has = new Set([...itsPlace.querySelectorAll('option')].map((o) => o.value));
    const still = inWords(held.target)
      .split(',')
      .filter((name) => has.has(name.trim()));
    drawAnOrdersField(itsPlace, c, ph, { action, target: still.join(','), extra: held.extra });
  }
  // (a spell is his own, wherever he stands: only what it is aimed at may go)
  const hisTargetGoes =
    action !== 'Cast Spell' &&
    ((heHasMoved && doesAChoiceNameAThingOfTheOldProvinceOnly(action, held.target)) ||
      doesADropdownNoLongerOffer(itsTarget, held.target));
  if (held.target && hisTargetGoes) {
    drawAnOrdersField(itsPlace, c, ph, { action, target: '', extra: held.extra }); // its words speak of the target too
    clearTheDropdown(itsTarget);
  }
  if (doesADropdownNoLongerOffer(itsExtra, held.extra)) clearTheDropdown(itsExtra);
  stoodClear.forEach(clearTheDropdown); // (a field built again opens on its first choice, which he didn't make)
  if (action === 'Recruit Armies') updateRecruitTarget(c.id, ph); // it sends the boxes the field still shows ticked
  if ((action === 'Leave/Transfer Army' || action === 'Disband Army') && held.target && held.target !== 'all')
    updateLeaveTarget(c.id, ph); // (and so do these)
  // companies meant for a comrade no longer beside him are handed to no one, not left to the garrison instead
  if (action === 'Leave/Transfer Army' && held.extra && !getOrderExtra(c.id, ph)) {
    const all = document.getElementById(`po-leave-all-${id}-${phase}`);
    if (all instanceof HTMLInputElement) all.checked = false;
    leaveToggleAll(c.id, ph, false);
  }
  const hasSomethingGone =
    howManyThingsAreChosen(getOrderTarget(c.id, ph)) < howManyThingsAreChosen(held.target) ||
    howManyThingsAreChosen(getOrderExtra(c.id, ph)) < howManyThingsAreChosen(held.extra);
  const hisName = c.name ?? 'your hero';
  if (heHasMoved && action !== 'Explore' && (theNoteBefore || held.target || held.extra))
    itsPlace.insertAdjacentHTML(
      'beforeend',
      theCheckNote(
        `an earlier order changed, so this order now finds ${hisName} in a different province. Choices that don't fit there were cleared: check it again.`,
      ),
    );
  else if (!heHasMoved && hasSomethingGone)
    itsPlace.insertAdjacentHTML(
      'beforeend',
      theCheckNote(
        `an earlier order changed, and something chosen here is no longer there for ${hisName}. It was cleared: check it again.`,
      ),
    );
  else if (theNoteBefore) itsPlace.append(theNoteBefore);
  return getOrderTarget(c.id, ph) !== held.target || getOrderExtra(c.id, ph) !== held.extra;
}
