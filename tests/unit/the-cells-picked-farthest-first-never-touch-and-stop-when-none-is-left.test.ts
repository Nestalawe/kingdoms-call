// The cells picked farthest first (batch E item 18, R-253, R-501, R-502): the one rule that spreads the wild country,
// the ritual sites and the barrows. Each pick is the cell, of those that may take one, farthest in steps from every
// cell of the kind placed so far; of the equally far, a preferred one wins, else the first in the order dealt; it stops
// when as many are picked as wanted or when no cell may take one.
//   - on a line of cells, with exact picks: the first dealt, then the far end, then the middle; the steps counted from
//     the cells placed before it starts; a preferred cell winning a tie it would lose by the order dealt; and stopping
//     short when every cell left touches a pick;
//   - on a hand-made hex map (8×6, every cell land), each of 40 orders the dice could deal (a seeded shuffle, the same
//     every run): no two picks touch, each pick is as far as any cell that might have taken it, and it stops only when
//     no cell may take one;
//   - the dice's dealing: a shuffle of a copy, one die a cell but the first.
// Level 1 (unit): the function called directly on plain values. Not lower: it is behaviour, not a shape.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { kcRngStream } from '../../src/engine/rng.ts';
import { getNeighborsP } from '../../src/engine/world/map-helpers.ts';
import {
  theCellsDealtByTheDice,
  theCellsPickedFarthestFirst,
} from '../../src/engine/world/the-cells-picked-farthest-first-none-beside-another-of-its-kind.ts';

/** A line of `n` cells, 0 to n - 1, each beside the next. */
const aLine = (n: number) => ({
  cellCount: n,
  neighboursOf: (id: number) => [id - 1, id + 1].filter((c) => c >= 0 && c < n),
});
const ids = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Picks on `map`, none beside another pick. */
function picksApart(
  map: { cellCount: number; neighboursOf: (id: number) => readonly number[] },
  candidates: readonly number[],
  wanted: number,
  more: { alreadyPlaced?: readonly number[]; isPreferred?: (id: number) => boolean } = {},
): number[] {
  const taken = new Set<number>(more.alreadyPlaced ?? []);
  return theCellsPickedFarthestFirst({
    ...map,
    candidates,
    wanted,
    alreadyPlaced: more.alreadyPlaced,
    isPreferred: more.isPreferred,
    mayTake: (id) => !taken.has(id) && !map.neighboursOf(id).some((n) => taken.has(n)),
    onPick: (id) => taken.add(id),
  });
}

describe('on a line of cells', () => {
  test('the first dealt, then the far end, then the middle (the first dealt of the two equally far)', () => {
    expect(picksApart(aLine(10), ids(10), 3)).toEqual([0, 9, 4]);
  });
  test('the steps are counted from the cells placed before it starts', () => {
    expect(picksApart(aLine(7), ids(7), 1, { alreadyPlaced: [0] })).toEqual([6]);
  });
  test('of two equally far, a preferred cell wins over the first dealt', () => {
    expect(picksApart(aLine(9), [0, 8], 1, { alreadyPlaced: [4] })).toEqual([0]);
    expect(picksApart(aLine(9), [0, 8], 1, { alreadyPlaced: [4], isPreferred: (id) => id === 8 })).toEqual([8]);
  });
  test('a nearer preferred cell never wins over a farther one', () => {
    expect(picksApart(aLine(9), [7, 0], 1, { alreadyPlaced: [4], isPreferred: (id) => id === 7 })).toEqual([0]);
  });
  test('it stops short when every cell left touches a pick', () => {
    expect(picksApart(aLine(5), ids(5), 5)).toEqual([0, 4, 2]);
  });
});

describe('on a hand-made hex map, 8×6, every cell land', () => {
  const cols = 8,
    rows = 6;
  const cells = ids(cols * rows).map((id) => ({ id, row: Math.floor(id / cols), col: id % cols }));
  const neighboursOf = (id: number) => {
    const c = cells[id];
    return c ? getNeighborsP(c, cols, rows, cells).map((q) => q.id) : [];
  };
  /** The steps from every cell of `from` to each cell (across the map). */
  const stepsFrom = (from: readonly number[]) => {
    const steps = new Array<number>(cols * rows).fill(Infinity);
    let front = [...from];
    front.forEach((id) => (steps[id] = 0));
    for (let s = 1; front.length > 0; s++) {
      const next: number[] = [];
      for (const id of front)
        for (const n of neighboursOf(id))
          if ((steps[n] ?? 0) > s) {
            steps[n] = s;
            next.push(n);
          }
      front = next;
    }
    return steps;
  };
  test('in each of 40 orders the dice could deal: no two picks touch, each is the farthest, and it stops only when none may take one', () => {
    for (let order = 1; order <= 40; order++) {
      const dealt = theCellsDealtByTheDice(ids(cols * rows), kcRngStream(order));
      const taken: number[] = [];
      const mayTake = (id: number) => !taken.includes(id) && !neighboursOf(id).some((n) => taken.includes(n));
      // each pick's steps from those before it, and the most of any cell that might have taken it
      const itsStepsAndTheMost: number[][] = [];
      const picked = theCellsPickedFarthestFirst({
        cellCount: cols * rows,
        neighboursOf,
        candidates: dealt,
        wanted: cols * rows,
        mayTake,
        onPick: (id) => {
          const steps = stepsFrom(taken);
          itsStepsAndTheMost.push([steps[id] ?? 0, Math.max(...dealt.filter(mayTake).map((c) => steps[c] ?? 0))]);
          taken.push(id);
        },
      });
      expect(picked).toEqual(taken);
      expect(itsStepsAndTheMost.filter(([its, most]) => its !== most)).toEqual([]);
      for (const id of picked) expect(neighboursOf(id).filter((n) => picked.includes(n))).toEqual([]);
      expect(dealt.filter(mayTake)).toEqual([]);
    }
  });
});

test("the dice's dealing is a shuffle of a copy, one die a cell but the first", () => {
  const cells = ids(6);
  let dice = 0;
  const dealt = theCellsDealtByTheDice(cells, () => {
    dice++;
    return 0;
  });
  expect([...dealt].sort((a, b) => a - b)).toEqual(cells);
  expect(cells).toEqual(ids(6));
  expect(dice).toBe(5);
  // a die of 0 each time swaps each cell, from the last, with the first: [1, 2, 3, 4, 5, 0]
  expect(dealt).toEqual([1, 2, 3, 4, 5, 0]);
});
