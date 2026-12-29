// An archive is unpacked the same way with whichever `tar` comes first (tools/starting-a-program/): on Windows,
// PowerShell finds Windows' own, and Git Bash finds GNU tar, which reads the colon of `C:\...` as another computer's
// name. The proof tools' copies of a commit (tools/proof/copies-of-the-tree.ts) and the base branch's site for the
// balance tools (tools/the-seeded-games-their-setup-and-their-figures/sides.ts) unpack through it.
// - tar runs in the archive's folder and is given the archive's name alone, so no argument holds a colon or a folder.
// - The archive's files land beside it, and it is removed.
// Level 1 (unit): the command built, and one small archive unpacked. Static can't: it runs code and a process.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, expect, test } from 'vitest';
import {
  tarUnpacking,
  unpackWhereItIs,
} from '../../tools/starting-a-program/unpacking-an-archive-with-whichever-tar-comes-first.ts';

const tmp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'kc-unpack-test-')));
afterAll(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
});

test("tar is given the archive's name alone, in the archive's folder", () => {
  expect(tarUnpacking(path.join(tmp, 'site.tar'))).toEqual({ file: 'tar', args: ['-xf', 'site.tar'], cwd: tmp });
});

test("an archive's files land beside it, and it is removed", () => {
  const repo = path.join(tmp, 'repo');
  const dest = path.join(tmp, 'dest');
  fs.mkdirSync(path.join(repo, 'a folder'), { recursive: true });
  fs.mkdirSync(dest);
  fs.writeFileSync(path.join(repo, 'a folder', 'a file.txt'), 'held\n');
  const git = (...args: string[]) => execFileSync('git', args, { cwd: repo });
  git('init', '-q');
  git('config', 'core.autocrlf', 'false');
  git('add', '-A');
  git('-c', 'user.email=t@example.invalid', '-c', 'user.name=t', 'commit', '-qm', 'made up');
  const archive = path.join(dest, 'site.tar');
  git('archive', '--format=tar', '-o', archive, 'HEAD');
  unpackWhereItIs(archive);
  expect(fs.readdirSync(dest)).toEqual(['a folder']);
  expect(fs.readFileSync(path.join(dest, 'a folder', 'a file.txt'), 'utf8')).toBe('held\n');
});
