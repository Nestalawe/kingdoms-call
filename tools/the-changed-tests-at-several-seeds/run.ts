// The seed check: runs each test a pull request adds or changes at several seeds besides the fixed one, so a test that
// passes only on some worlds fails here, before it merges, and not on a later night (npm run test:seeds; CI's job
// changed-tests-at-several-seeds, .github/workflows/ci.yml). Its README says what it covers and what it leaves.
//
//   npm run test:seeds                          the tests this branch changes, committed or not
//   npm run test:seeds -- tests/unit/a.test.ts  these files
//   … --pull-request 1300                       at that pull request's seeds (else at those of number 0)
//   … --seeds 5                                 at so many of them
//
// With --plan it only says what it would run, and writes run=true or run=false to $GITHUB_OUTPUT: CI's first step, in
// plain Node before npm ci, so this file and what it imports use nothing but Node's own modules.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { packageProgram } from '../starting-a-program/starting-a-program-on-any-computer.ts';
import {
  howManySeeds,
  theFailuresInWords,
  theSeedsOf,
  theTestsToRun,
  THE_MOST_SEEDS,
  whatFailedAt,
  type AFailure,
  type TheReport,
} from './the-plan.ts';

const git = (root: string, ...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const lines = (text: string) => text.split('\n').filter(Boolean);

/** The files changed: in CI, by the pull request (HEAD is GitHub's merge commit, its first parent the base); by hand,
 *  since the branch left main, with what isn't committed. A deleted file is no test to run. */
function theFilesChanged(root: string, inCi: boolean): string[] {
  const since = inCi ? 'HEAD^1' : git(root, 'merge-base', 'origin/main', 'HEAD');
  const named = ['diff', '--name-only', '--no-renames', '--diff-filter=d', since];
  if (inCi) return lines(git(root, ...named, 'HEAD'));
  return [...lines(git(root, ...named)), ...lines(git(root, 'ls-files', '--others', '--exclude-standard'))];
}

const everyTest = (root: string): string[] =>
  fs
    .readdirSync(path.join(root, 'tests'), { recursive: true, encoding: 'utf8' })
    .map((f) => 'tests/' + f.split(path.sep).join('/'))
    .filter((f) => f.endsWith('.test.ts'));

/** Runs the files at one seed and gives back what failed. */
function runAt(root: string, files: readonly string[], seed: number): AFailure[] {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-seeds-'));
  const report = path.join(dir, 'report.json');
  try {
    const { file, args } = packageProgram(root, 'vitest', 'vitest', [
      'run',
      ...files,
      '--reporter=default',
      '--reporter=./tests/setup/reporter.ts',
      '--reporter=json',
      `--outputFile.json=${report}`,
    ]);
    const ran = spawnSync(file, args, {
      cwd: root,
      encoding: 'utf8',
      maxBuffer: 1 << 28,
      env: { ...process.env, KC_SEED: String(seed) },
    });
    if (ran.status === 0) return [];
    console.log(ran.stdout + ran.stderr);
    const read = fs.existsSync(report) ? (JSON.parse(fs.readFileSync(report, 'utf8')) as TheReport) : undefined;
    return whatFailedAt(seed, read, files, root);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function main(): number {
  const root = path.resolve(import.meta.dirname, '..', '..');
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { plan: { type: 'boolean' }, seeds: { type: 'string' }, 'pull-request': { type: 'string' } },
  });
  const inCi = process.env['GITHUB_ACTIONS'] === 'true';
  const say = (run: boolean) => {
    if (values.plan && process.env['GITHUB_OUTPUT'])
      fs.appendFileSync(process.env['GITHUB_OUTPUT'], `run=${String(run)}\n`);
    return 0;
  };
  // a merge into main (deploy.yml) has no pull request: its tests ran at their seeds before it merged
  if (inCi && process.env['EVENT'] !== 'pull_request') {
    console.log('No pull request: nothing to run at several seeds.');
    return say(false);
  }
  const pullRequest = Number(values['pull-request'] ?? process.env['PULL_REQUEST'] ?? 0);
  if (!Number.isSafeInteger(pullRequest) || pullRequest < (inCi ? 1 : 0)) throw new Error('No pull request number.');
  const files = theTestsToRun(
    positionals.length ? positionals.map((f) => f.replaceAll('\\', '/')) : theFilesChanged(root, inCi),
    everyTest(root),
    (f) => fs.readFileSync(path.join(root, f), 'utf8'),
  );
  if (!files.length) {
    console.log('No test that stands on the seed is added or changed: nothing to run at several seeds.');
    return say(false);
  }
  const many = values.seeds === undefined ? howManySeeds(files) : Number(values.seeds);
  if (!Number.isSafeInteger(many) || many < 0) throw new Error('--seeds takes a whole number.');
  if (many === 0) {
    const why = `${String(files.length)} test files changed: too many to run at several seeds here. The nightly run tries them.`;
    console.log(inCi ? `::warning title=The seed check ran nothing::${why}` : why);
    return say(false);
  }
  const seeds = theSeedsOf(pullRequest, many);
  console.log(
    `${String(files.length)} test file(s), at ${String(many)} seed(s) of pull request ${String(pullRequest)}:`,
  );
  console.log(files.map((f) => '  ' + f).join('\n'));
  if (many < THE_MOST_SEEDS && values.seeds === undefined)
    console.log(`Fewer than ${String(THE_MOST_SEEDS)} seeds, because the files take long together.`);
  if (values.plan) return say(true);

  const failures = seeds.flatMap((seed) => {
    const from = performance.now();
    const failed = runAt(root, files, seed);
    const took = ((performance.now() - from) / 1000).toFixed(1);
    console.log(`Seed ${String(seed)}: ${failed.length ? `${String(failed.length)} failed` : 'passed'} (${took} s)`);
    return failed;
  });
  if (!failures.length) {
    console.log(`Every test passed at all ${String(many)} seeds.`);
    return 0;
  }
  const words = theFailuresInWords(failures, many);
  console.log(
    [
      '',
      "These tests failed at this pull request's seeds:",
      ...words,
      'One that fails at some seeds only rests on luck: find what it leaves to the seed and stage it (tests/README.md,',
      '"The same answer every time"). Never re-run it or pick a kinder seed: this pull request keeps these seeds.',
    ].join('\n'),
  );
  if (inCi)
    for (const w of words)
      console.log(`::error title=A test fails at some seeds::${w.replaceAll('%', '%25').replaceAll('\n', '%0A')}`);
  return 1;
}

process.exitCode = main();
