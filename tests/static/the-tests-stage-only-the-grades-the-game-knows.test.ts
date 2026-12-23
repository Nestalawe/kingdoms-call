// The tests stage only the grades the game knows (B-31's sweep). The game's grades are Green, Average, Veteran, Crack
// and Elite (KC_QUALITY_TIERS); a company staged as "Regular", a grade no rule reads, made a Blood Offering or a battle's
// grade bonus do nothing to it, so a case could pass for the wrong reason. Each such company now has a grade the game
// knows. A case that checks what the game does with a grade it doesn't know writes the one word 'Unknown', or a blank
// grade ('') for a field left empty.
// Level 0 (static): it reads the tests' text; no game code runs.
// - Every grade a test or a helper of tests/ writes as a company's `quality` (`quality: '…'` or a default,
//   `quality = '…'`) is one of KC_QUALITY_TIERS, 'Unknown' or ''. A grade read (`quality === '…'`) is not staged.
// - No test or helper writes the old word 'Regular' anywhere (a helper's grade argument, as `unit('Odd', 'Men-at-Arms',
//   'Regular')`, is not a `quality` written).
// - The search finds the grades of a planted `quality` written both ways and passes over one read, and it reads over
//   three hundred grades in the tests, so it can't pass by finding none.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { KC_QUALITY_TIERS } from '../../src/content/kingdoms-call-data.ts';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const TESTS = path.join(ROOT, 'tests');

/** The one word a case writes for a grade the game doesn't know, when that is what it checks. */
const A_GRADE_THE_GAME_DOES_NOT_KNOW = 'Unknown';
/** A grade left blank: a field the game reads as empty. */
const A_BLANK_GRADE = '';
const THE_GRADES_A_TEST_MAY_WRITE: readonly string[] = [
  ...KC_QUALITY_TIERS,
  A_GRADE_THE_GAME_DOES_NOT_KNOW,
  A_BLANK_GRADE,
];

/** A grade written: `quality`, then `:` or a lone `=` (never `==` or `===`, a grade read), then a quoted word. */
const A_GRADE_WRITTEN = /\bquality\??\s*(?::|=(?!=))\s*'([^']*)'/g;

/** Each grade a text writes as a company's quality. */
const theGradesWritten = (text: string): string[] => [...text.matchAll(A_GRADE_WRITTEN)].map(([, grade = '']) => grade);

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

describe('the tests stage only the grades the game knows', () => {
  test('every grade a test writes as a quality is one the game knows, or the one word for a grade it does not', () => {
    const unknown: string[] = [];
    let grades = 0;
    for (const file of theTestsFiles(TESTS)) {
      const written = theGradesWritten(fs.readFileSync(file, 'utf8'));
      grades += written.length;
      for (const grade of written.filter((g) => !THE_GRADES_A_TEST_MAY_WRITE.includes(g)))
        unknown.push(`${path.relative(TESTS, file).replaceAll('\\', '/')}: '${grade}'`);
    }
    expect(grades, 'the grades read').toBeGreaterThan(300);
    expect(unknown).toEqual([]);
  });

  test("no test writes the old word 'Regular', as a quality or as a helper's grade", () => {
    const files = theTestsFiles(TESTS)
      .filter((file) => fs.readFileSync(file, 'utf8').includes("'Regular'"))
      .map((file) => path.relative(TESTS, file).replaceAll('\\', '/'));
    expect(files).toEqual([]);
  });

  test('the search finds the grades of a quality written both ways, planted, and passes over one read', () => {
    const planted = [
      "const a = { type: 'Militia', quality: 'Regular' };",
      "const units = (n: number, quality = 'Average') => [];",
      "if (u.quality === 'Legendary') return;",
      "const b: { quality?: string } = { quality: 'Elite' };",
    ].join('\n');
    expect(theGradesWritten(planted)).toEqual(['Regular', 'Average', 'Elite']);
  });
});
