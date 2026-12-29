// How long a test may take before Vitest stops it: a limit sized to the work the test does (one helper for every
// test that needs one).
//
// Vitest's own limit, 5 s (a hook's, 10 s), suits a test that reads a few files or calls a function, or asks ESLint for
// one file's config or lints one file without types: under a second even on GitHub's runners. A test that builds the
// site, builds a TypeScript program, runs a tool over the tree, reads every file of src/, boots a portal in jsdom,
// stages a turn on the engine's modules or plays a whole matrix game takes longer: on a runner, with the other tests of
// its job beside it, several times what it takes on a laptop. So it gets an allowance for each piece of that work,
// about five times the longest the piece has taken on GitHub's runners (each figure below), so a slow runner still
// passes and a test that hangs still stops. A property test gets an allowance for each input it tries, so KC_FULL's ten
// times the inputs get ten times the time. A hook or test that plays a whole matrix game must name it
// (static/a-hook-or-test-that-plays-a-whole-matrix-game-names-it-in-its-time-limit.test.ts).
//
// A limit, never a retry, a re-run or a smaller run instead (tests/README.md): a test passes the first time or fails.
// eslint.config.js refuses a `retry`, `retries` or `repeats` in any test file, and tests/setup/each.ts fails a test set
// to retry or repeat; tests/static/harness.test.ts checks both.

import { aCoverageRun, THE_COVERAGE_RUNS_CEILING_MS } from './the-coverage-runs-ceiling.mts';

/** A sized limit, as a run gives it: the ceiling in the coverage run (or the limit, if longer), else the limit. */
const asThisRunGivesIt = (timeout: number): number =>
  aCoverageRun() ? Math.max(timeout, THE_COVERAGE_RUNS_CEILING_MS) : timeout;

/** Each piece of work a test may do, and its allowance in milliseconds. */
export const ALLOWANCE_MS = {
  /** One build of the site with Vite (tools/building-the-site/build.ts), in the test's process or its own: three took 6.4 s on a runner
   *  (#182), about 2 s each. */
  siteBuilds: 10_000,
  /** One TypeScript program built: ts.createProgram, or ESLint's type-aware rules on a file TypeScript checks (ESLint
   *  builds its program first): up to 6.3 s on a runner. */
  typeScriptPrograms: 30_000,
  /** One run of a tool over the tree: knip, dependency-cruiser or ESLint's command line in its own process, ESLint's
   *  config for every file it lints, or the ratchet's count (which runs knip): up to 4.6 s on a runner (three of ESLint's
   *  command line side by side took 13.7 s on the nightly run). */
  toolRuns: 20_000,
  /** Every file of src/ (or of a copy of it, of a page, of the tests or of the repository) copied, removed, or read by
   *  its syntax tree: up to 3.2 s on a runner (three copies of the repository removed went past 10 s once, #239). */
  everyFileReads: 15_000,
  /** One portal booted in jsdom: its page parsed, every script of it run, its start-up on the fake database, the wait
   *  a page test gives that (0.9 s) and the few clicks or calls after it: up to 2.7 s on a runner, and past 5 s on a
   *  Windows laptop at full load. */
  pagesBooted: 14_000,
  /** One turn staged on the engine's modules (tests/lib/a-staged-turn-on-the-engines-modules.ts): the whole engine
   *  imported fresh, a world made, one turn resolved and its reports built: under 2.5 s on a runner, 5 s to 7 s on a
   *  Windows laptop at full load. */
  stagedTurnsPlayed: 12_500,
  /** One whole game of the balance matrix played on the engine (every turn up to MAX_TURNS), in the test's process,
   *  with what the test checks on each turn: bots-32 with a report for every realm every turn, as the reports test once
   *  played it, took up to 10.1 s on a runner (its hook failed #351 at Vitest's 10 s; 2.8 s on a laptop). */
  matrixGamesPlayed: 50_000,
} as const;

/** What a test does: how many of each piece of work. */
export type TheWork = { [piece in keyof typeof ALLOWANCE_MS]?: number };

/** A test's options for `work`: its time limit, the sum of its pieces' allowances. Only a limit. */
export function timeLimitForTheWork(work: TheWork): { timeout: number } {
  const timeout =
    (work.siteBuilds ?? 0) * ALLOWANCE_MS.siteBuilds +
    (work.typeScriptPrograms ?? 0) * ALLOWANCE_MS.typeScriptPrograms +
    (work.toolRuns ?? 0) * ALLOWANCE_MS.toolRuns +
    (work.everyFileReads ?? 0) * ALLOWANCE_MS.everyFileReads +
    (work.pagesBooted ?? 0) * ALLOWANCE_MS.pagesBooted +
    (work.stagedTurnsPlayed ?? 0) * ALLOWANCE_MS.stagedTurnsPlayed +
    (work.matrixGamesPlayed ?? 0) * ALLOWANCE_MS.matrixGamesPlayed;
  if (!(timeout > 0))
    throw new Error('A test given a time limit names the work it does: Vitest keeps 5 s for the rest.');
  return { timeout: asThisRunGivesIt(timeout) };
}

/** A test's options for a limit typed as a number, for work no allowance above names (yet): exactly that number,
 *  but the coverage run's ceiling there (or the number, if longer). Every limit a unit or scenario test gives comes
 *  from this file, so the coverage run can lift it (tests/static/harness.test.ts checks it). */
export function timeLimitGivenAsANumber(ms: number): { timeout: number } {
  if (!(ms > 0)) throw new Error('A time limit is a number of milliseconds above 0.');
  return { timeout: asThisRunGivesIt(ms) };
}

/** A property test's options: its time limit, `msEachRun` for each of the `runs` inputs it tries. */
export function timeLimitForPropertyRuns(runs: number, msEachRun: number): { timeout: number } {
  if (!(runs > 0 && msEachRun > 0)) throw new Error('A property test tries some inputs, each in some time.');
  return { timeout: asThisRunGivesIt(Math.ceil(runs * msEachRun)) };
}
