// A later season's order on the orders form that reads where the hero stands (the garrison he picks up, the companies
// raised there, the lairs, the heroes beside him, the ground he blesses) shows the province he will stand in, whichever
// earlier order changes: its field is built again, a choice that still stands there is kept, one that named something
// of the old province is cleared, and the player is asked to check it.
//
// - Every order the form offers, in every creed: once the first season's Move is taken back, the second season's field
//   shows what picking the order again shows. The orders this changes are listed, so a field that stops reading his
//   province, or a new order whose field does, turns the test red until the list says so.
// - What is kept and what is cleared, order by order, by what the form then sends.
// - The same while he stays where he is and an earlier order changes what is there: the garrison, his companies, his
//   items, the comrades beside him. A company or an item still there is kept, though its place in the list has changed.
// - A draft opened again reads the places its orders name on the orders of the whole form.
//
// (The later marches, which open on a direction, are the-order-forms-later-marches-set-out-from-where-the-orders-before-
// them-leave-him.test.ts's.)
//
// Level 4 (page): the fields are built again by the booted portal's own listeners, which only the page runs: the portal
// booted in jsdom (tests/lib/boot.ts) on the fake database.
import { afterAll, beforeAll, expect, test } from 'vitest';
import '../lib/jsdom-loaded-with-the-file.ts';
import { bootJsdom, DB_VERSION, readPage, type PageWindow } from '../lib/boot.ts';
import { makeAFakeDb } from '../lib/fake-db.ts';
import { timeLimitGivenAsANumber } from '../lib/time-limits.ts';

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
      w.console.warn = (...a: unknown[]) => errs.push('console.warn: ' + a.map(String).join(' '));
      w.console.log = () => undefined;
    },
  }).window;
  await settle(400);
  doc = P['document'] as Document;
});
afterAll(() => {
  P.close();
});

// ── The world: three rows of eight provinces, each named by its number. Aldric's realm holds all but Hex 12 (Fernwick's,
// at war with it). Aldric stands in Hex 10 and can step to Hex 11 or Hex 9; his comrade Bryn stands in Hex 11.
const [COLS, ROWS] = [8, 3];
const SEA = 3;
const provinces = Array.from({ length: COLS * ROWS }, (_, id) => ({
  id,
  row: Math.floor(id / COLS),
  col: id % COLS,
  name: `Hex ${String(id)}`,
  terrain: id === SEA ? 'sea' : 'plains',
  tier: id === 12 ? 'foreign' : 'owned',
  owner: id === 12 ? 1 : 0,
  ownerName: id === 12 ? 'Fernwick' : '',
  tax: 3,
  explored: 50,
  features: [],
  neighbors: [id - 1, id + 1, id - COLS, id + COLS].filter((n) => n >= 0 && n < COLS * ROWS),
}));
const company = (unitName: string, type = 'Men-at-Arms') => ({
  type,
  unitName,
  quality: 'Average',
  race: 'Human',
  moveRate: 2,
  moveKind: 'land',
});
const guards = (id: number, n: number) =>
  Array.from({ length: n }, (_, i) => company(`Guard ${String(id)}.${String(i)}`));
const raised = (type: string) => ({ type, maxPerTurn: 2, cost: 3, upkeep: 1, quality: 'Average', moveRate: 2 });
/** What the report knows of Hex 10 and Hex 11: each its own garrison, companies, lairs and wandering hero. */
const orderData = (id: number, terrain = 'plains') => ({
  id,
  name: `Hex ${String(id)}`,
  owner: 0,
  canRecruit: true,
  terrain,
  race: 'Human',
  tax: 3,
  armyTypes: [raised('Archers'), ...(id === 11 ? [raised('Knights')] : [])],
  garrisonArmies: guards(id, id === 11 ? 3 : 2),
  features: [
    { idx: 0, name: `Cave ${String(id)}`, monster: 'Wolf', monsterCat: 'Beast', monsterPower: 'Weak' },
    ...(id === 11 ? [{ idx: 1, name: 'The Stones', ritualSite: true, sacredTo: 0 }] : []),
  ],
  availableHeroes: [
    {
      id: id === 11 ? '111' : '110',
      name: `Wanderer ${String(id)}`,
      locationId: id,
      race: 'Human',
      alignment: 'Neutral',
      skills: { melee: 2 },
    },
  ],
});
const seen = (id: string, locationId: number) => ({
  id,
  name: id,
  player: 1,
  locationId,
  locationName: `Hex ${String(locationId)}`,
  alive: true,
  isKing: false,
  armies: 0,
});
const skills = Object.fromEntries(
  // prettier-ignore
  ['march', 'melee', 'archery', 'tactical', 'naval', 'sage', 'spy', 'thief', 'druid', 'explorer', 'white', 'psychic',
    'illusory', 'elemental', 'necromancy'].map((k) => [k, 9]),
);
const hero = (id: string, name: string, locationId: number, isKing: boolean) => ({
  id,
  name,
  player: 0,
  isKing,
  locationId,
  locationName: `Hex ${String(locationId)}`,
  hp: 20,
  maxHp: 20,
  armies: [company(`${name}'s Spears`), company(`${name}'s Shields`)],
  items: [
    { id: 'i1', name: 'Plain Cloak' },
    { id: 'i2', name: 'Plain Ring' },
  ],
  skills,
  effectiveSpeed: 2,
  effectiveSeaSpeed: 0,
  whatHeAddsToAPace: { toALandCompany: 0, toAShip: 0, toHisLandPool: 0, toHisSeaPool: 0 },
});
const withMore = (his: ReturnType<typeof hero>, items: object[]) => ({ ...his, items: [...his.items, ...items] });
async function theForm(alignment = 'Good', draft: object | null = null, moreItems: object[] = []): Promise<void> {
  const report = {
    turn: 9,
    _liveTurn: 9,
    playerIndex: 0,
    characters: [withMore(hero('h1', 'Aldric', 10, true), moreItems), hero('h2', 'Bryn', 11, false)],
    kingdom: { gold: 500, alignment, theRitesAreOpen: true },
    ownedProvinces: provinces.filter((p) => p.owner === 0).map((p) => ({ id: p.id, name: p.name })),
    provinceOrderData: { 10: orderData(10, 'forest'), 11: orderData(11) },
    mercIntel: [{ id: 'm11', locationId: 11, type: 'Knights', quality: 'Veteran', cost: 5 }],
    visibleChars: [seen('Foe Ten', 10), seen('Foe Eleven', 11)],
    knownDeadHeroes: [],
    diplomacy: { known: [{ index: 1, name: 'Fernwick', relation: 'enemy', alignment: 'Undead' }] },
    worldMeta: { cols: COLS, rows: ROWS, provinces },
  };
  P.eval(`currentGamePlayer={id:'gpx',orders:null}; diploChoices={}; currentReport=${JSON.stringify(report)};`);
  (P['buildOrdersForm'] as (chars: unknown, a: boolean, b: object | null, turn: number) => void)(
    P.eval('currentReport.characters'),
    false,
    draft,
    9,
  );
  await settle(5);
}

// ── The player's own clicks ──
const theField = (id: string): HTMLSelectElement => {
  const el = doc.querySelector<HTMLSelectElement>(`#${id}`);
  if (!el) throw new Error(`the form shows no field ${id} (${errs.slice(0, 3).join(' | ')})`);
  return el;
};
const changed = async (el: Element) => {
  el.dispatchEvent(new (P['Event'] as typeof Event)('change', { bubbles: true }));
  await settle(5);
};
async function pick(id: string, value: string): Promise<void> {
  const el = theField(id);
  if (![...el.options].some((o) => o.value === value)) throw new Error(`${id} offers no ${value}`);
  el.value = value;
  await changed(el);
}
const order = (ph: number, action: string) => pick(`po-action-h1-${String(ph)}`, action);
const aim = (ph: number, target: string) => pick(`po-target-h1-${String(ph)}`, target);
const wrap = () => theField('po-target-wrap-h1-1');
/** Ticks the box that holds `value` in the second season's field, or in another's. */
async function tick(value: string, field: Element = wrap()): Promise<void> {
  const box = [...field.querySelectorAll<HTMLInputElement>('input[type=checkbox]')].find((b) => b.value === value);
  if (!box) throw new Error(`no box ${value}`);
  box.checked = true;
  await changed(box);
}
/** He marches to Hex 11 in the first season and is given `action` in the second. */
async function inHex11(action: string): Promise<void> {
  await order(0, 'Move');
  await aim(0, 'prov:11');
  await order(1, action);
}
/** The first season's Move taken back: he stands in Hex 10. */
const backInHex10 = () => order(0, 'Rest');
const sends = (part: 'target' | 'extra' = 'target') => theField(`po-${part}-h1-1`).value;
const theNote = () => wrap().querySelector('.po-check-note')?.textContent ?? '';
/** What the field shows a player: its words, what stands in its empty boxes, and what each option and box holds. */
const shown = () => {
  const copy = wrap().cloneNode(true) as HTMLElement;
  // (the lines that speak of the choice kept: a march keeps its direction, which picking the order again doesn't)
  for (const note of copy.querySelectorAll('.po-check-note, [id^="po-move-note"], [id^="po-march-refused"]'))
    note.remove();
  return [
    copy.textContent.replace(/\s+/g, ' ').trim(),
    ...[...copy.querySelectorAll('input')].map((i) => (i.type === 'hidden' ? '' : i.placeholder || i.value)),
    ...[...copy.querySelectorAll('option')].map((o) => o.value),
  ].join('|');
};

/** The orders whose field differs between Hex 10 and Hex 11, by the creed that alone is offered them ('every' for all). */
// prettier-ignore
const THE_ORDERS_THAT_READ_WHERE_HE_STANDS: Readonly<Record<string, readonly string[]>> = {
  every: ['Assassinate', 'Blockade', 'Cast Spell', 'Challenge', 'Chart the Unknown', 'Defend', 'Explore',
    'Forced March', 'Hire Hero', 'Hunting Rumours', 'Leave/Transfer Army', 'Move', 'Pick Up Army', 'Rain of Arrows',
    'Rampage', 'Recruit Armies', 'Search Lair', 'Send Item', "Sniper's Mark", 'Spy', 'Steal'],
  Neutral: ['Trade Pact'],
  Evil: ['Night Attack'],
  Divine: ['Consecrate'],
  Undead: ['Bind the Bones', 'Blight the Land'],
  Pagan: ['Perform Rite'],
  Druidic: ['Grow the Wild'],
};

test(
  'every order, in every creed: an earlier Move taken back, the later field shows what picking the order again shows',
  // about 60 orders, each given five times: 8 s on a laptop, and a runner has taken five times that at worst
  timeLimitGivenAsANumber(60_000),
  async () => {
    const offeredIn = async (creed: string) => {
      await theForm(creed);
      return [...theField('po-action-h1-1').options].map((o) => o.value).filter(Boolean);
    };
    const inGood = await offeredIn('Good');
    const stale: string[] = [];
    const reads: Record<string, string[]> = {};
    for (const creed of ['Good', 'Neutral', 'Evil', 'Divine', 'Undead', 'Pagan', 'Druidic']) {
      const offered = await offeredIn(creed);
      for (const action of creed === 'Good' ? inGood : offered.filter((a) => !inGood.includes(a))) {
        await inHex11(action);
        const at11 = shown();
        await backInHex10();
        const followed = shown();
        await order(1, '');
        await order(1, action);
        const at10 = shown();
        if (at11 === at10) continue;
        (reads[creed === 'Good' ? 'every' : creed] ??= []).push(action);
        if (followed !== at10) stale.push(action);
      }
    }
    expect(stale, 'the orders left showing Hex 11').toEqual([]);
    for (const list of Object.values(reads)) list.sort((a, b) => a.localeCompare(b));
    expect(reads).toEqual(THE_ORDERS_THAT_READ_WHERE_HE_STANDS);
    expect(errs, 'no page error').toEqual([]);
  },
);

test("Pick Up Army: the third company of Hex 11's garrison is not sent for Hex 10's, and the player is asked to check", async () => {
  await theForm();
  await inHex11('Pick Up Army');
  await tick('g:1');
  expect(sends()).toBe('g:1');
  await backInHex10();
  expect(wrap().textContent).toContain('Guard 10.1');
  expect(wrap().textContent).not.toContain('Guard 11');
  expect(sends()).toBe('');
  expect(theNote()).toContain('Update me');
  // another change of the march keeps the request, though nothing is ticked any more; an answer in the field ends it
  await order(0, 'Move');
  await aim(0, 'prov:11');
  expect(theNote()).toContain('Update me');
  await tick('g:2');
  expect(theNote()).toBe('');
  expect(sends()).toBe('g:2');
  expect(errs, 'no page error').toEqual([]);
});

test('Pick Up Army: "All garrison armies" means the same in another garrison, so it stays ticked', async () => {
  await theForm();
  await inHex11('Pick Up Army');
  await tick('all');
  // (its own handler writes "all": the page's inline handlers run on the box's change)
  expect(sends()).toBe('all');
  await backInHex10();
  expect(sends()).toBe('all');
  expect(wrap().textContent).toContain('All garrison armies (2)');
  expect(theNote()).toContain('Update me');
});

test('Recruit Armies: companies raised in both provinces stay ticked; those raised only in the old one, and its mercenaries, go', async () => {
  await theForm();
  await inHex11('Recruit Armies');
  for (const box of ['Archers|1', 'Knights|1', 'merc:m11']) await tick(box);
  expect(sends().split(',').sort()).toEqual(['Archers|1', 'Knights|1', 'merc:m11']);
  await backInHex10();
  expect(sends()).toBe('Archers|1');
  expect(theNote()).toContain('Update me');
});

test('Leave/Transfer Army: his companies stay ticked for a garrison; for a comrade no longer beside him, nothing is sent to anyone else', async () => {
  await theForm();
  await inHex11('Leave/Transfer Army');
  await tick("Aldric's Shields");
  await backInHex10();
  expect([sends(), sends('extra')]).toEqual(["Aldric's Shields", '-1']);
  expect(wrap().textContent).toContain('Garrison in Hex 10');
  await inHex11('Leave/Transfer Army');
  await tick("Aldric's Shields");
  await pick('po-extra-h1-1', 'h2');
  await backInHex10();
  expect([sends(), sends('extra')]).toEqual(['', '']);
  expect(theNote()).toContain('Update me');
});

test.for([
  ['Search Lair', '0', ''],
  ['Assassinate', 'Foe Eleven', ''],
  ['Steal', 'Foe Eleven', ''],
  ['Spy', 'char:Foe Eleven', ''],
  ['Hire Hero', '111', ''],
  ['Chart the Unknown', '11', '11'], // (Hex 11 is next door to Hex 10: still in his reach)
  ['Chart the Unknown', '12', ''],
] as const)('%s aimed at %s from Hex 11 sends "%s" once he stands in Hex 10', async ([action, target, then]) => {
  await theForm();
  await inHex11(action);
  await aim(1, target);
  await backInHex10();
  expect(sends()).toBe(then);
  expect(theNote()).toContain('Update me');
  expect(errs, 'no page error').toEqual([]);
});

test('Spy: once the hero he spied on is not beside him, the field speaks of a Spy on the province, as when picked again', async () => {
  await theForm();
  await inHex11('Spy');
  await aim(1, 'char:Foe Eleven');
  await backInHex10();
  const followed = shown();
  await order(1, '');
  await order(1, 'Spy');
  expect(followed).toBe(shown());
});

test('Hire Hero: the order card of a hero he no longer reaches goes with the choice', async () => {
  await theForm();
  await inHex11('Hire Hero');
  await aim(1, '111');
  await settle(150);
  expect(doc.querySelector('#hired-hero-orders-h1-1')).not.toBeNull();
  await backInHex10();
  await settle(150);
  expect(doc.querySelector('#hired-hero-orders-h1-1')).toBeNull();
});

test('Hire Hero: a hero an earlier order hires leaves the later hire, his own card and its list; his own card never offers him', async () => {
  await theForm();
  const offered = (id: string) => [...theField(id).options].map((o) => o.value).filter(Boolean);
  await order(1, 'Hire Hero');
  await aim(1, '110');
  await settle(150);
  expect(doc.querySelector('#hired-hero-orders-h1-1')).not.toBeNull();
  await order(0, 'Hire Hero');
  await aim(0, '110');
  await settle(150);
  expect(sends()).toBe('');
  expect(theNote()).toContain('Update me');
  expect(doc.querySelector('#hired-hero-orders-h1-1'), 'the later card goes with the choice').toBeNull();
  expect(theField('po-target-h1-0').value, 'the earlier pick stands').toBe('110');
  const hisCard = 'hired_110_via_h1_ph0';
  await pick(`po-action-${hisCard}-2`, 'Hire Hero');
  expect(theField(`po-target-wrap-${hisCard}-2`).querySelectorAll('option[value="110"]')).toHaveLength(0);
  // the earlier hire taken back, he is offered again
  await order(0, 'Rest');
  await settle(150);
  expect(offered('po-target-h1-1')).toEqual(['110']);
  expect(errs, 'no page error').toEqual([]);
});

test('Spy and Cast Spell: a wandering hero an earlier order hires leaves the later order that named him, and comes back with the hire undone', async () => {
  await theForm();
  P.eval(
    `currentReport.visibleChars.push({ id: 110, name: 'Wanderer 10', player: null, isWandering: true, locationId: 10, locationName: 'Hex 10', alive: true, isKing: false, armies: 0 })`,
  );
  const offers = (field: string, value: string) => [...theField(field).options].some((o) => o.value === value);
  const hire = async () => {
    await order(0, 'Hire Hero');
    await aim(0, '110');
    await settle(150);
  };
  await order(1, 'Spy');
  await aim(1, 'char:110');
  await hire();
  expect(sends(), 'he serves the realm by then').toBe('');
  expect(theNote()).toContain('Update me');
  await order(0, 'Rest');
  await settle(150);
  expect(offers('po-target-h1-1', 'char:110')).toBe(true);
  await order(1, 'Cast Spell');
  await aim(1, 'Charm');
  await pick('po-extra-h1-1', '110');
  await hire();
  expect(sends(), 'his spell stays').toBe('Charm');
  expect(sends('extra')).toBe('');
  expect(doc.querySelector('#charm-orders-h1-1'), 'the later card goes with the choice').toBeNull();
  // an order aimed at another hero is left as it was
  await pick('po-extra-h1-1', 'Foe Ten');
  await order(0, 'Rest');
  await settle(150);
  expect(sends('extra')).toBe('Foe Ten');
  expect(errs, 'no page error').toEqual([]);
});

test('Cast Spell: an earlier Move aimed elsewhere moves the ground a Bless reaches; a province still in reach is kept', async () => {
  await theForm();
  const ground = () => [...theField('po-extra-h1-1').options].map((o) => o.value).filter(Boolean);
  await inHex11('Cast Spell');
  await aim(1, 'Bless Province');
  expect(ground()).toContain('12');
  await pick('po-extra-h1-1', '10');
  await aim(0, 'prov:9');
  expect(sends()).toBe('Bless Province');
  expect(ground()).toContain('8');
  expect(ground()).not.toContain('12');
  expect(sends('extra')).toBe('10');
  expect(theNote()).toContain('Update me');
  await aim(0, 'prov:11');
  await pick('po-extra-h1-1', '12');
  await backInHex10();
  expect([sends(), sends('extra')]).toEqual(['Bless Province', '']);
  expect(theNote()).toContain('Update me');
});

test('an earlier order that leaves him where he stood changes nothing, and asks nothing', async () => {
  await theForm();
  await order(1, 'Pick Up Army');
  await tick('g:1');
  await order(0, 'Rest');
  await order(0, 'Explore');
  expect(sends()).toBe('g:1');
  expect(theNote()).toBe('');
});

// ── He stays where he is, and an earlier order changes what is there ──
const theFirstSeasons = () => theField('po-target-wrap-h1-0');
/** What the second season's order sends, its companies by the names their boxes show. */
const ticked = () =>
  [...wrap().querySelectorAll<HTMLInputElement>('input[type=checkbox]:checked')].map(
    (b) => (b.closest('label')?.textContent ?? '').replace(/\s+/g, ' ').trim().split(' (')[0],
  );

test(
  'every order: once an earlier order changes the garrison, his companies or his items, the later field shows what picking it again shows',
  // about 45 orders, each given four times: 5 s on a laptop, and a runner has taken five times that at worst
  timeLimitGivenAsANumber(60_000),
  async () => {
    await theForm();
    const offered = [...theField('po-action-h1-1').options].map((o) => o.value).filter(Boolean);
    const stale: string[] = [];
    // (what a Pick Up of the whole garrison changes: the garrison and his companies; a Send Item of all: his items)
    for (const earlier of ['Pick Up Army', 'Send Item'])
      for (const action of offered) {
        await order(0, earlier);
        if (theField('po-action-h1-1').querySelector(`option[value="${action}"]`)?.hasAttribute('disabled')) continue;
        await order(1, action);
        await tick('all', theFirstSeasons());
        const followed = shown();
        await order(1, action);
        if (followed !== shown()) stale.push(`${action}, after ${earlier}`);
      }
    expect(stale, 'the orders left showing what is no longer there').toEqual([]);
    expect(errs, 'no page error').toEqual([]);
  },
);

test('Pick Up Army: a company still in the garrison stays ticked, by its new place; one already taken goes, and the player is asked to check', async () => {
  await theForm();
  await order(0, 'Pick Up Army');
  await order(1, 'Pick Up Army');
  await tick('g:1');
  expect(ticked()).toEqual(['Guard 10.1']);
  await tick('g:0', theFirstSeasons());
  expect([sends(), ticked(), theNote()]).toEqual(['g:0', ['Guard 10.1'], '']);
  await tick('all', theFirstSeasons());
  expect([sends(), ticked()]).toEqual(['', []]);
  expect(theNote()).toContain('Update me');
  expect(errs, 'no page error').toEqual([]);
});

test('Pick Up Army: "All garrison armies" stays ticked, whatever the garrison has left, and asks nothing', async () => {
  await theForm();
  await order(0, 'Pick Up Army');
  await order(1, 'Pick Up Army');
  await tick('all');
  await tick('g:0', theFirstSeasons());
  expect([sends(), theNote()]).toEqual(['all', '']);
  expect(wrap().textContent).toContain('All garrison armies (1)');
});

test.for(['Disband Army', 'Leave/Transfer Army'])(
  '%s: a company disbanded earlier is no longer sent; the others are',
  async (action) => {
    await theForm();
    await order(0, 'Disband Army');
    await order(1, action);
    await tick("Aldric's Spears");
    await tick("Aldric's Shields");
    await tick("Aldric's Spears", theFirstSeasons());
    expect([sends(), ticked()]).toEqual(["Aldric's Shields", ["Aldric's Shields"]]);
    expect(theNote()).toContain('Update me');
  },
);

test('Send Item: an item given away earlier is no longer sent; another keeps its tick by its new place', async () => {
  await theForm();
  await order(0, 'Send Item');
  await order(1, 'Send Item');
  await tick('1');
  await tick('0', theFirstSeasons());
  expect([sends(), theNote()]).toEqual(['0', '']);
  expect(wrap().textContent).not.toContain('Plain Cloak');
  await tick('1', theFirstSeasons());
  expect(sends()).toBe('');
  expect(theNote()).toContain('Update me');
});

test('Leave/Transfer Army: a comrade who comes to him is offered; once he no longer comes, his companies go to no one', async () => {
  await theForm();
  await pick('po-action-h2-0', 'Move');
  await pick('po-target-h2-0', 'prov:12');
  await order(1, 'Leave/Transfer Army');
  const offers = () => [...theField('po-extra-h1-1').options].map((o) => o.value);
  expect(offers()).toEqual(['-1']);
  await pick('po-target-h2-0', 'prov:10');
  expect(offers()).toEqual(['-1', 'h2']);
  await tick("Aldric's Spears");
  await pick('po-extra-h1-1', 'h2');
  await pick('po-action-h2-0', 'Rest');
  expect([sends(), sends('extra')]).toEqual(['', '']);
  expect(theNote()).toContain('Update me');
});

test('a draft opened again keeps the companies chosen by their places after an earlier Pick Up, and asks nothing', async () => {
  await theForm('Good', {
    h1: [
      { action: 'Pick Up Army', target: 'g:0' },
      { action: 'Pick Up Army', target: 'g:0' },
    ],
  });
  await settle(400);
  expect([sends(), ticked(), theNote()]).toEqual(['g:0', ['Guard 10.1'], '']);
  expect(errs, 'no page error').toEqual([]);
});

test('Perform Rite: the companies a Blood Offering marks keep their marks by their new places; one disbanded earlier loses its', async () => {
  await theForm('Pagan');
  await order(0, 'Move');
  await aim(0, 'prov:11'); // (where his gods' stones stand)
  await order(1, 'Disband Army');
  await order(2, 'Perform Rite');
  const theRite = theField('po-target-wrap-h1-2');
  const mark = async (at: number, side: string) => {
    const field = theRite.querySelectorAll<HTMLSelectElement>('.bo-sel')[at];
    if (!field) throw new Error(`no company ${String(at)}`);
    field.value = side;
    await changed(field);
  };
  await mark(0, 'S');
  await mark(1, 'E');
  expect(theField('po-extra-h1-2').value).toBe('S:0|E:1');
  await tick("Aldric's Spears");
  expect([theField('po-target-h1-2').value, theField('po-extra-h1-2').value]).toEqual(['Blood Offering', 'S:|E:0']);
  expect(theRite.textContent).toContain('Update me');
});

test('Use Item: an item given away earlier is not used, nor another in its place', async () => {
  const charm = (id: string) => ({ id, name: `Charm ${id}`, tier: 1, effect: { stat: 'castSpell', spell: 'Bless' } });
  await theForm('Good', null, [charm('c1'), charm('c2')]);
  await order(0, 'Send Item');
  await order(1, 'Use Item');
  await aim(1, 'c1');
  await tick('3', theFirstSeasons());
  expect([sends(), theNote()]).toEqual(['c1', '']);
  await tick('2', theFirstSeasons());
  expect(sends()).toBe('');
  await order(0, 'Send Item');
  await order(1, 'Use Item');
  await aim(1, 'c1');
  await tick('2', theFirstSeasons());
  expect(sends()).toBe('');
  expect(theNote()).toContain('Update me');
  // (nor once another earlier change has the field built again)
  await pick('po-action-h2-0', 'Send Item');
  await pick('po-extra-h2-0', 'h1');
  await tick('all', theField('po-target-wrap-h2-0'));
  await order(0, 'Rest');
  expect(sends()).toBe('');
  expect(theNote()).toContain('Update me');
});

test('Equip Items: an item given away earlier is no longer worn; the others are', async () => {
  const worn = (id: string, slot: string) => ({
    id,
    name: `Worn ${id}`,
    slot,
    effect: { stat: 'none' },
    equipped: true,
  });
  await theForm('Good', null, [worn('w1', 'weapon'), worn('w2', 'armour')]);
  await order(0, 'Send Item');
  await order(1, 'Equip Items');
  expect(sends()).toBe('Worn w1,Worn w2');
  await tick('2', theFirstSeasons());
  expect(sends()).toBe('Worn w2');
  expect(theNote()).toContain('Update me');
});

test('Pick Up Army: companies a comrade leaves in the same season are offered, whichever of the two orders is given first', async () => {
  await theForm();
  await pick('po-action-h2-0', 'Move');
  await pick('po-target-h2-0', 'prov:10');
  await order(1, 'Pick Up Army');
  await pick('po-action-h2-1', 'Leave/Transfer Army');
  await tick("Bryn's Spears", theField('po-target-wrap-h2-1'));
  expect(wrap().textContent).toContain("Bryn's Spears");
  await pick('po-action-h2-1', 'Rest');
  expect(wrap().textContent).not.toContain("Bryn's Spears");
});

test("a draft opened again reads each order's places on the whole form's orders, a hired hero's too", async () => {
  await theForm();
  await order(0, 'Hire Hero');
  await aim(0, '110');
  await settle(150);
  const his = doc.querySelector('#hired-hero-orders-h1-0')?.getAttribute('data-fakeid') ?? '';
  await theForm('Good', {
    h1: [{ action: 'Hire Hero', target: '110' }, { action: 'Rest' }, { action: 'Pick Up Army', target: 'g:0' }],
    [his]: [{}, { action: 'Pick Up Army', target: 'g:0' }],
  });
  await settle(400);
  expect(theField(`po-target-${his}-1`).value).toBe('g:0');
  expect(theField('po-target-h1-2').value).toBe('g:0');
  const late = theField('po-target-wrap-h1-2');
  expect(late.textContent).toContain('All garrison armies (1)');
  expect(late.querySelector<HTMLInputElement>('input[value="g:0"]')?.checked).toBe(true);
  expect(late.textContent).toContain('Guard 10.1');
  expect(late.textContent).not.toContain('Update me');
});
