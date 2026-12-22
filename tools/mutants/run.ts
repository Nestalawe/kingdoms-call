// npm run mutants -- <folder> [--only <patch>,…] [--resume] [--may-change <folder>,…]: the mutant scorer (plan P1-21a). A script, so the score
// is the same whoever runs it: no agent judges. Each mutant is a small fault written as a patch, and the question is
// "would the checks notice it?".
//
// - The base is this checkout's HEAD commit, and the tree must be clean (no uncommitted change to a tracked file), so a
//   test committed for a mutant is in place when that mutant is scored again. The table names the commit.
// - The folder holds the patches (*.patch, scored in name order), and gets results.json and each stage's output
//   (logs/<patch>/<stage>.log). It must be one git would never commit (outside the repository, or one git ignores
//   there): the patches say where the tests are weak, and this repository is public.
// - results.json is written after the control run and again after each patch (to another file, then renamed, so a
//   killed run never leaves half of one): the base commit, the control's stage times, the limits, and every patch
//   scored so far, each with the SHA-256 of its patch file.
// - A patch is a `git diff` of files under src/, after a header with an `Area:` line and an `Imitates:` line (the real
//   bug it imitates). git apply skips the header. A patch is **broken** (the mutator's mistake, never "survived") when
//   it has no header, changes a file outside src/ (a test, a tool, a baseline or a config changed could let any fault
//   "survive"), git apply refuses it, or npm run build fails on it. --may-change names other folders a session's
//   patches may change too (the fake, tests/lib/; a tool, tools/); a test file (*.test.*, *.spec.*) or a balance
//   baseline (tests/balance/baseline/) is still broken there.
// - Each patch is scored in a throwaway git worktree of the base (in the system's temporary folder, kc-mutant-…), with
//   node_modules copied in copy-on-write without its caches; the worktree is removed afterwards, on Ctrl-C too, and a
//   run that was killed leaves one the next run removes. One patch at a time: each stage already uses every core, and a
//   test timed out by load would read as "caught".
// - The stages: npm run build (red means broken), then the compiler (npm run typecheck), lint (npm run lint and npm run
//   lint:arch), the tests (npm test, with Vitest's JSON report, stopping at the first failing test: --bail 1), the
//   access layer's tests (npm run test:db) and the balance matrix (npm run balance). The first four run on every patch;
//   the access layer's only on a patch that changes src/db/ or supabase/, when the local database was up at the start
//   (its API's port answered; the control ran them green), and "skipped" otherwise; the balance only when every stage
//   before it is green, and is "skipped" otherwise (it can't change the verdict then: P1-21l). **Caught**: any stage
//   red, or stopped at its time limit ("timed out"). **Survived**: every stage green or skipped. A lint red whose only
//   ESLint findings are rules its files already suppress (eslint-suppressions.json: a count gone one over) or
//   suppressions left unused, with the import rules green, still reads caught, its reason saying it may be the
//   patch's style, not its fault (lintRedForItsStyle). Prettier, the ratchet and knip judge how a
//   change is written, not what it does: not stages.
// - The control run comes first: the same stages on the base with no patch. Any red, and it stops (on a red base every
//   mutant would read "caught"). Each stage's time limit is five times its time there, and at least a minute.
// - --resume carries on a run that stopped: it reads results.json, and refuses (with the reason) when there is none,
//   when it can't be read, or when it was scored on another base commit. The control isn't run again (its times and
//   limits come from the file), and a patch already scored whose file is byte for byte the same (the same SHA-256) is
//   not scored again; a new or changed patch is. A result of a patch outside the run (--only) stays in the file.
//   Without --resume, a run starts afresh and writes a new results.json.
// - The environment is the caller's without KC_SITE, KC_FULL, KC_JOBS and KC_SEED, so the run repeats exactly. It stops
//   when CI is set: the scoring run is never in CI (tests/static/harness.test.ts checks no workflow names it).
//
// Exit 0 once every patch is scored, whatever the score; exit 1 when it stops before scoring.
// Its test: tests/unit/the-mutant-scorer-tells-caught-survived-and-broken-apart.test.ts, on a made-up repository.
import { spawnSync, type ChildProcess } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { z } from 'zod';
import { npm } from '../starting-a-program/starting-a-program-on-any-computer.ts';
import { startStoppable, stopWithAllItStarted } from '../starting-a-program/stopping-a-program-and-all-it-started.ts';

export type StageName = 'build' | 'compiler' | 'lint' | 'tests' | 'db' | 'balance';
/** The stages in the order they run. The build first: red there means the patch is broken. */
export const STAGES: readonly StageName[] = ['build', 'compiler', 'lint', 'tests', 'db', 'balance'];
/** A stage's time limit: this many times its time in the control run… */
export const LIMIT_TIMES_THE_CONTROL = 5;
/** …and never less than this, so a stage the control ran in a moment isn't read as hung on a busy machine. */
export const LEAST_LIMIT_MS = 60_000;
/** The variables a stage runs without, so its run is the default one: the seed and sizes vitest.config.mts sets. */
export const ENVIRONMENT_LEFT_OUT = ['KC_SITE', 'KC_FULL', 'KC_JOBS', 'KC_SEED'] as const;
/** The worktrees' names start with this, in the system's temporary folder. */
export const WORKTREE_PREFIX = 'kc-mutant-';

/** "skipped": the balance, not run because a stage before it is red or timed out; the access layer's tests, not run
 *  because the patch changes nothing they test or the local database wasn't up. */
export type Outcome = 'green' | 'red' | 'timed out' | 'skipped';
export interface StageResult {
  stage: StageName;
  outcome: Outcome;
  ms: number;
}
export type Verdict = 'caught' | 'survived' | 'broken';
export interface PatchResult {
  patch: string;
  /** The SHA-256 of the patch file, in hex: --resume scores a patch again when its file has changed. */
  patchSha256: string;
  area: string;
  imitates: string;
  result: Verdict;
  /** Why it is broken, or which stages caught it. */
  why: string;
  redStages: StageName[];
  failedTests: string[];
  stages: StageResult[];
}

/** Stops the run before anything is scored (exit 1), with a one-line reason. */
class Stop extends Error {}

/** What results.json holds: written after the control run and after each patch, read by --resume. */
export interface SavedRun {
  base: string;
  control: StageResult[];
  limits: Partial<Record<StageName, number>>;
  patches: PatchResult[];
}
const stageNameSchema = z.custom<StageName>((v) => STAGES.some((s) => s === v));
const stageResultSchema = z.object({
  stage: stageNameSchema,
  outcome: z.enum(['green', 'red', 'timed out', 'skipped']),
  ms: z.number(),
});
const savedRunSchema = z.object({
  base: z.string(),
  control: z.array(stageResultSchema),
  limits: z.partialRecord(stageNameSchema, z.number()),
  patches: z.array(
    z.object({
      patch: z.string(),
      patchSha256: z.string(),
      area: z.string(),
      imitates: z.string(),
      result: z.enum(['caught', 'survived', 'broken']),
      why: z.string(),
      redStages: z.array(stageNameSchema),
      failedTests: z.array(z.string()),
      stages: z.array(stageResultSchema),
    }),
  ),
});

/** A file's SHA-256, in hex. */
function sha256Of(file: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

/** Writes results.json to another file beside it, then renames that over it: a killed run leaves the old file or the
 *  new one, never half of one. */
function writeSavedRun(file: string, run: SavedRun): void {
  const partial = `${file}.partial`;
  fs.writeFileSync(partial, JSON.stringify(run, null, 2) + '\n');
  fs.renameSync(partial, file);
}

/** The run --resume carries on, read from results.json, with its limits; a Stop when it can't carry it on. */
function savedRunToResume(file: string, commit: string): { run: SavedRun; limits: Map<StageName, number> } {
  if (!fs.existsSync(file))
    throw new Stop(`no results.json in ${path.dirname(file)} to carry on from: run without --resume.`);
  let parsed: unknown;
  try {
    parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    parsed = undefined;
  }
  const saved = savedRunSchema.safeParse(parsed);
  if (!saved.success)
    throw new Stop(`${file} is not a scorer's results: run without --resume to score every patch again.`);
  const run = saved.data;
  if (run.base !== commit)
    throw new Stop(
      `results.json was scored on ${run.base}, not on this HEAD (${commit}): run without --resume to score every patch again.`,
    );
  const limits = new Map<StageName, number>();
  for (const stage of STAGES) {
    const ms = run.limits[stage];
    // A run scored before the db stage was added has no limit for it, and its control didn't run it: it stays skipped.
    if (ms === undefined && stage !== 'db') throw new Stop(`${file} has no limit for ${stage}: run without --resume.`);
    limits.set(stage, ms ?? LEAST_LIMIT_MS);
  }
  return { run, limits };
}

/** The commands a stage runs, each an argument list (the program first). The tests' stops at the first failing test
 *  (one failing test is enough to triage) and writes Vitest's JSON report. */
export function stageCommands(stage: StageName, logDir: string): string[][] {
  switch (stage) {
    case 'build':
      return [['npm', 'run', 'build']];
    case 'compiler':
      return [['npm', 'run', 'typecheck']];
    case 'lint':
      return [
        ['npm', 'run', 'lint'],
        ['npm', 'run', 'lint:arch'],
      ];
    case 'tests':
      return [
        [
          'npm',
          'test',
          '--',
          '--bail',
          '1',
          '--reporter=default',
          '--reporter=json',
          `--outputFile.json=${path.join(logDir, 'vitest.json')}`,
        ],
      ];
    case 'db':
      return [['npm', 'run', 'test:db']];
    case 'balance':
      return [['npm', 'run', 'balance']];
  }
}

/** Red or timed out: a stage that catches. */
const isRed = (outcome: Outcome): boolean => outcome === 'red' || outcome === 'timed out';

/** Caught if any stage after the build is red or timed out; survived if all are green (a skipped stage follows a red
 *  one, so it never stands alone). */
export function verdictOf(stages: readonly StageResult[]): { result: 'caught' | 'survived'; redStages: StageName[] } {
  const redStages = stages.filter((s) => s.stage !== 'build' && isRed(s.outcome)).map((s) => s.stage);
  return { result: redStages.length ? 'caught' : 'survived', redStages };
}

/** Each stage's time limit: five times its time in the control run, and at least a minute. */
export function limitsFrom(control: readonly StageResult[]): Map<StageName, number> {
  return new Map(control.map((s) => [s.stage, Math.max(LEAST_LIMIT_MS, LIMIT_TIMES_THE_CONTROL * s.ms)]));
}

/** The header's `Area:` and `Imitates:` lines (before the first `diff --git`), or null when either is missing. */
export function headerOf(patchText: string): { area: string; imitates: string } | null {
  const start = patchText.search(/^diff --git /m);
  const header = start < 0 ? patchText : patchText.slice(0, start);
  const area = /^Area:[ \t]*(\S.*)$/m.exec(header)?.[1]?.trim();
  const imitates = /^Imitates:[ \t]*(\S.*)$/m.exec(header)?.[1]?.trim();
  return area && imitates ? { area, imitates } : null;
}

/** A test file or a balance baseline: what no patch may change, whatever --may-change names. */
const isATestOrABaseline = (file: string): boolean =>
  /\.(?:test|spec)\.[cm]?[jt]sx?$/.test(file) || file.startsWith('tests/balance/baseline/');

/** The files of a patch it may not change: those outside src/ and the folders `mayChange` names, and the test files
 *  and balance baselines anywhere but src/. */
export function filesAPatchMayNotChange(
  files: readonly string[],
  mayChange: readonly string[],
): { outside: string[]; testsOrBaselines: string[] } {
  const folders = ['src/', ...mayChange.map((f) => (f.endsWith('/') ? f : `${f}/`))];
  const inside = (file: string) => folders.some((folder) => file.startsWith(folder));
  return {
    outside: files.filter((f) => !inside(f)),
    testsOrBaselines: files.filter((f) => inside(f) && !f.startsWith('src/') && isATestOrABaseline(f)),
  };
}

const UNUSED_SUPPRESSIONS = 'There are suppressions left that do not occur anymore';
/** A file ESLint names (its stylish output): a line that is a whole path, from the root of a disk. */
const A_FILE = /^(?:[\\/]|[A-Za-z]:[\\/]).*\S$/;
/** A finding: "  12:5  error  <message>  <rule>". */
const A_FINDING = /^\s+\d+:\d+\s+error\s+.*\s{2}(@?[\w-]+(?:\/[\w-]+)?)$/;
const AN_ERROR = /^\s+\d+:\d+\s+error\s/;

/** Why a lint red may be a patch's style, not its fault: ESLint's output (`npm run lint`'s, in a worktree at `root`)
 *  holds only findings of rules their files already suppress (`suppressions`, eslint-suppressions.json: a count went
 *  one over) or says suppressions are left unused. Null when any other error is there, or none. */
export function lintRedForItsStyle(eslintOutput: string, root: string, suppressions: unknown): string | null {
  let file = '';
  const suppressed = new Map<string, Set<string>>();
  for (const line of eslintOutput.split(/\r?\n/)) {
    if (A_FILE.test(line)) {
      file = path.relative(root, line.trim()).split(path.sep).join('/');
      continue;
    }
    if (!AN_ERROR.test(line)) continue;
    const rule = A_FINDING.exec(line)?.[1];
    const count: unknown =
      rule === undefined ? undefined : fieldOf(fieldOf(fieldOf(suppressions, file), rule), 'count');
    if (rule === undefined || typeof count !== 'number' || count < 1) return null;
    suppressed.set(file, (suppressed.get(file) ?? new Set()).add(rule));
  }
  if (suppressed.size) {
    const named = [...suppressed].map(([f, rules]) => `${f}: ${[...rules].join(', ')}`).join('; ');
    return `its only lint findings are rules its files already suppress (${named}): maybe its style, not its fault`;
  }
  return eslintOutput.includes(UNUSED_SUPPRESSIONS)
    ? 'its only lint finding is suppressions it left unused: maybe its style, not its fault'
    : null;
}

/** A field of a JSON value, or undefined. */
function fieldOf(value: unknown, name: string): unknown {
  return typeof value === 'object' && value !== null && Object.hasOwn(value, name)
    ? Reflect.get(value, name)
    : undefined;
}

const vitestReport = z.object({
  testResults: z.array(
    z.object({
      name: z.string(),
      status: z.string(),
      message: z.string().optional(),
      assertionResults: z.array(z.object({ fullName: z.string(), status: z.string() })),
    }),
  ),
});

/** The failed tests in Vitest's JSON report: each failed test's full name, or a failed file's name and first line. */
export function failedTestsIn(reportText: string, root: string): string[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(reportText);
  } catch {
    return [];
  }
  const report = vitestReport.safeParse(parsed);
  if (!report.success) return [];
  return report.data.testResults.flatMap((file) => {
    const failed = file.assertionResults.filter((t) => t.status === 'failed').map((t) => t.fullName);
    if (failed.length || file.status !== 'failed') return failed;
    const firstLine = (file.message ?? '').split('\n')[0] ?? '';
    return [`${path.relative(root, file.name)}: ${firstLine}`.trim()];
  });
}

/** Whether the access layer's tests test a patch's files: one under src/db/ or supabase/. */
export const theAccessTestsTest = (files: readonly string[]): boolean =>
  files.some((f) => f.startsWith('src/db/') || f.startsWith('supabase/'));

/** Whether the local database is up: its API's port (supabase/config.toml's 54321) answers within a second. */
export function theLocalDatabaseIsUp(port = 54321): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.connect({ host: '127.0.0.1', port });
    const done = (up: boolean) => {
      socket.destroy();
      resolve(up);
    };
    socket.setTimeout(1_000, () => {
      done(false);
    });
    socket.once('connect', () => {
      done(true);
    });
    socket.once('error', () => {
      done(false);
    });
  });
}

// The stage running now, so Ctrl-C can stop it and remove its worktree.
let running: ChildProcess | undefined;
let currentWorktree: { root: string; dir: string } | undefined;

/** Runs a stage's commands one after another in `cwd`, their output into `logFile`. Red when any exits non-zero;
 *  "timed out" when they run past `limitMs` together, and then the running command and all it started are stopped
 *  (tools/starting-a-program/stopping-a-program-and-all-it-started.ts, on any computer). npm is started as
 *  tools/starting-a-program/ starts it, which Windows can run too. */
export async function runStage(
  commands: readonly (readonly string[])[],
  o: { cwd: string; env: NodeJS.ProcessEnv; logFile: string; limitMs: number },
): Promise<{ outcome: Outcome; ms: number; ran: ('green' | 'red')[] }> {
  const started = performance.now();
  // Each command's result, in order.
  const ran: ('green' | 'red')[] = [];
  fs.mkdirSync(path.dirname(o.logFile), { recursive: true });
  fs.writeFileSync(o.logFile, '');
  let outcome: Outcome = 'green';
  for (const [program, ...args] of commands) {
    if (program === undefined) continue;
    fs.appendFileSync(o.logFile, `$ ${[program, ...args].join(' ')}\n`);
    const left = o.limitMs - (performance.now() - started);
    const fd = fs.openSync(o.logFile, 'a');
    const result = await new Promise<'exited 0' | 'exited non-zero' | 'timed out'>((resolve) => {
      const command = program === 'npm' ? npm(args) : { file: program, args };
      const child = startStoppable(command, { cwd: o.cwd, env: o.env, stdio: ['ignore', fd, fd] });
      running = child;
      let timedOut = false;
      const timer = setTimeout(
        () => {
          timedOut = true;
          stopWithAllItStarted(child, 'SIGTERM');
          setTimeout(() => {
            stopWithAllItStarted(child, 'SIGKILL');
          }, 5_000).unref();
        },
        Math.max(0, left),
      );
      const done = (code: number | null) => {
        clearTimeout(timer);
        // What the command started and left behind dies with it.
        stopWithAllItStarted(child, 'SIGKILL');
        running = undefined;
        resolve(timedOut ? 'timed out' : code === 0 ? 'exited 0' : 'exited non-zero');
      };
      child.on('error', (e) => {
        fs.appendFileSync(o.logFile, `${e.message}\n`);
        done(1);
      });
      child.on('exit', done);
    });
    fs.closeSync(fd);
    if (result === 'timed out') {
      fs.appendFileSync(o.logFile, `\nStopped: past the stage's limit of ${String(o.limitMs)} ms.\n`);
      return { outcome: 'timed out', ms: Math.round(performance.now() - started), ran };
    }
    ran.push(result === 'exited 0' ? 'green' : 'red');
    if (result === 'exited non-zero') outcome = 'red';
  }
  return { outcome, ms: Math.round(performance.now() - started), ran };
}

function git(cwd: string, args: string[]): { ok: boolean; out: string; err: string } {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' });
  return { ok: r.status === 0, out: r.stdout, err: r.stderr };
}

/** The worktrees of kc-mutant-… a killed run left: removed. */
function removeLeftWorktrees(root: string, log: (line: string) => void): void {
  const list = git(root, ['worktree', 'list', '--porcelain']).out;
  for (const m of list.matchAll(/^worktree (.+)$/gm)) {
    // git writes C:/… on Windows; path.resolve gives the system's own form, as every other path here is.
    const dir = path.resolve(m[1] ?? '');
    if (path.basename(dir).startsWith(WORKTREE_PREFIX)) {
      log(`Removing a worktree a killed run left: ${dir}`);
      removeWorktree(root, dir);
    }
  }
}

function removeWorktree(root: string, dir: string): void {
  if (!git(root, ['worktree', 'remove', '--force', dir]).ok) {
    fs.rmSync(dir, { recursive: true, force: true });
    git(root, ['worktree', 'remove', '--force', dir]);
  }
}

/** node_modules copied copy-on-write (a plain copy where the file system can't), without its caches: every entry at
 *  its top level whose name starts with "." but npm's own (.bin and .package-lock.json). */
export function copyNodeModules(from: string, to: string): void {
  const top = path.join(from, 'node_modules');
  fs.cpSync(top, path.join(to, 'node_modules'), {
    recursive: true,
    mode: fs.constants.COPYFILE_FICLONE,
    verbatimSymlinks: true,
    filter: (source) => {
      if (path.dirname(source) !== top) return true;
      const name = path.basename(source);
      return !name.startsWith('.') || name === '.bin' || name === '.package-lock.json';
    },
  });
}

function makeWorktree(root: string, commit: string, tmp: string): string {
  const dir = fs.realpathSync.native(fs.mkdtempSync(path.join(tmp, WORKTREE_PREFIX)));
  currentWorktree = { root, dir };
  const added = git(root, ['worktree', 'add', '--detach', dir, commit]);
  if (!added.ok) throw new Error(`git worktree add failed: ${added.err.trim()}`);
  copyNodeModules(root, dir);
  return dir;
}

/** Ctrl-C (or a kill) while a stage runs: the stage and its worktree go too. */
export function stopNow(): void {
  if (running) stopWithAllItStarted(running, 'SIGKILL');
  if (currentWorktree) removeWorktree(currentWorktree.root, currentWorktree.dir);
  currentWorktree = undefined;
}

/** Runs every stage in a worktree of `commit` with `patchFile` applied (none: the control run). The worktree is removed
 *  afterwards. A patch git apply refuses returns its message instead. */
async function inWorktree(
  root: string,
  commit: string,
  tmp: string,
  patchFile: string | undefined,
  o: {
    env: NodeJS.ProcessEnv;
    logDir: string;
    limits?: Map<StageName, number>;
    /** Why the access layer's tests are skipped (null: they run). */
    skipTheDbStage: string | null;
  },
): Promise<{ refused: string } | { stages: StageResult[]; failedTests: string[]; lintForItsStyle: string | null }> {
  const dir = makeWorktree(root, commit, tmp);
  let lintForItsStyle: string | null = null;
  try {
    if (patchFile) {
      const applied = git(dir, ['apply', patchFile]);
      if (!applied.ok) return { refused: applied.err.trim().split('\n')[0] ?? 'refused' };
    }
    fs.rmSync(o.logDir, { recursive: true, force: true });
    const stages: StageResult[] = [];
    for (const stage of STAGES) {
      const limitMs = o.limits?.get(stage) ?? 24 * 60 * 60 * 1000;
      const logFile = path.join(o.logDir, `${stage}.log`);
      // The balance once a stage before it is red: the verdict is "caught" already, whatever it would say.
      const redBefore = stages.filter((s) => isRed(s.outcome)).map((s) => `${s.stage} ${s.outcome}`);
      if (stage === 'db' && o.skipTheDbStage !== null) {
        fs.writeFileSync(logFile, `Skipped: ${o.skipTheDbStage}.\n`);
        stages.push({ stage, outcome: 'skipped', ms: 0 });
        continue;
      }
      if (stage === 'balance' && redBefore.length) {
        fs.writeFileSync(
          logFile,
          `Skipped: ${redBefore.join(', ')} before it, so the balance cannot change the verdict.\n`,
        );
        stages.push({ stage, outcome: 'skipped', ms: 0 });
        continue;
      }
      const { outcome, ms, ran } = await runStage(stageCommands(stage, o.logDir), {
        cwd: dir,
        env: o.env,
        logFile,
        limitMs,
      });
      stages.push({ stage, outcome, ms });
      // ESLint red, the import rules green: ESLint's own output (before the import rules' command) may show its style.
      if (stage === 'lint' && ran.join() === 'red,green') {
        const eslintOutput = fs.readFileSync(logFile, 'utf8').split(/^\$ npm run lint:arch$/m)[0] ?? '';
        const file = path.join(dir, 'eslint-suppressions.json');
        const suppressions: unknown = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
        lintForItsStyle = lintRedForItsStyle(eslintOutput, dir, suppressions);
      }
      // A patch the build refuses is broken: its other stages would say nothing about the tests.
      if (stage === 'build' && outcome !== 'green' && patchFile) break;
    }
    const report = path.join(o.logDir, 'vitest.json');
    const failedTests = fs.existsSync(report) ? failedTestsIn(fs.readFileSync(report, 'utf8'), dir) : [];
    return { stages, failedTests, lintForItsStyle };
  } finally {
    removeWorktree(root, dir);
    currentWorktree = undefined;
  }
}

/** The files a patch changes (git apply --numstat names them without applying anything), or null if it isn't one. */
function filesOf(root: string, patchFile: string): string[] | null {
  const r = git(root, ['apply', '--numstat', '-z', patchFile]);
  if (!r.ok) return null;
  // Each entry: "added\tdeleted\tpath\0", or for a rename "added\tdeleted\t\0old\0new\0".
  const files: string[] = [];
  const parts = r.out.split('\0');
  for (let i = 0; i < parts.length; i++) {
    const m = /^[\d-]+\t[\d-]+\t(.*)$/.exec(parts[i] ?? '');
    if (!m) continue;
    if (m[1]) files.push(m[1]);
    else files.push(parts[++i] ?? '', parts[++i] ?? '');
  }
  return files;
}

/** A table cell: its backslashes and bars escaped, so it stays one cell. */
function cell(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\n/g, ' ');
}

/** The table printed at the end, in Markdown. */
export function table(commit: string, results: readonly PatchResult[]): string {
  const rows = results.map((r) =>
    [
      r.patch,
      r.area,
      r.imitates,
      r.result,
      r.result === 'broken' ? r.why : r.redStages.join(', ') || '–',
      r.failedTests.slice(0, 3).join('; ') || '–',
    ]
      .map(cell)
      .join(' | '),
  );
  const count = (v: Verdict) => results.filter((r) => r.result === v).length;
  return [
    `Mutants scored on ${commit}: ${String(count('caught'))} caught, ${String(count('survived'))} survived, ${String(count('broken'))} broken.`,
    '',
    '| Patch | Area | Imitates | Result | Red stages (or why broken) | First failed tests |',
    '|---|---|---|---|---|---|',
    ...rows.map((r) => `| ${r} |`),
  ].join('\n');
}

export interface ScorerOptions {
  /** Where it was run from: the repository is the one holding it, and a relative folder is read from here. */
  cwd: string;
  env: NodeJS.ProcessEnv;
  log: (line: string) => void;
  /** Where the worktrees go (default: the system's temporary folder). */
  tmp?: string;
  /** Whether the local database is up, asked once at the start (default: theLocalDatabaseIsUp). */
  databaseIsUp?: () => Promise<boolean>;
}

/** The scorer: returns its exit code. */
export async function scoreMutants(argv: readonly string[], o: ScorerOptions): Promise<number> {
  try {
    return await score(argv, o);
  } catch (e) {
    if (e instanceof Stop) {
      o.log(`npm run mutants: ${e.message}`);
      return 1;
    }
    throw e;
  }
}

async function score(argv: readonly string[], o: ScorerOptions): Promise<number> {
  const { values, positionals } = parseArgs({
    args: [...argv],
    options: { only: { type: 'string' }, resume: { type: 'boolean' }, 'may-change': { type: 'string' } },
    allowPositionals: true,
  });
  if (positionals.length !== 1)
    throw new Stop('usage: npm run mutants -- <folder> [--only <patch>,…] [--resume] [--may-change <folder>,…]');
  if (o.env['CI']) throw new Stop('CI is set: the scoring run is never in CI (plan P1-21).');

  const top = git(o.cwd, ['rev-parse', '--show-toplevel']);
  if (!top.ok) throw new Stop(`${o.cwd} is not in a git repository.`);
  const root = fs.realpathSync.native(top.out.trim());
  const dirty = git(root, ['status', '--porcelain', '--untracked-files=no']).out.trim();
  if (dirty)
    throw new Stop(
      `the tree has uncommitted changes (commit them, or stash them): the base is HEAD as committed.\n${dirty}`,
    );
  const commit = git(root, ['rev-parse', 'HEAD']).out.trim();
  const mayChange = (values['may-change'] ?? '')
    .split(',')
    .map((f) => f.trim())
    .filter(Boolean);
  for (const f of mayChange) {
    const rel = path.posix.normalize(f.replace(/\\/g, '/'));
    if (path.posix.isAbsolute(rel) || rel === '.' || rel === './' || rel.startsWith('..'))
      throw new Stop(`--may-change names a folder outside the repository: ${f}`);
  }

  const given = path.resolve(o.cwd, positionals[0] ?? '');
  if (!fs.existsSync(given) || !fs.statSync(given).isDirectory()) throw new Stop(`no folder ${given}.`);
  const folder = fs.realpathSync.native(given);
  const inside = path.relative(root, folder);
  if (!inside.startsWith('..') && !path.isAbsolute(inside)) {
    if (inside === '' || !git(root, ['check-ignore', '-q', '--', inside]).ok)
      throw new Stop(
        `${folder} is a folder git would commit: the patches say where the tests are weak, and this repository is public. Use a folder outside it, or one it ignores.`,
      );
  }

  let patches = fs
    .readdirSync(folder)
    .filter((f) => f.endsWith('.patch'))
    .sort();
  if (values.only !== undefined) {
    const only = values.only.split(',').map((s) => (s.trim().endsWith('.patch') ? s.trim() : `${s.trim()}.patch`));
    const unknown = only.filter((p) => !patches.includes(p));
    if (unknown.length) throw new Stop(`--only names no patch in ${folder}: ${unknown.join(', ')}.`);
    patches = patches.filter((p) => only.includes(p));
  }
  if (!patches.length) throw new Stop(`no *.patch in ${folder}.`);
  if (!fs.existsSync(path.join(root, 'node_modules'))) throw new Stop('no node_modules: run npm ci first.');

  const leftOut = new Set<string>(ENVIRONMENT_LEFT_OUT);
  const env = Object.fromEntries(Object.entries(o.env).filter(([name]) => !leftOut.has(name)));
  const tmp = o.tmp ?? os.tmpdir();
  const logs = path.join(folder, 'logs');
  const resultsFile = path.join(folder, 'results.json');
  const resumed = values.resume ? savedRunToResume(resultsFile, commit) : undefined;
  removeLeftWorktrees(root, o.log);

  let controlStages: StageResult[];
  let limits: Map<StageName, number>;
  if (resumed) {
    controlStages = resumed.run.control;
    limits = resumed.limits;
    const scored = resumed.run.patches.filter((p) => patches.includes(p.patch)).length;
    o.log(
      `Base: ${commit}. Carrying on the run in results.json (${String(scored)} of these ${String(patches.length)} patches scored before): the control isn't run again.`,
    );
  } else {
    const up = await (o.databaseIsUp ?? theLocalDatabaseIsUp)();
    o.log(
      `Base: ${commit}. The local database is ${up ? "up: the access layer's tests run on a patch that changes src/db/ or supabase/" : "not up: the access layer's tests are skipped"}. The control run (no patch)…`,
    );
    const control = await inWorktree(root, commit, tmp, undefined, {
      env,
      logDir: path.join(logs, 'control'),
      skipTheDbStage: up ? null : "the local database wasn't up at the start",
    });
    if ('refused' in control) throw new Stop('the control run applied a patch.');
    const times = control.stages.map((s) => `${s.stage} ${(s.ms / 1000).toFixed(1)} s`).join(', ');
    o.log(`Control: ${times}.`);
    const red = control.stages.filter((s) => isRed(s.outcome));
    if (red.length)
      throw new Stop(
        `the base is red without any patch (${red.map((s) => `${s.stage} ${s.outcome}`).join(', ')}; logs/control/): every mutant would read "caught".`,
      );
    controlStages = control.stages;
    limits = limitsFrom(control.stages);
  }

  // What results.json holds: on --resume, every patch it held (one outside this run, --only, stays), each replaced once
  // it is scored again. Written now (a stop in the first patch then carries on without a control run) and after each.
  const saved = new Map(resumed?.run.patches.map((p) => [p.patch, p]));
  const save = () => {
    writeSavedRun(resultsFile, {
      base: commit,
      control: controlStages,
      limits: Object.fromEntries(limits),
      patches: [...saved.values()].sort((a, b) => (a.patch < b.patch ? -1 : a.patch > b.patch ? 1 : 0)),
    });
  };
  if (!resumed) save();
  const results: PatchResult[] = [];
  for (const patch of patches) {
    const file = path.join(folder, patch);
    const patchSha256 = sha256Of(file);
    const before = saved.get(patch);
    if (before?.patchSha256 === patchSha256) {
      results.push(before);
      o.log(`${patch}: ${before.result}, scored before (the same patch)`);
      continue;
    }
    const logDir = path.join(logs, patch.replace(/\.patch$/, ''));
    const result = await scoreOne(root, commit, tmp, file, patchSha256, {
      env,
      logDir,
      limits,
      mayChange,
      dbRanInTheControl: controlStages.some((st) => st.stage === 'db' && st.outcome === 'green'),
    });
    results.push(result);
    saved.set(patch, result);
    save();
    o.log(`${patch}: ${result.result}${result.why ? ` (${result.why})` : ''}`);
  }

  o.log('');
  o.log(table(commit, results));
  o.log('');
  o.log(`Written: ${resultsFile}, and each stage's output in ${logs}.`);
  return 0;
}

async function scoreOne(
  root: string,
  commit: string,
  tmp: string,
  file: string,
  patchSha256: string,
  o: {
    env: NodeJS.ProcessEnv;
    logDir: string;
    limits: Map<StageName, number>;
    mayChange: readonly string[];
    dbRanInTheControl: boolean;
  },
): Promise<PatchResult> {
  const patch = path.basename(file);
  const header = headerOf(fs.readFileSync(file, 'utf8'));
  const base = {
    patch,
    patchSha256,
    area: header?.area ?? '',
    imitates: header?.imitates ?? '',
    redStages: [],
    failedTests: [],
  };
  const broken = (why: string, stages: StageResult[] = []): PatchResult => ({
    ...base,
    result: 'broken',
    why,
    stages,
  });
  if (!header) return broken('no Area: or Imitates: line before the diff');
  const files = filesOf(root, file);
  if (files === null) return broken('git apply cannot read it');
  if (!files.length) return broken('it changes no file');
  const { outside, testsOrBaselines } = filesAPatchMayNotChange(files, o.mayChange);
  if (outside.length)
    return broken(
      `it changes a file outside src/${o.mayChange.length ? ` and ${o.mayChange.join(', ')}` : ''}: ${outside.join(', ')}`,
    );
  if (testsOrBaselines.length) return broken(`it changes a test file or a baseline: ${testsOrBaselines.join(', ')}`);

  const skipTheDbStage = !o.dbRanInTheControl
    ? "the local database wasn't up at the start"
    : theAccessTestsTest(files)
      ? null
      : 'the patch changes nothing under src/db/ or supabase/';
  const ran = await inWorktree(root, commit, tmp, file, { ...o, skipTheDbStage });
  if ('refused' in ran) return broken(`git apply refused it: ${ran.refused}`);
  const build = ran.stages.find((s) => s.stage === 'build');
  if (build?.outcome !== 'green') return broken(`the build failed (${build?.outcome ?? 'not run'})`, ran.stages);
  const { result, redStages } = verdictOf(ran.stages);
  const why = redStages
    .map((s) => {
      if (ran.stages.find((r) => r.stage === s)?.outcome === 'timed out') return `${s} timed out`;
      return s === 'lint' && ran.lintForItsStyle !== null ? `lint (${ran.lintForItsStyle})` : s;
    })
    .join(', ');
  return { ...base, result, why, redStages, failedTests: ran.failedTests, stages: ran.stages };
}

if (path.resolve(process.argv[1] ?? '') === import.meta.filename) {
  for (const signal of ['SIGINT', 'SIGTERM'] as const)
    process.on(signal, () => {
      stopNow();
      process.exit(130);
    });
  scoreMutants(process.argv.slice(2), {
    cwd: process.env['INIT_CWD'] ?? process.cwd(),
    env: process.env,
    log: (line) => {
      console.log(line);
    },
  }).then(
    (code) => (process.exitCode = code),
    (e: unknown) => {
      console.error(e);
      stopNow();
      process.exitCode = 1;
    },
  );
}
