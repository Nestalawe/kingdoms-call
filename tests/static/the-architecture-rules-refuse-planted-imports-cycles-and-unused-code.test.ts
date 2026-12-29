// The architecture rules refuse what they are for. dependency-cruiser (npm run
// lint:arch, .dependency-cruiser.mts) passes on this tree with its known violations let through, and finds every one
// of them still there; on a copy of the repository it refuses one planted import for each of its rules, a cycle
// through imports that bring code among them, and lets a cycle of type-only imports through; a known violation that
// was fixed but left in the list is found, and the command docs/ARCHITECTURE.md gives takes it out. knip (npm run knip,
// knip.ts) finds a planted unused file, export and dependency, and the ratchet's count (unusedCode) rises by each; and
// the modules of src/ it cannot see into are the ones knip.ts names and the ones its list names, no more and no fewer.
// Level 0 (static): the two tools read the sources of a temporary copy (node_modules linked) and nothing runs. The
// copy is made once, before the tests, and put back byte for byte as it was made after each test, so no test's plants
// reach the next. Each test takes a few seconds (knip about 1.5 s a run), so each has a time limit sized to its runs,
// and so has each hook that makes, puts back or removes the copy (tests/lib/time-limits.ts).
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// The architecture rules. dependency-cruiser (`npm run lint:arch`,
// `.dependency-cruiser.mts`) passes on this tree with its known violations let through, and finds every one of them
// still there. On a copy of the repository it refuses one planted import for each of its 17 rules (an engine file
// reading the GM page's code, a cycle of two engine files through imports that bring code, the content, the rules on
// plain values, the rule registry (`src/engine/rules/` importing the dice), the views, `src/shared/`, `src/db/`
// and `ui/shared/` each importing outside what they may, the prose reading the dice and the views an order's file,
// a schema imported as code and re-exported with `export *`, `src/rulebook/` reading `src/db/`, the player
// page reading the GM page's code and the engine, supabase-js outside `src/db/`, a missing file), and nothing else, and
// `npm run lint:arch` fails there; it lets through a cycle of `import type` only, a schema's type imported or
// re-exported as a type, the rule registry reading the rules on plain values and the content, the prose reading a facts
// file's code and a type from `turn/`, the views a type from `turn/`, and the GM page reading the engine. A violation
// planted and recorded in the list as known (the list holds none), then fixed but left in it, is found,
// `npm run check`'s import rules refuse it (tools/checking-the-code/check.ts's lintArch, run in the copy), and
// `npx --no-install depcruise src --baseline --baseline-mode shrink-only` takes it out. A package the copy reaches is named as
// the copy's own `node_modules/…`, whether dependency-cruiser gives a path up the same drive or, with the copy on
// another drive than the clone (as on GitHub's Windows computer), a full path. knip (`npm run knip`, `knip.ts`) finds
// a planted unused file, export and dependency, and nothing else, and the ratchet's `unusedCode` rises by each; an
// export planted in the dice's module and the world's making's is found too. With an export nothing reads planted in
// every module of `src/`, knip finds it in each but the ones it cannot see into: the pages' entries and the file
// `knip.ts` tells it to leave out, and the modules a test holds whole, which
// `tests/the-modules-knip-cannot-see-into.json` lists (a module on the list that knip sees into fails it, and so does
// a module off the list that knip doesn't). Red with the cycle rule counting
// type-only imports, with the engine's rule taken out, with the prose's or the views' rule taken out or counting
// type-only imports, with the prose's counting the facts files, with knip told to skip unused files, with the list
// empty, or with the clock's module or a page's entry added to it.
// Level 0: the two tools read the sources of a temporary copy and nothing runs (a few seconds a test). TypeScript, in
// `static/`
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, test } from 'vitest';
import { lintArch as theChecksImportRules } from '../../tools/checking-the-code/check.ts';
import { npm, packageProgram } from '../../tools/starting-a-program/starting-a-program-on-any-computer.ts';
import { KNOWN_ARCHITECTURE_VIOLATIONS_FILE, unusedCode } from '../../tools/the-ratchet/ratchet.ts';
import knipConfig from '../../knip.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';
import { gitInThisCheckout } from '../lib/git-in-this-checkout.ts';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const depcruise = (args: string[]) => packageProgram(ROOT, 'dependency-cruiser', 'depcruise', args);
const knipProgram = (args: string[]) => packageProgram(ROOT, 'knip', 'knip', args);
/** The list of the modules of src/ knip cannot see into (its `about` says what that means, and what to do). */
const THE_MODULES_KNIP_CANNOT_SEE_INTO = 'tests/the-modules-knip-cannot-see-into.json';
function theModulesKnipCannotSeeInto(): string[] {
  const list: unknown = JSON.parse(fs.readFileSync(path.join(ROOT, THE_MODULES_KNIP_CANNOT_SEE_INTO), 'utf8'));
  const modules: unknown = list !== null && typeof list === 'object' && 'modules' in list ? list.modules : undefined;
  if (!Array.isArray(modules) || !modules.every((m) => typeof m === 'string'))
    throw new Error(`${THE_MODULES_KNIP_CANNOT_SEE_INTO} holds no list of modules.`);
  return modules;
}
/** The copy of the repository the tests plant in: made once, before the tests, and put back as it was made after each
 *  test, so no test's plants reach the next. */
let theCopy = '';
/** Each file of the copy as it was made (by its path from the copy's root, as git lists it), and its text's hash. */
const theCopysFiles = new Map<string, string>();
const hashOf = (file: string) => createHash('sha1').update(fs.readFileSync(file)).digest('hex');

beforeAll(
  () => {
    theCopy = copyOfTheRepository();
  },
  timeLimitForTheWork({ everyFileReads: 1 }).timeout,
);

// Each file of the copy read, after each test: the plants undone.
afterEach(
  () => {
    if (theCopy) putTheCopyBack();
  },
  timeLimitForTheWork({ everyFileReads: 1 }).timeout,
);

// The clean-up removes the copy: its limit is one allowance (it takes about 0.15 s on a laptop and 0.5 s on a runner,
// but went past Vitest's 10 s for a hook once on #239, run 40257932213).
afterAll(
  () => {
    if (theCopy) fs.rmSync(theCopy, { recursive: true, force: true });
  },
  timeLimitForTheWork({ everyFileReads: 1 }).timeout,
);

/** A copy of the files git knows (and new ones not yet added), with this repository's node_modules linked in. */
function copyOfTheRepository(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-architecture-rules-'));
  const listed = gitInThisCheckout(ROOT, ['ls-files', '-z', '--cached', '--others', '--exclude-standard']);
  for (const f of listed.split('\0').filter(Boolean)) {
    if (!fs.existsSync(path.join(ROOT, f))) continue;
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.copyFileSync(path.join(ROOT, f), path.join(dir, f));
    theCopysFiles.set(f, hashOf(path.join(dir, f)));
  }
  // A junction on Windows, which needs no administrator; macOS and Linux ignore the type.
  fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(dir, 'node_modules'), 'junction');
  return dir;
}

/** The copy put back byte for byte as it was made: a file a test added (and a folder it made) removed, and a file it
 *  changed or removed copied again from this repository (which must still hold it as it was, else this throws). */
function putTheCopyBack(): void {
  const folders = new Set(
    [...theCopysFiles.keys()].flatMap((f) =>
      f
        .split('/')
        .slice(0, -1)
        .map((_, i, parts) => parts.slice(0, i + 1).join('/')),
    ),
  );
  const walk = (folder: string) => {
    for (const entry of fs.readdirSync(path.join(theCopy, folder), { withFileTypes: true })) {
      const rel = folder ? `${folder}/${entry.name}` : entry.name;
      if (rel === 'node_modules') continue;
      if (entry.isDirectory()) {
        if (folders.has(rel)) walk(rel);
        else fs.rmSync(path.join(theCopy, rel), { recursive: true, force: true });
      } else if (!theCopysFiles.has(rel)) fs.rmSync(path.join(theCopy, rel), { force: true });
    }
  };
  walk('');
  for (const [f, hash] of theCopysFiles) {
    const there = path.join(theCopy, f);
    if (fs.existsSync(there) && hashOf(there) === hash) continue;
    fs.mkdirSync(path.dirname(there), { recursive: true });
    fs.copyFileSync(path.join(ROOT, f), there);
    if (hashOf(there) !== hash) throw new Error(`${f} has changed in the repository since the copy was made`);
  }
}

function plant(dir: string, file: string, code: string): void {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), code);
}

/** npm run lint:arch's exit code in `dir`: what CI's static job and npm run check go by. */
const lintArch = (dir: string) => {
  const { file, args } = npm(['run', '--silent', 'lint:arch']);
  return spawnSync(file, args, { cwd: dir, encoding: 'utf8' }).status;
};

interface Cruise {
  /** What breaks a rule and isn't a known violation: "<rule>: <from> -> <to>", sorted. */
  found: string[];
  /** The known violations found again, and let through. */
  known: number;
  /** The known violations no longer found. */
  stale: number;
}

// A package is found through the copy's link to this repository's node_modules, which dependency-cruiser names by its
// real path (../../…/node_modules/…, or D:/…/node_modules/… with the copy on another drive): named here as the
// copy's own node_modules/… (supabase-js, installed from npm).
const packageInTheCopy = (to: string) =>
  to.replace(/^(?:(?:\.\.\/)+|[A-Za-z]:\/)(?:[^/]+\/)*?node_modules\//, 'node_modules/');

function cruise(dir: string): Cruise {
  const dc = depcruise(['src', '--ignore-known', '--output-type', 'json']);
  const r = spawnSync(dc.file, dc.args, {
    cwd: dir,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  const { summary } = JSON.parse(r.stdout) as {
    summary: {
      violations: { from: string; to: string; rule: { name: string; severity: string } }[];
      ignore: number;
      baselineStale: number;
    };
  };
  return {
    found: summary.violations
      .filter((v) => v.rule.severity !== 'ignore')
      .map((v) => `${v.rule.name}: ${v.from} -> ${packageInTheCopy(v.to)}`)
      .sort(),
    known: summary.ignore,
    stale: summary.baselineStale,
  };
}

const knownList = (dir: string): unknown[] =>
  JSON.parse(fs.readFileSync(path.join(dir, KNOWN_ARCHITECTURE_VIOLATIONS_FILE), 'utf8')) as unknown[];

describe('dependency-cruiser: the layers and no cycle (npm run lint:arch)', () => {
  // On a Windows computer whose clone is on D: and whose temporary folder is on C:, no path leads from the copy
  // to the clone's node_modules, so dependency-cruiser names the package by its full path, drive and all
  test('names a package as the copy’s own node_modules/…, by a path up the same drive or on another drive', () => {
    const supabaseJs = 'node_modules/@supabase/supabase-js/dist/index.cjs';
    expect(
      [
        `../../../../Users/someone/kingdoms-call/${supabaseJs}`,
        `D:/a/kingdoms-call/kingdoms-call/${supabaseJs}`,
        'src/db/the-client.ts',
      ].map(packageInTheCopy),
    ).toEqual([supabaseJs, supabaseJs, 'src/db/the-client.ts']);
  });
  test('passes on this tree, and finds every known violation still there', timeLimitForTheWork({ toolRuns: 2 }), () => {
    expect(lintArch(ROOT)).toBe(0);
    const now = cruise(ROOT);
    expect(now.found).toEqual([]);
    expect(now.stale).toBe(0);
    expect(now.known).toBe(knownList(ROOT).length);
  });

  // One import planted for each rule, each a file of its own (or a line added to a real one) that imports a file
  // importing nothing, so it breaks that rule alone; and the imports the rules allow, which must pass.
  const PLANTED: { file: string; code: string; refused?: string }[] = [
    {
      // an engine file reads the GM page's code
      file: 'src/engine/clock.ts',
      code: "\nimport { SEASONS } from '../ui/gm/config.ts';\nexport const plantedSeasons = SEASONS;\n",
      refused: 'the-engine-imports-only-the-engine-and-the-content: src/engine/clock.ts -> src/ui/gm/config.ts',
    },
    {
      file: 'src/engine/planted-cycle-a.ts',
      code: "import { plantedB } from './planted-cycle-b.ts';\nexport const plantedA = (): number => plantedB() + 1;\n",
      refused:
        'no-cycle-through-imports-that-bring-code: src/engine/planted-cycle-a.ts -> src/engine/planted-cycle-b.ts',
    },
    {
      file: 'src/engine/planted-cycle-b.ts',
      code: "import { plantedA } from './planted-cycle-a.ts';\nexport const plantedB = (): number => plantedA.length;\n",
    },
    {
      // a cycle of type-only imports brings no code: let through
      file: 'src/engine/planted-type-cycle-a.ts',
      code: "import type { PlantedB } from './planted-type-cycle-b.ts';\nexport interface PlantedA {\n  b?: PlantedB;\n}\n",
    },
    {
      file: 'src/engine/planted-type-cycle-b.ts',
      code: "import type { PlantedA } from './planted-type-cycle-a.ts';\nexport interface PlantedB {\n  a?: PlantedA;\n}\n",
    },
    {
      file: 'src/content/planted.ts',
      code: "import { kcEsc } from '../ui/shared/kc-safe.ts';\nexport const planted = kcEsc;\n",
      refused: 'the-content-imports-nothing: src/content/planted.ts -> src/ui/shared/kc-safe.ts',
    },
    {
      file: 'src/engine/rules-on-plain-values/planted.ts',
      code: "import { kcRngStream } from '../rng.ts';\nexport const planted = kcRngStream;\n",
      refused:
        'the-rules-on-plain-values-import-only-each-other-and-the-content: src/engine/rules-on-plain-values/planted.ts -> src/engine/rng.ts',
    },
    {
      // an effect of the rule registry reaches the dice only through its hook
      file: 'src/engine/rules/planted.ts',
      code: "import { kcRng } from '../rng.ts';\nexport const planted = kcRng;\n",
      refused:
        'the-rule-registry-imports-only-itself-the-rules-on-plain-values-and-the-content: src/engine/rules/planted.ts -> src/engine/rng.ts',
    },
    {
      // …and may read the rules on plain values and the content: let through
      file: 'src/engine/rules/planted-reads-the-rules-on-plain-values.ts',
      code: "import { unitBaseStrength } from '../rules-on-plain-values/unit-types-and-base-strength.ts';\nimport { KC_SEASONS } from '../../content/kingdoms-call-data.ts';\nexport const planted = [unitBaseStrength, KC_SEASONS];\n",
    },
    {
      file: 'src/views/planted.ts',
      code: "import { kcEsc } from '../ui/shared/kc-safe.ts';\nexport const planted = kcEsc;\n",
      refused:
        'the-views-import-only-the-views-the-engine-and-the-content: src/views/planted.ts -> src/ui/shared/kc-safe.ts',
    },
    {
      // the prose writes words from the facts: an engine file outside them is refused…
      file: 'src/views/prose/planted-reads-the-dice.ts',
      code: "import { kcRngStream } from '../../engine/rng.ts';\nexport const planted = kcRngStream;\n",
      refused:
        'the-prose-imports-only-itself-the-facts-the-rules-on-plain-values-and-the-content: src/views/prose/planted-reads-the-dice.ts -> src/engine/rng.ts',
    },
    {
      // …a facts file's code, and a type from anywhere, are let through
      file: 'src/views/prose/planted-reads-a-facts-file-and-a-type.ts',
      code: "import { theUnitsAsTheLineNamesThem } from '../../engine/battle/the-facts-a-battles-lines-record.ts';\nimport type { TurnOrder } from '../../engine/turn/context.ts';\nexport const planted = theUnitsAsTheLineNamesThem;\nexport type Planted = TurnOrder;\n",
    },
    {
      // the views may read the engine's world, but not a file that resolves an order…
      file: 'src/views/planted-reads-an-order-file.ts',
      code: "import { theNameDrawn } from '../engine/orders/recruit-and-hire-orders-companies-mercenaries-and-heroes.ts';\nexport const planted = theNameDrawn;\n",
      refused:
        'the-views-import-nothing-that-resolves-orders-battles-fights-bots-or-turn-steps-nor-the-saves-the-dice-or-the-clock: src/views/planted-reads-an-order-file.ts -> src/engine/orders/recruit-and-hire-orders-companies-mercenaries-and-heroes.ts',
    },
    {
      // …and a type from turn/ is let through
      file: 'src/views/planted-reads-a-type-from-the-turn.ts',
      code: "import type { TurnOrder } from '../engine/turn/context.ts';\nexport type Planted = TurnOrder;\n",
    },
    {
      file: 'src/shared/planted.ts',
      code: "import { kcRngStream } from '../engine/rng.ts';\nexport const planted = kcRngStream;\n",
      refused:
        'shared-imports-only-the-views-the-rules-on-plain-values-and-the-content: src/shared/planted.ts -> src/engine/rng.ts',
    },
    {
      file: 'src/engine/planted-reads-a-schema-as-code.ts',
      code: "import { ProvinceIdSchema } from '../schemas/ids-of-provinces-heroes-and-realms.ts';\nexport const planted = ProvinceIdSchema;\n",
      refused:
        'the-schemas-are-imported-for-code-by-the-saves-upgrade-alone: src/engine/planted-reads-a-schema-as-code.ts -> src/schemas/ids-of-provinces-heroes-and-realms.ts',
    },
    {
      file: 'src/views/planted-re-exports-a-schema.ts',
      code: "export * from '../schemas/ids-of-provinces-heroes-and-realms.ts';\n",
      refused:
        'the-schemas-are-imported-for-code-by-the-saves-upgrade-alone: src/views/planted-re-exports-a-schema.ts -> src/schemas/ids-of-provinces-heroes-and-realms.ts',
    },
    {
      // the save's upgrade, whose check at load parses with the schemas, may import them for code: let
      // through (another engine file's value import is refused, above)
      file: 'src/engine/saves/upgrade-a-saved-game-and-check-it.ts',
      code: "import { ProvinceIdSchema } from '../../schemas/ids-of-provinces-heroes-and-realms.ts';\nexport const planted = ProvinceIdSchema;\n",
    },
    {
      // a schema's type, imported or re-exported as a type, from any folder: let through
      file: 'src/engine/planted-reads-a-schema-as-a-type.ts',
      code: "import type { ProvinceId } from '../schemas/ids-of-provinces-heroes-and-realms.ts';\nexport type Planted = ProvinceId;\n",
    },
    {
      file: 'src/ui/player/planted-re-exports-a-schemas-type.ts',
      code: "export type { ProvinceId } from '../../schemas/ids-of-provinces-heroes-and-realms.ts';\n",
    },
    {
      file: 'src/db/planted.ts',
      code: "import { kcRngStream } from '../engine/rng.ts';\nexport const planted = kcRngStream;\n",
      refused: 'the-database-code-imports-only-itself-and-the-schemas: src/db/planted.ts -> src/engine/rng.ts',
    },
    {
      file: 'src/rulebook/planted.ts',
      code: "import { kcDbGuard } from '../db/kc-db-guard.ts';\nexport const planted = kcDbGuard;\n",
      refused: 'only-the-pages-import-the-database-code: src/rulebook/planted.ts -> src/db/kc-db-guard.ts',
    },
    {
      file: 'src/ui/player/planted-reads-the-gm-pages-code.ts',
      code: "import { SEASONS } from '../gm/config.ts';\nexport const planted = SEASONS;\n",
      refused:
        'a-page-imports-no-other-pages-code-but-ui-shared: src/ui/player/planted-reads-the-gm-pages-code.ts -> src/ui/gm/config.ts',
    },
    {
      file: 'src/ui/shared/planted.ts',
      code: "import { KC_SEASONS } from '../../content/kingdoms-call-data.ts';\nexport const planted = KC_SEASONS;\n",
      refused: 'ui-shared-imports-only-itself: src/ui/shared/planted.ts -> src/content/kingdoms-call-data.ts',
    },
    {
      file: 'src/ui/player/planted-reads-the-engine.ts',
      code: "import { kcRngStream } from '../../engine/rng.ts';\nexport const planted = kcRngStream;\n",
      refused: 'only-the-gm-page-imports-the-engine: src/ui/player/planted-reads-the-engine.ts -> src/engine/rng.ts',
    },
    {
      // the GM page may import the engine: let through
      file: 'src/ui/gm/planted-reads-the-engine.ts',
      code: "import { kcRngStream } from '../../engine/rng.ts';\nexport const planted = kcRngStream;\n",
    },
    {
      // supabase-js is installed: the import resolves to the package's Node build
      file: 'src/ui/gm/planted-reads-supabase-js.ts',
      code: "import { createClient } from '@supabase/supabase-js';\nexport const planted = createClient;\n",
      refused:
        'only-src-db-imports-supabase-js: src/ui/gm/planted-reads-supabase-js.ts -> node_modules/@supabase/supabase-js/dist/index.cjs',
    },
    {
      file: 'src/ui/gm/planted-reads-a-missing-file.ts',
      code: "import { nothing } from './no-such-file.ts';\nexport const planted = nothing;\n",
      refused: 'every-import-resolves: src/ui/gm/planted-reads-a-missing-file.ts -> ./no-such-file.ts',
    },
  ];

  test(
    'refuses one planted import for each rule, a runtime cycle among them, and lets type-only imports through',
    timeLimitForTheWork({ toolRuns: 2 }),
    () => {
      const dir = theCopy;
      for (const { file, code } of PLANTED) {
        const was = fs.existsSync(path.join(dir, file)) ? fs.readFileSync(path.join(dir, file), 'utf8') : '';
        plant(dir, file, was + code);
      }
      const refused = PLANTED.flatMap((p) => (p.refused === undefined ? [] : [p.refused]));
      const now = cruise(dir);
      expect(now.found).toEqual(refused.sort());
      expect(now.stale).toBe(0);
      // every rule of the config is among them, so none is left untried
      const rules = [...new Set(now.found.map((f) => f.split(':')[0]))].sort();
      const configured = [
        ...fs.readFileSync(path.join(ROOT, '.dependency-cruiser.mts'), 'utf8').matchAll(/^ {6}name: '([^']+)',$/gm),
      ]
        .map((m) => m[1] ?? '')
        .sort();
      expect(rules).toEqual(configured);
      expect(lintArch(dir)).not.toBe(0);
    },
  );

  test(
    'finds a known violation that was fixed but left in the list, npm run check refuses it, and the shrink-only command takes it out',
    timeLimitForTheWork({ toolRuns: 7 }),
    async () => {
      // The list holds no finding, so the test plants one: the prose's import of the engine's item tiers
      // (the last finding the list held), recorded in the list as a known one, then fixed.
      const dir = theCopy;
      const file = 'src/views/prose/the-words-of-the-explore-and-search-orders-lines.ts';
      const text = fs.readFileSync(path.join(dir, file), 'utf8');
      const line =
        "import { itemLore } from '../../engine/items/tiers-and-hoards.ts';\nexport const plantedLore = itemLore;\n";
      const before = knownList(dir).length;
      plant(dir, file, text + line);
      const record = depcruise(['src', '--baseline']);
      execFileSync(record.file, record.args, { cwd: dir, stdio: 'ignore' });
      expect(knownList(dir).length).toBe(before + 1);
      expect(cruise(dir)).toEqual({ found: [], known: before + 1, stale: 0 });
      plant(dir, file, text);
      expect(cruise(dir)).toEqual({ found: [], known: before, stale: 1 });
      expect((await theChecksImportRules(dir)).ok, "npm run check's import rules refuse the stale entry").toBe(false);
      const shrink = depcruise(['src', '--baseline', '--baseline-mode', 'shrink-only']);
      execFileSync(shrink.file, shrink.args, { cwd: dir, stdio: 'ignore' });
      expect(knownList(dir).length).toBe(before);
      expect(cruise(dir)).toEqual({ found: [], known: before, stale: 0 });
      expect((await theChecksImportRules(dir)).ok, "npm run check's import rules pass once it's out").toBe(true);
    },
  );
});

describe('knip: unused files, exports and dependencies (npm run knip), counted by the ratchet', () => {
  /** knip's findings in `dir`: "<kind> <file> <name>". */
  function knip(dir: string): string[] {
    const k = knipProgram(['--reporter', 'json', '--no-progress']);
    const r = spawnSync(k.file, k.args, {
      cwd: dir,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    });
    const report = JSON.parse(r.stdout) as { issues: Record<string, unknown>[] };
    return report.issues.flatMap((issue) =>
      Object.entries(issue).flatMap(([kind, found]) =>
        Array.isArray(found)
          ? found.map((f: { name?: unknown }) => `${kind} ${String(issue['file'])} ${String(f.name)}`)
          : [],
      ),
    );
  }

  // knip on this tree, and the ratchet's count of it (unusedCode runs knip too), made once: the test reads them as they
  // are, beside the planted copy's own two runs.
  let before: string[] = [];
  let unusedHere = 0;
  beforeAll(
    () => {
      before = knip(ROOT);
      unusedHere = unusedCode(ROOT);
    },
    timeLimitForTheWork({ toolRuns: 2 }).timeout,
  );

  // knip twice on the planted copy (unusedCode runs it too)
  test(
    'finds a planted unused file, export and dependency, and unusedCode rises by each',
    timeLimitForTheWork({ toolRuns: 2 }),
    () => {
      expect(unusedHere).toBe(before.length);
      const dir = theCopy;
      plant(dir, 'src/engine/planted-file-nothing-imports.ts', 'export const planted = 1;\n');
      const clock = fs.readFileSync(path.join(dir, 'src/engine/clock.ts'), 'utf8');
      plant(dir, 'src/engine/clock.ts', clock + '\nexport function plantedNothingCalls(): number {\n  return 1;\n}\n');
      // the dice and the world's making too, which a test that held either module whole hid (B-31's sweep)
      for (const file of ['src/engine/rng.ts', 'src/engine/world/generate.ts'])
        plant(dir, file, fs.readFileSync(path.join(dir, file), 'utf8') + '\nexport const plantedNothingReads = 1;\n');
      const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')) as {
        devDependencies: Record<string, string>;
      };
      pkg.devDependencies['left-pad'] = '1.3.0';
      fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(pkg, null, 2) + '\n');
      const after = knip(dir);
      expect(after.filter((f) => !before.includes(f)).sort()).toEqual([
        'devDependencies package.json left-pad',
        'exports src/engine/clock.ts plantedNothingCalls',
        'exports src/engine/rng.ts plantedNothingReads',
        'exports src/engine/world/generate.ts plantedNothingReads',
        'files src/engine/planted-file-nothing-imports.ts src/engine/planted-file-nothing-imports.ts',
      ]);
      expect(unusedCode(dir)).toBe(unusedHere + 5);
    },
  );

  // knip once on the copy, with an export nothing reads planted in every module of src/ (the plants: one allowance)
  test(
    'sees into every module of src/ but the ones knip.ts names and the ones its list names, and into none of those',
    timeLimitForTheWork({ toolRuns: 1, everyFileReads: 1 }),
    () => {
      const dir = theCopy;
      const modules = [...theCopysFiles.keys()].filter((f) => /^src\/.*\.ts$/.test(f) && !f.endsWith('.d.ts')).sort();
      for (const file of modules)
        plant(dir, file, fs.readFileSync(path.join(dir, file), 'utf8') + '\nexport const plantedNothingReads = 1;\n');
      const found = new Set(knip(dir));
      const notSeenInto = modules.filter((file) => !found.has(`exports ${file} plantedNothingReads`));
      // What knip.ts says itself: a page's entry (knip counts an entry's exports as used), and a file whose unused
      // exports it is told to leave out.
      const namedByItsConfig = new Set([
        ...knipConfig.entry.filter((entry) => entry.startsWith('src/')),
        ...Object.entries(knipConfig.ignoreIssues)
          .filter(([, kinds]) => kinds.includes('exports'))
          .map(([file]) => file),
      ]);
      const listed = theModulesKnipCannotSeeInto();
      expect(listed, 'the list is sorted, each module once').toEqual([...new Set(listed)].sort());
      const theListAndKnipDiffer = {
        notSeenIntoButNotOnTheList: notSeenInto.filter((f) => !namedByItsConfig.has(f) && !listed.includes(f)),
        onTheListButSeenInto: listed.filter((f) => !notSeenInto.includes(f)),
        onTheListButNamedByKnipsConfig: listed.filter((f) => namedByItsConfig.has(f)),
      };
      expect(theListAndKnipDiffer, `${THE_MODULES_KNIP_CANNOT_SEE_INTO}: its "about" says what to do`).toEqual({
        notSeenIntoButNotOnTheList: [],
        onTheListButSeenInto: [],
        onTheListButNamedByKnipsConfig: [],
      });
    },
  );
});
