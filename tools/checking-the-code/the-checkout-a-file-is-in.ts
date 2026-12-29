// Which checkout of the repository a file is in, for the edit hook (tools/hooks/after-edit.ts). An agent may work in a
// worktree, inside this checkout (.claude/worktrees/) or elsewhere, while the hook runs from the checkout the session
// opened. ESLint names a file from the folder it runs in, and eslint-suppressions.json holds those names, so a
// worktree's file is checked from the worktree's own root: from here, its suppressed findings would all fail again.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

/** A checkout to run the checks in. */
export interface Checkout {
  /** Its root: the folder the checks run in, from which files are named. */
  root: string;
  /** The folder whose node_modules holds the programs that check it: the root, or a folder above it. */
  packages: string;
  /** Where the checks keep their caches (git-ignored, inside that node_modules): one place a checkout. */
  cache: string;
}

/** The checkout at `root`, checked with the packages of `packages`. */
export function theCheckoutAt(root: string, packages = root): Checkout {
  const cache = path.join(packages, 'node_modules', '.cache', 'kc');
  return {
    root,
    packages,
    cache: packages === root ? cache : path.join(cache, 'worktrees', path.basename(root)),
  };
}

/** The first folder of `dir` and those above it that `holds` accepts, or null. */
function firstAtOrAbove(dir: string, holds: (dir: string) => boolean): string | null {
  for (let at = dir; ; at = path.dirname(at)) {
    if (holds(at)) return at;
    if (at === path.dirname(at)) return null;
  }
}

/** The repository `checkout` belongs to: the .git folder its worktrees share. */
const theRepositoryOf = (checkout: string): string =>
  fs.realpathSync.native(
    path.resolve(
      checkout,
      execFileSync('git', ['rev-parse', '--git-common-dir'], { cwd: checkout, encoding: 'utf8' }).trim(),
    ),
  );

/** The checkout to check `file` in: the one that holds it, when it is `here` or another worktree of the same
 *  repository. Null, to leave the file alone, when it is in no checkout or in another repository (the private plan's),
 *  or when neither its checkout nor a folder above it has the packages installed. */
export function theCheckoutToCheckAFileIn(file: string, here: string): Checkout | null {
  const root = firstAtOrAbove(path.dirname(path.resolve(here, file)), (dir) => fs.existsSync(path.join(dir, '.git')));
  if (root === null) return null;
  if (path.relative(here, root) !== '' && theRepositoryOf(root) !== theRepositoryOf(here)) return null;
  const packages = firstAtOrAbove(root, (dir) => fs.existsSync(path.join(dir, 'node_modules', 'eslint')));
  return packages === null ? null : theCheckoutAt(root, packages);
}
