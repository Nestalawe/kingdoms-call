// 2026-10-13 (item 12): in a newly generated world every Druidic king has at least one land Creature province within
// two provinces of home, and every Evil king a land Monster province, so each crown reaches its speciality early. The
// guarantees around homes hold too: no home's ring holds more than one wild (Creature or Monster) province, and each
// home borders a province of its own race. Checked over 4 worlds a size (12 under KC_FULL), from 2 realms to the
// largest size, every realm Druidic or Evil:
//   natural: world generation as it is, the dice seeded from KC_SEED (the alignment pass usually puts the province
//     right beside the home). A world the nightly finds that breaks the
//     guarantee is an engine defect, repeatable from its seed: never a seed that passes instead;
//   no free neighbour: the alignment pass is made to find no free neighbour (the case its comment allows: "may be
//     empty"), in a planted copy of src/ whose `_freeNbrs` is declared empty, found by its syntax tree
//     (tests/lib/source.ts), the dice seeded from KC_SEED too;
//   a coast where nothing else qualifies: the wild-country pass (S10) called directly on a staged map, the
//     dice fixed: an Evil home on a small island, one Creature province beside it and every cell two steps away sea.
//     The pass turns the ring's one wild province into a Monster province. With the home's
//     Poor and Prosperous pair alone beside it, the crown goes without: "where the map allows" (R-561).
// On both sets: every wild land province's guards are of its
// own kind (its race); and on the planted worlds, the wild-country pass (the one that turns a cell wild for a crown
// with none near home) ranks the king's own people last among cells alike, read by a recorder planted around its
// ranking.
//
// Level 1 (unit): generateNewGame called directly on the engine's modules, no turn played; and the
// wild-country pass called directly on the set-up's (S0's) tables and the province pass's (S3's) provinces. The books'
// promise is tests/static/the-books-promise-the-two-crowns-wild-country-near-home.test.ts.
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest';
import { initializersOf, plantedSrc, replaceInitializer } from '../lib/source.ts';
import { importTheWholeEngineFrom } from '../lib/the-whole-engine.ts';
import { timeLimitForPropertyRuns, timeLimitForTheWork } from '../lib/time-limits.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { KC_UNIT_CLASS } from '../../src/content/kingdoms-call-data.ts';
import {
  THE_WILD_CREATURES_BY_TERRAIN,
  THE_WILD_MONSTERS_BY_TERRAIN,
} from '../../src/content/the-worlds-making-its-name-pools-sea-features-wild-beasts-fleets-skill-pools-and-the-bots-realms.ts';
import { theSetUpTheMapsGridAndTheProvincesNames } from '../../src/engine/world/the-worlds-making/s00-the-set-up-the-maps-grid-and-the-provinces-names.ts';
import { everyProvinceMadeItsTerrainTaxArmiesAndLairs } from '../../src/engine/world/the-worlds-making/s03-every-province-made-its-terrain-tax-armies-and-lairs.ts';
import { theTwoCrownsGivenWildCountryWithinTwoProvincesOfHome } from '../../src/engine/world/the-worlds-making/s10-the-two-crowns-given-wild-country-within-two-provinces-of-home.ts';
import type { ACellsTailoring } from '../../src/engine/world/the-worlds-making/what-every-stage-shares-the-shapes-it-hands-on-and-its-two-checks.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const WORLDS_A_SIZE = process.env['KC_FULL'] === '1' ? 12 : 4;
/** Realms, columns and rows: from 2 realms to the largest size. */
const SIZES = [
  [2, 8, 5],
  [3, 8, 7],
  [4, 9, 7],
  [6, 16, 10],
  [10, 20, 12],
] as const;
/** Making one set of worlds: each is one input the guarantees are checked on, as a property test's (a 10-realm world
 *  on a 20×12 map, the slowest, takes under 0.5 s on a laptop), so KC_FULL's three times the worlds get three times
 *  the time. */
const A_LIMIT_FOR_THE_WORLDS = timeLimitForPropertyRuns(SIZES.length * WORLDS_A_SIZE, 750).timeout;

/** What the test calls, from one copy of src/. */
interface TheEngine {
  generateNewGame: (typeof import('../../src/engine/world/generate.ts'))['generateNewGame'];
  generateBotSetups: (typeof import('../../src/engine/bots/setup.ts'))['generateBotSetups'];
  getNeighborsP: (typeof import('../../src/engine/world/map-helpers.ts'))['getNeighborsP'];
  kcRng: (typeof import('../../src/engine/rng.ts'))['kcRng'];
  KC_UNIT_CLASS: (typeof import('../../src/content/kingdoms-call-data.ts'))['KC_UNIT_CLASS'];
}

/** The engine's modules of the copy of src/ in `src`, the whole engine imported first. Fresh: this checkout's after
 *  vi.resetModules(), a planted copy's the first time it is imported. */
async function theEngineIn(src: string): Promise<TheEngine> {
  await importTheWholeEngineFrom(src);
  const from = async <M>(file: string) => (await import(path.join(src, file))) as M;
  const { generateNewGame } =
    await from<typeof import('../../src/engine/world/generate.ts')>('engine/world/generate.ts');
  const { generateBotSetups } = await from<typeof import('../../src/engine/bots/setup.ts')>('engine/bots/setup.ts');
  const { getNeighborsP } =
    await from<typeof import('../../src/engine/world/map-helpers.ts')>('engine/world/map-helpers.ts');
  const { kcRng } = await from<typeof import('../../src/engine/rng.ts')>('engine/rng.ts');
  const { KC_UNIT_CLASS } = await from<typeof import('../../src/content/kingdoms-call-data.ts')>(
    'content/kingdoms-call-data.ts',
  );
  return { generateNewGame, generateBotSetups, getNeighborsP, kcRng, KC_UNIT_CLASS };
}

interface Province {
  id: number;
  row: number;
  col: number;
  name: string;
  terrain: string;
  race?: string;
  owner?: number | null;
  armyTypes?: string[];
  neutralDefenders?: { race?: string }[];
}
interface World {
  players: { alignment: string; race: string; homeProvinceId: number }[];
  world: { provinces: Province[] };
}

/** What the worlds made with `seed`'s dice show: the tables read, the crowns checked, and the guarantees broken. */
function worldsOf(m: TheEngine, seed: number) {
  const creatures = new Set(m.KC_UNIT_CLASS.creature);
  const monsters = new Set(m.KC_UNIT_CLASS.monster);
  let crowns = 0;
  const missing: string[] = [],
    capBroken: string[] = [],
    pairBroken: string[] = [],
    guardsOfAnotherKind: string[] = [];
  const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  try {
    m.kcRng.seed(seed);
    for (const [realms, cols, rows] of SIZES)
      for (let k = 0; k < WORLDS_A_SIZE; k++) {
        const setup = m.generateBotSetups([], realms, 0).map((b, i) => ({
          ...b,
          alignment: (i + k) % 2 ? 'Evil' : 'Druidic',
          gamePlayerId: 'gp' + String(b.id),
          name: b.kingdomName,
        }));
        const S = m.generateNewGame(setup, { cols, rows }, 999, { seaPct: 25 }) as unknown as World;
        const P = S.world.provinces;
        const nb = (p: Province) =>
          (m.getNeighborsP(p, cols, rows, P) as (Province | undefined)[]).filter((q): q is Province => q != null);
        const wild = (p: Province | undefined) => !!p && p.terrain !== 'sea' && (p.race ?? '').startsWith('Primal');
        for (const pl of S.players) {
          const home = P[pl.homeProvinceId];
          if (!home) throw new Error(`a realm's home ${String(pl.homeProvinceId)} is not on the map`);
          crowns++;
          const want = pl.alignment === 'Druidic' ? creatures : monsters;
          const near = new Set<Province>();
          nb(home).forEach((n) => {
            near.add(n);
            nb(n).forEach((q) => {
              if (q !== home) near.add(q);
            });
          });
          if (![...near].some((q) => wild(q) && want.has(q.armyTypes?.[0] ?? '')))
            missing.push(`${String(realms)} realms, world ${String(k)}: ${pl.alignment} home ${home.name}`);
          const ringWild = nb(home).filter((n) => wild(n) && n.owner == null);
          if (ringWild.length > 1) capBroken.push(`${home.name}: ${String(ringWild.length)}`);
        }
        // the poor and prosperous neighbours promised to each home: at least one humanoid own-race land neighbour
        for (const pl of S.players) {
          const home = P[pl.homeProvinceId];
          if (home && !nb(home).some((n) => n.terrain !== 'sea' && n.race === pl.race)) pairBroken.push(home.name);
        }
        // the guards of each wild land province: of its own kind (its race), as spies, battles and taming read them
        for (const p of P)
          if (wild(p))
            for (const d of p.neutralDefenders ?? [])
              if (d.race !== p.race) guardsOfAnotherKind.push(`${p.name}: ${String(d.race)} in ${String(p.race)}`);
      }
  } finally {
    log.mockRestore();
    warn.mockRestore();
  }
  return {
    creatures: creatures.size,
    monsters: monsters.size,
    crowns,
    missing,
    capBroken,
    pairBroken,
    guardsOfAnotherKind,
  };
}

/** The checks on one set of worlds (`made` once, before them). */
function theGuarantees(made: () => ReturnType<typeof worldsOf>) {
  test('the Creature and Monster tables were read', () => {
    expect(made().creatures).toBeGreaterThan(5);
    expect(made().monsters).toBeGreaterThan(5);
  });
  test('enough crowns were checked', () => {
    expect(made().crowns).toBeGreaterThanOrEqual(40);
  });
  test('every Druidic home has a land Creature province within two provinces, and every Evil home a Monster one', () => {
    expect(made().missing).toEqual([]);
  });
  test("no home's ring holds more than one wild province", () => {
    expect(made().capBroken).toEqual([]);
  });
  test('every home still borders a province of its own race', () => {
    expect(made().pairBroken).toEqual([]);
  });
  test("every wild land province's guards are of its own kind", () => {
    expect(made().guardsOfAnotherKind).toEqual([]);
  });
}

describe('natural worlds, from KC_SEED', () => {
  let made: ReturnType<typeof worldsOf> | undefined;
  beforeAll(async () => {
    vi.resetModules();
    made = worldsOf(await theEngineIn(path.resolve(import.meta.dirname, '../../src')), SEED);
  }, A_LIMIT_FOR_THE_WORLDS);
  theGuarantees(() => {
    if (!made) throw new Error('the worlds were not made');
    return made;
  });
});

/** A list of cells the wild-country pass ranks for a crown with no wild country near home (the far cells, or the
 *  ring's), as its ranking hands it back to the recorder planted around it: the crown's race, and each cell's race and
 *  first unit type, in the ranked order. */
interface AListTheWildCountryPassRanked {
  race: string;
  list: { race: string; type: string }[];
}
const THE_RECORDER = '__kcTheListsTheWildCountryPassRanked';
const ranked: AListTheWildCountryPassRanked[] = [];

describe('no free neighbour beside a home (a planted copy of src/), from KC_SEED', () => {
  let engine: TheEngine | undefined, made: ReturnType<typeof worldsOf> | undefined;
  let empty: ReturnType<typeof plantedSrc> | undefined;
  afterAll(() => {
    empty?.remove();
    Reflect.deleteProperty(globalThis, THE_RECORDER);
  });
  // the copy made and its modules imported: every file of src/ twice
  beforeAll(
    async () => {
      Reflect.set(globalThis, THE_RECORDER, (race: string, list: Province[]) => {
        ranked.push({ race, list: list.map((q) => ({ race: q.race ?? '', type: q.armyTypes?.[0] ?? '' })) });
      });
      empty = plantedSrc({
        // the homes' stage (S9 of the world's making), in its own file: no free neighbour
        'engine/world/the-worlds-making/s09-each-home-tailored-and-its-king-and-heroes-made.ts': (code, file) =>
          replaceInitializer(code, file, 'eachHomeTailoredAndItsKingAndHeroesMade', '_freeNbrs', '[]'),
        // the wild country near the two crowns (S10), in its own file: its ranking recorded
        'engine/world/the-worlds-making/s10-the-two-crowns-given-wild-country-within-two-provinces-of-home.ts': (
          code,
          file,
        ) => {
          const [rank] = initializersOf(file, 'rank');
          if (rank === undefined) throw new Error('the wild-country pass has no rank');
          const recorded = `((theRank) => (list) => { const out = theRank(list); Reflect.get(globalThis, '${THE_RECORDER}')(cr.pl.race, out); return out; })${rank}`;
          return replaceInitializer(
            code,
            file,
            'theTwoCrownsGivenWildCountryWithinTwoProvincesOfHome',
            'rank',
            recorded,
          );
        },
      });
      engine = await theEngineIn(empty.dir);
    },
    timeLimitForTheWork({ everyFileReads: 2 }).timeout,
  );
  beforeAll(() => {
    if (!engine) throw new Error("the planted copy's engine was not imported");
    made = worldsOf(engine, SEED);
  }, A_LIMIT_FOR_THE_WORLDS);
  theGuarantees(() => {
    if (!made) throw new Error('the worlds were not made');
    return made;
  });
  test("the wild-country pass takes the king's own people last: of two cells alike, wild or not, it ranks his people's after", () => {
    if (!engine) throw new Error("the planted copy's engine was not imported");
    const families = new Set<string>([...engine.KC_UNIT_CLASS.creature, ...engine.KC_UNIT_CLASS.monster]);
    const wild = (q: { race: string; type: string }) => q.race.startsWith('Primal') && families.has(q.type);
    let both = 0;
    const ahead: string[] = [];
    for (const { race, list } of ranked)
      for (const kind of [true, false]) {
        const own = list.filter((q) => wild(q) === kind).map((q) => q.race === race);
        if (own.includes(true) && own.includes(false)) both++;
        if (own.includes(true) && own.lastIndexOf(false) > own.indexOf(true))
          ahead.push(`${race}: ${own.map((o) => (o ? 'own' : 'other')).join(' ')}`);
      }
    expect(both, "lists that hold the king's people and others alike").toBeGreaterThan(0);
    expect(ahead).toEqual([]);
  });
});

describe('a coast where nothing else qualifies: the wild-country pass called directly on a staged map', () => {
  // By a maintainer's rule (item 12, 2026-10-13) and answer of 18 December 2026: a 7×5 world, an Evil home at
  // its centre on a small island. Of the six cells beside home three are land (the home's Poor and Prosperous pair, and
  // one province of Stone Giants, a Creature province) and three are sea, and every cell two steps away is sea. No
  // cell two steps away can be turned, and the ring holds a wild province already, so the pass turns the ring's one
  // wild province into a Monster province.
  const COLS = 7;
  const ROWS = 5;
  const HOME = 2 * COLS + 3;

  function theStagedCoast(die: number, theGiantsLand: 'land' | 'sea' = 'land') {
    const setUp = theSetUpTheMapsGridAndTheProvincesNames({
      setupPlayers: [{ id: 0, name: 'Highmere', kingName: 'Varn the Grim', race: 'Human', alignment: 'Evil' }],
      sz: { cols: COLS, rows: ROWS },
      genOpts: null,
    });
    const ring = setUp.neighbourCells(Math.floor(HOME / COLS), HOME % COLS).map((n) => n.id);
    const [thePoor, theProsperous, theGiants] = ring;
    if (thePoor === undefined || theProsperous === undefined || theGiants === undefined) throw new Error('no ring');
    const land = new Set([HOME, thePoor, theProsperous, ...(theGiantsLand === 'land' ? [theGiants] : [])]);
    const constraint: Partial<Record<number, ACellsTailoring>> = {};
    for (let id = 0; id < COLS * ROWS; id++)
      constraint[id] = land.has(id) ? { terrain: 'plain', taxBand: 'poor' } : { terrain: 'sea', taxBand: null };
    const theDiceBefore = kcRng.use(() => die);
    try {
      everyProvinceMadeItsTerrainTaxArmiesAndLairs({
        ...setUp,
        seaTarget: 0,
        pickLand: () => 'plain',
        constraint,
        SEA_BASE_RATE: 0,
        SEA_CLUSTER_RATE: 0,
      });
      const province = (id: number) => {
        const p = setUp.provinces[id];
        if (!p) throw new Error(`no province ${String(id)}`);
        return p;
      };
      for (const id of land) {
        province(id).race = 'Human';
        province(id).armyTypes = ['Shieldwall Levies', 'Human Garrison'];
      }
      setUp.theWildBeastsOnTheMap.clear();
      const home = province(HOME);
      home.owner = 0;
      home._homePairIds = [thePoor, theProsperous];
      if (theGiantsLand === 'land') {
        const giants = province(theGiants);
        giants.race = 'Primal:Giant';
        giants.armyTypes = ['Stone Giants'];
        setUp.theWildBeastsOnTheMap.set('Stone Giants', 1);
      }
      theTwoCrownsGivenWildCountryWithinTwoProvincesOfHome({
        ...setUp,
        playerStarts: [home],
        players: [{ homeProvinceId: HOME, race: 'Human', alignment: 'Evil' }],
        creaturesByTerrain: THE_WILD_CREATURES_BY_TERRAIN,
        monstersByTerrain: THE_WILD_MONSTERS_BY_TERRAIN,
      });
    } finally {
      kcRng.use(theDiceBefore);
    }
    return { provinces: setUp.provinces, ring, theGiants, theBeasts: setUp.theWildBeastsOnTheMap };
  }

  test.each([0, 0.5, 0.999])(
    "on the die %s: the ring's Creature province is a Monster province, its guards its own, the Stone Giants off the map",
    (die) => {
      const { provinces, ring, theGiants, theBeasts } = theStagedCoast(die);
      expect(
        provinces
          .filter((p) => p.terrain !== 'sea')
          .map((p) => p.id)
          .sort((a, b) => a - b),
      ).toEqual([HOME, ...ring.slice(0, 3)].sort((a, b) => a - b));
      const turned = provinces[theGiants];
      const beast = turned?.armyTypes[0] ?? '';
      expect(KC_UNIT_CLASS.monster as readonly string[], `its beast, ${beast}`).toContain(beast);
      expect(turned?.race ?? '').toMatch(/^Primal/);
      expect(turned?.neutralDefenders.length ?? 0).toBeGreaterThan(0);
      expect(turned?.neutralDefenders.every((d) => d.type === beast && d.race === turned.race)).toBe(true);
      expect([theBeasts.get('Stone Giants'), theBeasts.get(beast)]).toEqual([0, 1]);
    },
  );

  test("with the home's Poor and Prosperous pair alone beside it, the crown goes without: neither is turned (R-561)", () => {
    const { provinces, ring, theBeasts } = theStagedCoast(0.5, 'sea');
    const theLand = provinces.filter((p) => p.terrain !== 'sea').map((p) => [p.id, p.race]);
    expect(theLand.sort()).toEqual([HOME, ...ring.slice(0, 2)].map((id) => [id, 'Human']).sort());
    expect(theBeasts.size).toBe(0);
  });
});
