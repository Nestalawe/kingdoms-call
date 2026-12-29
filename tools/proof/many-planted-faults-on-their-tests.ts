// npm run proof:plants -- <plants.json> [--jobs N] [--limit S] [--keep]: a row's planted faults (tier 1 of a row's
// proof: docs/ways-of-working/a-row-of-a-stack-from-its-branch-to-its-report-and-the-proof-it-gives.md), several at a
// time, each on the tests that guard its line and nothing else (tools/proof/README.md).
//
// A plant is a text replaced in one file: its name, the file, the old text, the new text, which occurrence of the old
// text (0, the first, unless named), and the test files that guard the line. The plants file is a JSON list of plants,
// or `{ "tests": [...], "plants": [...] }` when most plants share their tests (a plant's own `tests` wins).
//
// It makes `--jobs` copies of this working tree (copies-of-the-tree.ts: node_modules linked, committed once), and each
// copy takes the next plant: the file planted, `vitest run <its tests>` in the copy (no site build, no balance
// matrix), the file put back. Each plant's verdict:
// - red: a test failed on it (the line is guarded);
// - GREEN: every test passed (the line isn't: a unit case is missing, or a reason by name);
// - missing: the old text isn't in the file (that occurrence of it), so nothing ran;
// - broken: the planted file no longer compiles, or a test file failed with no failed test of its own (it didn't load,
//   or a hook failed), so its tests say nothing about the line: the plant's log holds Vitest's words;
// - timed out: only time limits failed, or the run passed `--limit` seconds and was stopped. Never counted as caught:
//   run that plant again with `--jobs 1`. The runner never runs a plant twice by itself.
// The result is printed, a line a plant as each ends, and kept in result.json with each plant's log in a folder named
// at the end. It is a list, not a gate: it exits 0 once every plant has a verdict, 1 when the plants file is wrong.
//
// A plant whose tests are browser specs (tests/browser/*.spec.ts) builds the copy's site with the plant in it (npm run
// build; a plant that stops the build is broken), then runs `playwright test <its specs>` on that site (KC_SITE), each
// copy serving it on a port of its own (KC_PORT, read by playwright.config.ts). A plant's tests are all Vitest's or all
// browser specs. A Vitest test that reads the built site, or one that plays the matrix, isn't for this runner: npm run
// proof:plant builds and plays.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { z } from 'zod';
import { ROOT } from '../building-the-site/build.ts';
import { npm, packageProgram, type Command } from '../starting-a-program/starting-a-program-on-any-computer.ts';
import { startStoppable, stopWithAllItStarted } from '../starting-a-program/stopping-a-program-and-all-it-started.ts';
import {
  aFolderForACopy,
  commitTheCopy,
  copyTheWorkingTree,
  linkNodeModules,
  removeTheCopy,
} from './copies-of-the-tree.ts';

/** How many copies work at once, unless `--jobs` says otherwise: a quarter of the cores, at least 1. */
export const DEFAULT_JOBS = Math.max(1, Math.floor(os.availableParallelism() / 4));
/** How long one plant's tests may run, in seconds, before they are stopped (a plant can make a loop endless). */
export const DEFAULT_LIMIT_S = 300;
/** The port the first copy serves its site on for browser specs; the next copy the next port, so no two share one.
 *  Not Playwright's own (4173), so a copy never meets the browser specs run from the checkout. */
export const FIRST_PORT = 4300;

/** Whether a test is a browser spec, which Playwright runs on the built site; every other test is Vitest's. */
export const isABrowserSpec = (test: string): boolean => /\.spec\.[cm]?[jt]s$/.test(test);

const aPlantInTheFile = z.object({
  name: z.string().min(1),
  file: z.string().min(1),
  old: z.string().min(1),
  new: z.string(),
  occurrence: z.number().int().min(0).optional(),
  tests: z.array(z.string().min(1)).min(1).optional(),
});
const thePlantsFile = z.union([
  z.array(aPlantInTheFile),
  z.object({ tests: z.array(z.string().min(1)).min(1), plants: z.array(aPlantInTheFile) }),
]);

/** One plant, as the runner takes it. */
export interface APlant {
  name: string;
  /** The file, from the repository's root. */
  file: string;
  old: string;
  new: string;
  /** Which occurrence of `old` is replaced: 0 is the first. */
  occurrence: number;
  /** The test files that guard the line, as `vitest run` takes them. */
  tests: string[];
}

export type APlantsVerdict = 'red' | 'GREEN' | 'missing' | 'broken' | 'timed out';

/** One plant's verdict, the tests it turned red, and a line on what else happened. */
export interface APlantsResult {
  name: string;
  file: string;
  verdict: APlantsVerdict;
  red: string[];
  note: string;
  seconds: number;
}

/** The plants of a plants file's text, checked: every plant has tests, names are unique, the files are inside the
 *  repository, and each plant changes its text. Throws, naming every fault, when any is wrong. */
export function thePlantsIn(text: string): APlant[] {
  const parsed = thePlantsFile.parse(JSON.parse(text));
  const shared = Array.isArray(parsed) ? undefined : parsed.tests;
  const listed = Array.isArray(parsed) ? parsed : parsed.plants;
  const faults: string[] = [];
  const seen = new Set<string>();
  const plants = listed.map((p): APlant => {
    const tests = p.tests ?? shared ?? [];
    if (!tests.length) faults.push(`${p.name}: no tests named`);
    if (seen.has(p.name)) faults.push(`${p.name}: named twice`);
    seen.add(p.name);
    if (path.isAbsolute(p.file) || path.normalize(p.file).startsWith('..'))
      faults.push(`${p.name}: ${p.file} isn't inside the repository`);
    if (p.old === p.new) faults.push(`${p.name}: its new text is its old text`);
    const specs = tests.filter(isABrowserSpec).length;
    if (specs && specs < tests.length) faults.push(`${p.name}: it mixes Vitest tests and browser specs`);
    return { name: p.name, file: p.file, old: p.old, new: p.new, occurrence: p.occurrence ?? 0, tests };
  });
  if (!plants.length) faults.push('no plants');
  if (faults.length) throw new Error(`The plants file is wrong:\n${faults.map((f) => `  ${f}`).join('\n')}`);
  return plants;
}

/** `text` with the `occurrence`-th `old` replaced by `replacement`, or null when `old` isn't there that many times. */
export function planted(text: string, old: string, replacement: string, occurrence: number): string | null {
  let at = -1;
  for (let i = 0; i <= occurrence; i++) {
    at = text.indexOf(old, at + 1);
    if (at < 0) return null;
  }
  return text.slice(0, at) + replacement + text.slice(at + old.length);
}

const vitestReport = z.object({
  testResults: z.array(
    z.object({
      name: z.string(),
      status: z.string(),
      message: z.string().optional(),
      assertionResults: z.array(
        z.object({
          fullName: z.string(),
          status: z.string(),
          failureMessages: z.array(z.string()).optional(),
        }),
      ),
    }),
  ),
});

// A time limit, as Vitest writes it: its error's name first (TestTimeoutError, HookTimeoutError; Error before Vitest 5).
const TIMED_OUT = /^(?:(?:Test|Hook)TimeoutError: |Error: )?(?:Test|Hook) timed out in \d+ms/;

/** The JSON in `text`, or null when there is no text or it isn't JSON. */
function parsedOrNull(text: string | null): unknown {
  if (text == null) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** A plant's verdict from its run, red only on a failed test: a file that failed with none is broken, or timed out when
 *  its message is a time limit's (Vitest's report gives no message for a hook inside a `describe`). Vitest's JSON report (null when it wrote none), the run's exit code, and whether
 *  the runner stopped it at its limit. `root` is the copy, to name a failed file from it. */
export function verdictOf(
  reportText: string | null,
  exit: number,
  stopped: boolean,
  root: string,
): { verdict: APlantsVerdict; red: string[]; note: string } {
  if (stopped) return { verdict: 'timed out', red: [], note: 'stopped at the limit' };
  const report = vitestReport.safeParse(parsedOrNull(reportText));
  if (!report.success) return { verdict: 'broken', red: [], note: `no report from Vitest (exit ${String(exit)})` };
  const files = report.data.testResults;
  if (!files.length) return { verdict: 'broken', red: [], note: 'no test ran: are the test files named right?' };
  const red: string[] = [];
  const timedOut: string[] = [];
  const broken: string[] = [];
  for (const file of files) {
    const failed = file.assertionResults.filter((t) => t.status === 'failed');
    for (const t of failed) {
      const messages = t.failureMessages ?? [];
      if (messages.length && messages.every((m) => TIMED_OUT.test(m))) timedOut.push(t.fullName);
      else red.push(t.fullName);
    }
    if (failed.length || file.status !== 'failed') continue;
    const message = file.message ?? '';
    // The test file named with / on any computer (path.relative gives \ on Windows).
    const testFile = path.relative(root, file.name).split(path.sep).join('/');
    const words = message.split('\n')[0]?.trim() ?? '';
    const named = `${testFile}: ${words === '' ? 'failed outside its tests, see its log' : words}`;
    if (TIMED_OUT.test(message)) timedOut.push(named);
    else broken.push(named);
  }
  if (red.length) {
    const beside = [
      ...(timedOut.length ? [`${String(timedOut.length)} timed out too`] : []),
      ...(broken.length
        ? [`${String(broken.length)} test file${broken.length > 1 ? 's' : ''} didn't run: ${broken.join('; ')}`]
        : []),
    ];
    return { verdict: 'red', red, note: beside.join('; ') };
  }
  if (broken.length) return { verdict: 'broken', red: [], note: broken.join('; ') };
  if (timedOut.length) return { verdict: 'timed out', red: [], note: timedOut.join('; ') };
  if (exit) return { verdict: 'broken', red: [], note: `exit ${String(exit)} with every test passing: see its log` };
  return { verdict: 'GREEN', red: [], note: '' };
}

interface APlaywrightSuite {
  title: string;
  specs?: { title: string; tests: { results: { status: string }[] }[] }[] | undefined;
  suites?: APlaywrightSuite[] | undefined;
}
const aPlaywrightSuite: z.ZodType<APlaywrightSuite> = z.lazy(() =>
  z.object({
    title: z.string(),
    specs: z
      .array(
        z.object({
          title: z.string(),
          tests: z.array(z.object({ results: z.array(z.object({ status: z.string() })) })),
        }),
      )
      .optional(),
    suites: z.array(aPlaywrightSuite).optional(),
  }),
);
const playwrightReport = z.object({
  suites: z.array(aPlaywrightSuite),
  errors: z.array(z.object({ message: z.string().optional() })).optional(),
});

/** A plant's verdict from its browser specs' run: Playwright's JSON report (null when it wrote none), the run's exit
 *  code, and whether the runner stopped it at its limit. A test is named by its file and its titles, joined by › as
 *  Playwright names it. */
export function playwrightVerdictOf(
  reportText: string | null,
  exit: number,
  stopped: boolean,
): { verdict: APlantsVerdict; red: string[]; note: string } {
  if (stopped) return { verdict: 'timed out', red: [], note: 'stopped at the limit' };
  const report = playwrightReport.safeParse(parsedOrNull(reportText));
  if (!report.success) return { verdict: 'broken', red: [], note: `no report from Playwright (exit ${String(exit)})` };
  const errors = (report.data.errors ?? []).map((e) => (e.message ?? '').split('\n')[0] ?? '');
  if (errors.length) return { verdict: 'broken', red: [], note: `the specs didn't run: ${errors.join('; ')}` };
  const red: string[] = [];
  const timedOut: string[] = [];
  let ran = 0;
  const walk = (suite: APlaywrightSuite, titles: string[]) => {
    for (const spec of suite.specs ?? [])
      for (const t of spec.tests) {
        const name = [...titles, spec.title].join(' › ');
        const statuses = t.results.map((r) => r.status);
        if (statuses.length) ran++;
        if (statuses.some((s) => s === 'failed' || s === 'interrupted')) red.push(name);
        else if (statuses.includes('timedOut')) timedOut.push(name);
      }
    for (const inner of suite.suites ?? []) walk(inner, [...titles, inner.title]);
  };
  for (const suite of report.data.suites) walk(suite, [suite.title]);
  if (red.length)
    return { verdict: 'red', red, note: timedOut.length ? `${String(timedOut.length)} timed out too` : '' };
  if (!ran) return { verdict: 'broken', red: [], note: 'no test ran: are the spec files named right?' };
  if (timedOut.length) return { verdict: 'timed out', red: [], note: timedOut.join('; ') };
  if (exit) return { verdict: 'broken', red: [], note: `exit ${String(exit)} with every test passing: see its log` };
  return { verdict: 'GREEN', red: [], note: '' };
}

/** Runs `command` in `copy`, its output added to the open file `out`, stopping it (and what it started) at `deadline`
 *  (from performance.now()). */
function runUntil(
  command: Command,
  copy: string,
  { out, env, deadline }: { out: number; env: NodeJS.ProcessEnv; deadline: number },
): Promise<{ exit: number; stopped: boolean }> {
  return new Promise((resolve) => {
    const child = startStoppable(command, { cwd: copy, stdio: ['ignore', out, out], env });
    let stopped = false;
    const timer = setTimeout(
      () => {
        stopped = true;
        stopWithAllItStarted(child, 'SIGKILL');
      },
      Math.max(0, deadline - performance.now()),
    );
    const done = (exit: number) => {
      clearTimeout(timer);
      resolve({ exit, stopped });
    };
    child.on('error', () => {
      done(1);
    });
    child.on('exit', (code) => {
      done(code ?? 1);
    });
  });
}

/** Builds `copy`'s site, then runs `playwright test <specs>` on it, serving it on `port`; the output of both in
 *  `log`, Playwright's JSON report in `json`, and both stopped together after `limitS` seconds. */
async function runTheBrowserSpecs(
  copy: string,
  specs: string[],
  { log, json, limitS, workers, port }: { log: string; json: string; limitS: number; workers: number; port: number },
): Promise<{ verdict: APlantsVerdict; red: string[]; note: string }> {
  const deadline = performance.now() + limitS * 1000;
  const out = fs.openSync(log, 'w');
  try {
    const built = await runUntil(npm(['run', 'build']), copy, { out, env: process.env, deadline });
    if (built.stopped) return { verdict: 'timed out', red: [], note: 'stopped at the limit, while the site was built' };
    if (built.exit)
      return { verdict: 'broken', red: [], note: "the site didn't build with the plant in it: see its log" };
    const env = {
      ...process.env,
      KC_SITE: path.join(copy, 'site'),
      KC_PORT: String(port),
      PLAYWRIGHT_JSON_OUTPUT_NAME: json,
    };
    const { exit, stopped } = await runUntil(
      packageProgram(copy, '@playwright/test', 'playwright', [
        'test',
        ...specs,
        `--workers=${String(workers)}`,
        '--reporter=json',
      ]),
      copy,
      { out, env, deadline },
    );
    const report = fs.existsSync(json) ? fs.readFileSync(json, 'utf8') : null;
    return playwrightVerdictOf(report, exit, stopped);
  } finally {
    fs.closeSync(out);
  }
}

/** Runs `vitest run <tests>` in `copy`, its output in `log` and its JSON report in `json`, stopping it (and what it
 *  started) after `limitS` seconds. Vitest is started as Node running its own file, and stopped with all it started,
 *  on any computer (tools/starting-a-program/). */
async function runTheTests(
  copy: string,
  tests: string[],
  { log, json, limitS, workers }: { log: string; json: string; limitS: number; workers: number },
): Promise<{ exit: number; stopped: boolean }> {
  const out = fs.openSync(log, 'w');
  try {
    const vitest = packageProgram(copy, 'vitest', 'vitest', [
      'run',
      ...tests,
      `--maxWorkers=${String(workers)}`,
      // the default reporter's words are the log: the JSON report leaves out why a hook inside a `describe` failed
      '--reporter=default',
      '--reporter=json',
      `--outputFile.json=${json}`,
    ]);
    return await runUntil(vitest, copy, { out, env: process.env, deadline: performance.now() + limitS * 1000 });
  } finally {
    fs.closeSync(out);
  }
}

/** The file `name` of the copy `copy`, resolved, and its text: null when it isn't a file inside the copy. */
function theFileInTheCopy(copy: string, name: string): { file: string; text: string } | null {
  const file = path.resolve(copy, name);
  if (file.startsWith(copy + path.sep) && fs.existsSync(file)) return { file, text: fs.readFileSync(file, 'utf8') };
  return null;
}

/** A plant's name as a file name. */
const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);

/** Plants each of `plants` in one of `jobs` copies of `repo`'s working tree, several at once, and gives each its
 *  verdict, in the plants' order; each plant's log and report go into `here`. `onResult` hears each as it ends. The
 *  copies are removed after, unless `keep`. */
export async function runThePlants({
  repo,
  plants,
  here,
  jobs = DEFAULT_JOBS,
  limitS = DEFAULT_LIMIT_S,
  keep = false,
  onResult = () => undefined,
}: {
  repo: string;
  plants: APlant[];
  here: string;
  jobs?: number;
  limitS?: number;
  keep?: boolean;
  onResult?: (r: APlantsResult) => void;
}): Promise<{ results: APlantsResult[]; copies: string[] }> {
  fs.mkdirSync(here, { recursive: true });
  const copies = Array.from({ length: Math.max(1, Math.min(jobs, plants.length)) }, () => aFolderForACopy('plants'));
  const workers = Math.max(1, Math.floor(os.availableParallelism() / copies.length));
  const results: APlantsResult[] = new Array<APlantsResult>(plants.length);
  let next = 0;
  const work = async (copy: string, port: number) => {
    for (let i = next++; i < plants.length; i = next++) {
      const plant = plants[i];
      if (!plant) continue;
      const t0 = performance.now();
      const found = theFileInTheCopy(copy, plant.file);
      const text = found == null ? null : planted(found.text, plant.old, plant.new, plant.occurrence);
      let result: Omit<APlantsResult, 'name' | 'file' | 'seconds'>;
      if (found == null) result = { verdict: 'missing', red: [], note: `no file ${plant.file} in the copy` };
      else if (text == null)
        result = {
          verdict: 'missing',
          red: [],
          note: `its old text isn't there (occurrence ${String(plant.occurrence)})`,
        };
      else {
        const base = path.join(here, `${String(i + 1).padStart(3, '0')}-${slug(plant.name)}`);
        fs.writeFileSync(found.file, text);
        try {
          const run = { log: `${base}.log`, json: `${base}.json`, limitS, workers };
          if (plant.tests.every(isABrowserSpec)) result = await runTheBrowserSpecs(copy, plant.tests, { ...run, port });
          else {
            const { exit, stopped } = await runTheTests(copy, plant.tests, run);
            const report = fs.existsSync(run.json) ? fs.readFileSync(run.json, 'utf8') : null;
            result = verdictOf(report, exit, stopped, copy);
          }
        } finally {
          fs.writeFileSync(found.file, found.text);
        }
      }
      const r = { name: plant.name, file: plant.file, ...result, seconds: (performance.now() - t0) / 1000 };
      results[i] = r;
      onResult(r);
    }
  };
  try {
    for (const copy of copies) {
      copyTheWorkingTree(repo, copy);
      linkNodeModules(repo, copy);
      commitTheCopy(copy);
    }
    await Promise.all(copies.map((copy, n) => work(copy, FIRST_PORT + n)));
  } finally {
    if (!keep) for (const copy of copies) removeTheCopy(copy);
  }
  return { results, copies };
}

/** A plant's line as the runner prints it. */
export function describeResult(r: APlantsResult): string {
  const red = r.red.length ? ` (${String(r.red.length)} red: ${r.red[0] ?? ''}${r.red.length > 1 ? ', …' : ''})` : '';
  return `${r.verdict.padEnd(9)} ${r.name}${red}${r.note ? ` — ${r.note}` : ''} [${r.seconds.toFixed(1)} s]`;
}

/** The count of each verdict, and the names of every plant that isn't red. */
export function summaryOf(results: readonly APlantsResult[]): string {
  const of = (v: APlantsVerdict) => results.filter((r) => r.verdict === v);
  const lines = [`red ${String(of('red').length)} of ${String(results.length)}`];
  for (const v of ['GREEN', 'missing', 'broken', 'timed out'] as const)
    if (of(v).length)
      lines.push(
        `${v} ${String(of(v).length)}: ${of(v)
          .map((r) => r.name)
          .join('; ')}`,
      );
  return lines.join('\n');
}

async function main(): Promise<number> {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      jobs: { type: 'string' },
      limit: { type: 'string' },
      keep: { type: 'boolean', default: false },
    },
  });
  const [file] = positionals;
  if (!file || positionals.length > 1) {
    console.log('Name one plants file: npm run proof:plants -- <plants.json> [--jobs N] [--limit S] [--keep]');
    return 1;
  }
  const cwd = process.env['INIT_CWD'] ?? process.cwd();
  const plants = thePlantsIn(fs.readFileSync(path.resolve(cwd, file), 'utf8'));
  const jobs = values.jobs == null ? DEFAULT_JOBS : Number(values.jobs);
  const limitS = values.limit == null ? DEFAULT_LIMIT_S : Number(values.limit);
  if (!(Number.isInteger(jobs) && jobs > 0) || !(limitS > 0)) {
    console.log('--jobs is a whole number above 0, and --limit a number of seconds above 0');
    return 1;
  }
  const here = aFolderForACopy('plants-results');
  const t0 = performance.now();
  console.log(`${String(plants.length)} plants, ${String(Math.min(jobs, plants.length))} at a time`);
  const { results, copies } = await runThePlants({
    repo: ROOT,
    plants,
    here,
    jobs,
    limitS,
    keep: values.keep,
    onResult: (r) => {
      console.log(describeResult(r));
    },
  });
  fs.writeFileSync(path.join(here, 'result.json'), JSON.stringify(results, null, 2));
  console.log(`\n${summaryOf(results)}`);
  console.log(`(${((performance.now() - t0) / 1000).toFixed(0)} s; the result and each plant's log: ${here})`);
  if (values.keep) console.log(`The copies kept: ${copies.join(' ')}`);
  return 0;
}

if (path.resolve(process.argv[1] ?? '') === import.meta.filename) {
  main().then(
    (code) => {
      process.exitCode = code;
    },
    (e: unknown) => {
      console.error(e instanceof Error ? e.message : e);
      process.exitCode = 1;
    },
  );
}
