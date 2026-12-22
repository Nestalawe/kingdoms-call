// The balance matrix's worker pool (tools/the-seeded-games-their-setup-and-their-figures/sides.ts's forkPool) stops a
// worker whose job runs past the pool's time limit and names the job in its reply; a fresh worker takes the jobs left
// (B-31's sweep: once, an every-realm game ran 20 minutes, silent, where the whole half takes about 25 s).
// Level 1 (unit): forkPool on a made-up worker, written for the test, that hangs on one job; the matrix's own workers
// play whole games, and none hangs on demand.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// One worker, three jobs, the second of which never answers: the pool replies for the first and the third, and for the
// second with the time limit's reply naming it. TypeScript, in `unit/`
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { expect, test } from 'vitest';
import { forkPool } from '../../tools/the-seeded-games-their-setup-and-their-figures/sides.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

interface Reply {
  id: string;
  done: boolean;
}

// Two workers started (each a process with tsx, like a tool's run), and one time limit waited out
test(
  'a job that runs past the time limit is named in its reply, and the jobs after it still run',
  timeLimitForTheWork({ toolRuns: 3 }),
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-a-worker-'));
    try {
      const worker = path.join(dir, 'worker.ts');
      fs.writeFileSync(
        worker,
        `process.on('message', (job: { id: string }) => {
  if (job.id !== 'hangs') process.send?.({ id: job.id, done: true });
});
`,
      );
      const replies = await forkPool<Reply, { id: string }>(
        worker,
        [{ id: 'a' }, { id: 'hangs' }, { id: 'b' }],
        1,
        undefined,
        {
          // Long enough for a worker to start on a slow runner (its time counts from the job sent)
          ms: 8000,
          replyFor: (job) => ({ id: job.id, done: false }),
        },
      );
      expect(replies).toEqual([
        { id: 'a', done: true },
        { id: 'hangs', done: false },
        { id: 'b', done: true },
      ]);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  },
);
