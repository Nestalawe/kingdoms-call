// How each bot realm plays (theBotsWayOfPlayOfAGame, tools/the-seeded-games-their-setup-and-their-figures/
// the-bots-statistics-by-realm-summed-by-alignment-and-race.ts): at turns 10 and 20 its characters, its companies, its
// biggest host, its characters for each province of land and their skill levels for each gold of tax; over the game
// the provinces it takes a turn, its attacks at poor odds and at three to one, and the lairs it clears by grade with
// the turn of the first; each summed by alignment, race and mode, labelled, and a first appearance where the base has
// none of them.
// Level 1 (unit): pure sums over made-up turns; what a real game holds of each hangs on its seed.
import { describe, expect, test } from 'vitest';
import { theStatisticsOnlyOneSideHas } from '../../tools/balance/report.ts';
import { labelOf } from '../../tools/the-seeded-games-their-setup-and-their-figures/labels.ts';
import type { GameSpec } from '../../tools/the-seeded-games-their-setup-and-their-figures/matrix.ts';
import { isShare } from '../../tools/the-seeded-games-their-setup-and-their-figures/stats.ts';
import {
  type ARowAsTheWayOfPlayReadsIt,
  theBotRealmsOfAGame,
  theBotsWayOfPlayOfAGame,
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
const aHero = (companies: number, skillLevels: number) => ({
  units: Array.from({ length: companies }, () => ({ t: 'Elven Bowmen' })),
  skills: { melee: skillLevels },
});
const anAttack = (atkStr: number, defStr: number) => ({ side: 'atk' as const, atkStr, defStr });
const aLairFight = (pi: number, power: string, won: boolean) => ({ pi, power, won, fled: false, killed: false });
/** A realm's turn: its end of turn, and what happened in it. */
const aRow = (
  turn: number,
  realm: number,
  post: ARowAsTheWayOfPlayReadsIt['post'],
  outcomes: Partial<ARowAsTheWayOfPlayReadsIt['outcomes']> = {},
): ARowAsTheWayOfPlayReadsIt => ({
  turn,
  player_index: realm,
  post,
  outcomes: { battles: { list: [] }, encounters: { list: [] }, captures: { gained: 0 }, ...outcomes },
});

describe('how each bot realm plays', () => {
  // The game is 12 turns long: turn 10 is read at turn 10, turn 20 at turn 12.
  const s = theBotsWayOfPlayOfAGame(theBotRealmsOfAGame(A_GAME), [
    aRow(
      3,
      0,
      { chars: 3, units: 4, land: 2, tax: 10, characters: [aHero(4, 2)] },
      {
        captures: { gained: 2 },
        encounters: { list: [aLairFight(0, 'Weak', false), aLairFight(0, 'Weak', true)] },
        battles: { list: [anAttack(30, 10), anAttack(7, 10), { side: 'def', atkStr: 1, defStr: 9 }] },
      },
    ),
    aRow(
      7,
      0,
      { chars: 4, units: 6, land: 4, tax: 16, characters: [aHero(6, 3)] },
      {
        captures: { gained: 1 },
        // a second Weak lair leaves the first turn as it was; a fight of another realm's hero is not this realm's
        encounters: {
          list: [aLairFight(0, 'Weak', true), aLairFight(0, 'Moderate', true), aLairFight(1, 'Powerful', true)],
        },
        battles: { list: [anAttack(15, 10), anAttack(5, 0)] }, // a defender of no strength has no odds
      },
    ),
    aRow(10, 0, {
      chars: 6,
      units: 9,
      land: 4,
      tax: 20,
      characters: [aHero(5, 4), aHero(4, 6), aHero(0, 10)],
    }),
    aRow(12, 0, { chars: 5, units: 12, land: 10, tax: 40, characters: [aHero(7, 8), aHero(5, 12)] }),
    aRow(10, 1, { chars: 2, units: 1, land: 0, tax: 0, characters: [aHero(1, 5)] }),
    aRow(12, 1, { chars: 2, units: 0, land: 1, tax: 3, characters: [aHero(0, 6)] }),
  ]);
  const neutral = (base: string) => s[`${base} | by alignment: Neutral`];
  const evil = (base: string) => s[`${base} | by alignment: Evil`];

  test("its characters, its companies and its biggest host are read at turns 10 and 20, or the game's last turn", () => {
    expect(neutral('bots: characters at turn 10')).toEqual([6, 1]);
    expect(neutral('bots: characters at turn 20')).toEqual([5, 1]);
    expect(neutral('bots: companies at turn 10')).toEqual([9, 1]);
    expect(neutral('bots: companies at turn 20')).toEqual([12, 1]);
    expect(neutral('bots: companies in its biggest host at turn 10')).toEqual([5, 1]);
    expect(s['bots: companies in its biggest host at turn 20 | by alignment and mode: Neutral, normal']).toEqual([
      7, 1,
    ]);
    expect(s['bots: companies at turn 10 | by race: Orcish']).toEqual([1, 1]);
  });
  test('its characters are set against its land, and their skill levels against its tax; a realm with none has neither', () => {
    expect(neutral('bots: characters for each province of land at turn 10')).toEqual([6, 4]);
    expect(neutral('bots: characters for each province of land at turn 20')).toEqual([5, 10]);
    expect(neutral("bots: its characters' skill levels for each gold of tax at turn 10")).toEqual([20, 20]);
    expect(evil('bots: characters for each province of land at turn 10')).toEqual([0, 0]);
    expect(evil("bots: its characters' skill levels for each gold of tax at turn 10")).toEqual([0, 0]);
    expect(evil('bots: characters for each province of land at turn 20')).toEqual([2, 1]);
  });
  test('the provinces it takes are a mean over its turns', () => {
    expect(neutral('bots: provinces taken a turn')).toEqual([3, 4]);
    expect(evil('bots: provinces taken a turn')).toEqual([0, 2]);
  });
  test('its attacks are counted by their odds, the attacker to a defender of some strength', () => {
    expect(neutral('bots: attacks at under 0.8 to 1')).toEqual([1, 3]);
    expect(neutral('bots: attacks at 3 to 1 or better')).toEqual([1, 3]);
    expect(evil('bots: attacks at under 0.8 to 1')).toEqual([0, 0]);
  });
  test("a lair cleared counts for its hero's realm, by grade, with the turn of the first", () => {
    expect(neutral('bots: cleared a lair of grade: Weak')).toEqual([1, 1]);
    expect(neutral('bots: cleared a lair of grade: Moderate')).toEqual([1, 1]);
    expect(neutral('bots: cleared a lair of grade: Powerful')).toEqual([0, 1]);
    expect(neutral('bots: cleared a lair of grade: Legendary')).toEqual([0, 1]);
    expect(evil('bots: cleared a lair of grade: Powerful')).toEqual([0, 1]);
    expect(neutral('bots: the turn of its first lair cleared, of grade: Weak')).toEqual([3, 1]);
    expect(neutral('bots: the turn of its first lair cleared, of grade: Moderate')).toEqual([7, 1]);
    expect(neutral('bots: the turn of its first lair cleared, of grade: Powerful')).toEqual([0, 0]);
  });
  test('each has a label, the odds and the lairs cleared are shares, and a base without them counts them as a first appearance', () => {
    for (const key of Object.keys(s)) expect(labelOf(key), key).toBeDefined();
    expect(isShare('bots: attacks at under 0.8 to 1 | by alignment: Neutral')).toBe(true);
    expect(isShare('bots: attacks at 3 to 1 or better | by alignment: Neutral')).toBe(true);
    expect(isShare('bots: cleared a lair of grade: Weak | by alignment: Neutral')).toBe(true);
    expect(isShare('bots: companies at turn 10 | by alignment: Neutral')).toBe(false);
    expect(isShare('bots: the turn of its first lair cleared, of grade: Weak | by alignment: Neutral')).toBe(false);
    const theOthers = { 'bots: wars | by alignment: Neutral': [0, 1] as [number, number] };
    const { added } = theStatisticsOnlyOneSideHas([{ stats: theOthers }], [{ stats: { ...theOthers, ...s } }]);
    expect(added).toContain('bots: companies at turn 10');
    expect(added).toContain('bots: provinces taken a turn');
    expect(added).toContain('bots: cleared a lair of grade: Legendary');
    expect(added).toHaveLength(21);
  });
});
