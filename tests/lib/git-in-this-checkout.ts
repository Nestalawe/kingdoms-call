// Git, asked about this checkout: the one way a static test reads what git knows (the files it keeps, the last
// commit, its attributes). In a copy that isn't a git checkout (one made with `git archive`, as a trial copy is), git
// fails with "not a git repository", which reads like a fault of the copy's change; here the test fails saying what it
// needs instead (`static/a-test-that-reads-git-says-it-needs-a-git-checkout` checks it, and that the static tests come
// here).
import { spawnSync } from 'node:child_process';

/** What a test that reads git says in a copy with no git checkout, and how to give it one. */
export const NEEDS_A_GIT_CHECKOUT =
  'This test reads git, and this copy is not a git checkout. In a copy made with `git archive`, run ' +
  '`git init -q && git add -A` in it first.';

/** Git's output for `args`, run in `root`; throws `NEEDS_A_GIT_CHECKOUT` where `root` isn't in a git checkout. */
export function gitInThisCheckout(root: string, args: string[], input?: string): string {
  const run = spawnSync('git', args, { cwd: root, encoding: 'utf8', input, maxBuffer: 64 * 1024 * 1024 });
  if (run.status === 0) return run.stdout;
  const inside = spawnSync('git', ['rev-parse', '--is-inside-work-tree'], { cwd: root, encoding: 'utf8' });
  if (inside.status !== 0 || inside.stdout.trim() !== 'true') throw new Error(NEEDS_A_GIT_CHECKOUT);
  throw new Error(`git ${args.join(' ')} failed: ${run.error?.message ?? run.stderr.trim()}`);
}
