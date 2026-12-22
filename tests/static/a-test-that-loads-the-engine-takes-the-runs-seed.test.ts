// A test that loads the engine takes the run's seed (B-31's sweep). `npm test` sets KC_SEED and the nightly varies it,
// so a case that holds only on the dice of one seed is found. A test that handed the engine's loaders a fixed number
// never saw another seed: 25 old tests loaded the engine at seed 1. Each now reads KC_SEED (1 when none is set), once a
// sweep of seeds showed its outcome isn't the dice's.
// Level 0 (static): it reads the tests' text; no game code runs.
// - No test or helper of tests/ hands loadTheEngineOnItsModules, scenarioInTheVm or loadEngine a seed written as a
//   number alone (`{ seed: 1 }`). A loader handed more than a seed (a planted copy of src/ that fails to load) is left
//   alone: its dice are never drawn.
// - The search finds a planted fixed seed in each loader, and reads over twenty seeded loads in the tests, so it can't
//   pass by finding none.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const TESTS = path.join(ROOT, 'tests');

/** A loader of the engine handed only a seed: its name, then `({ seed: … })`. */
const A_LOAD_WITH_ITS_SEED_ALONE =
  /\b(?:loadTheEngineOnItsModules|scenarioInTheVm|loadEngine)\(\s*\{\s*seed\s*:\s*([^,}]+?)\s*\}\s*\)/g;

/** The seed each load of a text is handed, as written. */
const theSeedsHanded = (text: string): string[] =>
  [...text.matchAll(A_LOAD_WITH_ITS_SEED_ALONE)].map(([, seed = '']) => seed);

/** Every TypeScript file of tests/ (this one left out: its planted case holds fixed seeds). */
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

describe("a test that loads the engine takes the run's seed", () => {
  test('no test hands the engine a seed written as a number', () => {
    const fixed: string[] = [];
    let loads = 0;
    for (const file of theTestsFiles(TESTS)) {
      // a comment's example is not a load
      const code = fs.readFileSync(file, 'utf8').replace(/^\s*\/\/.*$/gm, '');
      const seeds = theSeedsHanded(code);
      loads += seeds.length;
      for (const seed of seeds.filter((s) => /^\d+$/.test(s)))
        fixed.push(`${path.relative(TESTS, file).replaceAll('\\', '/')}: seed ${seed}`);
    }
    expect(loads, 'the seeded loads read').toBeGreaterThan(20);
    expect(fixed).toEqual([]);
  });

  test('the search finds a fixed seed in each loader, planted', () => {
    const planted = [
      'const engine = await loadTheEngineOnItsModules({ seed: 1 });',
      'const sc = scenarioInTheVm({seed:7});',
      'const engine = loadEngine({ seed: SEED });',
      'expect(() => loadEngine({ seed: 1, src: copy })).toThrow();',
    ].join('\n');
    expect(theSeedsHanded(planted)).toEqual(['1', '7', 'SEED']);
  });
});
