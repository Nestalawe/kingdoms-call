// The quick check's lint cache, kept only while no TypeScript file has changed since it was written.
//
// ESLint's cache (--cache-strategy content) keeps a file's result while that file's own text is unchanged. Its rules
// that read types (no-unsafe-argument and the like) also depend on every file the linted one imports, so a result
// could outlive a change to a type: the check replayed an old error after the type was fixed, or could miss a new one.
// So the check (and npm run lint:cached, lint-the-whole-tree-from-its-cache.ts) records a mark of all the TypeScript beside the cache, and deletes the cache when the mark has changed.
// A check after a code edit lints its changed files afresh (about 15 s on a Windows computer); a second check with
// nothing changed, or after an edit to the docs only, reads the cache (about 3 s).
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/** Whether a change to the file `f` can change what a type-reading lint rule finds in another file: the TypeScript,
 *  the type check's and ESLint's settings, and the packages installed (their types). */
export const reachesTheTypes = (f: string) =>
  /\.(ts|mts|cts)$/.test(f) || /^(tsconfig[^/]*\.json|eslint\.config\.js|package-lock\.json)$/.test(f);

/** One mark for the text of every file of `files` (paths from `root`): it changes when any file's text changes and
 *  when a file joins or leaves, whatever order they are listed in. A listed file that is gone counts as empty. */
export function theMarkOfTheTypeScript(root: string, files: readonly string[]): string {
  const hash = createHash('sha256');
  for (const file of [...files].sort()) {
    const full = path.join(root, file);
    const text = fs.existsSync(full) ? fs.readFileSync(full) : Buffer.alloc(0);
    hash.update(`${file}\0${String(text.length)}\0`);
    hash.update(text);
  }
  return hash.digest('hex');
}

/** Keeps ESLint's cache at `cache` when it was made from the mark `mark`; otherwise deletes it and records `mark` as
 *  what the next one is made from. Returns whether the cache was kept. */
export function keepTheLintCacheOnlyWhileNoTypeScriptHasChanged(cache: string, mark: string): boolean {
  const madeFrom = `${cache}-made-from`;
  const before = fs.existsSync(madeFrom) ? fs.readFileSync(madeFrom, 'utf8') : null;
  if (before === mark && fs.existsSync(cache)) return true;
  fs.rmSync(cache, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(cache), { recursive: true });
  fs.writeFileSync(madeFrom, mark);
  return false;
}

/** keepTheLintCacheOnlyWhileNoTypeScriptHasChanged, the mark made from every file of the repository at `root` that
 *  can change a type (committed or not, but those git ignores). Returns whether the cache was kept. */
export function keepTheLintCacheOnlyWhileTheRepositorysTypeScriptIsUnchanged(root: string, cache: string): boolean {
  const listed = spawnSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 1 << 30,
  });
  if (listed.status !== 0) throw new Error(`git ls-files failed in ${root}: ${listed.stderr}`);
  const files = listed.stdout.split('\n').filter((f) => f && reachesTheTypes(f));
  return keepTheLintCacheOnlyWhileNoTypeScriptHasChanged(cache, theMarkOfTheTypeScript(root, files));
}
