// Home placement (the rulings R-018 and R-057): the stretch of the world's making that picks each king's home cell (its
// stage S1, src/engine/world/the-worlds-making/s01-the-capitals-placed-as-far-apart-as-the-map-allows.ts), run on its
// own many times on each map size, from 2 realms to 10. On every layout each king has a cell of their own, and no home
// is on the top or bottom row (both hold by construction: the eligible cells leave out the edge rows, and a cell taken
// is never offered again). It prints, for each size, the closest pair of capitals (least, mean and most over the runs),
// the pairs at that distance, the mean distance to a king's nearest neighbour, and the layouts closer than 4 hexes,
// then "ALL OK" or "FAIL: n layouts below the floor".
//
// And on fixed dice (a stream of its own from the seed 1, whatever KC_SEED is) each size's first layout is the one
// recorded below, cell for cell in the kings' order, and the die drawn next is the recorded one: so the placement
// gives the same homes and draws the same dice as when they were recorded. The balance matrix reaches no map of more
// than 6 realms; this does, in a tenth of a second. The record changes only in a pull request that means to change
// where the capitals go or which dice they draw, never with a refactor.
//
// A layout closer than 4 hexes fails its size's test (the floor is the maintainers' rule, item 1 of 27 September), once
// the size's line is in the printed table, so the table still shows how close it came.
//
// Level 1 (unit): the statements from the one declaring cellIdRC through the one declaring cellDistRC (the set-up, S0),
// and from eligibleCells through homeCells (S1), cut out of their stages' functions by their syntax tree
// (tests/lib/source.ts), with theOneMadeSure the stages share, and run as one function. Not lower: the layouts are
// computed. Not on a whole world: generateNewGame makes the whole map after the homes, and the runs (200 a size, or
// 1,000 under KC_FULL, in npm run test:full) would take minutes. The cut code draws its dice from a kcRng stream of its
// own (src/engine/rng.ts's kcRngStream), seeded from KC_SEED, so a run repeats from its seed.
import '../lib/the-whole-engine.ts';
import vm from 'node:vm';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { THE_CAPITALS } from '../../src/content/the-worlds-making-its-numbers-by-stage-the-sea-the-capitals-the-taxes-the-lairs-the-seas-the-homes-and-the-heroes.ts';
import { kcRngStream } from '../../src/engine/rng.ts';
import { sourceOf, statementsBetween } from '../lib/source.ts';
import { timeLimitForPropertyRuns } from '../lib/time-limits.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const RUNS = process.env['KC_FULL'] === '1' ? 1000 : 200;
/** Columns, rows and realms, a map size each. */
const SIZES: Readonly<Record<string, readonly [cols: number, rows: number, realms: number]>> = {
  p2: [8, 5, 2],
  p3: [8, 7, 3],
  p4: [9, 7, 4],
  p5: [12, 7, 5],
  p6: [15, 7, 6],
  p7: [16, 7, 7],
  p8: [17, 8, 8],
  p9: [16, 11, 9],
  p10: [16, 11, 10],
};
/** The floor the rulings set: 4 hexes, three empty provinces, between every pair of capitals. */
const THE_FLOOR = 4;
/** One layout of 10 realms on a 16×11 map takes about 12 ms on a slow computer; 75 ms each leaves room for a busy one. */
const A_LIMIT_FOR_A_SIZE = timeLimitForPropertyRuns(RUNS, 75).timeout;

interface ACell {
  readonly r: number;
  readonly c: number;
  readonly id: number;
}
/** What the cut-out stretch hands back: the home cells, and its distance between two cells. */
interface ThePlacement {
  readonly homeCells: readonly ACell[];
  readonly cellDistRC: (a: ACell, b: ACell) => number;
}

const isACell = (value: unknown): value is ACell =>
  typeof value === 'object' && value !== null && 'r' in value && 'c' in value && 'id' in value;
const isThePlacement = (value: unknown): value is ThePlacement =>
  typeof value === 'object' &&
  value !== null &&
  'homeCells' in value &&
  Array.isArray(value.homeCells) &&
  value.homeCells.every(isACell) &&
  'cellDistRC' in value &&
  typeof value.cellDistRC === 'function';

/** The stretch cut out of generateNewGame, as one function of the capitals' numbers (content's THE_CAPITALS, which it
 *  reads), the dice and the map's size (set up before the tests, so a fault in it fails the tests, not the file's
 *  collection). */
let placeTheHomes: (...args: unknown[]) => unknown = () => null;
beforeAll(() => {
  const theGridsHelpers = statementsBetween(
    'engine/world/the-worlds-making/s00-the-set-up-the-maps-grid-and-the-provinces-names.ts',
    'theSetUpTheMapsGridAndTheProvincesNames',
    'cellIdRC',
    'cellDistRC',
  );
  const thePlacement = statementsBetween(
    'engine/world/the-worlds-making/s01-the-capitals-placed-as-far-apart-as-the-map-allows.ts',
    'theCapitalsPlacedAsFarApartAsTheMapAllows',
    'eligibleCells',
    'homeCells',
  );
  // the placement's check of each cell and layout it has made sure of, a function the stages share
  const theOneMadeSure = sourceOf(
    'engine/world/the-worlds-making/what-every-stage-shares-the-shapes-it-hands-on-and-its-two-checks.ts',
    ['theOneMadeSure'],
  );
  const compiled = vm.compileFunction(
    `const setupPlayers=new Array(nPlayers).fill(0).map((_,i)=>({id:i}));
${theOneMadeSure}
${theGridsHelpers}
${thePlacement}
return {homeCells,homeMin,cellDistRC};`,
    ['THE_CAPITALS', 'kcRng', 'cols', 'rows', 'nPlayers'],
  );
  placeTheHomes = (...args) => Reflect.apply(compiled, undefined, [THE_CAPITALS, ...args]);
});
const kcRng = kcRngStream(SEED);

/** The homes of one layout of `realms` kings on a `cols`×`rows` map. */
function aLayout(cols: number, rows: number, realms: number): ThePlacement {
  const placed = placeTheHomes(kcRng, cols, rows, realms);
  if (!isThePlacement(placed)) throw new Error('the cut-out stretch handed back no home cells');
  return placed;
}

const average = (values: readonly number[]) => (values.reduce((s, x) => s + x, 0) / values.length).toFixed(2);
const theTable: string[] = [
  'map      cols x rows  realms  runs  minDist: min/avg/max   pairsAtMin avg   nnAvg   <4 fails  t/run(ms)',
];
let belowTheFloor = 0;

afterAll(() => {
  theTable.push(
    belowTheFloor === 0
      ? 'ALL OK — every layout keeps >=4 hexes (3 empty provinces) between every pair of capitals'
      : `FAIL: ${String(belowTheFloor)} layouts below the floor`,
  );
  console.log(theTable.join('\n'));
});

describe.each(Object.entries(SIZES))('%s', (size, [cols, rows, realms]) => {
  test(
    `${String(RUNS)} layouts of ${String(realms)} realms on a ${String(cols)}×${String(rows)} map: each king a cell of their own, none on an edge row, no two closer than ${String(THE_FLOOR)} hexes`,
    () => {
      const closest: number[] = [],
        nearestMean: number[] = [],
        pairsAtTheClosest: number[] = [];
      let bad = 0;
      const t0 = performance.now();
      for (let i = 0; i < RUNS; i++) {
        const { homeCells, cellDistRC } = aLayout(cols, rows, realms);
        let least = Infinity,
          pairs = 0;
        const nearest = new Array<number>(realms).fill(Infinity);
        for (let a = 0; a < realms; a++)
          for (let b = a + 1; b < realms; b++) {
            const cellA = homeCells[a],
              cellB = homeCells[b];
            if (!cellA || !cellB) throw new Error(`layout ${String(i)}: fewer than ${String(realms)} homes`);
            const d = cellDistRC(cellA, cellB);
            nearest[a] = Math.min(nearest[a] ?? Infinity, d);
            nearest[b] = Math.min(nearest[b] ?? Infinity, d);
            if (d < least) {
              least = d;
              pairs = 1;
            } else if (d === least) pairs++;
          }
        closest.push(least);
        pairsAtTheClosest.push(pairs);
        nearestMean.push(nearest.reduce((s, x) => s + x, 0) / realms);
        if (least < THE_FLOOR) bad++;
        expect(new Set(homeCells.map((h) => h.id)).size, `layout ${String(i)}: a duplicate home cell`).toBe(realms);
        expect(
          homeCells.filter((h) => h.r < 1 || h.r > rows - 2),
          `layout ${String(i)}: a home on an edge row`,
        ).toEqual([]);
      }
      const msARun = (performance.now() - t0) / RUNS;
      belowTheFloor += bad;
      theTable.push(
        `${size.padEnd(8)} ${String(cols).padStart(4)} x ${String(rows).padStart(2)}  ${String(realms).padStart(6)} ${String(RUNS).padStart(5)}   ${String(Math.min(...closest))}/${average(closest)}/${String(Math.max(...closest))}          ${average(pairsAtTheClosest).padStart(6)}        ${average(nearestMean).padStart(5)}   ${String(bad).padStart(6)}   ${msARun.toFixed(1)}`,
      );
      expect(bad, `${size}: layouts with two capitals closer than ${String(THE_FLOOR)} hexes`).toBe(0);
    },
    A_LIMIT_FOR_A_SIZE,
  );
});

/** Each size's first layout on the dice of the seed 1 (its homes as "row,column", in the kings' order), and the die
 *  drawn after it. */
const THE_LAYOUTS_RECORDED: Readonly<Record<string, readonly [homes: string, theNextDie: number]>> = {
  p2: ['1,1 2,5', 0.12508239271119237],
  p3: ['5,1 1,2 1,6', 0.7725736438296735],
  p4: ['1,4 5,5 1,0 5,1', 0.26855764468200505],
  p5: ['1,8 5,1 5,6 1,4 1,0', 0.7567610759288073],
  p6: ['5,0 1,5 1,0 5,10 5,5 1,10', 0.039156483486294746],
  p7: ['1,11 1,1 5,0 5,8 1,6 5,4 5,12', 0.2908213383052498],
  p8: ['1,14 6,5 6,10 6,14 1,1 1,5 1,9 6,1', 0.6001975901890546],
  p9: ['5,2 9,8 1,8 9,2 9,13 1,13 5,7 5,13 1,2', 0.06108875572681427],
  p10: ['1,4 9,10 9,2 1,12 1,8 9,6 6,14 5,3 5,9 1,0', 0.9181597232818604],
};

describe('on fixed dice, the homes and the dice drawn are the ones recorded', () => {
  test.each(Object.entries(SIZES))('%s', (size, [cols, rows, realms]) => {
    const theDice = kcRngStream(1);
    const placed = placeTheHomes(theDice, cols, rows, realms);
    if (!isThePlacement(placed)) throw new Error('the cut-out stretch handed back no home cells');
    const homes = placed.homeCells.map((h) => `${String(h.r)},${String(h.c)}`).join(' ');
    expect([homes, theDice()]).toEqual(THE_LAYOUTS_RECORDED[size]);
  });
});
