// The Victor's Choice on the orders form: every hero of a Good realm has a "Victor's Choice" select,
// Mercy, Parole or Tend the Wounded, which opens on the choice his plan holds, else on Parole, the choice a hero with
// none makes (R-265). A hero of another creed's realm has none. What the turn does with each choice is
// tests/unit/the-victors-choice-mercy-parole-or-tend-the-wounded-after-a-battle-won.test.ts; that the form sends it
// with the hero's plan is tests/page/the-player-portals-game-lists-save-and-submit-on-the-values-handed-them.test.ts.
//
// Level 4 (page): the select is built by the booted portal's own code (buildOrdersForm, on its globals
// currentGamePlayer and currentReport), so only the page shows it: the portal booted in jsdom (tests/lib/boot.ts) on
// the fake database (tests/lib/fake-db.ts's makeAFakeDb, holding no account and no game), then the form built for a
// king and a hero of realm 0, as the duel stance's page test builds it.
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

/** The form built for realm 0 of the alignment given, a king and a hero whose plan holds Mercy: each hero's Victor's
 *  Choice select, by his id, as its options and the value it opens on. */
function theSelectsOfTheFormFor(alignment: string) {
  expect(typeof P['buildOrdersForm'], `the player portal boots (${errs.slice(0, 3).join(' | ')})`).toBe('function');
  P.eval(`currentGamePlayer={id:'gpx',orders:null};`);
  P.eval(
    `currentReport=${JSON.stringify({
      turn: 3,
      _liveTurn: 3,
      characters: [
        hero('h1', 'Aldric', { isKing: true }),
        hero('h2', 'Brannoc', { encounterPlan: { tactics: ['ME'], victorsChoice: 'mercy' } }),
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
  const doc = P['document'] as Document;
  return Object.fromEntries(
    [...doc.querySelectorAll<HTMLSelectElement>('select[id^="ep-victors-choice-"]')].map((s) => [
      s.id,
      { options: [...s.options].map((o) => o.value), value: s.value },
    ]),
  );
}

test("every hero of a Good realm has a Victor's Choice select, opening on his plan's choice, else on Parole", () => {
  expect(theSelectsOfTheFormFor('Good')).toEqual({
    'ep-victors-choice-h1': { options: ['mercy', 'parole', 'tend-the-wounded'], value: 'parole' },
    'ep-victors-choice-h2': { options: ['mercy', 'parole', 'tend-the-wounded'], value: 'mercy' },
  });
  expect(errs, 'no page error').toEqual([]);
});

test("a hero of a realm of another creed has no Victor's Choice", () => {
  for (const alignment of ['Divine', 'Neutral', 'Evil'])
    expect(theSelectsOfTheFormFor(alignment), alignment).toEqual({});
  expect(errs, 'no page error').toEqual([]);
});
