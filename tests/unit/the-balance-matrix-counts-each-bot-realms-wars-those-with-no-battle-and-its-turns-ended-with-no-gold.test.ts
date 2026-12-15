// The bots' wars and empty treasuries (B-50b, B-50c: theBotsWarsAndEmptyTreasuriesOfAGame, tools/the-seeded-games-their-setup-
// and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts): the wars each bot realm was in (a run
// of turns two realms end at war, whoever declared it), those in which the two never met in battle, and its turns that
// ended with no gold while it held land; each summed by alignment, race and mode, labelled, and counted by the balance
// report as a first appearance where the base has none of them.
// Level 1 (unit): pure sums over made-up turns; whether a real game holds such a war hangs on its seed.
import { describe, expect, test } from 'vitest';
import { theStatisticsOnlyOneSideHas } from '../../tools/balance/report.ts';
import { labelOf } from '../../tools/the-seeded-games-their-setup-and-their-figures/labels.ts';
import type { GameSpec } from '../../tools/the-seeded-games-their-setup-and-their-figures/matrix.ts';
import { isShare } from '../../tools/the-seeded-games-their-setup-and-their-figures/stats.ts';
import {
  theBotRealmsOfAGame,
  theBotsWarsAndEmptyTreasuriesOfAGame,
} from '../../tools/the-seeded-games-their-setup-and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';

/** A made-up game of three realms: Divine, Neutral and Evil, at seats 0 to 2. */
const A_GAME: GameSpec = {
  id: 'bots-made-up',
  group: 'bots',
  seed: 1,
  realms: 3,
  seaPct: 20,
  diplomacy: 'normal',
  races: ['Human', 'Elven', 'Orcish'],
  alignments: ['Divine', 'Neutral', 'Evil'],
};
const REALMS = theBotRealmsOfAGame(A_GAME);
const aRow = (
  realm: number,
  turn: number,
  gold: number,
  more: { land?: number; battles?: { atkPi: number | null; defPi: number | null }[] } = {},
) => ({
  turn,
  player_index: realm,
  post: { gold, land: more.land ?? 3 },
  outcomes: { battles: { list: more.battles ?? [] } },
});

describe("each bot realm's wars and empty treasuries", () => {
  // realms 0 and 1: at war in turns 1 and 2 (a battle in turn 2), at peace in turn 3, at war again in turn 4 (none);
  // realms 1 and 2: at war from turn 2 to the end (none; the battle of turn 1 came before it)
  const RELATIONS = [
    { '0-1': 'enemy', '0-2': 'neutral', '1-2': 'neutral' },
    { '0-1': 'enemy', '0-2': 'neutral', '1-2': 'enemy' },
    { '0-1': 'neutral', '0-2': 'allied', '1-2': 'enemy' },
    { '0-1': 'enemy', '0-2': 'allied', '1-2': 'enemy' },
  ];
  const s = theBotsWarsAndEmptyTreasuriesOfAGame(
    REALMS,
    [
      aRow(2, 1, 5, { battles: [{ atkPi: 2, defPi: 1 }] }),
      aRow(0, 1, 0),
      aRow(0, 2, 4, { battles: [{ atkPi: 1, defPi: 0 }] }),
      aRow(0, 3, 0, { battles: [{ atkPi: 0, defPi: null }] }),
      aRow(0, 4, 0, { land: 0 }),
      aRow(1, 4, 9),
    ],
    RELATIONS,
  );
  test('a war is a run of turns at war: a peace between two makes two wars', () => {
    expect(s['bots: wars | by alignment: Divine']).toEqual([2, 1]);
    expect(s['bots: wars | by alignment: Neutral'], 'two with realm 0, one with realm 2').toEqual([3, 1]);
    expect(s['bots: wars | by alignment: Evil']).toEqual([1, 1]);
  });
  test('a war with no battle between the two, for both of them; a battle before the war is none of its own', () => {
    expect(s['bots: wars with no battle | by alignment: Divine']).toEqual([1, 2]);
    expect(s['bots: wars with no battle | by alignment: Neutral']).toEqual([2, 3]);
    expect(s['bots: wars with no battle | by alignment and mode: Evil, normal']).toEqual([1, 1]);
  });
  test('a turn ended with no gold counts while the realm holds land', () => {
    expect(s['bots: the treasury ended a turn empty | by alignment: Divine']).toEqual([2, 3]);
    expect(s['bots: the treasury ended a turn empty | by race: Elven']).toEqual([0, 1]);
  });
  test('each has a label, the last two are shares, and a base without them counts them as a first appearance', () => {
    for (const key of Object.keys(s)) expect(labelOf(key), key).toBeDefined();
    expect(isShare('bots: wars | by alignment: Divine')).toBe(false);
    expect(isShare('bots: wars with no battle | by alignment: Divine')).toBe(true);
    expect(isShare('bots: the treasury ended a turn empty | by alignment: Divine')).toBe(true);
    const theOthers = { 'bots: won the game | by alignment: Divine': [0, 1] as [number, number] };
    expect(theStatisticsOnlyOneSideHas([{ stats: theOthers }], [{ stats: { ...theOthers, ...s } }]).added).toEqual([
      'bots: the treasury ended a turn empty',
      'bots: wars',
      'bots: wars with no battle',
    ]);
  });
});
