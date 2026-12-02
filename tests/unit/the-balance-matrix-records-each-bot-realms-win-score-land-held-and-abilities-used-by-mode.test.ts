// The bots' results (B-17ax: tools/balance/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts): each bot
// realm's win, the Reckoning's score, whether it still holds land at turns 10 and 20, and whether it used each ability
// at all, each a [sum, count] figure a realm, summed by alignment, by race and by alignment in each mode (normal or
// hostile bots); and the balance report, which counts these figures as a first appearance where the base has none.
// Level 1 (unit): the sums are pure functions of a made-up game's end and telemetry, as a game in the vm or on the page
// returns them; on real games a winner hangs on the seeds' luck, so no matrix game can pin which sum went wrong.
import { describe, expect, test } from 'vitest';
import type { KeptGame } from '../../tools/balance/baseline.ts';
import { labelOf } from '../../tools/balance/labels.ts';
import type { GameSpec } from '../../tools/balance/matrix.ts';
import { buildReport, compareGames, theStatisticsOnlyOneSideHas } from '../../tools/balance/report.ts';
import { isShare, type GameOver } from '../../tools/balance/stats.ts';
import {
  isAnAbilitysFigure,
  theBotRealmsOfAGame,
  theBotsResultsOfAGame,
  theBotsStatisticsOfTheAbilities,
} from '../../tools/balance/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';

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

/** A realm's provinces at a turn's end, as the telemetry's row keeps them. */
const aRow = (realm: number, turn: number, provinces: number) => ({ turn, player_index: realm, post: { provinces } });
/** Turns 1 to 25: realm 3 loses its last province at turn 15, realm 1 at turn 5; the others hold land throughout. */
const TELEMETRY = Array.from({ length: 25 }, (_, i) => i + 1).flatMap((turn) =>
  [0, 1, 2, 3].map((realm) => aRow(realm, turn, (realm === 3 && turn >= 15) || (realm === 1 && turn >= 5) ? 0 : 4)),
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
  test('land held at turns 10 and 20, from the provinces at that turn’s end [0/1]', () => {
    expect(s['bots: holds land at turn 10 | by alignment: Neutral'], 'realm 1 lost its land at turn 5').toEqual([1, 2]);
    expect(s['bots: holds land at turn 20 | by alignment: Neutral'], 'and realm 3 at turn 15').toEqual([0, 2]);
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
    expect(isShare("bots: the Reckoning's score | by alignment: Divine")).toBe(false);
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
  test('a stand-in has no used-or-not figure', () => {
    const undead = theBotsStatisticsOfTheAbilities([{ realm: 0, alignment: 'Undead', race: 'Human' }], {});
    const standIns = Object.keys(undead).filter((k) => k.startsWith("bots: an ability's stand-in: "));
    expect(standIns).not.toEqual([]);
    for (const k of standIns) {
      const key = k.split(' | ')[0]?.slice("bots: an ability's stand-in: ".length) ?? '';
      expect(Object.keys(undead).some((x) => x.startsWith(`bots: ability used at all: ${key} `))).toBe(false);
    }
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
  test('once both sides have them, a result that differs is a change', () => {
    const base = [aGame('bots-00', { [DIVINE]: [2, 1], [WIN]: [0, 1] })];
    const head = [aGame('bots-00', { [DIVINE]: [2, 1], [WIN]: [1, 1] })];
    expect(theStatisticsOnlyOneSideHas(base, head).added).toEqual([]);
    expect(compareGames(base, head).map((c) => c.stats)).toEqual([[WIN]]);
  });
});
