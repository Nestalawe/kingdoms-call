// The bots' bands and bought land (B-50d to B-50f: theBotsBandsAndBoughtLandOfAGame, tools/the-seeded-games-their-setup-
// and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts): the mercenary bands each bot realm
// hired, the provinces it bought with a Trade Pact and had lost again within three turns, and the land it holds at turn
// 10; each summed by alignment, race and mode, labelled, and a first appearance where the base has none of them.
// Level 1 (unit): pure sums over made-up turns; whether a real game holds such a pact hangs on its seed.
import { describe, expect, test } from 'vitest';
import { theStatisticsOnlyOneSideHas } from '../../tools/balance/report.ts';
import { labelOf } from '../../tools/the-seeded-games-their-setup-and-their-figures/labels.ts';
import type { GameSpec } from '../../tools/the-seeded-games-their-setup-and-their-figures/matrix.ts';
import { isShare } from '../../tools/the-seeded-games-their-setup-and-their-figures/stats.ts';
import {
  theBotRealmsOfAGame,
  theBotsBandsAndBoughtLandOfAGame,
} from '../../tools/the-seeded-games-their-setup-and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';

const A_GAME: GameSpec = {
  id: 'bots-made-up',
  group: 'bots',
  seed: 1,
  realms: 2,
  seaPct: 20,
  diplomacy: 'normal',
  races: ['Elven', 'Orcish'],
  alignments: ['Neutral', 'Evil'],
};
const aPact = (provinceId: number) => ({ kind: 'a hero makes a trade pact', actor: 0, provinceId });
const aBand = (actor: number) => ({ kind: 'a hero hires a mercenary band', actor, provinceId: 1 });
/** Provinces 1 to 4, each with its holder after the turn. */
const after = (...holders: (number | null)[]) => new Map(holders.map((h, i) => [i + 1, h] as const));

describe("each bot realm's bands and bought land", () => {
  const s = theBotsBandsAndBoughtLandOfAGame(
    theBotRealmsOfAGame(A_GAME),
    [
      { turn: 4, player_index: 0, post: { land: 9 } },
      { turn: 5, player_index: 0, post: { land: 4 } },
      { turn: 5, player_index: 1, post: { land: 7 } },
    ],
    [
      // turn 1: the Neutral realm buys provinces 1, 2 and 3; the third is taken from it the same turn
      { log: [aPact(1), aPact(2), aPact(3), aBand(0)], holders: after(0, 0, 1, null) },
      { log: [aBand(0), aBand(1)], holders: after(0, 0, 0, null) },
      { log: [{ kind: 'a hero musters', actor: 0 }], holders: after(0, 0, 0, null) },
      { log: [], holders: after(0, null, 0, null) }, // three turns on, the second is nobody's
      { log: [aPact(4)], holders: after(1, 0, 0, 0) }, // the first falls a turn too late to count
    ],
  );
  test('a band hired counts for the realm whose hero hired it', () => {
    expect(s['bots: mercenary bands hired | by alignment: Neutral']).toEqual([2, 1]);
    expect(s['bots: mercenary bands hired | by race: Orcish']).toEqual([1, 1]);
  });
  test('bought land is soon lost when another, or nobody, holds it after one of the next three turns', () => {
    expect(s['bots: bought land lost within three turns | by alignment: Neutral']).toEqual([2, 4]);
    expect(s['bots: bought land lost within three turns | by alignment: Evil']).toEqual([0, 0]);
  });
  test("its land is counted at turn 10, or at the game's last turn if sooner", () => {
    expect(s['bots: land held at turn 10 | by alignment: Neutral']).toEqual([4, 1]);
    expect(s['bots: land held at turn 10 | by alignment and mode: Evil, normal']).toEqual([7, 1]);
  });
  test('each has a label, the bought land is a share, and a base without them counts them as a first appearance', () => {
    for (const key of Object.keys(s)) expect(labelOf(key), key).toBeDefined();
    expect(isShare('bots: bought land lost within three turns | by alignment: Neutral')).toBe(true);
    expect(isShare('bots: mercenary bands hired | by alignment: Neutral')).toBe(false);
    const theOthers = { 'bots: wars | by alignment: Neutral': [0, 1] as [number, number] };
    expect(theStatisticsOnlyOneSideHas([{ stats: theOthers }], [{ stats: { ...theOthers, ...s } }]).added).toEqual([
      'bots: bought land lost within three turns',
      'bots: land held at turn 10',
      'bots: mercenary bands hired',
    ]);
  });
});
