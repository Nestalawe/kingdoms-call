// The tuning tool (BOT-W4, A9): a search of the weights a run names, from a fixed seed, judged by the league
// against today's weights, the aims in order. Local only (a maintainer's answer of 2 December): no CI job runs it.
// `npm run tune` (tune-run.ts) plays its leagues in the engine's vm; this file holds the search over any way of playing
// a league, so the tests reach it on the engine's modules.
//
// - The weights moved: each entry `kind.name` (the version's own weights) or `Alignment:kind.name` (that alignment's
//   overlay, on the eight kinds an overlay reaches: THE_KINDS_AN_ALIGNMENTS_OVERLAY_REACHES), each in a range: the one the run states (`=lo..hi`), or
//   today's value less and more THE_SEARCHS_SPREAD of it (to four decimals; a whole weight's ends taken out to whole
//   numbers, so it stays whole). A weight at 0 today needs a stated range.
// - The candidates: drawn from the search's seed (mulberry32, paired.ts's), each weight a step anywhere in its range,
//   rounded to a whole number where today's value and the range's ends are whole, else to four decimals.
// - Each candidate's version (today's weights, the named ones moved) plays the quick league against today's; the best
//   few by the aims (the finalists) play the full league; the best finalist is the proposal.
// - The aims in order (A9: the bar first, strength last), each from the league's report against today's weights:
//   1. the competence bar (in the quick league, what the full league would fail), a listed figure that now
//      meets its bar (it leaves the list) not counted against it;
//   2. the league's answer: a candidate with any headline figure "worse" ranks below every one with none;
//   3. the win share of the alignment the search aims at (`alignment`), else the seven alignments' average;
//   4. still in the game at turn 20, then 5. the Reckoning's score, of the same alignment or the average;
//   then the order drawn. The first that differs decides (decided by the run, 2 December: for a maintainer to undo).
// - It writes the proposed weights file (a version's file the league reads), its full league, that league's report
//   with the bar, and the search's record (each candidate's values and standing). The same search writes the same
//   files, byte for byte: nothing in them hangs on the clock or on the order the games finish.
import fs from 'node:fs';
import path from 'node:path';
import { ALIGNMENTS, MAX_TURNS } from '../the-seeded-games-their-setup-and-their-figures/matrix.ts';
import { seeded } from '../the-seeded-games-their-setup-and-their-figures/paired.ts';
import { STILL_IN_THE_GAME_AT_TURN } from '../the-seeded-games-their-setup-and-their-figures/stats.ts';
import {
  theCompetenceBar,
  theCompetenceBarInMarkdown,
  theLeaguesExitCode,
  THE_FIGURES_TODAYS_BOTS_MISS,
  type AFigureTodaysBotsMiss,
} from '../the-league/the-competence-bar-each-alignments-bots-held-to-the-maintainers-figures.ts';
import {
  THE_FULL_LEAGUES_ROUNDS,
  theLeaguesFigures,
  theLeaguesGames,
  theLeaguesGamesInBrief,
  type ABotVersion,
  type ABotVersionsWeights,
  type ALeagueGame,
  type ALeagueGamesResult,
  type TheLeaguesSize,
} from '../the-league/the-league-an-old-and-a-new-bot-version-played-seat-for-seat.ts';
import {
  THE_ALIGNMENTS_AVERAGE,
  theLeaguesReport,
  theLeaguesReportInMarkdown,
  type TheLeaguesAnswer,
} from '../the-league/the-leagues-report-each-figure-judged-better-no-different-or-worse.ts';
import {
  THE_RECKONINGS_SCORE,
  WON_THE_GAME,
} from '../the-seeded-games-their-setup-and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';
import { anAbilityInWords } from '../the-seeded-games-their-setup-and-their-figures/labels.ts';
import {
  THE_KINDS_AN_ALIGNMENTS_OVERLAY_REACHES,
  isAKindAnAlignmentsOverlayReaches,
} from '../../src/schemas/the-weights-of-a-bot-version-each-kind-of-result-and-the-names-of-its-weights.ts';

/** How far either side of today's value a weight's range reaches, as a share of it, unless the run states a range. */
export const THE_SEARCHS_SPREAD = 0.5;
/** The finalists the full league judges unless the run asks for more or fewer. */
export const THE_SEARCHS_FINALISTS = 2;
/** The turn survival is read at: the league's last land check. */
const SURVIVAL = `${STILL_IN_THE_GAME_AT_TURN}20`;

/** What `npm run tune` exits with, in the league's codes (the tool's README lists them): 0 when the proposal holds the
 *  bar in the full league and the league doesn't call it worse, 1 when it fails the bar or is worse, 2 when the search is
 *  refused before any league game, and 3 when it fails once a league has begun. */
export function theTuningToolsExitCode(
  howItEnded: Pick<ACandidatesStanding, 'bar' | 'answer'> | 'refused' | 'failed',
): ReturnType<typeof theLeaguesExitCode> {
  if (typeof howItEnded === 'string') return theLeaguesExitCode(howItEnded);
  return theLeaguesExitCode(howItEnded.bar === 'fails' || howItEnded.answer === 'worse' ? 'fails' : 'passes');
}

/** One weight the search moves: where it is, its value today and its range. */
export interface AWeightTheSearchMoves {
  /** As the run named it, without its range: `kind.name` or `Alignment:kind.name`. */
  entry: string;
  /** The alignment whose overlay it is in, or none for the version's own weights. */
  alignment: string | null;
  kind: string;
  name: string;
  today: number;
  range: [number, number];
  /** Drawn as a whole number. */
  whole: boolean;
}

/** A value rounded to four decimals, so a file's figures stay short. */
const toFourDecimals = (x: number) => Math.round(x * 1e4) / 1e4;

type Weights = Record<string, Record<string, unknown>>;
const isAnObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;
const kindsOf = (x: unknown): Weights =>
  isAnObject(x) ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, isAnObject(v) ? v : {}])) : {};

/** The weights the run names, each found in today's version with its range. */
export function theWeightsASearchMoves(
  named: readonly string[],
  today: ABotVersionsWeights,
  spread: number = THE_SEARCHS_SPREAD,
): AWeightTheSearchMoves[] {
  const weights = kindsOf(today.weights);
  const overlays = isAnObject(today.overlays) ? today.overlays : {};
  return named.map((written) => {
    const m = /^(?:([A-Za-z]+):)?([A-Za-z]+)\.([A-Za-z]+)(?:=(-?[\d.]+)\.\.(-?[\d.]+))?$/.exec(written.trim());
    if (!m) throw new Error(`"${written}" isn't kind.name or Alignment:kind.name, with =lo..hi if a range is stated.`);
    const [, alignment, kind = '', name = '', lo, hi] = m;
    const own = weights[kind]?.[name];
    if (typeof own !== 'number') throw new Error(`The weights have no weight ${kind}.${name}.`);
    let value = own;
    if (alignment !== undefined) {
      if (!ALIGNMENTS.includes(alignment))
        throw new Error(`"${alignment}" isn't an alignment (${ALIGNMENTS.join(', ')}).`);
      if (!isAKindAnAlignmentsOverlayReaches(kind))
        throw new Error(
          `An overlay on ${kind} changes nothing: an overlay reaches only ${THE_KINDS_AN_ALIGNMENTS_OVERLAY_REACHES.join(', ')}. Name it as ${kind}.${name}, in the version's own weights.`,
        );
      const overlaid = kindsOf(overlays[alignment])[kind]?.[name];
      if (typeof overlaid === 'number') value = overlaid;
    }
    let range: [number, number];
    if (lo !== undefined && hi !== undefined) {
      range = [Number(lo), Number(hi)];
      if (!(range[0] < range[1])) throw new Error(`"${written}": a range runs from the lower to the higher.`);
    } else {
      if (value === 0) throw new Error(`"${written}" is at 0 today: state its range (${written}=lo..hi).`);
      const a = Math.min(value * (1 - spread), value * (1 + spread));
      const b = Math.max(value * (1 - spread), value * (1 + spread));
      // a whole weight stays whole: its range's ends taken out to whole numbers
      range = Number.isInteger(value) ? [Math.floor(a), Math.ceil(b)] : [toFourDecimals(a), toFourDecimals(b)];
    }
    const whole = Number.isInteger(value) && Number.isInteger(range[0]) && Number.isInteger(range[1]);
    return {
      entry: written.trim().replace(/=.*$/, ''),
      alignment: alignment ?? null,
      kind,
      name,
      today: value,
      range,
      whole,
    };
  });
}

/** One candidate: its id and each moved weight's value, by its entry. */
export interface ACandidateOfTheSearch {
  id: string;
  values: Record<string, number>;
}

/** The search's candidates, drawn from its seed: the same seed and weights give the same list. */
export function theCandidatesOfASearch(
  moves: readonly AWeightTheSearchMoves[],
  seed: number,
  count: number,
): ACandidateOfTheSearch[] {
  const rnd = seeded(seed);
  const width = Math.max(2, String(count).length);
  return Array.from({ length: count }, (_, i) => ({
    id: `candidate-${String(i + 1).padStart(width, '0')}`,
    values: Object.fromEntries(
      moves.map((m) => {
        const [lo, hi] = m.range;
        const x = rnd();
        const v = m.whole ? lo + Math.floor(x * (hi - lo + 1)) : toFourDecimals(lo + x * (hi - lo));
        return [m.entry, Math.min(hi, Math.max(lo, v))];
      }),
    ),
  }));
}

/** A candidate's version: today's weights and overlays, copied, the moved weights set to the candidate's values. */
export function theVersionOfACandidate(
  today: ABotVersionsWeights,
  moves: readonly AWeightTheSearchMoves[],
  candidate: ACandidateOfTheSearch,
): ABotVersionsWeights {
  const copy = JSON.parse(JSON.stringify(today)) as { weights: Weights; overlays?: Record<string, Weights> };
  for (const m of moves) {
    const value = candidate.values[m.entry];
    if (value === undefined) continue;
    if (m.alignment === null) {
      const kind = (copy.weights[m.kind] ??= {});
      kind[m.name] = value;
    } else {
      const overlays = (copy.overlays ??= {});
      const overlay = (overlays[m.alignment] ??= {});
      const kind = (overlay[m.kind] ??= {});
      kind[m.name] = value;
    }
  }
  return copy.overlays === undefined ? { weights: copy.weights } : { weights: copy.weights, overlays: copy.overlays };
}

/** A candidate's standing in a league against today's weights, on the aims in order. */
export interface ACandidatesStanding {
  id: string;
  /** The competence bar: holds or fails (in the quick league, what the full league would fail), a listed figure that
   *  meets its bar not counted against it. */
  bar: 'holds' | 'fails';
  /** The league's answer, and how many of its headline figures are clearly worse. */
  answer: TheLeaguesAnswer;
  headlineWorse: number;
  /** The alignment the figures below are of, or the seven alignments' average. */
  of: string;
  /** The candidate's figure less today's, both modes together: the win share, still in the game at turn 20, the score. */
  winShare: number | null;
  survival: number | null;
  score: number | null;
  /** What fails the bar, in game terms, every line (the listed figures that leave the list among them). */
  failures: string[];
  /** The listed figures that now meet their bar: they leave the list, and don't count against the candidate. */
  leavesTheList: string[];
}

/** A candidate's standing from its league's results, its figures those of `alignment` (none: the average). */
export function theStandingOfACandidate(
  id: string,
  results: readonly ALeagueGamesResult[],
  size: TheLeaguesSize,
  alignment: string | null = null,
  listed: readonly AFigureTodaysBotsMiss[] = THE_FIGURES_TODAYS_BOTS_MISS,
): ACandidatesStanding {
  const report = theLeaguesReport(results);
  const bar = theCompetenceBar(results, report, size, listed);
  const of = alignment ?? THE_ALIGNMENTS_AVERAGE;
  const difference = (base: string) =>
    report.figures.find((f) => f.figure === base && f.alignment === of && f.mode === 'both modes')?.difference ?? null;
  const leaving = bar.abilities.filter((a) => a.listed !== undefined && a.judgement === 'passes');
  return {
    id,
    bar: bar.failures.length - leaving.length === 0 ? 'holds' : 'fails',
    answer: report.answer,
    headlineWorse: report.headline.worse,
    of,
    winShare: difference(WON_THE_GAME),
    survival: difference(SURVIVAL),
    score: difference(THE_RECKONINGS_SCORE),
    failures: bar.failures,
    leavesTheList: leaving.map(
      (a) =>
        `${anAbilityInWords(a.ability)} (the ${a.alignment} bots, ${a.mode} games) meets its bar: ${a.listed ?? ''}`,
    ),
  };
}

/** The standings in the aims' order (A9): the bar held first; then no headline figure worse; then the higher win
 *  share, survival and score (a figure with no value last); then the order drawn. */
export function theCandidatesInTheAimsOrder(standings: readonly ACandidatesStanding[]): ACandidatesStanding[] {
  const higherFirst = (a: number | null, b: number | null) => (b ?? -Infinity) - (a ?? -Infinity) || 0;
  return [...standings].sort(
    (a, b) =>
      (a.bar === 'holds' ? 0 : 1) - (b.bar === 'holds' ? 0 : 1) ||
      (a.headlineWorse ? 1 : 0) - (b.headlineWorse ? 1 : 0) ||
      higherFirst(a.winShare, b.winShare) ||
      higherFirst(a.survival, b.survival) ||
      higherFirst(a.score, b.score) ||
      (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );
}

/** Plays the league's `games`, each realm on its version, to their end or `turns` turns; the results in the games'
 *  order. The command's plays them in the vm; the tests' on the engine's modules. */
export type AWayOfPlayingALeague = (
  games: readonly ALeagueGame[],
  versions: Readonly<Record<ABotVersion, ABotVersionsWeights>>,
  turns: number,
) => Promise<ALeagueGamesResult[]>;

/** A search: today's version (and how the run named it), the weights moved, the seed, how many candidates and
 *  finalists, and the leagues' games. */
export interface ASearchOfTheWeights {
  today: ABotVersionsWeights;
  todayNamed: string;
  moves: readonly AWeightTheSearchMoves[];
  seed: number;
  candidates: number;
  finalists: number;
  /** The alignment the search aims at: its win share ranks the candidates (none: the seven alignments' average). */
  alignment?: string | null;
  /** The quick league's games and the full league's (by default the league's own), and the full league's rounds. */
  quickGames?: readonly ALeagueGame[];
  fullGames?: readonly ALeagueGame[];
  fullRounds?: number;
  turns?: number;
  /** Told each league as it ends (the command prints it). */
  told?: (line: string) => void;
  /** The figures today's bots miss that the bar lists (by default its own list). */
  listed?: readonly AFigureTodaysBotsMiss[];
}

/** What a search gives: the files it writes, by name, and its ranking. */
export interface TheSearchsOutcome {
  files: Record<string, string>;
  proposed: ACandidateOfTheSearch | null;
  quick: ACandidatesStanding[];
  full: ACandidatesStanding[];
}

const asJson = (x: unknown) => JSON.stringify(x, null, 1) + '\n';

/** Runs the search: each candidate by the quick league, the best few by the full league, the best of them proposed. */
export async function searchTheWeights(
  search: ASearchOfTheWeights,
  playALeague: AWayOfPlayingALeague,
): Promise<TheSearchsOutcome> {
  const turns = search.turns ?? MAX_TURNS;
  const rounds = search.fullRounds ?? THE_FULL_LEAGUES_ROUNDS;
  const quickGames = search.quickGames ?? theLeaguesGames('quick');
  const fullGames = search.fullGames ?? theLeaguesGames('full', rounds);
  const told = search.told ?? (() => undefined);
  const aimedAt = search.alignment ?? null;
  const listed = search.listed ?? THE_FIGURES_TODAYS_BOTS_MISS;
  if (aimedAt !== null && !ALIGNMENTS.includes(aimedAt))
    throw new Error(`"${aimedAt}" isn't an alignment (${ALIGNMENTS.join(', ')}).`);
  const candidates = theCandidatesOfASearch(search.moves, search.seed, search.candidates);
  const versionOf = (c: ACandidateOfTheSearch) => theVersionOfACandidate(search.today, search.moves, c);
  const quick: ACandidatesStanding[] = [];
  for (const c of candidates) {
    const results = await playALeague(quickGames, { old: search.today, new: versionOf(c) }, turns);
    const standing = theStandingOfACandidate(c.id, results, 'quick', aimedAt, listed);
    quick.push(standing);
    told(`${c.id} (quick league): ${inWords(standing)}`);
  }
  const finalists = theCandidatesInTheAimsOrder(quick).slice(0, Math.max(0, search.finalists));
  const full: ACandidatesStanding[] = [];
  const fullResults = new Map<string, ALeagueGamesResult[]>();
  for (const f of finalists) {
    const c = candidates.find((x) => x.id === f.id);
    if (!c) continue;
    const results = await playALeague(fullGames, { old: search.today, new: versionOf(c) }, turns);
    fullResults.set(c.id, results);
    const standing = theStandingOfACandidate(c.id, results, 'full', aimedAt, listed);
    full.push(standing);
    told(`${c.id} (full league): ${inWords(standing)}`);
  }
  const best = theCandidatesInTheAimsOrder(full)[0];
  const proposed = candidates.find((c) => c.id === best?.id) ?? null;
  const files: Record<string, string> = {
    'the-search.json': asJson({
      today: search.todayNamed,
      seed: search.seed,
      aimedAt: aimedAt ?? THE_ALIGNMENTS_AVERAGE,
      moves: search.moves,
      leagues: { quickGames: quickGames.length, fullGames: fullGames.length, turns },
      candidates,
      quickInTheAimsOrder: theCandidatesInTheAimsOrder(quick),
      fullInTheAimsOrder: theCandidatesInTheAimsOrder(full),
      proposed: proposed?.id ?? null,
    }),
  };
  const results = proposed ? fullResults.get(proposed.id) : undefined;
  if (proposed && results) {
    files['proposed-weights.json'] = asJson(versionOf(proposed));
    files['league.json'] = asJson({
      league: { size: 'full', rounds, old: search.todayNamed, new: 'proposed-weights.json', turns },
      games: theLeaguesGamesInBrief(results),
      figures: theLeaguesFigures(results),
      eachGame: results,
    });
    const report = theLeaguesReport(results);
    const bar = theCompetenceBar(results, report, 'full', listed);
    files['league-report.md'] =
      `${theSearchInMarkdown(search, proposed)}\n${theLeaguesReportInMarkdown(report)}\n${theCompetenceBarInMarkdown(bar)}`;
    files['league-report.json'] = asJson({ ...report, competenceBar: bar });
  }
  return { files, proposed, quick, full };
}

/** The search's own lines at the head of the report: what was searched and what is proposed. */
function theSearchInMarkdown(search: ASearchOfTheWeights, proposed: ACandidateOfTheSearch): string {
  return [
    '## The tuning tool: the proposed weights',
    '',
    `From the seed ${String(search.seed)}, ${String(search.candidates)} candidates each played the quick league against today's weights (${search.todayNamed}); the best ${String(search.finalists)} by the aims in order (the competence bar; then no headline figure worse; then the win share, still in the game at turn 20 and the Reckoning's score of ${search.alignment ? `the ${search.alignment} bots` : "the alignments' average"}) played the full league. The proposal is ${proposed.id}:`,
    '',
    '| Weight | Today | Range searched | Proposed |',
    '|---|---|---|---|',
    ...search.moves.map(
      (m) =>
        `| ${m.alignment ? `${m.alignment}'s overlay: ` : ''}${m.kind}.${m.name} | ${String(m.today)} | ${String(m.range[0])} to ${String(m.range[1])} | ${String(proposed.values[m.entry])} |`,
    ),
    '',
  ].join('\n');
}

/** A standing in one line, for the console. */
function inWords(s: ACandidatesStanding): string {
  const signed = (x: number | null) => (x === null ? '-' : `${x >= 0 ? '+' : ''}${x.toFixed(3)}`);
  const leaving = s.leavesTheList.length ? ` (${String(s.leavesTheList.length)} listed figure(s) leave the list)` : '';
  return `the bar ${s.bar}${leaving}; the league's answer ${s.answer}; against today's weights, ${s.of === THE_ALIGNMENTS_AVERAGE ? "the alignments' average" : `the ${s.of} bots`}: the win share ${signed(s.winShare)}, still in the game at turn 20 ${signed(s.survival)}, the score ${signed(s.score)}`;
}

/** Writes the search's files into `dir` (made if it isn't there). */
export function writeTheSearchsFiles(dir: string, files: Readonly<Record<string, string>>): void {
  fs.mkdirSync(dir, { recursive: true });
  for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), text);
}
