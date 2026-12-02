// The league's report (B-17af: tools/balance/the-leagues-report-each-figure-judged-better-no-different-or-worse.ts):
// each version's figures by alignment and mode (the win share, the Reckoning's score, still in the game and holding
// land at turns 10 and 20, each ability's use), and the seven alignments' average, each judged by the noise rule
// paired deal by deal; the answer first, in game terms; the share of games with no winner beside every win share.
// Level 1 (unit): the report is a pure function of the league's results, so made-up results with a known answer pin
// it; a verdict on real league games hangs on the seeds, so no test asserts one (balance-paired.test.ts's rule). The
// mean of several statistics judged as one is paired.ts's, pinned here on the same made-up figures.
import { describe, expect, test } from 'vitest';
import { ALIGNMENTS } from '../../tools/balance/matrix.ts';
import { compareTheMeanOfStatistics } from '../../tools/balance/paired.ts';
import type { Stats } from '../../tools/balance/stats.ts';
import type {
  ABotVersion,
  ALeagueGamesResult,
} from '../../tools/balance/the-league-an-old-and-a-new-bot-version-played-seat-for-seat.ts';
import {
  THE_ALIGNMENTS_AVERAGE,
  theLeaguesReport,
  theLeaguesReportInMarkdown,
  type AJudgedFigure,
} from '../../tools/balance/the-leagues-report-each-figure-judged-better-no-different-or-worse.ts';

const WON = 'bots: won the game';
const SCORE = "bots: the Reckoning's score";

/** One version's figures in one game: each alignment's realm won or not, in the game's mode. */
function aVersionsFigures(won: Readonly<Record<string, number>>, mode: 'normal' | 'hostile'): Stats {
  const s: Stats = {};
  for (const alignment of ALIGNMENTS) {
    const w = won[alignment] ?? 0;
    s[`${WON} | by alignment: ${alignment}`] = [w, 1];
    s[`${WON} | by alignment and mode: ${alignment}, ${mode}`] = [w, 1];
    s[`${SCORE} | by alignment: ${alignment}`] = [10, 1];
    s[`${SCORE} | by alignment and mode: ${alignment}, ${mode}`] = [10, 1];
  }
  return s;
}

/** 40 made-up deals, two games each: the new Good realms win in half the deals' games, the old in one deal in ten;
 *  the Evil realms the other way round; every other alignment the same on both sides. One game in four in each mode (a
 *  mirrored game in every other deal) never ends. */
function theMadeUpLeague(): ALeagueGamesResult[] {
  const results: ALeagueGamesResult[] = [];
  for (let d = 0; d < 40; d++)
    for (const side of ['as dealt', 'mirrored'] as const) {
      const mode = d % 2 === 0 ? 'normal' : 'hostile';
      const theNewWins = d % 10 < 5 ? 1 : 0;
      const theOldWins = d % 10 < 1 ? 1 : 0;
      const stats: Record<ABotVersion, Stats> = {
        old: aVersionsFigures({ Good: theOldWins, Evil: theNewWins, Divine: d % 3 === 0 ? 1 : 0 }, mode),
        new: aVersionsFigures({ Good: theNewWins, Evil: theOldWins, Divine: d % 3 === 0 ? 1 : 0 }, mode),
      };
      const ended = side === 'as dealt' || d % 4 >= 2;
      results.push({
        id: `league-${String(d)}${side === 'as dealt' ? 'a' : 'b'}`,
        deal: `league-${String(d)}`,
        side,
        seed: 3000 + d,
        realms: 7,
        mode,
        versions: ['old', 'new', 'old', 'new', 'old', 'new', 'old'],
        turns: ended ? 20 : 30,
        ended,
        winner: ended ? 0 : null,
        stats,
      });
    }
  return results;
}

const theFigure = (figures: readonly AJudgedFigure[], figure: string, alignment: string, mode: string) => {
  const f = figures.find((x) => x.figure === figure && x.alignment === alignment && x.mode === mode);
  if (!f) throw new Error(`no ${figure}, ${alignment}, ${mode}`);
  return f;
};

describe("the league's report", () => {
  const report = theLeaguesReport(theMadeUpLeague());

  test('a version clearly better on one alignment\'s win share is "clearly better", with how sure', () => {
    const good = theFigure(report.figures, WON, 'Good', 'both modes');
    expect([good.old, good.new]).toEqual([0.1, 0.5]);
    expect(good.judgement).toBe('clearly better');
    expect(good.howSure).toMatch(/^sure at 99%: chance alone, under 1 in 10,000$/);
    expect(theFigure(report.figures, WON, 'Evil', 'both modes').judgement).toBe('worse');
  });

  test('equal figures are "within the noise", the same on both sides', () => {
    const divine = theFigure(report.figures, WON, 'Divine', 'both modes');
    expect(divine.judgement).toBe('within the noise');
    expect(divine.difference).toBe(0);
    expect(divine.howSure).toBe('the same on both sides');
    expect(theFigure(report.figures, SCORE, 'Good', 'normal').judgement).toBe('within the noise');
  });

  test("the average is the seven alignments' mean, a version and a mode apart, judged as one figure", () => {
    const average = theFigure(report.figures, WON, THE_ALIGNMENTS_AVERAGE, 'both modes');
    const divine = 14 / 40; // the Divine realms win in the deals 0, 3, ..., 39: 14 of 40
    expect(average.old).toBeCloseTo((0.1 + 0.5 + divine) / 7, 12);
    expect(average.new).toBeCloseTo((0.5 + 0.1 + divine) / 7, 12);
    expect(average.judgement).toBe('within the noise');
    expect(theFigure(report.figures, WON, THE_ALIGNMENTS_AVERAGE, 'hostile').mode).toBe('hostile');
    // the mean of statistics with their own counts: each counts alike, however many cases it has
    const one: Stats[] = Array.from({ length: 30 }, () => ({ a: [3, 3], b: [0, 1] }));
    const change = compareTheMeanOfStatistics(one, structuredClone(one), ['a', 'b'], 'a and b');
    expect([change.base, change.head, change.diff, change.verdict]).toEqual([0.5, 0.5, 0, 'within the noise']);
  });

  test('the share of games with no winner is beside every win share, and only there', () => {
    const theWinShares = report.figures.filter((f) => f.figure === WON);
    expect(theWinShares.map((f) => f.noWinner)).toEqual(theWinShares.map(() => 0.25));
    expect(report.figures.filter((f) => f.figure !== WON && f.noWinner !== undefined)).toEqual([]);
    const markdown = theLeaguesReportInMarkdown(report);
    const winLines = markdown.split('\n').filter((l) => l.includes('| won the game |'));
    expect(winLines.length).toBe(theWinShares.length);
    for (const line of winLines) expect(line).toContain('| 25 in 100 |');
  });

  test('the report leads with its answer in game terms, then the figures', () => {
    expect(report.answer).toBe('mixed');
    const markdown = theLeaguesReportInMarkdown(report);
    const lines = markdown.split('\n').filter((l) => l.trim() !== '');
    expect(lines[0]).toBe("# The league's report: better on some figures, worse on others");
    expect(lines[1]).toMatch(/^The new version is clearly better on 1 of the 16 headline figures and worse on 1/);
    expect(markdown).toContain(
      'The new Good bots win 50 games in 100, the old 10: clearly better (in 25 games in 100 no one won).',
    );
    expect(markdown).toContain(
      'The new Evil bots win 10 games in 100, the old 50: worse (in 25 games in 100 no one won).',
    );
    expect(markdown.indexOf('The new Good bots')).toBeLessThan(markdown.indexOf('| Figure |'));
  });

  test('a version against itself is "no different": every figure within the noise, exactly 0', () => {
    const itself = theMadeUpLeague().map((r) => ({ ...r, stats: { old: r.stats.old, new: r.stats.old } }));
    const even = theLeaguesReport(itself);
    expect(even.answer).toBe('no different');
    for (const f of even.figures) {
      expect(f.judgement).toBe('within the noise');
      expect(f.difference).toBe(0);
    }
    expect(theLeaguesReportInMarkdown(even).split('\n')[0]).toBe("# The league's report: no different");
  });
});
