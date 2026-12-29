// A new world's wild country is spread out, and two of a kind never touch (R-253): two Creature provinces never border
// each other, nor two Monster provinces (a Creature beside a Monster may), and a wild province that could only sit
// beside one of its own kind is an ordinary province of a people instead.
//   - whole worlds, from 2 realms to the largest size, 4 worlds a size (12 under KC_FULL), the dice seeded from
//     KC_SEED, one realm Pagan and the others Druidic or Evil, so the creed's neighbour (S9) and the wild country near
//     the two crowns (S10) add wild provinces too: no two wild land provinces of a kind border each other, on any world
//     (a "never": it holds by construction, whatever the dice, but in one corner: a crown with no other way
//     to wild country of its kind within two provinces has its ring's one wild province change kind, even beside
//     another of that kind. No world swept when it was built held one; a world the nightly finds there is read from
//     its seed);
//   - a map staged so it can't allow it (the province pass, S3, called directly): of a world's fifteen land provinces
//     four are to be wild (23.5%, rounded), but only three, side by side, are free of a home's Poor or Prosperous
//     neighbours; whatever the dice, two of them are made wild, one Creature and one Monster, and the third, which
//     would touch one of its own kind either way, is an ordinary province of a people;
//   - the home's wild neighbour wins (the homes' pass, S9, called directly after S0, S3 and S4): one Evil
//     realm on a 7×5 map of plain land, every cell beside home touching a Monster province two steps out; whatever
//     the dice, the home has its Monster neighbour, and each Monster province that neighbour would touch is an
//     ordinary province of a people;
//   - what never gives way to it (R-441; the same pass, two realms on a 9×7 map): another crown's only wild province
//     of the kind within two provinces of its home, and one beside an earlier home; the home goes without. The same
//     maps with a second such province, or with that home made later: it gives way. A cell that takes both of
//     another crown's two is within two provinces of that crown's home itself, so it has the home's new neighbour (on
//     every map size: two provinces such a cell further off could take together would touch each other).
//
// Level 1 (unit): generateNewGame called directly on the engine's modules, no turn played; and the province pass called
// directly on the set-up's (S0's) tables, with every cell's terrain and tailoring staged and the dice fixed
// (kcRng.use). Not lower: where the wild provinces fall is worked out inside the stages.
import path from 'node:path';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { importTheWholeEngineFrom } from '../lib/the-whole-engine.ts';
import { timeLimitForPropertyRuns, timeLimitForTheWork } from '../lib/time-limits.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { KC_UNIT_CLASS } from '../../src/content/kingdoms-call-data.ts';
import { THE_PROVINCE_POOLS_AND_THEIR_CHANCES } from '../../src/content/the-worlds-making-its-numbers-by-stage-the-sea-the-capitals-the-taxes-the-lairs-the-seas-the-homes-and-the-heroes.ts';
import { theSetUpTheMapsGridAndTheProvincesNames } from '../../src/engine/world/the-worlds-making/s00-the-set-up-the-maps-grid-and-the-provinces-names.ts';
import { everyProvinceMadeItsTerrainTaxArmiesAndLairs } from '../../src/engine/world/the-worlds-making/s03-every-province-made-its-terrain-tax-armies-and-lairs.ts';
import { theRacesDealtToTheirHeartlandsInEqualShares } from '../../src/engine/world/the-worlds-making/s04-the-races-dealt-to-their-heartlands-in-equal-shares.ts';
import { eachHomeTailoredAndItsKingAndHeroesMade } from '../../src/engine/world/the-worlds-making/s09-each-home-tailored-and-its-king-and-heroes-made.ts';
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
/** A 10-realm world on a 20×12 map, the slowest, takes under 0.5 s on a laptop. */
const A_LIMIT_FOR_THE_WORLDS = timeLimitForPropertyRuns(SIZES.length * WORLDS_A_SIZE, 750).timeout;
const SRC = path.resolve(import.meta.dirname, '../../src');

const CREATURES = new Set<string>(KC_UNIT_CLASS.creature);
const MONSTERS = new Set<string>(KC_UNIT_CLASS.monster);
interface Province {
  id: number;
  name: string | null;
  row: number;
  col: number;
  terrain: string;
  race?: string | null;
  owner?: number | null;
  armyTypes?: string[];
}
/** The kind of a neutral wild land province (its beast's class), or none. */
const kindOf = (p: Province) => {
  if (p.terrain === 'sea' || p.owner != null || !(p.race ?? '').startsWith('Primal')) return null;
  const beast = p.armyTypes?.[0] ?? '';
  return CREATURES.has(beast) ? 'Creature' : MONSTERS.has(beast) ? 'Monster' : null;
};

describe('whole worlds, from KC_SEED', () => {
  interface AWorld {
    size: string;
    provinces: Province[];
    neighbours: (p: Province) => Province[];
  }
  const made: AWorld[] = [];
  // the engine's modules, fresh: every file of src/ read once
  let generate: (typeof import('../../src/engine/world/generate.ts'))['generateNewGame'] | undefined;
  let bots: (typeof import('../../src/engine/bots/setup.ts'))['generateBotSetups'] | undefined;
  let dice: typeof kcRng | undefined;
  let nextTo: (typeof import('../../src/engine/world/map-helpers.ts'))['getNeighborsP'] | undefined;
  beforeAll(
    async () => {
      vi.resetModules();
      await importTheWholeEngineFrom(SRC);
      const from = async <M>(file: string) => (await import(path.join(SRC, file))) as M;
      generate = (await from<typeof import('../../src/engine/world/generate.ts')>('engine/world/generate.ts'))
        .generateNewGame;
      bots = (await from<typeof import('../../src/engine/bots/setup.ts')>('engine/bots/setup.ts')).generateBotSetups;
      dice = (await from<typeof import('../../src/engine/rng.ts')>('engine/rng.ts')).kcRng;
      nextTo = (await from<typeof import('../../src/engine/world/map-helpers.ts')>('engine/world/map-helpers.ts'))
        .getNeighborsP;
    },
    timeLimitForTheWork({ everyFileReads: 1 }).timeout,
  );
  beforeAll(() => {
    if (!generate || !bots || !dice || !nextTo) throw new Error("the engine's modules were not imported");
    const theGame = generate,
      theBots = bots,
      theNeighbours = nextTo;
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      dice.seed(SEED);
      for (const [realms, cols, rows] of SIZES)
        for (let k = 0; k < WORLDS_A_SIZE; k++) {
          const setup = theBots([], realms, 0).map((b, i) => ({
            ...b,
            alignment: i === 0 ? 'Pagan' : (i + k) % 2 ? 'Evil' : 'Druidic',
            gamePlayerId: 'gp' + String(b.id),
            name: b.kingdomName,
          }));
          const S = theGame(setup, { cols, rows }, 999, { seaPct: 25 }) as unknown as {
            world: { provinces: Province[] };
          };
          const provinces = S.world.provinces;
          made.push({
            size: `${String(realms)} realms, ${String(cols)}x${String(rows)}`,
            provinces,
            neighbours: (p) =>
              (theNeighbours(p, cols, rows, provinces) as (Province | undefined)[]).filter(
                (q): q is Province => q != null,
              ),
          });
        }
    } finally {
      log.mockRestore();
      warn.mockRestore();
    }
  }, A_LIMIT_FOR_THE_WORLDS);

  test('enough worlds were made, each with wild provinces of both kinds', () => {
    expect(made).toHaveLength(SIZES.length * WORLDS_A_SIZE);
    for (const { size, provinces } of made) {
      expect(
        provinces.some((p) => kindOf(p) === 'Creature'),
        `${size}: a Creature province`,
      ).toBe(true);
      expect(
        provinces.some((p) => kindOf(p) === 'Monster'),
        `${size}: a Monster province`,
      ).toBe(true);
    }
  });

  test('no two wild land provinces of a kind border each other, on any world', () => {
    const touching: string[] = [];
    for (const { size, provinces, neighbours } of made)
      for (const p of provinces) {
        const kind = kindOf(p);
        if (kind)
          for (const q of neighbours(p))
            if (q.id > p.id && kindOf(q) === kind)
              touching.push(`${size}: two ${kind} provinces, ${String(p.name)} and ${String(q.name)}`);
      }
    expect(touching).toEqual([]);
  });
});

describe('a map staged so it cannot allow it: the province pass called directly', () => {
  /** The provinces of a 5×3 world of plain land, every die `die`: twelve cells are a home's Poor neighbours (never
   *  wild), and the three free cells, (0,0), (0,1) and (1,0), each border the other two. */
  function theStagedWorld(die: number) {
    const setUp = theSetUpTheMapsGridAndTheProvincesNames({
      setupPlayers: [],
      sz: { cols: 5, rows: 3 },
      genOpts: null,
    });
    const free = new Set([0, 1, 5]);
    const constraint: Partial<Record<number, ACellsTailoring>> = {};
    for (let id = 0; id < 15; id++) constraint[id] = { terrain: 'plain', taxBand: free.has(id) ? null : 'poor' };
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
    } finally {
      kcRng.use(theDiceBefore);
    }
    return { provinces: setUp.provinces, free };
  }

  test('the three free cells border each other, so a third wild province would touch its own kind', () => {
    const setUp = theSetUpTheMapsGridAndTheProvincesNames({
      setupPlayers: [],
      sz: { cols: 5, rows: 3 },
      genOpts: null,
    });
    const beside = (id: number) => setUp.neighbourCells(Math.floor(id / 5), id % 5).map((n) => n.id);
    expect(beside(0)).toEqual(expect.arrayContaining([1, 5]));
    expect(beside(1)).toEqual(expect.arrayContaining([0, 5]));
  });

  test.each([0, 0.5, 0.999])(
    'on the die %s: two free cells are made wild, one Creature and one Monster, the third an ordinary province',
    (die) => {
      const { provinces, free } = theStagedWorld(die);
      expect(provinces).toHaveLength(15);
      const wild = provinces.filter((p) => kindOf(p));
      expect(wild.map((p) => kindOf(p)).sort()).toEqual(['Creature', 'Monster']);
      expect(wild.every((p) => free.has(p.id))).toBe(true);
      const third = provinces.filter((p) => free.has(p.id) && !kindOf(p));
      expect(third).toHaveLength(1);
      expect(third[0]?.race ?? '', 'a people of the world').not.toMatch(/^Primal/);
      expect(third[0]?.armyTypes.length ?? 0, 'it offers its people’s units').toBeGreaterThan(1);
    },
  );
});

describe('how much of the land is wild: the province pass called directly on an open map', () => {
  // R-253, by a maintainer's answer of 8 December: about 22% to 25% of a new world is wild, only
  // placed apart. An open 8×5 map of plain land, nothing tailored: the pass makes wild exactly its share of the
  // 40 cells, rounded (9 at 23.5%).
  test.each([0, 0.5, 0.999])(
    'on the die %s: the share of the land the pass makes wild, and it is 22% to 25%',
    (die) => {
      const share = THE_PROVINCE_POOLS_AND_THEIR_CHANCES.theShareOfLandThatIsWild;
      expect(share).toBeGreaterThanOrEqual(0.22);
      expect(share).toBeLessThanOrEqual(0.25);
      const setUp = theSetUpTheMapsGridAndTheProvincesNames({
        setupPlayers: [],
        sz: { cols: 8, rows: 5 },
        genOpts: null,
      });
      const constraint: Partial<Record<number, ACellsTailoring>> = {};
      for (let id = 0; id < 40; id++) constraint[id] = { terrain: 'plain', taxBand: null };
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
      } finally {
        kcRng.use(theDiceBefore);
      }
      expect(setUp.provinces).toHaveLength(40);
      expect(setUp.provinces.filter((p) => kindOf(p))).toHaveLength(Math.round(share * 40));
    },
  );
});

describe("the home's wild neighbour wins: the homes' pass called directly on a staged map", () => {
  // R-104 with R-253, by a maintainer's answer of 18 December: a Druidic or an Evil home gets its wild neighbour
  // wherever its ring has a free cell, and a wild province of that kind outside the ring that the neighbour would touch
  // gives way: it becomes an ordinary province of a people (R-253's own remedy, applied to the other one). A 7×5 world
  // of plain land, one Evil realm at its centre; of the twelve cells two steps from home every other one is a Monster
  // province, so no two of them touch, and each of the six cells beside home touches at least one.
  const COLS = 7;
  const ROWS = 5;
  const HOME = { r: 2, c: 3, id: 2 * COLS + 3 };

  function theStagedWorld(die: number) {
    const setupPlayers = [
      { id: 0, name: 'Highmere', kingName: 'Varn the Grim', race: 'Human', alignment: 'Evil', temper: 'Brave' },
    ];
    const setUp = theSetUpTheMapsGridAndTheProvincesNames({
      setupPlayers,
      sz: { cols: COLS, rows: ROWS },
      genOpts: null,
    });
    const beside = (id: number) => setUp.neighbourCells(Math.floor(id / COLS), id % COLS).map((n) => n.id);
    const ring = beside(HOME.id);
    // the cells two steps from home, walked as the ring they form: each next one touches the one before
    const twoSteps = new Set(ring.flatMap(beside).filter((id) => id !== HOME.id && !ring.includes(id)));
    const walked = [Math.min(...twoSteps)];
    for (;;) {
      const next = beside(walked[walked.length - 1] ?? -1).find((id) => twoSteps.has(id) && !walked.includes(id));
      if (next === undefined) break;
      walked.push(next);
    }
    const theMonsters = walked.filter((_, i) => i % 2 === 0);
    const constraint: Partial<Record<number, ACellsTailoring>> = {};
    for (let id = 0; id < COLS * ROWS; id++) constraint[id] = { terrain: 'plain', taxBand: 'poor' };
    constraint[HOME.id] = { terrain: 'plain', taxBand: null, isHome: true };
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
      theRacesDealtToTheirHeartlandsInEqualShares(setUp);
      for (const id of theMonsters) {
        const p = setUp.provinces[id];
        if (!p) throw new Error(`no province ${String(id)}`);
        p.race = 'Primal:Troll';
        p.armyTypes = ['Cave Trolls'];
        setUp.theWildBeastsOnTheMap.set('Cave Trolls', (setUp.theWildBeastsOnTheMap.get('Cave Trolls') ?? 0) + 1);
      }
      eachHomeTailoredAndItsKingAndHeroesMade({ ...setUp, setupPlayers, homeCells: [HOME] });
    } finally {
      kcRng.use(theDiceBefore);
    }
    return { provinces: setUp.provinces, beside, ring, walked, theMonsters };
  }

  test('the map as staged: twelve cells two steps from home, six of them Monster provinces, none touching another', () => {
    const { beside, ring, walked, theMonsters } = theStagedWorld(0.5);
    expect(ring).toHaveLength(6);
    expect(walked).toHaveLength(12);
    expect(theMonsters).toHaveLength(6);
    for (const id of theMonsters) expect(beside(id).filter((n) => theMonsters.includes(n))).toEqual([]);
    for (const id of ring) expect(beside(id).filter((n) => theMonsters.includes(n)).length).toBeGreaterThan(0);
  });

  test.each([0, 0.5, 0.999])(
    'on the die %s: the Evil home has its Monster neighbour, and each Monster province it would touch is an ordinary province',
    (die) => {
      const { provinces, beside, ring, theMonsters } = theStagedWorld(die);
      const theNeighbour = ring.map((id) => provinces[id]).filter((p) => p && kindOf(p) === 'Monster');
      expect(theNeighbour, 'the Monster provinces beside home').toHaveLength(1);
      const touched = beside(theNeighbour[0]?.id ?? -1).filter((id) => theMonsters.includes(id));
      expect(touched.length, 'the staged Monster provinces the neighbour touches').toBeGreaterThan(0);
      for (const id of touched) {
        const gaveWay = provinces[id];
        expect(gaveWay?.race ?? '', 'a people of the world').not.toMatch(/^Primal/);
        expect(gaveWay?.armyTypes.length ?? 0, 'it offers its people’s units').toBeGreaterThan(1);
      }
      // the others keep their Monsters, and no two Monster provinces touch
      const isAMonsterProvince = (id: number) => {
        const p = provinces[id];
        return p !== undefined && kindOf(p) === 'Monster';
      };
      const theOthers = theMonsters.filter((id) => !touched.includes(id));
      expect(theOthers.filter(isAMonsterProvince)).toEqual(theOthers);
      expect(
        provinces.filter((p) => isAMonsterProvince(p.id) && beside(p.id).some(isAMonsterProvince)).map((p) => p.id),
        'the Monster provinces that touch another',
      ).toEqual([]);
    },
  );
});

describe("what never gives way to the home's wild neighbour (R-441): the homes' pass called directly, two realms", () => {
  // A 9×7 world of plain land. Realm "the taker" is Evil, its home at row 3, column 2; five cells of its ring are taken
  // up (its Poor and Prosperous neighbours, and three of sea), so its one free cell is the one to the east, and a
  // Monster province beside that cell would touch the neighbour it wants. The other realm's home lies further east.
  const COLS = 9;
  const ROWS = 7;
  const at = (r: number, c: number) => r * COLS + c;
  const THE_TAKERS_HOME = at(3, 2);
  const THE_FREE_CELL = at(3, 3);
  const THE_MONSTERS = at(3, 4);
  /** A tax in neither the Poor nor the Prosperous band: a home never picks the cell for its pair. */
  const NO_BAND = 10;

  /** The world after the homes' pass, on the die `die`: the homes in the order they are made, and the staged Monster
   *  provinces. */
  function theStagedWorld(
    die: number,
    homes: readonly { cell: number; alignment: 'Evil' | 'Good' }[],
    theMonsters: readonly number[],
  ) {
    const setupPlayers = homes.map(({ alignment }, id) => ({
      id,
      name: `Realm${String(id)}`,
      kingName: `King${String(id)}`,
      race: 'Human' as const,
      alignment,
      temper: 'Brave' as const,
    }));
    const setUp = theSetUpTheMapsGridAndTheProvincesNames({
      setupPlayers,
      sz: { cols: COLS, rows: ROWS },
      genOpts: null,
    });
    const beside = (id: number) => setUp.neighbourCells(Math.floor(id / COLS), id % COLS).map((n) => n.id);
    const constraint: Partial<Record<number, ACellsTailoring>> = {};
    for (let id = 0; id < COLS * ROWS; id++) constraint[id] = { terrain: 'plain', taxBand: 'poor' };
    for (const { cell } of homes) constraint[cell] = { terrain: 'plain', taxBand: null, isHome: true };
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
      theRacesDealtToTheirHeartlandsInEqualShares(setUp);
      const province = (id: number) => {
        const p = setUp.provinces[id];
        if (!p) throw new Error(`no province ${String(id)}`);
        return p;
      };
      for (const p of setUp.provinces) p.tax = NO_BAND;
      // each home's Poor and Prosperous neighbours: two cells no staged Monster province is on; the taker's others: sea
      for (const { cell } of homes) {
        const [poor, prosperous, ...others] = beside(cell).filter(
          (id) => id !== THE_FREE_CELL && !theMonsters.includes(id),
        );
        province(poor ?? -1).tax = 2;
        province(prosperous ?? -1).tax = 5;
        if (cell === THE_TAKERS_HOME) for (const id of others) province(id).terrain = 'sea';
      }
      for (const id of theMonsters) {
        province(id).race = 'Primal:Troll';
        province(id).armyTypes = ['Cave Trolls'];
        setUp.theWildBeastsOnTheMap.set('Cave Trolls', (setUp.theWildBeastsOnTheMap.get('Cave Trolls') ?? 0) + 1);
      }
      eachHomeTailoredAndItsKingAndHeroesMade({
        ...setUp,
        setupPlayers,
        homeCells: homes.map(({ cell }) => ({ r: Math.floor(cell / COLS), c: cell % COLS, id: cell })),
      });
      const isAMonsterProvince = (id: number) => kindOf(province(id)) === 'Monster';
      return { beside, isAMonsterProvince };
    } finally {
      kcRng.use(theDiceBefore);
    }
  }
  const theTaker = { cell: THE_TAKERS_HOME, alignment: 'Evil' } as const;
  /** Another Evil home two provinces beyond the staged Monster province, made after the taker's. */
  const anotherCrown = { cell: at(3, 6), alignment: 'Evil' } as const;
  /** A Good home beside the staged Monster province: no wild country is owed to it. */
  const aGoodHome = { cell: at(3, 5), alignment: 'Good' } as const;

  test.each([0, 0.5, 0.999])(
    "on the die %s: another crown's only Monster province within two provinces stays, and the home goes without",
    (die) => {
      const { isAMonsterProvince } = theStagedWorld(die, [theTaker, anotherCrown], [THE_MONSTERS]);
      expect(isAMonsterProvince(THE_MONSTERS), "the other crown's only one").toBe(true);
      expect(isAMonsterProvince(THE_FREE_CELL), "the home's one free cell").toBe(false);
    },
  );

  test.each([0, 0.5, 0.999])(
    'on the die %s: with a second one within two provinces of that crown, the first gives way',
    (die) => {
      const theSecond = at(3, 8);
      const { isAMonsterProvince } = theStagedWorld(die, [theTaker, anotherCrown], [THE_MONSTERS, theSecond]);
      expect(isAMonsterProvince(THE_MONSTERS), 'one of its two').toBe(false);
      expect(isAMonsterProvince(theSecond), 'the other').toBe(true);
      expect(isAMonsterProvince(THE_FREE_CELL), "the home's neighbour").toBe(true);
    },
  );

  test.each([0, 0.5, 0.999])(
    'on the die %s: a Monster province beside an earlier home stays, and the home goes without; beside a later one it gives way',
    (die) => {
      const earlier = theStagedWorld(die, [aGoodHome, theTaker], [THE_MONSTERS]);
      expect(earlier.isAMonsterProvince(THE_MONSTERS), 'beside an earlier home').toBe(true);
      expect(earlier.isAMonsterProvince(THE_FREE_CELL), "the home's one free cell").toBe(false);
      const later = theStagedWorld(die, [theTaker, aGoodHome], [THE_MONSTERS]);
      expect(later.isAMonsterProvince(THE_MONSTERS), 'beside a later home').toBe(false);
      expect(later.isAMonsterProvince(THE_FREE_CELL), "the home's neighbour").toBe(true);
    },
  );

  test.each([0, 0.5, 0.999])(
    "on the die %s: a neighbour that takes both of another crown's two is that crown's wild country in their place",
    (die) => {
      // the other home three provinces off: the free cell is two from it, and so are two cells beside the free cell
      const theOtherHome = at(3, 5);
      const both = [at(2, 3), at(2, 4), at(4, 3), at(4, 4)];
      const { beside } = theStagedWorld(die, [theTaker], []);
      const withinTwo = new Set(beside(theOtherHome).flatMap((id) => [id, ...beside(id)]));
      const theTwo = both.filter(
        (id) => beside(THE_FREE_CELL).includes(id) && withinTwo.has(id) && !beside(THE_TAKERS_HOME).includes(id),
      );
      expect(theTwo, 'staged: two of them, not touching').toHaveLength(2);
      expect(beside(theTwo[0] ?? -1)).not.toContain(theTwo[1]);
      const { isAMonsterProvince } = theStagedWorld(die, [theTaker, { cell: theOtherHome, alignment: 'Evil' }], theTwo);
      expect(theTwo.filter(isAMonsterProvince), 'both gave way').toEqual([]);
      expect(isAMonsterProvince(THE_FREE_CELL), "the taker's neighbour").toBe(true);
      expect(withinTwo.has(THE_FREE_CELL), 'within two provinces of the other home').toBe(true);
    },
  );

  test('on every map size: of the cells a cell could take within two provinces of a home further off, each touches the others', () => {
    // So a wild province of a kind taken with another there would have touched it, which no map has (R-253): one cell
    // never takes the last two or more of a crown's unless it is itself within two provinces of that crown's home.
    const apart: string[] = [];
    let looked = 0;
    for (const [cols, rows] of [
      [7, 5],
      [8, 5],
      [8, 7],
      [9, 7],
      [12, 7],
      [15, 7],
      [16, 11],
      [20, 12],
    ] as const) {
      const { neighbourCells } = theSetUpTheMapsGridAndTheProvincesNames({
        setupPlayers: [],
        sz: { cols, rows },
        genOpts: null,
      });
      const beside = Array.from({ length: cols * rows }, (_, id) =>
        neighbourCells(Math.floor(id / cols), id % cols).map((n) => n.id),
      );
      beside.forEach((itsRing, home) => {
        const withinTwo = new Set([home, ...itsRing, ...itsRing.flatMap((id) => beside[id] ?? [])]);
        beside.forEach((itsNeighbours, cell) => {
          if (withinTwo.has(cell)) return;
          const couldTake = itsNeighbours.filter((id) => withinTwo.has(id));
          looked += couldTake.length > 1 ? 1 : 0;
          for (const a of couldTake)
            for (const b of couldTake)
              if (a < b && !beside[a]?.includes(b))
                apart.push(`${String(cols)}x${String(rows)}: ${String(a)}, ${String(b)}`);
        });
      });
    }
    expect(looked, 'cells that could take two').toBeGreaterThan(0);
    expect(apart).toEqual([]);
  });
});
