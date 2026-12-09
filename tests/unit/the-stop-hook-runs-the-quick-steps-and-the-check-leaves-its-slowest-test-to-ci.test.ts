// The Stop hook runs the quick steps, and the check leaves its slowest test to CI (B-48a, a maintainer's answers of
// 9 December). The check's tests take about 100 s once `src/` changes (any engine change reaches most test files), so
// running them at every stop cost an agent minutes a turn; the run before a push (`npm test`) and CI run every test.
// The simulation of what the bots can't see (R-043) takes about 62 s alone, the most of any file, so `npm run check`
// leaves it to `npm test`, CI and the nightly run.
// - The Stop hook's check is the quick check: the type check, lint, format, the import rules and the ratchet, no tests.
// - The tests step's arguments: none when nothing changed; every level but page when a file imports can't follow
//   changed; `vitest related` on the changed files when each is TypeScript under tests/ or tools/; each time with every
//   file left to CI excluded, and each file left to CI exists.
// Level 1 (unit): it calls the check's functions on plain lists. Static can't: the arguments are computed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import {
  runQuickCheck,
  THE_FILES_THE_CHECK_LEAVES_TO_CI,
  theTestsArguments,
} from '../../tools/checking-the-code/check.ts';
import { theStopHooksCheck } from '../../tools/hooks/before-stop.ts';

const ROOT = path.resolve(import.meta.dirname, '../..');
const R043 =
  'tests/simulation/the-bots-plan-the-same-orders-whatever-their-realm-cannot-see-r-043-in-whole-bot-games.test.ts';

const excluded = (args: string[] | null) =>
  (args ?? []).flatMap((arg, i, all) => (all[i - 1] === '--exclude' ? [arg] : []));

describe('the Stop hook runs the quick steps', () => {
  test("the Stop hook's check is the quick check, which runs no test", () => {
    expect(typeof theStopHooksCheck).toBe('function');
    expect(theStopHooksCheck).toBe(runQuickCheck);
  });
});

describe('the check leaves its slowest test to CI', () => {
  test('R-043 is left to CI, and every file left to CI exists', () => {
    expect(THE_FILES_THE_CHECK_LEAVES_TO_CI).toContain(R043);
    for (const file of THE_FILES_THE_CHECK_LEAVES_TO_CI) expect(fs.existsSync(path.join(ROOT, file)), file).toBe(true);
  });

  test('nothing changed: no tests', () => {
    expect(theTestsArguments([])).toBeNull();
  });

  test('a file of src/ changed: every level but page, without the files left to CI', () => {
    const args = theTestsArguments(['src/engine/rng.ts']);
    expect(args?.[0]).toBe('run');
    expect(args).not.toContain('related');
    expect(excluded(args)).toEqual([...THE_FILES_THE_CHECK_LEAVES_TO_CI]);
  });

  test('only TypeScript under tests/ or tools/ changed: the related tests, without the files left to CI', () => {
    const args = theTestsArguments(['tests/lib/time-limits.ts']);
    expect(args?.slice(0, 2)).toEqual(['related', '--run']);
    expect(args).toContain('tests/lib/time-limits.ts');
    expect(excluded(args)).toEqual([...THE_FILES_THE_CHECK_LEAVES_TO_CI]);
  });
});
