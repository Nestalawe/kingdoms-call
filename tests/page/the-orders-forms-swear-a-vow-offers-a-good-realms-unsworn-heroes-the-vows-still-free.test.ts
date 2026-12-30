// Swear a Vow on the orders form: the order is offered to each hero of a Good realm who has sworn no
// vow, never to one who has, nor to a hero of a realm of another creed; its field lists the vows still free in the
// realm: none another living hero of it holds (a fallen hero's vow is free again), in the books' order. What the turn
// does with the order is tests/lib/recruit-hire-and-realm-works-order-cases.ts's Swear a Vow cases (unit and scenario).
//
// Level 4 (page): the action list and the field are built by the booted portal's own code (buildOrdersForm and
// buildTargetField, on its globals currentGamePlayer and currentReport), so only the page shows them: the portal booted
// in jsdom (tests/lib/boot.ts) on the fake database (tests/lib/fake-db.ts's makeAFakeDb, holding no account and no
// game), as the Victor's Choice's page test boots it.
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
/** Realm 0's heroes: a king of no vow, a hero sworn to the Champion, and a fallen hero who swore the Quest. */
const HEROES = [
  hero('h1', 'Aldric', { isKing: true }),
  hero('h2', 'Brannoc', { vow: 'champion' }),
  hero('h3', 'Cedric', { vow: 'quest', alive: false }),
];

/** The form built for realm 0 of the alignment given: each living hero's first season's orders offered, by his id
 *  (whether Swear a Vow is among them), and the Swear a Vow field built for the king. */
function theFormFor(alignment: string) {
  expect(typeof P['buildOrdersForm'], `the player portal boots (${errs.slice(0, 3).join(' | ')})`).toBe('function');
  P.eval(`currentGamePlayer={id:'gpx',orders:null};`);
  P.eval(
    `currentReport=${JSON.stringify({
      turn: 3,
      _liveTurn: 3,
      characters: HEROES,
      kingdom: { gold: 100, alignment },
      worldMeta: { provinces: [{ id: 11, name: 'Ashford', tier: 'owned' }] },
    })};`,
  );
  (P['buildOrdersForm'] as (chars: unknown, a: boolean, b: null, turn: number) => void)(
    P.eval('currentReport.characters.filter(c => c.alive !== false)'),
    false,
    null,
    3,
  );
  const doc = P['document'] as Document;
  const offered = Object.fromEntries(
    ['h1', 'h2'].map((id) => [
      id,
      [...(doc.querySelector<HTMLSelectElement>(`#po-action-${id}-0`)?.options ?? [])].some(
        (o) => o.value === 'Swear a Vow',
      ),
    ]),
  );
  const box = doc.createElement('template');
  box.innerHTML = String(
    (P['buildTargetField'] as (c: unknown, ph: number, saved: unknown) => unknown)(
      P.eval('currentReport.characters[0]'),
      0,
      { action: 'Swear a Vow' },
    ),
  );
  const theField = box.content.querySelector('select');
  return { offered, vows: theField ? [...theField.options].map((o) => o.value) : null };
}

test("a Good realm's hero of no vow is offered Swear a Vow, listing the vows still free; a sworn hero isn't", () => {
  expect(theFormFor('Good')).toEqual({
    offered: { h1: true, h2: false },
    vows: ['quest', 'banner', 'mercy', 'lore'],
  });
  expect(errs, 'no page error').toEqual([]);
});

test('a hero of a realm of another creed is never offered Swear a Vow', () => {
  for (const alignment of ['Divine', 'Neutral', 'Evil'])
    expect(theFormFor(alignment).offered, alignment).toEqual({ h1: false, h2: false });
  expect(errs, 'no page error').toEqual([]);
});
