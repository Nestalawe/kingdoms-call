// The guide to the computer realms' code says what each file of src/engine/bots/ holds, in its table of files (B-32e).
// A file added, renamed or removed with the guide left as it was would send the next reader to the wrong place, so each
// file has one row of the table, and each row names a file that is there.
// Level 0 (static): the guide's text and the folder's list of files; nothing runs.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { ROOT } from '../../tools/building-the-site/build.ts';

const THE_GUIDE =
  'docs/architecture/the-bots-how-a-computer-realm-plans-its-turn-its-weights-and-how-a-change-to-them-is-judged.md';

/** The files the guide's table gives a row each, in its order: a row opens with the file's name in backticks. */
function theFilesTheTableNames(guide: string): string[] {
  return [...guide.matchAll(/^\| `([^`/]+\.ts)` \|/gm)].map(([, name]) => name ?? '');
}

const theFilesOfTheFolder = fs
  .readdirSync(path.join(ROOT, 'src/engine/bots'))
  .filter((name) => name.endsWith('.ts'))
  .sort();

test('the reader of the table finds each row’s file, and no other name in backticks', () => {
  const planted =
    'See `war.ts`.\n\n| File | What |\n|---|---|\n| `war.ts` | War, as `intel.ts` reads it |\n| `setup.ts` | x |\n';
  expect(theFilesTheTableNames(planted)).toEqual(['war.ts', 'setup.ts']);
});

test('the guide’s table has one row for each file of src/engine/bots/, and none for a file that is gone', () => {
  const guide = fs.readFileSync(path.join(ROOT, THE_GUIDE), 'utf8');
  expect(theFilesOfTheFolder.length).toBeGreaterThan(10);
  expect(theFilesTheTableNames(guide).sort()).toEqual(theFilesOfTheFolder);
});
