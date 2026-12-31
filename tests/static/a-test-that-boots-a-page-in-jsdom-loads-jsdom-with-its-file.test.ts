// A test file that boots a page in jsdom loads the jsdom package as the file loads, by importing
// tests/lib/jsdom-loaded-with-the-file.ts; so does a helper of tests/lib/ that boots a page for tests. bootJsdom
// (tests/lib/boot.ts) loads the package only when a page is first booted, so without the import the file's first test or
// hook holds the load in its time limit: 1.7 s on a laptop at rest, beside 0.1 s to 0.2 s for a boot, and past 10 s on
// a busy one, where hooks that boot a page ran out of time.
// A call of bootJsdom, of runJsdom (tests/lib/screens.ts's tour in jsdom) or of bootScenario (tests/lib/scenario.ts)
// counts as booting a page.
// Let off, with its reason: THE_HELPERS_LET_OFF. Not looked at: tests/browser/, which opens its pages in Chromium.
// Level 0 (static): the test files read by their syntax tree, not run; a run shows only the files that were slow in it.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { describe, expect, test } from 'vitest';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const THE_LOADER = 'jsdom-loaded-with-the-file.ts';
const THE_CALLS_THAT_BOOT = new Set(['bootJsdom', 'runJsdom', 'bootScenario']);

const THE_HELPERS_LET_OFF: Record<string, string> = {
  'tests/lib/screens.ts': 'the browser specs import it for its tours in Chromium; what calls its runJsdom is checked',
  'tests/lib/scenario.ts':
    'a browser spec imports it too, compiled by Playwright, which refuses import.meta; what calls its bootScenario is checked',
};

/** Whether the file's code (not its strings or comments) boots a page, and whether it imports the loader. */
function whatItDoes(text: string): { boots: boolean; loadsJsdom: boolean } {
  const tree = ts.createSourceFile('a-file.ts', text, ts.ScriptTarget.Latest, false);
  let boots = false;
  const visit = (n: ts.Node): void => {
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && THE_CALLS_THAT_BOOT.has(n.expression.text))
      boots = true;
    ts.forEachChild(n, visit);
  };
  visit(tree);
  const loadsJsdom = tree.statements.some(
    (s) =>
      ts.isImportDeclaration(s) &&
      ts.isStringLiteral(s.moduleSpecifier) &&
      path.posix.basename(s.moduleSpecifier.text) === THE_LOADER,
  );
  return { boots, loadsJsdom };
}

/** Each file under tests/ that names a call that boots, with its text: read as this file loads, outside any limit. */
const THE_FILES_THAT_MAY_BOOT = fs
  .readdirSync(path.join(ROOT, 'tests'), { recursive: true, encoding: 'utf8' })
  .map((f) => `tests/${f.split(path.sep).join('/')}`)
  .filter((f) => f.endsWith('.ts') && !/^tests\/(browser|fixtures)\//.test(f))
  .sort()
  .map((file) => ({ file, text: fs.readFileSync(path.join(ROOT, file), 'utf8') }))
  .filter(({ text }) => /\b(bootJsdom|runJsdom|bootScenario)\(/.test(text));

describe('a test that boots a page in jsdom loads jsdom with its file', () => {
  test('a call that boots is told from its name in a string, and the import is seen (a check that finds nothing proves nothing)', () => {
    expect(whatItDoes('const p = bootJsdom(html, {});')).toEqual({ boots: true, loadsJsdom: false });
    expect(whatItDoes("import '../lib/jsdom-loaded-with-the-file.ts';\nawait runJsdom(tour);")).toEqual({
      boots: true,
      loadsJsdom: true,
    });
    expect(whatItDoes("const code = 'bootJsdom(html)'; // bootJsdom(html)")).toEqual({
      boots: false,
      loadsJsdom: false,
    });
    expect(THE_FILES_THAT_MAY_BOOT.length).toBeGreaterThan(50);
  });

  test('every file of tests/ that boots a page imports it', () => {
    const late = THE_FILES_THAT_MAY_BOOT.filter(({ file, text }) => {
      const it = whatItDoes(text);
      return !(file in THE_HELPERS_LET_OFF) && it.boots && !it.loadsJsdom;
    });
    expect(
      late.map(({ file }) => file),
      "import '../lib/jsdom-loaded-with-the-file.ts' (or './' in tests/lib/), so no time limit holds jsdom's load",
    ).toEqual([]);
  });

  test('each helper let off still boots a page', () => {
    for (const file of Object.keys(THE_HELPERS_LET_OFF))
      expect(THE_FILES_THAT_MAY_BOOT.some((f) => f.file === file && whatItDoes(f.text).boots)).toBe(true);
  });
});
