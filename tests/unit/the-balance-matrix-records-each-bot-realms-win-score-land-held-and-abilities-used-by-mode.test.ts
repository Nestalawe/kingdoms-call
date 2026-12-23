// The bots' results (B-17ax: tools/the-seeded-games-their-setup-and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts): each bot
// realm's win, the Reckoning's score, whether it is still in the game (the elimination rule: a province or a living
// character, and not conceded) and still holds land at turns 10 and 20, and whether it used each ability
// at all, each a [sum, count] figure a realm, summed by alignment, by race and by alignment in each mode (normal or
// hostile bots); and the balance report, which counts these figures as a first appearance where the base has none.
// Level 1 (unit): the sums are pure functions of a made-up game's end and telemetry, as a game in the vm or on the page
// returns them; on real games a winner hangs on the seeds' luck, so no matrix game can pin which sum went wrong.
import { describe, expect, test } from 'vitest';
import type { KeptGame } from '../../tools/balance/baseline.ts';
import { labelOf } from '../../tools/the-seeded-games-their-setup-and-their-figures/labels.ts';
import type { GameSpec } from '../../tools/the-seeded-games-their-setup-and-their-figures/matrix.ts';
import {
  buildReport,
  compareGames,
  theBotsStatisticsInBrief,
  theBotsStatisticsSection,
  theStatisticsOnlyOneSideHas,
} from '../../tools/balance/report.ts';
import { isShare, type GameOver } from '../../tools/the-seeded-games-their-setup-and-their-figures/stats.ts';
import {
  isAnAbilitysFigure,
  theBotRealmsOfAGame,
  theBotsResultsOfAGame,
  theBotsStatisticsOfTheAbilities,
  theRowsOfAStateAsTheResultsReadThem,
} from '../../tools/the-seeded-games-their-setup-and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';

/** A made-up game of four realms with hostile bots: Divine Humans at seats 0 and 2, Neutral Elves at 1 and 3. */
const A_GAME: GameSpec = {
  id: 'bots-made-up',
  group: 'bots',
  seed: 1,
  realms: 4,
  seaPct: 20,
  diplomacy: 'hostile',
  races: ['Human', 'Elven'],
  alignments: ['Divine', 'Neutral'],
};
const REALMS = theBotRealmsOfAGame(A_GAME);

/** A realm at a turn's end, as the telemetry's row keeps it: its provinces (land or sea), its land, its living
 *  characters, and whether it conceded. */
const aRow = (
  realm: number,
  turn: number,
  provinces: number,
  more: { land?: number; chars?: number; conceded?: boolean } = {},
) => ({
  turn,
  player_index: realm,
  post: { provinces, land: more.land ?? provinces, chars: more.chars ?? 1, conceded: more.conceded ?? false },
});
/** Turns 1 to 25: realm 3 loses its last province at turn 15, realm 1 at turn 5 (with its last hero); realm 0 keeps
 *  only a sea province from turn 8 to 12; realm 2 holds land throughout. */
const TELEMETRY = Array.from({ length: 25 }, (_, i) => i + 1).flatMap((turn) =>
  [0, 1, 2, 3].map((realm) => {
    if (realm === 1 && turn >= 5) return aRow(realm, turn, 0, { chars: 0 });
    if (realm === 3 && turn >= 15) return aRow(realm, turn, 0);
    if (realm === 0 && turn >= 8 && turn <= 12) return aRow(realm, turn, 1, { land: 0 });
    return aRow(realm, turn, 4);
  }),
);
/** The game won at the Reckoning on turn 25 by realm 2, with each realm's score on the standings. */
const WON: GameOver = {
  turn: 25,
  byReckoning: true,
  winner: 2,
  standings: [
    { index: 2, score: 40 },
    { index: 0, score: 25 },
    { index: 3, score: 6 },
    { index: 1, score: 0 },
  ],
};

describe("each bot realm's results, by alignment, race and mode", () => {
  const s = theBotsResultsOfAGame(REALMS, TELEMETRY, WON);
  test('the winner a won game [1, 1], each other realm a lost one [0, 1]', () => {
    expect(s['bots: won the game | by alignment: Divine'], 'realm 2 won, realm 0 lost').toEqual([1, 2]);
    expect(s['bots: won the game | by alignment: Neutral']).toEqual([0, 2]);
    expect(s['bots: won the game | by race: Human']).toEqual([1, 2]);
    expect(s['bots: won the game | by alignment and mode: Divine, hostile']).toEqual([1, 2]);
    expect(s['bots: won the game | by alignment and mode: Divine, normal'], 'not a normal game').toBeUndefined();
  });
  test("the Reckoning's score from the standings, a mean per realm", () => {
    expect(s["bots: the Reckoning's score | by alignment: Divine"]).toEqual([65, 2]);
    expect(s["bots: the Reckoning's score | by alignment and mode: Neutral, hostile"]).toEqual([6, 2]);
  });
  test('still in the game at turns 10 and 20: a province or a living character, as the elimination rule reads it', () => {
    expect(s['bots: still in the game at turn 10 | by alignment: Neutral'], 'realm 1 has nothing from turn 5').toEqual([
      1, 2,
    ]);
    expect(
      s['bots: still in the game at turn 20 | by alignment: Neutral'],
      'realm 3 lost its land at turn 15, but its hero lives',
    ).toEqual([1, 2]);
    expect(s['bots: still in the game at turn 10 | by alignment: Divine'], 'a sea province keeps realm 0 in').toEqual([
      2, 2,
    ]);
  });
  test('a conceded realm is out of the game, whatever it holds', () => {
    const conceded = [aRow(0, 10, 4, { conceded: true }), aRow(2, 10, 4)];
    const r = theBotsResultsOfAGame(REALMS, conceded, null);
    expect(r['bots: still in the game at turn 10 | by alignment: Divine']).toEqual([1, 2]);
  });
  test('land held at turns 10 and 20, land only: a sea province is no land [0/1]', () => {
    expect(s['bots: holds land at turn 10 | by alignment: Neutral'], 'realm 1 lost its land at turn 5').toEqual([1, 2]);
    expect(s['bots: holds land at turn 20 | by alignment: Neutral'], 'and realm 3 at turn 15').toEqual([0, 2]);
    expect(s['bots: holds land at turn 10 | by alignment: Divine'], 'realm 0 holds only a sea province').toEqual([
      1, 2,
    ]);
    expect(s['bots: holds land at turn 20 | by alignment: Divine']).toEqual([2, 2]);
  });
  test('a game not ended by turn 30 has no winner, and no score: each realm a lost game', () => {
    const unended = theBotsResultsOfAGame(REALMS, TELEMETRY, null);
    expect(unended['bots: won the game | by alignment: Divine']).toEqual([0, 2]);
    expect(unended['bots: won the game | by alignment: Neutral']).toEqual([0, 2]);
    expect(unended["bots: the Reckoning's score | by alignment: Divine"], 'no realm counts').toEqual([0, 0]);
  });
  test('a game over before turn 10 reads each realm at its last turn; a realm with no row there holds none', () => {
    const short = [aRow(0, 1, 3), aRow(1, 1, 2), aRow(0, 2, 5), aRow(2, 2, 1), aRow(3, 2, 0)];
    const r = theBotsResultsOfAGame(REALMS, short, { turn: 2, byElimination: true, winner: 0, standings: [] });
    expect(r['bots: holds land at turn 10 | by alignment: Divine']).toEqual([2, 2]);
    expect(r['bots: holds land at turn 10 | by alignment: Neutral'], 'realm 1 has no row at turn 2').toEqual([0, 2]);
    expect(r["bots: the Reckoning's score | by alignment: Divine"], 'not on the standings: none').toEqual([0, 0]);
  });
  test('every result is a share but the score, and each has a label', () => {
    for (const key of Object.keys(s)) expect(labelOf(key), key).toBeDefined();
    expect(isShare('bots: won the game | by alignment: Divine')).toBe(true);
    expect(isShare('bots: holds land at turn 20 | by alignment and mode: Divine, normal')).toBe(true);
    expect(isShare('bots: still in the game at turn 10 | by alignment: Divine')).toBe(true);
    expect(isShare("bots: the Reckoning's score | by alignment: Divine")).toBe(false);
  });
});

describe("a turn's rows from a state, for a game played in the vm", () => {
  test('one row a realm: its provinces, its land, its living characters, and whether it conceded', () => {
    const state = {
      players: [{}, { conceded: true }, {}],
      world: {
        provinces: [
          { owner: 0, terrain: 'plain' },
          { owner: 0, terrain: 'sea' },
          { owner: 1, terrain: 'hills' },
          { owner: null, terrain: 'forest' },
        ],
      },
      characters: [
        { player: 0, alive: true },
        { player: 2, alive: true },
        { player: 2, alive: false },
      ],
    };
    expect(theRowsOfAStateAsTheResultsReadThem(state, 7)).toEqual([
      { turn: 7, player_index: 0, post: { provinces: 2, land: 1, chars: 1, conceded: false } },
      { turn: 7, player_index: 1, post: { provinces: 1, land: 1, chars: 0, conceded: true } },
      { turn: 7, player_index: 2, post: { provinces: 0, land: 0, chars: 1, conceded: false } },
    ]);
    const r = theBotsResultsOfAGame(
      [
        { realm: 1, alignment: 'Good', race: 'Human' },
        { realm: 2, alignment: 'Good', race: 'Human' },
      ],
      theRowsOfAStateAsTheResultsReadThem(state, 7),
      null,
    );
    expect(
      r['bots: still in the game at turn 10 | by alignment: Good'],
      'realm 1 conceded; realm 2 has a hero',
    ).toEqual([1, 2]);
  });
});

describe('each ability used or not, per realm of its alignment', () => {
  const s = theBotsStatisticsOfTheAbilities(REALMS, { consecrate: { 0: 5 } });
  test('two realms of one alignment, one using it five times: used by 1 of 2 realms, never the sum', () => {
    expect(s['bots: ability used at all: consecrate | by alignment: Divine']).toEqual([1, 2]);
    expect(s['bots: ability used at all: consecrate | by alignment and mode: Divine, hostile']).toEqual([1, 2]);
    expect(s['bots: ability used: consecrate | by alignment: Divine'], 'the uses stay as they were').toEqual([5, 2]);
    expect(isShare('bots: ability used at all: consecrate | by alignment: Divine')).toBe(true);
    expect(isAnAbilitysFigure('bots: ability used at all: consecrate | by alignment: Divine'), 'the vm half’s').toBe(
      true,
    );
    expect(labelOf('bots: ability used at all: consecrate | by alignment and mode: Divine, hostile')).toBeDefined();
  });
  test("the risen dead's refusal (B-31's sweep) has its used-or-not figure, for a realm of any alignment", () => {
    const evil = theBotsStatisticsOfTheAbilities([{ realm: 0, alignment: 'Evil', race: 'Human', mode: 'hostile' }], {
      'the-risen-dead-follow-only-the-undead': { 0: 3 },
    });
    expect(evil['bots: ability used at all: the-risen-dead-follow-only-the-undead | by alignment: Evil']).toEqual([
      1, 1,
    ]);
    expect(
      evil['bots: ability used at all: the-risen-dead-follow-only-the-undead | by alignment and mode: Evil, hostile'],
    ).toEqual([1, 1]);
  });
});

describe('the balance report', () => {
  const aGame = (id: string, stats: KeptGame['stats']): KeptGame => ({ id, turns: ['a b'], results: '', stats });
  const DIVINE = 'bots: ability used: consecrate | by alignment: Divine';
  const WIN = 'bots: won the game | by alignment: Divine';
  const USED = 'bots: ability used at all: consecrate | by alignment: Divine';
  test("the results, new beside the bots' other figures, are a first appearance: no game differs", () => {
    const base = [aGame('bots-00', { [DIVINE]: [2, 1] })];
    const head = [aGame('bots-00', { [DIVINE]: [2, 1], [WIN]: [1, 1], [USED]: [1, 1] })];
    expect(compareGames(base, head)).toEqual([]);
    expect(theStatisticsOnlyOneSideHas(base, head)).toEqual({
      added: ['bots: ability used at all: consecrate', 'bots: won the game'],
      retired: [],
      figures: { added: 2, retired: 0 },
    });
    expect(buildReport({ base, head }).class).toBe('no change');
  });
  test("with no bots' figures at all on the base, each group is added once: the results aren't counted twice", () => {
    const base = [aGame('bots-00', { 'battles: fought': [2, 1] })];
    const head = [aGame('bots-00', { 'battles: fought': [2, 1], [DIVINE]: [2, 1], [WIN]: [1, 1] })];
    expect(theStatisticsOnlyOneSideHas(base, head)).toEqual({
      added: ['bots: ability used: consecrate', 'bots: won the game'],
      retired: [],
      figures: { added: 2, retired: 0 },
    });
  });
  test("the bots' section: the win share by alignment, the games no one won, and the results table", () => {
    const realm = (won: number, score: number | null, ended: boolean): KeptGame['stats'] => ({
      'game: ended': [ended ? 1 : 0, 1],
      [DIVINE]: [1, 1],
      [WIN]: [won, 1],
      'bots: won the game | by alignment and mode: Divine, hostile': [won, 1],
      "bots: the Reckoning's score | by alignment and mode: Divine, hostile": score == null ? [0, 0] : [score, 1],
      'bots: still in the game at turn 10 | by alignment and mode: Divine, hostile': [1, 1],
      'bots: holds land at turn 20 | by alignment and mode: Divine, hostile': [0, 1],
      'bots: ability used at all: consecrate | by alignment and mode: Divine, hostile': [1, 1],
    });
    const games = [
      aGame('bots-00', realm(1, 30, true)),
      aGame('bots-01', realm(0, 10, true)),
      aGame('bots-02', realm(0, null, false)),
      aGame('bots-03', realm(0, 20, true)),
    ];
    expect(theBotsStatisticsInBrief(games)).toContain(
      "Games won, a share of each alignment's bot realms: Divine 25% of 4. 1 of the 4 games had no winner (not ended " +
        "by turn 30). The Reckoning's score, whether each realm is still in the game and holds land at turns 10 and " +
        '20, and each ability used at all, by alignment in each mode: the folded table below.',
    );
    const section = theBotsStatisticsSection(games).join('\n');
    expect(section).toContain("Each alignment's results, in each mode (normal or hostile bots)");
    expect(section).toContain('| Divine | hostile | 4 | 25% | 20 | 100% | – | – | 0% |');
  });
  test('once both sides have them, a result that differs is a change', () => {
    const base = [aGame('bots-00', { [DIVINE]: [2, 1], [WIN]: [0, 1] })];
    const head = [aGame('bots-00', { [DIVINE]: [2, 1], [WIN]: [1, 1] })];
    expect(theStatisticsOnlyOneSideHas(base, head).added).toEqual([]);
    expect(compareGames(base, head).map((c) => c.stats)).toEqual([[WIN]]);
  });
});
