// The noise rule: compare two runs of the matrix game by game on the same seeds. A rule change
// touches only some games and leaves the others identical, so pairing sees a small change that two separate seed sets
// would bury in noise. For each statistic, the change and its range come from resampling whole games, 2,000 times,
// with a fixed resampling seed so the verdict repeats.
// - "clear change": the 99% range leaves out zero (chance alone would do this less than 1 time in 100);
// - "possible change": only the 95% range does;
// - "within the noise": neither does;
// - "too few to tell": too few cases to say (a thin slice: try a scenario);
// - "too few games to tell": under 20 games compared, whatever the cases. A range from resampling a few games is too
//   narrow, so a chance difference would read as a change (the 12 games with a scripted realm): no figure of theirs
//   gets a label.
//
// Many statistics are compared at once, so a few will look like a change by chance alone: of about 100, one at 99%
// and five at 95%. The overall answer (meaningfulChanges) therefore looks only at the bot games' headline statistics
// (no slices; the 12 scripted games are reported apart), and holds each to a stricter bar: with m of them, chance
// alone would move any one that far less than 1 time in 100·m, so it flags none of them by chance 99 times in 100.
import { baseOf, valueOf, type Stats } from './stats.ts';

export const RESAMPLES = 2000;
export const RESAMPLE_SEED = 20261016;
/** Fewer cases than this, in either run, is too few to tell. */
export const MIN_CASES = 20;
/** Fewer games than this compared, and no figure of theirs gets a label: too few games to tell (a maintainer's
 *  answer). */
export const MIN_GAMES = 20;

export type Verdict =
  'clear change' | 'possible change' | 'within the noise' | 'too few to tell' | 'too few games to tell';
/** No answer either way: too few cases, or too few games. */
export const toldNothing = (verdict: Verdict): boolean =>
  verdict === 'too few to tell' || verdict === 'too few games to tell';

export interface Change {
  key: string;
  base: number;
  head: number;
  /** head − base */
  diff: number;
  range95: [number, number];
  range99: [number, number];
  /** The cases behind the figure (the count summed over the games), in each run. */
  cases: [number, number];
  /** The change in standard errors (the spread of the resampled changes); 0 when nothing changed. */
  z: number;
  /** How often chance alone would move the figure this far, read from the same resampled changes as the verdict: the
   *  smallest share, split between the two tails, whose range leaves out zero. So a "clear change" has 0.01 or less, a
   *  "possible change" 0.05 or less and from 0.01, and one within the noise 0.05 or more. 0 when no resampled change
   *  reaches zero. */
  chance: number;
  verdict: Verdict;
}

/** mulberry32: a small seeded generator, so the verdict repeats (and the tuning tool's search). */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A statistic's [sum, count] in each game, read once: the resampling sums them thousands of times (the bots'
 *  statistics' hundreds of slices would make a look-up a game and a draw too slow). */
interface OneStatisticGameByGame {
  sums: Float64Array;
  counts: Float64Array;
}
const gameByGame = (games: Stats[], key: string): OneStatisticGameByGame => {
  const sums = new Float64Array(games.length);
  const counts = new Float64Array(games.length);
  games.forEach((g, i) => {
    const [s, c] = valueOf(g, key);
    sums[i] = s;
    counts[i] = c;
  });
  return { sums, counts };
};

const figure = ({ sums, counts }: OneStatisticGameByGame, pick: readonly number[]): number => {
  let sum = 0;
  let count = 0;
  for (const i of pick) {
    if (i >= sums.length) continue;
    sum += sums[i] ?? 0;
    count += counts[i] ?? 0;
  }
  return count ? sum / count : NaN;
};

const quantile = (sorted: number[], q: number): number => sorted[Math.round(q * (sorted.length - 1))] ?? NaN;

/** The resampled sets of games (RESAMPLES of them, n games each, drawn with replacement), the same on every call: drawn
 *  once a size and kept, since every figure of a run resamples the same games (the competence bar's dozens of ranges
 *  drew them again each time). Read only. */
const theResamplesBySize = new Map<number, readonly (readonly number[])[]>();
function resamples(n: number): readonly (readonly number[])[] {
  const kept = theResamplesBySize.get(n);
  if (kept) return kept;
  const rnd = seeded(RESAMPLE_SEED);
  const all = [...Array(n).keys()];
  const drawn = Array.from({ length: RESAMPLES }, () => all.map(() => Math.floor(rnd() * n)));
  theResamplesBySize.set(n, drawn);
  return drawn;
}

/** One run's figure for `key` over its games, with the 95% range of the figure itself from resampling the games, and
 *  the cases behind it: how sure one side's figure is, apart from any comparison (a named scenario quotes both). */
export function figureRange(games: Stats[], key: string): { value: number; range95: [number, number]; cases: number } {
  const { value, range, cases } = theRangeOfAFigure(games, key, 0.95);
  return { value, range95: range, cases };
}

/** The change from the base's figure `b` to the head's `hd` over `games` games, judged from the resampled changes
 *  `diffs` (exported for its test: a known split of resampled changes pins the verdict and the chance together). */
export function theChange(
  key: string,
  b: number,
  hd: number,
  unsortedDiffs: number[],
  cases: [number, number],
  games: number,
): Change {
  const diffs = unsortedDiffs.filter((d) => Number.isFinite(d)).sort((x, y) => x - y);
  const range95: [number, number] = [quantile(diffs, 0.025), quantile(diffs, 0.975)];
  const range99: [number, number] = [quantile(diffs, 0.005), quantile(diffs, 0.995)];
  const leavesOutZero = ([lo, hi]: [number, number]) => lo > 0 || hi < 0;
  const verdict: Verdict =
    games < MIN_GAMES
      ? 'too few games to tell'
      : Math.min(...cases) < MIN_CASES || diffs.length < RESAMPLES * 0.9
        ? 'too few to tell'
        : leavesOutZero(range99)
          ? 'clear change'
          : leavesOutZero(range95)
            ? 'possible change'
            : 'within the noise';
  const mean = diffs.reduce((t, d) => t + d, 0) / (diffs.length || 1);
  const se = Math.sqrt(diffs.reduce((t, d) => t + (d - mean) ** 2, 0) / Math.max(1, diffs.length - 1));
  const diff = hd - b;
  // A spread of rounding error only (every game moved alike) counts as none.
  const z =
    diff === 0 || !Number.isFinite(diff) ? 0 : se > 1e-9 * Math.abs(diff) ? diff / se : Math.sign(diff) * Infinity;
  return { key, base: b, head: hd, diff, range95, range99, cases, z, chance: theChanceAlone(diffs), verdict };
}

/** The smallest share s whose range, from `quantile`'s s/2 to its 1 − s/2 of the sorted resampled changes, leaves out
 *  zero. With c of the n changes at zero or below, the low end is above zero once round(s/2 · (n − 1)) reaches c, that
 *  is once s reaches 2(c − 0.5)/(n − 1); the high end likewise with the changes at zero or above. So the share agrees
 *  with theChange's verdict at 99% and at 95% exactly (at a tie, it is the verdict's own share). */
function theChanceAlone(sortedDiffs: readonly number[]): number {
  const n = sortedDiffs.length;
  if (n < 2) return 1;
  const atOrBelow = sortedDiffs.filter((d) => d <= 0).length;
  const atOrAbove = sortedDiffs.filter((d) => d >= 0).length;
  return Math.min(1, Math.max(0, (2 * (Math.min(atOrBelow, atOrAbove) - 0.5)) / (n - 1)));
}

const theCasesOf = (games: Stats[], key: string): number => games.reduce((t, g) => t + valueOf(g, key)[1], 0);

/** Every statistic either run has, compared game by game: base[i] and head[i] are the same game (same seed). */
export function compareRuns(base: Stats[], head: Stats[]): Change[] {
  if (base.length !== head.length)
    throw new Error(`paired runs differ in size: ${String(base.length)} and ${String(head.length)}`);
  const n = base.length;
  const all = [...Array(n).keys()];
  const keys = [...new Set([...base, ...head].flatMap((g) => Object.keys(g)))].sort();
  // The same resampled games for every statistic.
  const picks = resamples(n);
  return keys.map((key) => {
    const cases: [number, number] = [theCasesOf(base, key), theCasesOf(head, key)];
    const [ofTheBase, ofTheHead] = [gameByGame(base, key), gameByGame(head, key)];
    const diffs = picks.map((p) => figure(ofTheHead, p) - figure(ofTheBase, p));
    return theChange(key, figure(ofTheBase, all), figure(ofTheHead, all), diffs, cases, n);
  });
}

/** The mean of several statistics' figures (each its own sum over its count; one with no cases left out), compared
 *  game by game as compareRuns compares one statistic, on the same resampled games: the seven alignments' mean of a
 *  figure, say, where each alignment counts alike however many cases it has. Named `key`; its cases are the
 *  statistics' cases summed. */
export function compareTheMeanOfStatistics(base: Stats[], head: Stats[], keys: readonly string[], key: string): Change {
  if (base.length !== head.length)
    throw new Error(`paired runs differ in size: ${String(base.length)} and ${String(head.length)}`);
  const all = [...Array(base.length).keys()];
  const ofTheBase = keys.map((k) => gameByGame(base, k));
  const ofTheHead = keys.map((k) => gameByGame(head, k));
  const theMean = (of: OneStatisticGameByGame[], pick: readonly number[]): number => {
    const figures = of.map((s) => figure(s, pick)).filter((v) => Number.isFinite(v));
    return figures.length ? figures.reduce((t, v) => t + v, 0) / figures.length : NaN;
  };
  const diffs = resamples(base.length).map((p) => theMean(ofTheHead, p) - theMean(ofTheBase, p));
  const cases: [number, number] = [0, 0];
  for (const k of keys) {
    cases[0] += theCasesOf(base, k);
    cases[1] += theCasesOf(head, k);
  }
  return theChange(key, theMean(ofTheBase, all), theMean(ofTheHead, all), diffs, cases, base.length);
}

/** One run's figure for `key` less the mean of the figures of `keys` (each its own sum over its count; one with no
 *  cases left out), with its range at `sure` (0.99: the middle 99% of the resampled figures) from resampling the games
 *  (the competence bar: an alignment's win share less the seven alignments' average, in one version's games). */
export function theRangeOfAFigureLessTheMeanOfFigures(
  games: Stats[],
  key: string,
  keys: readonly string[],
  sure: number,
): { value: number; range: [number, number]; cases: number } {
  const cases = theCasesOf(games, key);
  if (!cases) return { value: NaN, range: [NaN, NaN], cases };
  const one = gameByGame(games, key);
  const all = keys.map((k) => gameByGame(games, k));
  const lessTheMean = (pick: readonly number[]): number => {
    const figures = all.map((s) => figure(s, pick)).filter((v) => Number.isFinite(v));
    return figures.length ? figure(one, pick) - figures.reduce((t, v) => t + v, 0) / figures.length : NaN;
  };
  const values = resamples(games.length)
    .map(lessTheMean)
    .filter((v) => Number.isFinite(v))
    .sort((x, y) => x - y);
  return {
    value: lessTheMean([...games.keys()]),
    range: [quantile(values, (1 - sure) / 2), quantile(values, 1 - (1 - sure) / 2)],
    cases,
  };
}

/** One run's figure for `key` with its range at `sure` (0.99: the middle 99% of the resampled figures) from resampling
 *  the games (figureRange's at 95%; the competence bar: an ability's share of its alignment's games against its bar,
 *  at 99%). */
export function theRangeOfAFigure(
  games: Stats[],
  key: string,
  sure: number,
): { value: number; range: [number, number]; cases: number } {
  const cases = theCasesOf(games, key);
  const one = gameByGame(games, key);
  const values = resamples(games.length)
    .map((pick) => figure(one, pick))
    .filter((v) => Number.isFinite(v))
    .sort((x, y) => x - y);
  return {
    value: figure(one, [...games.keys()]),
    range: [quantile(values, (1 - sure) / 2), quantile(values, 1 - (1 - sure) / 2)],
    cases,
  };
}

/** erfc(x) for x ≥ 0 (Abramowitz and Stegun 7.1.26: within 1.5e-7). */
function erfc(x: number): number {
  const t = 1 / (1 + 0.3275911 * x);
  const poly = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  return poly * Math.exp(-x * x);
}
/** How often chance alone would move a figure this many standard errors or more, either way. */
export const chanceOf = (z: number): number => (Number.isFinite(z) ? erfc(Math.abs(z) / Math.SQRT2) : 0);

/** The headline statistics (no slices) that moved beyond the noise once the bar is raised for their number: empty
 *  means "no meaningful change". Give it the bot games' changes. */
export function meaningfulChanges(changes: Change[]): Change[] {
  const headline = changes.filter((c) => baseOf(c.key) === c.key && !toldNothing(c.verdict));
  const bar = 0.01 / Math.max(1, headline.length);
  return headline.filter((c) => chanceOf(c.z) < bar);
}
