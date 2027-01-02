// The balance matrix in parts (tools/balance/parts.ts: CI plays it in three jobs side by side, then joins them): each
// game is in one part, the parts share the long games and the required scenarios by their time, and the join hands run.ts one run's
// games in the matrix's order and every required scenario's line, or refuses parts that don't make one run, so no game
// or required scenario is judged twice or left out. Parts joined with --update (the trial games played on GitHub) make
// baselines only when every game of both halves played, and the options that can't go together are refused. That a joined run judges and writes as one unsplit run does is shown on the real games in the pull
// request (the joined played.json byte for byte the unsplit one's; a planted baseline change and a planted missed
// scripted case failing both).
// Level 1 (unit): pure functions on the matrix's specs and made-up results; no game is played.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import type { ReportsResult } from '../../tools/balance/baseline.ts';
import { matrix } from '../../tools/the-seeded-games-their-setup-and-their-figures/matrix.ts';
import {
  joinParts,
  parseShard,
  REQUIRED_SCENARIOS_SECONDS,
  theScenariosShare,
  theShare,
  whyThePartsCantBeRead,
  whyThePartsMakeNoBaselines,
  type Part,
} from '../../tools/balance/parts.ts';
import type { GameResult } from '../../tools/balance/play.ts';
import { whyTheOptionsCantGoTogether } from '../../tools/balance/run.ts';
import { scenarioNames } from '../../tools/balance/scenario.ts';

const GAMES = matrix('A');
/** Made-up required scenarios' names, in the order run.ts finds them. */
const SCENARIOS = ['a-chase', 'a-crusade', 'a-duel', 'a-ley-step', 'a-night-raid', 'a-rising', 'a-siege'];
const ids = (games: { id: string }[]) => games.map((g) => g.id);

describe('the share', () => {
  test.for([1, 2, 3, 7])(
    'in %i parts: each game in one part, in the matrix order, the sizes one apart at most',
    (of) => {
      const shares = Array.from({ length: of }, (_, i) => theShare(GAMES, { part: i + 1, of }));
      expect(shares.flatMap(ids).sort()).toEqual(ids(GAMES).sort());
      for (const share of shares) expect(ids(share)).toEqual(ids(GAMES).filter((id) => ids(share).includes(id)));
      const sizes = shares.map((s) => s.length);
      expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
    },
  );

  test('in three parts, each has a third of the realms to play, give or take the largest game', () => {
    const realms = [1, 2, 3].map((part) => theShare(GAMES, { part, of: 3 }).reduce((n, g) => n + g.realms, 0));
    const largest = Math.max(...GAMES.map((g) => g.realms));
    expect(Math.max(...realms) - Math.min(...realms)).toBeLessThanOrEqual(largest);
  });

  test.for([1, 2, 3, 7])('in %i parts: each required scenario in one part, the shares one apart at most', (of) => {
    const shares = Array.from({ length: of }, (_, i) => theScenariosShare(SCENARIOS, { part: i + 1, of }));
    expect(shares.flat().sort()).toEqual([...SCENARIOS].sort());
    const sizes = shares.map((s) => s.length);
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
  });

  // CI's part 1 ran out of its 10 minutes: dealt in turn by name, the long sieges on many fronts all fell to it
  // (291 s of the scenarios' 547 s on 24 December 2026). Here the long ones sit where dealing in turn gives part 1
  // every one.
  test('in three parts, the required scenarios are shared by their time: no part has more than a short one above another', () => {
    const seconds: Record<string, number> = {
      'a-chase': 60,
      'a-crusade': 10,
      'a-duel': 10,
      'a-ley-step': 60,
      'a-night-raid': 10,
      'a-rising': 10,
      'a-siege': 60,
    };
    const totals = [1, 2, 3].map((part) =>
      theScenariosShare(SCENARIOS, { part, of: 3 }, seconds).reduce((t, n) => t + (seconds[n] ?? 0), 0),
    );
    expect(Math.max(...totals) - Math.min(...totals)).toBeLessThanOrEqual(10);
  });

  test("a required scenario with no measured time counts as a short one; each measured time is a scenario's", () => {
    const shares = [1, 2, 3].map((part) => theScenariosShare(['a-new-one', ...SCENARIOS], { part, of: 3 }, {}));
    expect(shares.flat().sort()).toEqual(['a-new-one', ...SCENARIOS].sort());
    for (const name of Object.keys(REQUIRED_SCENARIOS_SECONDS)) expect(scenarioNames(), name).toContain(name);
  });

  test('--shard reads a part of a whole', () => {
    expect(parseShard('2/3')).toEqual({ part: 2, of: 3 });
    for (const bad of ['0/3', '4/3', '3', 'a/b', '1/0']) expect(() => parseShard(bad), bad).toThrow(/--shard/);
  });
});

/** A made-up game on the page and in the vm. */
const page = (id: string): GameResult => ({ id, turns: [`${id} turn`], results: id, stats: {}, ms: 1 });
const vm = (id: string): ReportsResult => ({ id, turns: [], sections: {}, states: [], reports: 1, leaks: [], ms: 1 });
/** Part `part` of `of` as --shard writes it, its games those of `games` (the share by default). */
function partOf(part: number, of: number, games = theShare(GAMES, { part, of })): Part {
  return {
    kind: 'a part of the balance matrix',
    set: 'A',
    part,
    of,
    ids: ids(games),
    required: {
      lines: [
        ...(part === 1 ? ['A stand-in names no scenario.'] : []),
        ...theScenariosShare(SCENARIOS, { part, of }).map((n) => `Required scenario "${n}": every requirement met`),
      ],
      failed: part === 1,
      played: theScenariosShare(SCENARIOS, { part, of }),
    },
    page: { results: ids(games).map(page), errors: part === 2 ? ['bots-01: planted'] : [], secs: part, jobs: 4 },
    vm: { results: ids(games).map(vm), errors: [], secs: 10 * part },
  };
}

describe('the join', () => {
  // B-31's sweep: --join on a folder that isn't there names it in a sentence, not in Node's stack trace.
  test("a folder that isn't there is named in a sentence; one that is can be read", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-balance-parts-'));
    try {
      expect(whyThePartsCantBeRead(path.join(dir, 'nowhere'))).toBe(
        `No folder ${path.join(dir, 'nowhere')}: the parts weren't downloaded.`,
      );
      expect(whyThePartsCantBeRead(dir)).toBeNull();
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  test("three parts, in any order: one run's games in the matrix's order, every required scenario's line in order", () => {
    const join = joinParts([partOf(3, 3), partOf(1, 3), partOf(2, 3)], 'A', GAMES, SCENARIOS);
    expect(join.problems).toEqual([]);
    if (!('joined' in join)) throw new Error('not joined');
    expect(ids(join.joined.page.results)).toEqual(ids(GAMES));
    expect(ids(join.joined.vm?.results ?? [])).toEqual(ids(GAMES));
    expect(join.joined.page.errors).toEqual(['bots-01: planted']);
    expect(join.joined.page.secs).toBe(3);
    expect(join.joined.required.lines).toEqual([
      'A stand-in names no scenario.',
      ...SCENARIOS.map((n) => `Required scenario "${n}": every requirement met`),
    ]);
    expect(join.joined.required.failed).toBe(true);
    expect(join.joined.required.played).toEqual(SCENARIOS);
  });

  test('parts that make no run are refused, each problem named', () => {
    const [one, two, three] = [partOf(1, 3), partOf(2, 3), partOf(3, 3)];
    const problems = (parts: Part[]) => joinParts(parts, 'A', GAMES, SCENARIOS).problems;
    expect(problems([])).toEqual(['no part to join']);
    expect(problems([one, two])).toEqual([
      'part 3 of 3 is missing',
      ...ids(theShare(GAMES, { part: 3, of: 3 })).map((id) => `${id} is played in 0 parts`),
      ...three.required.played.map((n) => `the required scenario "${n}" is played in 0 parts`),
    ]);
    expect(problems([one, two, three, two])).toEqual([
      'part 2 of 3 is there 2 times',
      ...ids(theShare(GAMES, { part: 2, of: 3 })).map((id) => `${id} is played in 2 parts`),
      ...two.required.played.map((n) => `the required scenario "${n}" is played in 2 parts`),
    ]);
    expect(problems([one, two, { ...three, set: 'B' }])).toEqual(['part 3 is of set B, not A']);
    expect(problems([one, two, { ...three, of: 4 }])).toEqual(['part 3 is of 4 parts, the first of 3']);
    const playing = (part: Part, played: string[]): Part => ({ ...part, required: { ...part.required, played } });
    const [lost, ...kept] = two.required.played;
    expect(problems([one, playing(two, kept), three])).toEqual([
      `the required scenario "${String(lost)}" is played in 0 parts`,
    ]);
    expect(problems([one, playing(two, [...two.required.played, ...one.required.played]), three])).toEqual(
      one.required.played.map((n) => `the required scenario "${n}" is played in 2 parts`),
    );
    expect(problems([one, playing(two, [...two.required.played, 'a-flood']), three])).toEqual([
      'the required scenario "a-flood" is not one',
    ]);
    const moved = GAMES.find((g) => !two.ids.includes(g.id))?.id ?? '';
    expect(problems([one, { ...two, ids: [...two.ids, moved] }, three])).toEqual([`${moved} is played in 2 parts`]);
    expect(problems([one, { ...two, ids: [...two.ids, 'bots-99'] }, three])).toEqual([
      'bots-99 is not a game of set A',
    ]);
    expect(problems([one, { ...two, vm: null }, three])).toEqual(["some parts played every realm's report, some not"]);
  });
});

describe('the baselines from joined parts (--join DIR --update)', () => {
  const played = (pageErrors: string[], vmErrors: string[] | null) => ({
    page: { results: [], errors: pageErrors, secs: 1, jobs: 4 },
    vm: vmErrors && { results: [], errors: vmErrors, secs: 1 },
  });

  test('every game of both halves played: they make them', () => {
    expect(whyThePartsMakeNoBaselines(played([], []))).toBeNull();
  });

  // a game with no result leaves its figures blank in the files, which look like new baselines
  test('a game that failed on the page or for the reports, or reports not played: no baseline, and why', () => {
    const why = 'No baseline written: ';
    expect(whyThePartsMakeNoBaselines(played(['bots-01: planted'], []))).toBe(
      `${why}1 game(s) failed on the page:\nbots-01: planted`,
    );
    expect(whyThePartsMakeNoBaselines(played([], ['bots-02: ran past its time limit']))).toBe(
      `${why}1 game(s) failed for every realm's report:\nbots-02: ran past its time limit`,
    );
    expect(whyThePartsMakeNoBaselines(played([], null))).toBe(`${why}every realm's report wasn't played.`);
  });

  test('--join goes with --update; a part, some games or a scenario does not', () => {
    expect(whyTheOptionsCantGoTogether({ join: 'parts', update: true }, [])).toBeNull();
    expect(whyTheOptionsCantGoTogether({ join: 'parts', update: false }, [])).toBeNull();
    expect(whyTheOptionsCantGoTogether({ shard: '1/3', update: false }, [])).toBeNull();
    for (const [values, scenarios] of [
      [{ shard: '1/3', update: true }, []],
      [{ join: 'parts', only: 'bots-01', update: false }, []],
      [{ shard: '1/3', only: 'bots-01', update: false }, []],
      [{ join: 'parts', update: false }, ['a-chase']],
    ] as const)
      expect(whyTheOptionsCantGoTogether(values, scenarios), JSON.stringify(values)).toMatch(/^--shard and --join /);
    for (const values of [
      { against: 'run.json', update: true },
      { against: 'run.json', shard: '1/3', update: false },
    ])
      expect(whyTheOptionsCantGoTogether(values, []), JSON.stringify(values)).toMatch(/^--against /);
  });
});
