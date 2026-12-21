// Ritual sites and barrows are spread out, and never touch their own kind (batch E item 18, R-501 to R-503). Where a
// Pagan realm plays, a fifth of the land holds a ritual site (rounded), where the map allows: the Pagan home's
// neighbour site (R-227) first, then each the land farthest from every site so far, never beside one and never in a
// capital (R-500), a wild province winning where two are equally far. Where an Undead realm plays, a fifth of the land
// holds a barrow, the one near the Undead capital first (R-334), then the rest the same way. The two kinds are spread
// separately (R-503).
//   - the placers called on hand-made maps, with scripted dice and with ten seeded streams: a wild province wins the
//     tie whatever the dice; the site already placed counts; none in a capital, none beside its own kind; the count is
//     the share or no province may take one; a world with no Pagan (no Undead) realm draws no die;
//   - whole worlds made by the engine from fixed seeds, of three to six bot realms (one Pagan and one Undead), on three
//     map sizes, four seeds each: no two sites touch, no two barrows touch, each kind holds its share of the land or no
//     land province may take one, the Pagan home borders a site, and a barrow lies one or two hexes from the Undead
//     capital. A "never": it holds by construction, whatever the dice. It prints, for each world, the sites and barrows
//     and how many sites stand in wild provinces, a figure, not a check.
// Level 1 (unit): the placers called directly on plain values; world generation called directly, no turn played. Not
// lower: where the sites fall is behaviour across a whole map. Not higher: no turn is needed.
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import {
  THE_BARROWS,
  THE_RITUAL_SITES,
} from '../../src/content/the-worlds-making-its-numbers-by-stage-the-sea-the-capitals-the-taxes-the-lairs-the-seas-the-homes-and-the-heroes.ts';
import { kcRng, kcRngStream } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { getNeighborsP } from '../../src/engine/world/map-helpers.ts';
import { theRitualSitesPlaced } from '../../src/engine/world/the-ritual-sites-placed-in-a-world-with-a-pagan-realm.ts';
import { theBarrowsPlaced } from '../../src/engine/world/the-barrows-placed-in-a-world-with-an-undead-realm.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';

const consoleLog = console.log;
const consoleWarn = console.warn;
const printed: string[] = [];
beforeAll(() => {
  console.log = () => undefined;
  console.warn = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
  console.warn = consoleWarn;
  if (printed.length > 0) console.log(printed.join('\n'));
});

interface AFeature {
  name: string;
  ritualSite?: boolean;
  barrow?: boolean;
  monster: unknown;
  discovered: boolean;
  cleared: boolean;
  treasure: number;
}
interface AProvince {
  id: number;
  row: number;
  col: number;
  terrain: string;
  race: string;
  owner: number | null;
  features: AFeature[];
}
type AKind = 'ritualSite' | 'barrow';

/** A hand-made world of `cols` × `rows` land provinces of a people; `wild` lists those of the wild. */
function aHandMadeWorld(cols: number, rows: number, wild: readonly number[] = []) {
  const provinces: AProvince[] = Array.from({ length: cols * rows }, (_, id) => ({
    id,
    row: Math.floor(id / cols),
    col: id % cols,
    terrain: 'plain',
    race: wild.includes(id) ? 'Primal:Cave Troll' : 'Human',
    owner: null,
    features: [],
  }));
  return { cols, rows, provinces };
}
const holds = (p: { features: readonly unknown[] } | null | undefined, kind: AKind) =>
  !!p?.features.some((f) => !!(f as Record<string, unknown>)[kind]);
/** The provinces of `world` holding `kind`, by id. */
const holding = (world: { provinces: readonly (AProvince | null | undefined)[] }, kind: AKind) =>
  world.provinces.filter((p): p is AProvince => holds(p, kind)).map((p) => p.id);
/** The pairs of provinces of `kind` side by side. */
function touching(
  world: { cols: number; rows: number; provinces: readonly ({ id: number; row: number; col: number } | null)[] },
  ids: readonly number[],
) {
  const pairs: number[][] = [];
  for (const id of ids) {
    const p = world.provinces[id];
    if (!p) continue;
    for (const q of getNeighborsP(p, world.cols, world.rows, world.provinces))
      if (q.id > id && ids.includes(q.id)) pairs.push([id, q.id]);
  }
  return pairs;
}
/** The land provinces that could still take one of `kind`: no capital, none holding one, none beside one. */
function stillFree(
  world: {
    cols: number;
    rows: number;
    provinces: readonly ({
      id: number;
      row: number;
      col: number;
      terrain: string;
      features: readonly unknown[];
    } | null)[];
  },
  kind: AKind,
  capitals: readonly number[],
) {
  return world.provinces.filter(
    (p) =>
      !!p &&
      p.terrain !== 'sea' &&
      !capitals.includes(p.id) &&
      !holds(p, kind) &&
      !getNeighborsP(p, world.cols, world.rows, world.provinces).some((q) => holds(q, kind)),
  );
}

describe('the ritual sites placed on a hand-made map', () => {
  test('a wild province wins where the spread ties, whatever the dice (a ring of five: the map wraps east to west)', () => {
    for (const die of [0, 0.5, 0.999]) {
      const world = aHandMadeWorld(5, 1, [3]);
      expect(theRitualSitesPlaced(world, [{ alignment: 'Pagan', homeProvinceId: 0 }], () => die)).toBe(1);
      expect(holding(world, 'ritualSite')).toEqual([3]);
    }
  });
  test('the site already placed counts, and on every stream none lies in a capital, none beside another, and the share is placed or no province may take one', () => {
    for (let stream = 1; stream <= 10; stream++) {
      const world = aHandMadeWorld(6, 5, [1, 15, 28]);
      const capitals = [7, 22];
      world.provinces[8]?.features.push({
        name: 'Standing Stones',
        ritualSite: true,
        monster: null,
        discovered: false,
        cleared: false,
        treasure: 0,
      });
      const placed = theRitualSitesPlaced(
        world,
        [
          { alignment: 'Pagan', homeProvinceId: 7 },
          { alignment: 'Undead', homeProvinceId: 22 },
        ],
        kcRngStream(stream),
      );
      const sites = holding(world, 'ritualSite');
      expect(sites).toContain(8);
      expect(placed).toBe(sites.length - 1);
      expect(sites.filter((id) => capitals.includes(id))).toEqual([]);
      expect(touching(world, sites)).toEqual([]);
      const theShare = Math.round(30 * THE_RITUAL_SITES.theShareOfTheLandProvinces);
      // the share, or fewer only where no province may take one
      expect(sites.length).toBeLessThanOrEqual(theShare);
      expect(sites.length === theShare ? [] : stillFree(world, 'ritualSite', capitals).map((p) => p?.id)).toEqual([]);
    }
  });
  test('a world with no Pagan realm gains none, and draws no die', () => {
    const world = aHandMadeWorld(6, 5);
    let dice = 0;
    const placed = theRitualSitesPlaced(world, [{ alignment: 'Undead', homeProvinceId: 7 }], () => {
      dice++;
      return 0;
    });
    expect([placed, holding(world, 'ritualSite'), dice]).toEqual([0, [], 0]);
  });
});

describe('the barrows placed on a hand-made map', () => {
  test('on every stream: one within two hexes of the Undead capital, none in a capital, none beside another, and the share placed or no province may take one', () => {
    for (let stream = 1; stream <= 10; stream++) {
      const world = aHandMadeWorld(6, 5);
      const capitals = [14, 3];
      const placed = theBarrowsPlaced(
        world,
        [
          { alignment: 'Undead', homeProvinceId: 14 },
          { alignment: 'Pagan', homeProvinceId: 3 },
        ],
        kcRngStream(stream),
      );
      const barrows = holding(world, 'barrow');
      expect(placed).toBe(barrows.length);
      expect(barrows.filter((id) => capitals.includes(id))).toEqual([]);
      expect(touching(world, barrows)).toEqual([]);
      const home = world.provinces[14];
      if (!home) throw new Error('no capital');
      const one = getNeighborsP(home, 6, 5, world.provinces);
      const withinTwo = new Set(
        [...one, ...one.flatMap((p) => getNeighborsP(p, 6, 5, world.provinces))].map((p) => p.id),
      );
      expect(barrows.some((id) => id !== 14 && withinTwo.has(id))).toBe(true);
      const theShare = Math.round(30 * THE_BARROWS.theShareOfTheLandProvinces);
      // the share, or fewer only where no province may take one
      expect(barrows.length).toBeLessThanOrEqual(theShare);
      expect(barrows.length === theShare ? [] : stillFree(world, 'barrow', capitals).map((p) => p?.id)).toEqual([]);
    }
  });
});

describe('the two kinds are spread separately (R-503)', () => {
  test('a barrow may share a province with a ritual site, or stand beside one', () => {
    const realms = [
      { alignment: 'Pagan', homeProvinceId: 0 },
      { alignment: 'Undead', homeProvinceId: 4 },
    ];
    // a ring of five (the map wraps east to west): the site goes to the wild province, 2; the barrow near the Undead
    // capital, 4, to one of 3, 2 and 1 (the land one or two hexes off but the Pagan capital, 0), by the die
    const whereEachLies = (die: number) => {
      const world = aHandMadeWorld(5, 1, [2]);
      theRitualSitesPlaced(world, realms, () => die);
      theBarrowsPlaced(world, realms, () => die);
      return [holding(world, 'ritualSite'), holding(world, 'barrow')];
    };
    expect(whereEachLies(0)).toEqual([[2], [3]]);
    expect(whereEachLies(0.5)).toEqual([[2], [2]]);
  });
});

const THE_CREEDS = ['Pagan', 'Undead', 'Good', 'Neutral', 'Druidic', 'Evil'];
/** Realms, columns and rows. */
const SIZES = [
  [3, 10, 8],
  [4, 14, 10],
  [6, 20, 12],
] as const;

/** A world of `realms` bot realms from `seed`, realm 0 Pagan and realm 1 Undead. */
function aWorld(seed: number, realms: number, cols: number, rows: number): GameState {
  kcRng.seed(seed);
  const G: unknown = generateNewGame(
    generateBotSetups([], realms, 0).map((b, i) => ({
      ...b,
      alignment: THE_CREEDS[i] ?? 'Neutral',
      gamePlayerId: 'gp' + String(b.id),
      name: b.kingdomName,
    })),
    { cols, rows },
    999,
    { seaPct: 20 },
  );
  return JSON.parse(JSON.stringify(G)) as GameState;
}

describe('a new world with a Pagan and an Undead realm', () => {
  for (const [realms, cols, rows] of SIZES)
    for (const seed of [1, 2, 3, 4])
      test(`${String(realms)} realms on ${String(cols)}×${String(rows)}, seed ${String(seed)}: no two sites touch, nor two barrows; each holds its share where the map allows; the Pagan home borders a site and a barrow lies near the Undead capital`, () => {
        const G = aWorld(seed, realms, cols, rows);
        const world = G.world as unknown as {
          cols: number;
          rows: number;
          provinces: (AProvince | null)[];
        };
        const capitals = G.players.map((pl) => pl.homeProvinceId);
        const theLand = world.provinces.filter((p) => !!p && p.terrain !== 'sea').length;
        const sites = holding(world, 'ritualSite');
        const barrows = holding(world, 'barrow');
        expect(touching(world, sites)).toEqual([]);
        expect(touching(world, barrows)).toEqual([]);
        for (const [kind, ids, share] of [
          ['ritualSite', sites, THE_RITUAL_SITES.theShareOfTheLandProvinces],
          ['barrow', barrows, THE_BARROWS.theShareOfTheLandProvinces],
        ] as const) {
          const theShare = Math.round(theLand * share);
          // the share, or fewer only where no province may take one
          expect(ids.length).toBeLessThanOrEqual(theShare);
          expect(ids.length === theShare ? [] : stillFree(world, kind, capitals).map((p) => p?.id)).toEqual([]);
        }
        const near = (id: number, hexes: number) => {
          let ring = new Set([id]);
          const reached = new Set([id]);
          for (let h = 0; h < hexes; h++) {
            const next = new Set<number>();
            for (const r of ring) {
              const p = world.provinces[r];
              if (p)
                for (const q of getNeighborsP(p, cols, rows, world.provinces)) if (!reached.has(q.id)) next.add(q.id);
            }
            next.forEach((n) => reached.add(n));
            ring = next;
          }
          reached.delete(id);
          return reached;
        };
        const paganHome = G.players[0]?.homeProvinceId ?? -1,
          undeadHome = G.players[1]?.homeProvinceId ?? -1;
        expect(sites.some((id) => near(paganHome, 1).has(id))).toBe(true);
        expect(barrows.some((id) => near(undeadHome, 2).has(id))).toBe(true);
        const wild = sites.filter((id) => (world.provinces[id]?.race ?? '').startsWith('Primal')).length;
        printed.push(
          `${String(cols)}×${String(rows)} seed ${String(seed)}: land ${String(theLand)}, ritual sites ${String(sites.length)} (${String(wild)} wild), barrows ${String(barrows.length)}`,
        );
      });
});
