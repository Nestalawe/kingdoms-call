// ── THE CELLS PICKED FARTHEST FIRST (R-253, batch E item 18: R-501, R-502) ────
// The one rule that spreads a kind of place across a new world's map as evenly as it allows: each pick in turn is the
// cell, of those that may take one now, farthest in steps (across land and sea) from every cell of the kind placed so
// far; of the equally far, a preferred one wins over one that isn't, and else the first in the order the cells are
// handed in (the order the dice dealt them). Picking stops when as many are picked as are wanted, or when no cell may
// take one ("where the map allows"). What may take one is the caller's: the wild country's pass (S3) asks that a wild
// cell touch none of its own kind and that a home's ring hold at most one; the ritual sites and the barrows ask that a
// cell touch none of its own kind and not be a capital. It draws no die: the caller deals the cells' order.

/** What the picking reads. */
export interface WhatThePickingFarthestFirstReads {
  /** The cells of the map, ids 0 to cellCount - 1 (a province's id is its cell's). */
  readonly cellCount: number;
  /** The cells beside a cell, land and sea. */
  readonly neighboursOf: (id: number) => readonly number[];
  /** The cells it may pick from, in the order the dice dealt them: of the equally far, the first wins. */
  readonly candidates: readonly number[];
  /** The cells of the kind placed before it starts: the steps are counted from them too. */
  readonly alreadyPlaced?: readonly number[] | undefined;
  /** How many to pick, at most. */
  readonly wanted: number;
  /** Whether a cell may take one now (asked again after each pick). */
  readonly mayTake: (id: number) => boolean;
  /** Of two equally far, whether this one wins over one that isn't preferred; none given: no cell is. */
  readonly isPreferred?: ((id: number) => boolean) | undefined;
  /** Each pick, as it is made, before the next is looked for. */
  readonly onPick: (id: number) => void;
}

/** The cells in an order the dice deal (a Fisher-Yates shuffle of a copy, one die for each cell but the first). */
export function theCellsDealtByTheDice(cells: readonly number[], dice: () => number): number[] {
  const dealt = [...cells];
  for (let i = dealt.length - 1; i > 0; i--) {
    const j = Math.floor(dice() * (i + 1));
    const here = dealt[i],
      there = dealt[j];
    if (here === undefined || there === undefined) continue;
    dealt[i] = there;
    dealt[j] = here;
  }
  return dealt;
}

/** Picks the cells farthest first, calling `onPick` with each; returns them in the order picked. */
export function theCellsPickedFarthestFirst({
  cellCount,
  neighboursOf,
  candidates,
  alreadyPlaced = [],
  wanted,
  mayTake,
  isPreferred = () => false,
  onPick,
}: WhatThePickingFarthestFirstReads): number[] {
  const stepsToTheNearest = new Array<number>(cellCount).fill(Infinity);
  // the steps from a cell of the kind, across land and sea, wherever they are fewer than before
  const countTheStepsFrom = (from: number): void => {
    stepsToTheNearest[from] = 0;
    let front = [from],
      steps = 0;
    while (front.length > 0) {
      steps++;
      const next: number[] = [];
      for (const id of front)
        for (const n of neighboursOf(id))
          if (steps < (stepsToTheNearest[n] ?? Infinity)) {
            stepsToTheNearest[n] = steps;
            next.push(n);
          }
      front = next;
    }
  };
  alreadyPlaced.forEach(countTheStepsFrom);
  const picked: number[] = [];
  const isPicked = new Set<number>();
  while (picked.length < wanted) {
    let farthest: number | undefined,
      itsSteps = -Infinity;
    for (const id of candidates) {
      if (isPicked.has(id) || !mayTake(id)) continue;
      const steps = stepsToTheNearest[id] ?? Infinity;
      if (
        steps > itsSteps ||
        (steps === itsSteps && farthest !== undefined && isPreferred(id) && !isPreferred(farthest))
      ) {
        farthest = id;
        itsSteps = steps;
      }
    }
    if (farthest === undefined) break; // no cell may take one: the rest are not placed
    picked.push(farthest);
    isPicked.add(farthest);
    onPick(farthest);
    countTheStepsFrom(farthest);
  }
  return picked;
}
