// Embargo on the orders form (R-391, R-392): it is offered to the king of a Neutral realm alone, never to
// a hero who isn't the king, nor to a king of another creed. Its field lists the realms the report shows his crown has
// met (any relation; none fallen), and names its price, its turns, its cut of the tax and its doubled beasts. The realm
// goes as the order's target, by its index; the ledger counts its price. What the turn does with the order is
// tests/unit/embargo-a-neutral-kings-order-cuts-a-realms-tax-and-doubles-its-beasts-price.test.ts's.
//
// Level 4 (page): the action list and the field are built by the booted portal's own code (buildOrdersForm and
// buildTargetField, on its globals currentGamePlayer and currentReport), so only the page shows them: the portal booted
// in jsdom (tests/lib/boot.ts) on the fake database (tests/lib/fake-db.ts's makeAFakeDb, holding no account and no
// game), as the crusade orders' page test boots it.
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
/** Realm 0's king and a hero. */
const HEROES = [hero('h1', 'Aldric', { isKing: true }), hero('h2', 'Brannoc')];
const EMBARGO = 'Embargo';
/** The realms realm 0 knows: one at war with it, one at peace, one fallen. */
const KNOWN = [
  { index: 1, name: 'the Iron March', relation: 'enemy', alignment: 'Good' },
  { index: 2, name: 'the Green Vale', relation: 'neutral', alignment: 'Druidic' },
  { index: 3, name: 'the Ashen Throne', relation: 'enemy', alignment: 'Evil', eliminated: true },
];

/** The form built for realm 0 of the alignment given: whether each hero's first season's orders offer Embargo, by his
 *  id, and the realms its field built for the king lists (value and words). */
function theFormFor(alignment: string) {
  expect(typeof P['buildOrdersForm'], `the player portal boots (${errs.slice(0, 3).join(' | ')})`).toBe('function');
  P.eval(`currentGamePlayer={id:'gpx',orders:null};`);
  P.eval(
    `currentReport=${JSON.stringify({
      turn: 3,
      _liveTurn: 3,
      characters: HEROES,
      kingdom: { gold: 100, alignment },
      diplomacy: { known: KNOWN },
      worldMeta: { provinces: [{ id: 11, name: 'Ashford', tier: 'owned' }] },
    })};`,
  );
  (P['buildOrdersForm'] as (chars: unknown, a: boolean, b: null, turn: number) => void)(
    P.eval('currentReport.characters'),
    false,
    null,
    3,
  );
  const doc = P['document'] as Document;
  const offered = Object.fromEntries(
    ['h1', 'h2'].map((id) => [
      id,
      [...(doc.querySelector<HTMLSelectElement>(`#po-action-${id}-0`)?.options ?? [])].some((o) => o.value === EMBARGO),
    ]),
  );
  const box = doc.createElement('template');
  box.innerHTML = String(
    (P['buildTargetField'] as (c: unknown, ph: number, saved: unknown) => unknown)(
      P.eval('currentReport.characters[0]'),
      0,
      { action: EMBARGO },
    ),
  );
  return {
    offered,
    realms: [...(box.content.querySelector<HTMLSelectElement>('#po-target-h1-0')?.options ?? [])].map((o) => [
      o.value,
      o.text,
    ]),
    words: box.content.textContent,
  };
}

test("a Neutral realm's king is offered it, and its field lists the realms his crown has met, none fallen", () => {
  const form = theFormFor('Neutral');
  expect(form.offered).toEqual({ h1: true, h2: false });
  expect(form.realms).toEqual([
    ['1', 'the Iron March'],
    ['2', 'the Green Vale'],
  ]);
  expect(form.words).toContain('10g. For 3 turns');
  expect(form.words).toContain('20% less of its province tax');
  expect(form.words).toContain('cost ×2 to recruit (not their wages)');
  expect(errs, 'no page error').toEqual([]);
});

test('a king of another creed is not offered it', () => {
  for (const alignment of ['Good', 'Divine', 'Evil'])
    expect(theFormFor(alignment).offered, alignment).toEqual({ h1: false, h2: false });
  expect(errs, 'no page error').toEqual([]);
});
