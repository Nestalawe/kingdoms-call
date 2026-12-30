// Which tests a pull request's seed check runs, at which seeds and at how many (run.ts runs them). Plain values in and
// out, and nothing imported but Node's own modules: CI asks for the plan before npm ci.
import { createHash } from 'node:crypto';
import path from 'node:path';

/** The levels whose tests stand on the seed, each with what one file costs at one seed, in seconds on CI's runner with
 *  its two files at once (the mean of a run of 30 December 2026, start-up counted). The static tests are left out: they
 *  read the repository's files, never a seeded world. No other test can be told apart safely: every test's Math.random
 *  and property tests are seeded, even in a file that never names the seed. */
const A_FILES_COST = { unit: 1, scenario: 2, page: 4, simulation: 10 } as const;
/** The files that take far longer than their level's others, each with its own cost, by the same run. */
const THE_LONG_FILES: Readonly<Partial<Record<string, number>>> = {
  'tests/simulation/the-bots-plan-the-same-orders-whatever-their-realm-cannot-see-r-043-in-whole-bot-games.test.ts': 142,
  'tests/scenario/every-balance-scenario-can-stage-its-scene.test.ts': 98,
  'tests/page/turn-shell.test.ts': 70,
  'tests/simulation/the-league-of-a-bot-version-against-itself-is-even-and-a-seat-planted-worse-is-reported-worse.test.ts': 44,
};
/** The most seeds a test runs at, and the seconds the whole check may cost: about ten minutes with Vitest's start at
 *  each seed, less than CI's longest job, so a pull request waits no longer for it. */
export const THE_MOST_SEEDS = 20;
export const THE_SECONDS_IT_MAY_COST = 480;

const theLevelOf = (file: string) => {
  const level = /^tests\/(unit|scenario|page|simulation)\/.+\.test\.ts$/.exec(file)?.[1];
  return level === undefined ? undefined : (level as keyof typeof A_FILES_COST);
};
const isAFileOfCases = (file: string) => /^tests\/lib\/[^/]+-cases\.ts$/.test(file);

/** What one test file costs at one seed, in seconds. */
export const theCostOf = (file: string): number => {
  const level = theLevelOf(file);
  return THE_LONG_FILES[file] ?? (level ? A_FILES_COST[level] : 0);
};
export const theLongFiles = (): string[] => Object.keys(THE_LONG_FILES);

/** The test files to run for the files changed: each changed test that stands on the seed, and each test that runs a
 *  changed file of cases (tests/lib/<name>-cases.ts holds the tests themselves; `readATest` gives a test file's text,
 *  `everyTest` lists them). In the alphabet's order. */
export function theTestsToRun(
  changed: readonly string[],
  everyTest: readonly string[],
  readATest: (file: string) => string,
): string[] {
  const cases = changed.filter(isAFileOfCases).map((f) => '/' + f.slice(f.lastIndexOf('/') + 1));
  const run = everyTest.filter(
    (f) => theLevelOf(f) && (changed.includes(f) || (cases.length > 0 && cases.some((c) => readATest(f).includes(c)))),
  );
  return [...new Set(run)].sort();
}

/** How many seeds the files run at: as many as the cost allows, at most THE_MOST_SEEDS; 0 when even one seed costs too
 *  much. Worked out from the files alone, never from the time a run takes, so a re-run asks the same. */
export function howManySeeds(files: readonly string[]): number {
  const cost = files.reduce((sum, f) => sum + theCostOf(f), 0);
  return cost > 0 ? Math.min(THE_MOST_SEEDS, Math.floor(THE_SECONDS_IT_MAY_COST / cost)) : 0;
}

/** The first `many` seeds of a pull request, from its number alone, each from 1 to 2^32 - 1 (as the nightly's). So a
 *  re-run gives the same answer, and a new push can't trade a failing seed for a kinder one: only mending the test
 *  turns the check green. */
export function theSeedsOf(pullRequest: number, many: number): number[] {
  const seeds = new Set<number>();
  for (let i = 0; seeds.size < many; i++) {
    const seed = createHash('sha256')
      .update(`${String(pullRequest)}:${String(i)}`)
      .digest()
      .readUInt32BE(0);
    if (seed > 0) seeds.add(seed);
  }
  return [...seeds];
}

/** A test that failed at a seed: its file, and its full name ('' when the file itself failed, in a hook or an import). */
export interface AFailure {
  readonly file: string;
  readonly test: string;
  readonly seed: number;
}
/** What Vitest's JSON report holds that this reads. */
export interface TheReport {
  readonly testResults: readonly {
    readonly name: string;
    readonly status: string;
    readonly assertionResults: readonly { readonly fullName: string; readonly status: string }[];
  }[];
}
/** What failed in a red run at a seed, from its report (undefined: Vitest wrote none). A red run that names no test (it
 *  never started, or an error outside every test) is each file's failure, so it is never read as a pass. */
export function whatFailedAt(
  seed: number,
  report: TheReport | undefined,
  files: readonly string[],
  root: string,
): AFailure[] {
  const failures = (report?.testResults ?? [])
    .filter((f) => f.status === 'failed')
    .flatMap((f) => {
      const file = path.relative(root, f.name).split(path.sep).join('/');
      const failed = f.assertionResults.filter((t) => t.status === 'failed');
      return failed.length ? failed.map((t) => ({ file, test: t.fullName, seed })) : [{ file, test: '', seed }];
    });
  return failures.length ? failures : files.map((file) => ({ file, test: '', seed }));
}

/** The command that repeats a file at a seed. */
export const theCommandFor = (file: string, seed: number): string => `KC_SEED=${String(seed)} npm test -- ${file}`;

/** The failures as a person reads them: one entry a test, the seeds it failed at, and the command for the first. */
export function theFailuresInWords(failures: readonly AFailure[], seedsRun: number): string[] {
  const byTest = new Map<string, { first: AFailure; seeds: number[] }>();
  for (const f of failures) {
    const key = f.file + '\n' + f.test;
    const kept = byTest.get(key) ?? { first: f, seeds: [] };
    if (!kept.seeds.includes(f.seed)) kept.seeds.push(f.seed);
    byTest.set(key, kept);
  }
  return [...byTest.values()].map(({ first, seeds }) =>
    [
      `${first.file}${first.test ? ` › ${first.test}` : ' (the file itself: a hook, or its loading)'}`,
      `  failed at ${String(seeds.length)} of ${String(seedsRun)} seeds: ${seeds.join(', ')}`,
      `  repeat it: ${theCommandFor(first.file, first.seed)}`,
    ].join('\n'),
  );
}
