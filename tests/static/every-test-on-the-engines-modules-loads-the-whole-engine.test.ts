// Every test on the engine's modules loads the whole engine (B-31's sweep; docs/traps.md, "A test on the engine's
// modules loads the whole engine first"). Some files of the engine set things up as they load (engine/items/
// equipment.ts re-tiers two of the content's tables), so a test that imports only the files one function reaches reads
// the engine as it never is in a game, and can pass for the wrong reason. The trap had no check, and 109 test files
// skipped tests/lib/the-whole-engine.ts. The static tests are left out: they run none of the game, and read the content
// and the rules on plain values as written.
// Level 0 (static): it reads each test file's imports, and the helpers' it imports, and runs no game code.
// - Each test file outside tests/static/ that imports a value from src/engine/ (an `import type`, or braces of types only, is no value)
//   reaches tests/lib/the-whole-engine.ts through its own imports or a helper's of tests/.
// - The search finds a test file of each kind: one that imports the engine and reaches it, one that imports it and
//   doesn't (planted), and one that imports only types.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const TESTS = path.join(ROOT, 'tests');
const ENGINE = path.join(ROOT, 'src', 'engine') + path.sep;
const THE_WHOLE_ENGINE = path.join(TESTS, 'lib', 'the-whole-engine.ts');

/** A static import at a line's start: `import type …` (no value), `import … from '…'` or `import '…'`. */
const AN_IMPORT = /^import\s+(?:(type)\s[^'"]*?\s+from\s+|([^'"]*?)\s+from\s+)?['"]([^'"]+)['"]/gm;

/** The files `file`'s text imports a value from (relative imports only, resolved). */
function theValuesImported(file: string, text: string): string[] {
  return [...text.matchAll(AN_IMPORT)].flatMap(([, typeOnly, what = '', from = '']) => {
    if (typeOnly || !from.startsWith('.')) return [];
    const braces = /^\{([^}]*)\}$/.exec(what.trim())?.[1];
    const names = braces?.split(',').map((n) => n.trim()) ?? [];
    if (braces !== undefined && names.filter(Boolean).every((n) => n.startsWith('type '))) return [];
    return [path.resolve(path.dirname(file), from)];
  });
}

/** Whether `file` reaches the whole engine through its imports and the imports of the files of tests/ it imports. */
function reachesTheWholeEngine(file: string, read: (f: string) => string | null, seen = new Set<string>()): boolean {
  if (file === THE_WHOLE_ENGINE) return true;
  if (seen.has(file) || !file.startsWith(TESTS + path.sep)) return false;
  seen.add(file);
  const text = read(file);
  return text !== null && theValuesImported(file, text).some((f) => reachesTheWholeEngine(f, read, seen));
}

/** A file's text, or null where there is no such file (an import without its extension, say). */
const theText = (f: string): string | null => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null);

/** Every test file of tests/ (but tests/static/), by its path. */
const theTestFiles = (dir: string): string[] =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory()
        ? path.join(dir, e.name) === path.join(TESTS, 'static')
          ? []
          : theTestFiles(path.join(dir, e.name))
        : e.name.endsWith('.test.ts')
          ? [path.join(dir, e.name)]
          : [],
    );

/** Each test file that imports a value from src/engine/ and doesn't reach the whole engine, relative to tests/. */
function theTestsOnTheEngineWithoutIt(
  files: readonly string[],
  read: (f: string) => string | null = theText,
): string[] {
  return files
    .filter((f) => theValuesImported(f, read(f) ?? '').some((g) => g.startsWith(ENGINE)))
    .filter((f) => !reachesTheWholeEngine(f, read))
    .map((f) => path.relative(TESTS, f).replaceAll('\\', '/'))
    .sort();
}

describe('every test on the engine’s modules loads the whole engine', () => {
  test(
    'each test file but a static one that imports a value from src/engine/ reaches tests/lib/the-whole-engine.ts',
    () => {
      const files = theTestFiles(TESTS);
      expect(files.length).toBeGreaterThan(500);
      expect(theTestsOnTheEngineWithoutIt(files)).toEqual([]);
    },
    timeLimitForTheWork({ everyFileReads: 1 }).timeout,
  );

  test('the search tells the three kinds of test file apart, planted', () => {
    const at = (name: string) => path.join(TESTS, 'unit', name);
    const planted: Record<string, string> = {
      [at('reaches.test.ts')]:
        "import '../lib/the-whole-engine.ts';\nimport { kcRng } from '../../src/engine/rng.ts';\n",
      [at('through-a-helper.test.ts')]:
        "import { aWorld } from '../lib/a-battle-called-directly.ts';\nimport { kcRng } from '../../src/engine/rng.ts';\n",
      [at('skips-it.test.ts')]: "import { kcRng } from '../../src/engine/rng.ts';\nimport { expect } from 'vitest';\n",
      [at('mixed-braces-skip-it.test.ts')]: "import { type World, kcRng } from '../../src/engine/rng.ts';\n",
      [at('types-only.test.ts')]:
        "import type { GameState } from '../../src/engine/rng.ts';\nimport { type Rng } from '../../src/engine/rng.ts';\n",
    };
    const read = (f: string) => planted[f] ?? theText(f);
    expect(theTestsOnTheEngineWithoutIt(Object.keys(planted), read)).toEqual([
      'unit/mixed-braces-skip-it.test.ts',
      'unit/skips-it.test.ts',
    ]);
  });
});
