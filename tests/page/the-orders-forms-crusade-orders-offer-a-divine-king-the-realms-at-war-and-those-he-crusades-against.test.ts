// Proclaim Crusade and End Crusade on the orders form (R-285 to R-287): each is offered to the king of a
// Divine realm alone, never to a hero who isn't the king, nor to a king of another creed. Proclaim's field lists the
// realms the report shows at war with his, but those he crusades against already, and names the price the report gives
// (the turn's); End's lists the realms he crusades against. The realm goes as the order's target, by its index; the
// ledger counts Proclaim's price. What the turn does with the orders is
// tests/unit/proclaim-crusade-and-end-crusade-a-divine-kings-orders-and-their-price-at-early-winter.test.ts's.
//
// Level 4 (page): the action list and the field are built by the booted portal's own code (buildOrdersForm and
// buildTargetField, on its globals currentGamePlayer and currentReport), so only the page shows them: the portal booted
// in jsdom (tests/lib/boot.ts) on the fake database (tests/lib/fake-db.ts's makeAFakeDb, holding no account and no
// game), as Lend the King's Arm's page test boots it.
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
const PROCLAIM = 'Proclaim Crusade';
const END = 'End Crusade';
/** The realms realm 0 knows: two at war with it, one at peace. */
const KNOWN = [
  { index: 1, name: 'the Iron March', relation: 'enemy', alignment: 'Neutral' },
  { index: 2, name: 'the Hollow Crown', relation: 'enemy', alignment: 'Undead' },
  { index: 3, name: 'the Green Vale', relation: 'neutral', alignment: 'Druidic' },
];

/** The form built for realm 0 of the alignment given, crusading against realm 2: whether each hero's first season's
 *  orders offer each order, by his id, and the realms each order's field built for the king lists (value and words). */
function theFormFor(alignment: string) {
  expect(typeof P['buildOrdersForm'], `the player portal boots (${errs.slice(0, 3).join(' | ')})`).toBe('function');
  P.eval(`currentGamePlayer={id:'gpx',orders:null};`);
  P.eval(
    `currentReport=${JSON.stringify({
      turn: 3,
      _liveTurn: 3,
      characters: HEROES,
      kingdom: { gold: 100, alignment, crusades: [{ against: 2, since: 2 }] },
      diplomacy: { known: KNOWN },
      orderPrices: { crusade: 5 },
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
  const offered = (action: string) =>
    Object.fromEntries(
      ['h1', 'h2'].map((id) => [
        id,
        [...(doc.querySelector<HTMLSelectElement>(`#po-action-${id}-0`)?.options ?? [])].some(
          (o) => o.value === action,
        ),
      ]),
    );
  const theField = (action: string) => {
    const box = doc.createElement('template');
    box.innerHTML = String(
      (P['buildTargetField'] as (c: unknown, ph: number, saved: unknown) => unknown)(
        P.eval('currentReport.characters[0]'),
        0,
        { action },
      ),
    );
    return {
      realms: [...(box.content.querySelector<HTMLSelectElement>('#po-target-h1-0')?.options ?? [])].map((o) => [
        o.value,
        o.text,
      ]),
      words: box.content.textContent,
    };
  };
  return {
    proclaim: offered(PROCLAIM),
    end: offered(END),
    fields: { proclaim: theField(PROCLAIM), end: theField(END) },
  };
}

test("a Divine realm's king is offered both: Proclaim lists the realms at war he doesn't crusade against, End those he does", () => {
  const form = theFormFor('Divine');
  expect([form.proclaim, form.end]).toEqual([
    { h1: true, h2: false },
    { h1: true, h2: false },
  ]);
  expect(form.fields.proclaim.realms).toEqual([['1', 'the Iron March']]);
  expect(form.fields.proclaim.words).toContain('5g now');
  // R-286: a crusade ends by itself at the next Early Winter once the war is over, not the moment it ends
  expect(form.fields.proclaim.words).toContain(
    'It ends by itself at the next Early Winter once the war has ended in peace or alliance or the realm has fallen',
  );
  expect(form.fields.end.realms).toEqual([['2', 'the Hollow Crown']]);
  expect(errs, 'no page error').toEqual([]);
});

test('a king of another creed is offered neither', () => {
  for (const alignment of ['Good', 'Neutral', 'Evil'])
    expect([theFormFor(alignment).proclaim, theFormFor(alignment).end], alignment).toEqual([
      { h1: false, h2: false },
      { h1: false, h2: false },
    ]);
  expect(errs, 'no page error').toEqual([]);
});
