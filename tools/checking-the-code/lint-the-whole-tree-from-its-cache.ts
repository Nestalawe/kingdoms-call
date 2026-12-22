// npm run lint:cached: ESLint over the whole tree from the quick check's cache (node_modules/.cache/kc/eslint), for an
// agent while it works (about 2 s once warm; npm run lint and CI lint without a cache). The cache keeps a file's result
// while its own text is unchanged, but the rules that read types depend on the files it imports too: so, as the quick
// check does, the cache is thrown away first when any TypeScript has changed since it was written
// (the-lint-cache-is-kept-only-while-no-typescript-has-changed.ts). After a code edit this run lints afresh, slower.
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { packageProgram } from '../starting-a-program/starting-a-program-on-any-computer.ts';
import { CACHE, ROOT } from './check.ts';
import { keepTheLintCacheOnlyWhileTheRepositorysTypeScriptIsUnchanged } from './the-lint-cache-is-kept-only-while-no-typescript-has-changed.ts';

if (path.resolve(process.argv[1] ?? '') === import.meta.filename) {
  const cache = path.join(CACHE, 'eslint');
  keepTheLintCacheOnlyWhileTheRepositorysTypeScriptIsUnchanged(ROOT, cache);
  // Side by side, as npm run lint: one process over the whole tree runs out of memory on a cold cache.
  const eslint = packageProgram(ROOT, 'eslint', 'eslint', [
    '--concurrency=auto',
    '--cache',
    '--cache-strategy',
    'content',
    '--cache-location',
    cache,
    ...process.argv.slice(2),
    '.',
  ]);
  const r = spawnSync(eslint.file, eslint.args, { cwd: ROOT, stdio: 'inherit' });
  process.exitCode = r.status ?? 1;
}
