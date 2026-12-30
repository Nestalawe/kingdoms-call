// The seed check (tools/the-changed-tests-at-several-seeds/): which tests a pull request's check runs (each changed
// test that stands on the seed, and each test of a changed file of cases), at how many seeds (fewer when the files take
// long together, none past the limit) and at which (the pull request's own, whatever the commit); what a red run reads
// as, one that names no test too; the words of a failure; and CI's first step, in plain Node on a throwaway git
// repository: a pull request's merge commit with and without such a test, and a merge into main.
// Level 1 (unit): pure functions, and the step itself. Not lower: they are called, not read. That the check goes red on
// a test that rests on luck is proven in its pull request, on the two tests that got past the fixed seed.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, test } from 'vitest';
import {
  howManySeeds,
  theCostOf,
  theFailuresInWords,
  theLongFiles,
  THE_MOST_SEEDS,
  THE_SECONDS_IT_MAY_COST,
  theSeedsOf,
  theTestsToRun,
  whatFailedAt,
} from '../../tools/the-changed-tests-at-several-seeds/the-plan.ts';
import { DEFAULT_SEED } from '../setup/fixed.mts';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const units = (n: number) => Array.from({ length: n }, (_, i) => `tests/unit/${String(i)}.test.ts`);

describe('the tests it runs', () => {
  const texts: Record<string, string> = {
    'tests/unit/a.test.ts': '',
    'tests/unit/runs-the-cases.test.ts': "import { cases } from '../lib/war-order-cases.ts';",
    'tests/page/b.test.ts': '',
    'tests/scenario/c.test.ts': '',
    'tests/simulation/d.test.ts': '',
    'tests/static/e.test.ts': '',
    'tests/quarantine/f.test.ts': '',
    'tests/db/g.test.ts': '',
  };
  const run = (...changed: string[]) => theTestsToRun(changed, Object.keys(texts), (f) => texts[f] ?? '');

  test('each changed test that stands on the seed: not a static, quarantined or database one', () => {
    expect(run(...Object.keys(texts))).toEqual([
      'tests/page/b.test.ts',
      'tests/scenario/c.test.ts',
      'tests/simulation/d.test.ts',
      'tests/unit/a.test.ts',
      'tests/unit/runs-the-cases.test.ts',
    ]);
  });
  test('the tests of a changed file of cases; none for another helper, game code or a doc', () => {
    expect(run('tests/lib/war-order-cases.ts')).toEqual(['tests/unit/runs-the-cases.test.ts']);
    expect(run('tests/lib/boot.ts', 'src/engine/run-turn.ts', 'tests/README.md')).toEqual([]);
  });
});

describe('how many seeds', () => {
  test('the most for a few files; fewer as they cost more; none when one seed costs too much', () => {
    expect(howManySeeds(units(1))).toBe(THE_MOST_SEEDS);
    expect(howManySeeds(units(10))).toBe(THE_MOST_SEEDS);
    expect(howManySeeds(units(THE_SECONDS_IT_MAY_COST / 4))).toBe(4);
    expect(howManySeeds(units(THE_SECONDS_IT_MAY_COST))).toBe(1);
    expect(howManySeeds(units(THE_SECONDS_IT_MAY_COST + 1))).toBe(0);
    expect(howManySeeds([])).toBe(0);
  });
  test('each file it names as long is there, and costs more than its level', () => {
    for (const f of theLongFiles()) {
      expect(fs.existsSync(path.join(ROOT, f)), f).toBe(true);
      expect(theCostOf(f), f).toBeGreaterThan(theCostOf(path.posix.dirname(f) + '/another.test.ts'));
    }
  });
});

describe('the seeds', () => {
  test("a pull request's own: the same each time, a longer list beginning with the shorter, another's different", () => {
    const seeds = theSeedsOf(1300, 20);
    expect(theSeedsOf(1300, 20)).toEqual(seeds);
    expect(theSeedsOf(1300, 5)).toEqual(seeds.slice(0, 5));
    expect(theSeedsOf(1301, 20).filter((s) => seeds.includes(s))).toEqual([]);
  });
  test('each a seed the tests take, no two the same, none the fixed one', () => {
    const seeds = theSeedsOf(1300, 200);
    expect(new Set(seeds).size).toBe(200);
    expect(seeds.every((s) => Number.isInteger(s) && s >= 1 && s <= 2 ** 32 - 1)).toBe(true);
    expect(seeds).not.toContain(Number(DEFAULT_SEED));
  });
});

describe('a red run', () => {
  const at = (name: string, status: string, tests: [string, string][]) => ({
    name: path.join(ROOT, name),
    status,
    assertionResults: tests.map(([fullName, s]) => ({ fullName, status: s })),
  });
  test('its failed tests by name; a file that failed with no test red (a hook), by itself', () => {
    const report = {
      testResults: [
        at('tests/unit/a.test.ts', 'failed', [
          ['good', 'passed'],
          ['bad', 'failed'],
        ]),
        at('tests/unit/b.test.ts', 'failed', [['never ran', 'skipped']]),
        at('tests/unit/c.test.ts', 'passed', [['good', 'passed']]),
      ],
    };
    expect(whatFailedAt(7, report, [], ROOT)).toEqual([
      { file: 'tests/unit/a.test.ts', test: 'bad', seed: 7 },
      { file: 'tests/unit/b.test.ts', test: '', seed: 7 },
    ]);
  });
  test('with no report, or none of its tests red: every file fails, never a pass', () => {
    const files = ['tests/unit/a.test.ts', 'tests/unit/b.test.ts'];
    const all = files.map((file) => ({ file, test: '', seed: 7 }));
    expect(whatFailedAt(7, undefined, files, ROOT)).toEqual(all);
    expect(whatFailedAt(7, { testResults: [at('tests/unit/a.test.ts', 'passed', [])] }, files, ROOT)).toEqual(all);
  });
  test('in words: one entry a test, its seeds, and the command that repeats the first', () => {
    const failure = (seed: number) => ({ file: 'tests/unit/a.test.ts', test: 'bad', seed });
    expect(theFailuresInWords([failure(7), failure(9)], 20)).toEqual([
      'tests/unit/a.test.ts › bad\n' +
        '  failed at 2 of 20 seeds: 7, 9\n' +
        '  repeat it: KC_SEED=7 npm test -- tests/unit/a.test.ts',
    ]);
  });
});

describe("CI's first step", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-seed-plan-'));
  afterAll(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });
  const git = (...args: string[]) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args], {
      cwd: dir,
      encoding: 'utf8',
    });
  const TOOL = 'tools/the-changed-tests-at-several-seeds';
  const write = (file: string, text: string) => {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), text);
  };
  for (const f of ['the-plan.ts', 'run.ts']) write(`${TOOL}/${f}`, fs.readFileSync(path.join(ROOT, TOOL, f), 'utf8'));
  const START = 'tools/starting-a-program/starting-a-program-on-any-computer.ts';
  write(START, fs.readFileSync(path.join(ROOT, START), 'utf8'));
  write('tests/unit/old.test.ts', '');
  write('tests/unit/gone.test.ts', '');
  git('init', '-q', '-b', 'main');
  git('add', '.');
  git('commit', '-qm', 'the base');

  /** The step on a pull request that changes `files`: GitHub's merge commit checked out. */
  function thePlan(files: Record<string, string | null>, event = 'pull_request') {
    git('checkout', '-q', '-B', 'work', 'main');
    for (const [f, text] of Object.entries(files)) {
      if (text === null) fs.rmSync(path.join(dir, f));
      else write(f, text);
    }
    git('add', '-A');
    git('commit', '-qm', 'the change');
    git('checkout', '-q', '-B', 'merged', 'main');
    git('merge', '-q', '--no-ff', '-m', 'merge', 'work');
    const output = path.join(os.tmpdir(), path.basename(dir) + '-output');
    fs.writeFileSync(output, '');
    const said = execFileSync(process.execPath, [`${TOOL}/run.ts`, '--plan'], {
      cwd: dir,
      encoding: 'utf8',
      env: { ...process.env, GITHUB_ACTIONS: 'true', EVENT: event, PULL_REQUEST: '1300', GITHUB_OUTPUT: output },
    });
    const wrote = fs.readFileSync(output, 'utf8');
    fs.rmSync(output);
    return { said, wrote };
  }

  test('a test added and one changed: both named, a deleted one left out, and the job goes on', () => {
    const { said, wrote } = thePlan({
      'tests/unit/new.test.ts': '// new',
      'tests/unit/old.test.ts': '// changed',
      'tests/unit/gone.test.ts': null,
    });
    expect(wrote).toBe('run=true\n');
    expect(said).toContain('2 test file(s), at 20 seed(s) of pull request 1300:');
    expect(said).toContain('  tests/unit/new.test.ts\n  tests/unit/old.test.ts\n');
  });
  test('no such test changed: the job ends there', () => {
    expect(thePlan({ 'README.md': 'words' }).wrote).toBe('run=false\n');
  });
  test('no pull request (a merge into main): the job ends there', () => {
    expect(thePlan({ 'tests/unit/new.test.ts': '' }, 'push').wrote).toBe('run=false\n');
  });
});
