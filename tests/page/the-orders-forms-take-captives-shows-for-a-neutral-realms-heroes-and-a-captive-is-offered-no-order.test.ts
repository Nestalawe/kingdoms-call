// Ransom on the orders form (R-400): every hero of a Neutral realm has a "Ransom" select, Take captives
// or Slay, which opens on Take captives unless his plan says false (a hero with no setting takes captives). A
// hero of another creed's realm has none. A hero held captive has no section of orders, on the form or in
// the orders sent: the realm's block at the top offers a Pay the Ransom button for each captive whose ransom may still be
// paid, with his name, his captor's realm, the price and the last turn (R-407). What
// the turn does with the setting is
// tests/unit/ransom-a-neutral-hero-takes-the-hero-he-strikes-down-captive-instead-of-slaying-him.test.ts; that the form
// sends it with the hero's plan is tests/page/the-player-portals-game-lists-save-and-submit-on-the-values-handed-them.test.ts.
//
// Level 4 (page): the select and the order lists are built by the booted portal's own code (buildOrdersForm, on its
// globals currentGamePlayer and currentReport), so only the page shows them: the portal booted in jsdom
// (tests/lib/boot.ts) on the fake database (tests/lib/fake-db.ts's makeAFakeDb, holding no account and no game), then
// the form built for a king and two heroes of realm 0, as the Victor's Choice's page test builds it.
import { afterAll, beforeAll, expect, test } from 'vitest';
import '../lib/jsdom-loaded-with-the-file.ts';
import { bootJsdom, DB_VERSION, readPage, type PageWindow } from '../lib/boot.ts';
import { makeAFakeDb } from '../lib/fake-db.ts';

const errs: string[] = [];
let P: PageWindow;
beforeAll(async () => {
  P = bootJsdom(readPage('kingdoms-call-player-portal.html'), {
    supabase: { createClient: () => ({}) },
    db: makeAFakeDb([DB_VERSION]).db,
    setup(w) {
      w.addEventListener('error', (e) => errs.push(e.error?.stack ?? e.message));
      w.console.error = (...a: unknown[]) => {
        const t = a.map(String).join(' ');
        if (/Could not load|stub|fetch/i.test(t)) return;
        errs.push('console.error: ' + t);
      };
      w.console.warn = () => undefined;
      w.console.log = () => undefined;
    },
  }).window;
  await new Promise((resolve) => setTimeout(resolve, 400));
});
afterAll(() => {
  P.close();
});

const hero = (id: string, name: string, extra: Record<string, unknown> = {}) => ({
  id,
  name,
  player: 0,
  locationId: 11,
  locationName: 'Ashford',
  hp: 20,
  maxHp: 20,
  armies: [],
  items: [],
  skills: {},
  effectiveSpeed: 3,
  effectiveSeaSpeed: 3,
  ...extra,
});

/** The form built for realm 0 of the alignment given: a king, a hero whose plan says to slay, and a hero held captive
 *  by realm 1 since turn 2. */
function theFormFor(
  alignment: string,
  {
    captives = [{ realm: 1, realmName: 'Hollowmere', turn: 2, price: 5, lastTurn: 5 }],
    turn = 3,
    draft = null,
    submitted = false,
  }: { captives?: object[]; turn?: number; draft?: object | null; submitted?: boolean } = {},
): Document {
  expect(typeof P['buildOrdersForm'], `the player portal boots (${errs.slice(0, 3).join(' | ')})`).toBe('function');
  P.eval(`currentGamePlayer={id:'gpx',orders:null};`);
  P.eval(
    `currentReport=${JSON.stringify({
      turn,
      _liveTurn: turn,
      characters: [
        hero('h1', 'Aldric', { isKing: true }),
        hero('h2', 'Brannoc', { encounterPlan: { tactics: ['ME'], takeCaptives: false } }),
        ...captives.map((captive, i) => hero(`h${String(3 + i)}`, ['Cadoc', 'Drystan'][i] ?? '', { hp: 1, captive })),
      ],
      kingdom: { gold: 100, alignment },
      worldMeta: { provinces: [{ id: 11, name: 'Ashford' }] },
    })};`,
  );
  (P['buildOrdersForm'] as (chars: unknown, a: boolean, b: object | null, turn: number) => void)(
    P.eval('currentReport.characters'),
    submitted,
    draft,
    turn,
  );
  return P['document'] as Document;
}
/** Each hero's Ransom select, by its id, as its options and the value it opens on. */
const theSelects = (doc: Document) =>
  Object.fromEntries(
    [...doc.querySelectorAll<HTMLSelectElement>('select[id^="ep-take-captives-"]')].map((s) => [
      s.id,
      { options: [...s.options].map((o) => o.value), value: s.value },
    ]),
  );
/** The orders a hero's first phase offers (its "— Choose —" left out). */
const theOrdersOffered = (doc: Document, id: string) =>
  [...(doc.querySelector<HTMLSelectElement>(`select[id="po-action-${id}-0"]`)?.options ?? [])]
    .map((o) => o.value)
    .filter(Boolean);

test('every hero of a Neutral realm has a Ransom select, opening on Take captives unless his plan says to slay', () => {
  const S = theSelects(theFormFor('Neutral'));
  expect(S['ep-take-captives-h1']).toEqual({ options: ['take', 'slay'], value: 'take' });
  expect(S['ep-take-captives-h2']).toEqual({ options: ['take', 'slay'], value: 'slay' });
  expect(errs, 'no page error').toEqual([]);
});

test('a hero of a realm of another creed has no Ransom select', () => {
  for (const alignment of ['Divine', 'Good', 'Evil']) expect(theSelects(theFormFor(alignment)), alignment).toEqual({});
  expect(errs, 'no page error').toEqual([]);
});

/** The heroes the form has a section of orders for, by id. */
const theHeroesWithASection = (doc: Document) =>
  [...doc.querySelectorAll('#orders-form [data-hero]')].map((b) => b.getAttribute('data-hero'));
const theButton = (doc: Document, id: string) => doc.querySelector<HTMLButtonElement>(`#ransom-pay-${id}`);
const theRansomPart = (doc: Document) =>
  (doc.querySelector('#orders-realm-top #orders-ransoms')?.textContent ?? '').replace(/\s+/g, ' ');

test('a hero held captive has no section of orders, past his last turn to pay too; a free hero has', () => {
  for (const turn of [3, 6]) {
    const doc = theFormFor('Good', { turn });
    expect(theOrdersOffered(doc, 'h2').length).toBeGreaterThan(0);
    expect(theHeroesWithASection(doc), `turn ${String(turn)}`).toEqual(['h1', 'h2']);
    expect(theOrdersOffered(doc, 'h3')).toEqual([]);
  }
  expect(errs, 'no page error').toEqual([]);
});

test("the realm's block names each captive with his captor's realm, price and last turn, and a button to pay his ransom", () => {
  const doc = theFormFor('Good', {
    captives: [
      { realm: 1, realmName: 'Hollowmere', turn: 2, price: 5, lastTurn: 5 },
      { realm: 2, realmName: 'Brackmoor', turn: 1, price: 9, lastTurn: 4 },
    ],
  });
  expect(theRansomPart(doc)).toMatch(/Cadoc.*Hollowmere.*5g.*turn 5.*Drystan.*Brackmoor.*9g.*turn 4/);
  expect(['h3', 'h4'].map((id) => theButton(doc, id)?.getAttribute('aria-pressed'))).toEqual(['false', 'false']);
  expect(theButton(doc, 'h2'), 'none for a free hero').toBeNull();
  expect(errs, 'no page error').toEqual([]);
});

test('the button pressed: the ransom is sent and the treasury ledger counts it, until it is pressed again', async () => {
  const doc = theFormFor('Good');
  const spent = () =>
    (P['computeOrderLedgerP'] as () => { spend: number; cats: { ransoms: { g: number } } })().cats.ransoms.g;
  expect(spent()).toBe(0);
  const ledger = doc.querySelector('#orders-ledger');
  const Observer = doc.defaultView?.MutationObserver;
  const redrawn = new Promise((resolve) => {
    if (ledger && Observer) new Observer(resolve).observe(ledger, { childList: true });
  }); // the ledger redraws itself a moment after the press: wait for that, not for a length of time
  theButton(doc, 'h3')?.click();
  expect(theButton(doc, 'h3')?.getAttribute('aria-pressed')).toBe('true');
  expect(spent()).toBe(5);
  await redrawn;
  expect(ledger?.textContent).toContain('Ransoms 5g');
  theButton(doc, 'h3')?.click();
  expect(theButton(doc, 'h3')?.getAttribute('aria-pressed')).toBe('false');
  expect(spent()).toBe(0);
  expect(errs, 'no page error').toEqual([]);
});

test('a draft that pays a ransom opens with its button pressed', () => {
  const doc = theFormFor('Good', { draft: { orders: {}, encounterPlans: {}, payRansoms: ['h3'], forTurn: 3 } });
  expect(theButton(doc, 'h3')?.getAttribute('aria-pressed')).toBe('true');
  expect(errs, 'no page error').toEqual([]);
});

test('no captive whose ransom may still be paid (none held, his last turn past, a report that gives no price): no Ransom part', () => {
  for (const how of [{ captives: [] }, { turn: 6 }, { captives: [{ realm: 1, realmName: 'Hollowmere', turn: 2 }] }]) {
    const doc = theFormFor('Good', how);
    expect(doc.querySelector('#orders-realm-top'), 'the block itself stands').not.toBeNull();
    expect(doc.querySelector('#orders-ransoms')).toBeNull();
    expect(theButton(doc, 'h3')).toBeNull();
  }
  // (his last turn itself still offers it)
  expect(theButton(theFormFor('Good', { turn: 5 }), 'h3')).not.toBeNull();
  expect(errs, 'no page error').toEqual([]);
});

test('the orders submitted, read only: the ransom paid is told, and the captive has no card', () => {
  const doc = theFormFor('Good', {
    submitted: true,
    draft: { orders: {}, encounterPlans: {}, payRansoms: ['h3'], forTurn: 3 },
  });
  const shown = (doc.querySelector('#orders-form')?.textContent ?? '').replace(/\s+/g, ' ');
  expect(shown).toContain('Ransom paid: Cadoc, 5g to Hollowmere');
  expect(shown.split('Cadoc'), 'named there only').toHaveLength(2);
  expect(shown).toContain('Brannoc');
  expect(errs, 'no page error').toEqual([]);
});
