// The engine's rules of a hero, an army, an item, a level or a number live in src/engine/rules-on-plain-values/, and
// its files import only src/content and each other: no other engine file, no load-time set-up from elsewhere, no
// package. So the player portal can load them (through src/shared/) without loading the rest of the engine or running
// its tables' set-up. Every import counts: `import … from`, `export … from`, a bare `import '…'`, `import(…)` and
// `require(…)` (TypeScript's preProcessFile reads them all, and only code: comments and strings don't count). The
// dependency-cruiser rule the-rules-on-plain-values-import-only-each-other-and-the-content checks the same. Level 0
// (static): it reads the sources and runs nothing.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// Every file of `src/engine/rules-on-plain-values/` imports only `src/content` and the folder: no other engine file,
// the views, a package or a bare import that would run another file's set-up as the page loads; every kind of import
// counts (`import`, `export … from`, `import(…)`, `require(…)`, read by TypeScript's `preProcessFile`, comments and
// strings left out), and each one names a file that is there. Level 0: it reads the imports and runs nothing. The
// dependency-cruiser rule checks the same
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { describe, expect, test } from 'vitest';
import { filesUnder, ROOT } from '../../tools/building-the-site/build.ts';

const SRC = path.join(ROOT, 'src');
const FOLDER = 'engine/rules-on-plain-values/';
/** What a file of the folder may import: the content, and the folder itself. */
const ALLOWED = ['content/', FOLDER];

/** Each import of `file` (relative to src/): what it names, and where that is relative to src/ (null: not a file
 *  of src/, e.g. a package or one of Node's modules). */
function importsOf(file: string): { names: string; resolved: string | null }[] {
  const text = fs.readFileSync(path.join(SRC, file), 'utf8');
  return ts.preProcessFile(text, true, true).importedFiles.map(({ fileName }) => {
    if (!fileName.startsWith('.')) return { names: fileName, resolved: null };
    const resolved = path.relative(SRC, path.resolve(path.dirname(path.join(SRC, file)), fileName));
    return { names: fileName, resolved: resolved.startsWith('..') ? null : resolved.split(path.sep).join('/') };
  });
}

/** One finding per import of a file in the folder that reaches outside the content and the folder. */
function importsOutsideTheContentAndTheFolder(files: readonly string[]): string[] {
  return files.flatMap((file) =>
    importsOf(file)
      .filter(({ resolved }) => resolved === null || !ALLOWED.some((a) => resolved.startsWith(a)))
      .map(({ names }) => `${file} imports ${names}`),
  );
}

describe('the rules on plain values import only the content and each other', () => {
  const files = filesUnder(SRC).filter((f) => f.startsWith(FOLDER));

  test('the folder is there to check', () => {
    // Its first file, the two casting limits. Which functions live here is the parity test's to say: it
    // imports each from its file (tests/lib/the-worlds-and-the-checks-of-the-portals-forecasts-and-copies-against-the-turn.ts).
    expect(files).toContain(`${FOLDER}spells-each-school-allows-a-turn-and-a-fight.ts`);
    expect(files.every((f) => f.endsWith('.ts'))).toBe(true);
  });

  test('every import a file of the folder makes is of the content or of the folder', () => {
    expect(importsOutsideTheContentAndTheFolder(files)).toEqual([]);
  });

  test('every import in the folder names a file that is there', () => {
    const missing = files.flatMap((file) =>
      importsOf(file)
        .filter(({ resolved }) => resolved !== null && !fs.existsSync(path.join(SRC, resolved)))
        .map(({ names }) => `${file} imports ${names}, which isn't there`),
    );
    expect(missing).toEqual([]);
  });
});
