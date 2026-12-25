// The noise rule (tools/the-seeded-games-their-setup-and-their-figures/paired.ts): two runs compared game by game on
// the same seeds, ranges from resampling whole games with a fixed seed. Made-up per-game figures with a known answer.
// Level 1 (unit): a pure function.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// The noise rule on made-up per-game figures with known answers: identical runs, a shift in every game (clear), in one
// game of 40 (noise), in a quarter of them (clear, ranges hold it), too few cases, too few games (under 20: no figure
// gets a label, 12 games that all moved, the unchanged and the mean of statistics too, and 20 give the label the
// ranges earn; the overall answer counts none), a fixed resampling seed; the overall
// answer ignores slices and raises its bar with the number of statistics, calls set A against set B (unrelated games,
// the same rules) no meaningful change, measures their spread as worked out by hand, and still finds a real change
// through their noise. TypeScript, in `unit/`
import { describe, expect, test } from 'vitest';
import {
  chanceOf,
  compareRuns,
  compareTheMeanOfStatistics,
  meaningfulChanges,
  MIN_CASES,
  MIN_GAMES,
  theChange,
  type Change,
} from '../../tools/the-seeded-games-their-setup-and-their-figures/paired.ts';
import type { Stats } from '../../tools/the-seeded-games-their-setup-and-their-figures/stats.ts';

// 40 games: 'battles: attacker won' is won/fought with 10 battles a game, won varying 4–8 by game.
const won = (i: number) => 4 + ((i * 7) % 5);
const base: Stats[] = Array.from({ length: 40 }, (_, i) => ({
  'battles: attacker won': [won(i), 10],
  'battles: fought': [10, 1],
  'lairs: cleared | by grade: Legendary': [i % 2, 1],
}));
const get = (changes: Change[], key: string): Change => {
  const c = changes.find((x) => x.key === key);
  if (!c) throw new Error(`no ${key}`);
  return c;
};

describe('the noise rule, paired by seed', () => {
  test('identical runs: nothing changed, every range is zero', () => {
    const changes = compareRuns(base, structuredClone(base));
    for (const c of changes) {
      expect(c.diff).toBe(0);
      expect(c.z).toBe(0);
      expect(c.verdict === 'within the noise' || c.verdict === 'too few to tell').toBe(true);
    }
    expect(meaningfulChanges(changes)).toEqual([]);
  });

  test('every game one battle fewer won: a clear change of −10 points, however the games vary', () => {
    const head = base.map((g, i) => ({ ...g, 'battles: attacker won': [won(i) - 1, 10] as [number, number] }));
    const c = get(compareRuns(base, head), 'battles: attacker won');
    expect(c.diff).toBeCloseTo(-0.1, 10);
    expect(c.range99).toEqual([expect.closeTo(-0.1, 10), expect.closeTo(-0.1, 10)]);
    expect(c.verdict).toBe('clear change');
    expect(c.z).toBe(-Infinity);
  });

  test('one game of 40 a battle fewer won: within the noise', () => {
    const head = base.map((g, i) =>
      i === 3 ? { ...g, 'battles: attacker won': [won(i) - 1, 10] as [number, number] } : g,
    );
    const c = get(compareRuns(base, head), 'battles: attacker won');
    expect(c.diff).toBeCloseTo(-1 / 400, 10);
    expect(c.range95[0]).toBeLessThan(0);
    expect(c.range95[1]).toBe(0);
    expect(c.verdict).toBe('within the noise');
  });

  test('a change in a quarter of the games: caught, and the ranges hold the change', () => {
    const head = base.map((g, i) =>
      i % 4 === 0 ? { ...g, 'battles: attacker won': [won(i) - 2, 10] as [number, number] } : g,
    );
    const c = get(compareRuns(base, head), 'battles: attacker won');
    expect(c.diff).toBeCloseTo(-0.05, 10);
    expect(c.range95[0]).toBeLessThan(c.diff);
    expect(c.range95[1]).toBeGreaterThan(c.diff);
    expect(c.range99[0]).toBeLessThan(c.range95[0]); // the 99% range is the wider
    expect(c.range99[1]).toBeLessThan(0);
    expect(c.verdict).toBe('clear change');
  });

  test('too few cases to tell: under MIN_CASES in either run, in games enough', () => {
    // 40 games, and a figure only MIN_CASES - 1 of them have a case of
    const cleared =
      (sum: number) =>
      (g: Stats, i: number): Stats => ({
        ...g,
        'lairs: cleared': i < MIN_CASES - 1 ? [sum, 1] : [0, 0],
      });
    const few = base.map(cleared(1));
    const head = base.map(cleared(0));
    expect(get(compareRuns(few, head), 'lairs: cleared').cases).toEqual([MIN_CASES - 1, MIN_CASES - 1]);
    expect(get(compareRuns(few, head), 'lairs: cleared').verdict).toBe('too few to tell');
  });

  // A maintainer's answer: the ranges come from resampling whole games, and from a few games they are too narrow, so
  // a chance difference read "clear change" (the 12 games with a scripted realm). Under MIN_GAMES games, no label.
  describe('too few games to tell: under MIN_GAMES games, no figure gets a label', () => {
    const everyGameOneFewerWon = (games: Stats[]): Stats[] =>
      games.map((g, i) => ({ ...g, 'battles: attacker won': [won(i) - 1, 10] as [number, number] }));
    const of = (n: number) => base.slice(0, n);

    test('MIN_GAMES is 20', () => {
      expect(MIN_GAMES).toBe(20);
    });

    test('12 games, every one a battle fewer won, 120 cases: too few games to tell, with its figures still given', () => {
      const c = get(compareRuns(of(12), everyGameOneFewerWon(of(12))), 'battles: attacker won');
      expect(c.cases).toEqual([120, 120]);
      expect(c.diff).toBeCloseTo(-0.1, 10);
      expect(c.verdict).toBe('too few games to tell');
    });

    test('the edge: 19 games give no label, 20 give the label the ranges earn', () => {
      const at = (n: number) => get(compareRuns(of(n), everyGameOneFewerWon(of(n))), 'battles: attacker won').verdict;
      expect(at(MIN_GAMES - 1)).toBe('too few games to tell');
      expect(at(MIN_GAMES)).toBe('clear change');
    });

    test('every figure of the few games, the unchanged and the thin too: none reads a change or "within the noise"', () => {
      for (const c of compareRuns(of(12), everyGameOneFewerWon(of(12)))) {
        expect(c.verdict, c.key).toBe('too few games to tell');
      }
      for (const c of compareRuns(of(12), structuredClone(of(12))))
        expect(c.verdict, c.key).toBe('too few games to tell');
    });

    test('the overall answer counts none of them, and they do not raise its bar', () => {
      const few = compareRuns(of(12), everyGameOneFewerWon(of(12)));
      expect(get(few, 'battles: attacker won').z).toBe(-Infinity);
      expect(meaningfulChanges(few)).toEqual([]);
      // 2.7 standard errors passes a bar set for one figure, and not one set for two
      const told: Change = { ...get(few, 'battles: attacker won'), key: 'told', z: 2.7, verdict: 'clear change' };
      expect(meaningfulChanges([told, ...few]).map((c) => c.key)).toEqual(['told']);
    });

    test('the mean of several statistics is held to the same rule', () => {
      const games = (n: number, a: number): Stats[] => Array.from({ length: n }, () => ({ a: [a, 3], b: [0, 1] }));
      const at = (n: number) => compareTheMeanOfStatistics(games(n, 3), games(n, 0), ['a', 'b'], 'a and b').verdict;
      expect(at(MIN_GAMES - 1)).toBe('too few games to tell');
      expect(at(MIN_GAMES)).toBe('clear change');
    });
  });

  test('the same answer every time: the resampling seed is fixed', () => {
    const head = base.map((g, i) =>
      i % 3 ? g : { ...g, 'battles: attacker won': [won(i) + 1, 10] as [number, number] },
    );
    expect(compareRuns(base, head)).toEqual(compareRuns(base, head));
  });

  test('the runs must pair', () => {
    expect(() => compareRuns(base, base.slice(1))).toThrow(/differ in size/);
  });
});

describe("the chance alone, read from the verdict's own resampled changes", () => {
  /** `n` resampled changes, `atZero` of them 0 and the rest 0.1 in the direction `sign`. */
  const aSplit = (atZero: number, n: number, sign: 1 | -1) =>
    theChange(
      'x',
      0,
      sign * 0.1,
      Array.from({ length: n }, (_, i) => (i < atZero ? 0 : sign * 0.1)),
      [100, 100],
      40,
    );

  test('10 of 1,901 at zero: exactly 1 in 100, a clear change upward and, at the tie, a possible one downward', () => {
    expect([aSplit(10, 1901, 1).chance, aSplit(10, 1901, 1).verdict]).toEqual([0.01, 'clear change']);
    expect([aSplit(10, 1901, -1).chance, aSplit(10, 1901, -1).verdict]).toEqual([0.01, 'possible change']);
    expect([aSplit(11, 1901, 1).chance, aSplit(11, 1901, 1).verdict]).toEqual([21 / 1900, 'possible change']);
  });

  test('none at zero is 0; past 1 in 20 is within the noise; too few changes to read is 1', () => {
    expect(aSplit(0, 2000, -1).chance).toBe(0);
    expect([aSplit(51, 2000, 1).chance, aSplit(51, 2000, 1).verdict]).toEqual([101 / 1999, 'within the noise']);
    expect(theChange('x', 0, 0.1, [0.1], [100, 100], 40).chance).toBe(1);
  });
});

describe('the overall answer', () => {
  const change = (key: string, z: number): Change => ({
    key,
    base: 0,
    head: 0,
    diff: z,
    range95: [0, 0],
    range99: [0, 0],
    cases: [100, 100],
    z,
    chance: 0,
    verdict: 'clear change',
  });

  test('looks only at headline statistics, never slices', () => {
    expect(meaningfulChanges([change('battles: attacker won | by kind: pvp', 9)])).toEqual([]);
    expect(meaningfulChanges([change('battles: attacker won', 9)])).toHaveLength(1);
  });

  test('raises the bar with the number of headline statistics', () => {
    // One statistic: 1 in 100, about 2.58 standard errors. Thirty: 1 in 3,000, about 3.59.
    expect(meaningfulChanges([change('a', 2.7)])).toHaveLength(1);
    const thirty = Array.from({ length: 30 }, (_, i) => change('s' + String(i), i ? 0 : 3.4));
    expect(meaningfulChanges(thirty)).toEqual([]);
    expect(meaningfulChanges([...thirty.slice(1), change('s0', 3.7)])).toHaveLength(1);
  });

  // Set A against set B in the matrix: two runs whose games are unrelated (every game differs from the one
  // it is paired with) and whose rules are the same. Made up here, so the answer never hangs on the committed games'
  // luck: 48 games (the bot games' number, which the bar is set for), 30 headline statistics, each game's figures
  // spread widely; set B holds set A's own games paired out of order, the difference between the runs being known.
  const statistics = Array.from({ length: 30 }, (_, s) => 'statistic ' + String(s));
  const setA: Stats[] = Array.from({ length: 48 }, (_, i) =>
    Object.fromEntries(
      statistics.map((key, s): [string, [number, number]] => {
        const count = 6 + ((i * 5 + s * 3) % 9);
        return [key, [(i * 7 + s * 11) % (count + 1), count]];
      }),
    ),
  );
  const pairedOutOfOrder = (games: Stats[]) => games.map((_, i) => games[(i + 17) % games.length] ?? {});
  const withMore = (games: Stats[], more: (i: number) => number): Stats[] =>
    games.map((g, i) =>
      Object.fromEntries(
        Object.entries(g).map(([key, [sum, count]]): [string, [number, number]] => [key, [sum + more(i), count]]),
      ),
    );

  test('set A against set B, unrelated games and no difference in the rules: no meaningful change', () => {
    const setB = pairedOutOfOrder(setA);
    for (const [i, g] of setA.entries()) expect(setB[i], String(i)).not.toEqual(g);
    // the same games, so the same figure: nothing changed, however differently each pair played
    const changes = compareRuns(setA, setB);
    expect(changes.map((c) => c.diff)).toEqual(statistics.map(() => 0));
    expect(meaningfulChanges(changes)).toEqual([]);
    // and one game of 48 a case more in every statistic: a change chance alone could make, still none
    const changesByOne = compareRuns(
      setA,
      withMore(setB, (i) => (i === 5 ? 1 : 0)),
    );
    for (const c of changesByOne) {
      expect(c.diff, c.key).toBeGreaterThan(0);
      expect(c.verdict, c.key).toBe('within the noise');
    }
    expect(meaningfulChanges(changesByOne)).toEqual([]);
  });

  test("set A against set B, unrelated games: the rule's spread is the one worked out for unpaired games", () => {
    // How far chance alone moves a figure between unrelated games, worked out by hand: each game's share of the
    // difference, e = (head's sum − f·head's count) − (base's sum − f·base's count), and the spread √Σ(e − ē)² / Σcount.
    // The rule's spread from resampling (diff / z) must match it to a tenth: a rule that thinks unrelated games
    // closer than they are calls chance a change, one that thinks them further
    // apart misses real changes. Resampling 2,000 times lands within 4% of it here.
    const head = withMore(pairedOutOfOrder(setA), (i) => (i === 5 ? 1 : 0));
    for (const c of compareRuns(setA, head)) {
      const sumAndCount = (g: Stats | undefined): [number, number] => g?.[c.key] ?? [0, 0];
      const e = setA.map((g, i) => {
        const [hs, hc] = sumAndCount(head[i]);
        const [bs, bc] = sumAndCount(g);
        return hs - c.base * hc - (bs - c.base * bc);
      });
      const mean = e.reduce((t, x) => t + x, 0) / e.length;
      const count = setA.reduce((t, g) => t + sumAndCount(g)[1], 0);
      const workedOut = Math.sqrt(e.reduce((t, x) => t + (x - mean) ** 2, 0)) / count;
      expect(c.diff / c.z / workedOut, c.key).toBeGreaterThan(0.9);
      expect(c.diff / c.z / workedOut, c.key).toBeLessThan(1.1);
    }
  });

  test('set A against set B, unrelated games and every game four cases more: a meaningful change in each', () => {
    // the rule still finds a real change through the noise of unpaired games (each about 4.7 standard errors or more,
    // the bar for 30 being about 3.6)
    const changes = compareRuns(
      setA,
      withMore(pairedOutOfOrder(setA), () => 4),
    );
    expect(meaningfulChanges(changes).map((c) => c.key)).toEqual([...statistics].sort());
  });

  test('chance of a move this big, either way', () => {
    expect(chanceOf(0)).toBeCloseTo(1, 6);
    expect(chanceOf(1.959964)).toBeCloseTo(0.05, 5);
    expect(chanceOf(-2.575829)).toBeCloseTo(0.01, 5);
    expect(chanceOf(Infinity)).toBe(0);
  });
});
