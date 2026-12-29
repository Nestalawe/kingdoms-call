// npm run check: the check an agent runs while it works. It looks at what this branch changes (against main, plus
// anything not yet committed) and runs, side by side: the type check (incremental), ESLint (cached: the cache is thrown
// away when any TypeScript has changed since it was written) and Prettier on the changed files, the import rules over
// all of src/ (npm run lint:arch, under a second) and the ratchet (tools/the-ratchet/ratchet.ts): the quick check,
// which the Stop hook runs (tools/hooks/). Then the
// tests. The full suite, page level included, runs before a push (npm test) and in CI.
//
// Which tests: `vitest related` finds the Vitest tests that import a changed TypeScript file of tests/ or tools/. A
// change anywhere else (src/, docs, tests/setup/, a config) runs every level but page instead: many tests reach the
// engine in ways imports don't show (its bundle in a vm, a program they start, a file they read by name), and a change
// to src/ reaches most test files even through imports (measured 9 December 2026: a leaf of the views reached 290 of
// 456). That takes about 90 s on a 14-core Mac (vitest.config.mts runs 8 files at once there, 3 on Windows).
// THE_FILES_THE_CHECK_LEAVES_TO_CI are left to npm test, CI and the nightly run.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { compare, measure, readBaseline } from '../the-ratchet/ratchet.ts';
import { type Command, npm, packageProgram } from '../starting-a-program/starting-a-program-on-any-computer.ts';
import { type Checkout, theCheckoutAt } from './the-checkout-a-file-is-in.ts';
import { keepTheLintCacheOnlyWhileTheRepositorysTypeScriptIsUnchanged } from './the-lint-cache-is-kept-only-while-no-typescript-has-changed.ts';

export const ROOT = path.resolve(import.meta.dirname, '..', '..');
// Git-ignored (inside node_modules/): the type check's and ESLint's caches, the Stop hook's counts.
const HERE = theCheckoutAt(ROOT);
export const CACHE = HERE.cache;
// A package's program, started so that Windows can run it too.
const program = (pkg: string, bin: string, args: string[], at = HERE) => packageProgram(at.packages, pkg, bin, args);
// The levels npm run check runs; page is left to CI (it takes about a minute on its own).
export const CHECK_LEVELS = ['static', 'unit', 'scenario', 'simulation'];

export interface Step {
  name: string;
  ok: boolean;
  ms: number;
  // What the step printed, when it failed (or a one-line note when it was skipped).
  out: string;
}

interface Ran {
  code: number | null;
  out: string;
}

function run({ file, args }: Command, cwd = ROOT): Promise<Ran> {
  return new Promise((resolve) => {
    let out = '';
    const child = spawn(file, args, { cwd, env: process.env });
    child.stdout.on('data', (d: Buffer) => {
      out += d.toString();
    });
    child.stderr.on('data', (d: Buffer) => {
      out += d.toString();
    });
    child.on('error', (e) => {
      resolve({ code: null, out: out + e.message });
    });
    child.on('close', (code) => {
      resolve({ code, out });
    });
  });
}

async function step(name: string, body: () => Promise<{ ok: boolean; out: string }>): Promise<Step> {
  const start = Date.now();
  const { ok, out } = await body();
  return { name, ok, ms: Date.now() - start, out };
}

const git = async (...args: string[]) => (await run({ file: 'git', args })).out.split('\n').filter(Boolean);

// The files this branch changes against main, and any not yet committed (new files too), that still exist.
export async function changedFiles(): Promise<string[]> {
  let base = '';
  for (const ref of ['origin/main', 'main']) {
    const r = await run({ file: 'git', args: ['merge-base', 'HEAD', ref] });
    if (r.code === 0) {
      base = r.out.trim();
      break;
    }
  }
  const lists = await Promise.all([
    base ? git('diff', '--name-only', base, 'HEAD') : Promise.resolve([]),
    git('diff', '--name-only', 'HEAD'),
    git('ls-files', '--others', '--exclude-standard'),
  ]);
  return [...new Set(lists.flat())].filter((f) => fs.existsSync(path.join(ROOT, f))).sort();
}

const isTs = (f: string) => /\.(ts|mts)$/.test(f);
// A change vitest related can follow: TypeScript that tests import (not the setup files, which no test imports).
const traceable = (f: string) => isTs(f) && /^(tests|tools)\//.test(f) && !f.startsWith('tests/setup/');

// The type check, lint and format run in the checkout `at`: this one, or the one that holds the file an agent edited
// (the-checkout-a-file-is-in.ts).
export const typecheck = (at: Checkout = HERE) =>
  step('type check', async () => {
    const cache = path.join(at.cache, 'tsbuildinfo');
    const r = await run(
      program('typescript', 'tsc', ['--noEmit', '--incremental', '--tsBuildInfoFile', cache], at),
      at.root,
    );
    return { ok: r.code === 0, out: r.out };
  });

// ESLint lints the TypeScript: src/ (the site's tier: eslint.config.js) and the tests' and tools'; and public/'s classic
// scripts.
const linted = (f: string) => isTs(f) || /^public\/[^/]+\.js$/.test(f);

export const lint = (files: string[], at: Checkout = HERE) =>
  step('lint', async () => {
    const ts = files.filter(linted);
    if (!ts.length) return { ok: true, out: 'nothing ESLint lints changed' };
    // A cached result is a file's own; the rules that read types depend on the files it imports too. So the cache is
    // thrown away when any TypeScript in the repository (committed or not) has changed since it was written.
    keepTheLintCacheOnlyWhileTheRepositorysTypeScriptIsUnchanged(at.root, path.join(at.cache, 'eslint'));
    const r = await run(
      program(
        'eslint',
        'eslint',
        [
          '--cache',
          '--cache-strategy',
          'content',
          '--cache-location',
          path.join(at.cache, 'eslint'),
          '--no-warn-ignored',
          ...ts,
        ],
        at,
      ),
      at.root,
    );
    return { ok: r.code === 0, out: r.out };
  });

// Prettier skips the files .prettierignore leaves out (it lists the formatted files: the new ones, src/'s .js and
// .css, public/'s two scripts).
export const format = (files: string[], at: Checkout = HERE) =>
  step('format', async () => {
    if (!files.length) return { ok: true, out: 'nothing changed' };
    const r = await run(program('prettier', 'prettier', ['--check', '--ignore-unknown', ...files], at), at.root);
    return {
      ok: r.code === 0,
      out: r.code === 0 ? '' : `${r.out}\nFix with:  npx prettier --write ${files.join(' ')}`,
    };
  });

// The layers and cycles (.dependency-cruiser.mts): every file of src/, since an import anywhere can make a
// cycle; the known violations are let through. And no known violation is left on the list once it is fixed
// (dependency-cruiser only warns of one; npm test's architecture test refuses it too, so CI does): `dir` is the
// repository's root, or a copy of it with a fault planted.
export const lintArch = (dir = ROOT) =>
  step('import rules', async () => {
    const r = await run(npm(['run', '--silent', 'lint:arch']), dir);
    if (r.code !== 0) return { ok: false, out: r.out };
    const report = await run(
      packageProgram(ROOT, 'dependency-cruiser', 'depcruise', ['src', '--ignore-known', '--output-type', 'json']),
      dir,
    );
    const stale = theStaleKnownViolationsIn(report.out);
    if (Number.isNaN(stale)) return { ok: false, out: `dependency-cruiser's report can't be read:\n${report.out}` };
    return stale === 0
      ? { ok: true, out: '' }
      : {
          ok: false,
          out: `${String(stale)} known violation(s) of the import rules no longer found: take them off the list with
  npx --no-install depcruise src --baseline --baseline-mode shrink-only`,
        };
  });

/** How many entries of the known violations' list dependency-cruiser's JSON report no longer finds (NaN: no report). */
function theStaleKnownViolationsIn(report: string): number {
  try {
    const parsed: unknown = JSON.parse(report);
    const stale: unknown =
      typeof parsed === 'object' && parsed !== null && 'summary' in parsed && typeof parsed.summary === 'object'
        ? parsed.summary !== null && 'baselineStale' in parsed.summary
          ? parsed.summary.baselineStale
          : undefined
        : undefined;
    return typeof stale === 'number' ? stale : Number.NaN;
  } catch {
    return Number.NaN;
  }
}

export const ratchet = () =>
  step('ratchet', () => {
    const { rose } = compare(readBaseline(), measure());
    return Promise.resolve({ ok: !rose.length, out: rose.join('\n') });
  });

// The test files npm run check leaves to npm test, CI and the nightly run, each for its time (a maintainer's answer of
// 9 December 2026). R-043's simulation plays whole bot games twice over: about 62 s alone, the longest file of the
// check's levels and about 15% of their time.
export const THE_FILES_THE_CHECK_LEAVES_TO_CI: readonly string[] = [
  'tests/simulation/the-bots-plan-the-same-orders-whatever-their-realm-cannot-see-r-043-in-whole-bot-games.test.ts',
];

/** Vitest's arguments for the check's tests on the changed files, or null when nothing changed (the header says
 *  which tests). */
export function theTestsArguments(files: string[]): string[] | null {
  if (!files.length) return null;
  const projects = CHECK_LEVELS.flatMap((l) => ['--project', l]);
  const leftOut = THE_FILES_THE_CHECK_LEAVES_TO_CI.flatMap((f) => ['--exclude', f]);
  const all = files.some((f) => !traceable(f));
  return all
    ? ['run', ...projects, ...leftOut]
    : ['related', '--run', '--passWithNoTests', ...projects, ...leftOut, ...files];
}

export const tests = (files: string[]) =>
  step('tests', async () => {
    const args = theTestsArguments(files);
    if (!args) return { ok: true, out: 'nothing changed' };
    const r = await run(program('vitest', 'vitest', args));
    const what = args[0] === 'run' ? `levels ${CHECK_LEVELS.join(', ')}` : 'the tests that import the changed files';
    const tail = r.out.trimEnd().split('\n').slice(-80).join('\n');
    return { ok: r.code === 0, out: r.code === 0 ? what : `${what}\n${tail}` };
  });

// The quick check: every step but the tests, a few seconds. The Stop hook runs it.
export async function runQuickCheck(given?: string[]): Promise<Step[]> {
  fs.mkdirSync(CACHE, { recursive: true });
  const files = given ?? (await changedFiles());
  return Promise.all([typecheck(), lint(files), format(files), lintArch(), ratchet()]);
}

// Everything npm run check runs, in order of the report: the quick check, then the tests.
export async function runCheck(): Promise<Step[]> {
  const files = await changedFiles();
  const quick = await runQuickCheck(files);
  return [...quick, await tests(files)];
}

const seconds = (ms: number) => (ms / 1000).toFixed(1) + ' s';

export function report(steps: Step[]): string {
  const lines = steps.map(
    (s) => `${s.ok ? '✓' : '✗'} ${s.name} (${seconds(s.ms)})${s.ok && s.out.trim() ? ': ' + s.out.trim() : ''}`,
  );
  for (const s of steps.filter((x) => !x.ok)) lines.push('', `--- ${s.name} failed:`, s.out.trimEnd());
  return lines.join('\n');
}

if (path.resolve(process.argv[1] ?? '') === import.meta.filename) {
  const start = Date.now();
  void runCheck().then((steps) => {
    const ok = steps.every((s) => s.ok);
    console.log(report(steps));
    console.log(`\nnpm run check ${ok ? 'passed' : 'failed'} in ${seconds(Date.now() - start)}.`);
    process.exitCode = ok ? 0 : 1;
  });
}
