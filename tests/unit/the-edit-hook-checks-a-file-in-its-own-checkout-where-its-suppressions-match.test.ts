// The edit hook (tools/hooks/after-edit.ts) checks a file in the checkout that holds it
// (tools/checking-the-code/the-checkout-a-file-is-in.ts), on a made-up repository in a temporary folder:
// - a file of the hook's own checkout is checked there; one in a worktree of the same repository (inside the checkout,
//   as Claude Code puts an agent's, or elsewhere) in that worktree, with its own packages or those installed above it;
// - a file of no checkout, of another repository (the private plan's, inside this one) or of a worktree with nothing
//   installed to check it with is left alone;
// - lint finds the worktree's file as eslint-suppressions.json names it: a finding suppressed there passes, and the
//   same file linted from the main checkout, as the hook once did, fails.
// Level 1 (unit): git and ESLint run on a few small made-up files. Static can't: it runs code and processes.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { lint, ROOT } from '../../tools/checking-the-code/check.ts';
import { theCheckoutToCheckAFileIn } from '../../tools/checking-the-code/the-checkout-a-file-is-in.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

const tmp = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'kc-checkout-test-')));
afterAll(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
});
const main = path.join(tmp, 'main');
const nested = path.join(main, '.claude', 'worktrees', 'an-agents');
const elsewhere = path.join(tmp, 'elsewhere');
const bare = path.join(tmp, 'nothing-installed');
const plan = path.join(main, 'plan');
const git = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, stdio: 'pipe' });
const write = (dir: string, file: string, text: string) => {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), text);
};
const install = (dir: string) => {
  fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(dir, 'node_modules'), 'junction');
};

beforeAll(() => {
  write(main, 'src/a.ts', 'var a = 1;\nconsole.log(a);\n');
  write(main, '.gitignore', 'node_modules\nplan/\n.claude/worktrees/\n');
  write(main, 'eslint.config.js', "module.exports = [{ files: ['**/*.ts'], rules: { 'no-var': 'error' } }];\n");
  write(main, 'eslint-suppressions.json', JSON.stringify({ 'src/a.ts': { 'no-var': { count: 1 } } }));
  git(main, 'init', '-q');
  git(main, 'add', '-A');
  git(main, '-c', 'user.email=t@example.invalid', '-c', 'user.name=t', 'commit', '-qm', 'made up');
  for (const worktree of [nested, elsewhere, bare]) git(main, 'worktree', 'add', '-q', '--detach', worktree);
  install(main);
  install(elsewhere);
  write(plan, 'a-note.md', 'private\n');
  git(plan, 'init', '-q');
});

const of = (dir: string, file = 'src/a.ts') => theCheckoutToCheckAFileIn(path.join(dir, file), main);

test('a file is checked in its own checkout, with the packages installed there or above it', () => {
  expect(of(main)).toMatchObject({ root: main, packages: main });
  expect(of(nested)).toMatchObject({ root: nested, packages: main });
  expect(of(elsewhere)).toMatchObject({ root: elsewhere, packages: elsewhere });
});

test("each checkout keeps the caches of its checks apart from the others'", () => {
  const caches = [main, nested, elsewhere].map((dir) => of(dir)?.cache);
  expect(caches[0]).toBe(path.join(main, 'node_modules', '.cache', 'kc'));
  expect(new Set(caches).size).toBe(3);
});

test('a file of no checkout, of another repository, or with nothing installed to check it is left alone', () => {
  expect(of(tmp, 'a-note.md')).toBeNull();
  expect(of(plan, 'a-note.md')).toBeNull();
  expect(of(bare)).toBeNull();
});

test(
  "a finding a worktree's own list suppresses passes in the worktree, and fails from the main checkout",
  timeLimitForTheWork({ toolRuns: 2 }),
  async () => {
    const [inMain, inNested] = [of(main), of(nested)];
    if (!inMain || !inNested) throw new Error('no checkout');
    // a cache of the test's own: node_modules is this checkout's, linked
    const at = (c: typeof inMain, cache: string) => ({ ...c, cache: path.join(tmp, cache) });
    expect(await lint(['src/a.ts'], at(inNested, 'cache-1'))).toMatchObject({ ok: true });
    const theOldWay = await lint(['.claude/worktrees/an-agents/src/a.ts'], at(inMain, 'cache-2'));
    expect(theOldWay).toMatchObject({ ok: false, out: expect.stringContaining('no-var') as string });
  },
);
