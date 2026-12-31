// R-582: a Move on the orders form has a tick-box, "Only if I won the battle before it", and so has a Forced March (a
// Move in every way). Unticked (as it opens), the order is sent as it always was; ticked, it is sent with the mark the
// turn reads (the order's extra choice). A draft saved ticked opens ticked, the tick stays when the field is built
// again (an earlier season's order changed), and no other order's field has the box.
// What the turn does with the mark: tests/unit/a-march-ordered-only-if-won-is-called-off-behind-a-lost-battle.test.ts.
//
// Level 4 (page): the field is built by the booted portal's own form (buildOrdersForm) and built again by its
// listeners, which only the page runs: the portal booted in jsdom (tests/lib/boot.ts) on the fake database. That a
// ticked box is saved and sent: tests/page/the-player-portals-game-lists-save-and-submit-on-the-values-handed-them.
import { afterAll, beforeAll, expect, test } from 'vitest';
import '../lib/jsdom-loaded-with-the-file.ts';
import { bootJsdom, DB_VERSION, readPage, type PageWindow } from '../lib/boot.ts';
import { makeAFakeDb } from '../lib/fake-db.ts';

const errs: string[] = [];
let P: PageWindow;
let doc: Document;
const settle = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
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
  await settle(400);
  doc = P['document'] as Document;
});
afterAll(() => {
  P.close();
});

/** A map of three rows of eight provinces, each named by its number; Aldric stands in the middle row, in Hex 10. */
const [COLS, ROWS] = [8, 3];
const PROVINCES = Array.from({ length: COLS * ROWS }, (_, id) => ({
  id,
  row: Math.floor(id / COLS),
  col: id % COLS,
  name: `Hex ${String(id)}`,
  terrain: 'plains',
  tier: 'owned',
  owner: 0,
  neighbors: [id - 1, id + 1],
}));
const ALDRIC = {
  id: 'h1',
  name: 'Aldric',
  player: 0,
  isKing: true,
  locationId: 10,
  locationName: 'Hex 10',
  hp: 20,
  maxHp: 20,
  armies: [{ type: 'Men-at-Arms', quality: 'Average', unitName: 'Grey Spears', moveRate: 2, moveKind: 'land' }],
  items: [],
  skills: { march: 7 },
  effectiveSpeed: 2,
  effectiveSeaSpeed: 0,
  whatHeAddsToAPace: { toALandCompany: 0, toAShip: 0, toHisLandPool: 0, toHisSeaPool: 0 },
};
/** The form built for Aldric, on the draft `orders` his realm saved (none: a blank form). */
async function theForm(orders: unknown = null): Promise<void> {
  P.eval(
    `currentGamePlayer=${JSON.stringify({ id: 'gpx', orders: orders === null ? null : JSON.stringify(orders) })}; diploChoices={};`,
  );
  P.eval(
    `currentReport=${JSON.stringify({
      turn: 9,
      _liveTurn: 9,
      playerIndex: 0,
      characters: [ALDRIC],
      kingdom: { gold: 100, alignment: 'Good' },
      diplomacy: { known: [] },
      worldMeta: { cols: COLS, rows: ROWS, provinces: PROVINCES },
    })};`,
  );
  (P['buildOrdersForm'] as (chars: unknown, a: boolean, b: string | null, turn: number) => void)(
    P.eval('currentReport.characters'),
    false,
    orders === null ? null : JSON.stringify(orders),
    9,
  );
  await settle(20);
}
const theField = (id: string): HTMLSelectElement => {
  const el = doc.querySelector<HTMLSelectElement>(`#${id}`);
  if (!el) throw new Error(`the form shows no field ${id} (${errs.slice(0, 3).join(' | ')})`);
  return el;
};
async function pick(id: string, value: string): Promise<void> {
  const el = theField(id);
  if (![...el.options].some((o) => o.value === value)) throw new Error(`${id} offers no ${value}`);
  el.value = value;
  el.dispatchEvent(new (P['Event'] as typeof Event)('change', { bubbles: true }));
  await settle(20);
}
const order = (ph: number, action: string) => pick(`po-action-h1-${String(ph)}`, action);
/** A season's box (null: its field shows none). */
const theBox = (ph: number) =>
  doc.querySelector<HTMLInputElement>(
    `#po-target-wrap-h1-${String(ph)} input[type="checkbox"]#po-extra-h1-${String(ph)}`,
  );
const theBoxOf = (ph: number): HTMLInputElement => {
  const box = theBox(ph);
  if (!box) throw new Error(`season ${String(ph)}'s field shows no box (${errs.slice(0, 3).join(' | ')})`);
  return box;
};

test('a Move has the box, unticked as it opens, with the mark the turn reads and words that say what it does', async () => {
  await theForm();
  await order(1, 'Move');
  const box = theBoxOf(1);
  expect({ ticked: box.checked, mark: box.value }).toEqual({ ticked: false, mark: 'only-if-won' });
  expect(box.closest('label')?.textContent).toMatch(/Only if I won the battle before it/);
  expect(errs, 'no page error').toEqual([]);
});

test('a Forced March has the same box, and its tick stays when an earlier season’s order changes', async () => {
  await theForm();
  await order(1, 'Forced March');
  const box = theBoxOf(1);
  expect({ ticked: box.checked, mark: box.value }).toEqual({ ticked: false, mark: 'only-if-won' });
  expect(box.closest('label')?.textContent).toMatch(/Only if I won the battle before it/);
  box.checked = true;
  await order(0, 'Move');
  await pick('po-target-h1-0', 'prov:11');
  expect(theBoxOf(1).checked).toBe(true);
  expect(errs, 'no page error').toEqual([]);
});

test('no other order has the box: a Defend, a Rest, an Explore', async () => {
  await theForm();
  for (const action of ['Defend', 'Rest', 'Explore']) {
    await order(1, action);
    expect(theBox(1), action).toBeNull();
  }
  expect(errs, 'no page error').toEqual([]);
});

test('a draft saved with the box ticked opens ticked, and one saved without it opens unticked', async () => {
  const blank = { action: '', target: '', extra: '', desc: '' };
  await theForm({
    forTurn: 9,
    orders: {
      h1: [
        { action: 'Move', target: 'prov:11', extra: '', desc: 'Move' },
        { action: 'Move', target: 'prov:12', extra: 'only-if-won', desc: 'Move' },
        blank,
        blank,
        blank,
      ],
    },
    encounterPlans: {},
    diplomacy: {},
  });
  expect([theBoxOf(0).checked, theBoxOf(1).checked]).toEqual([false, true]);
  expect(errs, 'no page error').toEqual([]);
});

test('the tick stays when the field is built again: an earlier season’s order changed', async () => {
  await theForm();
  await order(1, 'Move');
  theBoxOf(1).checked = true;
  await order(0, 'Move');
  await pick('po-target-h1-0', 'prov:11');
  expect(theBoxOf(1).checked).toBe(true);
  expect(errs, 'no page error').toEqual([]);
});
