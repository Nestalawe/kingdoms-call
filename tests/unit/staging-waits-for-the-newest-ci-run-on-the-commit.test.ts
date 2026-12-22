// Staging waits for CI's verdict on the commit (.github/scripts/staging.ts, wait-ci). CI keeps one run per pull request
// at a time (ci.yml's concurrency group): a new push cancels the run still going, whose "ci" job then fails at once,
// and a label's run (the "staging" label starts staging's run and one of CI's at the same moment) waits behind the run
// going on the same commit. Read across every run on the commit, a cancelled run's failed "ci" stopped staging; the
// newest run decides once it has ended, and while it waits or runs an older run on the commit that passed decides.
// Level 1 (unit): pure functions of the script, on made-up runs and jobs; nothing is fetched. Static can't: it runs
// code.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// Staging's wait for CI (`.github/scripts/staging.ts` `wait-ci`) reads the jobs of CI's newest run on the commit once it
// has ended: a cancelled run never stops staging, which waits for the newer run, then goes; while the newest waits or
// runs, an older run on the commit that passed lets staging go (B-31's sweep), and a newest run that ended failed
// stops it though an older one passed; the newest is the highest run id, in any order; no run yet means wait. Read
// across every run on the commit, as the check runs were, the cancelled run's `ci` stops it. Level 1: pure functions
// of the script on made-up runs and jobs, nothing fetched (static can't: it runs code). TypeScript, in `unit/`
import { describe, expect, test } from 'vitest';
import * as staging from '../../.github/scripts/staging.ts';

interface Job {
  id: number;
  name: string;
  status: string;
  conclusion: string | null;
}
const job = (id: number, name: string, status: string, conclusion: string | null = null): Job => ({
  id,
  name,
  status,
  conclusion,
});

// Run 101 was cancelled by run 102: its jobs stopped, its "ci" ran and failed.
// Run 102 is still going: its db job has passed, its "ci" hasn't started.
const cancelled = [
  job(1, 'static checks', 'completed', 'cancelled'),
  job(2, 'db', 'completed', 'cancelled'),
  job(9, 'ci', 'completed', 'failure'),
];
const going = [job(5, 'static checks', 'in_progress'), job(6, 'db', 'completed', 'success')];
const passed = [
  job(5, 'static checks', 'completed', 'success'),
  job(6, 'db', 'completed', 'success'),
  job(12, 'ci', 'completed', 'success'),
];
const runs = [{ id: 101 }, { id: 102 }];

describe("staging reads CI's newest run on the commit", () => {
  // A label's run (the staging label's too) waits behind the run still going on the same commit (ci.yml's concurrency
  // group: only a new push cancels): CI twice in a row could pass the wait's 20 minutes. A run on this commit that
  // passed is enough (B-31's sweep).
  test('while the newest run waits or goes, an older run on the commit that passed lets staging go', async () => {
    const jobs = await staging.newestRunsJobs({
      runs,
      jobsOf: (id: number) => Promise.resolve(id === 102 ? [] : passed),
    });
    expect(staging.ciVerdict(jobs).state).toBe('go');
  });

  test('a newest run that has ended decides, though an older one passed', async () => {
    const failedCi = [
      job(5, 'static checks', 'completed', 'failure'),
      job(6, 'db', 'completed', 'success'),
      job(12, 'ci', 'completed', 'failure'),
    ];
    const jobs = await staging.newestRunsJobs({
      runs,
      jobsOf: (id: number) => Promise.resolve(id === 102 ? failedCi : passed),
    });
    expect(staging.ciVerdict(jobs).state).toBe('fail');
  });

  test('a run cancelled by a newer one never decides: staging waits for the newer run, then goes', async () => {
    const asked: number[] = [];
    const jobs = await staging.newestRunsJobs({
      runs,
      jobsOf: (id: number) => {
        asked.push(id);
        return Promise.resolve(id === 102 ? going : cancelled);
      },
    });
    // The older run is read only for a pass, which it hasn't.
    expect(asked).toEqual([102, 101]);
    expect(staging.ciVerdict(jobs).state).toBe('wait');
    // Every job named ci or db on the commit, the cancelled run's with the rest (as the commit's check runs were
    // read): the cancelled run's failed ci is the only ci, and it would stop staging.
    expect(staging.ciVerdict([...cancelled, ...going]).state).toBe('fail');
  });

  test('the newest run is the one with the highest id, whatever the order the list comes in', async () => {
    const jobs = await staging.newestRunsJobs({
      runs: [{ id: 102 }, { id: 101 }],
      jobsOf: (id: number) => Promise.resolve(id === 102 ? passed : cancelled),
    });
    expect(staging.ciVerdict(jobs).state).toBe('go');
  });

  test('no run yet: no jobs, and staging waits', async () => {
    const jobs = await staging.newestRunsJobs({ runs: [], jobsOf: () => Promise.reject(new Error('not asked')) });
    expect(jobs).toEqual([]);
    expect(staging.ciVerdict(jobs).state).toBe('wait');
  });

  test('waiting through the cancelled run: wait, wait, then go', async () => {
    const seen: { runs: { id: number }[]; jobs: Record<number, Job[]> }[] = [
      { runs: [{ id: 101 }], jobs: { 101: going } },
      { runs, jobs: { 101: cancelled, 102: going } },
      { runs, jobs: { 101: cancelled, 102: passed } },
    ];
    let polls = 0;
    let now = 0;
    const log: string[] = [];
    const verdict = await staging.waitForCi({
      fetchRuns: () => {
        const at = seen[Math.min(polls++, seen.length - 1)];
        return staging.newestRunsJobs({
          runs: at?.runs ?? [],
          jobsOf: (id: number) => Promise.resolve(at?.jobs[id] ?? []),
        });
      },
      sleep: (ms: number) => {
        now += ms;
        return Promise.resolve();
      },
      now: () => now,
      log: (m: string) => log.push(m),
    });
    expect(verdict.state).toBe('go');
    expect(polls).toBe(3);
  });
});
