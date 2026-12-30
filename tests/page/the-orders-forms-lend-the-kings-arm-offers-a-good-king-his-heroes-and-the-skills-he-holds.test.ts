// Lend the King's Arm on the orders form (R-272, R-473): the order is offered to the king of a Good realm
// alone, never to a hero who isn't the king, nor to a king of another creed. Its field is two lists: the other living
// heroes of the realm (a fallen one is not among them), and the skills the king holds a trained level in, each with
// his level, in the skills' order; the hero goes as the order's target, the skill as its extra. What the turn does with
// the order is tests/unit/lend-the-kings-arm-a-good-king-lends-a-hero-his-trained-level-in-a-skill.test.ts's.
//
// Level 4 (page): the action list and the field are built by the booted portal's own code (buildOrdersForm and
// buildTargetField, on its globals currentGamePlayer and currentReport), so only the page shows them: the portal booted
// in jsdom (tests/lib/boot.ts) on the fake database (tests/lib/fake-db.ts's makeAFakeDb, holding no account and no
// game), as Swear a Vow's page test boots it.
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
/** Realm 0's heroes: a king of Melee 4 and Tactical 2, a hero, and a fallen hero. */
const HEROES = [
  hero('h1', 'Aldric', { isKing: true, skills: { melee: 4, tactical: 2 } }),
  hero('h2', 'Brannoc', { skills: { melee: 1 } }),
  hero('h3', 'Cedric', { alive: false }),
];
const LEND = "Lend the King's Arm";

/** The form built for realm 0 of the alignment given: whether each living hero's first season's orders offer the lend,
 *  by his id, and the field built for the king: the heroes listed and the skills listed (value and words). */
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
      [...(doc.querySelector<HTMLSelectElement>(`#po-action-${id}-0`)?.options ?? [])].some((o) => o.value === LEND),
    ]),
  );
  const box = doc.createElement('template');
  box.innerHTML = String(
    (P['buildTargetField'] as (c: unknown, ph: number, saved: unknown) => unknown)(
      P.eval('currentReport.characters[0]'),
      0,
      { action: LEND },
    ),
  );
  const options = (id: string) =>
    [...(box.content.querySelector<HTMLSelectElement>(`#${id}`)?.options ?? [])].map((o) => [o.value, o.text]);
  return { offered, heroes: options('po-target-h1-0'), skills: options('po-extra-h1-0') };
}

test("a Good realm's king is offered Lend the King's Arm: his living heroes, and the skills he holds with his levels", () => {
  expect(theFormFor('Good')).toEqual({
    offered: { h1: true, h2: false },
    heroes: [['h2', 'Brannoc']],
    skills: [
      ['melee', 'Melee 4'],
      ['tactical', 'Tactical 2'],
    ],
  });
  expect(errs, 'no page error').toEqual([]);
});

test("a king of another creed is never offered Lend the King's Arm", () => {
  for (const alignment of ['Divine', 'Neutral', 'Evil'])
    expect(theFormFor(alignment).offered, alignment).toEqual({ h1: false, h2: false });
  expect(errs, 'no page error').toEqual([]);
});
