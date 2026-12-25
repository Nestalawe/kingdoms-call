// The league's report (tools/the-league/the-leagues-report-each-figure-judged-better-no-different-or-worse.ts):
// each version's figures by alignment and mode (the win share, the Reckoning's score, still in the game and holding
// land at turns 10 and 20, each ability's use), and the seven alignments' average, each judged by the noise rule
// paired deal by deal; the answer first, in game terms; the share of games with no winner beside every win share.
// Level 1 (unit): the report is a pure function of the league's results, so made-up results with a known answer pin
// it; a verdict on real league games hangs on the seeds, so no test asserts one (balance-paired.test.ts's rule). The
// mean of several statistics judged as one is paired.ts's, pinned here on the same made-up figures. And the edges: a
// change at 95% but not 99%, one past 99% but not the raised bar, an ability's use against the risen dead's refusal. How sure's words
// and its chance alone come from the same resampled deals, so they never disagree.
import { describe, expect, test } from 'vitest';
import { ALIGNMENTS } from '../../tools/the-seeded-games-their-setup-and-their-figures/matrix.ts';
import { compareTheMeanOfStatistics } from '../../tools/the-seeded-games-their-setup-and-their-figures/paired.ts';
import type { Stats } from '../../tools/the-seeded-games-their-setup-and-their-figures/stats.ts';
import type {
  ABotVersion,
  ALeagueGamesResult,
} from '../../tools/the-league/the-league-an-old-and-a-new-bot-version-played-seat-for-seat.ts';
import {
  THE_ALIGNMENTS_AVERAGE,
  theLeaguesReport,
  theLeaguesReportInMarkdown,
  type AJudgedFigure,
} from '../../tools/the-league/the-leagues-report-each-figure-judged-better-no-different-or-worse.ts';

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
function theMadeUpLeague(deals = 40): ALeagueGamesResult[] {
  const results: ALeagueGamesResult[] = [];
  for (let d = 0; d < deals; d++)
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
    // none of the 2,000 resampled leagues brings it to zero: the finest the resampling can tell
    expect(good.howSure).toBe('sure at 99%: chance alone, under 1 in 2,000');
    expect(theFigure(report.figures, WON, 'Evil', 'both modes').judgement).toBe('worse');
  });

  // The noise rule gives no label under 20 games (paired.ts's MIN_GAMES); a league's are its deals.
  test('a league of under 20 deals is too few to tell, however far a figure moved', () => {
    const few = theLeaguesReport(theMadeUpLeague(19));
    const good = theFigure(few.figures, WON, 'Good', 'both modes');
    expect(good.new).toBeGreaterThan(good.old);
    expect(good.judgement).toBe('too few to tell');
    expect(good.howSure).toBe('too few deals to tell (under 20)');
    expect(theFigure(theLeaguesReport(theMadeUpLeague(20)).figures, WON, 'Good', 'both modes').judgement).toBe(
      'clearly better',
    );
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

  test('a version against itself is "no different": paired deal by deal, every range is exactly 0', () => {
    // as a real league plays it: the mirrored game swaps the two versions' figures, so only the deal's sums agree
    const asDealt = new Map(theMadeUpLeague().map((r) => [r.deal, r.side === 'as dealt' ? r.stats : undefined]));
    const itself = theMadeUpLeague().map((r) => {
      const dealt = asDealt.get(r.deal) ?? r.stats;
      return { ...r, stats: r.side === 'as dealt' ? dealt : { old: dealt.new, new: dealt.old } };
    });
    const even = theLeaguesReport(itself);
    expect(even.answer).toBe('no different');
    expect(even.figures.filter((f) => f.range99[0] !== 0 || f.range99[1] !== 0 || f.difference !== 0)).toEqual([]);
    expect(new Set(even.figures.map((f) => f.judgement))).toEqual(new Set(['within the noise']));
    expect(theLeaguesReportInMarkdown(even).split('\n')[0]).toBe("# The league's report: no different");
  });
});

/** 40 made-up deals, every alignment's figures the same on both sides but `moved`'s: the new version has it in both
 *  games of the first `a` deals, the old in both games of the next `b`. */
function aLeagueWithOneFigureMoved(moved: string, a: number, b: number): ALeagueGamesResult[] {
  return theMadeUpLeague().map((r, i) => {
    const d = Math.floor(i / 2);
    const stats: Record<ABotVersion, Stats> = {
      old: { ...aVersionsFigures({}, r.mode), [moved]: [d >= a && d < a + b ? 1 : 0, 1] },
      new: { ...aVersionsFigures({}, r.mode), [moved]: [d < a ? 1 : 0, 1] },
    };
    return { ...r, stats };
  });
}

describe("the report's edges", () => {
  const PAGANS_WIN = `${WON} | by alignment: Pagan`;

  test('a change the 95% range calls but the 99% does not is "within the noise", sure at 95% only', () => {
    const pagan = theFigure(
      theLeaguesReport(aLeagueWithOneFigureMoved(PAGANS_WIN, 8, 1)).figures,
      WON,
      'Pagan',
      'both modes',
    );
    expect(pagan.judgement).toBe('within the noise');
    expect(pagan.howSure).toMatch(/^sure at 95%, not at 99%: chance alone, 1 in \d+$/);
  });

  test('a headline figure clearly better at 99% but not past the bar raised for 16 figures leaves the answer "no different"', () => {
    const report = theLeaguesReport(aLeagueWithOneFigureMoved(PAGANS_WIN, 10, 1));
    expect(theFigure(report.figures, WON, 'Pagan', 'both modes').judgement).toBe('clearly better');
    expect(report.headline).toEqual({ figures: 16, tooFewToTell: 0, better: 0, worse: 0 });
    expect(report.answer).toBe('no different');
    expect(theLeaguesReportInMarkdown(report)).toContain('None of the 16 headline figures is clearly better or worse');
  });

  test("an ability's use is judged better or worse; the risen dead's refusal, which costs the realm, only more or fewer", () => {
    const judged = (key: string, a: number, b: number, figure: string, alignment: string) =>
      theFigure(
        theLeaguesReport(aLeagueWithOneFigureMoved(`${key} | by alignment: ${alignment}`, a, b)).figures,
        figure,
        alignment,
        'both modes',
      ).judgement;
    expect(
      judged('bots: ability used at all: perform-rite', 20, 0, 'bots: ability used at all: perform-rite', 'Pagan'),
    ).toBe('clearly better');
    expect(judged('bots: ability used: perform-rite', 0, 20, 'bots: ability used: perform-rite', 'Pagan')).toBe(
      'worse',
    );
    const REFUSED = 'bots: ability used: the-risen-dead-follow-only-the-undead';
    expect(judged(REFUSED, 20, 0, REFUSED, 'Undead')).toBe('more');
    expect(judged(REFUSED, 0, 20, REFUSED, 'Undead')).toBe('fewer');
    const REFUSED_AT_ALL = 'bots: ability used at all: the-risen-dead-follow-only-the-undead';
    expect(judged(REFUSED_AT_ALL, 20, 0, REFUSED_AT_ALL, 'Undead')).toBe('more');
  });
});

/** The chance a figure's "how sure" prints, as "1 in N" (Infinity for "under 1 in ..."), and the words before it. */
function theWordsAndTheOneInN(howSure: string): { words: string; oneIn: number } {
  const [words = '', chance = ''] = howSure.split(': chance alone, ');
  const n = /1 in ([\d,]+)$/.exec(chance)?.[1];
  return { words, oneIn: chance.startsWith('under ') ? Infinity : Number((n ?? 'NaN').replace(/,/g, '')) };
}

/** Each figure whose words and chance disagree: "sure at 99%" beside a chance over 1 in 100, and so on. */
function theFiguresWhoseTwoMeasuresDisagree(figures: readonly AJudgedFigure[]): string[] {
  return figures
    .filter((f) => f.howSure.includes(': chance alone, '))
    .filter((f) => {
      const { words, oneIn } = theWordsAndTheOneInN(f.howSure);
      if (words === 'sure at 99%') return !(oneIn >= 100);
      if (words === 'sure at 95%, not at 99%') return !(oneIn >= 20 && oneIn <= 100);
      return !(oneIn <= 20);
    })
    .map((f) => `${f.figure}, ${f.alignment}, ${f.mode}: ${f.howSure}`);
}

describe('how sure a figure is: one measure, from the resampling that judges it', () => {
  const PAGANS_WIN = `${WON} | by alignment: Pagan`;

  test('a win share the resampling calls sure at 99% never prints a chance alone over 1 in 100 beside it', () => {
    // the new Pagan realms win both games of 5 deals in 40, the old none: the 99% range of the resampled deals leaves
    // out zero, but a normal curve through their spread would put the chance at about 1 in 54
    const pagan = theFigure(
      theLeaguesReport(aLeagueWithOneFigureMoved(PAGANS_WIN, 5, 0)).figures,
      WON,
      'Pagan',
      'both modes',
    );
    expect(pagan.judgement).toBe('clearly better');
    expect(theWordsAndTheOneInN(pagan.howSure).words).toBe('sure at 99%');
    expect(theWordsAndTheOneInN(pagan.howSure).oneIn).toBeGreaterThanOrEqual(100);
  });

  /** The league with only the seven alignments' win shares, both modes together: the moved Pagan share and their
   *  average are the only figures that differ, so they are the only ones with a chance to agree with or not; every other
   *  figure is the same on both sides and prints none. A seventh of the resampling, so the sweep is quick under load. */
  const theWinSharesOnly = (results: readonly ALeagueGamesResult[]): ALeagueGamesResult[] =>
    results.map((r) => {
      const only = (s: Stats): Stats =>
        Object.fromEntries(Object.entries(s).filter(([key]) => key.startsWith(`${WON} | by alignment: `)));
      return { ...r, stats: { old: only(r.stats.old), new: only(r.stats.new) } };
    });

  test('the slimmed league judges the moved share and the average as the whole league does', () => {
    for (const [a, b] of [
      [5, 0],
      [0, 5],
      [8, 1],
    ] as const) {
      const whole = theLeaguesReport(aLeagueWithOneFigureMoved(PAGANS_WIN, a, b)).figures;
      const slim = theLeaguesReport(theWinSharesOnly(aLeagueWithOneFigureMoved(PAGANS_WIN, a, b))).figures;
      for (const alignment of ['Pagan', THE_ALIGNMENTS_AVERAGE])
        expect(theFigure(slim, WON, alignment, 'both modes')).toEqual(theFigure(whole, WON, alignment, 'both modes'));
      expect(theFiguresWhoseTwoMeasuresDisagree(whole)).toEqual([]);
    }
  });

  test('every figure of every split of a win share, up or down, agrees: its words and its chance from the same resampled deals', () => {
    const disagree: string[] = [];
    // the new version ahead (a deals its own) and, mirrored, the old one ahead (b deals): both tails are read
    for (let ahead = 0; ahead <= 12; ahead++)
      for (let behind = 0; behind <= 2; behind++)
        for (const [a, b] of [
          [ahead, behind],
          [behind, ahead],
        ] as const)
          disagree.push(
            ...theFiguresWhoseTwoMeasuresDisagree(
              theLeaguesReport(theWinSharesOnly(aLeagueWithOneFigureMoved(PAGANS_WIN, a, b))).figures,
            ),
          );
    expect(disagree).toEqual([]);
  });
});
