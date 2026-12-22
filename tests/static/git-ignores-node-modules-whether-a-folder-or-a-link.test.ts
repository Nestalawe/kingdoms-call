// Git ignores node_modules whether it is a folder or a link (B-31's sweep). A worktree or a trial copy often links
// node_modules in from another checkout instead of installing its own. A .gitignore line ending in "/" matches only a
// folder, so git listed the link as a new file (`?? node_modules`), and the architecture rules' copy of the repository
// (`git ls-files --others`) tried to copy it and failed three tests.
// Level 0 (static): it asks git about the repository's own .gitignore in a scratch repository; no game code runs.
// - In a scratch repository holding only this .gitignore, node_modules as a folder and as a link is ignored: `git
//   status` lists nothing new. Git matches a link as it matches a file (never as a folder, and a Windows junction is a
//   folder to it), and Windows lets only an administrator make a link, so a file of that name stands for the link.
// - The same scratch repository lists a plain file it doesn't ignore, so the check can't pass with git seeing nothing.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, test } from 'vitest';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

let scratch = '';
afterEach(() => {
  if (scratch) fs.rmSync(scratch, { recursive: true, force: true });
  scratch = '';
});

/** A scratch repository holding only this repository's .gitignore; `nodeModules` says what node_modules is there. */
function whatGitListsAsNew(nodeModules: 'a folder' | 'a link'): string[] {
  scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-git-ignores-node-modules-'));
  const repo = path.join(scratch, 'repo');
  fs.mkdirSync(repo);
  execFileSync('git', ['init', '-q'], { cwd: repo });
  fs.copyFileSync(path.join(ROOT, '.gitignore'), path.join(repo, '.gitignore'));
  fs.writeFileSync(path.join(repo, 'a-file-it-keeps.txt'), 'kept\n');
  if (nodeModules === 'a folder') {
    fs.mkdirSync(path.join(repo, 'node_modules'));
    fs.writeFileSync(path.join(repo, 'node_modules', 'a-package.js'), '\n');
  } else fs.writeFileSync(path.join(repo, 'node_modules'), 'stands for a link\n');
  return execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: repo, encoding: 'utf8' })
    .split('\n')
    .filter(Boolean);
}

describe('git ignores node_modules whether it is a folder or a link', () => {
  test.each(['a folder', 'a link'] as const)(
    'node_modules as %s is ignored, and a plain file is still listed',
    (nodeModules) => {
      expect(whatGitListsAsNew(nodeModules)).toEqual(['?? .gitignore', '?? a-file-it-keeps.txt']);
    },
    timeLimitForTheWork({ toolRuns: 1 }).timeout,
  );
});
