// Playing on two builds: the worker processes that play side by side, this side's site built from src/, and a copy of
// the base branch's site to play.
// The matrix (run.ts), the report's replays (report-run.ts) and the named scenarios (scenario-run.ts) all use them.
import { execFileSync, fork, type Serializable } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build, ROOT } from '../building-the-site/build.ts';
import { npm } from '../starting-a-program/starting-a-program-on-any-computer.ts';
import { unpackWhereItIs } from '../starting-a-program/unpacking-an-archive-with-whichever-tar-comes-first.ts';

/** A time limit on each job of a pool: a job that runs past `ms` gets `replyFor`'s reply (naming it), its worker is
 *  stopped, and a fresh one takes the jobs left. */
export interface TheTimeLimitOfAJob<R, J> {
  ms: number;
  replyFor: (job: J) => R;
}

/** Sends each job to one of `n` worker processes running `worker` (a .ts file, forked with tsx), one job at a time
 *  each, in the order given, and returns the replies as they came. `site` plays another copy of the site: the
 *  workers get it as KC_SITE (tests/lib/boot.ts reads it as it loads). With `timeLimit`, a job that hangs reads as its
 *  own reply instead of a silence. */
export async function forkPool<R, J extends Serializable = Serializable>(
  worker: string,
  jobs: readonly J[],
  n: number,
  site?: string,
  timeLimit?: TheTimeLimitOfAJob<R, J>,
): Promise<R[]> {
  const queue = [...jobs];
  const replies: R[] = [];
  const env = site ? { ...process.env, KC_SITE: site } : process.env;
  const aWorker = (): Promise<void> =>
    new Promise<void>((resolve, reject) => {
      const child = fork(worker, {
        execArgv: ['--import', 'tsx'],
        env,
        stdio: ['ignore', 'inherit', 'inherit', 'ipc'],
      });
      let timer: NodeJS.Timeout | undefined;
      let timedOut = false;
      const next = () => {
        clearTimeout(timer);
        const job = queue.shift();
        if (job == null) {
          child.disconnect();
          return;
        }
        child.send(job);
        if (timeLimit)
          timer = setTimeout(() => {
            timedOut = true;
            replies.push(timeLimit.replyFor(job));
            child.kill();
          }, timeLimit.ms);
      };
      child.on('message', (r: R) => {
        replies.push(r);
        next();
      });
      child.on('exit', (code) => {
        clearTimeout(timer);
        if (timedOut) (queue.length ? aWorker() : Promise.resolve()).then(resolve, reject);
        else if (code) reject(new Error(`a balance worker stopped (exit ${String(code)})`));
        else resolve();
      });
      next();
    });
  await Promise.all(Array.from({ length: Math.max(1, Math.min(n, jobs.length)) }, aWorker));
  return replies;
}

/** Builds site/ from src/ (tools/building-the-site/build.ts), so this side plays the pages as they are now; unless KC_SITE names another
 *  copy of the site to play, as it is. */
export function buildSite(): void {
  if (!process.env['KC_SITE']) build();
}

/** Where a commit keeps its build: in its own folder, or loose in tools/ in an older commit. */
const THE_BUILDS_PLACES = ['tools/building-the-site/build.ts', 'tools/build.ts'];

const inTree = (ref: string, file: string) => {
  try {
    execFileSync('git', ['cat-file', '-e', `${ref}:${file}`], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
};

/** Runs `fn` with `ref`'s site, in a temporary folder removed after (git archive of what it is built from):
 *  - its committed site/, where the ref has one;
 *  - or its src/, built by its own build (tools/building-the-site/build.ts, or tools/build.ts in an older commit): by
 *    Vite where the ref has public/, with this checkout's node_modules linked in when the ref's package-lock.json is
 *    this one's, or else installed there by npm ci; in plain Node where it hasn't (src/manifest.ts's stitch). */
export async function withSiteAt<T>(ref: string, fn: (site: string) => Promise<T>): Promise<T> {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-balance-base-'));
  try {
    const committed = inTree(ref, 'site');
    const builder = THE_BUILDS_PLACES.find((f) => inTree(ref, f)) ?? 'tools/build.ts';
    const vite = !committed && inTree(ref, 'public');
    const wanted = committed
      ? ['site']
      : ['src', builder, ...(vite ? ['public', 'package.json', 'package-lock.json', 'tsconfig.json'] : [])];
    const tar = path.join(dir, 'site.tar');
    execFileSync('git', ['archive', '--format=tar', '-o', tar, ref, ...wanted.filter((f) => inTree(ref, f))]);
    unpackWhereItIs(tar);
    if (vite) {
      const lock = (root: string) => fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8');
      const same = fs.existsSync(path.join(dir, 'package-lock.json')) && lock(dir) === lock(ROOT);
      // A junction on Windows, which needs no administrator; macOS and Linux ignore the type.
      if (same) fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(dir, 'node_modules'), 'junction');
      else {
        const install = npm(['ci', '--no-audit', '--no-fund']);
        execFileSync(install.file, install.args, { cwd: dir, stdio: ['ignore', 'ignore', 'inherit'] });
      }
    }
    if (!committed) {
      execFileSync(process.execPath, ['--disable-warning=MODULE_TYPELESS_PACKAGE_JSON', path.join(dir, builder)], {
        stdio: ['ignore', 'ignore', 'inherit'],
      });
    }
    return await fn(path.join(dir, 'site'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
