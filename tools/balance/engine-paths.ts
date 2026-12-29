// The engine paths: the files whose change can change how the balance matrix plays. Listed once,
// here, for CI's balance job and for the runner (run.ts checks that every file its page loads is on the list).
//
// Run as a script, it is the balance job's first step (.github/workflows/ci.yml): it compares this commit with the one
// before (a pull request: its base, HEAD^1 of GitHub's merge commit; a merge into main, from deploy.yml: the commit
// before the push) and writes play=true or play=false to $GITHUB_OUTPUT. With play=false the job ends there, in
// seconds. It fails if the pull request is labelled refactor-only and changes the balance baseline.
//
// It runs before npm ci, in plain Node: keep it to erasable TypeScript (types only: no enum, namespace or parameter
// property) and import nothing but Node's own modules (tests/unit/balance-engine-paths.test.ts checks both).
//
// Environment: EVENT (github.event_name), BEFORE (github.event.before, for a push), REFACTOR_ONLY ('true' when the
// pull request has the label), GITHUB_OUTPUT.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

/** One glob per entry: "**" matches across folders, "*" within one. Paths as git names them, from the repository's
 *  root. The site is built from src/ by Vite: these are the files the GM portal's page is built from (its
 *  template, its stylesheet, every module its entry imports: tools/the-sites-pages/pages.ts), the scripts the tests
 *  load beside it (public/), the build, and every module the matrix's entry points load.
 *  tests/static/harness.test.ts checks they are exactly those, walking the imports from the matrix's entry points. */
export const ENGINE_PATHS: readonly string[] = [
  // The engine and its content, the GM portal's other code (one bundle: any of it can change a game), and the files
  // the page loads beside its bundle, which the matrix loads too (tests/lib/boot.ts's readPage).
  'src/engine/**',
  'src/views/**',
  'src/db/**',
  'src/content/**',
  'src/ui/gm/**',
  // The GM page's shared files by name: the folder's other files are other pages' code.
  'src/ui/shared/a-games-saved-world-and-whether-it-is-archived-read-from-its-row.ts',
  'src/ui/shared/a-newer-version-of-this-page.ts',
  'src/ui/shared/a-turns-deadline-in-the-readers-own-time.ts',
  'src/ui/shared/a-value-of-any-kind-read-as-javascript-reads-it.ts',
  'src/ui/shared/kc-safe.ts',
  'src/ui/shared/signing-in-and-changing-the-password.ts',
  'src/ui/shared/the-pages-element-with-the-id.ts',
  'src/ui/shared/the-realms-a-turn-waits-on-for-no-orders.ts',
  'src/ui/shared/the-reload-banner.ts',
  // The saved state's schemas: the save's check at the turn's start parses with them, so the GM page's bundle
  // holds them; one folder, every file (the orders' schema, which the page doesn't bundle yet, is types for its code).
  'src/schemas/**',
  // The pages' templates (the GM portal's names its entry and its stylesheet), the files copied as they are, and the
  // build.
  'src/*.html',
  'public/**',
  'tools/building-the-site/build.ts',
  // TypeScript's settings: Vite reads them as it strips the types from src/'s .ts files, and some change the
  // code it writes (useDefineForClassFields, for one).
  'tsconfig.json',
  // Which files make the GM page: the runner checks each is an engine path (run.ts's pageSources).
  'tools/the-sites-pages/pages.ts',
  // The matrix itself, its baselines, the named scenarios, the library of the games it sets up and counts, and the
  // test helpers it loads: those it boots the page with, and those that load the engine in its vm for every realm's
  // report, one by a side-effect import alone. What the matrix loads, and only that (a maintainer's decision,
  // 3 December 2026): Claude's tools, the league and the tuning tool are never played in CI, so a change to them plays
  // no matrix.
  'tools/balance/**',
  'tools/the-seeded-games-their-setup-and-their-figures/**',
  // How that library starts npm and unpacks an archive, the same way on Windows (for a base branch's packages and its
  // site): those files only, not their folder's way of stopping a program, which only the mutant scorer and the
  // planted-faults runner use.
  'tools/starting-a-program/starting-a-program-on-any-computer.ts',
  'tools/starting-a-program/unpacking-an-archive-with-whichever-tar-comes-first.ts',
  'tests/balance/**',
  'tests/lib/boot.ts',
  'tests/lib/fake-db.ts',
  'tests/lib/scenario.ts',
  'tests/lib/invariants.ts',
  'tests/lib/report-leaks.ts',
  'tests/lib/engine.ts',
  'tests/lib/scenario-in-the-vm.ts',
  'tests/lib/matrix-game.ts',
  'tests/lib/the-whole-engine.ts',
  // The database-call recorder: tests/lib/boot.ts loads it through its createRequire function when
  // KC_RECORD_DATABASE_CALLS is set (no balance job sets it, but the walk can't tell a guarded load from another).
  'tests/lib/the-database-call-recorder-every-call-a-page-sends-with-its-steps.ts',
  // The tools it runs on: a jsdom or Node bump can change the games, so a Dependabot PR plays them (a maintainer's choice).
  'package-lock.json',
  '.nvmrc',
];

/** The committed baselines: a refactor-only pull request may not change them. */
export const BASELINE_DIR = 'tests/balance/baseline/';

const globToRegExp = (glob: string) =>
  new RegExp(
    '^' +
      glob
        .split('**')
        .map((part) =>
          part
            .split('*')
            .map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
            .join('[^/]*'),
        )
        .join('.*') +
      '$',
  );
const PATTERNS = ENGINE_PATHS.map(globToRegExp);

export const isEnginePath = (file: string): boolean => PATTERNS.some((re) => re.test(file));
export const enginePathsIn = (files: readonly string[]): string[] => files.filter(isEnginePath);

export interface Decision {
  /** Play the matrix (npm ci, then npm run balance). */
  play: boolean;
  /** Fail the job now. */
  fail: boolean;
  /** What to print, in the job's log. */
  lines: string[];
}

const MAX_LISTED = 20;
const list = (files: string[]) =>
  files
    .slice(0, MAX_LISTED)
    .map((f) => '  ' + f)
    .concat(files.length > MAX_LISTED ? [`  …and ${String(files.length - MAX_LISTED)} more`] : []);

/** `base` is the commit compared with (null: none, so the matrix is always played); `changed`, the files changed since
 *  it (a renamed file under both names). */
export function decide(input: { base: string | null; changed: readonly string[]; refactorOnly: boolean }): Decision {
  if (input.base == null) {
    return { play: true, fail: false, lines: ['No commit to compare with (a run by hand): the matrix is played.'] };
  }
  const baseline = input.changed.filter((f) => f.startsWith(BASELINE_DIR));
  if (input.refactorOnly && baseline.length) {
    return {
      play: false,
      fail: true,
      lines: [
        'This pull request is labelled refactor-only, but it changes the balance baseline:',
        ...list(baseline),
        'A refactor must leave every game of the matrix identical. Undo the change to play; or, if the change is meant',
        'to change play, remove the refactor-only label.',
      ],
    };
  }
  const engine = enginePathsIn(input.changed);
  if (!engine.length) {
    return {
      play: false,
      fail: false,
      lines: ['No engine path changed: the balance matrix is not played (tools/balance/engine-paths.ts).'],
    };
  }
  return {
    play: true,
    fail: false,
    lines: [
      `${String(engine.length)} engine path(s) changed: the balance matrix is played.`,
      ...list(engine),
      ...(input.refactorOnly
        ? ['Labelled refactor-only: the baseline is unchanged, so every game must be identical.']
        : []),
    ],
  };
}

const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const hasCommit = (ref: string) => {
  try {
    git('cat-file', '-e', ref + '^{commit}');
    return true;
  } catch {
    return false;
  }
};

/** The commit to compare with, from the event; null if there is none. */
function baseOf(env: NodeJS.ProcessEnv): string | null {
  if (env['EVENT'] === 'pull_request') return git('rev-parse', 'HEAD^1');
  const before = env['BEFORE'] ?? '';
  if (env['EVENT'] !== 'push' || !/^[0-9a-f]{40}$/.test(before) || /^0+$/.test(before)) return null;
  // The checkout keeps two commits. A push of several commits needs the one before them too.
  if (!hasCommit(before)) git('fetch', '--no-tags', '--depth=1', 'origin', before);
  return before;
}

function main(env: NodeJS.ProcessEnv): number {
  const base = baseOf(env);
  const changed = base ? git('diff', '--name-only', '--no-renames', base, 'HEAD').split('\n').filter(Boolean) : [];
  const d = decide({ base, changed, refactorOnly: env['REFACTOR_ONLY'] === 'true' });
  if (base) console.log(`Compared with ${base} (${env['EVENT'] === 'push' ? 'before the push' : 'the base branch'}).`);
  console.log(d.lines.join('\n'));
  if (env['GITHUB_OUTPUT']) fs.appendFileSync(env['GITHUB_OUTPUT'], `play=${String(d.play)}\n`);
  return d.fail ? 1 : 0;
}

if (path.resolve(process.argv[1] ?? '') === import.meta.filename) process.exitCode = main(process.env);
