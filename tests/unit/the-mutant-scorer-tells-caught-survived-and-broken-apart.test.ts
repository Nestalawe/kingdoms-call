// The mutant scorer (tools/mutants/run.ts) tells caught, survived and broken apart. It runs on a made-up
// git repository in a temporary folder, whose package.json scripts are named like the real ones and are small Node
// scripts: "test" checks a function in src/, "balance" compares a hash with a committed one, "typecheck" and "build"
// look for a planted marker. Its node_modules holds a package and a .cache folder.
// - Scored: a mutant the tests catch, one only the balance catches, one only the compiler catches, one that survives;
//   broken: no header, a file outside src/, a patch that doesn't apply, a build that fails.
// - It stops, scoring nothing, on a red control run, on a folder git would commit, on a dirty tree, and with CI set.
// - --only scores the patches named; results.json and each stage's log are written; the worktrees are gone (a killed
//   run's too) and the repository's worktree list and status are as before; node_modules is copied without .cache, and
//   the stages run without KC_SEED; the table keeps a header's backslashes and bars inside their cell.
// - The tests stop at their first failure (Vitest's --bail 1; the made-up "test" has two that a fault fails),
//   and the balance is skipped once an earlier stage is red (a fault the tests or the compiler catch), run otherwise.
// - --resume: a run stopped after its first patch has written results.json with that patch (and no
//   half-written file beside it); carried on, it runs no control and scores only the rest; a patch changed since is
//   scored again, and a result outside --only stays; another base commit, or no results.json, refuses it.
// - --may-change names the folders besides src/ a patch may change (B-31's sweep): a fault in one is scored; a test
//   file or a balance baseline is still refused, there too; and a folder outside the repository is refused.
// - The access layer's tests (npm run test:db) are a stage (B-31's sweep): run on a patch that changes src/db/ (or
//   supabase/) when the local database is up, and catching what they catch; skipped on any other patch, and on every
//   one when the database isn't up at the start (the control's db stage skipped too).
// - A lint red whose only ESLint findings are rules the file already suppresses (eslint-suppressions.json: a count gone
//   one over), or suppressions left unused, still reads caught, but says it may be the patch's style (B-31's sweep);
//   any other finding, or a red from the import rules, says nothing more.
// - The time limit, at function level: a stage that never ends is stopped, with what it started, and reads "timed
//   out", against a limit about forty times what an ordinary stage takes here (a Node process: about 50 ms); what a
//   command leaves running when it ends is stopped with it.
// The groups whose beforeAll runs the scorer start no program in a test, which has only 5 s: each test there checks it.
// Level 1 (unit): it runs the scorer and processes on a made-up repository; no game is played. Static can't: it runs
// code. Each scorer run is about 60 npm runs of small scripts.
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test } from 'vitest';
import {
  filesAPatchMayNotChange,
  lintRedForItsStyle,
  runStage,
  scoreMutants,
  STAGES,
  table,
  WORKTREE_PREFIX,
  type PatchResult,
  type SavedRun,
  type StageResult,
} from '../../tools/mutants/run.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

const tmp = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'kc-scorer-test-')));
afterAll(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
});

const SCRIPTS = {
  // Each says what it found in node_modules and the environment, so the test can read it in the stage's log.
  'scripts/build.js': `const fs = require('fs');
console.log('node_modules/.cache: ' + fs.existsSync('node_modules/.cache'));
console.log('node_modules/a-package: ' + fs.existsSync('node_modules/a-package/index.js'));
console.log('KC_SEED: ' + (process.env.KC_SEED ?? 'unset'));
const marked = fs.readdirSync('src', { recursive: true }).filter((f) => fs.statSync('src/' + f).isFile() && fs.readFileSync('src/' + f, 'utf8').includes('BUILD-BREAKS'));
if (marked.length) { console.log('The build failed: ' + marked.join(', ')); process.exit(1); }
`,
  'scripts/typecheck.js': `const fs = require('fs');
const marked = fs.readdirSync('src', { recursive: true }).filter((f) => fs.statSync('src/' + f).isFile() && fs.readFileSync('src/' + f, 'utf8').includes('TYPE-ERROR'));
if (marked.length) { console.log('Type error in ' + marked.join(', ')); process.exit(1); }
`,
  'scripts/ok.js': `console.log('ok');\n`,
  // ESLint's stylish output: one finding of a rule src/unused.js already suppresses, on a planted STYLE-ONLY.
  'scripts/lint.js': `const fs = require('fs'), path = require('path');
if (!fs.readFileSync('src/unused.js', 'utf8').includes('STYLE-ONLY')) process.exit(0);
console.log('\\n' + path.join(process.cwd(), 'src', 'unused.js') + '\\n  1:20  error  Unexpected function expression  prefer-arrow-callback\\n\\n✖ 1 problem (1 error, 0 warnings)\\n');
process.exit(1);
`,
  'scripts/lint-arch.js': `const fs = require('fs');
process.exit(fs.readFileSync('src/unused.js', 'utf8').includes('ARCH') ? 1 : 0);
`,
  // Two tests; given Vitest's --bail 1, it stops at the first that fails, and the one after it is skipped.
  'scripts/test.js': `const fs = require('fs');
const { sum } = require('../src/sum.js');
const bail = process.argv.some((a, i) => a === '--bail' && process.argv[i + 1] === '1');
const tests = [['sum adds two numbers', () => sum(2, 3) === 5], ['sum adds a number to itself', () => sum(4, 4) === 8]];
let failed = 0;
const assertionResults = tests.map(([fullName, passes]) => {
  if (bail && failed) return { fullName, status: 'skipped' };
  const status = passes() ? 'passed' : 'failed';
  if (status === 'failed') failed++;
  return { fullName, status };
});
const out = process.argv.find((a) => a.startsWith('--outputFile.json='));
const status = failed ? 'failed' : 'passed';
const report = { testResults: [{ name: process.cwd() + '/tests/sum.test.js', status, assertionResults }] };
if (out) fs.writeFileSync(out.slice('--outputFile.json='.length), JSON.stringify(report));
process.exit(failed ? 1 : 0);
`,
  // The access layer's tests (npm run test:db): they check src/db/read.js.
  'scripts/db.js': `const { mine } = require('../src/db/read.js');
const rows = [{ id: 1, owner: 'a' }, { id: 2, owner: 'b' }];
const ok = JSON.stringify(mine(rows, 'a')) === JSON.stringify([{ id: 1, owner: 'a' }]);
console.log(ok ? 'the access layer holds' : 'a row of another realm was read');
process.exit(ok ? 0 : 1);
`,
  'scripts/balance.js': `const crypto = require('crypto');
const fs = require('fs');
const { play } = require('../src/play.js');
const hash = crypto.createHash('sha256').update(play()).digest('hex');
const same = hash === fs.readFileSync('baseline.txt', 'utf8').trim();
console.log(same ? '1 of 1 games identical' : '0 of 1 games identical');
process.exit(same ? 0 : 1);
`,
};
const SOURCES = {
  'src/sum.js': `exports.sum = (a, b) => a + b;\n`,
  'src/play.js': `exports.play = () => 'north wins';\n`,
  'src/unused.js': `exports.unused = () => 1;\n`,
  'lib/helper.js': `exports.helper = () => 1;\n`,
  'src/db/read.js': `exports.mine = (rows, owner) => rows.filter((r) => r.owner === owner);\n`,
  'tests/sum.test.js': `// sum adds two numbers (run by scripts/test.js)\n`,
};
const hashOf = (s: string) => crypto.createHash('sha256').update(s).digest('hex');

let programsStarted = 0;
function run(cwd: string, program: string, args: string[]): string {
  programsStarted++;
  const r = spawnSync(program, args, { cwd, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`${program} ${args.join(' ')}: ${r.stderr}`);
  return r.stdout;
}
const git = (cwd: string, ...args: string[]) =>
  run(cwd, 'git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', '-c', 'commit.gpgsign=false', ...args]);

/** In a group whose beforeAll does the work, no test starts a program: on a busy Windows computer starting one can take
 *  seconds, and a test has 5, where the beforeAll has the limit its work needs. */
function noTestHereStartsAProgram(): void {
  let before = 0;
  beforeEach(() => {
    before = programsStarted;
  });
  afterEach(() => {
    expect(programsStarted - before, 'the programs this test started').toBe(0);
  });
}

/** The repository's worktrees, by path. */
// git writes C:/… on Windows: path.resolve gives the system's own form, as the paths it is compared with are.
const worktreesOf = (repo: string) =>
  [...git(repo, 'worktree', 'list', '--porcelain').matchAll(/^worktree (.+)$/gm)].map((m) => path.resolve(m[1] ?? ''));

let repositories = 0;
/** A made-up repository, committed: `baseline` is the balance's committed hash (default: the one play() gives). */
function makeRepository(baseline = hashOf('north wins')): string {
  const dir = path.join(tmp, `repository-${String(++repositories)}`);
  const files: Record<string, string> = {
    'package.json': JSON.stringify({
      name: 'made-up',
      private: true,
      scripts: {
        build: 'node scripts/build.js',
        typecheck: 'node scripts/typecheck.js',
        lint: 'node scripts/lint.js',
        'lint:arch': 'node scripts/lint-arch.js',
        test: 'node scripts/test.js',
        'test:db': 'node scripts/db.js',
        balance: 'node scripts/balance.js',
      },
    }),
    '.gitignore': 'node_modules/\nignored-mutants/\n',
    'eslint-suppressions.json': JSON.stringify({ 'src/unused.js': { 'prefer-arrow-callback': { count: 1 } } }),
    'baseline.txt': `${baseline}\n`,
    ...SCRIPTS,
    ...SOURCES,
  };
  for (const [name, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), text);
  }
  fs.mkdirSync(path.join(dir, 'node_modules', 'a-package'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'node_modules', 'a-package', 'index.js'), 'module.exports = 1;\n');
  fs.mkdirSync(path.join(dir, 'node_modules', '.cache', 'kc'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'node_modules', '.cache', 'kc', 'engine.js'), '// a cache\n');
  git(dir, 'init', '-q', '-b', 'main');
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', 'made up');
  return dir;
}

const header = (imitates: string) => `Area: made-up\nImitates: ${imitates}\n\n`;
/** A patch made as a mutator makes one: the change made in the repository, `git diff`, then undone. */
function patchOf(repo: string, changes: Record<string, string>, head = header('a slip')): string {
  for (const [name, text] of Object.entries(changes)) fs.writeFileSync(path.join(repo, name), text);
  const diff = git(repo, 'diff');
  git(repo, 'checkout', '--', '.');
  return head + diff;
}

function patchesFor(repo: string): Record<string, string> {
  return {
    '01-the-tests-catch.patch': patchOf(
      repo,
      { 'src/sum.js': `exports.sum = (a, b) => a - b;\n` },
      header('the sum takes away'),
    ),
    '02-only-the-balance-catches.patch': patchOf(repo, { 'src/play.js': `exports.play = () => 'south wins';\n` }),
    '03-only-the-compiler-catches.patch': patchOf(repo, {
      'src/unused.js': `exports.unused = () => 1; // TYPE-ERROR\n`,
    }),
    '04-survives.patch': patchOf(repo, { 'src/unused.js': `exports.unused = () => 2;\n` }),
    '05-no-header.patch': patchOf(repo, { 'src/sum.js': `exports.sum = (a, b) => b + a;\n` }, ''),
    '06-outside-src.patch': patchOf(repo, {
      'src/sum.js': `exports.sum = (a, b) => a - b;\n`,
      'tests/sum.test.js': `// skipped\n`,
    }),
    '07-does-not-apply.patch': patchOf(repo, { 'src/sum.js': `exports.sum = (a, b) => a * b;\n` }).replace(
      /^-exports\.sum = \(a, b\) => a \+ b;$/m,
      '-exports.sum = (x, y) => x + y;',
    ),
    '08-the-build-fails.patch': patchOf(repo, { 'src/sum.js': `exports.sum = (a, b) => a + b; // BUILD-BREAKS\n` }),
  };
}

// The environment a stage would inherit, without the CI the test may run under; KC_SEED set, to show it is left out.
const env = (extra: Record<string, string> = {}): NodeJS.ProcessEnv => ({
  ...Object.fromEntries(Object.entries(process.env).filter(([name]) => name !== 'CI')),
  KC_SEED: '99',
  ...extra,
});

/** Runs the scorer in this process. `stopAt`: the run stops (throws) once it logs a line that starts so, as a run
 *  killed between two patches stops. */
async function score(
  repo: string,
  args: string[],
  extraEnv: Record<string, string> = {},
  stopAt?: string,
  databaseIsUp = true,
) {
  const lines: string[] = [];
  const worktrees = path.join(tmp, `worktrees-of-${path.basename(repo)}`);
  fs.mkdirSync(worktrees, { recursive: true });
  const code = await scoreMutants(args, {
    cwd: repo,
    env: env(extraEnv),
    log: (line) => {
      lines.push(line);
      if (stopAt !== undefined && line.startsWith(stopAt)) throw new Error(`stopped at: ${line}`);
    },
    tmp: worktrees,
    databaseIsUp: () => Promise.resolve(databaseIsUp),
  });
  return { code, out: lines.join('\n'), worktrees };
}

function writePatches(folder: string, patches: Record<string, string>): void {
  fs.mkdirSync(folder, { recursive: true });
  for (const [name, text] of Object.entries(patches)) fs.writeFileSync(path.join(folder, name), text);
}

// About 60 npm runs of small scripts, each starting npm and Node: about 6 s on a Mac, 41 s alone on a Windows laptop,
// where starting a program costs far more, and past 60 s there beside the other tests.
const SCORER_RUN = timeLimitForTheWork({ toolRuns: 6 });

describe('a run over eight patches', () => {
  noTestHereStartsAProgram();
  let repo = '';
  let folder = '';
  let ran: Awaited<ReturnType<typeof score>>;
  let results: { base: string; control: StageResult[]; patches: PatchResult[] };
  let patches: Record<string, string>;
  let head = '';
  let before: { worktrees: string[]; status: string };
  let after: typeof before;
  let left = '';
  const of = (patch: string): PatchResult => {
    const found = results.patches.find((p) => p.patch === patch);
    if (!found) throw new Error(`${patch} not scored`);
    return found;
  };

  beforeAll(async () => {
    repo = makeRepository();
    folder = path.join(tmp, 'session');
    patches = patchesFor(repo);
    writePatches(folder, patches);
    head = git(repo, 'rev-parse', 'HEAD').trim();
    // A worktree a killed run left behind.
    left = path.join(tmp, `${WORKTREE_PREFIX}left-by-a-killed-run`);
    git(repo, 'worktree', 'add', '--detach', left, 'HEAD');
    const asItStands = () => ({
      worktrees: worktreesOf(repo),
      status: git(repo, 'status', '--porcelain', '--ignored'),
    });
    before = asItStands();
    ran = await score(repo, [folder]);
    after = asItStands();
    results = JSON.parse(fs.readFileSync(path.join(folder, 'results.json'), 'utf8')) as typeof results;
  }, SCORER_RUN.timeout);

  test('it scores every patch and exits 0', () => {
    expect(ran.code, ran.out).toBe(0);
    expect(results.patches.map((p) => p.patch)).toEqual(Object.keys(patches).sort());
    expect(results.base).toBe(head);
    expect(ran.out).toMatch(/3 caught, 1 survived, 4 broken\./);
  });

  test('a mutant the tests catch: caught by the tests, with the failed test named', () => {
    const r = of('01-the-tests-catch.patch');
    expect([r.result, r.redStages, r.failedTests]).toEqual(['caught', ['tests'], ['sum adds two numbers']]);
    expect([r.area, r.imitates]).toEqual(['made-up', 'the sum takes away']);
  });

  test('a mutant the tests catch: its tests stop at their first failure, and its balance is skipped', () => {
    const r = of('01-the-tests-catch.patch');
    expect(r.stages.map((s) => [s.stage, s.outcome])).toEqual([
      ['build', 'green'],
      ['compiler', 'green'],
      ['lint', 'green'],
      ['tests', 'red'],
      ['db', 'skipped'],
      ['balance', 'skipped'],
    ]);
    const logOf = (stage: string) =>
      fs.readFileSync(path.join(folder, 'logs', '01-the-tests-catch', `${stage}.log`), 'utf8');
    expect(logOf('tests')).toMatch(/^\$ npm test -- --bail 1 /);
    expect(logOf('balance')).toBe('Skipped: tests red before it, so the balance cannot change the verdict.\n');
  });

  test('a mutant the compiler catches has its balance skipped too; one the tests miss has it run', () => {
    const outcomes = (patch: string) => of(patch).stages.map((s) => s.outcome);
    expect(outcomes('03-only-the-compiler-catches.patch')).toEqual([
      'green',
      'red',
      'green',
      'green',
      'skipped',
      'skipped',
    ]);
    expect(outcomes('02-only-the-balance-catches.patch')).toEqual([
      'green',
      'green',
      'green',
      'green',
      'skipped',
      'red',
    ]);
  });

  test('a mutant only the balance catches: caught by the balance alone', () => {
    const r = of('02-only-the-balance-catches.patch');
    expect([r.result, r.redStages, r.failedTests]).toEqual(['caught', ['balance'], []]);
  });

  test('a mutant only the compiler catches: caught by the compiler alone', () => {
    const r = of('03-only-the-compiler-catches.patch');
    expect([r.result, r.redStages]).toEqual(['caught', ['compiler']]);
  });

  test('a mutant every stage lets through: survived, every stage green (the db stage skipped: no src/db/ change)', () => {
    const r = of('04-survives.patch');
    expect([r.result, r.redStages]).toEqual(['survived', []]);
    expect(r.stages.map((s) => [s.stage, s.outcome])).toEqual(STAGES.map((s) => [s, s === 'db' ? 'skipped' : 'green']));
  });

  test('broken, never survived: no header, a file outside src/, a patch that does not apply, a build that fails', () => {
    const broken = (patch: string) => [of(patch).result, of(patch).why];
    expect(broken('05-no-header.patch')).toEqual(['broken', 'no Area: or Imitates: line before the diff']);
    expect(broken('06-outside-src.patch')).toEqual(['broken', 'it changes a file outside src/: tests/sum.test.js']);
    expect(broken('07-does-not-apply.patch')).toEqual([
      'broken',
      expect.stringMatching(/^git apply refused it: error: patch failed: src\/sum\.js/),
    ]);
    expect(broken('08-the-build-fails.patch')).toEqual(['broken', 'the build failed (red)']);
    // Neither the outside file's patch nor the refused one ran a stage; the build's stopped at the build.
    expect(of('06-outside-src.patch').stages).toEqual([]);
    expect(of('07-does-not-apply.patch').stages).toEqual([]);
    expect(of('08-the-build-fails.patch').stages.map((s) => s.stage)).toEqual(['build']);
  });

  test("results.json and each stage's log are written, the control run's first", () => {
    expect(results.control.map((s) => [s.stage, s.outcome])).toEqual(STAGES.map((s) => [s, 'green']));
    for (const dir of ['control', '01-the-tests-catch', '04-survives'])
      for (const stage of STAGES) expect(fs.existsSync(path.join(folder, 'logs', dir, `${stage}.log`))).toBe(true);
    expect(fs.readFileSync(path.join(folder, 'logs', '02-only-the-balance-catches', 'balance.log'), 'utf8')).toMatch(
      /^\$ npm run balance\n[\s\S]*0 of 1 games identical/,
    );
    expect(fs.readFileSync(path.join(folder, 'logs', '01-the-tests-catch', 'lint.log'), 'utf8')).toMatch(
      /\$ npm run lint\n[\s\S]*\$ npm run lint:arch\n/,
    );
  });

  test("the worktrees are gone, a killed run's too, and the repository's worktree list and status are unchanged", () => {
    expect(ran.out).toContain(`Removing a worktree a killed run left: ${path.join(tmp, WORKTREE_PREFIX)}`);
    expect(before.worktrees).toEqual([repo, left]);
    expect(after.status).toBe(before.status);
    expect(after.worktrees).toEqual([repo]);
    expect(fs.readdirSync(ran.worktrees)).toEqual([]);
  });

  test('node_modules is copied in without its caches, and the stages run without KC_SEED', () => {
    const build = fs.readFileSync(path.join(folder, 'logs', 'control', 'build.log'), 'utf8');
    expect(build).toContain('node_modules/.cache: false\nnode_modules/a-package: true\nKC_SEED: unset\n');
  });
});

describe('it stops, scoring nothing', () => {
  test('on a red control run: every mutant would read "caught"', SCORER_RUN, async () => {
    const repo = makeRepository(hashOf('a game that was never played'));
    const folder = path.join(tmp, 'red-control');
    writePatches(folder, { '04-survives.patch': patchesFor(repo)['04-survives.patch'] ?? '' });
    const { code, out } = await score(repo, [folder]);
    expect(code).toBe(1);
    expect(out).toMatch(/the base is red without any patch \(balance red; logs\/control\/\)/);
    expect(fs.existsSync(path.join(folder, 'results.json'))).toBe(false);
    expect(fs.existsSync(path.join(folder, 'logs', '04-survives'))).toBe(false);
  });

  test('on a folder git would commit, on a dirty tree, and with CI set', SCORER_RUN, async () => {
    const repo = makeRepository();
    const patches = { '04-survives.patch': patchesFor(repo)['04-survives.patch'] ?? '' };
    const committable = path.join(repo, 'mutants');
    writePatches(committable, patches);
    const inside = await score(repo, ['mutants']);
    expect([inside.code, inside.out]).toEqual([1, expect.stringMatching(/mutants is a folder git would commit/)]);

    const outside = path.join(tmp, 'stops');
    writePatches(outside, patches);
    fs.appendFileSync(path.join(repo, 'src', 'sum.js'), '// an uncommitted change\n');
    const dirty = await score(repo, [outside]);
    expect([dirty.code, dirty.out]).toEqual([1, expect.stringMatching(/the tree has uncommitted changes/)]);
    git(repo, 'checkout', '--', '.');

    const ci = await score(repo, [outside], { CI: 'true' });
    expect([ci.code, ci.out]).toEqual([1, 'npm run mutants: CI is set: the scoring run is never in CI (plan P1-21).']);
    expect(fs.existsSync(path.join(outside, 'logs'))).toBe(false);
  });
});

/** The folder's results.json as text, or '' when there is none. */
const resultsTextIn = (folder: string): string =>
  fs.existsSync(path.join(folder, 'results.json')) ? fs.readFileSync(path.join(folder, 'results.json'), 'utf8') : '';
/** The folder's results.json, or undefined when there is none. */
const savedRunIn = (folder: string): SavedRun | undefined =>
  resultsTextIn(folder) ? (JSON.parse(resultsTextIn(folder)) as SavedRun) : undefined;
/** A scorer run's exit code and output, or the error it threw (the stopped run, or an option it doesn't know). */
const settled = (run: ReturnType<typeof score>) =>
  run.then(
    ({ code, out }) => ({ code, out }),
    (e: unknown) => ({ code: undefined, out: String(e) }),
  );

describe('a run stopped after its first patch, carried on with --resume', () => {
  noTestHereStartsAProgram();
  type Step = Awaited<ReturnType<typeof settled>> & { run: SavedRun | undefined; logs: string[] };
  let repo = '';
  let firstBase = '';
  let patches: Record<string, string>;
  let folder = '';
  let stopped: Step & { files: string[] };
  let resumed: Step;
  let rescored: Step;
  let anotherBase: Step & { fileBefore: string; fileAfter: string; laterBase: string };
  let nothingToResume: Step;
  const logsIn = (dir: string) =>
    fs.existsSync(path.join(dir, 'logs')) ? fs.readdirSync(path.join(dir, 'logs')).sort() : [];
  // Each step's logs folder is emptied first, so what it holds afterwards is what that step ran.
  const step = async (args: string[], stopAt?: string): Promise<Step> => {
    fs.rmSync(path.join(folder, 'logs'), { recursive: true, force: true });
    const r = await settled(score(repo, args, {}, stopAt));
    return { ...r, run: savedRunIn(folder), logs: logsIn(folder) };
  };

  beforeAll(async () => {
    repo = makeRepository();
    firstBase = git(repo, 'rev-parse', 'HEAD').trim();
    folder = path.join(tmp, 'resumed');
    patches = patchesFor(repo);
    writePatches(folder, {
      '01-the-tests-catch.patch': patches['01-the-tests-catch.patch'] ?? '',
      '04-survives.patch': patches['04-survives.patch'] ?? '',
      // Stopped at the build: one npm run, where a patch every stage runs on takes six.
      '08-the-build-fails.patch': patches['08-the-build-fails.patch'] ?? '',
    });
    stopped = { ...(await step([folder], '01-the-tests-catch.patch:')), files: fs.readdirSync(folder).sort() };
    resumed = await step([folder, '--resume']);
    // 04 changed: now the compiler catches it.
    writePatches(folder, { '04-survives.patch': patches['03-only-the-compiler-catches.patch'] ?? '' });
    rescored = await step([folder, '--resume', '--only', '04-survives.patch']);
    // A later commit: the base is another.
    const fileBefore = resultsTextIn(folder);
    fs.writeFileSync(path.join(repo, 'README.md'), 'a later commit\n');
    git(repo, 'add', '-A');
    git(repo, 'commit', '-q', '-m', 'a later commit');
    const laterBase = git(repo, 'rev-parse', 'HEAD').trim();
    const refused = await step([folder, '--resume']);
    anotherBase = {
      ...refused,
      fileBefore,
      fileAfter: resultsTextIn(folder),
      laterBase,
    };
    folder = path.join(tmp, 'nothing-to-resume');
    writePatches(folder, { '04-survives.patch': patches['04-survives.patch'] ?? '' });
    nothingToResume = await step([folder, '--resume']);
  }, SCORER_RUN.timeout);

  test('stopped after its first patch: results.json holds that patch, the base, the control and the limits', () => {
    expect(stopped.out).toMatch(/^Error: stopped at: 01-the-tests-catch\.patch: caught/);
    expect(stopped.run?.base).toBe(firstBase);
    expect(stopped.run?.control.map((s) => [s.stage, s.outcome])).toEqual(STAGES.map((s) => [s, 'green']));
    expect(Object.keys(stopped.run?.limits ?? {})).toEqual([...STAGES]);
    expect(stopped.run?.patches.map((p) => [p.patch, p.result, p.patchSha256])).toEqual([
      ['01-the-tests-catch.patch', 'caught', hashOf(patches['01-the-tests-catch.patch'] ?? '')],
    ]);
    // Written to another file and renamed: none is left beside it.
    expect(stopped.files).toEqual([
      '01-the-tests-catch.patch',
      '04-survives.patch',
      '08-the-build-fails.patch',
      'logs',
      'results.json',
    ]);
  });

  test('--resume runs no control and scores only the patches not scored, then every result is in results.json', () => {
    expect(resumed.code, resumed.out).toBe(0);
    expect(resumed.logs).toEqual(['04-survives', '08-the-build-fails']);
    expect(resumed.out).not.toContain('The control run');
    expect(resumed.out).toContain('01-the-tests-catch.patch: caught, scored before (the same patch)');
    expect(resumed.out).toMatch(/1 caught, 1 survived, 1 broken\./);
    expect(resumed.run?.base).toBe(firstBase);
    expect(resumed.run?.control).toEqual(stopped.run?.control);
    expect(resumed.run?.limits).toEqual(stopped.run?.limits);
    expect(resumed.run?.patches[0]).toEqual(stopped.run?.patches[0]);
    expect(resumed.run?.patches.map((p) => [p.patch, p.result])).toEqual([
      ['01-the-tests-catch.patch', 'caught'],
      ['04-survives.patch', 'survived'],
      ['08-the-build-fails.patch', 'broken'],
    ]);
  });

  test('a patch changed since it was scored is scored again (here with --only), and the others keep their results', () => {
    expect(rescored.code, rescored.out).toBe(0);
    expect(rescored.logs).toEqual(['04-survives']);
    const changed = rescored.run?.patches.find((p) => p.patch === '04-survives.patch');
    expect([changed?.result, changed?.redStages, changed?.patchSha256]).toEqual([
      'caught',
      ['compiler'],
      hashOf(patches['03-only-the-compiler-catches.patch'] ?? ''),
    ]);
    const others = (step: Step) => step.run?.patches.filter((p) => p.patch !== '04-survives.patch');
    expect(others(rescored)).toEqual(others(resumed));
    expect(others(rescored)?.length).toBe(2);
  });

  test('another base commit refuses --resume, with the reason, and leaves results.json as it was', () => {
    expect(anotherBase.code).toBe(1);
    expect(anotherBase.out).toContain(
      `results.json was scored on ${firstBase}, not on this HEAD (${anotherBase.laterBase}): run without --resume to score every patch again.`,
    );
    expect(anotherBase.fileAfter).toBe(anotherBase.fileBefore);
    expect(anotherBase.logs).toEqual([]);
  });

  test('--resume with no results.json refuses, with the reason', () => {
    expect(nothingToResume.code).toBe(1);
    expect(nothingToResume.out).toMatch(
      /no results\.json in .*nothing-to-resume to carry on from: run without --resume\./,
    );
    expect(nothingToResume.logs).toEqual([]);
  });
});

test('--only scores the patches named, from a folder the repository ignores', SCORER_RUN, async () => {
  const repo = makeRepository();
  const folder = path.join(repo, 'ignored-mutants');
  const all = patchesFor(repo);
  writePatches(folder, {
    '01-the-tests-catch.patch': all['01-the-tests-catch.patch'] ?? '',
    // Stopped at the build: one npm run, where a patch every stage runs on takes six.
    '08-the-build-fails.patch': all['08-the-build-fails.patch'] ?? '',
  });
  const { code, out } = await score(repo, ['ignored-mutants', '--only', '08-the-build-fails.patch']);
  expect(code, out).toBe(0);
  const results = JSON.parse(fs.readFileSync(path.join(folder, 'results.json'), 'utf8')) as {
    patches: PatchResult[];
  };
  expect(results.patches.map((p) => [p.patch, p.result])).toEqual([['08-the-build-fails.patch', 'broken']]);
  expect(fs.readdirSync(path.join(folder, 'logs')).sort()).toEqual(['08-the-build-fails', 'control']);
});

describe("the access layer's tests: the db stage", () => {
  const patches = (repo: string) => ({
    '01-reads-every-realms-rows.patch': patchOf(repo, { 'src/db/read.js': `exports.mine = (rows) => rows;\n` }),
    '02-survives.patch': patchesFor(repo)['04-survives.patch'] ?? '',
  });
  const run = async (databaseIsUp: boolean, name: string) => {
    const repo = makeRepository();
    const folder = path.join(tmp, name);
    writePatches(folder, patches(repo));
    const ran = await score(repo, [folder], {}, undefined, databaseIsUp);
    const results = JSON.parse(fs.readFileSync(path.join(folder, 'results.json'), 'utf8')) as {
      control: StageResult[];
      patches: PatchResult[];
    };
    const db = (stages: StageResult[]) => stages.find((st) => st.stage === 'db')?.outcome;
    return { ran, results, folder, db };
  };

  test(
    'with the database up: a fault in src/db/ that the access tests catch is caught by them alone',
    SCORER_RUN,
    async () => {
      const { ran, results, folder, db } = await run(true, 'db-up');
      expect(ran.code, ran.out).toBe(0);
      expect(db(results.control)).toBe('green');
      const [reads, survives] = results.patches;
      expect([reads?.result, reads?.redStages]).toEqual(['caught', ['db']]);
      expect(reads && db(reads.stages)).toBe('red');
      expect(survives && db(survives.stages)).toBe('skipped');
      expect(fs.readFileSync(path.join(folder, 'logs', '01-reads-every-realms-rows', 'db.log'), 'utf8')).toMatch(
        /^\$ npm run test:db\n[\s\S]*a row of another realm was read/,
      );
    },
  );

  test('with the database down: the db stage is skipped, the control’s too, and says why', SCORER_RUN, async () => {
    const { ran, results, folder, db } = await run(false, 'db-down');
    expect(ran.code, ran.out).toBe(0);
    expect(db(results.control)).toBe('skipped');
    expect(results.patches.map((p) => [p.result, db(p.stages)])).toEqual([
      ['survived', 'skipped'],
      ['survived', 'skipped'],
    ]);
    expect(fs.readFileSync(path.join(folder, 'logs', '01-reads-every-realms-rows', 'db.log'), 'utf8')).toMatch(
      /the local database wasn't up/,
    );
  });
});

describe("a lint red that may be the patch's style", () => {
  const root = path.join(path.sep, 'work', 'kc-mutant-abc');
  const at = (file: string) => path.join(root, ...file.split('/'));
  const suppressions = {
    'src/engine/a.ts': { '@typescript-eslint/prefer-optional-chain': { count: 5 } },
    'src/views/b.ts': { '@typescript-eslint/no-unnecessary-type-conversion': { count: 1 } },
  };
  const eslint = (...files: [string, string[]][]) =>
    files
      .map(
        ([file, rules]) =>
          `\n${at(file)}\n${rules.map((rule, i) => `  ${String(i + 12)}:5  error  A message, with  two spaces  ${rule}`).join('\n')}\n`,
      )
      .join('') + '\n✖ problems\n';

  test('only rules its files already suppress: said, naming them', () => {
    const out = eslint(
      ['src/engine/a.ts', ['@typescript-eslint/prefer-optional-chain', '@typescript-eslint/prefer-optional-chain']],
      ['src/views/b.ts', ['@typescript-eslint/no-unnecessary-type-conversion']],
    );
    expect(lintRedForItsStyle(out, root, suppressions)).toBe(
      'its only lint findings are rules its files already suppress (src/engine/a.ts: @typescript-eslint/prefer-optional-chain; src/views/b.ts: @typescript-eslint/no-unnecessary-type-conversion): maybe its style, not its fault',
    );
  });

  test('suppressions left unused: said', () => {
    const out =
      'There are suppressions left that do not occur anymore. Consider re-running the command with `--prune-suppressions`.\n';
    expect(lintRedForItsStyle(out, root, suppressions)).toBe(
      'its only lint finding is suppressions it left unused: maybe its style, not its fault',
    );
  });

  test('a rule its file does not suppress, a finding with no rule, or no finding: nothing said', () => {
    expect(lintRedForItsStyle(eslint(['src/engine/a.ts', ['no-undef']]), root, suppressions)).toBeNull();
    expect(
      lintRedForItsStyle(eslint(['src/views/b.ts', ['@typescript-eslint/prefer-optional-chain']]), root, suppressions),
    ).toBeNull();
    expect(
      lintRedForItsStyle(`\n${at('src/engine/a.ts')}\n  1:1  error  Parsing error: ';' expected\n`, root, suppressions),
    ).toBeNull();
    expect(lintRedForItsStyle('', root, suppressions)).toBeNull();
  });

  test(
    'a patch scored: caught by lint, its reason saying so; a red from the import rules says nothing more',
    SCORER_RUN,
    async () => {
      const repo = makeRepository();
      const folder = path.join(tmp, 'lint-style');
      writePatches(folder, {
        '01-style-only.patch': patchOf(repo, { 'src/unused.js': `exports.unused = () => 1; // STYLE-ONLY\n` }),
        '02-style-and-arch.patch': patchOf(repo, { 'src/unused.js': `exports.unused = () => 1; // STYLE-ONLY ARCH\n` }),
      });
      const { code, out } = await score(repo, [folder]);
      expect(code, out).toBe(0);
      const results = JSON.parse(fs.readFileSync(path.join(folder, 'results.json'), 'utf8')) as {
        patches: PatchResult[];
      };
      expect(results.patches.map((p) => [p.result, p.why])).toEqual([
        [
          'caught',
          'lint (its only lint findings are rules its files already suppress (src/unused.js: prefer-arrow-callback): maybe its style, not its fault)',
        ],
        ['caught', 'lint'],
      ]);
    },
  );
});

describe('--may-change: the folders besides src/ a patch may change', () => {
  test('a file in a folder named may change; a test file or a baseline never, nor any file outside them', () => {
    const files = [
      'src/engine/a.ts',
      'tests/lib/fake-db.ts',
      'tools/proof/runner.ts',
      'tests/lib/a.test.ts',
      'tests/browser/a.spec.ts',
      'tests/balance/baseline/bots-12.json',
      'tests/unit/b.test.ts',
      'package.json',
    ];
    expect(filesAPatchMayNotChange(files, [])).toEqual({
      outside: files.filter((f) => !f.startsWith('src/')),
      testsOrBaselines: [],
    });
    expect(filesAPatchMayNotChange(files, ['tests/lib', 'tools/', 'tests/'])).toEqual({
      outside: ['package.json'],
      testsOrBaselines: [
        'tests/lib/a.test.ts',
        'tests/browser/a.spec.ts',
        'tests/balance/baseline/bots-12.json',
        'tests/unit/b.test.ts',
      ],
    });
  });

  test(
    'a fault in a folder named is scored; a test file there is broken; a folder outside the repository stops it',
    SCORER_RUN,
    async () => {
      const repo = makeRepository();
      const folder = path.join(tmp, 'may-change');
      writePatches(folder, {
        '01-in-lib.patch': patchOf(repo, { 'lib/helper.js': `exports.helper = () => 2;\n` }),
        '02-a-test-file.patch': patchOf(repo, { 'tests/sum.test.js': `// skipped\n` }),
      });
      const { code, out } = await score(repo, [folder, '--may-change', 'lib/,tests/']);
      expect(code, out).toBe(0);
      const results = JSON.parse(fs.readFileSync(path.join(folder, 'results.json'), 'utf8')) as {
        patches: PatchResult[];
      };
      expect(results.patches.map((p) => [p.patch, p.result, p.why])).toEqual([
        ['01-in-lib.patch', 'survived', ''],
        ['02-a-test-file.patch', 'broken', 'it changes a test file or a baseline: tests/sum.test.js'],
      ]);
      const outside = await score(repo, [folder, '--may-change', '../elsewhere']);
      expect([outside.code, outside.out]).toEqual([
        1,
        expect.stringMatching(/--may-change names a folder outside the repository: \.\.\/elsewhere/),
      ]);
    },
  );
});

test("the table keeps a header's backslashes and bars inside their cell", () => {
  const patch: PatchResult = {
    patch: 'a.patch',
    patchSha256: '',
    area: 'a | b',
    imitates: 'a \\| c\\',
    result: 'survived',
    why: '',
    redStages: [],
    failedTests: [],
    stages: [],
  };
  const row = table('abc', [patch]).split('\n').at(-1) ?? '';
  expect(row).toBe('| a.patch | a \\| b | a \\\\\\| c\\\\ | survived | – | – |');
  // Only the seven bars that bound the six cells are unescaped (not preceded by an odd number of backslashes).
  expect(row.match(/(?<!\\)(?:\\\\)*\|/g)).toHaveLength(7);
});

describe("a stage's time limit", () => {
  const node = process.execPath;
  const stage = (commands: string[][], limitMs: number, name: string) =>
    runStage(commands, { cwd: tmp, env: env(), logFile: path.join(tmp, 'limits', `${name}.log`), limitMs });
  // An ordinary stage here is a Node process: about 50 ms. The limit is forty times that.
  const LIMIT_MS = 2_000;
  fs.mkdirSync(path.join(tmp, 'limits'), { recursive: true });

  test('an ordinary stage is green, and one whose command fails is red, every command run', async () => {
    expect((await stage([[node, '-e', '']], LIMIT_MS, 'ordinary')).outcome).toBe('green');
    const red = await stage(
      [
        [node, '-e', 'process.exit(3)'],
        [node, '-e', 'console.log("the second ran")'],
      ],
      LIMIT_MS,
      'red',
    );
    expect(red.outcome).toBe('red');
    expect(fs.readFileSync(path.join(tmp, 'limits', 'red.log'), 'utf8')).toContain('the second ran');
  });

  // A Node process that starts a Node process that never ends, writes its id, then waits or exits at once. Node, not a
  // shell, so it runs on every computer. On Windows the one that never ends is detached: Node there stops a process's
  // other children when it exits, so only a detached one can be left running; on macOS and Linux it stays in the
  // stage's process group, where a command's children stay.
  const startingForever = (pidFile: string, then: 'wait' | 'exit 0') => [
    node,
    '-e',
    `const c = require('child_process').spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'],
       { stdio: 'ignore', detached: process.platform === 'win32', windowsHide: true });
     require('fs').writeFileSync(${JSON.stringify(pidFile)}, String(c.pid));
     ${then === 'wait' ? 'setInterval(() => {}, 1000);' : 'c.unref();'}`,
  ];
  // The kill is sent at once; the process is gone once the system has reaped it (a second at most).
  async function goneSoon(pidFile: string): Promise<boolean> {
    const pid = Number(fs.readFileSync(pidFile, 'utf8'));
    const alive = () => {
      try {
        process.kill(pid, 0);
        return true;
      } catch {
        return false;
      }
    };
    const until = performance.now() + 1_000;
    while (alive() && performance.now() < until) await new Promise((resolve) => setTimeout(resolve, 20));
    return !alive();
  }

  test('a stage that never ends is stopped at its limit, with what it started, and reads "timed out"', async () => {
    const pidFile = path.join(tmp, 'limits', 'forever.pid');
    const r = await stage([startingForever(pidFile, 'wait')], LIMIT_MS, 'forever');
    expect(r.outcome).toBe('timed out');
    expect(r.ms).toBeGreaterThanOrEqual(LIMIT_MS);
    expect(await goneSoon(pidFile)).toBe(true);
    expect(fs.readFileSync(path.join(tmp, 'limits', 'forever.log'), 'utf8')).toContain(
      `Stopped: past the stage's limit of ${String(LIMIT_MS)} ms.`,
    );
  });

  test('what a command leaves running when it ends is stopped with it', async () => {
    const pidFile = path.join(tmp, 'limits', 'left-running.pid');
    const r = await stage([startingForever(pidFile, 'exit 0')], LIMIT_MS, 'left-running');
    expect(r.outcome).toBe('green');
    expect(await goneSoon(pidFile)).toBe(true);
  });
});
