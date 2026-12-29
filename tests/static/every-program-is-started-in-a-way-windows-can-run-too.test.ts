// Every program the checks and the tests start is started in a way Windows can run too. On Windows, npm and
// node_modules/.bin/<name> are a .cmd file and a shell script, which Node's child_process can't start without a shell:
// `execFileSync('npm', …)` and `spawnSync(path.join(ROOT, 'node_modules', '.bin', 'knip'), …)` fail there with ENOENT,
// and so did `npm test` (its setup builds the site with npm), `npx playwright test` and `npm run check` on the owner's
// computer. tools/starting-a-program/ starts them as Node running the program's own file instead.
// Level 0 (static): it reads the TypeScript of tests/, tools/, .github/scripts/ and the configs at the root as text,
// and runs nothing.
// - No file starts npm or npx by name through execFileSync, execFile, spawnSync or spawn.
// - No file builds a path into node_modules/.bin (a program there is started through packageProgram instead).
// - No file starts tar by name: Git Bash's reads the colon of a Windows path (`C:\...`) as another computer's name, so
//   tools/starting-a-program/ unpacks an archive in its own folder, by its name alone.
// - No file stops a process group (`process.kill(-pid)`, which Windows doesn't have) but
//   tools/starting-a-program/stopping-a-program-and-all-it-started.ts, which does so on macOS and Linux only.
// - What it looks for is found when planted.
// Red on main before this test: tests/setup/global.ts, tools/checking-the-code/check.ts, tools/the-ratchet/ratchet.ts
// and others started npm or a program in node_modules/.bin directly.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const THIS_FILE = 'tests/static/every-program-is-started-in-a-way-windows-can-run-too.test.ts';

// npm or npx started by name: what Windows can't start without a shell.
const NPM_BY_NAME = /\b(?:execFileSync|execFile|spawnSync|spawn)\(\s*['"`]np[mx]['"`]/;
// tar started by name: Git Bash's can't be given a Windows path.
const TAR_BY_NAME = /\b(?:execFileSync|execFile|spawnSync|spawn)\(\s*['"`]tar['"`]/;
// A path built into node_modules/.bin.
const INTO_DOT_BIN = /['"`]node_modules['"`]\s*,\s*['"`]\.bin['"`]/;
// A process group stopped: a negative process id.
const A_PROCESS_GROUP = /\bprocess\.kill\(\s*-/;
// The one file that stops a process group, on macOS and Linux only (Windows: taskkill).
const STOPS_A_GROUP = 'tools/starting-a-program/stopping-a-program-and-all-it-started.ts';

/** The TypeScript files the checks and the tests run, as paths from the root with /. */
function theFiles(): string[] {
  const under = (dir: string) =>
    fs
      .readdirSync(path.join(ROOT, dir), { recursive: true, encoding: 'utf8' })
      .map((f) => `${dir}/${f.split(path.sep).join('/')}`);
  const atTheRoot = fs.readdirSync(ROOT).filter((f) => /\.config\.m?ts$/.test(f));
  return [...under('tests'), ...under('tools'), ...under('.github/scripts'), ...atTheRoot]
    .filter((f) => /\.m?ts$/.test(f) && f !== THIS_FILE)
    .sort();
}

/** "<file>: <the line>" for each line of `text` that starts npm, npx or tar by name, builds a path into node_modules/.bin, or
 *  (but in STOPS_A_GROUP) stops a process group. */
function theLinesWindowsCantRun(file: string, text: string): string[] {
  return text
    .split('\n')
    .filter((line) => !/^\s*(?:\/\/|\/?\*)/.test(line)) // comments only name them
    .filter(
      (line) =>
        NPM_BY_NAME.test(line) ||
        TAR_BY_NAME.test(line) ||
        INTO_DOT_BIN.test(line) ||
        (A_PROCESS_GROUP.test(line) && file !== STOPS_A_GROUP),
    )
    .map((line) => `${file}: ${line.trim()}`);
}

describe('every program is started in a way Windows can run too', () => {
  test('no file starts npm, npx or tar by name or a program in node_modules/.bin by its path, or stops a process group itself', () => {
    const files = theFiles();
    expect(files).toContain('tests/setup/global.ts');
    expect(files).toContain('tools/checking-the-code/check.ts');
    expect(files).toContain('playwright.config.ts');
    const found = files.flatMap((f) => theLinesWindowsCantRun(f, fs.readFileSync(path.join(ROOT, f), 'utf8')));
    expect(found).toEqual([]);
  });

  test('what it looks for is found when planted', () => {
    expect(theLinesWindowsCantRun('a.ts', "execFileSync('npm', ['run', 'build']);")).toHaveLength(1);
    expect(theLinesWindowsCantRun('a.ts', "const r = spawnSync('npm', args, { cwd });")).toHaveLength(1);
    expect(theLinesWindowsCantRun('a.ts', "const bin = path.join(ROOT, 'node_modules', '.bin', 'knip');")).toHaveLength(
      1,
    );
    expect(theLinesWindowsCantRun('a.ts', "execFileSync('npx', ['supabase@1.2.3', 'status']);")).toHaveLength(1);
    expect(theLinesWindowsCantRun('a.ts', "execFileSync('tar', ['-xf', tar, '-C', dest]);")).toHaveLength(1);
    // what this branch writes instead, and git, which Windows starts as it is
    expect(theLinesWindowsCantRun('a.ts', "const build = npm(['run', '--silent', 'build']);")).toEqual([]);
    expect(theLinesWindowsCantRun('a.ts', "packageProgram(ROOT, 'knip', 'knip', ['--no-progress'])")).toEqual([]);
    expect(theLinesWindowsCantRun('a.ts', "execFileSync('git', ['status'])")).toEqual([]);
    expect(theLinesWindowsCantRun('a.ts', "path.join(copy, 'node_modules', '.bin', 'vitest')")).toHaveLength(1);
    expect(theLinesWindowsCantRun('a.ts', 'process.kill(-child.pid, signal);')).toHaveLength(1);
    // the one file that stops a process group, and a stop of one process, which Windows can do
    expect(theLinesWindowsCantRun(STOPS_A_GROUP, 'process.kill(-pid, signal);')).toEqual([]);
    expect(theLinesWindowsCantRun('a.ts', "process.kill(pid, 'SIGKILL');")).toEqual([]);
  });
});
