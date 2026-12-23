// ESLint leaves out every folder git ignores. ESLint's flat config doesn't read .gitignore, so `npx eslint .` alone
// lints the folders git keeps out of the repository: the private plan repo cloned at plan/, the coverage and
// Playwright reports, and anything a clone's .git/info/exclude names. In a clone with plan/ that runs out of memory
// after about a minute, so the whole-tree lint never finishes and never writes its cache. eslint.config.js reads
// .gitignore and .git/info/exclude (@eslint/compat's includeIgnoreFile).
// Level 0 (static): it asks ESLint's API whether a path is ignored; nothing is linted and nothing runs.
// - For each folder .gitignore names (a line ending in "/", not a "!" line), a TypeScript file inside it is ignored.
// - A file ESLint must lint (src/engine/rng.ts) is not, so the check can't pass by ignoring everything.
import fs from 'node:fs';
import path from 'node:path';
import { ESLint } from 'eslint';
import { describe, expect, test } from 'vitest';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

const foldersGitIgnores = fs
  .readFileSync(path.join(ROOT, '.gitignore'), 'utf8')
  .split('\n')
  .map((line) => line.trim())
  .filter((line) => line.endsWith('/') && !line.startsWith('#') && !line.startsWith('!'))
  .map((line) => line.replace(/^\//, ''));

describe('ESLint leaves out every folder git ignores', () => {
  const eslint = new ESLint({ cwd: ROOT });

  test('.gitignore names folders to check', () => {
    expect(foldersGitIgnores).toContain('plan/');
  });

  test.each(foldersGitIgnores)('a TypeScript file inside %s is ignored', async (folder) => {
    expect(await eslint.isPathIgnored(path.join(ROOT, folder, 'a-file.ts'))).toBe(true);
  });

  test('a file of src/ is still linted', async () => {
    expect(await eslint.isPathIgnored(path.join(ROOT, 'src', 'engine', 'rng.ts'))).toBe(false);
  });
});
