// Ransom on the orders form (B-09l item 4, R-400): every hero of a Neutral realm has a "Ransom" select, Take captives
// or Slay as before, which opens on Take captives unless his plan says false (a hero with no setting takes captives). A
// hero of another creed's realm has none. A hero held captive is offered no order: each phase's list holds none; his
// card offers Pay the Ransom instead, naming his price (item 5, R-407). What
// the turn does with the setting is
// tests/unit/ransom-a-neutral-hero-takes-the-hero-he-strikes-down-captive-instead-of-slaying-him.test.ts; that the form
// sends it with the hero's plan is tests/page/the-player-portals-game-lists-save-and-submit-on-the-values-handed-them.test.ts.
//
// Level 4 (page): the select and the order lists are built by the booted portal's own code (buildOrdersForm, on its
// globals currentGamePlayer and currentReport), so only the page shows them: the portal booted in jsdom
// (tests/lib/boot.ts) on the fake database (tests/lib/fake-db.ts's makeAFakeDb, holding no account and no game), then
// the form built for a king and two heroes of realm 0, as the Victor's Choice's page test builds it.
import { afterAll, beforeAll, expect, test } from 'vitest';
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
function theFormFor(alignment: string): Document {
  expect(typeof P['buildOrdersForm'], `the player portal boots (${errs.slice(0, 3).join(' | ')})`).toBe('function');
  P.eval(`currentGamePlayer={id:'gpx',orders:null};`);
  P.eval(
    `currentReport=${JSON.stringify({
      turn: 3,
      _liveTurn: 3,
      characters: [
        hero('h1', 'Aldric', { isKing: true }),
        hero('h2', 'Brannoc', { encounterPlan: { tactics: ['ME'], takeCaptives: false } }),
        hero('h3', 'Cadoc', { hp: 1, captive: { realm: 1, realmName: 'Hollowmere', turn: 2, price: 5, lastTurn: 5 } }),
      ],
      kingdom: { gold: 100, alignment },
      worldMeta: { provinces: [{ id: 11, name: 'Ashford' }] },
    })};`,
  );
  (P['buildOrdersForm'] as (chars: unknown, a: boolean, b: null, turn: number) => void)(
    P.eval('currentReport.characters'),
    false,
    null,
    3,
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

test('a hero held captive is offered no order; a free hero is', () => {
  const doc = theFormFor('Good');
  expect(theOrdersOffered(doc, 'h2').length).toBeGreaterThan(0);
  expect(theOrdersOffered(doc, 'h3')).toEqual([]);
  expect(errs, 'no page error').toEqual([]);
});

test('a hero held captive has a Pay the Ransom tick box, naming his price; a free hero has none (B-09l item 5)', () => {
  const doc = theFormFor('Good');
  const box = doc.querySelector<HTMLInputElement>('input[id="ransom-pay-h3"]');
  expect(box?.type).toBe('checkbox');
  expect(box?.checked).toBe(false);
  expect(box?.parentElement?.textContent).toContain('5g to Hollowmere');
  expect(doc.querySelector('input[id="ransom-pay-h2"]')).toBeNull();
  expect(errs, 'no page error').toEqual([]);
});
