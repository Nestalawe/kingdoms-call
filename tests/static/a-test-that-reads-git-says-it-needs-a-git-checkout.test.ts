// A test that reads git says it needs a git checkout (B-31's sweep). A trial copy made with `git archive` has no git,
// so the static tests that ask git about this checkout (the files it keeps, the last commit, their attributes) failed
// there with git's own "not a git repository", nine reds that looked like the trial's own. They now ask git through
// `lib/git-in-this-checkout.ts`, which says what the test needs and how to give it.
// Level 0 (static): it reads the static tests' text and runs git in a scratch folder; no game code runs.
// - In a folder with no git checkout, the helper fails with its message (what to run), not git's.
// - In this checkout, the helper gives git's answer.
// - No static test runs git on this checkout itself (a `git` call with `cwd: ROOT`): each goes through the helper.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, test } from 'vitest';
import { gitInThisCheckout, NEEDS_A_GIT_CHECKOUT } from '../lib/git-in-this-checkout.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const STATIC = path.join(ROOT, 'tests', 'static');
/** This file, left out of the search: its planted case holds such a call. */
const THIS_FILE = path.basename(import.meta.filename);

/** A call of git, by name, whose options run it in this checkout (`cwd: ROOT`), up to the end of its statement. */
const GIT_RUN_ON_THIS_CHECKOUT = /\b(?:execFileSync|execSync|spawnSync|spawn|execFile)\(\s*'git'[^;]*?\bcwd:\s*ROOT\b/;

/** Each static test that runs git on this checkout itself, by its file name. */
function theStaticTestsRunningGitThemselves(read: (file: string) => string = (f) => fs.readFileSync(f, 'utf8')) {
  return fs
    .readdirSync(STATIC)
    .filter((f) => f.endsWith('.ts') && f !== THIS_FILE && GIT_RUN_ON_THIS_CHECKOUT.test(read(path.join(STATIC, f))))
    .sort();
}

let scratch = '';
afterEach(() => {
  if (scratch) fs.rmSync(scratch, { recursive: true, force: true });
  scratch = '';
});

describe('a test that reads git says it needs a git checkout', () => {
  test(
    'in a folder with no git checkout, the helper says what it needs',
    () => {
      scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-no-git-checkout-'));
      // GIT_CEILING_DIRECTORIES stops git looking above the scratch folder, in case the temporary folder sits in one.
      process.env['GIT_CEILING_DIRECTORIES'] = path.dirname(scratch);
      try {
        expect(() => gitInThisCheckout(scratch, ['ls-files'])).toThrow(NEEDS_A_GIT_CHECKOUT);
      } finally {
        delete process.env['GIT_CEILING_DIRECTORIES'];
      }
    },
    timeLimitForTheWork({ toolRuns: 1 }).timeout,
  );

  test(
    "in this checkout, the helper gives git's answer",
    () => {
      expect(gitInThisCheckout(ROOT, ['ls-files', 'package.json'])).toBe('package.json\n');
    },
    timeLimitForTheWork({ toolRuns: 1 }).timeout,
  );

  test('no static test runs git on this checkout itself', () => {
    expect(theStaticTestsRunningGitThemselves()).toEqual([]);
  });

  test('a git call on this checkout planted in a static test is found', () => {
    const planted = "const out = execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' });";
    const plantedFile = path.join(STATIC, 'harness.test.ts');
    const read = (f: string) => (f === plantedFile ? planted : '');
    expect(theStaticTestsRunningGitThemselves(read)).toEqual(['harness.test.ts']);
  });
});
