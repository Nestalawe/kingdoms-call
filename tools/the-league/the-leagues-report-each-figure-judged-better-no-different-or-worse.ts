// The league's report (BOT-L3): the league's results (the-league-an-old-and-a-new-bot-version-played-seat-
// for-seat.ts) judged figure by figure. For each version, alignment and mode (both modes together, normal, hostile):
// the win share, the Reckoning's score, still in the game and still holding land at turns 10 and 20, and BOT-S's
// figures (each ability used at all, its uses, its stand-in); and for the results, the seven alignments' average, a
// version and a mode apart (each alignment counts alike, however many realms it had).
//
// Each figure is judged by the noise rule (paired.ts), paired deal by deal: a deal's two games share their seed and
// swap the seats' versions, so each deal gives each version one sum, and the resampling draws whole deals. In every
// figure but the risen dead's, more is better for the bots (a win, a score, a realm still standing, an ability used),
// so a change the 99% range calls clear is "clearly better" upward and "worse" downward. The risen dead's use is their
// refusal to follow a living comrade, which costs the realm those companies, so its clear change is only "more" or
// "fewer". Anything less than
// clear is "within the noise" (how sure says whether the 95% range alone leaves out zero); too few cases is "too few to
// tell".
//
// The answer comes first, in game terms. It rests on the headline figures only (each alignment's win share and the
// Reckoning's score, and their averages, both modes together), each held to a bar raised for their number (those not
// "too few to tell"), as paired.ts's meaningfulChanges does, so chance alone moves none of them 99 times in 100: "better" (clearly better on
// one or more and worse on none), "worse" (the other way round), "better on some figures, worse on others", or "no
// different". A game not ended by its last turn has no winner, so beside every win share stands the share of its games
// that no one won. Markdown for a pull request, and the same report as JSON beside it (league-run.ts writes both, where
// whereTheReportOfALeagueReadAgainGoes says for a league read again).
import { ALIGNMENTS, MAX_TURNS } from '../the-seeded-games-their-setup-and-their-figures/matrix.ts';
import {
  chanceOf,
  compareRuns,
  compareTheMeanOfStatistics,
  MIN_GAMES,
  RESAMPLES,
  toldNothing,
  type Change,
} from '../the-seeded-games-their-setup-and-their-figures/paired.ts';
import type { Stats } from '../the-seeded-games-their-setup-and-their-figures/stats.ts';
import {
  THE_TWO_VERSIONS,
  type ABotVersion,
  type ALeagueGamesResult,
} from './the-league-an-old-and-a-new-bot-version-played-seat-for-seat.ts';
import {
  ABILITY_USED,
  ABILITY_USED_AT_ALL,
  HOLDS_LAND_AT_TURN,
  STILL_IN_THE_GAME_AT_TURN,
  THE_BOTS_STATISTICS,
  THE_RECKONINGS_SCORE,
  THE_TURNS_LAND_IS_READ_AT,
  WON_THE_GAME,
} from '../the-seeded-games-their-setup-and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';
import {
  theOutsideSeatsInLines,
  theOutsideSeatsOfTheLeague,
  type AnOutsideSeatInTheLeague,
} from './the-leagues-outside-seats-the-scripted-realm-and-a-recorded-realm.ts';

/** A figure's judgement: the new version against the old. */
export type AJudgement = 'clearly better' | 'within the noise' | 'worse' | 'too few to tell' | 'more' | 'fewer';
/** The league's answer, from its headline figures. */
export type TheLeaguesAnswer = 'better' | 'no different' | 'worse' | 'mixed';
/** Both modes together, or one. */
export type AModeOfTheReport = 'both modes' | 'normal' | 'hostile';
const THE_MODES: readonly AModeOfTheReport[] = ['both modes', 'normal', 'hostile'];

/** The row of the seven alignments' mean. */
export const THE_ALIGNMENTS_AVERAGE = "the alignments' average";

/** The results, in the report's order; each has the alignments' average. */
const THE_RESULTS: readonly string[] = [
  WON_THE_GAME,
  THE_RECKONINGS_SCORE,
  ...THE_TURNS_LAND_IS_READ_AT.flatMap((at) => [
    `${STILL_IN_THE_GAME_AT_TURN}${String(at)}`,
    `${HOLDS_LAND_AT_TURN}${String(at)}`,
  ]),
];
/** BOT-S's figures: each ability's, by the alignment it belongs to. */
const THE_ABILITIES_BASES: readonly string[] = [ABILITY_USED_AT_ALL, ABILITY_USED];
/** The figures of the risen dead's refusal, which costs the realm the companies: only more or fewer. */
const THE_RISEN_DEADS_FIGURES: readonly string[] = [ABILITY_USED_AT_ALL, ABILITY_USED].map(
  (base) => `${base}the-risen-dead-follow-only-the-undead`,
);
/** The headline figures' bases: the answer rests on them. */
const THE_HEADLINE: readonly string[] = [WON_THE_GAME, THE_RECKONINGS_SCORE];

/** One figure of one alignment (or the average) in one mode, each version's, and its judgement. */
export interface AJudgedFigure {
  /** The figure's base, as the league names it ('bots: won the game'). */
  figure: string;
  alignment: string;
  mode: AModeOfTheReport;
  old: number;
  new: number;
  /** new less old */
  difference: number;
  range95: [number, number];
  range99: [number, number];
  /** The realms (or uses) behind each version's figure. */
  cases: [number, number];
  judgement: AJudgement;
  /** How sure the judgement is, in words: the range that leaves out zero, and how often chance alone would do it. */
  howSure: string;
  /** Beside a win share only: the share of its games (those the alignment played in, in the mode) no one won. */
  noWinner?: number;
}

export interface ALeaguesReport {
  answer: TheLeaguesAnswer;
  /** How many headline figures there are, how many are too few to tell, and how many are clearly better and worse at
   *  the bar raised for the others' number. */
  headline: { figures: number; tooFewToTell: number; better: number; worse: number };
  games: { games: number; deals: number; noWinner: number; turns: number };
  /** The outside seats, each summed over its games: a recording's share of orders refused beside the answer. */
  outsideSeats: AnOutsideSeatInTheLeague[];
  figures: AJudgedFigure[];
}

/** Each version's figures a deal (its games summed), the deals in the order they come. */
export function eachVersionsFiguresByDeal(results: readonly ALeagueGamesResult[]): Record<ABotVersion, Stats[]> {
  const byDeal = new Map<string, Record<ABotVersion, Stats>>();
  for (const r of results) {
    const deal = byDeal.get(r.deal) ?? { old: {}, new: {} };
    for (const v of THE_TWO_VERSIONS)
      for (const [key, [sum, count]] of Object.entries(r.stats[v])) {
        const t = deal[v][key] ?? [0, 0];
        deal[v][key] = [t[0] + sum, t[1] + count];
      }
    byDeal.set(r.deal, deal);
  }
  const deals = [...byDeal.values()];
  return { old: deals.map((d) => d.old), new: deals.map((d) => d.new) };
}

const theSlice = (alignment: string, mode: AModeOfTheReport) =>
  mode === 'both modes' ? `by alignment: ${alignment}` : `by alignment and mode: ${alignment}, ${mode}`;

/** The share of the games (in `mode`, with a realm of `alignment` in them, or any game for the average) no one won. */
function theShareWithNoWinner(
  results: readonly ALeagueGamesResult[],
  alignment: string,
  mode: AModeOfTheReport,
): number {
  const key = `${WON_THE_GAME} | by alignment: ${alignment}`;
  const games = results.filter(
    (r) =>
      (mode === 'both modes' || r.mode === mode) &&
      (alignment === THE_ALIGNMENTS_AVERAGE || THE_TWO_VERSIONS.some((v) => (r.stats[v][key]?.[1] ?? 0) > 0)),
  );
  return games.length ? games.filter((r) => !r.ended).length / games.length : NaN;
}

const inThousands = (n: number) => Math.round(n).toLocaleString('en-US');

// The chance is the resampling's own (paired.ts's Change.chance), from the same resampled deals as the verdict, so
// "sure at 99%" never stands beside a chance over 1 in 100 (a normal curve through the resampled changes' spread put
// one at 1 in 84). None of the resampled leagues reaching zero is the finest it can tell: under 1 in 2,000.
function howSureOf(c: Change): string {
  if (c.diff === 0) return 'the same on both sides';
  if (c.verdict === 'too few to tell') return 'too few cases to tell';
  if (c.verdict === 'too few games to tell') return `too few deals to tell (under ${String(MIN_GAMES)})`;
  const p = c.chance;
  const chance = `chance alone, ${p === 0 ? `under 1 in ${inThousands(RESAMPLES)}` : `1 in ${inThousands(1 / p)}`}`;
  if (c.verdict === 'clear change') return `sure at 99%: ${chance}`;
  if (c.verdict === 'possible change') return `sure at 95%, not at 99%: ${chance}`;
  return `not sure at 95%: ${chance}`;
}

function theJudgementOf(figure: string, c: Change): AJudgement {
  if (toldNothing(c.verdict)) return 'too few to tell';
  // the risen dead's refusal costs the realm the companies: more or fewer, never better or worse
  if (c.verdict === 'clear change' && THE_RISEN_DEADS_FIGURES.includes(figure)) return c.diff > 0 ? 'more' : 'fewer';
  if (c.verdict === 'clear change') return c.diff > 0 ? 'clearly better' : 'worse';
  return 'within the noise';
}

/** The league's results judged figure by figure, its answer from the headline figures. */
export function theLeaguesReport(results: readonly ALeagueGamesResult[]): ALeaguesReport {
  const byDeal = eachVersionsFiguresByDeal(results);
  const changes = new Map(compareRuns(byDeal.old, byDeal.new).map((c) => [c.key, c]));
  const figures: AJudgedFigure[] = [];
  const judged = (figure: string, alignment: string, mode: AModeOfTheReport, c: Change) => {
    const f: AJudgedFigure = {
      figure,
      alignment,
      mode,
      old: c.base,
      new: c.head,
      difference: c.diff,
      range95: c.range95,
      range99: c.range99,
      cases: c.cases,
      judgement: theJudgementOf(figure, c),
      howSure: howSureOf(c),
    };
    if (figure === WON_THE_GAME) f.noWinner = theShareWithNoWinner(results, alignment, mode);
    figures.push(f);
    return { f, c };
  };
  const headline: { f: AJudgedFigure; c: Change }[] = [];
  for (const base of THE_RESULTS)
    for (const mode of THE_MODES) {
      const keys: string[] = [];
      for (const alignment of ALIGNMENTS) {
        const key = `${base} | ${theSlice(alignment, mode)}`;
        const c = changes.get(key);
        if (!c) continue;
        keys.push(key);
        const one = judged(base, alignment, mode, c);
        if (mode === 'both modes' && THE_HEADLINE.includes(base)) headline.push(one);
      }
      if (!keys.length) continue;
      const average = compareTheMeanOfStatistics(byDeal.old, byDeal.new, keys, `${base} | ${THE_ALIGNMENTS_AVERAGE}`);
      const one = judged(base, THE_ALIGNMENTS_AVERAGE, mode, average);
      if (mode === 'both modes' && THE_HEADLINE.includes(base)) headline.push(one);
    }
  for (const alignment of ALIGNMENTS)
    for (const mode of THE_MODES)
      for (const [key, c] of changes) {
        const at = key.indexOf(` | ${theSlice(alignment, mode)}`);
        if (at < 0 || !key.endsWith(` | ${theSlice(alignment, mode)}`)) continue;
        const base = key.slice(0, at);
        if (THE_ABILITIES_BASES.some((b) => base.startsWith(b))) judged(base, alignment, mode, c);
      }
  // the bar raised for the headline's number (paired.ts's meaningfulChanges). It stays on the bell curve through the
  // resampled spread, not the resampled chance: 16 figures put it near 1 in 1,600, which 2,000 resampled leagues would
  // read as at most one of them reaching zero, a bar hanging on a single resample. The report prints no bar beside it.
  const told = headline.filter(({ f }) => f.judgement !== 'too few to tell');
  const bar = 0.01 / Math.max(1, told.length);
  const beyond = told.filter(({ c }) => chanceOf(c.z) < bar);
  const better = beyond.filter(({ f }) => f.judgement === 'clearly better').length;
  const worse = beyond.filter(({ f }) => f.judgement === 'worse').length;
  const answer: TheLeaguesAnswer = better && worse ? 'mixed' : better ? 'better' : worse ? 'worse' : 'no different';
  return {
    answer,
    headline: { figures: headline.length, tooFewToTell: headline.length - told.length, better, worse },
    games: {
      games: results.length,
      deals: byDeal.old.length,
      noWinner: results.length ? results.filter((r) => !r.ended).length / results.length : NaN,
      turns: MAX_TURNS,
    },
    outsideSeats: theOutsideSeatsOfTheLeague(results),
    figures,
  };
}

const THE_ANSWERS_WORDS: Record<TheLeaguesAnswer, string> = {
  better: 'better',
  'no different': 'no different',
  worse: 'worse',
  mixed: 'better on some figures, worse on others',
};

const inAHundred = (share: number) => (Number.isFinite(share) ? String(Math.round(share * 100)) : '-');
const toThree = (n: number) => (Number.isFinite(n) ? n.toFixed(3) : '-');
const signed = (n: number) => (Number.isFinite(n) ? (n >= 0 ? '+' : '') + n.toFixed(3) : '-');
const theFiguresName = (figure: string) =>
  figure.startsWith(THE_BOTS_STATISTICS) ? figure.slice(THE_BOTS_STATISTICS.length) : figure;
const theWhoOf = (alignment: string) =>
  alignment === THE_ALIGNMENTS_AVERAGE ? 'bots, on average,' : `${alignment} bots`;

/** The report as Markdown: the answer in game terms first, then every figure. */
export function theLeaguesReportInMarkdown(report: ALeaguesReport): string {
  const { headline } = report;
  const lines = [`# The league's report: ${THE_ANSWERS_WORDS[report.answer]}`, ''];
  const theHeadlinesCount =
    headline.better || headline.worse
      ? `The new version is clearly better on ${String(headline.better)} of the ${String(headline.figures)} headline figures and worse on ${String(headline.worse)}`
      : `None of the ${String(headline.figures)} headline figures is clearly better or worse`;
  const tooFew = headline.tooFewToTell ? `; ${String(headline.tooFewToTell)} of them too few to tell` : '';
  lines.push(
    `${theHeadlinesCount} (each alignment's win share and the Reckoning's score, and their average over the seven` +
      ' alignments, both modes together; each held to a bar raised for their number, so chance alone would move none' +
      ` of them 99 times in 100${tooFew}).`,
  );
  lines.push('');
  for (const f of report.figures)
    if (f.figure === WON_THE_GAME && f.mode === 'both modes')
      lines.push(
        `- The new ${theWhoOf(f.alignment)} win ${inAHundred(f.new)} games in 100, the old ${inAHundred(f.old)}: ${f.judgement} (in ${inAHundred(f.noWinner ?? NaN)} games in 100 no one won).`,
      );
  lines.push(
    `- Of the league's ${String(report.games.games)} games (${String(report.games.deals)} deals, each played twice with the seats' versions swapped), ${inAHundred(report.games.noWinner)} in 100 reached turn ${String(report.games.turns)} with no winner.`,
    ...theOutsideSeatsInLines(report.outsideSeats),
    '',
    '## Each figure, a version and a mode apart',
    '',
    "More is better in every figure but the risen dead's refusal, which costs a realm the companies: it is only" +
      ' more or fewer. The ranges are of the new version less the old, from resampling whole deals.',
    '',
    '| Figure | Alignment | Mode | Old | New | New less old | 95% range | Judgement | How sure | No winner |',
    '|---|---|---|---|---|---|---|---|---|---|',
  );
  for (const f of report.figures)
    lines.push(
      `| ${theFiguresName(f.figure)} | ${f.alignment} | ${f.mode} | ${toThree(f.old)} | ${toThree(f.new)} | ${signed(f.difference)} | ${signed(f.range95[0])} to ${signed(f.range95[1])} | ${f.judgement} | ${f.howSure} | ${f.noWinner === undefined ? '' : `${inAHundred(f.noWinner)} in 100`} |`,
    );
  return lines.join('\n') + '\n';
}

/** The report's file beside the league's: `league.json` gives `league-report` (.md and .json). */
const theReportsFileBeside = (out: string): string => `${out.replace(/\.json$/, '')}-report`;

/** The report's file beside `out`, or the file of a report already kept there (its .md or its .json). */
function theReportsFileOrTheOneKept(out: string, isKept: (file: string) => boolean) {
  const theReportsFile = theReportsFileBeside(out);
  return { theReportsFile, theKeptFile: [`${theReportsFile}.md`, `${theReportsFile}.json`].find(isKept) };
}

/** Where the report of a league played (`--out OUT`) goes: beside OUT. A report already kept there is never
 *  overwritten: the league is refused before it plays, its message naming `--out`. `isKept` says whether a file is on
 *  the disk already (league-run.ts passes the disk's own). */
export function whereAPlayedLeaguesReportGoes(
  out: string,
  isKept: (file: string) => boolean,
): { ok: true; theReportsFile: string } | { ok: false; refused: string } {
  const { theReportsFile, theKeptFile } = theReportsFileOrTheOneKept(out, isKept);
  if (theKeptFile === undefined) return { ok: true, theReportsFile };
  return {
    ok: false,
    refused: `${theKeptFile} is a report already kept where --out ${out} puts the report, and a league never overwrites one: give --out another file.`,
  };
}

/** Where the report of a league read again (`--from FILE`) goes: where `--out OUT` would put a played
 *  league's report, or beside FILE without `--out`. A report already kept there (its .md or its .json) is never
 *  overwritten: the read is refused, its message naming `--out`. `isKept` says whether a file is
 *  on the disk already (league-run.ts passes the disk's own). */
export function whereTheReportOfALeagueReadAgainGoes(
  from: string,
  out: string | undefined,
  isKept: (file: string) => boolean,
): { ok: true; theReportsFile: string } | { ok: false; refused: string } {
  const { theReportsFile, theKeptFile } = theReportsFileOrTheOneKept(out ?? from, isKept);
  if (theKeptFile === undefined) return { ok: true, theReportsFile };
  return {
    ok: false,
    refused:
      out === undefined
        ? `${theKeptFile} is a report already kept beside ${from}, and a league read again never overwrites one: give --out FILE, and the report goes beside FILE.`
        : `${theKeptFile} is a report already kept where --out ${out} puts the report, and a league read again never overwrites one: give --out another file.`,
  };
}
