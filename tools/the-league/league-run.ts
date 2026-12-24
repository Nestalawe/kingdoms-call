// npm run league -- --old FILE --new FILE [--quick | --full] [--rounds N] [--jobs N] --out FILE: the league
// (the-league-an-old-and-a-new-bot-version-played-seat-for-seat.ts): two versions of the bots, each a weights file,
// play the league's deals seat for seat in the engine's vm, one worker a core (league-worker.ts), and the league writes
// each game's figures by version and each figure summed by version to FILE (JSON). The same files and options give the
// same FILE, byte for byte: nothing in it hangs on the clock or on the order the workers finish. It prints the minutes
// taken.
//
// A version's file is JSON: {"weights": <every kind and every name of the newest weights file, each a number>,
// "overlays": {<alignment>: <any kinds and names, each a number>}} ("overlays" may be left out). `newest` instead of a
// file plays the newest weights and overlays (src/engine/bots/the-weights-of-the-bots-first-version-…ts). A file that
// doesn't fit the newest version's schema is refused before any game is played (a maintainer's answer of 2 December:
// versions are weights files only; an older file that no longer fits is refused).
//
// Beside FILE it writes the league's report (the-leagues-report-each-figure-judged-better-no-different-or-worse.ts):
// FILE-report.md for a pull request, its answer first in game terms, and FILE-report.json (FILE's `.json` dropped).
// The report ends with the competence bar (the-competence-bar-each-alignments-bots-held-to-the-maintainers-
// figures.ts): the full league judges it, and a full league whose new version fails the bar exits 1 (each exit code:
// theLeaguesExitCode, and the tool's README); the quick league
// only reports it. `npm run league -- --from FILE [--out OUT]` writes the report and the bar of a league already played
// (FILE, the league's JSON), and plays no game: where --out OUT puts a played league's report, or beside FILE without
// --out. Neither a league played nor one read again overwrites a report already kept there: it refuses before any game
// is played or read, naming --out.
//
// --outside SEAT (the-leagues-outside-seats-the-scripted-realm-and-a-recorded-realm.ts; may be given more than
// once): `scripted` seats the matrix's scripted realm at realm 0 of every deal; "recording FILE" adds a recorded game's
// own deal, the recording holding its realm, its refused orders played as Defend and their share reported. A recording
// whose realm is not the scripted game's realm 0 is refused before any game is played. A recording's game needs site/
// built (npm run build): the player portal's form is booted to judge its orders.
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
import { MAX_TURNS, SCRIPTED_REALM } from '../the-seeded-games-their-setup-and-their-figures/matrix.ts';
import { theRecordingIn } from '../claudes-turns/a-played-game-recorded-turn-by-turn-and-replayed-exactly.ts';
import { theGameToReplay } from '../claudes-turns/a-realms-turn-replayed-from-its-seed-in-the-engines-vm.ts';
import {
  theSeatNamed,
  type ARecordedTurnTheLeaguePlays,
} from './the-leagues-outside-seats-the-scripted-realm-and-a-recorded-realm.ts';
import { forkPool } from '../the-seeded-games-their-setup-and-their-figures/sides.ts';
import {
  EVERY_REALM,
  THE_FULL_LEAGUES_ROUNDS,
  theDealOfARecording,
  theLeaguesFigures,
  theLeaguesGames,
  theLeaguesGamesInBrief,
  withTheScriptedRealmInEveryGame,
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
  whereAPlayedLeaguesReportGoes,
  whereTheReportOfALeagueReadAgainGoes,
} from './the-leagues-report-each-figure-judged-better-no-different-or-worse.ts';
import {
  theCompetenceBar,
  theCompetenceBarInMarkdown,
  theLeaguesExitCode,
} from './the-competence-bar-each-alignments-bots-held-to-the-maintainers-figures.ts';
import {
  isAnAbilitysFigure,
  isOneOfTheBotsResults,
} from '../the-seeded-games-their-setup-and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';

const WORKER = path.join(import.meta.dirname, 'league-worker.ts');

/** A version's file as the league reads it: the weights file, and what each alignment changes in it. */
const AVersionsFileSchema = z.object({
  weights: TheWeightsOfABotVersionSchema.strict(),
  overlays: z.partialRecord(z.enum(KC_ALIGNMENTS), TheOverlayOfAnAlignmentOnABotVersionsWeightsSchema).optional(),
});

/** The version named: `newest`, or a file read and checked against the newest version's schema. The file's own
 *  objects are handed on, so the turn's own check of the seats sees just what the file holds. */
export function theVersionFrom(seat: string): ABotVersionsWeights {
  const theSeat = theSeatNamed(seat);
  if (theSeat.kind !== 'a bot version')
    throw new Error(
      `--old and --new each take a bot version (a weights file, or newest), not "${seat}": an outside seat is --outside's`,
    );
  const { named } = theSeat;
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

/** The results lines of every realm a version played (the bots' results), for the console. */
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

/** The engine's bundle from this checkout's src/, built at the first league a process plays. */
const theEnginesBundle: { built?: string } = {};

/** A recording as a league seat plays it: the realm it holds and its turns, by its file. */
export type TheLeaguesRecordings = Readonly<Record<string, { realm: number; turns: ARecordedTurnTheLeaguePlays[] }>>;

/** Plays the league's `games` in the engine's vm, `jobs` at a time (one worker a core by default), each realm on its
 *  version, to their end or `turns` turns: the results in the games' order, or the games that failed. The engine's
 *  bundle is built from this checkout once a process, for every worker (the tuning tool plays many leagues). A
 *  recording's game takes its recording from `recordings`, by its file. */
export async function playTheLeaguesGamesInTheVm(
  games: readonly ALeagueGame[],
  versions: Readonly<Record<ABotVersion, ABotVersionsWeights>>,
  turns: number = MAX_TURNS,
  jobs: number = os.availableParallelism(),
  recordings: TheLeaguesRecordings = {},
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
    .map((game) => {
      const recording = game.outside?.seat === 'recording' ? recordings[game.outside.file] : undefined;
      return { game, versions: { old: versions.old, new: versions.new }, turns, ...(recording ? { recording } : {}) };
    });
  const done = new Map<string, ALeagueGamesResult>();
  const errors: string[] = [];
  for (const r of await forkPool<ALeagueReply>(WORKER, queue, jobs)) {
    if (r.ok) done.set(r.result.id, r.result);
    else errors.push(`${r.id}: ${r.error}`);
  }
  if (errors.length) return { ok: false, errors };
  return { ok: true, results: games.flatMap((g) => done.get(g.id) ?? []) };
}

/** Set once the league's games start: a throw before then is a refusal (a weights file or a seat it won't take, a file
 *  that isn't a league's), and one after it a failure (theLeaguesExitCode). */
let theLeagueHasBegun = false;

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
      outside: { type: 'string', multiple: true },
    },
  });
  if (values.from) {
    // the report and the bar of a league already played, from its JSON: no game is played
    const where = whereTheReportOfALeagueReadAgainGoes(values.from, values.out, fs.existsSync);
    if (!where.ok) {
      console.log(where.refused);
      return theLeaguesExitCode('refused');
    }
    const checked = ALeaguesFileSchema.safeParse(JSON.parse(fs.readFileSync(values.from, 'utf8')));
    if (!checked.success) {
      console.log(
        `${values.from} isn't a league's file as npm run league writes it: ${checked.error.issues
          .slice(0, 5)
          .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
          .join('; ')}`,
      );
      return theLeaguesExitCode('refused');
    }
    theLeagueHasBegun = true;
    const results: ALeagueGamesResult[] = checked.data.eachGame;
    const { theReportsFile, bar } = writeTheReport(results, checked.data.league.size, where.theReportsFile);
    console.log(`The report and the competence bar: ${theReportsFile}.md (Markdown) and ${theReportsFile}.json.`);
    return theLeaguesExitCode(bar.verdict);
  }
  if (!values.old || !values.new || !values.out) {
    console.log(
      'npm run league -- --old FILE --new FILE [--outside scripted] [--outside "recording FILE"] [--quick | --full] [--rounds N] [--jobs N] --out FILE\n' +
        'npm run league -- --from FILE [--out FILE] (the report and the competence bar of a league already played)',
    );
    return theLeaguesExitCode('refused');
  }
  if (values.quick && values.full) {
    console.log('--quick or --full, not both.');
    return theLeaguesExitCode('refused');
  }
  // a report already kept beside --out is never written over: refused before any game is played
  const where = whereAPlayedLeaguesReportGoes(values.out, fs.existsSync);
  if (!where.ok) {
    console.log(where.refused);
    return theLeaguesExitCode('refused');
  }
  const size: TheLeaguesSize = values.full ? 'full' : 'quick';
  const rounds = values.rounds === undefined ? THE_FULL_LEAGUES_ROUNDS : Number(values.rounds);
  if (!Number.isInteger(rounds) || rounds < 1) {
    console.log(`--rounds takes a whole number of rounds, 1 or more, not "${values.rounds ?? ''}".`);
    return theLeaguesExitCode('refused');
  }
  const jobs = Number(values.jobs) || os.availableParallelism();
  const versions: Record<ABotVersion, ABotVersionsWeights> = {
    old: theVersionFrom(values.old),
    new: theVersionFrom(values.new),
  };
  const outside = (values.outside ?? []).map(theSeatNamed);
  let games = theLeaguesGames(size, rounds);
  if (outside.some((s) => s.kind === 'scripted')) games = withTheScriptedRealmInEveryGame(games);
  const recordings: Record<string, { realm: number; turns: ARecordedTurnTheLeaguePlays[] }> = {};
  for (const seat of outside) {
    if (seat.kind === 'a bot version') {
      console.log(`--outside takes scripted or "recording FILE", not a bot version ("${seat.named}").`);
      return theLeaguesExitCode('refused');
    }
    if (seat.kind !== 'recording' || seat.file in recordings) continue;
    const recording = theRecordingIn(seat.file);
    const spec = theGameToReplay(recording.game, recording.seed);
    if (spec.group !== 'scripted' || recording.realm !== SCRIPTED_REALM) {
      console.log(
        `${seat.file} holds realm ${String(recording.realm)} of ${recording.game}: a recording seat holds the realm a person plays, realm 0 of a scripted game.`,
      );
      return theLeaguesExitCode('refused');
    }
    recordings[seat.file] = { realm: recording.realm, turns: recording.turns };
    games = [...games, ...theDealOfARecording(spec, recording.realm, seat.file, Object.keys(recordings).length)];
  }
  const t0 = performance.now();
  theLeagueHasBegun = true;
  const played = await playTheLeaguesGamesInTheVm(games, versions, MAX_TURNS, jobs, recordings);
  const minutes = (performance.now() - t0) / 60_000;
  if (!played.ok) {
    console.log(`${String(played.errors.length)} league game(s) failed:\n${played.errors.join('\n')}`);
    return theLeaguesExitCode('failed');
  }
  const results = played.results;
  const brief = theLeaguesGamesInBrief(results);
  const out = {
    league: {
      size,
      rounds: size === 'full' ? rounds : 1,
      old: values.old,
      new: values.new,
      outside: values.outside ?? [],
      turns: MAX_TURNS,
    },
    games: brief,
    figures: theLeaguesFigures(results),
    eachGame: results,
  };
  fs.writeFileSync(values.out, JSON.stringify(out, null, 1) + '\n');
  const { theReportsFile, markdown, bar } = writeTheReport(results, size, where.theReportsFile);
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
  return theLeaguesExitCode(bar.verdict);
}

/** The league's report and its competence bar, written to `theReportsFile` (.md and .json); the bar's
 *  verdict printed. */
function writeTheReport(results: readonly ALeagueGamesResult[], size: TheLeaguesSize, theReportsFile: string) {
  const report = theLeaguesReport(results);
  const bar = theCompetenceBar(results, report, size);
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
      versions: z.array(z.enum(['old', 'new', 'outside'])),
      outside: z
        .object({
          seat: z.enum(['scripted', 'recording']),
          realm: z.number(),
          file: z.string().exactOptional(),
          orders: z.number().exactOptional(),
          refusedOrders: z.number().exactOptional(),
          turnsPastItsLast: z.number().exactOptional(),
        })
        .exactOptional(),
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
      process.exitCode = theLeaguesExitCode(theLeagueHasBegun ? 'failed' : 'refused');
    },
  );
}
