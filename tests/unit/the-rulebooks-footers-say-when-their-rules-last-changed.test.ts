// Each rulebook's footer says when its rules last changed (R-139, R-461; tools/building-the-site/build.ts): the build
// reads, for each book's own file, the day its last change merged into main, and writes "Rules last changed 19 Dec 2026"
// (New Zealand's day), or "Rules last changed: unknown" with no history to read.
// - The line: the day in New Zealand, also when it is still the day before in UTC, in summer and winter time; no time.
// - The history: on a throwaway repository whose every commit has a fixed date, the day the book's change merged (the
//   merge's own date, not its branch commit's: `--first-parent`), unmoved by later commits that leave the book alone.
//   A shallow clone (its one commit looks as if it added every file), a folder with no git, or a file git doesn't
//   hold give no date. KC_RULES_CHANGED overrides it, and one that isn't a time stops the build.
// Level 1 (unit): the build's two functions on fixed values and a repository made here; nothing reads this
// repository's own history, so CI's shallow checkout can't change the outcome, and no test names the real date.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, describe, expect, test } from 'vitest';
import { rulesChangedLine, rulesChangedOf } from '../../tools/building-the-site/build.ts';

const tmp = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'kc-rules-changed-')));
afterAll(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
});

// git, cut off from this computer's settings (no signing, no hooks, no name to borrow) and from any repository above
// the temporary folder.
const EMPTY_CONFIG = path.join(tmp, 'empty.gitconfig');
fs.writeFileSync(EMPTY_CONFIG, '');
const GIT_ENV: NodeJS.ProcessEnv = {
  PATH: process.env['PATH'],
  SystemRoot: process.env['SystemRoot'],
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_CONFIG_GLOBAL: EMPTY_CONFIG,
  GIT_CEILING_DIRECTORIES: path.dirname(tmp),
  GIT_AUTHOR_NAME: 'A Test Scribe',
  GIT_AUTHOR_EMAIL: 'scribe@example.invalid',
  GIT_COMMITTER_NAME: 'A Test Scribe',
  GIT_COMMITTER_EMAIL: 'scribe@example.invalid',
};

function git(cwd: string, args: string[], when?: string): string {
  const env = when === undefined ? GIT_ENV : { ...GIT_ENV, GIT_AUTHOR_DATE: when, GIT_COMMITTER_DATE: when };
  const run = spawnSync('git', args, { cwd, env, encoding: 'utf8' });
  if (run.status !== 0) throw new Error(`git ${args.join(' ')}: ${run.stderr}`);
  return run.stdout.trim();
}

function write(file: string, text: string): void {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}

describe('the line', () => {
  test("the day in New Zealand, also when UTC still has the day before (summer's +13, winter's +12)", () => {
    expect(rulesChangedLine('2026-12-18T12:30:00Z')).toBe('Rules last changed 19 Dec 2026');
    expect(rulesChangedLine('2026-12-18T10:59:00Z')).toBe('Rules last changed 18 Dec 2026');
    expect(rulesChangedLine('2026-07-01T12:30:00Z')).toBe('Rules last changed 2 Jul 2026');
    expect(rulesChangedLine('2026-07-01T11:59:00Z')).toBe('Rules last changed 1 Jul 2026');
  });

  test('with no date: "Rules last changed: unknown"', () => {
    expect(rulesChangedLine(null)).toBe('Rules last changed: unknown');
  });
});

describe('the history', () => {
  // main: the book and a note (1 Mar), the note alone (5 Mar), then a branch that changes the book (written 1 Apr),
  // the note again on main (2 Apr), the branch merged (10 Apr), and the note once more (20 Apr).
  const repo = path.join(tmp, 'repo');
  const book = path.join(repo, 'src', 'book.html');
  const note = path.join(repo, 'note.txt');
  const MERGED = '2026-04-10T12:00:00Z';
  fs.mkdirSync(repo);
  git(repo, ['init', '-q', '-b', 'main']);
  write(book, 'the first rules\n');
  write(note, 'one\n');
  git(repo, ['add', '-A']);
  git(repo, ['commit', '-q', '-m', 'the book'], '2026-03-01T10:00:00Z');
  write(note, 'two\n');
  git(repo, ['commit', '-q', '-am', 'the note'], '2026-03-05T10:00:00Z');
  git(repo, ['switch', '-q', '-c', 'a-change']);
  write(book, 'the second rules\n');
  git(repo, ['commit', '-q', '-am', 'the book changes'], '2026-04-01T09:00:00Z');
  git(repo, ['switch', '-q', 'main']);
  write(note, 'three\n');
  git(repo, ['commit', '-q', '-am', 'the note again'], '2026-04-02T10:00:00Z');
  git(repo, ['merge', '-q', '--no-ff', '-m', 'merge the change', 'a-change'], MERGED);
  write(note, 'four\n');
  git(repo, ['commit', '-q', '-am', 'the note once more'], '2026-04-20T10:00:00Z');

  test("the day the book's change merged into main, not the day its branch commit was written", () => {
    const when = rulesChangedOf(book, GIT_ENV);
    expect(when === null ? null : Date.parse(when)).toBe(Date.parse(MERGED));
    // Without --first-parent git would follow the branch and say 1 April: the repository tells the two apart.
    const branch = git(path.dirname(book), ['log', '-1', '--format=%cI', '--', 'book.html']);
    expect(Date.parse(branch)).toBe(Date.parse('2026-04-01T09:00:00Z'));
  });

  test('a shallow clone gives no date: its one commit looks as if it added every file', () => {
    const shallow = path.join(tmp, 'shallow');
    git(tmp, ['clone', '-q', '--depth', '1', pathToFileURL(repo).href, shallow]);
    expect(git(shallow, ['rev-parse', '--is-shallow-repository'])).toBe('true');
    expect(rulesChangedOf(path.join(shallow, 'src', 'book.html'), GIT_ENV)).toBeNull();
  });

  test('a folder with no git, or a file git does not hold, gives no date', () => {
    const loose = path.join(tmp, 'no-git', 'book.html');
    write(loose, 'rules\n');
    expect(rulesChangedOf(loose, GIT_ENV)).toBeNull();
    const untracked = path.join(repo, 'src', 'another-book.html');
    write(untracked, 'rules\n');
    expect(rulesChangedOf(untracked, GIT_ENV)).toBeNull();
  });

  test('KC_RULES_CHANGED overrides the history; one that is not a time stops the build', () => {
    expect(rulesChangedOf(book, { ...GIT_ENV, KC_RULES_CHANGED: '2026-10-21T21:15:00Z' })).toBe('2026-10-21T21:15:00Z');
    expect(() => rulesChangedOf(book, { ...GIT_ENV, KC_RULES_CHANGED: 'soon' })).toThrow(/KC_RULES_CHANGED/);
  });
});
