// The tests stage only the states two realms stand in (B-31's sweep). The game's relations are at war (`enemy`),
// allied and neutral; the engine reads the word a pair's entry holds as it is, so a test that wrote another word (the
// boards' `peace`, a sight case's `war`) staged a state no game holds: on the turn's board an army crossed a "peaceful"
// border a neutral one would close. Each such word is now the game's own.
// Level 0 (static): it reads the tests' text; no game code runs.
// - Every word a test or a helper of tests/ writes into a realm pair's relation (`relations = {…}`, `relations: {…}` or
//   `relations[…] = …`) is one of THE_STATES_TWO_REALMS_STAND_IN.
// - The search finds the words of a planted `relations` written each of the three ways, and reads over a hundred words
//   in the tests, so it can't pass by finding none.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const TESTS = path.join(ROOT, 'tests');
const THE_STATES: readonly string[] = Object.values(THE_STATES_TWO_REALMS_STAND_IN);

/** A relation written: `relations` (or `relations[…]`), then `=` or `:`, then a braced object or a value to the line's
 *  end. */
const A_RELATION_WRITTEN = /\brelations(?:\[[^\]]*\])?\s*[=:]\s*(\{[^}]*\}|[^;,\n]*)/g;

/** Each word a text writes into a relation: the quoted lowercase words of what it writes (a pair's key is digits). */
const theWordsWritten = (text: string): string[] =>
  [...text.matchAll(A_RELATION_WRITTEN)].flatMap(([, written = '']) =>
    [...written.matchAll(/'([a-z]+)'/g)].map(([, word = '']) => word),
  );

/** Every TypeScript file of tests/ (this one left out: its planted case holds such a word). */
const theTestsFiles = (dir: string): string[] =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory()
        ? theTestsFiles(path.join(dir, e.name))
        : /\.m?ts$/.test(e.name) && path.join(dir, e.name) !== import.meta.filename
          ? [path.join(dir, e.name)]
          : [],
    );

describe('the tests stage only the states two realms stand in', () => {
  test('every word a test writes into a relation is a state two realms stand in', () => {
    const unknown: string[] = [];
    let words = 0;
    for (const file of theTestsFiles(TESTS)) {
      const written = theWordsWritten(fs.readFileSync(file, 'utf8'));
      words += written.length;
      for (const word of written.filter((w) => !THE_STATES.includes(w)))
        unknown.push(`${path.relative(TESTS, file).replaceAll('\\', '/')}: '${word}'`);
    }
    expect(words, 'the words read').toBeGreaterThan(100);
    expect(unknown).toEqual([]);
  });

  test('the search finds the words of a relation written each way, planted', () => {
    const planted = [
      "G.relations = { '0-1': 'enemy', '1-2': 'peace' };",
      "const state = { relations: { '0-1': watched ? 'enemy' : 'war' }, turn: 2 };",
      "b.G.relations['0-1'] = 'truce';",
    ].join('\n');
    expect(theWordsWritten(planted)).toEqual(['enemy', 'peace', 'enemy', 'war', 'truce']);
  });
});
