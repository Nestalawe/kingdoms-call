// Every text file has plain line endings (LF) on any computer, Windows too. Git for Windows turns them into Windows
// line endings (CRLF) on checkout unless the repository says otherwise; then Prettier's format check fails on every
// file, and the many tests and tools that split a file on "\n" read a "\r" at each line's end (a heading no longer
// matches, a table cell carries it). `.gitattributes` says `* text=auto eol=lf`, so a checkout keeps LF whatever the
// computer's own git settings say.
// Level 0 (static): it asks git about the tracked files, and runs no game code.
// - Every tracked file gets git's line-ending attributes: `text` is `auto` (git decides what is text, so an image is
//   left alone) and `eol` is `lf`.
// - No tracked file is stored with Windows line endings, so the rule above has nothing to undo.
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { describe, expect, test } from 'vitest';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const git = (args: string[], input?: string): string =>
  execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', input, maxBuffer: 64 * 1024 * 1024 });

const TRACKED = git(['ls-files', '-z']).split('\0').filter(Boolean);

/** Each tracked file's value of one git attribute, from `git check-attr -z` (its output: path, attribute, value). */
function attributeOfEachFile(attribute: string): Map<string, string> {
  const fields = git(['check-attr', '--stdin', '-z', attribute], TRACKED.join('\0')).split('\0');
  const values = new Map<string, string>();
  for (let i = 0; i + 2 < fields.length; i += 3) values.set(fields[i] ?? '', fields[i + 2] ?? '');
  return values;
}

describe('every text file has plain line endings on any computer', () => {
  test('git reads every tracked file as text=auto, eol=lf', () => {
    expect(TRACKED.length).toBeGreaterThan(100);
    for (const [attribute, wanted] of [
      ['text', 'auto'],
      ['eol', 'lf'],
    ] as const) {
      const values = attributeOfEachFile(attribute);
      const others = TRACKED.filter((file) => values.get(file) !== wanted);
      expect(others, `files whose "${attribute}" isn't "${wanted}"`).toEqual([]);
    }
  });

  test('no tracked file is stored with Windows line endings', () => {
    const crlf = git(['ls-files', '--eol'])
      .split('\n')
      .filter((line) => /^i\/(crlf|mixed)\s/.test(line));
    expect(crlf).toEqual([]);
  });
});
