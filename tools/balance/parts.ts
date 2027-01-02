// The balance matrix played in parts side by side, then joined (CI's balance-part jobs, then its balance job): npm run
// balance -- --shard 2/3 --out FILE plays part 2 of 3 of the set's games, on the page and in the vm for every realm's
// report (and its share of the required named scenarios: part 1 their checks too), and writes what it played to FILE, judging nothing; npm run
// balance -- --join DIR reads every part in DIR and judges the whole as one run does (run.ts): the scripted cases, the
// baseline, every realm's report, the vm's states against the page's, and --out. The parts play, the join judges, so a
// joined run passes or fails as one unsplit run would, and its --out files are byte for byte the same
// (tests/unit/the-balance-matrix-in-parts-joins-into-one-run.test.ts).
import fs from 'node:fs';
import path from 'node:path';
import type { ReportsResult } from './baseline.ts';
import type { GameSpec, SeedSet } from '../the-seeded-games-their-setup-and-their-figures/matrix.ts';
import type { GameResult } from './play.ts';

/** Part `part` of `of`: `--shard 2/3`. */
export interface Shard {
  part: number;
  of: number;
}

/** `--shard`'s value read: "2/3". */
export function parseShard(text: string): Shard {
  const m = /^(\d+)\/(\d+)$/.exec(text);
  const part = Number(m?.[1]);
  const of = Number(m?.[2]);
  if (!m || part < 1 || of < 1 || part > of) throw new Error(`--shard takes a part of a whole, as 2/3: not "${text}"`);
  return { part, of };
}

/** The games part `part` of `of` plays, in `games`' order: dealt out by size, the most realms first, in a snake (to
 *  part 1, 2, 3, then 3, 2, 1, …), so each part has its share of the long games and the parts' sizes differ by one at
 *  most. Every game is in one part. */
export function theShare(games: readonly GameSpec[], { part, of }: Shard): GameSpec[] {
  const bySize = games.map((g, i) => ({ g, i })).sort((a, b) => b.g.realms - a.g.realms || a.i - b.i);
  const mine = new Set(
    bySize.filter((_, k) => (Math.floor(k / of) % 2 === 0 ? k % of : of - 1 - (k % of)) === part - 1).map((x) => x.g),
  );
  return games.filter((g) => mine.has(g));
}

/** How long each required named scenario's runs took in CI's part, in seconds (run 51672999382, 24 December 2026; a
 *  4-core runner). Only the share uses them, to give each part as much time as the others: a time out of date costs CI
 *  minutes, never a check. Update them from the parts' "Required scenario" lines when a scenario is added or one's time
 *  changes much; one not here counts as SHORT_SCENARIO_SECONDS. */
export const REQUIRED_SCENARIOS_SECONDS: Readonly<Record<string, number>> = {
  'a-chase-held-by-an-unresolved-battle': 16.7,
  'a-divine-realm-on-crusade-holds-its-holy-ground': 22.9,
  'a-divine-realm-with-sacred-oaths-is-attacked-on-many-fronts': 44.3,
  'a-druidic-realm-with-thornwalls-is-attacked-on-many-fronts-in-the-woods': 63.6,
  'a-good-general-on-defend-rides-out-to-his-allys-province-and-fights-there': 10.8,
  'a-good-realm-refuses-an-evil-realms-alliance': 10.5,
  'a-good-realm-with-righteous-fervour-is-attacked-on-many-fronts': 35.4,
  'a-neutral-realm-hires-a-mercenary-band-at-its-discount': 10.3,
  'a-neutral-realm-wins-on-many-fronts-and-the-beaten-deserters-turn-mercenary': 44.3,
  'a-neutral-realms-hired-bands-fight-as-condottieri': 14.8,
  'a-pagan-hero-steps-along-the-ley-to-another-ritual-site-of-his-realm': 10.0,
  'a-pagan-realm-supplants-another-pagan-realms-ritual-site': 9.9,
  'a-pagan-realm-with-blood-runes-is-attacked-on-many-fronts-in-the-woods': 66.1,
  'an-evil-king-strikes-a-neighbour-by-night': 10.1,
  'an-evil-realms-hero-hands-his-risen-dead-to-a-living-comrade': 9.9,
  'an-orcish-evil-realm-with-war-chants-attacks-on-many-fronts': 65.2,
  'an-orcish-neutral-realm-with-war-chants-attacks-on-many-fronts': 42.2,
  'an-undead-hero-slays-a-divine-hero-in-a-duel-and-takes-his-soul': 10.3,
  'an-undead-king-fights-a-duel-before-a-battle': 15.1,
  'an-undead-king-slain-in-a-duel-rises-at-a-barrow-his-realm-holds': 10.4,
  'an-undead-realms-hero-raises-a-fallen-hero-who-rises-undead': 10.1,
  'an-undead-realms-skeletons-garrison-a-barrow-it-holds': 14.4,
};
/** The time a required scenario with no measured time counts as: a short one's. */
const SHORT_SCENARIO_SECONDS = 10;

/** Part `part` of `of`'s share of the required named scenarios `names`, in `names`' order: dealt by time, the longest
 *  first (by `seconds`, then by name), each to the part with the least time so far (the lowest-numbered on a tie), so
 *  the long ones (the sieges on many fronts) go to different parts and each part's total is about a third. Every one is
 *  in one part. */
export function theScenariosShare(
  names: readonly string[],
  { part, of }: Shard,
  seconds: Readonly<Record<string, number>> = REQUIRED_SCENARIOS_SECONDS,
): string[] {
  const time = (name: string) => seconds[name] ?? SHORT_SCENARIO_SECONDS;
  const totals = Array.from({ length: of }, () => 0);
  const mine = new Set<string>();
  for (const name of [...names].sort((a, b) => time(b) - time(a) || (a < b ? -1 : a > b ? 1 : 0))) {
    const least = totals.indexOf(Math.min(...totals));
    totals[least] = (totals[least] ?? 0) + time(name);
    if (least === part - 1) mine.add(name);
  }
  return names.filter((name) => mine.has(name));
}

/** The required named scenarios a part played (its share), their lines as run.ts prints them (part 1's first lines its
 *  checks of the scenarios as a whole), and whether one missed or a check failed. */
export interface RequiredScenarios {
  lines: string[];
  failed: boolean;
  played: string[];
}

const KIND = 'a part of the balance matrix';
/** How run.ts begins a required scenario's line, before its name in quotes. */
const SCENARIO_LINE = 'Required scenario ';

/** What a part played: its games on the page, and in the vm for every realm's report (null: not played, KC_SITE). */
export interface Part {
  kind: typeof KIND;
  set: SeedSet;
  part: number;
  of: number;
  ids: string[];
  required: RequiredScenarios;
  page: { results: GameResult[]; errors: string[]; secs: number; jobs: number };
  vm: { results: ReportsResult[]; errors: string[]; secs: number } | null;
}

export function writePart(file: string, part: Part): void {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(part));
}

/** Every part in `dir` (its .json files); it throws on a file that isn't one. */
/** Why the parts in `dir` can't be read, in a sentence (no folder there: CI's download step makes it); null if they
 *  can. */
export function whyThePartsCantBeRead(dir: string): string | null {
  return fs.existsSync(dir) && fs.statSync(dir).isDirectory()
    ? null
    : `No folder ${dir}: the parts weren't downloaded.`;
}

export function readParts(dir: string): Part[] {
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => {
      const read: unknown = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      if (typeof read !== 'object' || read === null || !('kind' in read) || read.kind !== KIND)
        throw new Error(`${path.join(dir, f)} is not a part of the balance matrix`);
      return read as Part;
    });
}

/** Why joined parts make no baselines (--join DIR --update), or null if they do: each game of both halves must have
 *  played, because one with no result would leave its figures blank in files that look like new baselines. */
export function whyThePartsMakeNoBaselines({ page, vm }: Pick<Part, 'page' | 'vm'>): string | null {
  const failed = (errors: readonly string[], where: string) =>
    `No baseline written: ${String(errors.length)} game(s) failed ${where}:\n${errors.join('\n')}`;
  if (page.errors.length) return failed(page.errors, 'on the page');
  if (!vm) return "No baseline written: every realm's report wasn't played.";
  return vm.errors.length ? failed(vm.errors, "for every realm's report") : null;
}

/** The parts joined into one run of `games` (set `set`), in `games`' order, as one unsplit run plays them; or what
 *  keeps them from making that run: a part missing or there twice, of another set or another split, or a game or a
 *  required scenario (`required`, by name) played in none of them or in two. */
export function joinParts(
  parts: readonly Part[],
  set: SeedSet,
  games: readonly GameSpec[],
  required: readonly string[],
): { problems: string[] } | { problems: []; joined: Omit<Part, 'kind' | 'set' | 'part' | 'of' | 'ids'> } {
  if (!parts.length) return { problems: ['no part to join'] };
  const problems: string[] = [];
  const of = parts[0]?.of ?? 0;
  for (const p of parts) {
    if (p.set !== set) problems.push(`part ${String(p.part)} is of set ${p.set}, not ${set}`);
    if (p.of !== of) problems.push(`part ${String(p.part)} is of ${String(p.of)} parts, the first of ${String(of)}`);
  }
  for (let i = 1; i <= of; i++) {
    const n = parts.filter((p) => p.part === i).length;
    if (n !== 1) problems.push(`part ${String(i)} of ${String(of)} is ${n ? `there ${String(n)} times` : 'missing'}`);
  }
  const played = parts.flatMap((p) => p.ids);
  for (const g of games) {
    const n = played.filter((id) => id === g.id).length;
    if (n !== 1) problems.push(`${g.id} is played in ${String(n)} parts`);
  }
  for (const id of played) if (!games.some((g) => g.id === id)) problems.push(`${id} is not a game of set ${set}`);
  const playedScenarios = parts.flatMap((p) => p.required.played);
  for (const name of required) {
    const n = playedScenarios.filter((x) => x === name).length;
    if (n !== 1) problems.push(`the required scenario "${name}" is played in ${String(n)} parts`);
  }
  for (const name of playedScenarios)
    if (!required.includes(name)) problems.push(`the required scenario "${name}" is not one`);
  if (new Set(parts.map((p) => p.vm === null)).size > 1)
    problems.push("some parts played every realm's report, some not");
  if (problems.length) return { problems };

  const inOrder = <T extends { id: string }>(all: T[]) => {
    const byId = new Map(all.map((r) => [r.id, r]));
    return games.flatMap((g) => byId.get(g.id) ?? []);
  };
  const sorted = [...parts].sort((a, b) => a.part - b.part);
  const vms = sorted.flatMap((p) => (p.vm ? [p.vm] : []));
  return {
    problems: [],
    joined: {
      required: {
        lines: [
          ...sorted.flatMap((p) => p.required.lines.filter((l) => !l.startsWith(SCENARIO_LINE))),
          ...required.flatMap((name) =>
            sorted.flatMap((p) => p.required.lines.filter((l) => l.startsWith(`${SCENARIO_LINE}"${name}"`))),
          ),
        ],
        failed: sorted.some((p) => p.required.failed),
        played: [...required],
      },
      page: {
        results: inOrder(sorted.flatMap((p) => p.page.results)),
        errors: sorted.flatMap((p) => p.page.errors),
        secs: Math.max(...sorted.map((p) => p.page.secs)),
        jobs: Math.max(...sorted.map((p) => p.page.jobs)),
      },
      vm: vms.length
        ? {
            results: inOrder(vms.flatMap((v) => v.results)),
            errors: vms.flatMap((v) => v.errors),
            secs: Math.max(...vms.map((v) => v.secs)),
          }
        : null,
    },
  };
}
