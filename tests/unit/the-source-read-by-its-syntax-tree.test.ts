// The tests' way of reading the site's code (tests/lib/source.ts) reads the same whatever the layout: for
// every file of the site's own code, its canonical layout (compactOf) and its strings (stringsOf) are the same as
// written and once Prettier has laid it out otherwise (lines a half as long and the other quotes: unlike the
// repository's own settings, which apply to src/, it changes every file), and so is each helper's answer on a few real
// files. A declaration with `export` in front, and a TypeScript file, read as a classic script's. A TypeScript file's
// canonical layout is the one its JavaScript has. A page's scripts (pageScripts, and so pageStrings, compactPage and
// fileDeclaring) are every file the page runs but the files every page shares, not only those its entry names.
// callsTo reads no tree of a file whose text never writes the name it looks for (a check of every file of a page was
// slow by the trees it made), and still finds a call whose name is written with a Unicode escape.
// Level 1 (unit): the helpers on src/ and on copies of it made here, in a temporary folder.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import * as prettier from 'prettier';
import ts from 'typescript';
import { afterAll, describe, expect, test } from 'vitest';
import { filesUnder, ROOT } from '../../tools/building-the-site/build.ts';
import { pageModules, pageNames } from '../../tools/the-sites-pages/pages.ts';
import {
  callsTo,
  compactCode,
  compactDeclaration,
  compactOf,
  entriesOf,
  initializersOf,
  pageScripts,
  plantAtStart,
  plantBefore,
  replaceInitializer,
  scriptOf,
  SHARED_FILES,
  sourceFrom,
  sourceOf,
  SRC,
  statementsBetween,
  statementsFollowing,
  stringsOf,
  topLevelNames,
} from '../lib/source.ts';
import { timeLimitGivenAsANumber } from '../lib/time-limits.ts';

const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-source-'));
afterAll(() => {
  fs.rmSync(copy, { recursive: true, force: true });
});
const settings = JSON.parse(fs.readFileSync(path.join(ROOT, '.prettierrc.json'), 'utf8')) as {
  printWidth: number;
  singleQuote: boolean;
};
const options = { ...settings, printWidth: Math.round(settings.printWidth / 2), singleQuote: !settings.singleQuote };
const own = filesUnder(SRC).filter((f) => f.endsWith('.ts') && !f.endsWith('.d.ts'));
// src/ laid out otherwise by Prettier, file by file, into the copy
for (const f of own) fs.mkdirSync(path.dirname(path.join(copy, f)), { recursive: true });
await Promise.all(
  own.map(async (f) => {
    const text = fs.readFileSync(path.join(SRC, f), 'utf8');
    fs.writeFileSync(path.join(copy, f), await prettier.format(text, { ...options, filepath: f }));
  }),
);
const pretty: { src?: string } = { src: copy };

// Each of the two checks below reads every file twice: about 2 s here and 4 to 8 s on a CI runner, so they have time
// enough of their own (Vitest's default, 5 s, failed on a slow runner).
const EVERY_FILE_TWICE_MS = timeLimitGivenAsANumber(60_000).timeout;

describe('every file of the site reads the same laid out otherwise', () => {
  test(
    `${String(own.length)} files: the same canonical layout`,
    () => {
      const differ = own.filter((f) => compactOf(f) !== compactOf(f, pretty));
      expect(differ).toEqual([]);
    },
    EVERY_FILE_TWICE_MS,
  );
  test(
    `${String(own.length)} files: the same strings, in the same order`,
    () => {
      const differ = own.filter((f) => JSON.stringify(stringsOf(f)) !== JSON.stringify(stringsOf(f, pretty)));
      expect(differ).toEqual([]);
    },
    EVERY_FILE_TWICE_MS,
  );
  test('Prettier did change the files (the copy is not the source)', () => {
    const changed = own.filter(
      (f) => fs.readFileSync(path.join(SRC, f), 'utf8') !== fs.readFileSync(path.join(copy, f), 'utf8'),
    );
    expect(changed.length).toBeGreaterThan(own.length * 0.9);
  });
});

describe('each helper gives the same answer on both layouts', () => {
  type Read = (o: { src?: string }) => unknown;
  const reads: [string, Read][] = [
    ['topLevelNames', (o) => topLevelNames('ui/gm/hall-of-fame.ts', o)],
    [
      'sourceFrom, run as a script',
      (o) => {
        const KC_UNIT_CLASS = { sea: [], aerial: [], creature: [], monster: [], missile: [], cavalry: [] };
        const ctx = vm.createContext({ KC_UNIT_CLASS });
        vm.runInContext(
          sourceFrom('ui/gm/hall-of-fame.ts', '_LB_SEA', 'lbSumStr', o) + ';this._t=typeof lbSumStr',
          ctx,
        );
        return ctx['_t'] as unknown;
      },
    ],
    [
      'sourceOf and scriptOf, run as a script',
      (o) =>
        JSON.stringify(
          vm.runInNewContext(
            scriptOf('content/kingdoms-call-data.ts', o) +
              ';' +
              sourceOf('engine/battle/lines.ts', ['BATTLE_FRONT_RANGE'], o) +
              ';[BATTLE_FRONT_RANGE, KC_PHASE_NAMES]',
          ),
        ),
    ],
    [
      'statementsBetween',
      (o) =>
        compactCode(
          statementsBetween(
            'engine/world/the-worlds-making/s00-the-set-up-the-maps-grid-and-the-provinces-names.ts',
            'theSetUpTheMapsGridAndTheProvincesNames',
            'cellIdRC',
            'cellDistRC',
            o,
          ),
        ),
    ],
    ['statementsFollowing', (o) => statementsFollowing('kingdoms-call-gm-portal.html', /hauls out/, 4, o)],
    [
      'initializersOf',
      (o) =>
        initializersOf(
          'ui/player/the-order-forms-ledger-practice-note-order-list-and-magic-levels-on-the-orders-handed-them.ts',
          'ACTION_DISPLAY_ORDER',
          o,
        ).map(compactCode),
    ],
    ['entriesOf', (o) => entriesOf('content/unit-abilities-their-names-numbers-and-words.ts', 'UNIT_ABILITIES', o)],
    [
      'callsTo',
      (o) =>
        callsTo(
          'engine/battle/the-battle-between-heroes/h8-to-h10-the-casualties-the-rout-and-the-end.ts',
          'trySkillGain',
          o,
        ),
    ],
    [
      'compactDeclaration',
      (o) =>
        compactDeclaration(
          'engine/orders/order-dispatch-the-checks-before-a-hero-order-and-the-switch.ts',
          'processOrder',
          o,
        ),
    ],
  ];
  // each helper's two answers, read as this file loads: one reads every script of the GM page in both layouts, which on a
  // busy computer took its test past its time limit
  const answers = reads.map(([name, read]) => ({ name, asWritten: read({}), laidOutOtherwise: read(pretty) }));
  test.each(answers)('$name', ({ asWritten, laidOutOtherwise }) => {
    expect(asWritten).toBeTruthy();
    expect(laidOutOtherwise).toEqual(asWritten);
  });
  test('sourceFrom gives the functions it names', () => {
    expect(reads[1]?.[1]({})).toBe('function');
  });
});

// compactOf strips a file's types and makes its brackets canonical in one pass; compactCode reads JavaScript already
// stripped: the two give one answer. Checked on a file or two of each kind (content, engine, prose, a page's own, the
// database's), in both layouts, and on a made-up one.
describe('a TypeScript file reads in the canonical layout its JavaScript has', () => {
  const OF_EACH_KIND = [
    'content/kingdoms-call-data.ts',
    'engine/orders/order-dispatch-the-checks-before-a-hero-order-and-the-switch.ts',
    'engine/bots/missions.ts',
    'views/prose/the-words-of-each-line.ts',
    'ui/player/order-targets.ts',
    'db/the-pages-database-client.ts',
  ];
  const itsJavaScript = (text: string) => {
    const compilerOptions = { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext, alwaysStrict: false };
    return ts.transpileModule(text, { compilerOptions }).outputText;
  };
  test.each(OF_EACH_KIND)('%s', (file) => {
    for (const o of [{}, pretty])
      expect(compactOf(file, o)).toBe(
        compactCode(itsJavaScript(fs.readFileSync(path.join(o.src ?? SRC, file), 'utf8'))),
      );
  });
  test('brackets a type stripped leaves behind, and a chain grouped from the right', () => {
    const text = 'const a: string = x || ((y || z) as string);\nconst b = ((x as string[])).length;\n';
    const file = path.join(copy, 'types-and-brackets.ts');
    fs.writeFileSync(file, text);
    expect(compactOf(file)).toBe('const a=x||y||z;const b=x.length;');
    expect(compactCode(itsJavaScript(text))).toBe('const a=x||y||z;const b=x.length;');
  });
});

describe('a module, a TypeScript file and a declared global, read as the classic script they will be', () => {
  const dense = "const A={a:'x'};\nfunction f(n){ return A.a+n; }\nlet hits=[f(1)];\n";
  const asModule =
    "import { g } from './g.js';\nexport const A={a:'x'};\nexport function f(n){ return A.a+n; }\nexport let hits=[f(1)];\nexport { g };\n";
  const asTypeScript =
    "import { g } from './g.ts';\nexport const A: Record<string, string> = { a: 'x' };\nexport function f(n: number): string {\n  return A['a'] + n;\n}\nexport let hits: string[] = [f(1)];\nexport type T = number;\nexport { g };\n";
  // a page variable its files and tests share, as a declared global: read as a declaration too
  const asDeclaredGlobal = "const A={a:'x'};\nfunction f(n){ return A.a+n; }\nglobalThis.hits=[f(1)];\n";
  const files = {
    'dense.js': dense,
    'module.js': asModule,
    'typescript.ts': asTypeScript,
    'declared-global.js': asDeclaredGlobal,
  };
  for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(copy, name), text);
  const value = (code: string) => vm.runInNewContext(code + ';[A.a, f(2), hits[0]]') as unknown;
  test.each(Object.keys(files))('%s', (name) => {
    expect(topLevelNames(path.join(copy, name))).toEqual(['A', 'f', 'hits']);
    expect(value(sourceOf(path.join(copy, name), ['A', 'f', 'hits']))).toEqual(['x', 'x2', 'x1']);
    expect(value(scriptOf(path.join(copy, name)))).toEqual(['x', 'x2', 'x1']);
    expect(compactDeclaration(path.join(copy, name), 'f')).toMatch(/^(export )?function f\(n\)\{return A/);
    expect(stringsOf(path.join(copy, name)).filter((s) => s === 'x')).toEqual(['x']);
  });
  // A file of src/ named .ts with no type in it: each piece must read byte for byte as it would named .js (a
  // test matches `30`, not `"use strict";\n(30);\n`, the reprint transpileModule would give).
  test('a .ts file with no types reads as the same text named .js, byte for byte', () => {
    const text = "import { g } from './g.ts';\nexport const N = 30;\nexport const L = [\n  'a',\n  'b',\n];\n";
    for (const name of ['untyped.js', 'untyped.ts']) fs.writeFileSync(path.join(copy, name), text);
    const reads = (name: string) => [
      initializersOf(path.join(copy, name), 'N'),
      initializersOf(path.join(copy, name), 'L'),
      sourceOf(path.join(copy, name), ['N', 'L']),
      scriptOf(path.join(copy, name)),
    ];
    expect(reads('untyped.ts')).toEqual(reads('untyped.js'));
    expect(reads('untyped.ts')[0]).toEqual(['(30)']);
    // and a piece with types has them stripped, whichever TypeScript-only form it uses
    const typed = 'export const A = f<number>(x!) as number;\nexport function g(a?: string): void {}\n';
    fs.writeFileSync(path.join(copy, 'typed.ts'), typed);
    expect(initializersOf(path.join(copy, 'typed.ts'), 'A')).toEqual(['f(x)']);
    expect(sourceOf(path.join(copy, 'typed.ts'), ['g'])).toBe('function g(a) { }\n');
  });
  // TypeScript marks no type syntax in a file whose only types are names in an import's or an export's list
  test('a type named in an import or an export list is stripped, in a file with no other type', () => {
    fs.writeFileSync(path.join(copy, 'exports-a-type.ts'), "export { g, type T } from './g.ts';\n");
    fs.writeFileSync(path.join(copy, 'imports-a-type.ts'), "import { g, type T } from './g.ts';\ng();\n");
    expect(compactOf(path.join(copy, 'exports-a-type.ts'))).toBe(compactCode("export { g } from './g.ts';"));
    expect(compactOf(path.join(copy, 'imports-a-type.ts'))).toBe(compactCode("import { g } from './g.ts';\ng();"));
    // a real file of the kind: the names the player portal's door hands on
    const theDoor = compactOf('shared/the-engines-rules-the-player-portal-shares.ts');
    expect(theDoor).toContain('whereEachNameStandsInTheWords');
    expect(theDoor).not.toMatch(/[{,]type /);
  });
});

describe('the planting helpers put the line in the same place in either layout', () => {
  const file = 'engine/run-turn.ts';
  const planted = (o: { src?: string }) => {
    const code = fs.readFileSync(path.join(o.src ?? SRC, file), 'utf8');
    return [
      plantBefore(code, file, 'resolveTurn', 'turnLog', 'PLANTED_BEFORE();'),
      plantAtStart(code, file, 'resolveTurn', 'PLANTED_FIRST();'),
    ].map((c) => {
      fs.writeFileSync(path.join(copy, 'planted.ts'), c);
      const body = compactDeclaration(path.join(copy, 'planted.ts'), 'resolveTurn');
      return [body.indexOf('PLANTED_BEFORE();const{turnLog}=turnContext;'), body.indexOf('{PLANTED_FIRST();')];
    });
  };
  test('before the statement declaring turnLog, and first in the body', () => {
    const [before, first] = planted({});
    expect(before?.[0]).toBeGreaterThan(0);
    expect(first?.[1]).toBeGreaterThan(0);
    expect(planted(pretty).map((p) => p.map((i) => i > 0))).toEqual(planted({}).map((p) => p.map((i) => i > 0)));
  });
  test('replaceInitializer replaces the one value', () => {
    // the homes' stage (S9 of the world's making), in its own file
    const file = 'engine/world/the-worlds-making/s09-each-home-tailored-and-its-king-and-heroes-made.ts';
    const code = fs.readFileSync(path.join(SRC, file), 'utf8');
    const out = replaceInitializer(code, file, 'eachHomeTailoredAndItsKingAndHeroesMade', '_freeNbrs', '[]');
    fs.writeFileSync(path.join(copy, 'generate.ts'), out);
    expect(initializersOf(path.join(copy, 'generate.ts'), '_freeNbrs')).toEqual(['([])']);
  });
});

// A check of a page's code reads every file the page runs (B-31's sweep): the GM page's entry names 184 files, while the
// page runs every engine file the turn reaches, the world's making's stages among them.
describe('callsTo finds every call, whichever way the name is written, and none in a file that never writes it', () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-calls-'));
  afterAll(() => {
    fs.rmSync(folder, { recursive: true, force: true });
  });
  const written = (name: string, code: string): string => {
    fs.writeFileSync(path.join(folder, name), code);
    return name;
  };
  const here = { src: folder };

  test('a call written plainly, with its types stripped', () => {
    const file = written('plain.ts', 'export function march(): void {\n  roll(1 as number, [2]);\n}\n');
    expect(callsTo(file, 'roll', here)).toEqual([{ within: 'march', args: ['1', '[2]'] }]);
  });

  test('a call whose name is written with a Unicode escape (r\\u006fll)', () => {
    const file = written('escaped.ts', 'export function march(): void {\n  r\\u006fll(3 as number);\n}\n');
    expect(fs.readFileSync(path.join(folder, file), 'utf8')).not.toContain('roll');
    expect(callsTo(file, 'roll', here)).toEqual([{ within: 'march', args: ['3'] }]);
  });

  test('a file that never writes the name: no call; one that writes it and no longer parses throws', () => {
    const file = written('other.ts', 'export function march(): void {\n  rest(4 as number);\n}\n');
    expect(callsTo(file, 'roll', here)).toEqual([]);
    const broken = written('broken.ts', 'export function march(: void {\n  roll(5);\n');
    expect(() => callsTo(broken, 'roll', here)).toThrow();
  });
});

describe("a page's scripts are every file it runs", () => {
  // (found as this file loads: finding them reads every module the page imports)
  const pages = pageNames().map((page) => ({ page, read: pageScripts(page), modules: pageModules(page) }));
  test.for(pages)('$page', ({ read, modules }) => {
    expect(modules.filter((f) => !read.includes(f) && !SHARED_FILES.has(f))).toEqual([]);
  });
});
