// The harness checks itself. Fails if a setting that keeps the tests honest is missing or weakened: the compiler flags,
// the lint rules' severities, no retries and no .only (in Vitest and in Playwright), the test runs' own checks, the
// Node pin, the Claude Code hooks and their stop limit, the CI jobs and the required "ci" check, the build that every
// test job, the deploy and staging run first, the deploy's and staging's build in a job that can only read, published
// by a job that runs no npm, the balance job and its engine paths, the nightly run (a random seed on Linux, and every
// check and test on Windows) and fast-check's seed, the dangerous paths, and the ratchet, the architecture rules
// (dependency-cruiser and knip), ESLint's bulk suppressions, and the engine's purity, the dice and the project's own
// lint rules, and the coverage limits. It runs ESLint on one file to show the suppressions hold (a few seconds). Every
// later step that adds a guarantee adds its check here. Level 0 (static): it reads settings files and the counts, and
// runs no game code.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// The harness checks itself: every strict compiler flag is on, and the compiler checks every file of `src/` with the
// browser's types, and lint refuses the ts-nocheck line (planted first in a file of `src/`, `tests/` and `tools/`, with
// its reason and without), and a Set read as a list or a list read as a Set is refused in `src/` (planted: the compiler
// on typed values, lint on untyped ones); the shared lint rules are at full strength on the tests, the tools and the
// configs, typescript-eslint's stylistic type-aware set among them, with only `non-nullable-type-assertion-style` off
// (it asks for the `!` that `no-non-null-assertion` forbids), and `no-undef` is on for every module of `src/` (the
// engine's with none of the page's names, the rest with the browser's), and every file of `src/` gets the site's own
// tier, ESLint's recommended and typescript-eslint's strict rules, each an error, with `ban-ts-comment` as the strict
// sets set it, and the two type-aware sets too, a new file of `src/` among them (a planted `||` that should be `??` is
// an error), and no rule is at warn in any file ESLint lints, `public/`'s scripts among them, and a type assertion
// (`as`, but `as const`) and a non-null assertion (`!`) errors there, planted in an engine file and a page's, in every
// file of `src/`, with no list of files let through (an `as` planted in each of three files of the rules on plain
// values is refused), `switch-exhaustiveness-check` and the focused and skipped test rules are errors; the test run has
// no retries, no `.only`, its setup checks, fixed time zone and locale, and no project overriding them; the coverage
// limits are Vitest's own, for `src/engine/`, `src/views/` and `src/shared/`, a whole percent of each of the four
// measures, never rewritten by Vitest and left out only in a half of a run, and CI's coverage halves (the unit and
// scenario tests again, with coverage and Vitest's own limits six times longer; the tests' verdict stays with the
// halves without coverage) keep their coverage in a blob that the job after them joins and checks (planted copies: the
// verdict's halves with coverage, the coverage halves without it or with a half left out, the join without it, the join
// gone); a `retry`, `retries` or `repeats` planted in a test's, a describe's, a helper's or a spec's options is a lint
// error, and every limit the static tests and the two property tests give comes from `lib/time-limits.ts`, sized to the
// work, and so does every limit a unit or scenario test or hook gives, a number too (read by the syntax tree; planted
// copies: a number, an options object, a const and `vi.setConfig`, each refused); Node is pinned exactly (`.nvmrc`,
// `engines`, `engine-strict`, every workflow), and Node's types (`@types/node`) are for that Node's major; the Claude
// Code hooks run after Edit and Write and before stopping, block at most three times in a row, and `.claude/` is closed
// to agents' edits; the browser specs have no retries, no `.only`, the Node check, a fixed time zone and locale, traces
// on failure, and a server of `site/` or `KC_SITE` that is never one already running, and in the specs a focused or
// skipped spec or a fixed wait is an error, with Playwright's recommended rules at full strength (one spec may wait for
// the network to go quiet); CLAUDE.md's checks before a push and the review skill's hold each whole-tree check of CI's
// that the quick check doesn't; CI runs the static checks and the static tests in a job each, side by side, every level and
// the browser specs in exactly one job each, with no retries or ignored failures, `ci` and `db` keep their names, `ci`
// needs every job but `db` and fails unless all passed, `db` lints the database's functions, and deploy waits for the
// whole run; CI runs again when a label is added or removed, and a pull request has one CI run at a time: a new event
// on it cancels its run still going, while Deploy's call has a group of its own, its run's id, and is never cancelled
// (planted copies: no group, cancelling every run, one group for a branch, a job's own group); the "On staging" comment
// is told the commit staging's build job built (`github.sha`, no other checkout) and the pull request's last commit
// (planted copies: without the built commit, the head passed as built, no comment, a build of another commit); each
// TypeScript script a workflow runs with Node says it is a module (its name ends `.mts`, or the `package.json` nearest
// its folder, as the workflow checks it out, says `"type": "module"`: `tools/deploy/`, `tools/balance/`,
// `tools/github/`, `.github/scripts/`), so Node never warns `MODULE_TYPELESS_PACKAGE_JSON` (planted copies: the keep
// step's script in a folder without one, the folder's `package.json` gone, the balance report's and the dangerous-paths
// warning's sparse checkouts without it; renamed `.mts`, let through); the `balance` job decides first in plain Node,
// runs `npm ci` and the matrix only on its `play=true`, and compares with a pull request's base or the commit before a
// push; on a pull request only, it makes the balance report once the games were played and uploads it, CI keeps only
// permission to read, and `balance-report.yml` posts it without checking out or running the pull request's code (only
// the default branch's or the base commit's script, with values from the event as environment only); the engine paths
// are the files in `src/` the GM portal's page is built from and the pages' templates (exactly those), `public/`, the
// build and its page list, the baselines and every module the matrix loads (walked from its entry points, through the
// libraries and helpers), none that only Claude's tools, the league or the tuning tool use, `package-lock.json` and
// `.nvmrc`, and the runner uses the same list and builds first; both runners build `site/` before any test, `site/` is
// git-ignored and nothing in it is tracked, every CI job that tests builds before testing, and the deploy and staging
// build `site/` in a `build` job of their own: it installs with `npm ci --ignore-scripts`, builds, keeps the previous
// deploy's files (`tools/deploy/keep-the-previous-deploys-files.ts`, right after the build and right before the upload,
// with no `if`, no `continue-on-error`, no `||`, and `set -euo pipefail`), uploads the artifact (the deploy's kept 30
// days), and may only read (no write permission, no environment, no secret); the job that publishes downloads it, the
// deploy's runs only `deploy-pages`, in the `github-pages` environment, after the build succeeded (its `if` names
// `!cancelled()` and `needs.build.result == 'success'`: a plain `if` is skipped whenever `migrate-production` is), the
// deploy's keep step takes as the previous deploy the newest run whose `deploy` job succeeded, and it and
// `migrate-production` run only on `main` (their `if` holds only with `github.ref == 'refs/heads/main'`); no job of any
// workflow that can write, runs in an environment or reads a secret runs `npm`, `npx` or the build; every install in
// the deploy's and staging's jobs, and in every job that holds a secret or a token, is `npm ci --ignore-scripts` and no
// other way; planted copies are caught (an `npm` step or the build in a publishing job, a build job that can write,
// runs in an environment or reads a secret, a main guard dropped or let through by `||`, a publishing job without
// `!cancelled()` or the build's result or with `always()`, the keep step's newest-successful-run lookup, another
// environment; the keep step left out, moved after the upload, skippable, allowed to fail, without `set -euo pipefail`
// or with `|| true`, the Pages artifact kept a day); every harness file is a dangerous path (`tools/deploy/` among
// them; the architecture rules' configs and known violations among them, and ESLint's suppressions and the project's
// own rules), and the balance baselines aren't; the mutant scorer (`tools/mutants/`) is a dangerous path and no
// workflow runs it (planted copies: its line gone from the list, a workflow step running `npm run mutants` or naming
// `tools/mutants`); the engine's purity: every file of `src/engine/`, `src/views/`, `src/content/`, `src/shared/` and
// `src/schemas/` refuses the page's, the browser's, the timers', the clock's and the database's names
// (`no-restricted-globals`), but exactly three reviewed exceptions, one name each (`bots/economy.ts` `window`, `rng.ts`
// `crypto`, `clock.ts` `Date`), each name planted in an engine file refused and in each exception's file only its own
// let through, and the rest of `src/` but `src/db/` refuses `supabase`; `Math.random` is refused in every file of
// `src/` but `rng.ts` and in `public/`'s two scripts, and the project's own rules run on the same files, each of the
// HTML rule's reviewed exceptions naming a file ESLint lints, with its reason; `dice-and-clock`'s planted cases (a
// `Math.random()`, `Math['random']`, `window.Math.random`, a passed `Math.random`, `new Date()`, `Date.now()`, and the
// same in the real `run-turn.ts`) are found and its quiet ones aren't; ESLint's suppressions: the list is the one
// ESLint's command line reads by default, `npm run lint` is `eslint --concurrency=auto .` (in workers, each under
// Node's memory limit), nothing lints with another list or lets a stale entry through, and with a finding planted in a
// real file, a finding the list lacks fails (exit 1) and an entry the file no longer holds fails (exit 2); no ratchet
// count has risen, and the ratchet counts the engine's checks of a unit by its type's name outside the rule registry
// (`unitNameChecksInEngine`: a comparison planted in `src/engine/battle/` raises it by one and fails the ratchet, one
// in `src/engine/rules/` or a page's code isn't counted), ESLint's suppressions and `public/`'s two scripts and the
// import rules' known violations (the list's entries) and knip's findings; `kc/narrative-lines-go-through-emit` runs,
// in full and with no options, on every file of `src/engine/` and `src/views/` but the events file, and on no other
// file: planted lines of each kind (an event without its hero among them) are refused exactly there; the architecture
// rules: `npm run lint:arch` runs dependency-cruiser over `src/` with only the known violations let through, from its
// one config, in CI's static job and in `npm run check`, every rule an error and the rules exactly the listed ones, the
// cycle rule counting only imports that bring code, type-only imports read and no file of `src/` left out; knip starts
// from every page's entries and the balance scenarios, and leaves out only the quarantine; both configs are
// type-checked and get the strict lint rules. TypeScript, in `static/`
import { execFile, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ESLint, type Linter } from 'eslint';
import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import playwright from 'eslint-plugin-playwright';
import tseslint from 'typescript-eslint';
import ts from 'typescript';
import { z } from 'zod';
import fc from 'fast-check';
import { beforeAll, describe, expect, test } from 'vitest';
import archConfig from '../../.dependency-cruiser.mts';
import knipConfig from '../../knip.ts';
import config from '../../vitest.config.mts';
import pwConfig from '../../playwright.config.ts';
import * as dangerous from '../../.github/scripts/dangerous-paths.ts';
import { CHECK_LEVELS } from '../../tools/checking-the-code/check.ts';
import { packageProgram } from '../../tools/starting-a-program/starting-a-program-on-any-computer.ts';
import { ENGINE_PATHS, isEnginePath } from '../../tools/balance/engine-paths.ts';
import { pageSources } from '../../tools/balance/run.ts';
import { filesUnder } from '../../tools/building-the-site/build.ts';
import { dependencyCruiser } from '../../tools/the-maps-of-the-imports/module-map.ts';
import { pageNames } from '../../tools/the-sites-pages/pages.ts';
import { decide, STOP_LIMIT } from '../../tools/hooks/before-stop.ts';
import {
  BASELINE_FILE,
  compare,
  type Counts,
  ESLINT_SUPPRESSIONS_FILE,
  eslintSuppressions,
  KNOWN_ARCHITECTURE_VIOLATIONS_FILE,
  measure,
  readBaseline,
  theCodeFiles,
  unitNameChecksInEngine,
} from '../../tools/the-ratchet/ratchet.ts';
import { LEVELS } from '../setup/the-test-levels.mts';
import { ALLOWANCE_MS, timeLimitForPropertyRuns, timeLimitForTheWork } from '../lib/time-limits.ts';
import { THE_COVERAGE_RUNS_CEILING_MS } from '../lib/the-coverage-runs-ceiling.mts';
import { testFilesAtOnce } from '../lib/the-test-files-at-once.mts';
import { theLintConfigEslintGivesAFile } from '../lib/the-lint-config-eslint-gives-a-file.ts';
import { gitInThisCheckout } from '../lib/git-in-this-checkout.ts';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (f: string) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const pkg = JSON.parse(read('package.json')) as {
  scripts: Record<string, string>;
  engines?: { node?: string };
  packageManager?: string;
  devDependencies?: Record<string, string>;
};

describe('the compiler', () => {
  const file = ts.readConfigFile(path.join(ROOT, 'tsconfig.json'), (f) => ts.sys.readFile(f));
  const parsed = ts.parseJsonConfigFileContent(file.config, ts.sys, ROOT);
  const o = parsed.options;

  test('every strict flag is on, and none of strict is switched back off', () => {
    expect(parsed.errors).toEqual([]);
    for (const flag of [
      'strict',
      'noUncheckedIndexedAccess',
      'exactOptionalPropertyTypes',
      'noFallthroughCasesInSwitch',
      'noImplicitOverride',
      'noPropertyAccessFromIndexSignature',
    ]) {
      expect(o[flag], flag).toBe(true);
    }
    for (const flag of [
      'noImplicitAny',
      'noImplicitThis',
      'strictNullChecks',
      'strictFunctionTypes',
      'strictBindCallApply',
      'strictPropertyInitialization',
      'useUnknownInCatchVariables',
      'alwaysStrict',
    ]) {
      expect(o[flag], flag).not.toBe(false);
    }
  });

  test("it checks the tests, the tools and the site, with the browser's types", () => {
    // With / between folders on any computer (path.relative gives \ on Windows).
    const files = parsed.fileNames.map((f) => path.relative(ROOT, f).split(path.sep).join('/'));
    for (const f of [
      'tests/static/harness.test.ts',
      'tests/setup/the-test-levels.mts',
      'tools/checking-the-code/check.ts',
      'tools/hooks/after-edit.ts',
      // the architecture rules' configs
      '.dependency-cruiser.mts',
      'knip.ts',
      // the site: every file of src/, and the globals its modules read without importing
      'src/engine/run-turn.ts',
      'src/content/kingdoms-call-data.ts',
      'src/ui/gm/page.ts',
      'src/globals.d.ts',
    ]) {
      expect(files, f).toContain(f);
    }
    expect(files.filter((f) => f.startsWith('src/')).length).toBe(
      filesUnder(path.join(ROOT, 'src')).filter((f) => f.endsWith('.ts')).length,
    );
    expect(o.lib).toEqual(expect.arrayContaining(['lib.es2024.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts']));
  });
});

describe('the lint rules', () => {
  const eslint = new ESLint({ cwd: ROOT });
  // The first config asked for loads eslint.config.js and every plugin; the cases after it only read what is loaded.
  beforeAll(
    () => theLintConfigEslintGivesAFile(eslint, path.join(ROOT, 'tests/static/harness.test.ts')),
    timeLimitForTheWork({ toolRuns: 1 }).timeout,
  );
  const level = (v: Linter.RuleEntry | undefined): number => {
    const s = Array.isArray(v) ? v[0] : v;
    return s === 'error' || s === 2 ? 2 : s === 'warn' || s === 1 ? 1 : 0;
  };
  // What the shared configs ask for, each rule at error (no rule is at warn): ESLint's
  // recommended rules, then typescript-eslint's strictest type-checked set and its stylistic type-checked set. Only
  // eslint-config-prettier may switch one off (formatting is Prettier's), and the one rule the two type-aware sets
  // disagree on: non-nullable-type-assertion-style asks for `x!`, which no-non-null-assertion forbids.
  const setsOf = (configs: Linter.Config[]): Partial<Linter.RulesRecord> => {
    const rules: Partial<Linter.RulesRecord> = {};
    for (const c of configs) Object.assign(rules, c.rules);
    return rules;
  };
  const TYPED = [...tseslint.configs.strictTypeChecked, ...tseslint.configs.stylisticTypeChecked] as Linter.Config[];
  const SITE = [js.configs.recommended, ...tseslint.configs.strict] as Linter.Config[];
  const expected = setsOf([js.configs.recommended, ...TYPED]);
  const typedExpected = setsOf(TYPED);
  const siteExpected = setsOf(SITE);
  const DISAGREE = '@typescript-eslint/non-nullable-type-assertion-style';
  const formatting = new Set(Object.keys(prettier.rules));
  // The rules of a set that a file's config doesn't hold at error (a rule the set itself switches off left out).
  const notAtError = (set: Partial<Linter.RulesRecord>, rules: Partial<Linter.RulesRecord>): string[] =>
    Object.entries(set)
      .filter(([rule, v]) => !formatting.has(rule) && level(v) > 0 && level(rules[rule]) < 2)
      .map(([rule]) => rule);

  test.for([
    'tests/static/harness.test.ts',
    'tools/checking-the-code/check.ts',
    'vitest.config.mts',
    'playwright.config.ts',
    '.dependency-cruiser.mts',
    'knip.ts',
    'tests/browser/x.spec.ts',
    'tests/browser/third-party-requests.spec.ts',
    'tools/the-maps-of-the-imports/module-map.ts',
  ])(
    '%s gets the strict and stylistic type-aware rules, each an error, only the one they disagree on off',
    async (file) => {
      expect(await eslint.isPathIgnored(path.join(ROOT, file))).toBe(false);
      const rules = (await theLintConfigEslintGivesAFile(eslint, path.join(ROOT, file))).rules ?? {};
      expect(notAtError(expected, rules)).toEqual([DISAGREE]);
      expect(level(rules[DISAGREE])).toBe(0);
      expect(level(rules['@typescript-eslint/no-non-null-assertion'])).toBe(2);
      expect(level(rules['@typescript-eslint/switch-exhaustiveness-check'])).toBe(2);
    },
  );

  // The site's modules get no-undef: a file that reads a name it
  // neither imports nor declares (a helper lifted out of resolveTurn that still reads its closure, a missing import)
  // is an error, not a ReferenceError the day it first runs. The engine may read no page's or browser's name.
  const ENGINE_FILES = ['src/engine/run-turn.ts', 'src/engine/turn/context.ts', 'src/views/turn-report.ts'];
  const PAGE_FILES = ['src/ui/gm/turn-shell.ts', 'src/ui/player/map.ts', 'src/ui/gm/hall-of-fame.ts'];
  test.for([...ENGINE_FILES, ...PAGE_FILES])('%s gets no-undef, as a module', async (file) => {
    expect(await eslint.isPathIgnored(path.join(ROOT, file))).toBe(false);
    const config = await theLintConfigEslintGivesAFile(eslint, path.join(ROOT, file));
    expect(level(config.rules?.['no-undef'])).toBe(2);
    const options = config.languageOptions as { sourceType?: string; globals?: Record<string, unknown> };
    expect(options.sourceType).toBe('module');
    const globals = options.globals ?? {};
    const known = (name: string) => name in globals && globals[name] !== 'off';
    const pagesOwn = ['window', 'document', 'KC_CONFIG', 'supabase', 'currentGame', 'currentReport'];
    expect(pagesOwn.filter(known)).toEqual(ENGINE_FILES.includes(file) ? [] : pagesOwn);
  });

  // The site's own tier: ESLint's recommended rules and typescript-eslint's
  // strict set, each an error (what they found when they came in is in ESLint's suppressions), no-undef, no type
  // assertion and no non-null assertion (claims the compiler takes on trust), and the
  // type-aware sets too, each an error, the one they disagree on off. Every file of src/
  // is read, and a new one (planted-new-file.ts, not on disk) gets them too: the config names src/ by its pattern, with
  // no list of files kept.
  const NO_ASSERTIONS = '@typescript-eslint/consistent-type-assertions';
  const NO_NON_NULL = '@typescript-eslint/no-non-null-assertion';
  const BAN_TS_COMMENT = '@typescript-eslint/ban-ts-comment';
  const optionsOf = (v: Linter.RuleEntry | undefined): unknown[] => (Array.isArray(v) ? v.slice(1) : []);
  // Code planted to show a rule's finding is linted in place of a file of the folder, not at a path of its own: every
  // file of src/ is read with its types, and a path that isn't on disk can't be (ESLint's parsing error, fatal, which
  // each check below refuses, so a check that finds nothing can't pass on a file that wasn't read).
  const IN_PLACE_OF = {
    engine: 'src/engine/graves.ts',
    engineTurn: 'src/engine/turn/intrusion-warnings.ts',
    views: 'src/views/the-statistics-of-the-turn.ts',
    gmPage: 'src/ui/gm/start.ts',
  } as const;
  const fatalOf = (result: ESLint.LintResult | undefined): string[] =>
    (result?.messages ?? []).filter((m) => m.fatal === true).map((m) => m.message);
  const srcFiles = filesUnder(path.join(ROOT, 'src'))
    .filter((f) => f.endsWith('.ts'))
    .map((f) => 'src/' + f);
  // Lint refuses the comment that switches TypeScript's check off, with its reason
  // given or not, in src/ as in tests/ and tools/ (ban-ts-comment, as the strict sets set it): planted as the first
  // line of a file of each, it is an error on that line. So no file is left unchecked, and no count of the line is
  // kept. ESLint builds the program first: over 4 s on CI.
  test.for([
    'src/engine/clock.ts',
    'src/ui/gm/start.ts',
    'tests/lib/time-limits.ts',
    'tools/checking-the-code/check.ts',
  ])('%s: a planted ts-nocheck line is an error', timeLimitForTheWork({ typeScriptPrograms: 1 }), async (file) => {
    for (const line of [
      '// @ts-' + 'nocheck: planted, with a reason of more than ten letters',
      '// @ts-' + 'nocheck',
    ]) {
      const [result] = await eslint.lintText(line + '\n' + read(file), { filePath: path.join(ROOT, file) });
      const found = (result?.messages ?? []).filter((m) => m.ruleId === BAN_TS_COMMENT);
      expect(
        found.map((m) => `${String(m.line)} ${String(m.severity)}`),
        line,
      ).toEqual(['1 2']);
    }
  });
  // An import of types alone written `import { type X } from …` is an error in a file of src/ (B-31's sweep): under
  // verbatimModuleSyntax the build keeps it as a bare import, which runs the file, though dependency-cruiser reads it as
  // type-only. Written `import type { X } from …`, it isn't. ESLint builds the program first: over 4 s on CI.
  test.for(['src/engine/clock.ts', 'src/ui/gm/start.ts'])(
    '%s: a planted import of types alone in braces is an error',
    timeLimitForTheWork({ typeScriptPrograms: 1 }),
    async (file) => {
      const from =
        "'" +
        path
          .relative(path.dirname(file), 'src/content/the-economys-rules-their-keys-names-and-numbers.ts')
          .replaceAll('\\', '/') +
        "'";
      const found = async (line: string) => {
        const [result] = await eslint.lintText(line + '\n' + read(file), { filePath: path.join(ROOT, file) });
        expect(fatalOf(result)).toEqual([]);
        return (result?.messages ?? [])
          .filter((m) => m.ruleId === '@typescript-eslint/no-import-type-side-effects')
          .map((m) => `${String(m.line)} ${String(m.severity)}`);
      };
      expect(await found(`import { type TheEconomysRuleSlug } from ${from};`)).toEqual(['1 2']);
      expect(await found(`import type { TheEconomysRuleSlug } from ${from};`)).toEqual([]);
    },
  );
  // A planted finding of a type-aware rule (a `||` that should be `??`: it needs the value's type) is an error in a file
  // of src/. ESLint builds the program first: over 4 s on CI.
  test.for(['src/engine/clock.ts'])(
    '%s: a planted type-aware finding is an error',
    timeLimitForTheWork({ typeScriptPrograms: 1 }),
    async (file) => {
      const code = read(file) + '\nexport const planted = (x: string | undefined) => x || "a";\n';
      const [result] = await eslint.lintText(code, { filePath: path.join(ROOT, file) });
      const found = (result?.messages ?? []).filter((m) => m.ruleId === '@typescript-eslint/prefer-nullish-coalescing');
      expect(found.map((m) => m.severity)).toEqual([2]);
    },
  );
  // A Set read as a list (`.includes`) or a list read as a Set (`.has`) is refused in src/ (B-31's sweep): the
  // compiler refuses each on a typed value, planted in a file
  // of src/ and compiled with tsconfig.json's settings; and lint refuses each call on a value of no type (JSON.parse's).
  test(
    'a Set read as a list, or a list read as a Set, is refused in src/',
    timeLimitForTheWork({ typeScriptPrograms: 2 }),
    async () => {
      const file = 'src/engine/clock.ts';
      const where = path.join(ROOT, file);
      const parsed = ts.getParsedCommandLineOfConfigFile(
        path.join(ROOT, 'tsconfig.json'),
        {},
        { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => undefined },
      );
      if (!parsed) throw new Error("tsconfig.json can't be read");
      const host = ts.createCompilerHost(parsed.options);
      const readIt = host.getSourceFile.bind(host);
      const planted = `${read(file)}\nexport const planted = (s: Set<string>, a: string[]) => [s.includes('x'), a.has('x')];\n`;
      host.getSourceFile = (name, language, ...rest) =>
        path.resolve(name) === where ? ts.createSourceFile(name, planted, language) : readIt(name, language, ...rest);
      const program = ts.createProgram([where], parsed.options, host);
      const refused = ts
        .getPreEmitDiagnostics(program, program.getSourceFile(where))
        .map((d) =>
          /Property '(\w+)' does not exist on type '([^']+)'/.exec(ts.flattenDiagnosticMessageText(d.messageText, ' ')),
        )
        .map((m) => (m ? `${m[1] ?? ''} on ${m[2] ?? ''}` : 'another error'));
      expect(refused).toEqual(['includes on Set<string>', 'has on string[]']);
      const untyped = "\nexport const plantedToo = (text: string): boolean => JSON.parse(text).has('x');\n";
      const [result] = await eslint.lintText(read(file) + untyped, { filePath: where });
      expect(
        (result?.messages ?? []).filter((m) => m.ruleId === '@typescript-eslint/no-unsafe-call').map((m) => m.severity),
      ).toEqual([2]);
    },
  );
  const GENERATED_TYPES_FORMS = [
    '@typescript-eslint/no-redundant-type-constituents',
    '@typescript-eslint/consistent-indexed-object-style',
    '@typescript-eslint/consistent-type-definitions',
  ];
  test(
    "every file of src/ gets the site's rules and the type-aware ones, each an error, a new file too",
    timeLimitForTheWork({ toolRuns: 1 }),
    async () => {
      const wrong: string[] = [];
      for (const file of [...srcFiles, 'src/ui/gm/planted-new-file.ts']) {
        expect(await eslint.isPathIgnored(path.join(ROOT, file)), file).toBe(false);
        const config = await theLintConfigEslintGivesAFile(eslint, path.join(ROOT, file));
        const rules = config.rules ?? {};
        // globals.d.ts may write `declare var` (TypeScript's form for a global: eslint.config.js); the generated
        // database types keep the generator's forms (eslint.config.js: three style rules off there)
        const allowedOff = [
          ...(file === 'src/globals.d.ts' ? ['no-var'] : []),
          ...(file === 'src/db/database.types.ts' ? GENERATED_TYPES_FORMS : []),
          DISAGREE,
        ];
        const off = notAtError({ ...siteExpected, ...typedExpected }, rules);
        if (off.join() !== allowedOff.join()) wrong.push(`${file}: not errors: ${off.join(', ')}`);
        if (level(rules['no-undef']) !== 2) wrong.push(`${file}: no-undef`);
        // ban-ts-comment as the strict sets set it (above: it refuses the ts-nocheck line)
        if (
          JSON.stringify(optionsOf(rules[BAN_TS_COMMENT])) !== JSON.stringify(optionsOf(typedExpected[BAN_TS_COMMENT]))
        )
          wrong.push(`${file}: ${BAN_TS_COMMENT}`);
        if (level(rules[NO_NON_NULL]) !== 2) wrong.push(`${file}: ${NO_NON_NULL}`);
        // no type assertion at all, in every file
        const assertions = rules[NO_ASSERTIONS];
        if (
          level(assertions) !== 2 ||
          JSON.stringify(Array.isArray(assertions) ? assertions[1] : undefined) !== '{"assertionStyle":"never"}'
        )
          wrong.push(`${file}: ${NO_ASSERTIONS}`);
        const parserOptions = (config.languageOptions as { parserOptions?: Record<string, unknown> } | undefined)
          ?.parserOptions;
        const typeAware = (parserOptions?.['projectService'] ?? parserOptions?.['project'] ?? null) !== null;
        if (!typeAware) wrong.push(`${file}: not type-aware`);
      }
      expect(wrong).toEqual([]);
    },
  );

  // A type assertion or a non-null assertion planted in an engine file and in a page's: each an error. `as
  // const` is no claim (it narrows a literal), so it stays. (Not src/ui/player/map.ts, whose reviewed exception to the
  // HTML rule would match nothing in the planted text.)
  test.for(['src/engine/turn/context.ts', 'src/ui/player/report.ts'])(
    '%s: a planted `as` and `!` are errors, `as const` is not',
    async (file) => {
      const code = [
        'export const n = (x: unknown) => x as number;',
        'export const m = (x: number | undefined) => x!;',
        "export const k = ['a'] as const;",
        '',
      ].join('\n');
      const [result] = await eslint.lintText(code, { filePath: path.join(ROOT, file) });
      const errors = (result?.messages ?? [])
        .filter((m) => m.severity === 2)
        .map((m) => `${String(m.line)} ${m.ruleId ?? ''}`);
      expect(errors).toEqual([`1 ${NO_ASSERTIONS}`, `2 ${NO_NON_NULL}`]);
    },
  );

  // The engine's purity: src/engine/, src/views/, src/content/, src/shared/ and src/schemas/
  // may read none of these names, each refused by no-restricted-globals, but in the three reviewed exceptions, each one
  // name of one file; the rest of src/ but src/db/ may not read supabase (the client's global: only src/db/ talks to
  // the database); src/db/ is free of it. Read from every file of src/, so a new folder or file can't slip by.
  const PURE_FOLDERS = /^src\/(engine|views|content|shared|schemas)\//;
  const NOT_IN_THE_ENGINE = [
    'window',
    'document',
    'localStorage',
    'sessionStorage',
    'fetch',
    'navigator',
    'location',
    'crypto',
    'setTimeout',
    'setInterval',
    'globalThis',
    'Date',
    'supabase',
    'sb',
  ];
  const PURITY_EXCEPTIONS: Record<string, string> = {
    'src/engine/bots/economy.ts': 'window',
    'src/engine/rng.ts': 'crypto',
    'src/engine/clock.ts': 'Date',
  };
  const restrictedNames = (entry: Linter.RuleEntry | undefined): string[] =>
    level(entry) === 2 && Array.isArray(entry)
      ? entry.slice(1).map((o) => (typeof o === 'string' ? o : (o as { name: string }).name))
      : [];
  test(
    'the engine reads no page, browser, timer, clock or database name, but the three reviewed exceptions',
    timeLimitForTheWork({ toolRuns: 1 }),
    async () => {
      const wrong: string[] = [];
      for (const file of srcFiles) {
        const rules = (await theLintConfigEslintGivesAFile(eslint, path.join(ROOT, file))).rules ?? {};
        const names = restrictedNames(rules['no-restricted-globals']);
        const except = PURITY_EXCEPTIONS[file];
        const expected = PURE_FOLDERS.test(file)
          ? NOT_IN_THE_ENGINE.filter((n) => n !== except)
          : file.startsWith('src/db/')
            ? []
            : ['supabase'];
        if (names.join() !== expected.join()) wrong.push(`${file}: ${names.join(', ')}`);
      }
      expect(wrong).toEqual([]);
      for (const file of Object.keys(PURITY_EXCEPTIONS)) expect(srcFiles, file).toContain(file);
    },
  );

  // The dice come from kcRng(): Math.random, refused in every file of src/ but
  // src/engine/rng.ts and in the classic scripts (public/'s two; the templates' are
  // the-templates-scripts-pass-the-sites-lint-rules.test.ts's), through Math or through any object's Math. And the
  // project's own rules (tools/eslint-rules/) on the same files, each an error.
  const KC_RULES = [
    'kc/big-tables-and-profiles-are-read-by-named-columns',
    'kc/html-is-built-only-through-kc-html',
    'kc/no-random-or-argument-less-sort-comparator',
  ];
  test(
    "Math.random is refused everywhere but rng.ts, and the project's own rules run on src/ and public/",
    timeLimitForTheWork({ toolRuns: 1 }),
    async () => {
      const publicScripts = fs
        .readdirSync(path.join(ROOT, 'public'))
        .filter((f) => f.endsWith('.js'))
        .map((f) => 'public/' + f);
      expect(publicScripts).toEqual(['public/kc-config.js', 'public/kc-staging-footer.js']);
      const wrong: string[] = [];
      for (const file of [...srcFiles, ...publicScripts]) {
        expect(await eslint.isPathIgnored(path.join(ROOT, file)), file).toBe(false);
        const rules = (await theLintConfigEslintGivesAFile(eslint, path.join(ROOT, file))).rules ?? {};
        const dice = file !== 'src/engine/rng.ts';
        if ((level(rules['no-restricted-properties']) === 2) !== dice) wrong.push(`${file}: no-restricted-properties`);
        if ((level(rules['no-restricted-syntax']) === 2) !== dice) wrong.push(`${file}: no-restricted-syntax`);
        for (const rule of KC_RULES) if (level(rules[rule]) !== 2) wrong.push(`${file}: ${rule}`);
      }
      expect(wrong).toEqual([]);
    },
  );

  // kc/narrative-lines-go-through-emit: every line of the turn enters the GM's log through
  // emit, in the events file. It runs, in full and with no options, on every file of the engine and the views but the
  // events file, and nowhere else. A planted
  // line of each kind is refused exactly there.
  const EVENTS_FILE = 'src/engine/turn/events-and-their-audiences.ts';
  test(
    'the rule that lines go through emit runs, in full, in all of the engine and the views but the events file',
    timeLimitForTheWork({ toolRuns: 1 }),
    async () => {
      const wrong: string[] = [];
      for (const file of srcFiles) {
        const rules = (await theLintConfigEslintGivesAFile(eslint, path.join(ROOT, file))).rules ?? {};
        const entry = rules['kc/narrative-lines-go-through-emit'];
        const options: unknown[] = Array.isArray(entry) ? entry.slice(1) : [];
        const runs = /^src\/(engine|views)\//.test(file) && file !== EVENTS_FILE;
        const expected = runs ? 'in full' : 'off';
        const found =
          level(entry) !== 2 ? 'off' : options.length ? `with options ${JSON.stringify(options)}` : 'in full';
        if (found !== expected) wrong.push(`${file}: ${found}, not ${expected}`);
      }
      expect(wrong).toEqual([]);
      const planted = [
        'export function planted(turnContext: any, narrative: any, log: any) {',
        '  turnContext.turnLog.push(1);',
        "  log('system', 'a line');",
        "  narrative.push('a line');",
        "  emit(turnContext, { type: 'system', text: 'a line', audience: {} });",
        "  return { text: 'a line', onlyPlayer: 1 };",
        '}',
      ].join('\n');
      // planted in place of a file of each folder (above: a path not on disk can't be read with its types)
      const refused = async (file: string) => {
        const [result] = await eslint.lintText(planted, { filePath: path.join(ROOT, file) });
        expect(fatalOf(result), file).toEqual([]);
        return (result?.messages ?? [])
          .filter((m) => m.ruleId === 'kc/narrative-lines-go-through-emit')
          .map((m) => m.line);
      };
      expect(await refused(IN_PLACE_OF.engineTurn)).toEqual([2, 3, 4, 5, 6]);
      expect(await refused(IN_PLACE_OF.views)).toEqual([2, 3, 4, 5, 6]);
      expect(await refused('src/engine/battle/fortune.ts')).toEqual([2, 3, 4, 5, 6]);
      expect(await refused('src/engine/personal-combat/duels-and-character-encounters.ts')).toEqual([2, 3, 4, 5, 6]);
      expect(await refused('src/engine/orders/the-facts-the-order-dispatchs-lines-record.ts')).toEqual([2, 3, 4, 5, 6]);
      expect(await refused('src/engine/heroes/the-facts-a-heros-experience-lines-record.ts')).toEqual([2, 3, 4, 5, 6]);
      expect(await refused(IN_PLACE_OF.engine)).toEqual([2, 3, 4, 5, 6]);
      expect(await refused(EVENTS_FILE)).toEqual([]);
      expect(await refused(IN_PLACE_OF.gmPage)).toEqual([]);
    },
  );

  // kc/the-views-read-the-turns-log-only-in-the-gate-and-the-words-pass: in the views, the turn's lines are read
  // only by the gate that says which lines each realm reads, and by the words pass. It runs, with no options, on every
  // file of the views but those two, and on the realm's view (in src/engine/sight/), and nowhere else. A
  // planted read is refused exactly there.
  const THE_REALMS_VIEW = 'src/engine/sight/what-each-realm-may-see-of-the-world.ts';
  const THE_GATE = 'src/views/the-gate-that-says-which-lines-of-the-turn-each-realm-reads-and-how-each-reaches-it.ts';
  const THE_WORDS_PASS = 'src/views/prose/the-words-of-each-line.ts';
  test(
    "the rule that the views read the turn's log only in the gate runs in all of the views but the gate and the words pass",
    timeLimitForTheWork({ toolRuns: 1 }),
    async () => {
      const wrong: string[] = [];
      for (const file of srcFiles) {
        const rules = (await theLintConfigEslintGivesAFile(eslint, path.join(ROOT, file))).rules ?? {};
        const entry = rules['kc/the-views-read-the-turns-log-only-in-the-gate-and-the-words-pass'];
        const options: unknown[] = Array.isArray(entry) ? entry.slice(1) : [];
        const runs =
          (file.startsWith('src/views/') || file === THE_REALMS_VIEW) && file !== THE_GATE && file !== THE_WORDS_PASS;
        const expected = runs ? 'in full' : 'off';
        const found =
          level(entry) !== 2 ? 'off' : options.length ? `with options ${JSON.stringify(options)}` : 'in full';
        if (found !== expected) wrong.push(`${file}: ${found}, not ${expected}`);
      }
      expect(wrong).toEqual([]);
      const planted = [
        'export function planted(turnLog: unknown[], built: { gmLog: unknown[] }) {',
        '  return [turnLog.length, built.gmLog[0]];',
        '}',
      ].join('\n');
      const refused = async (file: string) => {
        const [result] = await eslint.lintText(planted, { filePath: path.join(ROOT, file) });
        expect(fatalOf(result), file).toEqual([]);
        return (result?.messages ?? [])
          .filter((m) => m.ruleId === 'kc/the-views-read-the-turns-log-only-in-the-gate-and-the-words-pass')
          .map((m) => m.line);
      };
      expect(await refused(IN_PLACE_OF.views)).toEqual([2, 2]);
      expect(await refused('src/views/every-realms-report-and-the-lines-each-realm-reads.ts')).toEqual([2, 2]);
      expect(await refused(THE_REALMS_VIEW)).toEqual([2, 2]);
      expect(await refused(THE_GATE)).toEqual([]);
      expect(await refused(THE_WORDS_PASS)).toEqual([]);
      expect(await refused(IN_PLACE_OF.engine)).toEqual([]);
      expect(await refused(IN_PLACE_OF.gmPage)).toEqual([]);
    },
  );

  // kc/html-is-built-only-through-kc-html's reviewed exceptions (eslint.config.js's HTML_EXCEPTIONS): the rule refuses
  // one that matches nothing in its file, but only as it lints that file, so each must name a file of src/ or public/
  // that ESLint lints, with its reason.
  test('each reviewed exception to the HTML rule names a file ESLint lints, with its reason', async () => {
    const config = await theLintConfigEslintGivesAFile(eslint, path.join(ROOT, 'src/ui/gm/start.ts'));
    const [, options] = z
      .tuple([
        z.literal(2),
        z.object({ exceptions: z.array(z.object({ file: z.string(), reason: z.string().min(1) }).loose()) }),
      ])
      .parse(config.rules?.['kc/html-is-built-only-through-kc-html']);
    expect(options.exceptions.length).toBeGreaterThan(0);
    for (const { file } of options.exceptions) {
      expect(fs.existsSync(path.join(ROOT, file)), file).toBe(true);
      expect(await eslint.isPathIgnored(path.join(ROOT, file)), file).toBe(false);
      expect(/^(src|public)\//.test(file), file).toBe(true);
    }
  });

  // dice-and-clock's cases (the static test these rules replaced), planted as code ESLint lints in place: each red one
  // is still found, at its line, and the quiet ones (comments, strings, a property named Date, the dice and the clock
  // themselves) are not.
  const RESTRICTED = new Set(['no-restricted-globals', 'no-restricted-properties', 'no-restricted-syntax']);
  const restrictedFindings = async (file: string, code: string): Promise<string[]> => {
    const [result] = await eslint.lintText(code, { filePath: path.join(ROOT, file) });
    expect(fatalOf(result), file).toEqual([]);
    return (result?.messages ?? [])
      .filter((m) => m.severity === 2 && RESTRICTED.has(m.ruleId ?? ''))
      .map((m) => `${String(m.line)} ${m.ruleId ?? ''}`);
  };
  test.for([
    [IN_PLACE_OF.engine, 'export function f() {\n  return Math.random();\n}\n', ['2 no-restricted-properties']],
    [IN_PLACE_OF.engine, 'export const t =\n  new Date().toISOString();\n', ['2 no-restricted-globals']],
    [IN_PLACE_OF.views, 'export const id = `m_${String(Date.now())}`;\n', ['1 no-restricted-globals']],
    [
      IN_PLACE_OF.engine,
      "export const r = Math['random'];\nexport const g = window.Math.random;\n",
      ['1 no-restricted-properties', '2 no-restricted-globals', '2 no-restricted-syntax'],
    ],
    [
      IN_PLACE_OF.gmPage,
      "export const g = window.Math.random;\nexport const h = globalThis.Math['random'];\n",
      ['1 no-restricted-syntax', '2 no-restricted-syntax'],
    ],
    [
      IN_PLACE_OF.engine,
      'export const shuffle = (a: unknown[], rnd = Math.random) => [a, rnd];\n',
      ['1 no-restricted-properties'],
    ],
    [
      IN_PLACE_OF.gmPage,
      'export const tab = Math.random();\nexport const t = new Date();\n',
      ['1 no-restricted-properties'],
    ],
    ['public/x.js', 'var tab = Math.random();\n', ['1 no-restricted-properties']],
    [
      IN_PLACE_OF.engine,
      [
        '// dice = Math.random()*range, read at new Date()',
        '/* Math.random */',
        "export const s = 'Math.random and Date';",
        'export const o = { Date: 1 };',
        'export const d = o.Date;',
        'export const r = kcRng(), t = kcClock();',
        '',
      ].join('\n'),
      [],
    ],
    ['src/engine/rng.ts', 'export const r = Math.random();\n', []],
    ['src/engine/clock.ts', 'export const t = Date.now();\n', []],
  ] as const)(
    '%s: planted %j finds %j',
    timeLimitForTheWork({ typeScriptPrograms: 1 }),
    async ([file, code, expected]) => {
      expect(await restrictedFindings(file, code)).toEqual(expected);
    },
  );
  // ESLint builds the file's program for each of the two texts.
  test(
    'a Math.random() and a new Date() planted in the real run-turn.ts are found',
    timeLimitForTheWork({ typeScriptPrograms: 2 }),
    async () => {
      const file = 'src/engine/run-turn.ts';
      const real = read(file);
      const before = await restrictedFindings(file, real);
      const planted = await restrictedFindings(file, real + '\nexport const _x = Math.random(), _t = new Date();\n');
      const line = String(real.split('\n').length + 1);
      expect(before).toEqual([]);
      expect(planted).toEqual([`${line} no-restricted-properties`, `${line} no-restricted-globals`]);
    },
  );
  // Each name the engine may not read, planted in an engine file: refused. In each exception's own file its one name
  // passes and another is still refused (the test above pins each file's whole list).
  test.for(NOT_IN_THE_ENGINE)('typeof %s planted in the engine is refused', async (name) => {
    expect(await restrictedFindings(IN_PLACE_OF.engine, `export const planted = typeof ${name};\n`)).toEqual([
      '1 no-restricted-globals',
    ]);
  });
  // Two of the three are files TypeScript checks, so ESLint builds their program first: up to several seconds on CI.
  test.for(Object.entries(PURITY_EXCEPTIONS))(
    '%s may read %s, and nothing else the engine may not',
    timeLimitForTheWork({ typeScriptPrograms: 2 }),
    async ([file, except]) => {
      expect(await restrictedFindings(file, `export const planted = typeof ${except};\n`)).toEqual([]);
      expect(await restrictedFindings(file, 'export const planted = typeof document;\n')).toEqual([
        '1 no-restricted-globals',
      ]);
    },
  );

  // No list of files lets a type assertion through (eslint.config.js holds no TYPE_ASSERTIONS_KEPT): an `as` planted in
  // any of three files of src/engine/rules-on-plain-values/ is refused, as everywhere in src/ (the test above holds the
  // rule at error in every file). ESLint builds each file's program first.
  test('no list of files lets a type assertion through', () => {
    expect(read('eslint.config.js')).not.toMatch(/TYPE_ASSERTIONS_KEPT/);
  });
  test.for([
    'src/engine/rules-on-plain-values/items-slots-races-and-who-may-use-them.ts',
    'src/engine/rules-on-plain-values/skills-in-order-and-a-heros-fame-in-words.ts',
    'src/engine/rules-on-plain-values/unit-types-and-base-strength.ts',
  ])('%s: a planted type assertion is refused', timeLimitForTheWork({ typeScriptPrograms: 1 }), async (file) => {
    const code = read(file) + '\nexport const planted = (x: unknown) => x as string;\n';
    const [result] = await eslint.lintText(code, { filePath: path.join(ROOT, file) });
    const found = (result?.messages ?? []).filter((m) => m.ruleId === NO_ASSERTIONS);
    expect(found.map((m) => `${String(m.line)} ${String(m.severity)}`)).toEqual([
      `${String(code.split('\n').length - 1)} 2`,
    ]);
  });

  test('a focused or skipped test is an error', async () => {
    const rules = (await theLintConfigEslintGivesAFile(eslint, path.join(ROOT, 'tests/static/x.test.ts'))).rules;
    expect(level(rules?.['vitest/no-focused-tests'])).toBe(2);
    expect(level(rules?.['vitest/no-disabled-tests'])).toBe(2);
  });

  // A test's time limit (tests/lib/time-limits.ts) can't be loosened into a retry or a repeat: one written in a test's
  // options, a describe's, a helper's or a spec's, by name or by assignment, is an error in every test file; a limit
  // alone and the setup file that reads a test's retry to fail it are not. ESLint builds the tests' program first.
  const retryFindings = async (file: string, code: string): Promise<string[]> => {
    const real = read(file);
    const line = real.split('\n').length;
    const [result] = await eslint.lintText(`${real}\n${code}\n`, { filePath: path.join(ROOT, file) });
    return (result?.messages ?? [])
      .filter((m) => m.severity === 2 && m.ruleId === 'no-restricted-syntax')
      .map((m) => `${m.line === line + 1 ? 'the planted line' : String(m.line)}: ${m.message.split(':')[0] ?? ''}`);
  };
  const REFUSED = ['the planted line: A test passes the first time or fails'];
  test.for([
    ['tests/unit/combat-properties.test.ts', "test('planted', { ...LIMIT, retry: 2 }, () => undefined);", REFUSED],
    ['tests/unit/combat-properties.test.ts', "test('planted', { repeats: 3 }, () => undefined);", REFUSED],
    ['tests/unit/combat-properties.test.ts', "describe('planted', { 'retry': 1 }, () => undefined);", REFUSED],
    [
      'tests/lib/time-limits.ts',
      'export const planted = () => ({ ...timeLimitForTheWork({ siteBuilds: 1 }), retry: 3 });',
      REFUSED,
    ],
    ['tests/lib/time-limits.ts', 'export const planted = (o: { retry?: number }) => (o.retry = 3);', REFUSED],
    ['tests/browser/dispatches-badge.spec.ts', 'test.describe.configure({ retries: 2 });', REFUSED],
    [
      'tests/unit/combat-properties.test.ts',
      "test('planted', timeLimitForPropertyRuns(RUNS, 2.5), () => undefined);",
      [],
    ],
    ['tests/setup/each.ts', '', []],
  ] as const)(
    '%s: planted %j finds %j',
    timeLimitForTheWork({ typeScriptPrograms: 1 }),
    async ([file, code, expected]) => {
      expect(await retryFindings(file, code)).toEqual(expected);
    },
  );

  // Playwright's recommended rules at full strength in every spec, and a focused or skipped spec, or a fixed wait, an
  // error. One spec may wait for the network to go quiet: that is its check (eslint.config.js).
  test.for([
    ['tests/browser/x.spec.ts', []],
    ['tests/browser/third-party-requests.spec.ts', ['playwright/no-networkidle']],
  ] as const)('%s: a focused or skipped spec, or a fixed wait, is an error', async ([file, allowedOff]) => {
    const rules = (await theLintConfigEslintGivesAFile(eslint, path.join(ROOT, file))).rules ?? {};
    for (const rule of ['playwright/no-focused-test', 'playwright/no-skipped-test', 'playwright/no-wait-for-timeout']) {
      expect(level(rules[rule]), rule).toBe(2);
    }
    const weaker = Object.entries(playwright.configs['flat/recommended'].rules ?? {})
      .filter(([rule, v]) => level(rules[rule]) < level(v))
      .map(([rule]) => rule);
    expect(weaker).toEqual(allowedOff);
    // and each at error, as every rule is (below)
    expect(notAtError(playwright.configs['flat/recommended'].rules ?? {}, rules)).toEqual(allowedOff);
  });

  // The tests' helpers wait for the page's own signal too: a fixed wait planted in the screen tours' file or in a spec
  // is refused whatever the page is called (the plugin's own rule knows it only as `page`). Each file's program is built.
  test.for(['tests/lib/screens.ts', 'tests/browser/started.ts'])(
    '%s: a planted fixed wait is an error',
    timeLimitForTheWork({ typeScriptPrograms: 1 }),
    async (file) => {
      const code = `${read(file)}\nexport const planted = (p: Page) => p.waitForTimeout(300);\n`;
      const [result] = await eslint.lintText(code, { filePath: path.join(ROOT, file) });
      expect(fatalOf(result), file).toEqual([]);
      const refused = (result?.messages ?? []).filter((m) => m.ruleId === 'no-restricted-properties');
      expect(refused.map((m) => [m.severity, m.line])).toEqual([[2, code.split('\n').length - 1]]);
    },
  );

  // No rule is at warn: a warning passes the lint run, so every finding is an error, held
  // only in ESLint's suppressions. Read from every file ESLint lints.
  test('no rule is at warn, in any file ESLint lints', timeLimitForTheWork({ toolRuns: 1 }), async () => {
    const linted = gitInThisCheckout(ROOT, ['ls-files', '-z', '--cached', '--others', '--exclude-standard'])
      .split('\0')
      .filter((f) => (/\.(ts|mts)$/.test(f) || /^public\/[^/]+\.js$/.test(f)) && fs.existsSync(path.join(ROOT, f)));
    expect(linted.length).toBeGreaterThan(300);
    const warned: string[] = [];
    for (const file of linted) {
      if (await eslint.isPathIgnored(path.join(ROOT, file))) continue;
      const rules = (await theLintConfigEslintGivesAFile(eslint, path.join(ROOT, file))).rules ?? {};
      for (const [rule, v] of Object.entries(rules)) if (level(v) === 1) warned.push(`${file}: ${rule}`);
    }
    expect(warned).toEqual([]);
  });
});

// ESLint's bulk suppressions: what the rules found when they came in, per file and
// rule with a count, in the file ESLint's command line reads by default (npm run lint, npm run check, the edit hook)
// and the ratchet counts (eslintSuppressions). The list is empty, so what it does is shown here on a finding planted in
// a real file (a rule given on the command line, which the file breaks once), with the list written to a temporary
// file: a finding the list doesn't hold fails (exit 1), as a new one would; a list that holds more than the file has
// fails too (exit 2), as a fixed finding left in it would, until `npx eslint --prune-suppressions`.
describe("ESLint's suppressions", () => {
  const list = JSON.parse(read(ESLINT_SUPPRESSIONS_FILE)) as Record<string, Record<string, { count: number }>>;

  test('the list is the one ESLint reads by default, and the ratchet counts it', () => {
    expect(ESLINT_SUPPRESSIONS_FILE).toBe('eslint-suppressions.json');
    expect(pkg.scripts['lint']).toBe('eslint --concurrency=auto .');
    const sum = Object.values(list)
      .flatMap((rules) => Object.values(rules))
      .reduce((n, e) => n + e.count, 0);
    expect(eslintSuppressions()).toBe(sum);
    expect(readBaseline()['eslintSuppressions']).toBeDefined();
    // Nothing lints with another list, writes to it, or lets a stale entry through.
    const weak = /--suppress|--prune-suppressions|--pass-on-unpruned-suppressions/;
    for (const f of [
      'package.json',
      'tools/checking-the-code/check.ts',
      'tools/hooks/after-edit.ts',
      '.github/workflows/ci.yml',
    ])
      expect(read(f), f).not.toMatch(weak);
  });

  test(
    'a finding the list lacks fails, and so does an entry the file no longer holds',
    timeLimitForTheWork({ toolRuns: 3 }),
    async () => {
      // the rule refuses a file's whole program, so any file breaks it exactly once
      const file = 'src/engine/clock.ts';
      const rule = 'no-restricted-syntax';
      const planted = JSON.stringify({ [rule]: ['error', 'Program'] });
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-suppressions-'));
      const exitOf = (name: string, suppressions: unknown) =>
        new Promise<number>((resolve) => {
          const at = path.join(dir, name);
          fs.writeFileSync(at, JSON.stringify(suppressions));
          const eslint = packageProgram(ROOT, 'eslint', 'eslint', [
            '--rule',
            planted,
            '--suppressions-location',
            at,
            file,
          ]);
          execFile(eslint.file, eslint.args, { cwd: ROOT }, (e) => {
            resolve(e ? Number((e as { code?: unknown }).code) : 0);
          });
        });
      const [asListed, findingNotListed, oneMoreThanHeld] = await Promise.all([
        exitOf('as-listed.json', { [file]: { [rule]: { count: 1 } } }),
        exitOf('finding-not-listed.json', {}),
        exitOf('one-more.json', { [file]: { [rule]: { count: 2 } } }),
      ]);
      fs.rmSync(dir, { recursive: true, force: true });
      expect({ asListed, findingNotListed, oneMoreThanHeld }).toEqual({
        asListed: 0,
        findingNotListed: 1,
        oneMoreThanHeld: 2,
      });
    },
  );
});

describe('the test run', () => {
  const t = config.test ?? {};

  test('no retries, no .only, and the run checks itself', () => {
    expect(t.retry).toBe(0);
    expect(t.allowOnly).toBe(false);
    expect(t.setupFiles).toContain('tests/setup/each.ts');
    expect(t.globalSetup).toContain('tests/setup/global.ts');
    expect(t.reporters).toContain('./tests/setup/reporter.ts');
    expect(t.env).toMatchObject({ TZ: 'UTC', LANG: 'en_US.UTF-8', LC_ALL: 'en_US.UTF-8' });
    for (const flag of ['--retry', '--allowOnly', '--allow-only', '--bail']) {
      expect(pkg.scripts['test'], flag).not.toContain(flag);
    }
  });

  // The test files run at once are the choice of tests/lib/the-test-files-at-once.mts for this computer (two
  // fewer than the cores, from 2 up to 8, 3 at most on Windows; its counts: tests/unit/npm-test-runs-two-fewer-files-
  // than-the-cores-at-once-and-three-at-most-on-windows.test.ts). KC_JOBS sets the count (KC_JOBS=1: one file, and one
  // script within it, at a time).
  test('its files run as many at once as the choice gives for this computer, and KC_JOBS sets how many', () => {
    const cores = os.availableParallelism();
    const jobs = Number(process.env['KC_JOBS']) || cores;
    const files = testFilesAtOnce({ cores, platform: process.platform, kcJobs: process.env['KC_JOBS'] });
    expect(t.maxWorkers).toBe(files);
    expect(t.maxConcurrency).toBe(jobs);
  });

  // The db project (the access layer's tests) alone adds two: its own setup beside the run's (the local
  // Supabase's address and keys), and one file at a time (a database has one Overlord).
  test('no project changes those settings', () => {
    for (const p of t.projects ?? []) {
      expect(typeof p).toBe('object');
      const test = typeof p === 'object' && 'test' in p ? (p.test ?? {}) : {};
      const keys = Object.keys(test).filter((k) => !['name', 'include'].includes(k));
      const theDbProjects = [['globalSetup', 'fileParallelism'], ['tests/setup/the-local-supabase.ts'], false];
      expect(test.name === 'db' ? [keys, test.globalSetup, test.fileParallelism] : keys).toEqual(
        test.name === 'db' ? theDbProjects : [],
      );
    }
    expect((t.projects ?? []).filter((p) => typeof p === 'object' && 'test' in p && p.test.name === 'db')).toHaveLength(
      1,
    );
  });

  // The coverage limits, for src/engine, src/views and src/shared, each a whole percent of every measure, set
  // only in this file (Vitest never rewrites them: no autoUpdate), and left out only in a half of a run (--shard),
  // whose coverage is joined and checked in CI's job after the halves. Coverage is off in npm test.
  test("the coverage limits: Vitest's own, for the engine, the views and the shared code, never rewritten by Vitest", () => {
    const coverage = t.coverage ?? {};
    const FOLDERS = ['src/engine/**', 'src/views/**', 'src/shared/**'];
    expect(coverage.provider).toBe('v8');
    expect(coverage.enabled).toBeUndefined();
    expect('include' in coverage ? coverage.include : undefined).toEqual(FOLDERS);
    const thresholds = ('thresholds' in coverage ? coverage.thresholds : undefined) ?? {};
    expect(Object.keys(thresholds)).toEqual(FOLDERS);
    for (const folder of FOLDERS) {
      const limits: unknown = Object.entries(thresholds).find(([k]) => k === folder)?.[1];
      expect(limits, folder).toBeTypeOf('object');
      const entries = Object.entries(limits ?? {});
      expect(entries.map(([k]) => k).sort(), folder).toEqual(['branches', 'functions', 'lines', 'statements']);
      for (const [measure, limit] of entries) {
        expect(Number.isInteger(limit) && Number(limit) > 0 && Number(limit) <= 100, `${folder} ${measure}`).toBe(true);
      }
    }
    expect(read('vitest.config.mts')).not.toMatch(/autoUpdate\s*:/);
    expect(read('vitest.config.mts')).toContain(
      "const aHalfOfTheRun = process.argv.some((a) => a.startsWith('--shard'));",
    );
    expect(read('vitest.config.mts')).toContain('...(aHalfOfTheRun ? {} : { thresholds: THE_COVERAGE_LIMITS }),');
    expect(pkg.scripts['test']).not.toMatch(/--coverage/);
  });

  // CI's coverage run judges no test's time, so there (KC_COVERAGE_RUN=1, and only there) every limit is one
  // ceiling: Vitest's own (this file's testTimeout and hookTimeout) and each one tests/lib/time-limits.ts gives (a
  // longer one kept). Elsewhere the limits are as sized.
  function theCeilingsProblems(config: string): string[] {
    const problems: string[] = [];
    if (
      !config.includes(
        '...(aCoverageRun() ? { testTimeout: THE_COVERAGE_RUNS_CEILING_MS, hookTimeout: THE_COVERAGE_RUNS_CEILING_MS } : {}),',
      )
    )
      problems.push("Vitest's own limits don't follow the coverage run");
    return problems;
  }
  test('the coverage run, and only it, gives every time limit one ceiling', ({ onTestFinished }) => {
    const was = process.env['KC_COVERAGE_RUN'];
    onTestFinished(() => {
      if (was === undefined) delete process.env['KC_COVERAGE_RUN'];
      else process.env['KC_COVERAGE_RUN'] = was;
    });
    const limits = (env: string | undefined) => {
      if (env === undefined) delete process.env['KC_COVERAGE_RUN'];
      else process.env['KC_COVERAGE_RUN'] = env;
      return [
        timeLimitForTheWork({ siteBuilds: 1 }).timeout,
        timeLimitForTheWork({ matrixGamesPlayed: 7 }).timeout,
        timeLimitForPropertyRuns(100, 50).timeout,
      ];
    };
    const C = THE_COVERAGE_RUNS_CEILING_MS;
    expect(C).toBeGreaterThan(60_000);
    expect(limits(undefined)).toEqual([10_000, 350_000, 5_000]);
    expect(limits('1')).toEqual([C, 350_000, C]);
    // Planted: another value than 1 is no coverage run.
    expect(limits('true')).toEqual([10_000, 350_000, 5_000]);
    // Vitest's own limits: the ceiling only in the coverage run (this test file runs in none).
    expect(was).toBeUndefined();
    expect([t.testTimeout, t.hookTimeout]).toEqual([undefined, undefined]);
    const config = read('vitest.config.mts');
    expect(theCeilingsProblems(config)).toEqual([]);
    const planted = config.replace('...(aCoverageRun() ? {', '...(true ? {');
    expect(planted).not.toBe(config);
    expect(theCeilingsProblems(planted)).toEqual(["Vitest's own limits don't follow the coverage run"]);
  });

  // Read here, in a test file, after the setup files ran: what every property test gets.
  test("fast-check's seed is KC_SEED's in every test file, so a property's inputs repeat", () => {
    expect(t.setupFiles).toContain('tests/setup/fast-check.ts');
    expect(fc.readConfigureGlobal().seed).toBe(Number(process.env['KC_SEED']) >>> 0 || 1);
    for (const script of ['test', 'test:full']) expect(pkg.scripts[script], script).not.toMatch(/--(retry|repeat)/);
  });

  // site/ is build output. Both runners build it from src/ before any test (unless KC_SITE names another copy),
  // so no test opens stale pages.
  test('both runners build site/ from src/ first', () => {
    expect(pkg.scripts['build']).toMatch(/^node (--disable-warning=\S+ )?tools\/building-the-site\/build\.ts$/);
    const global = read('tests/setup/global.ts');
    expect(global).toContain("npm(['run', '--silent', 'build'])");
    expect(global).toContain("if (!process.env['KC_SITE'])");
    expect(read('.gitignore')).toMatch(/^\/site\/$/m);
    expect(gitInThisCheckout(ROOT, ['ls-files', 'site']), 'site/ is in git').toBe('');
  });

  test('a test fails on a retry or repeat, on console.error and on an unhandled rejection', () => {
    const each = read('tests/setup/each.ts');
    for (const piece of [
      'task.retry',
      'task.repeats',
      'console.error = ',
      "process.on('unhandledRejection'",
      'afterEach(',
      'afterAll(',
    ]) {
      expect(each, piece).toContain(piece);
    }
  });

  // B-31's sweep: a console.error logged outside a test (a beforeAll hook, the file's own code, an afterAll hook) fails
  // too, not only one logged in a test. Vitest, run with setup/each.ts on planted test files in a scratch folder.
  test(
    'a console.error logged in a beforeAll, an afterAll or the file itself fails, planted',
    () => {
      const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-each-logged-outside-a-test-'));
      try {
        const each = path.join(ROOT, 'tests', 'setup', 'each.ts').replaceAll('\\', '/');
        const planted = {
          'in-a-before-all': "beforeAll(() => { console.error('planted'); });\ntest('logs nothing', () => {});\n",
          'in-an-after-all': "afterAll(() => { console.error('planted'); });\ntest('logs nothing', () => {});\n",
          'in-the-file-itself': "console.error('planted');\ntest('logs nothing', () => {});\n",
          'in-a-test': "test('logs', () => { console.error('planted'); });\n",
          nowhere: "beforeAll(() => {});\ntest('logs nothing', () => {});\ntest('nor this', () => {});\n",
        };
        for (const [name, code] of Object.entries(planted))
          fs.writeFileSync(path.join(scratch, `${name}.test.mjs`), code);
        fs.writeFileSync(
          path.join(scratch, 'vitest.config.mjs'),
          `export default { test: { globals: true, include: ['*.test.mjs'], setupFiles: [${JSON.stringify(each)}] } };\n`,
        );
        const out = path.join(scratch, 'results.json');
        const vitest = packageProgram(ROOT, 'vitest', 'vitest', [
          'run',
          '--root',
          scratch,
          '--config',
          path.join(scratch, 'vitest.config.mjs'),
          '--reporter=json',
          `--outputFile=${out}`,
        ]);
        // The child's own run: none of this run's Vitest settings handed down.
        const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('VITEST')));
        spawnSync(vitest.file, vitest.args, { cwd: scratch, env, encoding: 'utf8' });
        const results = z
          .object({ testResults: z.array(z.object({ name: z.string(), status: z.string() })) })
          .parse(JSON.parse(fs.readFileSync(out, 'utf8')));
        const statusOf = Object.fromEntries(
          results.testResults.map((r) => [path.basename(r.name, '.test.mjs'), r.status]),
        );
        expect(statusOf).toEqual({
          'in-a-before-all': 'failed',
          'in-an-after-all': 'failed',
          'in-the-file-itself': 'failed',
          'in-a-test': 'failed',
          nowhere: 'passed',
        });
      } finally {
        fs.rmSync(scratch, { recursive: true, force: true });
      }
    },
    timeLimitForTheWork({ toolRuns: 1 }).timeout,
  );

  // Each time limit a test or hook in `file` gives (an argument of test, it, describe or a hook after the first that
  // isn't its function, followed through the file's consts) that doesn't come from tests/lib/time-limits.ts, and
  // each vi.setConfig: `file:line text`. Read by the syntax tree, so a `timeout` of a child process isn't one.
  function limitsNotFromTheTimeLimitsFile(file: string, text: string): string[] {
    const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
    const consts = new Map<string, ts.Node>();
    const collect = (n: ts.Node) => {
      if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer)
        consts.set(n.name.text, n.initializer);
      if (ts.isFunctionDeclaration(n) && n.name) consts.set(n.name.text, n);
      ts.forEachChild(n, collect);
    };
    collect(sf);
    const FROM_THE_FILE = /\b(timeLimitForTheWork|timeLimitForPropertyRuns|timeLimitGivenAsANumber)\(/;
    const isAFunction = (n: ts.Node) =>
      ts.isArrowFunction(n) || ts.isFunctionExpression(n) || ts.isFunctionDeclaration(n);
    const fromTheFile = (a: ts.Node, seen = 0): boolean => {
      if (FROM_THE_FILE.test(a.getText())) return true;
      const named = ts.isPropertyAccessExpression(a) && a.name.text === 'timeout' ? a.expression : a;
      const declared = ts.isIdentifier(named) ? consts.get(named.text) : undefined;
      return declared !== undefined && seen < 5 && (isAFunction(declared) || fromTheFile(declared, seen + 1));
    };
    const start = (e: ts.Expression): ts.Expression => {
      let x = e;
      while (ts.isCallExpression(x) || ts.isPropertyAccessExpression(x)) x = x.expression;
      return x;
    };
    const found: string[] = [];
    const at = (n: ts.Node) =>
      `${file}:${String(sf.getLineAndCharacterOfPosition(n.getStart()).line + 1)} ${n.getText()}`;
    const visit = (n: ts.Node) => {
      if (ts.isCallExpression(n)) {
        const who = start(n.expression);
        const callee = n.expression;
        if (ts.isPropertyAccessExpression(callee) && callee.name.text === 'setConfig') found.push(at(n));
        else if (
          ts.isIdentifier(who) &&
          /^(test|it|describe|beforeAll|beforeEach|afterAll|afterEach)$/.test(who.text)
        ) {
          // a test's first argument is its name, a hook's its function (by name too: `afterAll(restoreLog)`)
          n.arguments.forEach((a, i) => {
            if (i === 0 || isAFunction(a) || fromTheFile(a)) return;
            if (ts.isArrayLiteralExpression(a)) return;
            found.push(at(a));
          });
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
    return found;
  }

  // A test that builds the site, builds a TypeScript program, runs a tool or reads every file of src/ gets a time limit
  // sized to that work, and a property test one sized to its run count (tests/lib/time-limits.ts): only a limit, the
  // sum of the work's allowances. The static tests take every limit from it, none typed in as a number.
  const READS_EVERY_UNIT_AND_SCENARIO_TEST = timeLimitForTheWork({ everyFileReads: 1 }); // by its syntax tree
  test("a test's time limit is sized to its work, and is only a limit", READS_EVERY_UNIT_AND_SCENARIO_TEST, () => {
    const three = timeLimitForTheWork({ siteBuilds: 3 });
    expect(Object.keys(three)).toEqual(['timeout']);
    expect(three.timeout).toBe(3 * ALLOWANCE_MS.siteBuilds);
    expect(timeLimitForTheWork({ toolRuns: 2, everyFileReads: 1 }).timeout).toBe(
      2 * ALLOWANCE_MS.toolRuns + ALLOWANCE_MS.everyFileReads,
    );
    expect(timeLimitForTheWork({ typeScriptPrograms: 1, matrixGamesPlayed: 2 }).timeout).toBe(
      ALLOWANCE_MS.typeScriptPrograms + 2 * ALLOWANCE_MS.matrixGamesPlayed,
    );
    expect(() => timeLimitForTheWork({})).toThrow(/names the work/);
    // npm test's 2,000 runs keep Vitest's 5 s; KC_FULL's ten times the runs get ten times the time
    expect(timeLimitForPropertyRuns(2_000, 2.5).timeout).toBe(5_000);
    expect(timeLimitForPropertyRuns(20_000, 2.5).timeout).toBe(50_000);
    expect(Object.keys(timeLimitForPropertyRuns(100, 50))).toEqual(['timeout']);
    const typedIn = /\btimeout\s*:|\},\s*[\d_]+\s*\)/;
    for (const f of fs.readdirSync(path.join(ROOT, 'tests', 'static')))
      expect(read(`tests/static/${f}`), f).not.toMatch(typedIn);
    // Nor do the unit and scenario tests (CI's coverage run, where every limit is one ceiling, runs them): each
    // limit a test or hook gives comes from tests/lib/time-limits.ts, a number too (timeLimitGivenAsANumber).
    const typedInUnitsAndScenarios = ['unit', 'scenario'].flatMap((level) =>
      fs
        .readdirSync(path.join(ROOT, 'tests', level))
        .filter((f) => /\.m?ts$/.test(f))
        .flatMap((f) => limitsNotFromTheTimeLimitsFile(`tests/${level}/${f}`, read(`tests/${level}/${f}`))),
    );
    expect(typedInUnitsAndScenarios).toEqual([]);
    // Planted copies: a limit typed as a test's third argument, in its options, through a const, and by vi.setConfig;
    // one from the file (by name, as a const, or through .timeout) let through, and a hook's function by name too.
    const planted = (code: string) => limitsNotFromTheTimeLimitsFile('planted.test.ts', code);
    expect(planted("test('a', () => undefined, 5_000);")).toEqual(['planted.test.ts:1 5_000']);
    // (its key quoted, so the line above's check of this file's own text doesn't read it as a limit)
    expect(planted("test('a', { 'timeout': 9_000 }, () => undefined);")).toEqual([
      "planted.test.ts:1 { 'timeout': 9_000 }",
    ]);
    expect(planted('const L = 60_000;\nbeforeAll(() => undefined, L);')).toEqual(['planted.test.ts:2 L']);
    expect(planted('vi.setConfig({ testTimeout: 20_000 });')).toEqual([
      'planted.test.ts:1 vi.setConfig({ testTimeout: 20_000 })',
    ]);
    expect(
      planted(
        [
          'const L = timeLimitGivenAsANumber(60_000).timeout;',
          'const W = timeLimitForTheWork({ toolRuns: 1 });',
          'const restore = quietly();',
          "test.for([1])('a %s', W, () => undefined);",
          "test('b', () => undefined, L);",
          'beforeAll(() => undefined, W.timeout);',
          'afterAll(restore);',
          "test('c', () => undefined, timeLimitForPropertyRuns(10, 5).timeout);",
        ].join('\n'),
      ),
    ).toEqual([]);
    for (const f of ['tests/unit/combat-properties.test.ts', 'tests/unit/realm-reports.test.ts'])
      expect(read(f), f).toMatch(/timeLimitForPropertyRuns\(RUNS, [\d.]+\)/);
  });

  // A property test whose inputs grow with KC_FULL takes its limit from timeLimitForPropertyRuns, so the nightly's ten
  // times the inputs get ten times the time (the two files above were the only ones checked, so seven of the nightly's
  // properties came near Vitest's 5 s without one). Found by the syntax tree: a test whose function calls fc.assert with
  // no numRuns (fast-check's own count, 100 or 1,000) or with one not written in as a number (a count of its own, set
  // from KC_FULL); its limit is a timeLimitForPropertyRuns call, or a top-level const set to one. A property with its
  // count written in (numRuns: 60) tries as many inputs in both runs, and keeps Vitest's 5 s. It can't see fc.assert
  // in a helper the test calls.
  function propertiesWithoutTheirLimit(file: string, text: string): string[] {
    const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
    const consts = new Map<string, string>();
    for (const st of sf.statements)
      if (ts.isVariableStatement(st))
        for (const d of st.declarationList.declarations)
          if (ts.isIdentifier(d.name) && d.initializer) consts.set(d.name.text, d.initializer.getText());
    const isTheLimit = (a: ts.Node) =>
      /\btimeLimitForPropertyRuns\(/.test(a.getText()) ||
      (ts.isIdentifier(a) && /\btimeLimitForPropertyRuns\(/.test(consts.get(a.text) ?? ''));
    const growsWithKcFull = (assert: ts.CallExpression) => {
      const options = assert.arguments[1];
      if (!options || !ts.isObjectLiteralExpression(options)) return true;
      const runs = options.properties.find((p) => p.name && ts.isIdentifier(p.name) && p.name.text === 'numRuns');
      return !runs || !ts.isPropertyAssignment(runs) || !ts.isNumericLiteral(runs.initializer);
    };
    const wrong: string[] = [];
    const visit = (n: ts.Node): void => {
      ts.forEachChild(n, visit);
      if (!ts.isCallExpression(n)) return;
      let callee: ts.Expression = n.expression;
      while (ts.isPropertyAccessExpression(callee) || ts.isCallExpression(callee)) callee = callee.expression;
      if (!ts.isIdentifier(callee) || !['test', 'it'].includes(callee.text)) return;
      const fn = n.arguments.find((a) => ts.isArrowFunction(a) || ts.isFunctionExpression(a));
      if (!fn) return;
      const asserts: ts.CallExpression[] = [];
      const find = (m: ts.Node): void => {
        if (ts.isCallExpression(m) && m.expression.getText() === 'fc.assert') asserts.push(m);
        ts.forEachChild(m, find);
      };
      find(fn);
      if (!asserts.some(growsWithKcFull)) return;
      if (n.arguments.some((a, i) => i > 0 && a !== fn && isTheLimit(a))) return;
      const line = sf.getLineAndCharacterOfPosition(n.getStart()).line + 1;
      wrong.push(`${file}:${String(line)}`);
    };
    visit(sf);
    return wrong;
  }
  const testFiles = (dir: string): string[] =>
    fs
      .readdirSync(path.join(ROOT, dir), { withFileTypes: true })
      .flatMap((e) =>
        e.isDirectory()
          ? e.name === 'quarantine' || e.name === 'fixtures'
            ? []
            : testFiles(`${dir}/${e.name}`)
          : e.name.endsWith('.test.ts')
            ? [`${dir}/${e.name}`]
            : [],
      );

  test(
    'every property test whose inputs grow with KC_FULL takes its limit from timeLimitForPropertyRuns',
    timeLimitForTheWork({ everyFileReads: 1 }),
    () => {
      const files = testFiles('tests');
      expect(files).toContain('tests/unit/pre-battle-duels.test.ts');
      expect(files.flatMap((f) => propertiesWithoutTheirLimit(f, read(f)))).toEqual([]);
    },
  );

  test('planted: a property without its limit is found; one with its count written in is not', () => {
    const file = 'tests/unit/pre-battle-duels.test.ts';
    const text = read(file);
    expect(propertiesWithoutTheirLimit(file, text)).toEqual([]);
    const without = text.replace(/^ {2}timeLimitForPropertyRuns\(RUNS, 50\),\n/m, '');
    expect(without).not.toBe(text);
    expect(propertiesWithoutTheirLimit(file, without)).toEqual([
      expect.stringMatching(/^tests\/unit\/pre-battle-duels\.test\.ts:\d+$/),
    ]);
    const planted = (options: string) =>
      `test('p', () => { fc.assert(fc.property(fc.nat(), () => true)${options}); });\n`;
    expect(propertiesWithoutTheirLimit('p.test.ts', planted(''))).toEqual(['p.test.ts:1']);
    expect(propertiesWithoutTheirLimit('p.test.ts', planted(', { examples: [[1]] }'))).toEqual(['p.test.ts:1']);
    expect(propertiesWithoutTheirLimit('p.test.ts', planted(', { numRuns: RUNS }'))).toEqual(['p.test.ts:1']);
    expect(propertiesWithoutTheirLimit('p.test.ts', planted(', { numRuns: 60 }'))).toEqual([]);
  });
});

describe('the browser specs', () => {
  test('no retries, no .only, the Node pin, a fixed time zone and locale, traces kept on failure', () => {
    expect(pwConfig.retries).toBe(0);
    expect(pwConfig.forbidOnly).toBe(true);
    expect(pwConfig.testDir).toBe('tests/browser');
    expect(pwConfig.globalSetup).toBe('./tests/setup/global.ts');
    expect(pwConfig.use).toMatchObject({ timezoneId: 'UTC', locale: 'en-US', trace: 'retain-on-failure' });
    expect(read('playwright.config.ts')).toContain('Object.assign(process.env, FIXED,');
    // Projects could set their own retries or options: there are none.
    expect(pwConfig.projects).toBeUndefined();
  });

  test('they open the site from site/ or $KC_SITE, never from a server that was already running', () => {
    const ws = pwConfig.webServer;
    expect(Array.isArray(ws)).toBe(false);
    expect(ws && !Array.isArray(ws) ? ws.reuseExistingServer : undefined).toBe(false);
    expect(ws && !Array.isArray(ws) ? ws.command : '').toContain('tests/browser/server.ts');
    expect(read('tests/browser/server.ts')).toContain('serve(SITE, ');
  });
});

describe('the Node pin', () => {
  test('.nvmrc names one exact Node 24 version, and npm and the test run hold to it', () => {
    const pinned = read('.nvmrc').trim();
    expect(pinned).toMatch(/^24\.\d+\.\d+$/);
    expect(pkg.engines?.node).toBe(pinned);
    expect(pkg.packageManager).toMatch(/^npm@\d+\.\d+\.\d+$/);
    expect(read('.npmrc')).toMatch(/^engine-strict=true$/m);
    const global = read('tests/setup/global.ts');
    expect(global).toContain("'.nvmrc'");
    expect(global).toContain('process.version !== pinned');
  });

  test("Node's types are for the pinned Node, so code can't use what that Node lacks", () => {
    const major = read('.nvmrc').trim().split('.')[0];
    expect(pkg.devDependencies?.['@types/node']).toMatch(new RegExp(`^${major ?? ''}\\.\\d+\\.\\d+$`));
  });

  test('every workflow that sets up Node takes the version from .nvmrc', () => {
    const dir = path.join(ROOT, '.github', 'workflows');
    let found = 0;
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.yml'))) {
      const blocks = fs.readFileSync(path.join(dir, f), 'utf8').split('actions/setup-node@').slice(1);
      for (const b of blocks) {
        found++;
        const step = b.split(/\n\s*- /)[0] ?? '';
        expect(step, f).toMatch(/node-version-file: \.nvmrc/);
        expect(step, f).not.toMatch(/node-version:/);
      }
    }
    expect(found).toBeGreaterThan(0);
  });
});

describe('the Claude Code hooks', () => {
  interface Hook {
    command: string;
  }
  interface Settings {
    disableAllHooks?: boolean;
    permissions?: { deny?: string[] };
    hooks?: Record<string, { matcher?: string; hooks: Hook[] }[]>;
  }
  const settings = JSON.parse(read('.claude/settings.json')) as Settings;
  const commands = (event: string, tool?: string) =>
    (settings.hooks?.[event] ?? [])
      .filter((h) => tool === undefined || new RegExp(`^(?:${h.matcher ?? '.*'})$`).test(tool))
      .flatMap((h) => h.hooks.map((x) => x.command));

  test('after every Edit and Write: the edit check; before stopping: the quick check (npm run check without its tests)', () => {
    expect(settings.disableAllHooks).not.toBe(true);
    for (const tool of ['Edit', 'Write']) {
      expect(commands('PostToolUse', tool).join('\n'), tool).toContain('tools/hooks/after-edit.ts');
    }
    expect(commands('Stop').join('\n')).toContain('tools/hooks/before-stop.ts');
    expect(read('tools/hooks/after-edit.ts')).toMatch(/typecheck\(at\), lint\(\[rel\], at\), format\(\[rel\], at\)/);
    expect(read('tools/hooks/before-stop.ts')).toContain('export const theStopHooksCheck = runQuickCheck;');
    expect(read('tools/hooks/before-stop.ts')).toContain('await theStopHooksCheck()');
  });

  test('agents may not edit the settings that hold the hooks (the skills beside them they may)', () => {
    expect(settings.permissions?.deny).toContain('Edit(/.claude/settings.json)');
    expect(settings.permissions?.deny).toContain('Edit(/.claude/settings.local.json)');
    expect(settings.permissions?.deny).not.toContain('Edit(/.claude/**)');
  });

  test('the stop hook blocks three times in a row, then lets the agent stop; a pass starts the count again', () => {
    expect(STOP_LIMIT).toBe(3);
    let blocked = 0;
    const blocks: boolean[] = [];
    for (let i = 0; i < 4; i++) {
      const d = decide(blocked, false);
      blocks.push(d.block);
      blocked = d.blocked;
    }
    expect(blocks).toEqual([true, true, true, false]);
    expect(decide(2, true)).toEqual({ block: false, blocked: 0 });
  });

  test('npm run check runs the type check, lint, format, the import rules, ratchet and every level but page', () => {
    expect(pkg.scripts['check']).toBe('tsx tools/checking-the-code/check.ts');
    expect(read('tools/checking-the-code/check.ts')).toMatch(
      /typecheck\(\), lint\(files\), format\(files\), lintArch\(\), ratchet\(\)/,
    );
    expect(read('tools/checking-the-code/check.ts')).toContain("await run(npm(['run', '--silent', 'lint:arch']), dir)");
    expect(read('tools/checking-the-code/check.ts')).toContain('await runQuickCheck(files)');
    expect(read('tools/checking-the-code/check.ts')).toContain('await tests(files)');
    expect(CHECK_LEVELS).toEqual(['static', 'unit', 'scenario', 'simulation']);
  });
});

describe('CI', () => {
  /** The coverage limits' join: the unit and scenario halves' blobs replayed, the limits checked. */
  const THE_JOIN = 'npm test -- --merge-reports --coverage';
  /** The coverage halves: the unit and scenario tests again, with coverage and KC_COVERAGE_RUN=1, which makes
   *  every time limit one ceiling (this run measures; the halves without coverage give the verdict), each half's blob
   *  kept. */
  const THE_COVERAGE_HALVES =
    'npm test -- --project unit --project scenario --shard ${{ matrix.shard }}/2 --coverage --reporter=default --reporter=./tests/setup/reporter.ts --reporter=blob';
  // The jobs in ci.yml, read from its text (it keeps one layout: each job's id two spaces in, under "jobs:").
  const ci = read('.github/workflows/ci.yml');
  const jobs = new Map<string, string>();
  for (const block of (ci.split(/^jobs:\n/m)[1] ?? '').split(/^(?= {2}[\w-]+:\n)/m)) {
    const id = /^ {2}([\w-]+):\n/.exec(block)?.[1];
    if (id) jobs.set(id, block);
  }
  const field = (id: string, key: string) => new RegExp(`^ {4}${key}: (.+)$`, 'm').exec(jobs.get(id) ?? '')?.[1];
  const runs = (id: string) => [...(jobs.get(id) ?? '').matchAll(/^ +(?:- )?run: (.+)$/gm)].map((m) => m[1] ?? '');
  const ids = [...jobs.keys()];

  // The db job's local database takes fixed ports (supabase/config.toml). Linux gives a connection going out a free port
  // of its own, and its range (32768 to 60999) holds them: a download before `supabase start` could hold the database's
  // port, and the start failed with "address already in use" (B-31's sweep). The job's first step reserves them.
  function portsLeftOpen(ciText: string, config: string): string[] {
    const db = ciText.split(/^ {2}db:\n/m)[1]?.split(/^ {2}[\w-]+:\n/m)[0] ?? '';
    const first = /^ {6}- (?:[^\n]*\n)*?(?= {6}- |$)/m.exec(db.split(/^ {4}steps:\n/m)[1] ?? '')?.[0] ?? '';
    const reserved = /sysctl -w net\.ipv4\.ip_local_reserved_ports=(\d+)-(\d+)/.exec(first);
    const ports = [...config.matchAll(/^(?:shadow_)?port = (\d+)$/gm)].map((m) => Number(m[1]));
    const [low, high] = [Number(reserved?.[1] ?? 0), Number(reserved?.[2] ?? -1)];
    return ports.filter((p) => p < low || p > high).map(String);
  }
  test("the db job's first step reserves the local database's ports before anything goes out", () => {
    const config = read('supabase/config.toml');
    expect(config).toMatch(/^port = 54322$/m);
    expect(portsLeftOpen(ci, config)).toEqual([]);
    // Planted: no reservation; one that leaves the database's port out.
    const none = ci.replace(/^ {6}- name: [^\n]*ports[^\n]*\n(?: {8}[^\n]*\n)+/m, '');
    expect(portsLeftOpen(none, config)).toContain('54322');
    expect(
      portsLeftOpen(ci.replace(/ip_local_reserved_ports=\d+-\d+/, 'ip_local_reserved_ports=54323-54329'), config),
    ).toContain('54322');
  });

  test('the required checks keep their names, ci and db', () => {
    expect(field('ci', 'name')).toBe('ci');
    expect(field('db', 'name')).toBe('db');
  });

  // The static checks (type check, lint, the import rules, format, ratchet) and the static tests in a job each, side
  // by side.
  const STATIC_JOBS = [
    [
      'static',
      ['npm ci', 'npm run typecheck', 'npm run lint', 'npm run lint:arch', 'npm run format:check', 'npm run ratchet'],
    ],
    ['static-tests', ['npm ci', 'npm run build', 'npm test -- --project static']],
  ] as const;
  function staticJobsProblems(text: string): string[] {
    const problems: string[] = [];
    for (const [id, want] of STATIC_JOBS) {
      const block = new RegExp(`^ {2}${id}:\\n[\\s\\S]*?(?=^ {2}[\\w-]+:\\n)`, 'm').exec(text)?.[0] ?? '';
      const got = [...block.matchAll(/^ +(?:- )?run: (.+)$/gm)].map((m) => m[1] ?? '');
      if (String(got) !== String(want)) problems.push(`${id}: ${got.join('; ')}`);
      if (/^ {4}needs:/m.test(block)) problems.push(`${id}: waits for another job`);
    }
    return problems;
  }
  // The checks of CI's static job that a push needs run by hand: `npm run check` (and the Stop hook) runs ESLint and
  // Prettier on the changed files only, and the rest over the whole tree.
  const RUN_WHOLE_BY_THE_QUICK_CHECK = ['npm ci', 'npm run typecheck', 'npm run lint:arch', 'npm run ratchet'];
  const leftOutBeforeAPush = (words: string): string[] =>
    STATIC_JOBS[0][1].filter((c) => !RUN_WHOLE_BY_THE_QUICK_CHECK.includes(c) && !words.includes(`\`${c}\``));
  test("CLAUDE.md's checks before a push, and the review skill's, hold each whole-tree check CI runs and the quick check doesn't", () => {
    const beforeAPush = /^Before every push run [\s\S]*?: all green\./m.exec(read('CLAUDE.md'))?.[0] ?? '';
    const inTheReview =
      /^\d+\. \*\*The checks before a push\*\*[\s\S]*?\n(?=\n|\d+\. )/m.exec(
        read('.claude/skills/the-review-before-a-batchs-pull-request/SKILL.md'),
      )?.[0] ?? '';
    expect({ 'CLAUDE.md': leftOutBeforeAPush(beforeAPush), 'the review': leftOutBeforeAPush(inTheReview) }).toEqual({
      'CLAUDE.md': [],
      'the review': [],
    });
    // Planted: the words without the format check.
    expect(leftOutBeforeAPush(beforeAPush.replace('`npm run format:check`', ''))).toEqual(['npm run format:check']);
  });

  test('the static checks and the static tests have a job each, side by side: every command the one job ran', () => {
    expect(staticJobsProblems(ci)).toEqual([]);
    // Planted copies: the ratchet dropped; the static tests made to wait for the checks; both back in one job.
    const noRatchet = ci.replace(/\n {6}- if: .*\n {8}run: npm run ratchet\n/, '\n');
    expect(noRatchet).not.toBe(ci);
    expect(staticJobsProblems(noRatchet)).toEqual([
      'static: npm ci; npm run typecheck; npm run lint; npm run lint:arch; npm run format:check',
    ]);
    const waits = ci.replace(/^( {2}static-tests:\n)/m, '$1    needs: static\n');
    expect(staticJobsProblems(waits)).toEqual(['static-tests: waits for another job']);
    const oneJob = ci.replace(
      /\n {2}# The static tests, beside.*\n {2}static-tests:\n[\s\S]*?\n(?=\n {6}- run: npm run build\n)/,
      '',
    );
    expect(oneJob).not.toBe(ci);
    expect(staticJobsProblems(oneJob)).toEqual([
      'static: npm ci; npm run typecheck; npm run lint; npm run lint:arch; npm run format:check; npm run ratchet; npm run build; npm test -- --project static',
      'static-tests: ',
    ]);
  });

  // Each job that tests builds site/ from src/ before its tests, the balance matrix and the browser specs, so
  // CI never tests anything but this commit's pages.
  test('every job that tests builds the site first', () => {
    // The coverage limits' join (npm test -- --merge-reports) replays the halves' results and runs no test.
    const testing = /^(npm test(?! -- --merge-reports)|npm run test:seeds|npx playwright test|npm run balance)/;
    const jobsThatTest = ids.filter((id) => runs(id).some((r) => testing.test(r)));
    expect([...jobsThatTest].sort()).toEqual([
      'balance',
      'balance-part',
      'browser',
      'changed-tests-at-several-seeds',
      'page',
      'simulation',
      'static-tests',
      'unit-scenario',
      'unit-scenario-coverage-half',
    ]);
    for (const id of jobsThatTest) {
      const r = runs(id);
      const build = r.indexOf('npm run build');
      expect(build, id).toBeGreaterThan(r.indexOf('npm ci'));
      expect(build, id).toBeLessThan(r.findIndex((x) => testing.test(x)));
    }
  });

  // A job may run its levels in halves (Vitest's --shard): then its matrix runs every half, 1 to N, once each, so each
  // level still runs in full, once.
  function testLevelProblems(text: string): string[] {
    const problems: string[] = [];
    const levels: string[] = [];
    for (const block of (text.split(/^jobs:\n/m)[1] ?? '').split(/^(?= {2}[\w-]+:\n)/m)) {
      const id = /^ {2}([\w-]+):\n/.exec(block)?.[1] ?? '';
      for (const [, r = ''] of block.matchAll(/^ +(?:- )?run: (npm test.*)$/gm)) {
        if (r === THE_JOIN || r === THE_COVERAGE_HALVES) continue;
        const m = /^npm test -- --project \w+(?: --project \w+)*(?: --shard \$\{\{ matrix\.shard \}\}\/(\d+))?$/.exec(
          r,
        );
        if (!m) {
          problems.push(`${id}: ${r}`);
          continue;
        }
        const halves = Number(m[1] ?? 0);
        const shards = /^ {6}matrix:\n {8}shard: \[([\d, ]+)\]\n/m.exec(block)?.[1]?.split(', ').map(Number);
        const every = Array.from({ length: halves }, (_, i) => i + 1);
        if (halves && String(shards) !== String(every))
          problems.push(`${id}: not every half of ${String(halves)} runs`);
        levels.push(...[...r.matchAll(/--project (\w+)/g)].map((x) => x[1] ?? ''));
      }
    }
    if (String([...levels].sort()) !== String([...LEVELS].sort()))
      problems.push(`the levels run: ${levels.join(', ')}`);
    return problems;
  }

  test('every test level runs in exactly one job, and the browser specs in theirs', () => {
    expect(testLevelProblems(ci)).toEqual([]);
    expect(runs('unit-scenario')).toContain(
      'npm test -- --project unit --project scenario --shard ${{ matrix.shard }}/2',
    );
    expect(ids.filter((id) => runs(id).includes('npx playwright test'))).toEqual(['browser']);
    // Planted copies: a half left out; a level run twice; another option.
    expect(testLevelProblems(ci.replace('shard: [1, 2]', 'shard: [1]'))).toEqual([
      'unit-scenario: not every half of 2 runs',
    ]);
    expect(testLevelProblems(ci.replace('--project simulation', '--project simulation --project page'))).toEqual([
      'the levels run: static, unit, scenario, simulation, page, page',
    ]);
    expect(testLevelProblems(ci.replace('--project page', '--project page --bail 1'))).toEqual([
      'page: npm test -- --project page --bail 1',
      'the levels run: static, unit, scenario, simulation',
    ]);
  });

  // The coverage limits. Each half of the unit and scenario tests runs with Vitest's coverage on, prints its
  // results (the config's two reporters) and keeps them, with its coverage, in a blob it uploads; the job
  // after both halves downloads the two blobs and joins them, which checks the limits on the whole.
  function coverageLimitsProblems(text: string): string[] {
    const problems: string[] = [];
    const block = (id: string) =>
      new RegExp(`^ {2}${id}:\\n[\\s\\S]*?(?=^ {2}[\\w-]+:\\n|(?![\\s\\S]))`, 'm').exec(text)?.[0] ?? '';
    const verdict = block('unit-scenario');
    const halves = block('unit-scenario-coverage-half');
    const join = block('unit-scenario-coverage');
    const command = (b: string) => [...b.matchAll(/^ +(?:- )?run: (npm test.*)$/gm)].map((m) => m[1] ?? '');
    if (command(verdict).some((r) => r.includes('--coverage'))) problems.push("the tests' verdict runs with coverage");
    if (String(command(halves)) !== THE_COVERAGE_HALVES) problems.push(`the halves run: ${command(halves).join('; ')}`);
    if (!halves.includes(`run: ${THE_COVERAGE_HALVES}\n        env:\n          KC_COVERAGE_RUN: '1'\n`))
      problems.push('the coverage halves keep the time limits');
    if (!/^ {4}timeout-minutes: \d+$/m.test(halves)) problems.push('the coverage halves have no timeout-minutes');
    const elsewhere = text.replace(halves, '');
    if (/^ +KC_COVERAGE_RUN:/m.test(elsewhere)) problems.push('a job beside the coverage halves sets KC_COVERAGE_RUN');
    if (!/^ {6}matrix:\n {8}shard: \[1, 2\]\n/m.test(halves)) problems.push('not both halves run');
    if (
      !/uses: actions\/upload-artifact@v\d+\n {8}with:\n {10}name: unit-scenario-blob-\$\{\{ matrix\.shard \}\}\n {10}path: \.vitest\/blob\/\n {10}if-no-files-found: error\n {10}include-hidden-files: true\n/.test(
        halves,
      )
    )
      problems.push('the halves upload no blob');
    if (!/^ {4}needs: unit-scenario-coverage-half$/m.test(join)) problems.push('the join waits for no halves');
    if (
      !/uses: actions\/download-artifact@v\d+\n {8}with:\n {10}pattern: unit-scenario-blob-\*\n {10}merge-multiple: true\n {10}path: \.vitest\/blob\n/.test(
        join,
      )
    )
      problems.push('the join downloads no blobs');
    if (String(command(join)) !== THE_JOIN) problems.push(`the join runs: ${command(join).join('; ')}`);
    return problems;
  }
  test('the coverage halves keep their coverage, apart from the verdict, and the job after them checks the limits', () => {
    expect(coverageLimitsProblems(ci)).toEqual([]);
    // Planted copies: the verdict's halves with coverage; the coverage halves without it, or with a half left out; the
    // join without it; the join gone.
    const verdictCovered = ci.replace(
      'run: npm test -- --project unit --project scenario --shard ${{ matrix.shard }}/2\n',
      'run: npm test -- --project unit --project scenario --shard ${{ matrix.shard }}/2 --coverage\n',
    );
    expect(verdictCovered).not.toBe(ci);
    expect(coverageLimitsProblems(verdictCovered)).toEqual(["the tests' verdict runs with coverage"]);
    const noCoverage = ci.replace(' --coverage --reporter=default', ' --reporter=default');
    expect(noCoverage).not.toBe(ci);
    expect(coverageLimitsProblems(noCoverage)).toEqual([
      `the halves run: ${THE_COVERAGE_HALVES.replace(' --coverage', '')}`,
      'the coverage halves keep the time limits',
    ]);
    // the ceiling: not set in the coverage halves; set in the verdict's halves too
    const noCeiling = ci.replace("\n        env:\n          KC_COVERAGE_RUN: '1'\n", '\n');
    expect(noCeiling).not.toBe(ci);
    expect(coverageLimitsProblems(noCeiling)).toEqual(['the coverage halves keep the time limits']);
    const verdictCeiling = ci.replace(
      'run: npm test -- --project unit --project scenario --shard ${{ matrix.shard }}/2\n',
      "run: npm test -- --project unit --project scenario --shard ${{ matrix.shard }}/2\n        env:\n          KC_COVERAGE_RUN: '1'\n",
    );
    expect(verdictCeiling).not.toBe(ci);
    expect(coverageLimitsProblems(verdictCeiling)).toEqual(['a job beside the coverage halves sets KC_COVERAGE_RUN']);
    const oneHalf = ci.replace(/(unit-scenario-coverage-half:\n[\s\S]*?shard: )\[1, 2\]/, '$1[1]');
    expect(oneHalf).not.toBe(ci);
    expect(coverageLimitsProblems(oneHalf)).toEqual(['not both halves run']);
    const noLimits = ci.replace(`run: ${THE_JOIN}`, 'run: npm test -- --merge-reports');
    expect(noLimits).not.toBe(ci);
    expect(coverageLimitsProblems(noLimits)).toEqual(['the join runs: npm test -- --merge-reports']);
    const noJoin = ci.replace(
      /\n {2}# The coverage limits: the two coverage halves[\s\S]*?\n(?= {2}simulation:\n)/,
      '\n',
    );
    expect(noJoin).not.toBe(ci);
    expect(coverageLimitsProblems(noJoin)).toEqual([
      'the join waits for no halves',
      'the join downloads no blobs',
      'the join runs: ',
    ]);
  });

  test('ci needs every job but db, runs even when one failed, and passes only if all of them passed', () => {
    const needs = /^ {4}needs: \[(.*)\]$/m.exec(jobs.get('ci') ?? '')?.[1]?.split(', ') ?? [];
    expect([...needs].sort()).toEqual(ids.filter((id) => id !== 'ci' && id !== 'db').sort());
    expect(field('ci', 'if')).toBe('always()');
    expect(jobs.get('ci')).toContain(`length == ${String(needs.length)} and all(.[]; .result == "success")`);
  });

  test('pull requests run CI again when a label is added or removed (the refactor-only check)', () => {
    expect(ci).toMatch(/^on:\n {2}pull_request:\n {4}types: \[opened, synchronize, reopened, labeled, unlabeled\]\n/m);
  });

  // One run per pull request at a time (#181 had two on one commit, from `opened` and `labeled`, and `gh pr checks`
  // showed only one): a new push to a pull request cancels its run still going, which checked the commit before it. A
  // label added or removed doesn't: its run waits for the one going, on the same commit, so no cancelled run's failed
  // "ci" is left on the commit beside the passing one, where main's ruleset reads it and refuses the merge (B-31's sweep). deploy.yml calls this workflow before it
  // publishes; that run has no pull request, so its group is its own run's id, which no other run shares: it is never
  // cancelled, never queued behind another run and never replaced while it waits. Deploy's own group ("pages") orders
  // the deploys. No job sets a group of its own, which would apply inside Deploy's run too.
  const ONE_RUN_PER_PULL_REQUEST =
    "${{ github.event_name == 'pull_request' && format('ci-pull-request-{0}', github.event.pull_request.number) || format('ci-run-{0}', github.run_id) }}";
  const CANCELLED_BY_A_NEW_PUSH_ALONE =
    "${{ github.event_name == 'pull_request' && github.event.action == 'synchronize' }}";
  function concurrencyProblems(text: string): string[] {
    const [head = '', body = ''] = text.replace(/^\s*#.*$/gm, '').split(/^jobs:\n/m);
    const problems: string[] = [];
    const block = /^concurrency:\n((?: {2}.+\n)+)/m.exec(head)?.[1];
    if (block === undefined) problems.push('no concurrency group: each event on a pull request starts another run');
    const group = /^ {2}group: (.+)$/m.exec(block ?? '')?.[1];
    if (block !== undefined && group !== ONE_RUN_PER_PULL_REQUEST) {
      problems.push(`the group is not the pull request's number, or a run's own id: ${String(group)}`);
    }
    const cancel = /^ {2}cancel-in-progress: (.+)$/m.exec(block ?? '')?.[1];
    if (block !== undefined && cancel !== CANCELLED_BY_A_NEW_PUSH_ALONE) {
      problems.push(`cancel-in-progress is not for a new push to a pull request alone: ${String(cancel)}`);
    }
    if (/^ {4}concurrency:/m.test(body)) problems.push('a job sets a concurrency group of its own');
    return problems;
  }
  test("a pull request has one CI run at a time, a label's run never cancels another, and deploy.yml's run is never cancelled", () => {
    expect(concurrencyProblems(ci)).toEqual([]);
    // Planted copies: without the group; cancelling every run (Deploy's too); cancelling on any pull request event; one group for every run on a branch (two
    // deploys in a row would share it, and the second would replace the first while it waits); a job's own group.
    const without = ci.replace(/^concurrency:\n(?: {2}.+\n)+/m, '');
    expect(without).not.toBe(ci);
    expect(concurrencyProblems(without)).toEqual([
      'no concurrency group: each event on a pull request starts another run',
    ]);
    const always = ci.replace(/^( {2}cancel-in-progress: ).+$/m, '$1true');
    expect(concurrencyProblems(always)).toEqual([
      'cancel-in-progress is not for a new push to a pull request alone: true',
    ]);
    // Any event on a pull request cancelling, a label's among them: the cancelled run's "ci" fails on the same commit.
    const anyEvent = ci.replace(/^( {2}cancel-in-progress: ).+$/m, "$1${{ github.event_name == 'pull_request' }}");
    expect(concurrencyProblems(anyEvent)).toEqual([
      "cancel-in-progress is not for a new push to a pull request alone: ${{ github.event_name == 'pull_request' }}",
    ]);
    const perBranch = ci.replace(/^( {2}group: ).+$/m, '$1ci-${{ github.ref }}');
    expect(concurrencyProblems(perBranch)).toEqual([
      "the group is not the pull request's number, or a run's own id: ci-${{ github.ref }}",
    ]);
    const perJob = ci.replace(/^( {2}static:\n)/m, '$1    concurrency: static\n');
    expect(concurrencyProblems(perJob)).toEqual(['a job sets a concurrency group of its own']);
  });

  // The balance matrix in three parts side by side, then joined and judged as one run (tools/balance/parts.ts). Each
  // job decides first, in plain Node, whether to play at all (and fails a refactor-only change to the baseline).
  const DECIDES = [
    'EVENT: ${{ github.event_name }}',
    'BEFORE: ${{ github.event.before }}',
    "REFACTOR_ONLY: ${{ contains(github.event.pull_request.labels.*.name, 'refactor-only') }}",
  ];
  const PLAYS = "steps.engine.outputs.play == 'true'";
  const ON_A_MISS = `${PLAYS} && steps.modules.outputs.cache-hit != 'true'`;
  const stepConditions = (id: string) =>
    (jobs.get(id) ?? '').match(/^ {6}- (?:id: \w+\n {8})?if: (.+)$/gm)?.map((l) => l.replace(/^.*if: /s, ''));

  test('the balance matrix is played in three parts side by side, each deciding first, judging nothing', () => {
    const job = jobs.get('balance-part') ?? '';
    // On a slow runner a part took 9 min 45 s to play its games, so a limit of 10 minutes cancelled the job as it
    // closed, with every step passed; most parts take 5 to 8.
    expect(field('balance-part', 'timeout-minutes')).toBe('15');
    expect(job).toMatch(/^ {4}strategy:\n {6}fail-fast: false\n {6}matrix:\n {8}part: \[1, 2, 3\]\n/m);
    expect(runs('balance-part')).toEqual([
      'node tools/balance/engine-paths.ts',
      'npm ci',
      'npm run build',
      'npm run balance -- --shard ${{ matrix.part }}/3 --out balance-parts/part-${{ matrix.part }}.json',
    ]);
    // After the decision, every step on its play=true (the install, and the cache's save, on a miss too); the part
    // handed on once played.
    expect(stepConditions('balance-part')).toEqual([
      PLAYS,
      ON_A_MISS,
      ON_A_MISS,
      PLAYS,
      PLAYS,
      "steps.play.outcome == 'success'",
    ]);
    expect(job).toMatch(/^ {6}- id: engine\n {8}run: node tools\/balance\/engine-paths\.ts\n/m);
    expect(job).toMatch(
      /uses: actions\/upload-artifact@v\d+\n {8}with:\n {10}name: balance-part-\$\{\{ matrix\.part \}\}\n {10}path: balance-parts\/part-\$\{\{ matrix\.part \}\}\.json\n {10}if-no-files-found: error\n/,
    );
    expect(job).toMatch(/^ {10}fetch-depth: 2$/m);
    for (const env of DECIDES) expect(job).toContain(env);
  });

  test('the balance job decides first, joins the parts and judges them as one run, then makes the report', () => {
    const job = jobs.get('balance') ?? '';
    expect(runs('balance')).toEqual([
      'node tools/balance/engine-paths.ts',
      'npm ci',
      'npm run build',
      'npm run balance -- --join balance-parts --out balance-report/played.json',
      'npm run balance:report -- --base HEAD^1 --head balance-report/played.json',
    ]);
    // After the parts, even when one failed (so this job fails itself, saying why), unless the run was cancelled.
    expect(field('balance', 'needs')).toBe('balance-part');
    expect(field('balance', 'if')).toBe('${{ !cancelled() }}');
    // The steps after the decision run only on its play=true (the install, and the cache's save, on a miss too). The
    // report runs only on a pull request, and only once the games were judged (even if they differ from the
    // baseline); the upload only after the report.
    expect(stepConditions('balance')).toEqual([
      PLAYS,
      ON_A_MISS,
      ON_A_MISS,
      PLAYS,
      PLAYS,
      PLAYS,
      "${{ !cancelled() && github.event_name == 'pull_request' && (steps.play.outcome == 'success' || steps.play.outcome == 'failure') }}",
      "${{ !cancelled() && steps.report.outcome == 'success' }}",
    ]);
    expect(job).toMatch(
      /uses: actions\/download-artifact@v\d+\n {8}with:\n {10}pattern: balance-part-\*\n {10}merge-multiple: true\n {10}path: balance-parts\n/,
    );
    expect(job).toMatch(/^ {6}- id: engine\n {8}run: node tools\/balance\/engine-paths\.ts\n/m);
    expect(job).toMatch(/^ {6}- id: play\n {8}if: .*\n {8}run: npm run balance -- /m);
    expect(job).toMatch(/^ {6}- id: report\n {8}if: .*\n {8}run: npm run balance:report /m);
    expect(job).toMatch(/uses: actions\/upload-artifact@v\d+\n {8}with:\n {10}name: balance-report\n/);
    // The commit to compare with: a pull request's base is HEAD^1 of its merge commit; a push's is the commit before.
    expect(job).toMatch(/^ {10}fetch-depth: 2$/m);
    for (const env of DECIDES) expect(job).toContain(env);
    // CI itself may only read: the comment is posted by balance-report.yml.
    expect(ci).toMatch(/^permissions:\n {2}contents: read\n\n/m);
    expect(ci).toMatch(/^name: CI$/m);
  });

  test("the balance report is posted by a workflow that never checks out or runs the pull request's code", () => {
    const wf = read('.github/workflows/balance-report.yml');
    expect(wf).toMatch(
      /^on:\n {2}workflow_run:\n {4}workflows: \[CI\]\n {4}types: \[completed\]\n {2}pull_request:\n {4}types: \[edited\]\n/m,
    );
    expect(wf).toMatch(/^permissions: \{\}$/m);
    // Checkouts: the default branch (no ref) or the pull request's base commit, only the script, its package.json (which
    // says it is a module) and the Node pin.
    expect([...wf.matchAll(/^ +ref: (.+)$/gm)].map((m) => m[1])).toEqual(['${{ github.event.pull_request.base.sha }}']);
    const sparse = [...wf.matchAll(/sparse-checkout: \|\n((?: {12}.+\n)+)/g)].map((m) =>
      (m[1] ?? '').trim().split(/\s+/),
    );
    expect(sparse).toEqual([
      ['.nvmrc', 'tools/github/balance-comment.ts', 'tools/github/package.json'],
      ['.nvmrc', 'tools/github/balance-comment.ts', 'tools/github/package.json'],
    ]);
    expect(wf.match(/uses: actions\/checkout@/g)).toHaveLength(2);
    // What it runs: the artifact lookup, the base check, and the script. Nothing installed, nothing built.
    const commands = [...wf.matchAll(/^ +(?:- )?run: (.+)$/gm)].map((m) => m[1]);
    expect(commands).toEqual([
      '|',
      'node tools/github/balance-comment.ts post',
      '|',
      'node tools/github/balance-comment.ts warn',
    ]);
    expect(wf).not.toMatch(/\b(npm|npx|tsx)\b/);
    // Values the pull request's author controls reach the script as environment only, never inside a run line.
    for (const block of wf.split(/\n {6}- /)) {
      const run = /run: (\|[\s\S]*?)(?=\n {8}\w|$)|run: (.+)/.exec(block)?.[0] ?? '';
      expect(run, block).not.toContain('${{');
    }
  });

  // The engine paths are, by a maintainer's decision of 3 December (evening), what the matrix loads: the files the GM
  // portal's page is built from (its template, stylesheet and modules: tools/the-sites-pages/pages.ts), the other
  // pages' templates (src/*.html), what is copied as it is (public/), the build and its page list, the modules the
  // matrix's entry points load through every library and test helper, its baselines and scenarios (tests/balance/), and
  // the tools it runs on (the locked packages, the Node pin). Claude's tools, the league and the tuning tool are never
  // played in CI: a change to them plays no matrix.
  //
  // The matrix's entry points: the two commands (npm run balance, npm run balance:report), the workers they fork, and
  // the named scenarios, each loaded by its path (scenario.ts's scenarioFile).
  const THE_MATRIXS_ENTRY_POINTS = [
    'tools/balance/run.ts',
    'tools/balance/report-run.ts',
    'tools/balance/worker.ts',
    'tools/balance/every-realm-worker.ts',
    'tools/balance/scenario-worker.ts',
    'tests/balance/scenarios',
  ];
  /** Each module the entry points reach, and the modules it imports (`typeOnly`: by an `import type` only, which the
   *  matrix never loads), read by dependency-cruiser (the module map's runner): a bare `import '…';`, a dynamic
   *  import, a re-export and a load through a `createRequire` function count as imports too. */
  type TheMatrixsImports = Map<string, { file: string; typeOnly: boolean }[]>;
  let theMatrixsImportsRead: TheMatrixsImports | undefined;
  const theMatrixsImports = (root = ROOT): TheMatrixsImports => {
    if (root === ROOT && theMatrixsImportsRead) return theMatrixsImportsRead;
    // Each function made by `createRequire` (boot.ts's `requireFromHere`) loads a file as `require` would: the walk
    // follows it, as dependency-cruiser's `exoticRequireStrings` (its options, in a config file of their own).
    const requireFunctions = [
      ...new Set(
        ['src', 'tools', 'tests']
          .filter((dir) => fs.existsSync(path.join(root, dir)))
          .flatMap((dir) => filesUnder(path.join(root, dir)).map((f) => `${dir}/${f}`))
          .filter((f) => /\.[cm]?[jt]s$/.test(f))
          .flatMap((f) =>
            [...fs.readFileSync(path.join(root, f), 'utf8').matchAll(/\b(\w+) = createRequire\(/g)].map(
              (m) => m[1] ?? '',
            ),
          ),
      ),
    ].sort();
    const config = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'kc-the-matrixs-imports-')), 'config.json');
    fs.writeFileSync(
      config,
      JSON.stringify({
        options: {
          tsPreCompilationDeps: true,
          tsConfig: { fileName: 'tsconfig.json' },
          doNotFollow: { path: 'node_modules' },
          exoticRequireStrings: requireFunctions,
        },
      }),
    );
    const args = [
      ...THE_MATRIXS_ENTRY_POINTS,
      '--include-only',
      '^(src|tools|tests|public)/',
      '--exclude',
      '\\.d\\.ts$',
      '--config',
      config,
    ];
    const cruised = z
      .object({
        modules: z.array(
          z.object({
            source: z.string(),
            dependencies: z.array(z.object({ resolved: z.string(), dependencyTypes: z.array(z.string()) })),
          }),
        ),
      })
      .parse(JSON.parse(dependencyCruiser(args, 'json', root)));
    fs.rmSync(path.dirname(config), { recursive: true, force: true });
    const imports: TheMatrixsImports = new Map(
      cruised.modules.map((m) => [
        m.source,
        m.dependencies.map((d) => ({ file: d.resolved, typeOnly: d.dependencyTypes.includes('type-only') })),
      ]),
    );
    if (root === ROOT) theMatrixsImportsRead = imports;
    return imports;
  };
  /** The modules reached from the entry points: those the matrix loads, or (`typesToo`) those any import names. */
  const reachedFromTheMatrix = (imports: TheMatrixsImports, typesToo: boolean): Set<string> => {
    const reached = new Set(
      [...imports.keys()].filter((f) => THE_MATRIXS_ENTRY_POINTS.some((e) => f === e || f.startsWith(e + '/'))),
    );
    for (const file of reached)
      for (const d of imports.get(file) ?? []) if (typesToo || !d.typeOnly) reached.add(d.file);
    return reached;
  };
  const offTheEnginePaths = (imports: TheMatrixsImports): string[] =>
    [...reachedFromTheMatrix(imports, false)].filter((f) => !isEnginePath(f)).sort();

  test(
    'every module the balance matrix loads is an engine path, through the libraries and test helpers too',
    timeLimitForTheWork({ toolRuns: 2 }),
    () => {
      const imports = theMatrixsImports();
      const loaded = reachedFromTheMatrix(imports, false);
      expect(loaded).toContain('src/engine/run-turn.ts');
      expect(loaded).toContain('tools/the-seeded-games-their-setup-and-their-figures/matrix.ts');
      // reached only in turn: the engine's loader, through scenario-in-the-vm.ts
      expect(loaded).toContain('tests/lib/engine.ts');
      // a bare side-effect import (a-game-fails-on-the-save-check.ts's `import '../../tests/lib/the-whole-engine.ts';`)
      expect(loaded).toContain('tests/lib/the-whole-engine.ts');
      // a file the matrix starts by its path (a worker it forks, the engine's bundle built in its own process) is an
      // entry point, or reached from one
      const started = [...loaded]
        .filter((f) => f.startsWith('tools/'))
        .flatMap((f) =>
          [...read(f).matchAll(/path\.join\(import\.meta\.dirname((?:, '[^']+')+)\)/g)].map((m) => [f, m]),
        )
        .map(([f, m]) =>
          path.posix.join(
            path.posix.dirname(String(f)),
            ...[...String(m?.[1]).matchAll(/'([^']+)'/g)].map((a) => a[1] ?? ''),
          ),
        )
        .filter((f) => f.endsWith('.ts'));
      expect(started).toEqual(expect.arrayContaining(['tools/balance/worker.ts', 'tests/lib/engine.ts']));
      expect(started.filter((f) => !loaded.has(f))).toEqual([]);
      expect(offTheEnginePaths(imports)).toEqual([]);
      // Planted: a matrix file that imports a file off the list is caught (and by `import type` only, it isn't).
      const planted = new Map(imports);
      planted.set('tools/balance/play.ts', [
        ...(imports.get('tools/balance/play.ts') ?? []),
        { file: 'tools/claudes-turns/claude-turn.ts', typeOnly: false },
        { file: 'tools/the-league/league-run.ts', typeOnly: true },
      ]);
      expect(offTheEnginePaths(planted)).toEqual(['tools/claudes-turns/claude-turn.ts']);
      // Planted in a small copy of the matrix's shape: a test helper that loads a file off the list through its
      // `createRequire` function, unguarded, is caught too.
      const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-the-matrixs-imports-planted-'));
      try {
        const plant = (file: string, text: string) => {
          fs.mkdirSync(path.dirname(path.join(copy, file)), { recursive: true });
          fs.writeFileSync(path.join(copy, file), text);
        };
        plant('tsconfig.json', '{}');
        for (const entry of THE_MATRIXS_ENTRY_POINTS.filter((e) => e.endsWith('.ts')))
          plant(entry, "import '../../tests/lib/boot.ts';\n");
        plant('tests/balance/scenarios/a-scenario.ts', 'export default {};\n');
        plant(
          'tests/lib/boot.ts',
          "import { createRequire } from 'node:module';\nconst requireFromHere = createRequire(import.meta.url);\n" +
            "requireFromHere('../../tools/claudes-turns/claude-turn.ts');\n",
        );
        plant('tools/claudes-turns/claude-turn.ts', 'export {};\n');
        expect(offTheEnginePaths(theMatrixsImports(copy))).toEqual(['tools/claudes-turns/claude-turn.ts']);
      } finally {
        fs.rmSync(copy, { recursive: true, force: true });
      }
    },
  );

  test(
    "no tool or test helper is an engine path that only Claude's tools, the league or the tuning tool use",
    timeLimitForTheWork({ toolRuns: 1, everyFileReads: 1 }),
    () => {
      const named = reachedFromTheMatrix(theMatrixsImports(), true);
      const code = (dir: string) =>
        filesUnder(path.join(ROOT, dir))
          .map((f) => `${dir}/${f}`)
          .filter((f) => /\.[cm]?[jt]s$/.test(f) && !f.endsWith('.d.ts'));
      const onTheList = [...code('tools'), ...code('tests/lib')].filter(isEnginePath);
      expect(onTheList).toContain('tools/balance/run.ts');
      expect(onTheList.filter((f) => !named.has(f))).toEqual([]);
    },
  );

  test(
    'the engine paths are the ones the plan lists, and the runner uses the same list',
    timeLimitForTheWork({ toolRuns: 1, everyFileReads: 1 }),
    () => {
      const page = pageSources();
      expect(page).toContain('src/content/kingdoms-call-data.ts');
      expect(page).toContain('src/engine/run-turn.ts');
      // the save's check at the turn's start parses with the saved state's schema
      expect(page).toContain('src/schemas/saved-game-state.ts');
      expect(page.filter((f) => !isEnginePath(f))).toEqual([]);
      // Under src/, the engine paths are exactly the page's sources, the pages' templates, the schemas and the database
      // code (one folder each, every file: the page bundles the saved state's schema and the database client, and the
      // orders' schema and the generated database types are types for its code): no other page's code plays the matrix.
      const src = filesUnder(path.join(ROOT, 'src')).map((f) => 'src/' + f);
      const templates = pageNames().map((p) => 'src/' + p);
      const schemas = src.filter((f) => f.startsWith('src/schemas/'));
      expect(schemas).toContain('src/schemas/orders-a-realm-submits.ts');
      const databaseCode = src.filter((f) => f.startsWith('src/db/'));
      expect(databaseCode).toContain('src/db/database.types.ts');
      expect(src.filter(isEnginePath).sort()).toEqual(
        [...new Set([...page.filter((f) => f.startsWith('src/')), ...templates, ...schemas, ...databaseCode])].sort(),
      );
      // the test helpers the matrix loads
      const helpers = [...reachedFromTheMatrix(theMatrixsImports(), false)].filter((f) => f.startsWith('tests/lib/'));
      expect(helpers).toContain('tests/lib/the-database-call-recorder-every-call-a-page-sends-with-its-steps.ts');
      expect(ENGINE_PATHS.filter((g) => !g.startsWith('src/') || g === 'src/*.html').sort()).toEqual(
        [
          ...new Set([
            'src/*.html',
            'public/**',
            'tools/building-the-site/build.ts',
            'tsconfig.json',
            'tools/the-sites-pages/pages.ts',
            'tools/balance/**',
            'tools/the-seeded-games-their-setup-and-their-figures/**',
            // how that library starts npm (for a base branch's packages), Windows too
            'tools/starting-a-program/starting-a-program-on-any-computer.ts',
            'tools/starting-a-program/unpacking-an-archive-with-whichever-tar-comes-first.ts',
            'tests/balance/**',
            // the test helpers the matrix loads, the database-call recorder too (boot.ts loads it through its
            // createRequire function)
            ...helpers,
            'package-lock.json',
            '.nvmrc',
          ]),
        ].sort(),
      );
      const runner = read('tools/balance/run.ts');
      expect(runner).toMatch(/^import \{[^}]*\bisEnginePath\b[^}]*\} from '\.\/engine-paths\.ts';$/m);
      expect(runner).toContain('pageFiles(');
      expect(runner).toMatch(/^ {2}buildSite\(\);$/m);
    },
  );

  // node_modules from a cache (ci.yml's header): in each job that installs, restored first, npm ci only on a miss,
  // and saved straight after it, before any other step can write into node_modules; keyed on the runner, Node's
  // version, the lock file and .npmrc, so a change to any of them installs afresh.
  const NODE_MODULES_KEY =
    "node-modules-${{ runner.os }}-${{ runner.arch }}-node-${{ steps.node.outputs.node-version }}-${{ hashFiles('package-lock.json', '.npmrc') }}";
  function nodeModulesCacheProblems(text: string): string[] {
    const problems: string[] = [];
    for (const block of (text.split(/^jobs:\n/m)[1] ?? '').split(/^(?= {2}[\w-]+:\n)/m)) {
      const id = /^ {2}([\w-]+):\n/.exec(block)?.[1] ?? '';
      const steps = block.split(/^(?= {6}- )/m).slice(1);
      const install = steps.findIndex((st) => /run: npm ci$/m.test(st));
      if (install < 0) continue;
      const [restore = '', npmCi = '', save = ''] = [steps[install - 1], steps[install], steps[install + 1]];
      if (!steps.some((st) => /^ {6}- id: node\n {8}uses: actions\/setup-node@/.test(st)))
        problems.push(`${id}: setup-node has no id "node"`);
      if (!/^ {6}- id: modules\n(?: {8}if: .*\n)? {8}uses: actions\/cache\/restore@v\d+\n/.test(restore))
        problems.push(`${id}: node_modules isn't restored just before npm ci`);
      else if (!restore.includes(`path: node_modules\n`) || !restore.includes(`key: ${NODE_MODULES_KEY}\n`))
        problems.push(`${id}: the restore's path or key is another`);
      if (!/if: .*steps\.modules\.outputs\.cache-hit != 'true'/.test(npmCi))
        problems.push(`${id}: npm ci runs on a hit`);
      if (
        !/uses: actions\/cache\/save@v\d+\n/.test(save) ||
        !/if: .*steps\.modules\.outputs\.cache-hit != 'true'/.test(save) ||
        !save.includes('path: node_modules\n') ||
        !save.includes('key: ${{ steps.modules.outputs.cache-primary-key }}')
      )
        problems.push(`${id}: node_modules isn't saved straight after npm ci, on a miss, under the restore's key`);
    }
    return problems;
  }

  test('every job that installs takes node_modules from a cache, and saves it before anything else runs', () => {
    expect(ids.filter((id) => runs(id).includes('npm ci')).sort()).toEqual(
      [
        'balance',
        'balance-part',
        'browser',
        'changed-tests-at-several-seeds',
        'db',
        'page',
        'simulation',
        'static',
        'static-tests',
        'unit-scenario',
        'unit-scenario-coverage-half',
        'unit-scenario-coverage',
      ].sort(),
    );
    expect(nodeModulesCacheProblems(ci)).toEqual([]);
    // Planted copies: unit-scenario's save moved after its build; npm ci on every run; a key without the lock file.
    const unitScenario = /^ {2}unit-scenario:\n[\s\S]*?(?=^ {2}[\w-]+:\n)/m.exec(ci)?.[0] ?? '';
    const save =
      /\n {6}- if: steps\.modules\.outputs\.cache-hit != 'true'\n {8}uses: actions\/cache\/save@v\d+\n(?: {8,}.+\n)+/.exec(
        unitScenario,
      )?.[0] ?? '';
    expect(save).not.toBe('');
    const moved = unitScenario.replace(save, '\n').replace(/(\n {6}- run: npm run build\n)/, `$1${save}`);
    expect(moved).not.toBe(unitScenario);
    expect(nodeModulesCacheProblems(ci.replace(unitScenario, moved))).toEqual([
      "unit-scenario: node_modules isn't saved straight after npm ci, on a miss, under the restore's key",
    ]);
    const always = ci.replace(
      unitScenario,
      unitScenario.replace(/(- if: )steps\.modules\.outputs\.cache-hit != 'true'(\n {8}run: npm ci\n)/, '$1true$2'),
    );
    expect(nodeModulesCacheProblems(always)).toEqual(['unit-scenario: npm ci runs on a hit']);
    const noLock = ci.replace("hashFiles('package-lock.json', '.npmrc')", "hashFiles('.npmrc')");
    expect(nodeModulesCacheProblems(noLock)).toEqual(["static: the restore's path or key is another"]);
  });

  test('no job lets a failure through, retries or repeats', () => {
    for (const weak of ['continue-on-error', '|| true', '--retries', '--retry', '--repeat-each', '--bail', '--pass']) {
      expect(ci, weak).not.toContain(weak);
    }
  });

  test("the db job lints the database's functions and fails on any finding", () => {
    expect(runs('db')).toContain('supabase db lint --local --level warning --fail-on warning');
  });

  // The generated database types compared with a fresh copy (a stale file fails, every step of the pipe
  // counting), and the access layer's tests, both against the job's local Supabase.
  test("the db job checks the generated types are fresh and runs the access layer's tests", () => {
    const db = jobs.get('db') ?? '';
    const fresh =
      'supabase gen types typescript --local | npx prettier --stdin-filepath src/db/database.types.ts | ' +
      'diff -u src/db/database.types.ts -';
    expect(db).toContain(`        shell: bash\n        run: ${fresh}\n`);
    expect(runs('db')).toContain('npm run test:db');
    // No variable set in front: Windows' own shell, which npm uses there, can't.
    expect(read('package.json')).toContain('"test:db": "vitest run --project db"');
  });

  // The deploy (deploy.yml) and staging (staging.yml): a build job installs (npm ci --ignore-scripts) and builds
  // site/ from this commit's src/ (with Vite), then hands it on as an artifact; the job that
  // publishes it only publishes. The build job can't publish: it reads only, outside any environment, with no secret.
  // The job that publishes, and every job that can write, runs in an environment or reads a secret, runs no npm, no
  // npx and no build. Each workflow is read from its text, job by job (each job's id two spaces in,
  // under "jobs:"), with its comments left out.
  interface Workflow {
    head: string;
    jobs: Map<string, string>;
  }
  function readWorkflow(text: string): Workflow {
    const [head = '', body = ''] = text.replace(/^\s*#.*$/gm, '').split(/^jobs:\n/m);
    const jobs = new Map<string, string>();
    for (const block of body.split(/^(?= {2}[\w-]+:\n)/m)) {
      const id = /^ {2}([\w-]+):\n/.exec(block)?.[1];
      if (id) jobs.set(id, block);
    }
    return { head, jobs };
  }
  // The permissions set at one indent (0: the workflow's, 4: a job's), one "scope: level" each ("{}" is none);
  // undefined when there are none at that indent.
  function permissionsAt(text: string, indent: number): string[] | undefined {
    const pad = ' '.repeat(indent);
    const inline = new RegExp(`^${pad}permissions: *(\\S.*)$`, 'm').exec(text)?.[1];
    if (inline !== undefined) return inline === '{}' ? [] : [inline];
    const listed = new RegExp(`^${pad}permissions:\\n((?:${pad} {2}.+\\n?)*)`, 'm').exec(text)?.[1];
    return listed
      ?.split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  }
  const READS_A_SECRET = /\bsecrets(?:\.|\[| *: *inherit)/;
  // A job can publish or holds a secret when its token can write anything (its own permissions, else the workflow's;
  // with neither, the repository's default, which may write), it runs in an environment, or it reads a secret.
  function canPublishOrHoldsASecret({ head }: Workflow, block: string): boolean {
    const permissions = permissionsAt(block, 4) ?? permissionsAt(head, 0);
    if (!permissions || permissions.some((p) => p.includes('write'))) return true;
    return /^ {4}environment:/m.test(block) || READS_A_SECRET.test(block);
  }
  // npm, npx, another package manager, Vite or the build script, anywhere in the job (setup-node's npm cache too).
  const RUNS_NPM_OR_THE_BUILD = /\b(?:npm|npx|pnpm|yarn|bun|vite)\b|tools\/build/;
  function publishingJobsThatRunNpm(text: string): { checked: string[]; wrong: string[] } {
    const workflow = readWorkflow(text);
    const checked: string[] = [];
    const wrong: string[] = [];
    for (const [id, block] of workflow.jobs) {
      if (!canPublishOrHoldsASecret(workflow, block)) continue;
      checked.push(id);
      for (const line of block.split('\n')) if (RUNS_NPM_OR_THE_BUILD.test(line)) wrong.push(`${id}: ${line.trim()}`);
    }
    return { checked, wrong };
  }
  // A job's `if:`, its folded lines joined; then whether it holds only when `guard` does: the guard is one of the
  // expression's top-level `&&` terms, and no `||` stands at the top level beside them.
  function conditionOf(block: string): string {
    const m = /^ {4}if: *(.*)\n((?: {6,}.*\n?)*)/m.exec(block);
    if (!m) return '';
    const text = /^[>|]-?$/.test(m[1] ?? '') ? (m[2] ?? '') : (m[1] ?? '');
    return text
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^\$\{\{(.*)\}\}$/, '$1')
      .trim();
  }
  function holdsOnlyWhen(condition: string, guard: string): boolean {
    const terms: string[] = [];
    let depth = 0;
    let start = 0;
    for (let i = 0; i < condition.length; i++) {
      const c = condition[i];
      if (c === '(') depth++;
      else if (c === ')') depth--;
      else if (depth === 0 && condition.startsWith('||', i)) return false;
      else if (depth === 0 && condition.startsWith('&&', i)) {
        terms.push(condition.slice(start, i).trim());
        start = i + 2;
      }
    }
    terms.push(condition.slice(start).trim());
    return terms.includes(guard);
  }
  const ON_MAIN = "github.ref == 'refs/heads/main'";
  const STATUS_FUNCTION = /\b(?:always|cancelled|failure)\(\)/;
  // Everything that must hold of the deploy's and staging's jobs, as a list of what doesn't (empty when all holds).
  function buildJobProblems(workflow: Workflow, id: string): string[] {
    const block = workflow.jobs.get(id);
    if (!block) return [`no ${id} job`];
    const problems: string[] = [];
    const permissions = permissionsAt(block, 4);
    if (!permissions) problems.push(`${id}: names no permissions of its own`);
    for (const p of permissions ?? []) if (!/^[a-z-]+: read$/.test(p)) problems.push(`${id}: ${p}`);
    if (/^ {4}environment:/m.test(block)) problems.push(`${id}: runs in an environment`);
    if (READS_A_SECRET.test(block)) problems.push(`${id}: reads a secret`);
    if (!/^ {6}- run: npm ci --ignore-scripts\n\n {6}- run: npm run build\n/m.test(block)) {
      problems.push(`${id}: doesn't install with npm ci --ignore-scripts, then build`);
    }
    // The rulebooks' footers say when their rules last changed, read from the history (R-139, R-461): a shallow
    // checkout has none, and the footers would say "unknown".
    if (!/^ {6}- uses: actions\/checkout@v\d+\n {8}with:\n(?:(?: {10}.*)?\n)* {10}fetch-depth: 0\n/m.test(block)) {
      problems.push(`${id}: doesn't check out the whole history (fetch-depth: 0)`);
    }
    return problems;
  }
  // The build jobs keep the files a page cached before this deploy still names
  // (tools/deploy/keep-the-previous-deploys-files.ts): a step right after the build and right before the upload, which
  // can't be skipped and stops the job at its first failure, so a site without them is never handed on.
  const KEEP = 'node tools/deploy/keep-the-previous-deploys-files.ts site/ --';
  const stepsOf = (block: string): string[] => block.split(/^(?= {6}- )/m).slice(1);
  function keepStepProblems(build: string, upload: RegExp): string[] {
    const steps = stepsOf(build);
    const keep = steps.findIndex((step) => step.includes(KEEP));
    const step = steps[keep];
    if (!step) return ["build: doesn't keep the previous deploy's files"];
    const problems: string[] = [];
    const built = steps.findIndex((s) => /^ {6}- run: npm run build\n/.test(s));
    if (built < 0 || built + 1 !== keep || !upload.test(steps[keep + 1] ?? '')) {
      problems.push("build: doesn't keep the previous deploy's files right after the build, then upload");
    }
    if (/^ {8}(?:if|continue-on-error):/m.test(step))
      problems.push('build: the keep step may be skipped or fail quietly');
    if (!/^ {8}run: \|\n {10}set -euo pipefail\n/m.test(step))
      problems.push("build: the keep step doesn't stop at a failure");
    if (step.includes('||')) problems.push('build: the keep step lets a failure through (||)');
    return problems;
  }
  function deployProblems(text: string): string[] {
    const workflow = readWorkflow(text);
    const problems = buildJobProblems(workflow, 'build');
    const build = workflow.jobs.get('build') ?? '';
    const pagesArtifact = /^ {6}- uses: actions\/upload-pages-artifact@v\d+\n/;
    problems.push(...keepStepProblems(build, pagesArtifact));
    const upload = stepsOf(build).find((step) => pagesArtifact.test(step)) ?? '';
    if (!/^ {8}with:\n {10}path: site\/\n {10}retention-days: 30\n/m.test(upload)) {
      problems.push("build: doesn't upload site/ as the Pages artifact, kept 30 days");
    }
    if (!holdsOnlyWhen(conditionOf(build), "needs.ci.result == 'success'"))
      problems.push('build: not only once CI passed');
    const deploy = workflow.jobs.get('deploy') ?? '';
    if (!/^ {4}needs: (?:build|\[(?:[\w-]+, )*build(?:, [\w-]+)*\])$/m.test(deploy))
      problems.push("deploy: doesn't need build");
    // The previous deploy is the newest run whose deploy job published: a run that succeeded with its deploy job
    // skipped (#184 to #186) published nothing.
    const keep = stepsOf(build).find((step) => step.includes(KEEP));
    if (keep && !keep.includes('select(.name == "deploy" and .conclusion == "success")'))
      problems.push('build: the keep step may take a run that published nothing as the previous deploy');
    const deployCondition = conditionOf(deploy);
    if (!holdsOnlyWhen(deployCondition, ON_MAIN)) problems.push('deploy: not only on main');
    if (!holdsOnlyWhen(deployCondition, "needs.build.result == 'success'"))
      problems.push('deploy: not only once the build succeeded');
    // Without a status function GitHub adds success(), which reads every job before deploy, not only build: deploy is
    // then skipped whenever migrate-production is (every merge without a migration; #184 to #186). always() would
    // publish on a cancelled run. So !cancelled(), and no other.
    if (
      !holdsOnlyWhen(deployCondition, '!cancelled()') ||
      STATUS_FUNCTION.test(deployCondition.replace('!cancelled()', ''))
    )
      problems.push('deploy: its status function is not !cancelled() alone');
    if (!/^ {4}environment:\n {6}name: github-pages$/m.test(deploy))
      problems.push('deploy: not in the github-pages environment');
    const steps = deploy.match(/^ {6}- /gm) ?? [];
    if (steps.length !== 1 || !/^ {8}uses: actions\/deploy-pages@v\d+$/m.test(deploy)) {
      problems.push(`deploy: ${String(steps.length)} steps, not only actions/deploy-pages`);
    }
    if (!holdsOnlyWhen(conditionOf(workflow.jobs.get('migrate-production') ?? ''), ON_MAIN)) {
      problems.push('migrate-production: not only on main');
    }
    return problems;
  }
  function stagingProblems(text: string): string[] {
    const workflow = readWorkflow(text);
    const problems = buildJobProblems(workflow, 'build');
    const build = workflow.jobs.get('build') ?? '';
    const handOff =
      /^ {6}- (?:name: .*\n {8})?uses: actions\/upload-artifact@v\d+\n {8}with:\n {10}name: site\n {10}path: site\/\n/m;
    if (!handOff.test(build)) problems.push("build: doesn't upload site/ as the artifact site");
    problems.push(...keepStepProblems(build, /^ {6}- (?:name: .*\n {8})?uses: actions\/upload-artifact@v\d+\n/));
    const staging = workflow.jobs.get('staging') ?? '';
    if (!/^ {4}needs: build$/m.test(staging)) problems.push("staging: doesn't need build");
    const download = staging.search(
      /^ {6}- (?:name: .*\n {8})?uses: actions\/download-artifact@v\d+\n {8}with:\n {10}name: site\n {10}path: site\/\n/m,
    );
    const config = staging.indexOf('> site/kc-config.js');
    const publish = staging.indexOf('cp -R site/. staging-repo/');
    if (!(download > 0 && download < config && config < publish)) {
      problems.push("staging: doesn't download site/, then write its kc-config.js, then publish it");
    }
    return problems;
  }
  // The same text with `from` replaced by `to` inside one job only: how a planted copy changes one job.
  function inJob(text: string, id: string, from: string | RegExp, to: string): string {
    const start = text.search(new RegExp(`^ {2}${id}:\\n`, 'm'));
    const rest = text.slice(start + 1).search(/^ {2}[\w-]+:\n/m);
    const end = rest < 0 ? text.length : start + 1 + rest;
    const changed = text.slice(start, end).replace(from, to);
    expect(changed, `${id}: the plant changed nothing`).not.toBe(text.slice(start, end));
    return text.slice(0, start) + changed + text.slice(end);
  }
  const workflows = fs
    .readdirSync(path.join(ROOT, '.github', 'workflows'))
    .filter((f) => f.endsWith('.yml'))
    .map((f) => ({ f, text: read(`.github/workflows/${f}`) }));
  const deployText = read('.github/workflows/deploy.yml');
  const stagingText = read('.github/workflows/staging.yml');

  test('deploy runs this workflow first', () => {
    expect(deployText).toMatch(/^ {2}ci:\n {4}uses: \.\/\.github\/workflows\/ci\.yml$/m);
  });

  test('deploy builds site/ in a job that can only read, and publishes it, on main only, in a job that only publishes', () => {
    expect(deployProblems(deployText)).toEqual([]);
  });

  test('staging builds site/ in a job that can only read, and publishes it in a job that runs no npm', () => {
    expect(stagingProblems(stagingText)).toEqual([]);
  });

  test("deploy's and staging's build jobs check out the whole history, for the rulebooks' dates (planted: shallow)", () => {
    const shallow = (text: string) => inJob(text, 'build', /^ {10}fetch-depth: 0\n/m, '');
    const problem = "build: doesn't check out the whole history (fetch-depth: 0)";
    expect(deployProblems(shallow(deployText))).toEqual([problem]);
    expect(stagingProblems(shallow(stagingText))).toEqual([problem]);
    const two = (text: string) => inJob(text, 'build', /^( {10})fetch-depth: 0\n/m, '$1fetch-depth: 2\n');
    expect(deployProblems(two(deployText))).toEqual([problem]);
  });

  // Staging runs on pull_request, so its build job checks out GitHub's test merge of the pull request into its base
  // (github.sha), not the pull request's last commit: the footers' build line names the merge. The "On staging"
  // comment names both (#187's said only the head, while the build line said the merge).
  function stagingCommentProblems(text: string): string[] {
    const workflow = readWorkflow(text);
    const problems: string[] = [];
    if (/^ {10}ref:/m.test(workflow.jobs.get('build') ?? '')) problems.push('build: checks out another commit');
    const comment = stepsOf(workflow.jobs.get('staging') ?? '').find((s) => s.includes('staging.ts comment')) ?? '';
    if (!comment) return [...problems, 'staging: no "On staging" comment'];
    if (!/^ {10}BUILT_SHA: \$\{\{ github\.sha \}\}$/m.test(comment))
      problems.push('staging: the comment is not told the commit the build job built');
    if (!/^ {10}PR_SHA: \$\{\{ github\.event\.pull_request\.head\.sha \}\}$/m.test(comment))
      problems.push("staging: the comment is not told the pull request's last commit");
    return problems;
  }
  test('the "On staging" comment is told the commit staging built and the pull request\'s last commit', () => {
    expect(stagingCommentProblems(stagingText)).toEqual([]);
    const comment = /^( {6}- name: Comment on the pull requests\n(?: {8}.*\n)+)/m;
    const withoutBuilt = inJob(stagingText, 'staging', /^ {10}BUILT_SHA: .*\n/m, '');
    expect(stagingCommentProblems(withoutBuilt)).toEqual([
      'staging: the comment is not told the commit the build job built',
    ]);
    const headAsBuilt = inJob(
      stagingText,
      'staging',
      /^( {10}BUILT_SHA: ).*$/m,
      '$1${{ github.event.pull_request.head.sha }}',
    );
    expect(stagingCommentProblems(headAsBuilt)).toEqual([
      'staging: the comment is not told the commit the build job built',
    ]);
    expect(stagingCommentProblems(inJob(stagingText, 'staging', comment, ''))).toEqual([
      'staging: no "On staging" comment',
    ]);
    const buildsHead = inJob(
      stagingText,
      'build',
      /^( {10}persist-credentials: false\n)/m,
      '$1          ref: ${{ github.event.pull_request.head.sha }}\n',
    );
    expect(stagingCommentProblems(buildsHead)).toEqual(['build: checks out another commit']);
  });

  // The automatic tries sign in as staging's test accounts, so they run in a job of their own that may only read and holds
  // the accounts' password alone: neither staging's database address nor the key its site is published with.
  test("staging's tries run once the site is up, and may only read, with the test accounts' password alone", () => {
    const tries = readWorkflow(stagingText).jobs.get('tries') ?? '';
    expect(tries).toMatch(/^ {4}needs: staging$/m);
    expect(permissionsAt(tries, 4)).toEqual(['contents: read']);
    expect(tries).toMatch(/^ {4}environment:\n {6}name: staging\n {6}deployment: false\n/m);
    expect([...tries.matchAll(/secrets\.(\w+)/g)].map((m) => m[1])).toEqual(['STAGING_TEST_PASSWORD']);
    expect([...tries.matchAll(/^ +(?:- )?run: (.+)$/gm)].map((m) => m[1])).toEqual([
      'node .github/scripts/staging-tries.ts',
    ]);
    expect(tries).not.toMatch(/continue-on-error|\|\|/);
  });

  // Each TypeScript script a workflow runs with Node says it is a module: its name ends .mts, or the package.json nearest
  // its folder says "type": "module". Otherwise Node parses it as CommonJS first, fails, parses it again as a module and
  // prints MODULE_TYPELESS_PACKAGE_JSON (the deploy's keep step did on every deploy, #187, #188). The repository's own
  // package.json has no type: its one .js file, eslint.config.js, is CommonJS.
  function moduleTypeOf(dir: string, files: (f: string) => string | undefined): string | undefined {
    for (let d = dir; ; d = path.posix.dirname(d)) {
      const text = files(d === '.' ? 'package.json' : `${d}/package.json`);
      if (text !== undefined) return (JSON.parse(text) as { type?: string }).type;
      if (d === '.') return undefined;
    }
  }
  const repositoryFile = (f: string) => (fs.existsSync(path.join(ROOT, f)) ? read(f) : undefined);
  // A workflow that checks out only some files (sparse-checkout, balance-report.yml) sees only those.
  function typelessScripts(texts: { f: string; text: string }[], files = repositoryFile): string[] {
    return texts.flatMap(({ f, text }) => {
      const sparse = [...text.matchAll(/sparse-checkout: \|\n((?: {12}.+\n)+)/g)].map((m) =>
        (m[1] ?? '').trim().split(/\s+/),
      );
      const seen = (g: string) => (sparse.every((list) => list.includes(g)) ? files(g) : undefined);
      return [...new Set([...text.matchAll(/\bnode ((?:[\w.-]+\/)*[\w.-]+\.ts)\b/g)].map((m) => m[1] ?? ''))]
        .filter((script) => moduleTypeOf(path.posix.dirname(script), seen) !== 'module')
        .map((script) => `${f}: ${script}`);
    });
  }
  test('each TypeScript script a workflow runs with Node says it is a module', () => {
    const scripts = workflows.flatMap(({ text }) => [...text.matchAll(/\bnode ([\w./-]+\.m?ts)\b/g)].map((m) => m[1]));
    expect(scripts).toContain('tools/deploy/keep-the-previous-deploys-files.ts');
    expect(scripts).toEqual(
      expect.arrayContaining([
        '.github/scripts/dangerous-paths.ts',
        '.github/scripts/migrations.ts',
        '.github/scripts/staging.ts',
      ]),
    );
    expect(typelessScripts(workflows)).toEqual([]);
    // Planted: the keep step's script in a folder whose nearest package.json has no type (the repository's); the
    // folder's package.json gone; and renamed .mts, which needs none.
    const keepIn = (dir: string) => deployText.replace(/node tools\/deploy\//g, `node ${dir}`);
    expect(typelessScripts([{ f: 'deploy.yml', text: keepIn('tools/') }])).toEqual([
      'deploy.yml: tools/keep-the-previous-deploys-files.ts',
    ]);
    const withoutIt = (f: string) => (f === 'tools/deploy/package.json' ? undefined : repositoryFile(f));
    expect(typelessScripts([{ f: 'deploy.yml', text: deployText }], withoutIt)).toEqual([
      'deploy.yml: tools/deploy/keep-the-previous-deploys-files.ts',
    ]);
    const renamed = keepIn('tools/').replace(/keep-the-previous-deploys-files\.ts/g, 'keep.mts');
    expect(typelessScripts([{ f: 'deploy.yml', text: renamed }])).toEqual([]);
    // The balance report's sparse checkout without the script's package.json: Node never sees it.
    const report = read('.github/workflows/balance-report.yml');
    const notCheckedOut = report.replace(/^ {12}tools\/github\/package\.json\n/gm, '');
    expect(notCheckedOut).not.toBe(report);
    expect(typelessScripts([{ f: 'balance-report.yml', text: notCheckedOut }])).toEqual([
      'balance-report.yml: tools/github/balance-comment.ts',
    ]);
    // The same for the dangerous-paths warning's sparse checkout of the base commit.
    const warning = read('.github/workflows/dangerous-paths.yml');
    const withoutTheType = warning.replace(/^ {12}\.github\/scripts\/package\.json\n/gm, '');
    expect(withoutTheType).not.toBe(warning);
    expect(typelessScripts([{ f: 'dangerous-paths.yml', text: withoutTheType }])).toEqual([
      'dangerous-paths.yml: .github/scripts/dangerous-paths.ts',
    ]);
  });

  test('no job that can publish, runs in an environment or reads a secret runs npm, npx or the build, in any workflow', () => {
    const checked: string[] = [];
    for (const { f, text } of workflows) {
      const found = publishingJobsThatRunNpm(text);
      expect(found.wrong, f).toEqual([]);
      checked.push(...found.checked.map((id) => `${f} ${id}`));
    }
    expect(checked).toEqual(
      expect.arrayContaining(['deploy.yml migrate-production', 'deploy.yml deploy', 'staging.yml staging']),
    );
    expect(checked).not.toContain('deploy.yml build');
    expect(checked).not.toContain('staging.yml build');
  });

  test('planted copies are caught: npm or the build where it publishes, a build job that can write, a missing main guard', () => {
    const npmStep = '      - run: npm ci --ignore-scripts\n\n';
    // An npm step in the job that publishes.
    const deployWithNpm = inJob(deployText, 'deploy', /^( {6}- id: deployment\n)/m, `${npmStep}$1`);
    expect(publishingJobsThatRunNpm(deployWithNpm).wrong).toEqual(['deploy: - run: npm ci --ignore-scripts']);
    expect(deployProblems(deployWithNpm)).toEqual(['deploy: 2 steps, not only actions/deploy-pages']);
    const stagingWithNpm = inJob(stagingText, 'staging', /^( {6}- name: Write the staging config\n)/m, `${npmStep}$1`);
    expect(publishingJobsThatRunNpm(stagingWithNpm).wrong).toEqual(['staging: - run: npm ci --ignore-scripts']);
    // The build back in the staging job, in place of the download.
    const download = /^ {6}- name: Download the site the build job built\n(?: {8}.*\n)+\n/m;
    const rebuilt = inJob(stagingText, 'staging', download, `${npmStep}      - run: npm run build\n\n`);
    expect(publishingJobsThatRunNpm(rebuilt).wrong).toEqual([
      'staging: - run: npm ci --ignore-scripts',
      'staging: - run: npm run build',
    ]);
    expect(stagingProblems(rebuilt)).toEqual([
      "staging: doesn't download site/, then write its kc-config.js, then publish it",
    ]);
    // A build job that can write.
    const writes = (text: string, scope: string) =>
      inJob(text, 'build', /^( {4}permissions:\n {6}contents: read\n)/m, `$1      ${scope}: write\n`);
    const deployBuildWrites = writes(deployText, 'pages');
    expect(deployProblems(deployBuildWrites)).toEqual(['build: pages: write']);
    expect(publishingJobsThatRunNpm(deployBuildWrites).wrong).toEqual([
      'build: cache: npm',
      'build: - run: npm ci --ignore-scripts',
      'build: - run: npm run build',
    ]);
    expect(stagingProblems(writes(stagingText, 'pull-requests'))).toEqual(['build: pull-requests: write']);
    // A build job in an environment, or reading a secret.
    const inAnEnvironment = inJob(deployText, 'build', /^( {4}permissions:\n)/m, '    environment: github-pages\n$1');
    expect(deployProblems(inAnEnvironment)).toEqual(['build: runs in an environment']);
    const withASecret = inJob(
      stagingText,
      'build',
      /^( {6}- run: npm run build\n)/m,
      '$1        env:\n          KEY: ${{ secrets.STAGING_DEPLOY_KEY }}\n',
    );
    expect(stagingProblems(withASecret)).toEqual(['build: reads a secret']);
    // The publishing job's condition: its main guard dropped, or let through by an "or"; without the build's result;
    // with no status function (as #184 to #186 had: skipped on every merge without a migration), or always().
    const deployIf = /^ {4}if: .*\n/m;
    const deployWhen = (condition: string) => inJob(deployText, 'deploy', deployIf, `    if: \${{ ${condition} }}\n`);
    const BUILT = "needs.build.result == 'success'";
    expect(deployProblems(deployWhen(`!cancelled() && ${BUILT}`))).toEqual(['deploy: not only on main']);
    const orAnyRun = `!cancelled() && ${BUILT} && (${ON_MAIN} || github.event_name == 'workflow_dispatch')`;
    expect(deployProblems(deployWhen(orAnyRun))).toEqual(['deploy: not only on main']);
    expect(deployProblems(deployWhen(`!cancelled() && ${ON_MAIN}`))).toEqual([
      'deploy: not only once the build succeeded',
    ]);
    expect(deployProblems(deployWhen(`${BUILT} && ${ON_MAIN}`))).toEqual([
      'deploy: its status function is not !cancelled() alone',
    ]);
    expect(deployProblems(deployWhen(`always() && ${BUILT} && ${ON_MAIN}`))).toEqual([
      'deploy: its status function is not !cancelled() alone',
    ]);
    expect(deployProblems(inJob(deployText, 'deploy', deployIf, `    if: ${ON_MAIN}\n`))).toEqual([
      'deploy: not only once the build succeeded',
      'deploy: its status function is not !cancelled() alone',
    ]);
    expect(deployProblems(inJob(deployText, 'deploy', deployIf, ''))).toEqual([
      'deploy: not only on main',
      'deploy: not only once the build succeeded',
      'deploy: its status function is not !cancelled() alone',
    ]);
    expect(deployProblems(inJob(deployText, 'deploy', 'name: github-pages', 'name: production'))).toEqual([
      'deploy: not in the github-pages environment',
    ]);
    // migrate-production's main guard dropped.
    const migrate = inJob(deployText, 'migrate-production', ` && ${ON_MAIN}`, '');
    expect(deployProblems(migrate)).toEqual(['migrate-production: not only on main']);
  });

  test('planted copies are caught: the keep step left out, moved, skippable or let fail, the artifact kept a day', () => {
    const keepStep = /^ {6}- name: Keep the previous deploy's files\n(?: {8}.*\n)+\n/m;
    // Left out.
    expect(deployProblems(inJob(deployText, 'build', keepStep, ''))).toEqual([
      "build: doesn't keep the previous deploy's files",
    ]);
    expect(stagingProblems(inJob(stagingText, 'build', keepStep, ''))).toEqual([
      "build: doesn't keep the previous deploy's files",
    ]);
    // After the upload: the site handed on lacks the files.
    const step = keepStep.exec(deployText)?.[0] ?? '';
    const moved = inJob(inJob(deployText, 'build', keepStep, ''), 'build', /(retention-days: 30\n)/, `$1\n${step}`);
    expect(deployProblems(moved)).toEqual([
      "build: doesn't keep the previous deploy's files right after the build, then upload",
    ]);
    // Skippable, or allowed to fail.
    const runLine = /^( {8}run: \|\n)/m;
    expect(deployProblems(inJob(deployText, 'build', runLine, '        continue-on-error: true\n$1'))).toEqual([
      'build: the keep step may be skipped or fail quietly',
    ]);
    expect(
      stagingProblems(inJob(stagingText, 'build', runLine, "        if: github.event_name == 'push'\n$1")),
    ).toEqual(['build: the keep step may be skipped or fail quietly']);
    expect(stagingProblems(inJob(stagingText, 'build', / {10}set -euo pipefail\n/, ''))).toEqual([
      "build: the keep step doesn't stop at a failure",
    ]);
    const orTrue = (text: string) =>
      inJob(text, 'build', /(--previous "\$RUNNER_TEMP\/previous-site")\n/, '$1 || true\n');
    expect(deployProblems(orTrue(deployText))).toEqual(['build: the keep step lets a failure through (||)']);
    expect(stagingProblems(orTrue(stagingText))).toEqual(['build: the keep step lets a failure through (||)']);
    // The previous deploy taken as the newest successful run, as #185 had: a run whose deploy job was skipped counts.
    const lookup = /^ {10}ids=\$\(gh api [\s\S]*?^ {10}done\n/m;
    const newestSuccess = `          run=$(gh api "$runs" --jq "[.workflow_runs[] | select(.id != $GITHUB_RUN_ID)][0].id // empty")\n`;
    expect(deployProblems(inJob(deployText, 'build', lookup, newestSuccess))).toEqual([
      'build: the keep step may take a run that published nothing as the previous deploy',
    ]);
    // The Pages artifact kept for the default day: the next deploy, a day later, would find no previous files.
    expect(deployProblems(inJob(deployText, 'build', 'retention-days: 30', 'retention-days: 1'))).toEqual([
      "build: doesn't upload site/ as the Pages artifact, kept 30 days",
    ]);
  });

  // Every install in the deploy's and staging's jobs (what they build is published), and in every job of any workflow
  // that holds a secret or a token, is from the lock file without its packages' install scripts: npm ci
  // --ignore-scripts, nothing else (the build needs none). What a workflow sets above "jobs:" counts for every job in it.
  const HOLDS_A_SECRET = /secrets\.|github\.token|id-token: write|pages: write|environment:/;
  const AN_INSTALL = /\bnpm +(?:ci|install|i|add|update|rebuild)\b.*$/gm;
  function installsInJobsWithSecrets(text: string, everyJob = false): { checked: string[]; wrong: string[] } {
    const { head, jobs } = readWorkflow(text);
    const checked: string[] = [];
    const wrong: string[] = [];
    for (const [id, block] of jobs) {
      if (!everyJob && !HOLDS_A_SECRET.test(head + block)) continue;
      for (const [install] of block.matchAll(AN_INSTALL)) {
        checked.push(id);
        if (install.trim() !== 'npm ci --ignore-scripts') wrong.push(`${id}: ${install.trim()}`);
      }
    }
    return { checked, wrong };
  }
  const PUBLISHED = new Set(['deploy.yml', 'staging.yml']);

  test("every install in the deploy's and staging's jobs, and in every job that holds a secret or a token, is npm ci --ignore-scripts", () => {
    const checked: string[] = [];
    for (const { f, text } of workflows) {
      const found = installsInJobsWithSecrets(text, PUBLISHED.has(f));
      expect(found.wrong, f).toEqual([]);
      checked.push(...found.checked.map((id) => `${f} ${id}`));
    }
    expect(checked).toEqual(expect.arrayContaining(['deploy.yml build', 'staging.yml build']));
  });

  test('a planted install any other way is caught, in the build jobs and in a job that gains a secret', () => {
    expect(installsInJobsWithSecrets(deployText.replace('npm ci --ignore-scripts', 'npm ci'), true).wrong).toEqual([
      'build: npm ci',
    ]);
    expect(
      installsInJobsWithSecrets(stagingText.replace('npm ci --ignore-scripts', 'npm install'), true).wrong,
    ).toEqual(['build: npm install']);
    // ci.yml's jobs hold none today; one that gains a secret falls under the rule.
    expect(installsInJobsWithSecrets(ci).wrong).toEqual([]);
    const planted = ci.replace(/^( {2}unit-scenario:\n)/m, '$1    environment: production\n');
    expect(installsInJobsWithSecrets(planted).wrong).toEqual(['unit-scenario: npm ci']);
  });
});

// The nightly run: every night, npm run test:full on Linux with a random seed it prints first, and beside it
// every check and test on Windows, as CI runs them on Linux, so a change can't break Windows unseen (the maintainers'
// decision of 7 December 2026). It blocks nothing, and it may only read.
describe('the nightly run', () => {
  const wf = read('.github/workflows/nightly.yml');
  // Each job's text, by its id: from its "  <id>:" line to the next job's.
  const jobs = new Map(
    wf
      .slice(wf.indexOf('\njobs:\n'))
      .split(/\n(?= {2}[\w-]+:\n)/)
      .slice(1)
      .map((job) => [/^ {2}([\w-]+):/.exec(job)?.[1] ?? '', job]),
  );
  const runsOf = (job: string) => [...job.matchAll(/^ +(?:- )?run: (.+)$/gm)].map((m) => m[1]);
  const runs = runsOf(jobs.get('full') ?? '');

  test('it runs every night, and by hand with a seed to repeat', () => {
    expect(wf).toMatch(/^on:\n {2}schedule:\n {4}- cron: '[\d *]+'\n {2}workflow_dispatch:\n {4}inputs:\n {6}seed:\n/m);
  });

  test('it may only read', () => {
    expect(wf).toMatch(/^permissions:\n {2}contents: read\n\n/m);
    expect(wf.match(/permissions:/g)).toHaveLength(1);
    expect([...jobs.keys()]).toEqual(['full', 'windows']);
    for (const [id, job] of jobs) expect(job, id).toContain('persist-credentials: false');
  });

  test('it runs npm run test:full with the random seed it printed first, and lets no failure through', () => {
    // The install, then the seed, then the run.
    expect(jobs.get('full')).toMatch(/^ {4}runs-on: ubuntu-[\d.]+$/m);
    expect(runs).toEqual(['npm ci', '|', 'npm run test:full']);
    expect(wf).toMatch(
      /^ {6}- run: npm run test:full\n {8}env:\n {10}KC_SEED: \$\{\{ steps\.seed\.outputs\.seed \}\}\n/m,
    );
    expect(wf).toContain('/dev/urandom');
    expect(wf).toContain('echo "KC_SEED=$seed"');
    expect(wf).toContain('>> "$GITHUB_STEP_SUMMARY"');
    for (const weak of ['continue-on-error', '|| true', '--retries', '--retry', '--repeat-each', '--bail', '--pass']) {
      expect(wf, weak).not.toContain(weak);
    }
    // The seed given by hand reaches the script as environment only, never inside a run line.
    expect(wf).toContain('GIVEN: ${{ inputs.seed }}');
    for (const block of wf.split(/\n {6}- /)) {
      const run = /run: (\|[\s\S]*?)(?=\n {8}\w|$)|run: (.+)/.exec(block)?.[0] ?? '';
      expect(run, block).not.toContain('${{');
    }
  });

  test("a second job runs CI's checks, every test and the browser specs on Windows, at the pull requests' seed", () => {
    const windows = jobs.get('windows') ?? '';
    expect(windows).toMatch(/^ {4}runs-on: windows-\d{4}$/m);
    expect(runsOf(windows)).toEqual([
      'npm ci',
      'npm run typecheck',
      'npm run lint',
      'npm run lint:arch',
      'npm run format:check',
      'npm run ratchet',
      'npm test',
      'npx playwright install chromium',
      'npx playwright test',
    ]);
    // The same seed, sizes and number of files at once as on any computer: a red Windows night is Windows's.
    for (const setting of ['KC_SEED', 'KC_FULL', 'KC_JOBS']) expect(windows, setting).not.toContain(setting);
  });
});

// Supabase pauses staging's free project after a week in which its database was asked too little: "a few user requests
// to the database each day" keep it awake (its docs). So a workflow asks it something several times a day.
describe('the call that keeps staging awake', () => {
  const wf = read('.github/workflows/keep-staging-awake.yml');

  test('it runs four times a day, every day, and by hand', () => {
    expect(wf).toMatch(/^on:\n {2}schedule:\n {4}- cron: '\d+ \*\/6 \* \* \*'\n {2}workflow_dispatch:\n\n/m);
  });

  test("it may only read, makes no deployment, and holds staging's public address and key, no secret", () => {
    expect(wf).toMatch(/^permissions:\n {2}contents: read\n\n/m);
    expect(wf.match(/^ *permissions:/gm)).toHaveLength(1);
    expect(wf).toMatch(/^ {4}environment:\n {6}name: staging\n {6}deployment: false\n/m);
    expect(wf).not.toMatch(/\bsecrets\b\s*[.[]/);
    expect([...wf.matchAll(/\$\{\{ (.+?) \}\}/g)].map((m) => m[1])).toEqual([
      'vars.STAGING_SUPABASE_URL',
      'vars.STAGING_SUPABASE_KEY',
    ]);
  });

  test('it asks by the staging script, and lets no failure through', () => {
    expect([...wf.matchAll(/^ +(?:- )?run: (.+)$/gm)].map((m) => m[1])).toEqual([
      'node .github/scripts/staging.ts keep-awake',
    ]);
    expect(wf).not.toMatch(/continue-on-error|\|\|/);
  });
});

// The mutant scorer (tools/mutants/run.ts) measures the tests, so a change to it is talked through with a maintainer;
// and its run is local only: no workflow runs it (it stops when CI is set, too).
describe('the mutant scorer', () => {
  const scorerFiles = ['tools/mutants/run.ts', 'tools/mutants/a-helper-added-later.ts'];
  const undangerous = (listText: string) =>
    scorerFiles.filter((f) => !dangerous.isDangerous(f, dangerous.parsePaths(listText)));
  const workflowsThatScoreMutants = (texts: { f: string; text: string }[]) =>
    texts.filter(({ text }) => /\bnpm run(?:-script)? mutants\b|\btools\/mutants\b/.test(text)).map(({ f }) => f);

  test('it is a dangerous path (planted: its line gone from the list)', () => {
    const list = read('.github/dangerous-paths');
    expect(undangerous(list)).toEqual([]);
    const without = list.replace(/^tools\/mutants\/\*\*\n/m, '');
    expect(without).not.toBe(list);
    expect(undangerous(without)).toEqual(scorerFiles);
  });

  test('no workflow runs it (planted: a step running npm run mutants, one naming tools/mutants)', () => {
    const workflows = fs
      .readdirSync(path.join(ROOT, '.github', 'workflows'))
      .filter((f) => f.endsWith('.yml'))
      .map((f) => ({ f, text: read(`.github/workflows/${f}`) }));
    expect(workflows.map(({ f }) => f)).toContain('nightly.yml');
    expect(workflowsThatScoreMutants(workflows)).toEqual([]);
    const nightly = read('.github/workflows/nightly.yml');
    const step = (run: string) => nightly.replace(/^( +)- run: npm run test:full.*$/m, `$&\n$1- run: ${run}`);
    expect(step('npm run mutants -- /tmp/mutants')).not.toBe(nightly);
    for (const run of ['npm run mutants -- /tmp/mutants', 'npx tsx tools/mutants/run.ts /tmp/mutants'])
      expect(workflowsThatScoreMutants([{ f: 'nightly.yml', text: step(run) }]), run).toEqual(['nightly.yml']);
  });
});

describe('dangerous paths', () => {
  test('every harness file gets the warning', () => {
    const globs = dangerous.parsePaths(read('.github/dangerous-paths'));
    const harness = [
      '.claude/settings.json',
      'tsconfig.json',
      'vitest.config.mts',
      'playwright.config.ts',
      'eslint.config.js',
      '.dependency-cruiser.cjs',
      '.dependency-cruiser.mts',
      '.dependency-cruiser-known-violations.json',
      'eslint-suppressions.json',
      'tools/eslint-rules/html-is-built-only-through-kc-html.ts',
      'tools/eslint-rules/index.ts',
      'tools/eslint-rules/package.json',
      'tools/eslint-rules/no-random-or-argument-less-sort-comparator.ts',
      'tools/eslint-rules/big-tables-and-profiles-are-read-by-named-columns.ts',
      'knip.json',
      'knip.ts',
      '.nvmrc',
      '.npmrc',
      'package.json',
      'package-lock.json',
      'tests/setup/each.ts',
      'tests/setup/global.ts',
      'tests/setup/fixed.mts',
      'tests/setup/the-test-levels.mts',
      'tests/ratchet.json',
      'tests/static/harness.test.ts',
      'tests/balance/matrix.test.ts',
      'tools/balance/run.ts',
      'tools/balance/engine-paths.ts',
      'tools/balance/report.ts',
      'tools/balance/package.json',
      'tools/github/balance-comment.ts',
      'tools/github/package.json',
      'tools/hooks/after-edit.ts',
      'tools/hooks/before-stop.ts',
      'tools/checking-the-code/check.ts',
      'tools/the-ratchet/ratchet.ts',
      'tools/building-the-site/build.ts',
      'tools/the-sites-pages/pages.ts',
      'tools/the-dev-server/dev.ts',
      'tools/deploy/keep-the-previous-deploys-files.ts',
      'tools/deploy/package.json',
      'tests/lib/engine.ts',
      '.github/workflows/ci.yml',
      '.github/workflows/balance-report.yml',
      '.github/workflows/nightly.yml',
      'tests/setup/fast-check.ts',
    ];
    expect(harness.filter((f) => !dangerous.isDangerous(f, globs))).toEqual([]);
  });

  test("the balance baselines are checked by CI's balance job, so a change to play isn't flagged for its data", () => {
    const globs = dangerous.parsePaths(read('.github/dangerous-paths'));
    for (const f of ['tests/balance/baseline/matrix.json', 'tests/balance/baseline/noise.json']) {
      expect(dangerous.isDangerous(f, globs), f).toBe(false);
    }
  });
});

describe('the ratchet', () => {
  // This tree's counts and its code files, made once for the tests below that read them, as they are (measure() runs
  // knip: made once, not once a test).
  let counted: Counts = {};
  let files: ReturnType<typeof theCodeFiles> = [];
  beforeAll(
    () => {
      counted = measure();
      files = theCodeFiles();
    },
    timeLimitForTheWork({ toolRuns: 1, everyFileReads: 1 }).timeout,
  );

  test('npm run ratchet reads tests/ratchet.json', () => {
    expect(pkg.scripts['ratchet']).toBe('tsx tools/the-ratchet/ratchet.ts');
    expect(path.relative(ROOT, BASELINE_FILE)).toBe(path.join('tests', 'ratchet.json'));
  });

  // The engine's checks of a unit by its type's name: a comparison planted in a file of
  // src/engine/ raises unitNameChecksInEngine by one, and the ratchet fails on it; one planted in src/engine/rules/ (the
  // registry's effects, which ask their content rows) or in a page's code isn't counted.
  test.for([
    ['src/engine/battle/x.ts', 1],
    ['src/engine/rules/x.ts', 0],
    ['src/ui/gm/x.ts', 0],
  ] as const)('a unit-name comparison planted in %s raises unitNameChecksInEngine by %i', ([file, rise]) => {
    const asTheyAre = { ...readBaseline(), unitNameChecksInEngine: unitNameChecksInEngine(files) };
    expect(asTheyAre.unitNameChecksInEngine).toBe(readBaseline()['unitNameChecksInEngine']);
    const planted = {
      ...asTheyAre,
      unitNameChecksInEngine: unitNameChecksInEngine([
        ...files,
        [file, "export const planted = (t: string): boolean => t === 'Goblin Horde';\n"],
      ]),
    };
    expect(planted.unitNameChecksInEngine).toBe(asTheyAre.unitNameChecksInEngine + rise);
    const { rose } = compare(asTheyAre, planted);
    expect(rose).toHaveLength(rise);
    expect(rose.filter((r) => /^unitNameChecksInEngine rose from \d+ to \d+\./.test(r))).toEqual(rose);
  });

  test('no count is above its baseline', () => {
    const { rose } = compare(readBaseline(), counted);
    expect(rose, 'Lower what rose, or, if the rise is right, talk it through with a maintainer.').toEqual([]);
  });

  // src/ has no JavaScript but public/'s two classic scripts (copied as they are). ESLint's suppressions are counted
  // from their file (above), so they only fall; its warnings aren't counted, since no rule warns.
  test("it counts ESLint's suppressions and public/'s two scripts", () => {
    const now = counted;
    expect(now['eslintSuppressions']).toBe(eslintSuppressions());
    // the list is empty, so that it counts is shown on a planted one: the sum of the counts, not the entries
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-suppressions-counted-'));
    const planted = path.join(dir, 'planted.json');
    fs.writeFileSync(
      planted,
      JSON.stringify({ 'a.ts': { x: { count: 3 }, y: { count: 1 } }, 'b.ts': { x: { count: 2 } } }),
    );
    expect(eslintSuppressions(planted)).toBe(6);
    fs.rmSync(dir, { recursive: true, force: true });
    expect(now).not.toHaveProperty('eslintWarnings');
    expect(now['sourceJavascriptFiles']).toBe(2);
  });

  // The import rules' known violations and knip's findings are counted, so they only fall. The known violations are the
  // entries of dependency-cruiser's own list, the one npm run lint:arch lets through.
  test("it counts the import rules' known violations and what knip finds unused", () => {
    const now = counted;
    const known = JSON.parse(read(KNOWN_ARCHITECTURE_VIOLATIONS_FILE)) as unknown[];
    expect(now['knownArchitectureViolations']).toBe(known.length);
    // (that unusedCode counts what knip finds: tests/static/the-architecture-rules-refuse-planted-imports-cycles-and-
    // unused-code.test.ts, on planted unused code)
    expect(now['unusedCode']).toBeTypeOf('number');
    for (const key of ['knownArchitectureViolations', 'unusedCode']) expect(readBaseline()[key], key).toBeDefined();
  });
});

// The architecture rules: dependency-cruiser's layers and no cycle, every rule an error,
// with only the findings of its known-violations list let through; knip from the pages' real entries, with nothing
// left out but the quarantine. tests/static/the-architecture-rules-refuse-planted-imports-cycles-and-unused-code.test.ts
// shows each rule refusing its planted case.
describe('the architecture rules', () => {
  test('npm run lint:arch runs dependency-cruiser over src/, letting through only the known violations', () => {
    expect(pkg.scripts['lint:arch']).toBe('depcruise src --ignore-known --output-type err');
    expect(pkg.scripts['knip']).toBe('knip');
    expect(KNOWN_ARCHITECTURE_VIOLATIONS_FILE).toBe('.dependency-cruiser-known-violations.json');
    // one config: dependency-cruiser would read another of these names first
    for (const f of ['.json', '.js', '.cjs', '.mjs', '.ts', '.cts'].map((x) => '.dependency-cruiser' + x)) {
      expect(fs.existsSync(path.join(ROOT, f)), f).toBe(false);
    }
  });

  test("every rule is an error, the layers are the plan's, and a cycle counts only through imports that bring code", () => {
    expect(archConfig.allowed).toBeUndefined();
    expect(archConfig.required).toBeUndefined();
    const rules = archConfig.forbidden ?? [];
    expect(rules.filter((r) => r.severity !== 'error').map((r) => r.name)).toEqual([]);
    expect(rules.map((r) => r.name)).toEqual([
      'no-cycle-through-imports-that-bring-code',
      'the-content-imports-nothing',
      'the-engine-imports-only-the-engine-and-the-content',
      'the-rules-on-plain-values-import-only-each-other-and-the-content',
      'the-rule-registry-imports-only-itself-the-rules-on-plain-values-and-the-content',
      'the-views-import-only-the-views-the-engine-and-the-content',
      'the-prose-imports-only-itself-the-facts-the-rules-on-plain-values-and-the-content',
      'the-views-import-nothing-that-resolves-orders-battles-fights-bots-or-turn-steps-nor-the-saves-the-dice-or-the-clock',
      'shared-imports-only-the-views-the-rules-on-plain-values-and-the-content',
      'the-schemas-are-imported-for-code-by-the-saves-upgrade-alone',
      'the-database-code-imports-only-itself-and-the-schemas',
      'only-the-pages-import-the-database-code',
      'a-page-imports-no-other-pages-code-but-ui-shared',
      'ui-shared-imports-only-itself',
      'only-the-gm-page-imports-the-engine',
      'only-src-db-imports-supabase-js',
      'every-import-resolves',
    ]);
    const cycle = rules[0];
    expect(cycle?.from).toEqual({ path: '^src/' });
    expect(cycle && 'to' in cycle ? cycle.to : undefined).toEqual({
      circular: true,
      viaOnly: { dependencyTypesNot: ['type-only'] },
    });
    // Imports are read before TypeScript erases the type-only ones, so each is seen and labelled as the cycle rule and
    // the schemas' rule expect (and as the known violations were counted); every file of src/ is read: none left out.
    const options = archConfig.options ?? {};
    expect(options.tsPreCompilationDeps).toBe(true);
    expect(options.doNotFollow).toEqual({ path: 'node_modules' });
    for (const key of ['exclude', 'includeOnly', 'focus', 'reaches', 'collapse'])
      expect(options, key).not.toHaveProperty(key);
  });

  test("knip starts from every page's entries and leaves out only the quarantine", () => {
    expect(Object.keys(knipConfig).sort()).toEqual([
      'entry',
      'ignore',
      'ignoreExportsUsedInFile',
      'ignoreIssues',
      'project',
    ]);
    expect(knipConfig.ignore).toEqual(['tests/quarantine/**']);
    // the generated database types' helpers no code uses yet: only those two kinds, only in that file
    expect(knipConfig.ignoreIssues).toEqual({ 'src/db/database.types.ts': ['exports', 'types'] });
    expect(knipConfig.ignoreExportsUsedInFile).toBe(true);
    const entry: string[] = knipConfig.entry;
    for (const page of ['src/ui/gm/page.ts', 'src/ui/player/page.ts', 'src/rulebook/toc.ts'])
      expect(entry).toContain(page);
    expect(entry).toContain('tests/balance/scenarios/*.ts');
  });
});
