// A later season's march on the orders form sets out from where the orders before it leave the hero, whichever order
// changes: an earlier season's order picked anew, an earlier Forced March aimed elsewhere, or a war declared that opens a
// border. Its options are then the provinces next door to where he will stand, and it asks the player to check it. Where
// the turn is expected to refuse a march, the line under its field says why and where he stays: a border, his pace spent.
// Where he will stand is the forecast's (tests/unit/the-order-forms-forecasts-agree-with-the-turn.test.ts holds it to
// the turn).
//
// Level 4 (page): the fields are built again by the booted portal's own listeners (a `change` on the orders column, a
// declaration's button), which only the page runs: the portal booted in jsdom (tests/lib/boot.ts) on the fake database.
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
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
  // (realm 1, neutral, holds Hex 9, west of Aldric)
  owner: id === 9 ? 1 : 0,
  neighbors: [id - 1, id + 1],
}));
/** Aldric, an Evil king who leads Men-at-Arms at a pace of 2, his March 7 letting him force a march. */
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
beforeEach(async () => {
  P.eval(`currentGamePlayer={id:'gpx',orders:null}; diploChoices={};`);
  P.eval(
    `currentReport=${JSON.stringify({
      turn: 9,
      _liveTurn: 9,
      playerIndex: 0,
      characters: [ALDRIC],
      kingdom: { gold: 100, alignment: 'Evil' },
      diplomacy: { known: [{ index: 1, name: 'Fernwick', relation: 'neutral' }] },
      worldMeta: { cols: COLS, rows: ROWS, provinces: PROVINCES },
    })};`,
  );
  (P['buildOrdersForm'] as (chars: unknown, a: boolean, b: null, turn: number) => void)(
    P.eval('currentReport.characters'),
    false,
    null,
    9,
  );
  await settle(20);
});

const theField = (id: string): HTMLSelectElement => {
  const el = doc.querySelector<HTMLSelectElement>(`#${id}`);
  if (!el) throw new Error(`the form shows no field ${id} (${errs.slice(0, 3).join(' | ')})`);
  return el;
};
/** Picks `value` in a field as the player does: the field's own change event, then what the page does after it. */
async function pick(id: string, value: string): Promise<void> {
  const el = theField(id);
  if (![...el.options].some((o) => o.value === value)) throw new Error(`${id} offers no ${value}`);
  el.value = value;
  el.dispatchEvent(new (P['Event'] as typeof Event)('change', { bubbles: true }));
  await settle(20);
}
const order = (ph: number, action: string) => pick(`po-action-h1-${String(ph)}`, action);
const aim = (ph: number, target: string) => pick(`po-target-h1-${String(ph)}`, target);
/** The provinces a season's march offers, but the one he stands in. */
const offered = (ph: number) =>
  [...theField(`po-target-h1-${String(ph)}`).options]
    .filter((o) => !o.textContent.startsWith('Stay'))
    .map((o) => Number(o.value.replace('prov:', '')))
    .sort((a, b) => a - b);
const words = (id: string) => doc.querySelector(`#${id}`)?.textContent ?? '';

test("an earlier season's order picked anew: the later Move offers the provinces beside where it leaves him, and asks to be checked", async () => {
  await order(1, 'Move');
  const from10 = offered(1);
  expect(from10).toContain(11);
  await order(0, 'Move');
  await aim(0, 'prov:11');
  const from11 = offered(1);
  expect(from11).toContain(12);
  expect(from11).not.toEqual(from10);
  // the first season's Move taken back: he stands in Hex 10 again
  await order(0, 'Rest');
  expect(offered(1)).toEqual(from10);
  expect(words('po-move-note-h1-1')).toContain('Update me');
  expect(errs, 'no page error').toEqual([]);
});

test('an earlier Forced March aimed elsewhere: the later Move sets out from there', async () => {
  await order(0, 'Forced March');
  await aim(0, '11');
  await order(1, 'Move');
  expect(offered(1)).toContain(12);
  await aim(0, '9');
  // (a neutral realm holds Hex 9 and turns his companies back: he stays in Hex 10)
  expect(offered(1)).toContain(11);
  expect(offered(1)).not.toContain(12);
  expect(words('po-march-refused-h1-0')).toContain('He stays in Hex 10');
  expect(errs, 'no page error').toEqual([]);
});

test('a later Forced March asks to be checked once an earlier Move changes, until the player aims it again', async () => {
  await order(1, 'Forced March');
  await order(0, 'Move');
  await aim(0, 'prov:11');
  expect(words('po-move-note-h1-1')).toContain('Update me');
  await aim(1, '12');
  expect(words('po-move-note-h1-1')).toBe('');
  expect(errs, 'no page error').toEqual([]);
});

test("a neutral realm's border: the form says why he stays, until his Evil realm declares war there", async () => {
  await order(0, 'Move');
  await aim(0, 'prov:9');
  await order(1, 'Move');
  expect(words('po-march-refused-h1-0')).toMatch(/neither allied nor at war with.*He stays in Hex 10/);
  expect(offered(1)).toContain(11);
  (P['setDiploChoice'] as (realm: number, choice: string) => void)(1, 'enemy');
  expect(words('po-march-refused-h1-0')).toBe('');
  expect(offered(1)).toContain(8);
  expect(offered(1)).not.toContain(11);
  expect(errs, 'no page error').toEqual([]);
});

test('past his pace: the third Move of a column with a pace of 2 is said to be refused, and he stays where the second took him', async () => {
  for (const [ph, to] of [11, 12, 13].entries()) {
    await order(ph, 'Move');
    await aim(ph, `prov:${String(to)}`);
  }
  expect([0, 1].map((ph) => words(`po-march-refused-h1-${String(ph)}`))).toEqual(['', '']);
  expect(words('po-march-refused-h1-2')).toMatch(/no moves left over land this turn .*pace is 2.*He stays in Hex 12/);
  await order(3, 'Move');
  expect(offered(3)).toContain(13);
  expect(offered(3)).not.toContain(14);
  expect(errs, 'no page error').toEqual([]);
});
