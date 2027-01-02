// npm run balance: play the balance matrix and compare it with the committed baseline, game by game. It
// fails if any game differs, if a game fails, or if a scripted case never happens. First it plays every named scenario
// that requires figures (scenario.ts's `requires`: a-chase-held-by-an-unresolved-battle and each
// scenario the ability check's list names), on this site or KC_SITE's, and fails if one misses a requirement: it
// stages a case the games meet only by luck or never, so the games need not (CASES_A_REQUIRED_SCENARIO_GIVES,
// and the abilities the ability check lists as shown by their scenario). Not with --only, nor when a
// scenario is named.
// It fails too if an alignment ability is used in none of the set's games and isn't on the ability check's list
// (the-check-that-every-alignment-ability-is-used-in-some-game.ts); not with --only, nor with KC_SITE.
// npm run balance:update: play set A and set B and rewrite both baselines (tests/balance/baseline/), in the PR that
// changes play; package.json then runs npm run claude-turn:update, which replays the committed recording of a played
// game and rewrites the hash it ends on, which moves with play as the baselines do (Claude's tools' own
// command, so the matrix doesn't use Claude's tools).
//
// Options (after `--`): --set B (play the noise set and compare its statistics), --jobs N (games side by side; default
// one per core), --only id,id (some games; no baseline check of the scripted cases), --against FILE (compare with
// another run of the same set written with --out, every game in full, not with the baseline: set B's keeps only the
// statistics, so a refactor plays set B on its base's site with --out, then on its own with --against), --out FILE (also write this run
// in the baseline's form, every game in full and labelled with its set, e.g. to compare two runs; the games that played
// even when one fails). In parts side by side (CI's balance jobs, parts.ts): --shard 2/3
// --out FILE plays part 2 of 3 of the set's games and its share of the required scenarios (part 1 their checks too) and writes them to FILE, judging
// nothing; then --join DIR judges the parts in DIR as one run, with every check above, and --out as one run writes it
// (with --update, it rewrites that set's baselines from them instead, once every game played: the trial games on GitHub). It builds site/ from src/ first (tools/building-the-site/build.ts); KC_SITE plays
// another copy of the site instead, as it is. A game fails on the save's check (play.ts): with KC_SITE, its
// `[Save check]` lines are that copy's and the last save's check is this checkout's.
// npm run balance -- <scenario> plays a named scenario on the base branch's site and on this one instead (scenario-run.ts;
// options --base REF (origin/main unless given: git fetch first), --runs N, --jobs N).
// Then its second half, every realm's report (every-realm.ts): the same games in the engine's vm, with a report
// for every realm every turn, against tests/balance/baseline/reports.json, the leak checks run on every report; it
// fails if a report differs, if a leak check breaks, or if a game's saved states aren't the page's. A game of it that
// runs past its time limit (THE_TIME_LIMIT_OF_AN_EVERY_REALM_GAME_S) is stopped and named, as a game that failed. It reads src/, not
// KC_SITE, so with KC_SITE it isn't played (its fail-first proof is a planted copy of the branch). With --out FILE, it
// writes its run beside FILE, as every-realm-A.json (or -B).
// Not part of npm test or npm run check: it takes about 50 s on 14 cores, too slow for every edit. CI's balance job runs
// it when an engine path changed (engine-paths.ts); it stops first if its page loads a file that isn't on that list,
// because CI wouldn't play the matrix when that file changed.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { pageFiles, SITE } from '../../tests/lib/boot.ts';
import { GM_PAGE, pageFiles as pageSourceFiles } from '../the-sites-pages/pages.ts';
import {
  BASELINE_FILE,
  columnsNotKept,
  compareReports,
  describeReportsDiff,
  diffGame,
  everyRealmFile,
  formatReports,
  readBaseline,
  readReports,
  REPORTS_FILE,
  reportsIn,
  parseBaseline,
  totalCases,
  writeBaseline,
  writeReports,
  writeRun,
  type GameDiff,
  type KeptGame,
  type ReportsResult,
} from './baseline.ts';
import { isEnginePath } from './engine-paths.ts';
import { matrix, type GameSpec, type SeedSet } from '../the-seeded-games-their-setup-and-their-figures/matrix.ts';
import {
  compareRuns,
  MIN_GAMES,
  meaningfulChanges,
  type Change,
} from '../the-seeded-games-their-setup-and-their-figures/paired.ts';
import {
  joinParts,
  parseShard,
  readParts,
  theScenariosShare,
  theShare,
  whyThePartsCantBeRead,
  whyThePartsMakeNoBaselines,
  writePart,
  type RequiredScenarios,
  type Shard,
} from './parts.ts';
import type { GameResult } from './play.ts';
import { CASE_NAMES, type Cases } from '../the-seeded-games-their-setup-and-their-figures/stats.ts';
import { show, showDiff, showRange, theBotsStatisticsInBrief } from './report.ts';
import { playRuns, playScenario } from './scenario-run.ts';
import { scenarioFile, scenarioNames, whatAScenariosRunsMissed, type Scenario } from './scenario.ts';
import { buildSite, forkPool } from '../the-seeded-games-their-setup-and-their-figures/sides.ts';
import {
  theAbilitiesTheGamesFailOn,
  THE_SCENARIOS_THAT_SHOW_THE_ABILITIES_THE_GAMES_SHOW_RARELY,
  whatAnAbilitysScenarioLacks,
} from '../the-seeded-games-their-setup-and-their-figures/the-check-that-every-alignment-ability-is-used-in-some-game.ts';
import {
  isAnAbilitysFigure,
  withTheAbilitiesJoined,
} from '../the-seeded-games-their-setup-and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';
import type { Job, Reply } from './worker.ts';

const WORKER = path.join(import.meta.dirname, 'worker.ts');
const EVERY_REALM_WORKER = path.join(import.meta.dirname, 'every-realm-worker.ts');

/** Plays `games`, `jobs` at a time, each worker process one game at a time. Results in the order given. A game with
 *  `untilTurn` is a replay (worker.ts). `site` plays another copy of the site (as KC_SITE does). */
export async function playAll(
  games: (GameSpec | Job)[],
  jobs: number,
  site?: string,
): Promise<{ results: GameResult[]; errors: string[] }> {
  const all = games.map((g): Job => ('spec' in g ? g : { spec: g }));
  const queue = [...all].sort((a, b) => b.spec.realms - a.spec.realms); // the longest first, so none starts last
  const done = new Map<string, GameResult>();
  const errors: string[] = [];
  for (const r of await forkPool<Reply>(WORKER, queue, jobs, site)) {
    if (r.ok) done.set(r.result.id, r.result);
    else errors.push(`${r.id}: ${r.error}`);
  }
  return { results: all.flatMap((g) => done.get(g.spec.id) ?? []), errors };
}

/** How long one game of the every-realm half may run before it is stopped and named (once, one hung for 20 minutes,
 *  silent, where the whole half takes about 25 s): far beyond any game's time, on a loaded machine too. */
export const THE_TIME_LIMIT_OF_AN_EVERY_REALM_GAME_S = 300;

/** What an every-realm worker sends back for a game (every-realm-worker.ts). */
export type EveryRealmReply = { ok: true; result: ReportsResult } | { ok: false; id: string; error: string };

/** Plays `games` with every realm's report (every-realm.ts), `jobs` at a time, in this checkout's src/: its engine
 *  bundle is built once, for every worker (KC_ENGINE_BUNDLE), in its own process, as tests/setup/global.ts builds it
 *  (this file doesn't load the engine: the workers do). Results in the order given. */
export async function playAllEveryRealm(
  games: GameSpec[],
  jobs: number,
): Promise<{ results: ReportsResult[]; errors: string[] }> {
  process.env['KC_ENGINE_BUNDLE'] = execFileSync(
    process.execPath,
    [
      '--disable-warning=MODULE_TYPELESS_PACKAGE_JSON',
      path.join(import.meta.dirname, '..', '..', 'tests', 'lib', 'engine.ts'),
      '--bundle-for-the-run',
    ],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] },
  );
  const queue = [...games].sort((a, b) => b.realms - a.realms);
  const done = new Map<string, ReportsResult>();
  const errors: string[] = [];
  const timeLimit = {
    ms: THE_TIME_LIMIT_OF_AN_EVERY_REALM_GAME_S * 1000,
    replyFor: (g: GameSpec): EveryRealmReply => ({
      ok: false,
      id: g.id,
      error: `ran past its time limit of ${String(THE_TIME_LIMIT_OF_AN_EVERY_REALM_GAME_S)} s (the whole half takes about 25 s on 14 cores), so it was stopped`,
    }),
  };
  for (const r of await forkPool<EveryRealmReply, GameSpec>(EVERY_REALM_WORKER, queue, jobs, undefined, timeLimit)) {
    if (r.ok) done.set(r.result.id, r.result);
    else errors.push(`${r.id}: ${r.error}`);
  }
  return { results: games.flatMap((g) => done.get(g.id) ?? []), errors };
}

/** The games whose every-realm run saved a different state from the page's, turn by turn: the vm plays the matrix's
 *  game, and building every realm's report leaves the turns untouched. */
export function statesNotThePages(page: GameResult[], vm: ReportsResult[]): string[] {
  const byId = new Map(page.map((g) => [g.id, g]));
  return vm.flatMap((g) => {
    const states = (byId.get(g.id)?.turns ?? []).map((line) => line.split(' ')[0] ?? '');
    if (states.join() === g.states.join()) return [];
    const t = g.states.findIndex((x, i) => x !== states[i]);
    return [
      `${g.id}: from turn ${String((t < 0 ? Math.min(g.states.length, states.length) : t) + 1)} (${String(states.length)} turns on the page, ${String(g.states.length)} in the vm)`,
    ];
  });
}

/** The page's games of set `set` with the bots' statistics joined (B-17d): each ability's figures from the vm half's
 *  game of the same id (`vm`; null: not played, KC_SITE). */
export function theGamesWithTheBotsStatisticsJoined(
  set: SeedSet,
  page: GameResult[],
  vm: readonly ReportsResult[] | null,
): GameResult[] {
  const specs = matrix(set);
  return vm ? withTheAbilitiesJoined(page, vm, specs) : page;
}

/** The scripted cases a required named scenario gives, by the scenario's name: the games still count and
 *  print them, but a run whose games never meet one doesn't fail for it, because the scenario requires it. */
export const CASES_A_REQUIRED_SCENARIO_GIVES: Readonly<Partial<Record<keyof Cases, string>>> = {
  battleChase: 'a-chase-held-by-an-unresolved-battle',
};

/** The scripted cases that never happened in a set's games and that no required scenario gives, by name: [] if none. */
export function theScriptedCasesThatNeverHappened(cases: Cases): string[] {
  return Object.entries(CASE_NAMES)
    .filter(([k]) => !(k in CASES_A_REQUIRED_SCENARIO_GIVES) && !cases[k as keyof Cases])
    .map(([, name]) => name);
}

/** Every named scenario with requirements, in scenarioNames' order. */
async function theRequiredScenarios(): Promise<{ name: string; scenario: Scenario }[]> {
  const all = await Promise.all(
    scenarioNames().map(async (name) => ({
      name,
      scenario: ((await import(pathToFileURL(scenarioFile(name)).href)) as { default: Scenario }).default,
    })),
  );
  return all.filter((s) => s.scenario.requires?.length);
}

/** Part `shard`'s share of the named scenarios with requirements (all of them by default) played, `jobs` runs at a time,
 *  on this site (or KC_SITE's): a line each, and failed if one missed a requirement. Part 1 also checks them as a whole:
 *  failed if a scenario CASES_A_REQUIRED_SCENARIO_GIVES names requires nothing, or an ability's scenario lacks. */
async function playTheRequiredScenarios(jobs: number, shard: Shard = { part: 1, of: 1 }): Promise<RequiredScenarios> {
  const required = await theRequiredScenarios();
  const lines: string[] = [];
  let failed = false;
  if (shard.part === 1) {
    for (const name of Object.values(CASES_A_REQUIRED_SCENARIO_GIVES))
      if (!required.some((s) => s.name === name)) {
        lines.push(`The scenario "${name}" is to give a scripted case, but it isn't there or requires nothing.`);
        failed = true;
      }
    for (const shown of THE_SCENARIOS_THAT_SHOW_THE_ABILITIES_THE_GAMES_SHOW_RARELY) {
      const lacks = whatAnAbilitysScenarioLacks(shown, required.find((s) => s.name === shown.scenario)?.scenario);
      if (lacks) {
        lines.push(lacks);
        failed = true;
      }
    }
  }
  const where = process.env['KC_SITE'] ? ` on ${process.env['KC_SITE']}` : '';
  const mine = theScenariosShare(
    required.map((s) => s.name),
    shard,
  );
  for (const { name, scenario } of required.filter((s) => mine.includes(s.name))) {
    const played = await playRuns(name, scenario.runs, jobs);
    const missed = whatAScenariosRunsMissed(scenario, played.stats, played.errors);
    lines.push(
      `Required scenario "${name}"${where}: ${String(scenario.runs)} runs in ${played.secs.toFixed(1)} s: ${
        missed.length ? `MISSED\n  ${missed.join('\n  ')}` : 'every requirement met'
      }`,
    );
    if (missed.length) failed = true;
  }
  return { lines, failed, played: mine };
}

/** The required scenarios' lines printed: true if one failed. */
function printed(required: RequiredScenarios): boolean {
  for (const line of required.lines) console.log(line);
  return required.failed;
}

const keep = (r: GameResult): KeptGame => {
  const kept: KeptGame = { id: r.id, turns: r.turns, results: r.results, stats: r.stats };
  if (r.report) kept.report = r.report;
  if (r.cases) kept.cases = r.cases;
  return kept;
};
// Set B's baseline keeps only the statistics.
const statsOnly = (g: KeptGame): KeptGame => ({ id: g.id, turns: [], results: '', stats: g.stats });

/** How a game differs from its base: in full in set A, or against another run (`againstARun`, --against, which keeps
 *  every game in full); in its statistics alone against set B's baseline, which keeps nothing else. */
export const theDifference = (set: SeedSet, base: KeptGame, game: KeptGame, againstARun: boolean): GameDiff | null =>
  set === 'A' || againstARun ? diffGame(base, game) : diffGame(statsOnly(base), statsOnly(game));

/** The statistics that moved beyond the noise, by group, biggest first (clear, then possible); a group of games too few
 *  to label (paired.ts's MIN_GAMES) says so in one line. */
export function describeChanges(group: string, changes: Change[]): string[] {
  if (changes.length && changes.every((c) => c.verdict === 'too few games to tell'))
    return [`  ${group}: too few games to tell (under ${String(MIN_GAMES)}: no figure of theirs gets a label)`];
  const moved = changes.filter((c) => c.verdict === 'clear change' || c.verdict === 'possible change');
  const scale = (c: Change) => Math.abs(c.diff) / Math.max(1e-9, c.range95[1] - c.range95[0]);
  moved.sort((a, b) => (a.verdict === b.verdict ? scale(b) - scale(a) : a.verdict === 'clear change' ? -1 : 1));
  return moved.map(
    (c) =>
      `  ${group}: ${c.key}: ${show(c.key, c.base)} → ${show(c.key, c.head)} (${showDiff(c.key, c.diff)}; 95% range ${showRange(c.key, c.range95)}; 99% ${showRange(c.key, c.range99)}): ${c.verdict}`,
  );
}

/** The files the matrix's page is built from, as git names them: the GM portal's template, stylesheet and every module
 *  its entry imports (tools/the-sites-pages/pages.ts), the files beside it that tests/lib/boot.ts's readPage inlines but its bundle
 *  (public/kc-config.js, the staging footer), and the build itself. */
export const pageSources = (): string[] => [
  ...pageSourceFiles(GM_PAGE).map((f) => 'src/' + f),
  ...pageFiles(GM_PAGE)
    .map((f) => path.relative(SITE, f).split(path.sep).join('/'))
    .filter((name) => !name.startsWith('assets/') && name !== GM_PAGE)
    .map((name) => 'public/' + name),
  'tools/building-the-site/build.ts',
];

/** The files the matrix's page is built from that aren't engine paths. */
export const unlistedPageFiles = (): string[] => pageSources().filter((f) => !isEnginePath(f));

/** The options npm run balance takes. A scenario's base is GitHub's main, as last fetched, unless --base names another: the
 *  local main can lag behind it, and would show changes the branch didn't make. */
export const THE_RUNS_OPTIONS = {
  base: { type: 'string', default: 'origin/main' },
  runs: { type: 'string' },
  update: { type: 'boolean', default: false },
  set: { type: 'string', default: 'A' },
  jobs: { type: 'string' },
  only: { type: 'string' },
  out: { type: 'string' },
  against: { type: 'string' },
  shard: { type: 'string' },
  join: { type: 'string' },
} as const;

/** Why the options given can't go together, in a sentence; null if they can. */
export function whyTheOptionsCantGoTogether(
  values: { update: boolean; against?: string; shard?: string; join?: string; only?: string },
  scenarios: readonly string[],
): string | null {
  if (values.against != null && (values.update || values.shard != null))
    return '--against compares a run with another: not with --update or --shard.';
  const inParts = values.shard != null || values.join != null;
  if (inParts && (values.only != null || scenarios.length > 0 || (values.update && values.join == null)))
    return '--shard and --join play or join one set of games: not with --only or a named scenario, nor --shard with --update.';
  return null;
}

async function main(): Promise<number> {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: THE_RUNS_OPTIONS });
  const jobs = Number(values.jobs) || os.availableParallelism();
  const set: SeedSet = values.set === 'B' ? 'B' : 'A';
  const sets: SeedSet[] = values.update ? ['A', 'B'] : [set];
  const only = values.only?.split(',');
  const cantGoTogether = whyTheOptionsCantGoTogether(values, positionals);
  if (cantGoTogether) {
    console.log(cantGoTogether);
    return 1;
  }
  // Nothing is played: the parts were.
  if (values.join != null) return joinTheParts(values.join, set, values);
  let failed = false;
  buildSite();
  const unlisted = unlistedPageFiles();
  if (unlisted.length) {
    console.log(
      `The matrix's page loads files that aren't engine paths, so CI wouldn't play it when they change: ${unlisted.join(', ')}. Add them to tools/balance/engine-paths.ts.`,
    );
    return 1;
  }
  const [scenario] = positionals;
  if (scenario != null) {
    const runs = Number(values.runs) || undefined;
    return playScenario(scenario, { base: values.base, jobs, ...(runs ? { runs } : {}) });
  }
  if (values.shard != null) return playAPart(parseShard(values.shard), set, jobs, values.out);
  if (!only) failed = printed(await playTheRequiredScenarios(jobs)) || failed;

  for (const set of sets) {
    const games = matrix(set).filter((g) => !only || only.includes(g.id));
    const t0 = performance.now();
    const { results, errors } = await playAll(games, jobs);
    const secs = ((performance.now() - t0) / 1000).toFixed(1);
    const judged = await judgeTheSet(
      {
        set,
        results,
        errors,
        line: `Balance matrix, set ${set}${process.env['KC_SITE'] ? ' on ' + process.env['KC_SITE'] : ''}: ${String(results.length)} games in ${secs} s, ${String(Math.min(jobs, games.length))} at a time (slowest game ${slowest(results)} s)`,
        everyRealm: () => playEveryRealmNow(games, jobs),
      },
      { ...values, only },
    );
    if (judged === 'a game failed') return 1;
    failed = judged || failed;
  }
  return failed ? 1 : 0;
}

const slowest = (results: GameResult[]) => (Math.max(...results.map((r) => r.ms)) / 1000).toFixed(1);

/** Every realm's report of `games`, played now in this checkout's src/; null (not played) when KC_SITE names another
 *  copy of the site. */
async function playEveryRealmNow(
  games: GameSpec[],
  jobs: number,
): Promise<{ results: ReportsResult[]; errors: string[]; secs: number } | null> {
  if (process.env['KC_SITE']) return null;
  const t0 = performance.now();
  const played = await playAllEveryRealm(games, jobs);
  return { ...played, secs: (performance.now() - t0) / 1000 };
}

/** Part `shard` of set `set`'s games played, on the page and for every realm's report (its share of the required
 *  scenarios first), and written to `out` for --join to judge (parts.ts). It judges nothing: 0 once the part is written. */
async function playAPart(shard: Shard, set: SeedSet, jobs: number, out: string | undefined): Promise<number> {
  if (!out) {
    console.log('--shard writes its part to the file --out names.');
    return 1;
  }
  const required = await playTheRequiredScenarios(jobs, shard);
  printed(required);
  const games = theShare(matrix(set), shard);
  const t0 = performance.now();
  const page = await playAll(games, jobs);
  const secs = (performance.now() - t0) / 1000;
  const vm = await playEveryRealmNow(games, jobs);
  writePart(out, {
    kind: 'a part of the balance matrix',
    set,
    ...shard,
    ids: games.map((g) => g.id),
    required,
    page: { ...page, secs, jobs: Math.min(jobs, games.length) },
    vm,
  });
  console.log(
    `Balance matrix, set ${set}, part ${String(shard.part)} of ${String(shard.of)}: ${String(games.length)} games in ${secs.toFixed(1)} s${
      vm ? `, every realm's report in ${vm.secs.toFixed(1)} s` : ''
    }${page.errors.length ? `, ${String(page.errors.length)} failed` : ''}. Wrote ${out}: npm run balance -- --join judges the parts.`,
  );
  return 0;
}

/** The parts in `dir` judged as one run of set `set` (parts.ts), or with `update` its baselines rewritten from them:
 *  1 if it fails. */
async function joinTheParts(
  dir: string,
  set: SeedSet,
  { update, out }: { update: boolean; out?: string },
): Promise<number> {
  const games = matrix(set);
  const cantBeRead = whyThePartsCantBeRead(dir);
  if (cantBeRead) {
    console.log(cantBeRead);
    return 1;
  }
  const parts = readParts(dir);
  const join = joinParts(
    parts,
    set,
    games,
    (await theRequiredScenarios()).map((s) => s.name),
  );
  if (!('joined' in join)) {
    console.log(`The parts in ${dir} don't make one run of set ${set}:\n  ${join.problems.join('\n  ')}`);
    return 1;
  }
  const { required, page, vm } = join.joined;
  const noBaselines = update ? whyThePartsMakeNoBaselines(join.joined) : null;
  if (noBaselines) {
    console.log(noBaselines);
    return 1;
  }
  const failed = printed(required);
  const judged = await judgeTheSet(
    {
      set,
      results: page.results,
      errors: page.errors,
      line: `Balance matrix, set ${set}, joined from ${String(parts.length)} parts: ${String(page.results.length)} games, the longest part ${page.secs.toFixed(1)} s, ${String(page.jobs)} at a time in each (slowest game ${slowest(page.results)} s)`,
      everyRealm: () => Promise.resolve(vm),
    },
    { update, out, only: undefined },
  );
  if (judged === 'a game failed') return 1;
  return judged || failed ? 1 : 0;
}

/** One set's games, played on the page (`results`, and `errors` for those that failed), and how to get every realm's
 *  report of them: played now, or a joined run's (null: not played, KC_SITE). */
export interface PlayedSet {
  set: SeedSet;
  results: GameResult[];
  errors: string[];
  /** The line that says what was played. */
  line: string;
  everyRealm: () => Promise<{ results: ReportsResult[]; errors: string[]; secs: number } | null>;
}

/** One set's games judged, as one run does: 'a game failed' (then nothing else is judged, but with `out` the games
 *  that played are written), or whether it fails. With `update`, the baselines rewritten instead of compared. */
export async function judgeTheSet(
  { set, results, errors, line, everyRealm: playEveryRealm }: PlayedSet,
  values: { update: boolean; out?: string | undefined; against?: string | undefined; only: string[] | undefined },
): Promise<'a game failed' | boolean> {
  let failed = false;
  console.log(line);
  if (errors.length) {
    console.log(`\n${String(errors.length)} game(s) failed:\n${errors.join('\n')}`);
    // With --out, the games that played are written still (every realm's half too), so a planted fault that crashes
    // one game still shows which other games it changed (npm run proof:plant reads the run).
    if (values.out) {
      const played = await playEveryRealm();
      writeRun(values.out, set, theGamesWithTheBotsStatisticsJoined(set, results, played?.results ?? null).map(keep));
      if (played) fs.writeFileSync(everyRealmFile(values.out, set), formatReports({ [set]: played.results }));
      console.log(`Wrote the ${String(results.length)} games that played to ${values.out}.`);
    }
    return 'a game failed';
  }
  const cases = totalCases(results);
  console.log(
    'Scripted cases: ' +
      Object.entries(CASE_NAMES)
        .map(([k, name]) => `${name} ${String(cases[k as keyof typeof cases])}`)
        .join(', '),
  );
  if (!values.only) {
    const never = theScriptedCasesThatNeverHappened(cases);
    if (never.length) {
      console.log(`A scripted case never happened: ${never.join(', ')}.`);
      failed = true;
    }
  }
  // The vm half first: its count of each ability's use joins the page's statistics (B-17d), by game and seat.
  const played = await playEveryRealm();
  const joined = theGamesWithTheBotsStatisticsJoined(set, results, played?.results ?? null);
  for (const line of theBotsStatisticsInBrief(joined)) console.log(line);
  if (!values.only) failed = theAbilityCheck(joined, played != null) || failed;
  const kept = joined.map(keep);
  if (values.out) writeRun(values.out, set, kept);
  if (values.update) {
    writeBaseline(set, kept);
    console.log(`Rewrote ${path.relative(process.cwd(), BASELINE_FILE[set])}: commit it with the change.\n`);
    return everyRealm(set, results, played, values) || failed;
  }

  // Game by game against the baseline, or with --against, against another run of the same set, in full.
  const against = values.against != null ? parseBaseline(fs.readFileSync(values.against, 'utf8')) : null;
  if (against && against.set !== set) {
    console.log(`\n${values.against ?? ''} is a run of set ${against.set}, not set ${set}: it can't be compared.`);
    return true;
  }
  const baseFile = values.against ?? path.relative(process.cwd(), BASELINE_FILE[set]);
  // Without the vm half (KC_SITE) on either side, the abilities' figures aren't there to compare.
  const withoutTheAbilities = (games: KeptGame[]) =>
    games.map((g) => ({
      ...g,
      stats: Object.fromEntries(Object.entries(g.stats).filter(([k]) => !isAnAbilitysFigure(k))),
    }));
  const vmOnBothSides =
    played != null && (!against || against.games.some((g) => Object.keys(g.stats).some(isAnAbilitysFigure)));
  const baseline = vmOnBothSides
    ? (against?.games ?? readBaseline(set))
    : withoutTheAbilities(against?.games ?? readBaseline(set));
  const compared = vmOnBothSides ? kept : withoutTheAbilities(kept);
  const notKept = columnsNotKept(baseline);
  if (notKept.length) {
    console.log(
      `\n${baseFile} has no ${notKept.join(', ')} column, so this run can't be compared with it in full: npm run balance:update, and commit the baseline.`,
    );
    failed = true;
  }
  const base = new Map(baseline.map((g) => [g.id, g]));
  const diffs = compared.flatMap((g) => {
    const b = base.get(g.id);
    if (!b) return [{ id: g.id, line: 'not in the baseline' }];
    const d = theDifference(set, b, g, against != null);
    if (!d) return [];
    const parts = [
      d.firstTurn != null ? `from turn ${String(d.firstTurn)}` : '',
      d.columns.length ? d.columns.join(', ') : '',
      d.turns ? `${String(d.turns[0])} turns → ${String(d.turns[1])}` : '',
      d.results ? 'results' : '',
      d.sections.length > 4
        ? `${String(d.sections.length)} report sections`
        : d.sections.length
          ? `report sections: ${d.sections.join(', ')}`
          : '',
      d.stats.length ? `${String(d.stats.length)} statistics` : '',
    ].filter(Boolean);
    return [{ id: g.id, line: parts.join('; ') }];
  });
  console.log(
    `\nCompared with ${baseFile}${against ? ' in full' : ''}: ${String(kept.length - diffs.length)} of ${String(kept.length)} games identical.`,
  );
  for (const d of diffs) console.log(`  ${d.id}: ${d.line}`);
  if (diffs.length) {
    failed = true;
    console.log('\nStatistics beyond the noise (paired by seed):');
    let headline: Change[] = [];
    for (const group of ['bots', 'scripted']) {
      const ids = kept.filter((g) => g.id.startsWith(group)).map((g) => g.id);
      const changes = compareRuns(
        ids.map((id) => base.get(id)?.stats ?? {}),
        ids.map((id) => kept.find((g) => g.id === id)?.stats ?? {}),
      );
      if (group === 'bots') headline = meaningfulChanges(changes);
      const lines = describeChanges(group, changes);
      console.log(lines.length ? lines.join('\n') : `  ${group}: none`);
    }
    console.log(
      headline.length
        ? `Overall: a meaningful change in ${headline.map((c) => c.key).join('; ')}.`
        : "Overall: no meaningful change in the bot games' headline statistics.",
    );
    console.log('\nIf this change is meant to change play: npm run balance:update, and commit the baseline.');
  }
  return everyRealm(set, results, played, values) || failed;
}

/** The ability check (B-17e, BOT-S3) on a set's games, its lines printed: true if it fails. Not made without the vm
 *  half (KC_SITE), whose count of each ability's use it reads. */
function theAbilityCheck(games: readonly GameResult[], withTheVmHalf: boolean): boolean {
  if (!withTheVmHalf) {
    console.log(
      "The ability check: not made, because every realm's half isn't played, and it reads that half's count.",
    );
    return false;
  }
  const fails = theAbilitiesTheGamesFailOn(games);
  console.log(
    fails.length
      ? `The ability check failed: an alignment ability is used in none of the games, or its entry on the list no longer holds:\n  ${fails.join('\n  ')}`
      : 'The ability check: every alignment ability is used in some game, or is on its list (shown by its scenario, or cannot act).',
  );
  return fails.length > 0;
}

/** The second half: the games with every realm's report (`played`: played now, or a joined run's; null: not played),
 *  against reports.json's set `set` (or rewriting it), and their saved states against the page's `page`. True if it
 *  fails. */
function everyRealm(
  set: SeedSet,
  page: GameResult[],
  played: Awaited<ReturnType<PlayedSet['everyRealm']>>,
  values: { update: boolean; out?: string | undefined },
): boolean {
  if (!played) {
    console.log(
      "\nEvery realm's report: not played, because KC_SITE names another copy of the site and this half reads src/ (prove it on a planted copy of the branch).",
    );
    return false;
  }
  const { results, errors } = played;
  console.log(
    `\nEvery realm's report, set ${set}: ${String(reportsIn(results))} reports in ${String(results.length)} games, in the engine's vm, in ${played.secs.toFixed(1)} s`,
  );
  let failed = false;
  if (errors.length) {
    // The games that played are still compared, so a fault shows in every game it reaches.
    console.log(`${String(errors.length)} game(s) failed:\n${errors.join('\n')}\n`);
    failed = true;
  }
  const leaking = results.filter((g) => g.leaks.length);
  if (leaking.length) {
    console.log(
      `A leak check broke in ${String(leaking.length)} game(s), first in:\n` +
        leaking.map((g) => `${g.id}: ${g.leaks[0] ?? ''}`).join('\n') +
        '\n',
    );
    failed = true;
  }
  const notThePages = statesNotThePages(page, results);
  if (notThePages.length) {
    console.log(
      `The vm's games saved other states than the page's, so they aren't the matrix's games:\n  ${notThePages.join('\n  ')}`,
    );
    failed = true;
  }
  if (values.out) fs.writeFileSync(everyRealmFile(values.out, set), formatReports({ [set]: results }));
  const file = path.relative(process.cwd(), REPORTS_FILE);
  if (values.update) {
    if (failed) return true;
    writeReports(set, results);
    console.log(`Rewrote set ${set} of ${file}: commit it with the change.\n`);
    return failed;
  }
  const baseline = readReports(set);
  if (!baseline.length) {
    console.log(`${file} has no set ${set}: npm run balance:update, and commit it.`);
    return true;
  }
  const diffs = compareReports(baseline, results);
  console.log(
    `Compared with ${file}: ${String(results.length - diffs.length)} of ${String(results.length)} games identical.`,
  );
  for (const d of diffs) console.log(`  ${d.id}: ${describeReportsDiff(d)}`);
  if (diffs.length) {
    console.log(
      "\nIf this change is meant to change a realm's report: npm run balance:update, and commit the baseline.",
    );
    failed = true;
  }
  return failed;
}

if (path.resolve(process.argv[1] ?? '') === import.meta.filename) {
  main().then(
    (code) => (process.exitCode = code),
    (e: unknown) => {
      console.error(e);
      process.exitCode = 1;
    },
  );
}
