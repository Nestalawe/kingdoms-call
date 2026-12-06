// No test is skipped on one operating system (tests/README.md, "The same answer every time"): a tool a test runs is
// made to run on Windows, macOS and Linux alike, so every computer runs the same tests. Until #1032's three tools ran
// on Windows, the mutant scorer's, the planted-faults runner's and the migration pipeline's tests were skipped there,
// and a change could break them on Windows unseen.
// Level 0 (static): it reads every test file under tests/ as text, and runs nothing.
// - No line of a test file skips or runs a test, a describe or a file by the platform (`skipIf` or `runIf` given
//   process.platform, os.platform(), a system's name, or a name like ON_WINDOWS).
// - What it looks for is found when planted, and a skipIf on anything else is let through.
// Red on main before this test: the three files above.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const THIS_FILE = 'tests/static/no-test-is-skipped-on-one-operating-system.test.ts';

// skipIf( or runIf( and what it is given, to the end of the line.
const A_CONDITION = /\.(?:skipIf|runIf)\((.*)$/;
// What names a system: the platform read, a system's name, or a flag named after one.
const A_SYSTEM = /platform|win32|darwin|linux|windows|macos/i;

/** "<file>: <the line>" for each line of `text` that skips or runs a test by the system it runs on. */
function theSkipsByTheSystem(file: string, text: string): string[] {
  return text
    .split('\n')
    .filter((line) => {
      const condition = A_CONDITION.exec(line)?.[1];
      return condition !== undefined && A_SYSTEM.test(condition);
    })
    .map((line) => `${file}: ${line.trim()}`);
}

/** The test files under tests/, as paths from the root with /. */
function theTestFiles(): string[] {
  return fs
    .readdirSync(path.join(ROOT, 'tests'), { recursive: true, encoding: 'utf8' })
    .map((f) => `tests/${f.split(path.sep).join('/')}`)
    .filter((f) => /\.(?:test|spec)\.m?[jt]s$/.test(f) && f !== THIS_FILE)
    .sort();
}

test('no test file skips or runs a test by the system it runs on', () => {
  const files = theTestFiles();
  expect(files).toContain('tests/unit/the-mutant-scorer-tells-caught-survived-and-broken-apart.test.ts');
  expect(files.length).toBeGreaterThan(100);
  expect(files.flatMap((f) => theSkipsByTheSystem(f, fs.readFileSync(path.join(ROOT, f), 'utf8')))).toEqual([]);
});

test('what it looks for is found when planted, and a skip on anything else is not', () => {
  for (const planted of [
    "describe.skipIf(process.platform === 'win32')('the runner', () => {",
    'test.skipIf(process.platform === \'win32\')("runs every step", async () => {',
    "describe.skipIf(ON_WINDOWS)('a run over eight patches', () => {",
    "test.runIf(os.platform() === 'darwin')('on a Mac', () => {",
    "describe.runIf(process.platform !== 'linux')('elsewhere', () => {",
  ])
    expect(theSkipsByTheSystem('a.test.ts', planted), planted).toHaveLength(1);
  expect(theSkipsByTheSystem('a.test.ts', "test.skipIf(!process.env['KC_DB'])('needs the database', () => {")).toEqual(
    [],
  );
});
