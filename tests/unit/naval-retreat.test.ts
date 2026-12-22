// The naval retreat split (2026-09-27, item 3; ruling R-058), staged and fuzzed on the engine: a beaten force with ships
// on a coastal shore sails what its hulls can carry to friendly water, and the rest falls back overland to the realm's
// own ground, holds the province, or scatters on a hostile shore; with no friendly water the hero and the troops march
// inland and the ships stay, out of the column of the hero the beaten copy was made from. 4,000 fuzzed coastal retreats: no crash, no malformed line, and every unit ends up
// somewhere. Since P1-12d32 the beaten side is handed as a record (ASideOfABattle), and each line of the split, the sea
// trap's and the hulls' hold name it, led or leaderless; the hold names its claimant (a realm, a side, or none). No game
// reaches the units the fleet can't carry nor the bound units left on the shore.
// Level 1 (unit): navalSplitRetreat (src/engine/units/sea-lift-stranding-and-retreats.ts, plan P1-08b) is called
// directly on a world the engine makes on its modules (since P1-14m; the bare vm before). It was
// tests/naval-retreat.test.js, which ran one turn on the GM portal for the anchor hook to hand the function back; the
// checks are the same.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// The naval retreat split, staged cases plus 4,000 fuzzed retreats. `unit/naval-retreat.test.ts`: `navalSplitRetreat`
// called directly on the engine's modules (P1-14m; the bare `vm` from P1-08b; before, a level-2 code-anchor test that
// ran a turn first). Its lines are
// facts since P1-12d5: it reads their words through the engine's `theWordsOf` (the fuzz's check for a malformed line
// read the facts as `[object Object]` until then). Since P1-12d32 each kind of the split, `seaTrapLine` and
// `navalHoldLine` name the beaten side as a record's label, led or leaderless, and the hold its claimant
import '../lib/the-whole-engine.ts';
import { afterAll, describe, expect, test } from 'vitest';
import {
  aFreshTurnsContextOnTheWorld,
  botWorld,
  loadTheEngineOnItsModules,
  quietEngineLog,
  type TurnContext,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import type { ASideOfABattle } from '../../src/engine/battle/the-facts-a-battles-lines-record.ts';

interface Unit {
  type: string;
  quality: string;
  race: string;
  unitName?: string | null;
  [k: string]: unknown;
}
interface Province {
  id: number;
  name: string;
  terrain: string;
  owner: number | null;
  garrisonArmies?: unknown[];
  characters?: unknown[];
  neutralDefenders?: unknown[];
  _battleUnresolved?: unknown;
  _flood?: unknown;
  [k: string]: unknown;
}
interface Hero {
  id: number;
  location: number;
  armies: Unit[];
  [k: string]: unknown;
}
interface World {
  world: { cols: number; rows: number; provinces: Province[] };
  characters: Hero[];
  mercenaries: unknown[];
}

// the run's seed (npm test sets KC_SEED; the nightly varies it), 1 when none is set
const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const engine = await loadTheEngineOnItsModules({ seed: SEED });
const restoreLog = quietEngineLog(engine);
afterAll(restoreLog);
const tc: TurnContext = aFreshTurnsContextOnTheWorld(
  engine,
  botWorld(engine, 3, { cols: 12, rows: 7 }, { seaPct: 45 }),
);
// (the engine's own modules, fresh with it)
const theSeaLift = await import('../../src/engine/units/sea-lift-stranding-and-retreats.ts');
const G = tc.G as unknown as World;
type SplitRetreat = (
  tc: TurnContext,
  ch: Hero,
  prov: Province,
  live: Unit[],
  narrative: unknown[],
  cName: ASideOfABattle,
  noSea?: boolean,
) => string;
const navalSplitRetreat = theSeaLift.navalSplitRetreat as unknown as SplitRetreat;
/** The words the prose writes of a line's fact (plan P1-12d5: the naval split's lines are facts). */
const { theWordsOf: theWordsOfAsItsModuleExportsIt } = await import('../../src/views/prose/the-words-of-each-line.ts');
const theWordsOf = theWordsOfAsItsModuleExportsIt as unknown as (fact: unknown) => string;
const seaTrapLine = theSeaLift.seaTrapLine as unknown as (
  side: ASideOfABattle,
  ch: Hero,
  prov: Province,
  force: Unit[],
) => unknown;
const navalHoldLine = theSeaLift.navalHoldLine as unknown as (
  tc: TurnContext,
  prov: Province,
  units: Unit[],
  claimant: string | ASideOfABattle | null,
) => unknown;
const seaLiftShortfall = theSeaLift.seaLiftShortfall as unknown as (armies: Unit[], leadChar: Hero) => number;
const getNeighborsP = engine.getNeighborsP as unknown as (
  p: Province,
  cols: number,
  rows: number,
  provinces: Province[],
) => (Province | null)[];
const neigh = (p: Province) =>
  getNeighborsP(p, G.world.cols, G.world.rows, G.world.provinces).filter((n): n is Province => !!n);
const unit = (type: string, quality = 'Average'): Unit => ({ type, quality, race: 'Human', unitName: null });

// A coastal LAND province with at least one sea neighbour and one other land neighbour.
const site = G.world.provinces.find(
  (p) => p.terrain !== 'sea' && neigh(p).some((n) => n.terrain === 'sea') && neigh(p).some((n) => n.terrain !== 'sea'),
);
if (!site) throw new Error('no coastal test site on this map');
const seaN = neigh(site).find((n) => n.terrain === 'sea');
const landN = neigh(site).find((n) => n.terrain !== 'sea');
if (!seaN || !landN) throw new Error('the site has no sea or no land neighbour');
const PI = 0;

const clear = (p: Province) => {
  p.owner = null;
  p.garrisonArmies = [];
  p.characters = [];
  p.neutralDefenders = [];
  delete p._battleUnresolved;
  delete p._flood;
};
const reset = (opts: { siteOwned: boolean; friendlySea: boolean; friendlyLand: boolean; armies: Unit[] }): Hero => {
  // a clean slate: nobody owns anything near the site except as the case says
  neigh(site).concat([site]).forEach(clear);
  site.owner = opts.siteOwned ? PI : null;
  if (opts.friendlySea) seaN.owner = PI;
  if (opts.friendlyLand) landN.owner = PI;
  G.mercenaries = [];
  const ch: Hero = {
    id: 9001,
    name: 'Admiral Test',
    player: PI,
    alive: true,
    hp: 20,
    maxHp: 20,
    race: 'Human',
    temper: 'Brave',
    skills: {},
    items: [],
    armies: opts.armies.slice(),
    location: site.id,
    _attackedFrom: null,
  };
  G.characters = G.characters.filter((c) => c.id !== 9001);
  G.characters.push(ch);
  site.characters = [ch.id];
  return ch;
};
const liveUnits = (ch: Hero) => ({
  inArmy: ch.armies.length,
  siteGar: (site.garrisonArmies ?? []).length,
  landGar: (landN.garrisonArmies ?? []).length,
  mercs: G.mercenaries.length,
});
const retreat = (ch: Hero, noSea?: boolean) => {
  const told: unknown[] = [];
  const r = navalSplitRetreat(tc, ch, site, ch.armies, told, { heroName: 'Admiral Test', leaderless: false }, noSea);
  return { r, narr: told.map(theWordsOf) };
};

describe('the staged cases', () => {
  test('A: hulls carry everything, friendly sea alongside: the whole force sails', () => {
    const ch = reset({
      siteOwned: true,
      friendlySea: true,
      friendlyLand: true,
      armies: [unit('Galleon Fleet'), unit('Galleon Fleet'), unit('Shieldwall Levies')],
    });
    expect(retreat(ch).r).toBe('left');
    expect(ch.location, 'the hero is at sea').toBe(seaN.id);
    expect(ch.armies, 'nothing left behind').toHaveLength(3);
    expect(site._battleUnresolved, 'the province is not left contested').toBeFalsy();
  });

  test('B: too much foot for the hulls, friendly sea and own land: the fleet sails and the rest falls back overland', () => {
    const ch = reset({
      siteOwned: true,
      friendlySea: true,
      friendlyLand: true,
      armies: [
        unit('Galleon Fleet'),
        unit('Gilded Lances'),
        unit('Gilded Lances'),
        unit('Gilded Lances'),
        unit('Gilded Lances'),
      ],
    });
    expect(retreat(ch).r).toBe('left');
    const st = liveUnits(ch);
    expect(ch.location, 'the hero sails with the fleet').toBe(seaN.id);
    expect(st.landGar, "the units that would not fit joined the land neighbour's garrison").toBeGreaterThan(0);
    expect(st.inArmy + st.landGar, 'no unit lost').toBe(5);
    expect(seaLiftShortfall(ch.armies, ch), 'what sailed can actually be carried').toBe(0);
  });

  test('C: too much foot, friendly sea, no friendly land: the rest holds the ground', () => {
    const ch = reset({
      siteOwned: true,
      friendlySea: true,
      friendlyLand: false,
      armies: [
        unit('Galleon Fleet'),
        unit('Gilded Lances'),
        unit('Gilded Lances'),
        unit('Gilded Lances'),
        unit('Gilded Lances'),
      ],
    });
    expect(retreat(ch).r, 'some stay and fight again').toBe('stay');
    const st = liveUnits(ch);
    expect(ch.location, 'the hero still sails').toBe(seaN.id);
    expect(st.siteGar, 'the leftovers hold the site').toBeGreaterThan(0);
    expect(site._battleUnresolved, 'the province is still contested').toBeTruthy();
    expect(st.inArmy + st.siteGar, 'no unit lost').toBe(5);
  });

  test('D: no friendly water, friendly land: the hero and the foot march, the ships stay', () => {
    const ch = reset({
      siteOwned: true,
      friendlySea: false,
      friendlyLand: true,
      armies: [unit('Galleon Fleet'), unit('Shieldwall Levies'), unit('Yeoman Longbows')],
    });
    expect(retreat(ch).r, 'the ships stay to keep fighting').toBe('stay');
    const st = liveUnits(ch);
    expect(ch.location, 'the hero and the land units retreat overland').toBe(landN.id);
    expect(
      ch.armies.length === 2 && !ch.armies.some((a) => a.type === 'Galleon Fleet'),
      'the hulls did not march inland',
    ).toBe(true);
    expect(st.siteGar, 'the hulls hold the coast').toBe(1);
    expect(site._battleUnresolved, 'the province is still contested').toBeTruthy();
  });

  test('E: a fleet alone with nowhere to sail stays and fights', () => {
    const ch = reset({
      siteOwned: true,
      friendlySea: false,
      friendlyLand: true,
      armies: [unit('Galleon Fleet'), unit('Galleon Fleet')],
    });
    expect(retreat(ch).r).toBe('stay');
    expect(ch.location, 'the hero stays with his fleet').toBe(site.id);
    expect(ch.armies, 'the fleet is intact').toHaveLength(2);
    expect(site._battleUnresolved, 'the province is still contested').toBeTruthy();
  });

  test('F: a force with no ships is left to the ordinary retreat', () => {
    const ch = reset({
      siteOwned: true,
      friendlySea: true,
      friendlyLand: true,
      armies: [unit('Shieldwall Levies'), unit('Gilded Lances')],
    });
    const before = JSON.stringify({ loc: ch.location, n: ch.armies.length });
    const { r, narr } = retreat(ch);
    expect(r).toBe('');
    expect(JSON.stringify({ loc: ch.location, n: ch.armies.length }), 'nothing was moved').toBe(before);
    expect(narr, 'nothing was reported').toHaveLength(0);
  });

  test('G: ships and foot with nowhere friendly at all: the ordinary rules decide', () => {
    const ch = reset({
      siteOwned: true,
      friendlySea: false,
      friendlyLand: false,
      armies: [unit('Galleon Fleet'), unit('Shieldwall Levies')],
    });
    const before = JSON.stringify({ loc: ch.location, n: ch.armies.length });
    expect(retreat(ch).r).toBe('');
    expect(JSON.stringify({ loc: ch.location, n: ch.armies.length }), 'nothing was moved').toBe(before);
  });

  test('H: thrown back off an enemy coast: the hero sails, the leaderless rest scatter as mercenaries', () => {
    const ch = reset({
      siteOwned: false,
      friendlySea: true,
      friendlyLand: false,
      armies: [unit('Orcish Longships'), unit('Gilded Lances'), unit('Gilded Lances'), unit('Gilded Lances')],
    });
    site.owner = 1;
    retreat(ch);
    const st = liveUnits(ch);
    expect(ch.location, 'the hero gets away to sea').toBe(seaN.id);
    expect(st.siteGar, 'nothing was handed to the enemy garrison').toBe(0);
    expect(st.mercs, 'the men left on a hostile shore scatter as mercenaries').toBeGreaterThan(0);
    expect(st.inArmy + st.mercs, 'no unit vanished').toBe(4);
  });

  test('Cut the Line closes the water: the column goes overland and the ships are left behind', () => {
    const ch = reset({
      siteOwned: true,
      friendlySea: true,
      friendlyLand: true,
      armies: [unit('Galleon Fleet'), unit('Shieldwall Levies')],
    });
    expect(retreat(ch, true).r).toBe('stay');
    expect(ch.location).toBe(landN.id);
  });

  test("a host whose only ships are illusions (a Phantasmal Army's) has no fleet: the ordinary retreat applies", () => {
    const ch = reset({
      siteOwned: true,
      friendlySea: true,
      friendlyLand: true,
      armies: [{ ...unit('Galleon Fleet'), _phantom: true }, unit('Shieldwall Levies')],
    });
    const before = JSON.stringify({ loc: ch.location, n: ch.armies.length });
    const { r, narr } = retreat(ch);
    expect(r, 'no sea retreat on phantom hulls').toBe('');
    expect(JSON.stringify({ loc: ch.location, n: ch.armies.length }), 'nothing was moved').toBe(before);
    expect(narr, 'nothing was reported').toHaveLength(0);
  });
});

// ── The beaten side each line names (plan P1-12d32: a record, ASideOfABattle; the prose writes its label) ────
const SIDES = [
  ['led', { heroName: 'Admiral Test', leaderless: false }, 'Admiral Test'],
  ['leaderless', { heroName: 'Admiral Test', leaderless: true }, "Admiral Test's leaderless host"],
] as const;
/** How each kind of the split's lines begins, with the side's label (every unit here is unnamed: "a <quality> <type>"). */
const BEGINS: Readonly<Record<string, (label: string) => string>> = {
  'a beaten fleet puts to sea with what its hulls can carry': (l) => `⛵ ${l} puts to sea — `,
  'bound units the fleet cannot carry dissolve': (l) => `— ✨ ${l}'s a `,
  'units the fleet cannot carry fall back overland and join a garrison': (l) => `— ⚓ ${l}'s a `,
  'a beaten force with ships retreats overland and leaves its ships behind': (l) => `${l} retreats overland to `,
  'a beaten fleet with no friendly water holds the province': (l) => `⚓ ${l}'s ships have `,
  'bound units left behind on the shore dissolve': (l) => `— ✨ ${l}'s a `,
  "units left behind on the realm's own ground hold it": (l) => `— ⚓ ${l}'s a `,
  'units left behind on ground the realm does not hold scatter as mercenaries': (l) => `— ⚓ ${l}'s a `,
};
const lances = (bound: boolean): Unit[] =>
  [1, 2, 3, 4].map(() => ({ ...unit('Gilded Lances'), ...(bound ? { _temporary: true } : {}) }));
const SPLITS: readonly (readonly [string, Parameters<typeof reset>[0], boolean, readonly string[]])[] = [
  [
    'the fleet sails with all it carries',
    {
      siteOwned: true,
      friendlySea: true,
      friendlyLand: true,
      armies: [unit('Galleon Fleet'), unit('Shieldwall Levies')],
    },
    false,
    ['a beaten fleet puts to sea with what its hulls can carry'],
  ],
  [
    'bound units the fleet cannot carry dissolve',
    { siteOwned: true, friendlySea: true, friendlyLand: true, armies: [unit('Galleon Fleet'), ...lances(true)] },
    false,
    ['a beaten fleet puts to sea with what its hulls can carry', 'bound units the fleet cannot carry dissolve'],
  ],
  [
    'units the fleet cannot carry fall back overland',
    { siteOwned: true, friendlySea: true, friendlyLand: true, armies: [unit('Galleon Fleet'), ...lances(false)] },
    false,
    [
      'a beaten fleet puts to sea with what its hulls can carry',
      'units the fleet cannot carry fall back overland and join a garrison',
    ],
  ],
  [
    'no room aboard and no friendly ground: bound units left on the shore dissolve',
    { siteOwned: true, friendlySea: true, friendlyLand: false, armies: [unit('Galleon Fleet'), ...lances(true)] },
    false,
    ['a beaten fleet puts to sea with what its hulls can carry', 'bound units left behind on the shore dissolve'],
  ],
  [
    "no room aboard and no friendly ground: the rest hold the realm's own ground",
    { siteOwned: true, friendlySea: true, friendlyLand: false, armies: [unit('Galleon Fleet'), ...lances(false)] },
    false,
    ['a beaten fleet puts to sea with what its hulls can carry', "units left behind on the realm's own ground hold it"],
  ],
  [
    'no room aboard on a coast the realm does not hold: the rest scatter',
    { siteOwned: false, friendlySea: true, friendlyLand: false, armies: [unit('Galleon Fleet'), ...lances(false)] },
    false,
    [
      'a beaten fleet puts to sea with what its hulls can carry',
      'units left behind on ground the realm does not hold scatter as mercenaries',
    ],
  ],
  [
    'no friendly water: the column marches inland and the ships hold',
    {
      siteOwned: true,
      friendlySea: false,
      friendlyLand: true,
      armies: [unit('Galleon Fleet'), unit('Shieldwall Levies')],
    },
    false,
    [
      'a beaten force with ships retreats overland and leaves its ships behind',
      "units left behind on the realm's own ground hold it",
    ],
  ],
  [
    'Cut the Line: the column marches inland and the bound ships dissolve',
    {
      siteOwned: true,
      friendlySea: true,
      friendlyLand: true,
      armies: [{ ...unit('Galleon Fleet'), _temporary: true }, unit('Shieldwall Levies')],
    },
    true,
    [
      'a beaten force with ships retreats overland and leaves its ships behind',
      'bound units left behind on the shore dissolve',
    ],
  ],
  [
    'a fleet alone with no friendly water holds',
    { siteOwned: true, friendlySea: false, friendlyLand: true, armies: [unit('Galleon Fleet')] },
    false,
    ['a beaten fleet with no friendly water holds the province'],
  ],
];

describe.each(SIDES)('the beaten side each line names (%s)', (_, side, label) => {
  test.each(SPLITS)('%s', (_name, staged, noSea, kinds) => {
    const ch = reset(staged);
    const told: { kind: string }[] = [];
    navalSplitRetreat(tc, ch, site, ch.armies, told, side, noSea);
    expect(told.map((f) => f.kind)).toEqual(kinds);
    for (const fact of told) {
      const begins = BEGINS[fact.kind]?.(label) ?? '(no kind)';
      expect(theWordsOf(fact).slice(0, begins.length)).toBe(begins);
    }
  });
  test('the sea trap: too few hulls to sail the column off', () => {
    const ch = reset({ siteOwned: true, friendlySea: false, friendlyLand: false, armies: [unit('Shieldwall Levies')] });
    expect(theWordsOf(seaTrapLine(side, ch, seaN, ch.armies))).toBe(
      `⚓ ${label} has too few hulls left afloat to sail the column off ${seaN.name}, and no friendly shore lies alongside to land on — there is no falling back.`,
    );
  });
  test('the hulls left ashore hold the province against a side, a realm or the hunter', () => {
    reset({ siteOwned: true, friendlySea: false, friendlyLand: false, armies: [] });
    const held = [{ ...unit('Galleon Fleet'), _navalHold: PI }];
    const against = (claimant: string | ASideOfABattle | null) =>
      theWordsOf(navalHoldLine(tc, site, held, claimant)).split(' — ')[1];
    expect([against(side), against('Westmarch'), against(null)]).toEqual([
      `the ground is not ${label}'s while it is there, and the fight resumes next phase.`,
      "the ground is not Westmarch's while it is there, and the fight resumes next phase.",
      "the ground is not the hunter's while it is there, and the fight resumes next phase.",
    ]);
  });
});

// A battle fights on a copy of the beaten hero's column. The ships the copy left behind stayed in the hero's own, so he
// marched off with ships that also held the shore, their mark still on them, and the save's check refused every later
// turn (a balance game of B-50d to B-50f stopped on it).
test('the ships a beaten host leaves behind are in its hero’s column no more', () => {
  const ships = unit('Galleon Fleet');
  const foot = unit('Shieldwall Levies');
  const ch = reset({ siteOwned: true, friendlySea: false, friendlyLand: true, armies: [ships, foot] });
  const theCopyThatFights = { ...ch, armies: [ships, foot] };
  expect(navalSplitRetreat(tc, theCopyThatFights, site, theCopyThatFights.armies, [], SIDES[0][1])).toBe('stay');
  expect(site.garrisonArmies).toEqual([ships]);
  expect(ch.armies).toEqual([foot]);
});

// The mark names the realm whose ships still hold the ground: one naming no realm reads as no mark, and is never cleared.
test('the ships of a hero of no realm, left on ground no realm holds, carry no mark into the save', () => {
  const ch = reset({ siteOwned: false, friendlySea: false, friendlyLand: true, armies: [unit('Galleon Fleet')] });
  ch['player'] = null;
  neigh(site).forEach((n) => (n.owner = PI)); // no water and no land of his own: the ships stay
  theSeaLift._navalLeaveBehind(
    ...([
      tc,
      ch,
      site,
      ch.armies,
      'no friendly water lies alongside for the ships to sail to',
      [],
      SIDES[0][1],
    ] as unknown as Parameters<typeof theSeaLift._navalLeaveBehind>),
  );
  const left = (site.garrisonArmies ?? []) as Unit[];
  expect(left.map((u) => [u.type, '_navalHold' in u])).toEqual([['Galleon Fleet', false]]);
  expect(site._battleUnresolved).toBe(true);
});

test('fuzz: 4,000 coastal retreats, no crash, no malformed line, every unit ends up somewhere', () => {
  const TYPES = [
    'Galleon Fleet',
    'Corsair Fleet',
    'Elven Galleys',
    'Dwarf Ironclads',
    'Orcish Longships',
    'Whale Cohort',
    'Eldritch Kraken',
    'Shieldwall Levies',
    'Yeoman Longbows',
    'Gilded Lances',
    'Free Lances',
    'Dwarven Guard',
    'Mountain Guns',
    'Eagle Riders',
    'Wyvern Riders',
    'Forest Ents',
    'Stone Giants',
  ];
  const Q = ['Green', 'Average', 'Veteran', 'Crack', 'Elite'];
  const sites = G.world.provinces.filter((p) => p.terrain !== 'sea' && neigh(p).some((n) => n.terrain === 'sea'));
  const problems: string[] = [];
  for (let i = 0; i < 4000; i++) {
    const sp = sites[i % sites.length];
    if (!sp) throw new Error('no coastal sites');
    const nb = neigh(sp);
    const sN = nb.filter((n) => n.terrain === 'sea'),
      lN = nb.filter((n) => n.terrain !== 'sea');
    nb.concat([sp]).forEach(clear);
    if (i % 3 === 0) sp.owner = PI;
    else if (i % 3 === 1) sp.owner = 1;
    const seaPick = sN[i % (sN.length || 1)];
    if (i % 2 === 0 && seaPick) seaPick.owner = PI;
    const landPick = lN[i % (lN.length || 1)];
    if (i % 5 < 2 && landPick) landPick.owner = PI;
    G.mercenaries = [];
    const n = 1 + (i % 6);
    const armies: Unit[] = [];
    for (let k = 0; k < n; k++)
      armies.push({ type: TYPES[(i * 7 + k * 3) % TYPES.length] ?? '', quality: Q[(i + k) % 5] ?? '', race: 'Human' });
    const ch: Hero = {
      id: 9002,
      name: 'Fz',
      player: PI,
      alive: true,
      hp: 20,
      maxHp: 20,
      race: 'Human',
      temper: 'Brave',
      skills: {},
      items: [],
      armies: armies.slice(),
      location: sp.id,
      _attackedFrom: i % 4 === 0 && sN[0] ? sN[0].id : null,
    };
    G.characters = G.characters.filter((c) => c.id !== 9002);
    G.characters.push(ch);
    sp.characters = [ch.id];
    try {
      const told: unknown[] = [];
      navalSplitRetreat(tc, ch, sp, ch.armies, told, { heroName: 'Fz', leaderless: false }, i % 7 === 0);
      const narr = told.map(theWordsOf);
      const after =
        ch.armies.length +
        nb.reduce((s, p) => s + (p.garrisonArmies ?? []).length, 0) +
        (sp.garrisonArmies ?? []).length +
        G.mercenaries.length;
      if (after !== n)
        problems.push(`retreat ${String(i)}: started with ${String(n)} units, ended with ${String(after)}`);
      const bad = narr.find((l) => /undefined|NaN/.test(l));
      if (bad) problems.push(`retreat ${String(i)}: a bad line: ${bad}`);
    } catch (e) {
      problems.push(`retreat ${String(i)} threw: ${String(e instanceof Error ? e.stack : e)}`);
    }
  }
  expect(problems.slice(0, 5)).toEqual([]);
});
