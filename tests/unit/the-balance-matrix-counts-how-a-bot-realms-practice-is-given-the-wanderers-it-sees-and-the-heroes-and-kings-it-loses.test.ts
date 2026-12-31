// More of how each bot realm plays (theBotsPracticeWanderersAndFallenOfAGame, tools/the-seeded-games-their-setup-and-
// their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts): of its Practice orders, the share given
// under a more skilled comrade, beside a comrade of his level, at the top of the skill and alone; the wanderers it has
// in sight a turn, those it could pay, and its Hire orders for each of those; its living characters at turn 15; the
// heroes it loses; and the kings it loses, by who killed them (a wild province's side apart). Each is summed by
// alignment, race and mode, labelled, and a first appearance where the base has none of them.
// Level 1 (unit): pure sums over made-up turns and records; what a real game holds of each hangs on its seed.
import { describe, expect, test } from 'vitest';
import { theStatisticsOnlyOneSideHas } from '../../tools/balance/report.ts';
import { labelOf } from '../../tools/the-seeded-games-their-setup-and-their-figures/labels.ts';
import type { GameSpec } from '../../tools/the-seeded-games-their-setup-and-their-figures/matrix.ts';
import { isShare } from '../../tools/the-seeded-games-their-setup-and-their-figures/stats.ts';
import {
  type ARowAsThePracticeWanderersAndFallenReadIt,
  theBotRealmsOfAGame,
  theBotsPracticeWanderersAndFallenOfAGame,
} from '../../tools/the-seeded-games-their-setup-and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';

type ARow = ARowAsThePracticeWanderersAndFallenReadIt;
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
/** A realm's turn: its living characters at the turn's end, its heroes' orders by kind, and what happened in it. */
const aRow = (
  turn: number,
  realm: number,
  chars: number,
  outcomes: Partial<ARow['outcomes']> = {},
  orders: string[] = [],
): ARow => ({
  turn,
  player_index: realm,
  orders: { chars: { '1': { ph: orders.map((a) => ({ a })) } } },
  post: { chars },
  outcomes: { battles: { list: [] }, encounters: { list: [] }, deaths: { list: [] }, ...outcomes },
});
const aDeath = (charId: number, pi: number, king: boolean, killerPi: number | null, how: string, ph = 1, prov = 4) => ({
  ph,
  charId,
  pi,
  king,
  killerPi,
  how,
  prov,
});

describe('more of how each bot realm plays', () => {
  // realm 1's hero 21 falls to realm 0's: the death is in both realms' rows, and is counted once, for realm 1
  const theHeroRealm0Slew = aDeath(21, 1, false, 0, 'character');
  const s = theBotsPracticeWanderersAndFallenOfAGame(
    theBotRealmsOfAGame(A_GAME),
    [
      aRow(3, 0, 4, { deaths: { list: [aDeath(5, 0, false, 1, 'character'), theHeroRealm0Slew] } }, [
        'hire',
        'practice',
        'hire',
      ]),
      aRow(3, 1, 3, { deaths: { list: [theHeroRealm0Slew] } }),
      // realm 1's king falls to a hero of no realm: a wild province's side
      aRow(4, 1, 2, { deaths: { list: [aDeath(20, 1, true, null, 'neutral')] } }),
      aRow(5, 0, 3, { deaths: { list: [aDeath(1, 0, true, 1, 'character')] } }),
      // realm 0's next king dies in a lair, with no killer named
      aRow(8, 0, 3, {
        deaths: { list: [aDeath(2, 0, true, null, 'other', 2, 7)] },
        encounters: { list: [{ pi: 0, power: 'Weak', won: false, fled: false, killed: true, charId: 2, ph: 2 }] },
      }),
      // realm 1's next king dies with no killer named, where his host attacks a province of no realm that phase
      aRow(9, 1, 2, {
        deaths: { list: [aDeath(22, 1, true, null, 'other', 3, 9)] },
        battles: { list: [{ ph: 3, prov: 9, side: 'atk', atkPi: 1, defPi: null }] },
      }),
      // and the one after, with no killer and no such battle: another cause (the battle is in another province)
      aRow(11, 1, 1, {
        deaths: { list: [aDeath(23, 1, true, null, 'other', 3, 9)] },
        battles: { list: [{ ph: 3, prov: 8, side: 'atk', atkPi: 1, defPi: null }] },
      }),
      aRow(15, 0, 7),
      aRow(16, 0, 8),
    ],
    [
      {
        realm: 0,
        practice: { underAMoreSkilledComrade: 2, besideAComradeOfHisLevel: 1, atTheTopOfTheSkill: 1, alone: 4 },
        wanderers: { inSight: 3, itCouldPay: 2 },
      },
      {
        realm: 0,
        practice: { underAMoreSkilledComrade: 0, besideAComradeOfHisLevel: 0, atTheTopOfTheSkill: 0, alone: 2 },
        wanderers: { inSight: 1, itCouldPay: 1 },
      },
      { realm: 1 }, // a record that keeps neither: no practice, and a turn with no wanderer
      { realm: 3 }, // no bot realm's: not counted
    ],
  );
  const neutral = (base: string) => s[`${base} | by alignment: Neutral`];
  const evil = (base: string) => s[`${base} | by alignment: Evil`];

  test('each way a Practice order is given is a share of the realm’s Practice orders', () => {
    expect(neutral('bots: practice under a more skilled comrade')).toEqual([2, 10]);
    expect(neutral('bots: practice beside a comrade of his level')).toEqual([1, 10]);
    expect(neutral('bots: practice at the top of the skill')).toEqual([1, 10]);
    expect(neutral('bots: practice alone')).toEqual([6, 10]);
    expect(s['bots: practice alone | by alignment and mode: Neutral, normal']).toEqual([6, 10]);
    expect(evil('bots: practice alone')).toEqual([0, 0]);
  });
  test('the wanderers in sight and those it could pay are means over its turns, and its Hire orders are set against those it could pay', () => {
    expect(neutral('bots: wanderers in sight a turn')).toEqual([4, 2]);
    expect(neutral('bots: wanderers in sight it could pay a turn')).toEqual([3, 2]);
    expect(neutral('bots: Hire orders for each wanderer in sight it could pay')).toEqual([2, 3]);
    expect(evil('bots: wanderers in sight a turn')).toEqual([0, 1]);
    expect(evil('bots: Hire orders for each wanderer in sight it could pay')).toEqual([0, 0]);
  });
  test('its living characters are read at turn 15; a realm with no turn 15 has none', () => {
    expect(neutral('bots: living characters at turn 15')).toEqual([7, 1]);
    expect(evil('bots: living characters at turn 15')).toEqual([0, 0]);
  });
  test('a hero lost counts once, for his own realm; a king is counted apart', () => {
    expect(neutral('bots: heroes lost')).toEqual([1, 1]);
    expect(evil('bots: heroes lost')).toEqual([1, 1]);
    expect(s['bots: heroes lost | by race: Orcish']).toEqual([1, 1]);
  });
  test('a king lost is counted by who killed him, a wild province’s side apart', () => {
    expect(neutral("bots: kings lost to another realm's character")).toEqual([1, 1]);
    expect(neutral("bots: kings lost to a lair's guardian")).toEqual([1, 1]);
    expect(neutral("bots: kings lost to a wild province's side")).toEqual([0, 1]);
    expect(neutral('bots: kings lost to another cause')).toEqual([0, 1]);
    expect(evil("bots: kings lost to a wild province's side")).toEqual([2, 1]);
    expect(evil('bots: kings lost to another cause')).toEqual([1, 1]);
    expect(evil("bots: kings lost to another realm's character")).toEqual([0, 1]);
  });
  test('each has a label, the ways of practice are shares, and a base without them counts them as a first appearance', () => {
    for (const key of Object.keys(s)) expect(labelOf(key), key).toBeDefined();
    expect(isShare('bots: practice alone | by alignment: Neutral')).toBe(true);
    expect(isShare('bots: practice under a more skilled comrade | by alignment: Neutral')).toBe(true);
    expect(isShare('bots: heroes lost | by alignment: Neutral')).toBe(false);
    expect(isShare('bots: wanderers in sight a turn | by alignment: Neutral')).toBe(false);
    const theOthers = { 'bots: wars | by alignment: Neutral': [0, 1] as [number, number] };
    const { added } = theStatisticsOnlyOneSideHas([{ stats: theOthers }], [{ stats: { ...theOthers, ...s } }]);
    expect(added).toContain('bots: practice alone');
    expect(added).toContain('bots: living characters at turn 15');
    expect(added).toContain("bots: kings lost to a wild province's side");
    expect(added).toHaveLength(13);
  });
});
