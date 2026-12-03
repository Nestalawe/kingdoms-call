// The tools are one folder each, with a README, and every link between them runs one way (B-17bb): no two folders of
// tools/ use each other, directly or through others; each folder has its README.md and no tool sits loose at the top of
// tools/; and the tools map in tools/README.md is exactly what tools/the-maps-of-the-imports/the-tools-map.ts reads from
// the imports today. Level 0 (static): dependency-cruiser reads the sources and nothing runs.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// No two folders of `tools/` import each other, by any chain (a type-only import counts); every folder has its
// `README.md` and no file but `tools/README.md` is loose at the top of `tools/`; each README's "It uses:" and "Used
// by:" lines link the folders the map gives; the tools map in `tools/README.md` is
// exactly what dependency-cruiser reads from the imports today, and the test prints the command that rewrites it
// (`npx tsx tools/the-maps-of-the-imports/the-tools-map.ts --write`). Planted: a graph whose two folders use each other
// through a third is one group; on a copy of `tools/`, an import from Claude's tools to the league adds that line to
// the map and makes the two use each other, and both folders' READMEs then differ from it; a file loose at the top
// of `tools/` and a folder without its README are named. Red on B-17bb's base: the balance matrix and Claude's tools
// used each other, and seven tools sat loose. Level 0: dependency-cruiser reads the sources.
// TypeScript, in `static/`
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import {
  theFoldersThatUseEachOther,
  theReadmesThatDifferFromTheMap,
  theToolsGraph,
  theToolsMapBlock,
  theToolsMapBlockIn,
  theToolsWithoutAFolderOrAReadme,
  TOOLS_MAP_REWRITE_COMMAND,
  TOOLS_README,
} from '../../tools/the-maps-of-the-imports/the-tools-map.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

describe('the tools, one folder each, and the map of which uses which', () => {
  test(
    'no two folders of tools/ use each other, directly or through others',
    timeLimitForTheWork({ toolRuns: 1 }),
    () => {
      expect(theFoldersThatUseEachOther(theToolsGraph())).toEqual([]);
    },
  );

  test('every tool has its folder, and every folder its README.md', () => {
    expect(theToolsWithoutAFolderOrAReadme()).toEqual([]);
  });

  test(
    "each folder's README says what it uses and what uses it, as the map does",
    timeLimitForTheWork({ toolRuns: 1 }),
    () => {
      expect(theReadmesThatDifferFromTheMap(theToolsGraph())).toEqual([]);
    },
  );

  test(
    'the tools map in tools/README.md is the one read from the imports today',
    timeLimitForTheWork({ toolRuns: 1 }),
    () => {
      const block = theToolsMapBlockIn(fs.readFileSync(path.join(ROOT, TOOLS_README), 'utf8'));
      expect(block, `${TOOLS_README} has no tools map block`).not.toBeNull();
      expect(block, `The tools map is out of date. Rewrite it with:  ${TOOLS_MAP_REWRITE_COMMAND}`).toBe(
        theToolsMapBlock(theToolsGraph()),
      );
    },
  );

  test('two folders that use each other through a third are one group; one way is none', () => {
    expect(theFoldersThatUseEachOther({ a: ['b'], b: ['c'], c: ['a'], d: ['a'] })).toEqual(['a → b → c → a']);
    expect(theFoldersThatUseEachOther({ a: ['b'], b: ['c'], c: [], d: ['a', 'c'] })).toEqual([]);
    expect(theToolsMapBlock({ a: ['b', 'c'], b: [], c: [] })).toContain(
      '- `a/` uses `b/`, `c/`.\n- `b/` uses no other tool.',
    );
  });

  test(
    'an import between two folders changes the map, and a folder without its README is named (planted on a copy)',
    timeLimitForTheWork({ toolRuns: 1, everyFileReads: 1 }),
    () => {
      const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-tools-map-'));
      try {
        fs.cpSync(path.join(ROOT, 'tools'), path.join(copy, 'tools'), { recursive: true });
        for (const f of ['.dependency-cruiser.mts', 'tsconfig.json'])
          fs.copyFileSync(path.join(ROOT, f), path.join(copy, f));
        fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(copy, 'node_modules'), 'dir');
        const before = theToolsGraph(copy);
        expect(before['claudes-turns'] ?? []).not.toContain('the-league');
        expect(before['the-league'] ?? []).toContain('claudes-turns');
        fs.writeFileSync(
          path.join(copy, 'tools/claudes-turns/planted-reads-the-league.ts'),
          "import { THE_LEAGUES_PLANTED } from '../the-league/league-run.ts';\nexport const planted = THE_LEAGUES_PLANTED;\n",
        );
        const planted = theToolsGraph(copy);
        expect(planted['claudes-turns']).toContain('the-league');
        expect(theToolsMapBlock(planted)).not.toBe(theToolsMapBlock(before));
        expect(theFoldersThatUseEachOther(planted)).toContainEqual(expect.stringMatching(/claudes-turns.*the-league/));
        // Claude's tools' README doesn't name the league among the tools it uses, so it now differs from the map.
        expect(theReadmesThatDifferFromTheMap(planted, copy)).toContainEqual(
          expect.stringMatching(/^tools\/claudes-turns\/README\.md's "It uses:"/),
        );
        expect(theReadmesThatDifferFromTheMap(planted, copy)).toContainEqual(
          expect.stringMatching(/^tools\/the-league\/README\.md's "Used by:"/),
        );
        fs.writeFileSync(path.join(copy, 'tools/planted.ts'), 'export const planted = 1;\n');
        expect(theToolsWithoutAFolderOrAReadme(copy)).toContain(
          'tools/planted.ts is loose at the top of tools/: give it a folder',
        );
        fs.rmSync(path.join(copy, 'tools/claudes-turns/README.md'), { force: true });
        expect(theToolsWithoutAFolderOrAReadme(copy)).toContain('tools/claudes-turns/ has no README.md');
      } finally {
        fs.rmSync(copy, { recursive: true, force: true });
      }
    },
  );
});
