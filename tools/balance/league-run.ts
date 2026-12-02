// npm run league -- --old FILE --new FILE [--quick | --full] [--rounds N] [--jobs N] --out FILE: the league (B-17ae,
// the-league-an-old-and-a-new-bot-version-played-seat-for-seat.ts): two versions of the bots, each a weights file, play
// the league's deals seat for seat in the engine's vm, one worker a core (league-worker.ts), and the league writes each
// game's figures by version and each figure summed by version to FILE (JSON). The same files and options give the same
// FILE, byte for byte: nothing in it hangs on the clock or on the order the workers finish. It prints the minutes taken.
//
// A version's file is JSON: {"weights": <every kind and every name of the newest weights file, each a number>,
// "overlays": {<alignment>: <any kinds and names, each a number>}} ("overlays" may be left out). `newest` instead of a
// file plays the newest weights and overlays (src/engine/bots/the-weights-of-the-bots-first-version-…ts). A file that
// doesn't fit the newest version's schema is refused before any game is played (a maintainer's answer of 2 December:
// versions are weights files only; an older file that no longer fits is refused).
//
// Beside FILE it writes the league's report (B-17af, the-leagues-report-each-figure-judged-better-no-different-or-worse.ts):
// FILE-report.md for a pull request, its answer first in game terms, and FILE-report.json (FILE's `.json` dropped).
// The report ends with the competence bar (B-17ag, the-competence-bar-each-alignments-bots-held-to-the-maintainers-
// figures.ts): the full league judges it, and a full league whose new version fails the bar exits 1; the quick league
// only reports it. `npm run league -- --from FILE` writes the report and the bar of a league already played (FILE, the
// league's JSON) beside it, and plays no game.
//
// --quick (the default): 112 games; --full: 448 games a round, 5 rounds (--rounds N for more). Local only (a
// maintainer's answer of 2 December): no CI job runs it. It reads this checkout's src/ (the engine's bundle is built
// once, for every worker, as the matrix's vm half builds it).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { z } from 'zod';
import { KC_ALIGNMENTS } from '../../src/content/kingdoms-call-data.ts';
import {
  THE_OVERLAY_OF_EACH_ALIGNMENT_ON_THE_BOTS_FIRST_VERSIONS_WEIGHTS,
  THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION,
} from '../../src/engine/bots/the-weights-of-the-bots-first-version-what-a-unit-of-each-kind-of-result-is-worth.ts';
import {
  TheOverlayOfAnAlignmentOnABotVersionsWeightsSchema,
  TheWeightsOfABotVersionSchema,
} from '../../src/schemas/the-weights-of-a-bot-version-each-kind-of-result-and-the-names-of-its-weights.ts';
import { MAX_TURNS } from './matrix.ts';
import { forkPool } from './sides.ts';
import {
  EVERY_REALM,
  THE_FULL_LEAGUES_ROUNDS,
  theLeaguesFigures,
  theLeaguesGames,
  theLeaguesGamesInBrief,
  type ABotVersion,
  type ABotVersionsWeights,
  type ALeagueGame,
  type ALeagueGamesResult,
  type TheLeaguesSize,
} from './the-league-an-old-and-a-new-bot-version-played-seat-for-seat.ts';
import type { ALeagueJob, ALeagueReply } from './league-worker.ts';
import {
  theLeaguesReport,
  theLeaguesReportInMarkdown,
} from './the-leagues-report-each-figure-judged-better-no-different-or-worse.ts';
import {
  theCompetenceBar,
  theCompetenceBarInMarkdown,
} from './the-competence-bar-each-alignments-bots-held-to-the-maintainers-figures.ts';
import {
  isAnAbilitysFigure,
  isOneOfTheBotsResults,
} from './the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';

const WORKER = path.join(import.meta.dirname, 'league-worker.ts');

/** A version's file as the league reads it: the weights file, and what each alignment changes in it. */
const AVersionsFileSchema = z.object({
  weights: TheWeightsOfABotVersionSchema.strict(),
  overlays: z.partialRecord(z.enum(KC_ALIGNMENTS), TheOverlayOfAnAlignmentOnABotVersionsWeightsSchema).optional(),
});

/** The version named: `newest`, or a file read and checked against the newest version's schema. The file's own
 *  objects are handed on, so the turn's own check of the seats sees just what the file holds. */
export function theVersionFrom(named: string): ABotVersionsWeights {
  if (named === 'newest')
    return {
      weights: THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION,
      overlays: THE_OVERLAY_OF_EACH_ALIGNMENT_ON_THE_BOTS_FIRST_VERSIONS_WEIGHTS,
    };
  const held: unknown = JSON.parse(fs.readFileSync(named, 'utf8'));
  const checked = AVersionsFileSchema.safeParse(held);
  if (!checked.success)
    throw new Error(
      `${named} doesn't fit the newest version's weights: ${checked.error.issues
        .slice(0, 5)
        .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
        .join('; ')}`,
    );
  const file = held as { weights: unknown; overlays?: unknown };
  return file.overlays === undefined ? { weights: file.weights } : { weights: file.weights, overlays: file.overlays };
}

/** The results lines of every realm a version played (B-17ax's), for the console. */
function theResultsInLines(results: readonly ALeagueGamesResult[]): string[] {
  return theLeaguesFigures(results)
    .filter(
      (f) => f.figure.endsWith(` | ${EVERY_REALM}`) && isOneOfTheBotsResults(f.figure) && !isAnAbilitysFigure(f.figure),
    )
    .map((f) => {
      const mean = ([sum, count]: [number, number]) => (count ? (sum / count).toFixed(3) : '-');
      const base = f.figure.slice(0, -` | ${EVERY_REALM}`.length);
      return `  ${base}: old ${mean(f.old)}, new ${mean(f.new)} (${f.difference == null ? '-' : (f.difference >= 0 ? '+' : '') + f.difference.toFixed(3)})`;
    });
}

/** The report's file beside the league's: `league.json` gives `league-report` (.md and .json). */
const theReportsFileBeside = (out: string): string => `${out.replace(/\.json$/, '')}-report`;

/** The engine's bundle from this checkout's src/, built at the first league a process plays. */
const theEnginesBundle: { built?: string } = {};

/** Plays the league's `games` in the engine's vm, `jobs` at a time (one worker a core by default), each realm on its
 *  version, to their end or `turns` turns: the results in the games' order, or the games that failed. The engine's
 *  bundle is built from this checkout once a process, for every worker (the tuning tool plays many leagues). */
export async function playTheLeaguesGamesInTheVm(
  games: readonly ALeagueGame[],
  versions: Readonly<Record<ABotVersion, ABotVersionsWeights>>,
  turns: number = MAX_TURNS,
  jobs: number = os.availableParallelism(),
): Promise<{ ok: true; results: ALeagueGamesResult[] } | { ok: false; errors: string[] }> {
  theEnginesBundle.built ??= execFileSync(
    process.execPath,
    [
      '--disable-warning=MODULE_TYPELESS_PACKAGE_JSON',
      path.join(import.meta.dirname, '..', '..', 'tests', 'lib', 'engine.ts'),
      '--bundle-for-the-run',
    ],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] },
  );
  process.env['KC_ENGINE_BUNDLE'] = theEnginesBundle.built;
  // the biggest maps first, so the last games to finish are short ones
  const queue: ALeagueJob[] = [...games]
    .sort((a, b) => b.realms - a.realms)
    .map((game) => ({ game, versions: { old: versions.old, new: versions.new }, turns }));
  const done = new Map<string, ALeagueGamesResult>();
  const errors: string[] = [];
  for (const r of await forkPool<ALeagueReply>(WORKER, queue, jobs)) {
    if (r.ok) done.set(r.result.id, r.result);
    else errors.push(`${r.id}: ${r.error}`);
  }
  if (errors.length) return { ok: false, errors };
  return { ok: true, results: games.flatMap((g) => done.get(g.id) ?? []) };
}

async function main(): Promise<number> {
  const { values } = parseArgs({
    options: {
      old: { type: 'string' },
      new: { type: 'string' },
      quick: { type: 'boolean', default: false },
      full: { type: 'boolean', default: false },
      rounds: { type: 'string' },
      jobs: { type: 'string' },
      out: { type: 'string' },
      from: { type: 'string' },
    },
  });
  if (values.from) {
    // the report and the bar of a league already played, from its JSON: no game is played
    const checked = ALeaguesFileSchema.safeParse(JSON.parse(fs.readFileSync(values.from, 'utf8')));
    if (!checked.success) {
      console.log(
        `${values.from} isn't a league's file as npm run league writes it: ${checked.error.issues
          .slice(0, 5)
          .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
          .join('; ')}`,
      );
      return 1;
    }
    const results: ALeagueGamesResult[] = checked.data.eachGame;
    const { bar } = writeTheReport(results, checked.data.league.size, values.from);
    return bar.verdict === 'fails' ? 1 : 0;
  }
  if (!values.old || !values.new || !values.out) {
    console.log(
      'npm run league -- --old FILE --new FILE [--quick | --full] [--rounds N] [--jobs N] --out FILE\n' +
        'npm run league -- --from FILE (the report and the competence bar of a league already played)',
    );
    return 1;
  }
  if (values.quick && values.full) {
    console.log('--quick or --full, not both.');
    return 1;
  }
  const size: TheLeaguesSize = values.full ? 'full' : 'quick';
  const rounds = values.rounds === undefined ? THE_FULL_LEAGUES_ROUNDS : Number(values.rounds);
  if (!Number.isInteger(rounds) || rounds < 1) {
    console.log(`--rounds takes a whole number of rounds, 1 or more, not "${values.rounds ?? ''}".`);
    return 1;
  }
  const jobs = Number(values.jobs) || os.availableParallelism();
  const versions: Record<ABotVersion, ABotVersionsWeights> = {
    old: theVersionFrom(values.old),
    new: theVersionFrom(values.new),
  };
  const games = theLeaguesGames(size, rounds);
  const t0 = performance.now();
  const played = await playTheLeaguesGamesInTheVm(games, versions, MAX_TURNS, jobs);
  const minutes = (performance.now() - t0) / 60_000;
  if (!played.ok) {
    console.log(`${String(played.errors.length)} league game(s) failed:\n${played.errors.join('\n')}`);
    return 1;
  }
  const results = played.results;
  const brief = theLeaguesGamesInBrief(results);
  const out = {
    league: { size, rounds: size === 'full' ? rounds : 1, old: values.old, new: values.new, turns: MAX_TURNS },
    games: brief,
    figures: theLeaguesFigures(results),
    eachGame: results,
  };
  fs.writeFileSync(values.out, JSON.stringify(out, null, 1) + '\n');
  const { theReportsFile, markdown, bar } = writeTheReport(results, size, values.out);
  console.log(
    [
      `The league (${size}): ${String(results.length)} games in ${minutes.toFixed(1)} min, ${String(Math.min(jobs, games.length))} at a time; old ${values.old}, new ${values.new}.`,
      `${String(brief.ended)} games ended (${String(results.length - brief.ended)} reached turn ${String(MAX_TURNS)} with no winner); won by old ${String(brief.wonBy.old)}, by new ${String(brief.wonBy.new)}.`,
      `Each realm's results, the mean by version (new less old):`,
      ...theResultsInLines(results),
      `Every figure by version, and each game: ${values.out}`,
      '',
      ...markdown.split('\n').slice(0, markdown.split('\n').indexOf('## Each figure, a version and a mode apart')),
      `The report, every figure judged by the noise rule: ${theReportsFile}.md (Markdown) and ${theReportsFile}.json.`,
    ].join('\n'),
  );
  return bar.verdict === 'fails' ? 1 : 0;
}

/** The league's report and its competence bar (B-17ag), written beside `out`; the bar's verdict printed. */
function writeTheReport(results: readonly ALeagueGamesResult[], size: TheLeaguesSize, out: string) {
  const report = theLeaguesReport(results);
  const bar = theCompetenceBar(results, report, size);
  const theReportsFile = theReportsFileBeside(out);
  const markdown = theLeaguesReportInMarkdown(report) + '\n' + theCompetenceBarInMarkdown(bar);
  fs.writeFileSync(`${theReportsFile}.md`, markdown);
  fs.writeFileSync(`${theReportsFile}.json`, JSON.stringify({ ...report, competenceBar: bar }, null, 1) + '\n');
  console.log([`The competence bar: ${bar.verdict}.`, ...bar.failures.map((x) => `  ${x}`)].join('\n'));
  return { theReportsFile, markdown, bar };
}

/** The league's JSON as league-run writes it, read back for its report (--from). */
const AVersionsFiguresSchema = z.record(z.string(), z.tuple([z.number(), z.number()]));
const ALeaguesFileSchema = z.object({
  league: z.object({ size: z.enum(['quick', 'full']) }),
  eachGame: z.array(
    z.object({
      id: z.string(),
      deal: z.string(),
      side: z.enum(['as dealt', 'mirrored']),
      seed: z.number(),
      realms: z.number(),
      mode: z.enum(['normal', 'hostile']),
      versions: z.array(z.enum(['old', 'new'])),
      turns: z.number(),
      ended: z.boolean(),
      winner: z.number().nullable(),
      stats: z.object({ old: AVersionsFiguresSchema, new: AVersionsFiguresSchema }),
    }),
  ),
});

if (path.resolve(process.argv[1] ?? '') === import.meta.filename) {
  main().then(
    (code) => (process.exitCode = code),
    (e: unknown) => {
      console.error(e);
      process.exitCode = 1;
    },
  );
}
