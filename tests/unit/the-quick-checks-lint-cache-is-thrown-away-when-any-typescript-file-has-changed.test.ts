// The quick check's lint cache is thrown away when any TypeScript file has changed since it was written. ESLint's
// cache keeps a file's result while that file's own text is unchanged; its rules that read types (no-unsafe-argument
// and the like) also depend on the files it imports, so a result could outlive a change to a type and the check
// replayed an old error, or missed a new one.
// - The mark of the TypeScript changes when any listed file's text changes, when a file joins or leaves, and not with
//   the order the files are listed in; a file that is listed and gone counts as empty.
// - The cache is kept while the mark it was made from is the mark now; any other mark, or none, deletes it and records
//   the new one.
// - `npm run lint:cached` keeps the same rule (B-31's sweep): its script lints the whole tree through
//   tools/checking-the-code/lint-the-whole-tree-from-its-cache.ts, and that rule, read from a made-up git repository's
//   files (committed or not), throws the cache away when a TypeScript file changes, and keeps it otherwise.
// Level 1 (unit): it calls the two functions on files in a temporary folder. Static can't: the answer is computed.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import {
  keepTheLintCacheOnlyWhileNoTypeScriptHasChanged,
  keepTheLintCacheOnlyWhileTheRepositorysTypeScriptIsUnchanged,
  theMarkOfTheTypeScript,
} from '../../tools/checking-the-code/the-lint-cache-is-kept-only-while-no-typescript-has-changed.ts';

let dir = '';
beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-lint-cache-'));
  fs.writeFileSync(path.join(dir, 'a.ts'), 'export const a: number = 1;\n');
  fs.writeFileSync(path.join(dir, 'b.ts'), "import { a } from './a.ts';\nexport const b = a;\n");
});
afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});

describe('the mark of the TypeScript', () => {
  test('changes when a file another imports changes its text', () => {
    const before = theMarkOfTheTypeScript(dir, ['a.ts', 'b.ts']);
    fs.writeFileSync(path.join(dir, 'a.ts'), "export const a: string = '1';\n");
    expect(theMarkOfTheTypeScript(dir, ['a.ts', 'b.ts'])).not.toBe(before);
  });

  test('is the same for the same files and text, in whatever order they are listed', () => {
    expect(theMarkOfTheTypeScript(dir, ['b.ts', 'a.ts'])).toBe(theMarkOfTheTypeScript(dir, ['a.ts', 'b.ts']));
  });

  test('changes when a file joins or leaves, and a listed file that is gone counts as empty', () => {
    const both = theMarkOfTheTypeScript(dir, ['a.ts', 'b.ts']);
    expect(theMarkOfTheTypeScript(dir, ['a.ts'])).not.toBe(both);
    fs.rmSync(path.join(dir, 'b.ts'));
    const gone = theMarkOfTheTypeScript(dir, ['a.ts', 'b.ts']);
    expect(gone).not.toBe(both);
    fs.writeFileSync(path.join(dir, 'b.ts'), '');
    expect(theMarkOfTheTypeScript(dir, ['a.ts', 'b.ts'])).toBe(gone);
  });
});

describe('the lint cache', () => {
  const cache = () => path.join(dir, 'cache', 'eslint');
  const aCacheIsWritten = () => {
    fs.mkdirSync(path.dirname(cache()), { recursive: true });
    fs.writeFileSync(cache(), '{"a result":"kept"}');
  };

  test('is kept while the mark it was made from is the mark now', () => {
    expect(keepTheLintCacheOnlyWhileNoTypeScriptHasChanged(cache(), 'one')).toBe(false);
    aCacheIsWritten();
    expect(keepTheLintCacheOnlyWhileNoTypeScriptHasChanged(cache(), 'one')).toBe(true);
    expect(fs.readFileSync(cache(), 'utf8')).toBe('{"a result":"kept"}');
  });

  test('is deleted when the mark has changed, and the next check keeps the cache made since', () => {
    keepTheLintCacheOnlyWhileNoTypeScriptHasChanged(cache(), 'one');
    aCacheIsWritten();
    expect(keepTheLintCacheOnlyWhileNoTypeScriptHasChanged(cache(), 'two')).toBe(false);
    expect(fs.existsSync(cache())).toBe(false);
    aCacheIsWritten();
    expect(keepTheLintCacheOnlyWhileNoTypeScriptHasChanged(cache(), 'two')).toBe(true);
    expect(fs.existsSync(cache())).toBe(true);
  });

  test('is deleted when nothing says what it was made from', () => {
    aCacheIsWritten();
    expect(keepTheLintCacheOnlyWhileNoTypeScriptHasChanged(cache(), 'one')).toBe(false);
    expect(fs.existsSync(cache())).toBe(false);
  });
});

describe('npm run lint:cached', () => {
  test('lints the whole tree through the script that keeps the rule', () => {
    const scripts = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, '../../package.json'), 'utf8')) as {
      scripts: Record<string, string>;
    };
    expect(scripts.scripts['lint:cached']).toBe('tsx tools/checking-the-code/lint-the-whole-tree-from-its-cache.ts');
  });

  test("throws the cache away when a repository's TypeScript changes, committed or not, and keeps it otherwise", () => {
    execFileSync('git', ['init', '-q'], { cwd: dir });
    fs.writeFileSync(path.join(dir, 'notes.md'), 'a note\n');
    const cache = path.join(dir, 'node_modules', '.cache', 'eslint');
    const aCacheIsWritten = () => {
      fs.mkdirSync(path.dirname(cache), { recursive: true });
      fs.writeFileSync(cache, '{"a result":"kept"}');
    };
    keepTheLintCacheOnlyWhileTheRepositorysTypeScriptIsUnchanged(dir, cache);
    aCacheIsWritten();
    fs.writeFileSync(path.join(dir, 'notes.md'), 'another note\n');
    expect(keepTheLintCacheOnlyWhileTheRepositorysTypeScriptIsUnchanged(dir, cache)).toBe(true);
    fs.writeFileSync(path.join(dir, 'a.ts'), "export const a: string = '1';\n");
    expect(keepTheLintCacheOnlyWhileTheRepositorysTypeScriptIsUnchanged(dir, cache)).toBe(false);
    expect(fs.existsSync(cache)).toBe(false);
  });
});
