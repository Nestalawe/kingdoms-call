// A fallen commander's host is told who slew them:
// handleHeroDeath stamps the killer, and disperseDeadCharArmies says it when the host garrisons or scatters, then
// clears it; with no killer known the plain wording stands. The killer is a record (TheOneWhoSlewAHero): a
// killer's name, or a lair's guardian and its province.
// The Wild Hunt's beasts of a hero who falls (disperseDeadCharArmies) or flees spared
// (abandonHostOnFlight) return to the wild at once, with a line to his realm, on foreign ground and on his own: they
// are neither garrisoned nor made mercenaries.
// Level 1 (unit): disperseDeadCharArmies and handleHeroDeath called directly on the engine's modules, on a
// world the engine makes there, with the provinces staged.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// A fallen commander's host is told who slew them: `disperseDeadCharArmies` says so when the host scatters or garrisons
// and then clears the note, keeps the plain wording with no killer known, and `handleHeroDeath` stamps the
// killer for it (the lines are facts: it reads their words through the engine's `theWordsOf`), and who slew him
// is a record: a lair's guardian is named with its province ("the Barrow Wight of Highmoor"), or "the guardian
// of Highmoor" when it has no name (no game reaches it); and `handleHeroDeath` files the death for the turn's
// statistics, the fallen hero's realm and his slayer's realm and id. Called directly on the engine's modules
// on a staged world
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import {
  aFreshTurnsContextOnTheWorld,
  botWorld,
  loadTheEngineOnItsModules,
  quietEngineLog,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';

interface Province {
  id: number;
  name: string;
  terrain: string;
  owner: number | null;
  characters?: unknown[];
  garrisonArmies?: unknown[];
  _battleUnresolved?: unknown;
  [key: string]: unknown;
}
interface World {
  world: { cols: number; rows: number; provinces: Province[] };
  characters: Record<string, unknown>[];
  mercenaries: unknown[];
}

// the run's seed (npm test sets KC_SEED; the nightly varies it), 1 when none is set
const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const engine = await loadTheEngineOnItsModules({ seed: SEED });
quietEngineLog(engine);
const tc = aFreshTurnsContextOnTheWorld(engine, botWorld(engine, 2, { cols: 10, rows: 6 }, { seaPct: 10 }));
const G = tc.G as unknown as World;
// (the engine's own modules, fresh with it)
const theHeroesDeath = await import('../../src/engine/heroes/hero-death-and-leaderless-hosts.ts');
const disperseDeadCharArmies = theHeroesDeath.disperseDeadCharArmies as unknown as (
  t: unknown,
  dead: unknown,
) => unknown;
const handleHeroDeath = theHeroesDeath.handleHeroDeath as unknown as (
  t: unknown,
  d: unknown,
  k: unknown,
  o: unknown,
) => unknown;
const getNeighborsP = engine.getNeighborsP as unknown as (
  p: Province,
  c: number,
  r: number,
  all: Province[],
) => Province[];
const neighbours = (p: Province) =>
  getNeighborsP(p, G.world.cols, G.world.rows, G.world.provinces).filter((q): q is Province => Boolean(q));

// Staged: an enemy province whose land neighbours realm 0 doesn't hold, and a home province of realm 0 away from it.
const land = G.world.provinces.filter((p) => p.terrain !== 'sea');
const enemyProv = land.find((p) => neighbours(p).filter((q) => q.terrain !== 'sea').length >= 2);
if (!enemyProv) throw new Error('the world has no land province with land beside it');
enemyProv.owner = 1;
for (const q of neighbours(enemyProv)) if (q.owner === 0) q.owner = 1;
const near = new Set([enemyProv.id, ...neighbours(enemyProv).map((q) => q.id)]);
const homeProv = land.find((p) => !near.has(p.id));
if (!homeProv) throw new Error('the world has no land province away from the enemy one');
homeProv.owner = 0;

const named = (type: string, q: string, names: string[]) => names.map((unitName) => ({ type, quality: q, unitName }));
const dead = (loc: Province, extra: Record<string, unknown> = {}) => ({
  id: 9101,
  name: 'Tamsin',
  player: 0,
  alive: false,
  location: loc.id,
  armies: named('Shieldwall Levies', 'Average', ['Levy T1']),
  items: [],
  skills: {},
  ...extra,
});
/** The words the prose writes of a line's fact (a hero's death's lines are facts). */
const { theWordsOf: theWordsOfAsItsModuleExportsIt } = await import('../../src/views/prose/the-words-of-each-line.ts');
const theWordsOf = theWordsOfAsItsModuleExportsIt as unknown as (fact: unknown) => string;
/** The GM's log lines written while fn runs, in words. */
const linesOf = (fn: () => unknown): string[] => {
  const n0 = tc.turnLog.length;
  fn();
  return tc.turnLog.slice(n0).map((e) => (e['fact'] === undefined ? String(e['text']) : theWordsOf(e['fact'])));
};

test('a scattered host says who slew its commander, and so does one that garrisons; the note is then cleared', () => {
  G.mercenaries = [];
  expect(linesOf(() => disperseDeadCharArmies(tc, dead(enemyProv, { _slainBy: { killerName: 'Gorbash' } })))).toContain(
    `Tamsin's armies, their commander slain by Gorbash, scatter — they wander as mercenaries near ${enemyProv.name}.`,
  );
  expect(G.mercenaries).toHaveLength(1);
  const d2 = dead(homeProv, { _slainBy: { killerName: 'Gorbash' } });
  expect(linesOf(() => disperseDeadCharArmies(tc, d2))).toContain(
    `Tamsin's armies garrison in ${homeProv.name} after their commander fell to Gorbash.`,
  );
  expect(d2).not.toHaveProperty('_slainBy');
});

test('with no killer known the old wording stands', () => {
  expect(linesOf(() => disperseDeadCharArmies(tc, dead(homeProv)))).toContain(
    `Tamsin's armies garrison in ${homeProv.name} after their fall.`,
  );
});

test("handleHeroDeath stamps the killer, and the slain commander's host names them", () => {
  const ch = {
    id: 9102,
    name: 'Rowan',
    player: 0,
    alive: true,
    hp: 0,
    maxHp: 15,
    race: 'Human',
    temper: 'Brave',
    skills: {},
    items: [],
    armies: named('Yeoman Longbows', 'Average', ['Bow R1']),
    location: homeProv.id,
    tm: {},
  };
  const killer = {
    id: 9103,
    name: 'Gorbash',
    player: 1,
    alive: true,
    hp: 10,
    maxHp: 15,
    race: 'Orcish',
    skills: {},
    items: [],
    armies: [],
    location: homeProv.id,
  };
  G.characters = G.characters.filter((c) => c['id'] !== 9102 && c['id'] !== 9103).concat([ch, killer]);
  homeProv.characters = [...(homeProv.characters ?? []), ch.id, killer.id];
  delete homeProv._battleUnresolved;
  const lines = linesOf(() => handleHeroDeath(tc, ch, killer, {}));
  expect(ch.alive).toBe(false);
  expect(lines).toContain(`Rowan's armies garrison in ${homeProv.name} after their commander fell to Gorbash.`);
});

// The turn's statistics keep each hero's death (a fact of its own, filed inside a try, so a slip there is
// silent): whose hero fell, and the realm and hero who slew him. Only the balance matrix's hash of the statistics
// read the killer's realm before this test.
const { theStatisticsOfTheTurn: theStatisticsAsItsModuleExportsIt } =
  await import('../../src/views/the-statistics-of-the-turn.ts');
const theStatisticsOfTheTurn = theStatisticsAsItsModuleExportsIt as unknown as (telemetry: unknown) => {
  deaths: Record<string, unknown>[];
};
test("handleHeroDeath keeps the death in the turn's statistics: the fallen hero's realm, and his slayer's realm and id", () => {
  const ch = {
    id: 9105,
    name: 'Wenna',
    player: 0,
    alive: true,
    hp: 0,
    maxHp: 15,
    race: 'Human',
    temper: 'Brave',
    skills: {},
    items: [],
    armies: [],
    location: homeProv.id,
    tm: {},
  };
  const killer = {
    id: 9106,
    name: 'Skarn',
    player: 1,
    alive: true,
    hp: 10,
    maxHp: 15,
    race: 'Orcish',
    skills: {},
    items: [],
    armies: [],
    location: homeProv.id,
  };
  G.characters = G.characters.filter((c) => c['id'] !== 9105 && c['id'] !== 9106).concat([ch, killer]);
  homeProv.characters = [...(homeProv.characters ?? []), ch.id, killer.id];
  delete homeProv._battleUnresolved;
  handleHeroDeath(tc, ch, killer, {});
  const deaths = theStatisticsOfTheTurn(tc['_tel']).deaths.filter((d) => d['charId'] === ch.id);
  expect(deaths.map((d) => [d['pi'], d['killerPi'], d['killerId'], d['how']])).toEqual([[0, 1, 9106, 'character']]);
});

// A lair's guardian is a record, its name and its province, and
// the host's line writes "the Barrow Wight of Highmoor", or "the guardian of Highmoor" for a guardian with no name. No
// game of the matrix and none of the nearest tests reaches a host whose commander fell to a guardian.
test.for([
  ['a named guardian', 'Barrow Wight', 'the Barrow Wight of'],
  ['a guardian with no name', null, 'the guardian of'],
] as const)("a host whose commander fell to a lair's guardian names it and its province (%s)", ([, guardian, by]) => {
  const ch = {
    id: 9104,
    name: 'Isolde',
    player: 0,
    alive: true,
    hp: 0,
    maxHp: 15,
    race: 'Human',
    temper: 'Brave',
    skills: {},
    items: [],
    armies: named('Shieldwall Levies', 'Average', ['Levy I1']),
    location: homeProv.id,
    tm: {},
  };
  G.characters = G.characters.filter((c) => c['id'] !== 9104).concat([ch]);
  homeProv.characters = [...(homeProv.characters ?? []).filter((id) => id !== 9104), ch.id];
  delete homeProv._battleUnresolved;
  const lines = linesOf(() =>
    handleHeroDeath(tc, ch, null, { slainBy: { guardianName: guardian, provinceName: homeProv.name } }),
  );
  expect(ch.alive).toBe(false);
  expect(lines).toContain(
    `Isolde's armies garrison in ${homeProv.name} after their commander fell to ${by} ${homeProv.name}.`,
  );
  expect(ch).not.toHaveProperty('_slainBy');
});

// The fix (R-254's reading, a maintainer's decision of 18 December): the Wild Hunt's beasts are bound to the hero who
// bound them. When he dies they go back to the wild at once, with a line to his realm: they are not handed to a
// garrison, do not fall back with the host, and are not made mercenaries. On foreign ground and on his own.
const abandonHostOnFlight = theHeroesDeath.abandonHostOnFlight as unknown as (t: unknown, c: unknown) => number;
const hisHostWithTheHuntsBeasts = () => [
  ...named('Shieldwall Levies', 'Average', ['Levy T1']),
  ...named('Dire Wolves', 'Veteran', ['the Grey Pack', 'the Red Pack']).map((a) => ({ ...a, _wildHuntUntilTurn: 9 })),
];
/** The lines written while fn runs: each one's words and the realms it is told to. */
const toldOf = (fn: () => unknown) => {
  const n0 = tc.turnLog.length;
  fn();
  return tc.turnLog.slice(n0).map((e) => ({
    words: e['fact'] === undefined ? String(e['text']) : theWordsOf(e['fact']),
    realms: (e['audience'] as { realms?: unknown } | undefined)?.realms,
  }));
};
const names = (units: unknown[] | undefined) => (units ?? []).map((u) => (u as { unitName: string }).unitName);

test.each([
  ['on foreign ground: his levy scatters as mercenaries', () => enemyProv],
  ['on his own ground: his levy garrisons it', () => homeProv],
])("a fallen hero's Wild Hunt beasts return to the wild at once, %s, the beasts with neither", (_, where) => {
  const prov = where();
  G.mercenaries = [];
  prov.garrisonArmies = [];
  const d = dead(prov, { armies: hisHostWithTheHuntsBeasts() });
  const told = toldOf(() => disperseDeadCharArmies(tc, d));
  expect(told).toContainEqual({
    words:
      "\u{1F43E} With Tamsin fallen, the Wild Hunt's binding breaks: the Grey Pack (Dire Wolves), the Red Pack (Dire Wolves) slip back into the wild.",
    realms: [0],
  });
  expect({
    his: d.armies,
    garrison: names(prov.garrisonArmies),
    mercenaries: names(G.mercenaries),
  }).toEqual({
    his: [],
    garrison: prov === homeProv ? ['Levy T1'] : [],
    mercenaries: prov === homeProv ? [] : ['Levy T1'],
  });
});

// R-440: a commander slain where his host fights on without him: the levy stays under a captain, the beasts do not. The
// duel before a battle is the exception: his host fights that battle whole, and the beasts go after it.
test.each([
  ['his host left on contested ground: the beasts return to the wild', {}, ['Levy T1']],
  [
    'the duel before a battle: his host keeps them for it',
    { keepArmies: true },
    ['Levy T1', 'the Grey Pack', 'the Red Pack'],
  ],
])('a fallen hero, %s', (_, opts, left) => {
  const d = { ...dead(enemyProv, { armies: hisHostWithTheHuntsBeasts() }), alive: true, _fellInBattle: true };
  G.characters = G.characters.filter((c) => c['id'] !== d.id).concat([d]);
  enemyProv._battleUnresolved = true;
  try {
    handleHeroDeath(tc, d, null, opts);
    expect([d.alive, names(d.armies)]).toEqual([false, left]);
  } finally {
    delete enemyProv._battleUnresolved;
  }
});

test.each([
  ['on foreign ground: his levy scatters as mercenaries', () => enemyProv],
  ['on his own ground: his levy garrisons it', () => homeProv],
])("a spared coward's Wild Hunt beasts return to the wild as he flees, %s, the beasts with neither", (_, where) => {
  const prov = where();
  G.mercenaries = [];
  prov.garrisonArmies = [];
  const coward = { ...dead(prov, { armies: hisHostWithTheHuntsBeasts() }), alive: true };
  let left = -1;
  const told = toldOf(() => {
    left = abandonHostOnFlight(tc, coward);
  });
  expect(told).toContainEqual({
    words:
      "\u{1F43E} With Tamsin fled, the Wild Hunt's binding breaks: the Grey Pack (Dire Wolves), the Red Pack (Dire Wolves) slip back into the wild.",
    realms: [0],
  });
  expect({
    left,
    his: coward.armies,
    garrison: names(prov.garrisonArmies),
    mercenaries: names(G.mercenaries),
  }).toEqual({
    left: 1,
    his: [],
    garrison: prov === homeProv ? ['Levy T1'] : [],
    mercenaries: prov === homeProv ? [] : ['Levy T1'],
  });
});
