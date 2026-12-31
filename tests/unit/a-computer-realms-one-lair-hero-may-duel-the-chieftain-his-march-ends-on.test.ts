// R-585: of a computer realm's commanders, only its one lair hero may duel a wild province's chieftain, and only where
// the realm's own forecast clears the guard set for duels (60% or more to win; for a king, 1 in 10 or less of falling).
// His plan then carries the mark the engine reads; no other hero's does, and a stance of Refuse never carries it.
// Where the realm's view shows nothing of the chieftain but his name and host, it judges him as a fresh chieftain:
// 15 hit points, Melee 2, Archery 1. Why: a computer king or lair hero never grew by the duels a player's hero wins.
// The forecast is handed in, so each case says exactly what it forecasts: no dice decide the outcome.
// Level 1 (unit): the judgement called on the middle of a bot world. Not lower: it reads the realm's view of the
// chieftain and the march its plan holds, which only a world can give.
import { expect, test } from 'vitest';
import { theRealmsLairHeroJudgesTheChieftainHisMarchEndsOn } from '../../src/engine/bots/missions.ts';
import { theRealmsLairHero } from '../../src/engine/bots/the-lairs-a-hero-who-leads-companies-hunts-where-he-stands-in-his-phases-to-spare.ts';
import {
  aRealmOf,
  theOrders,
  theStep,
} from '../lib/a-computer-realm-of-a-creed-on-the-middle-of-a-bot-world-and-what-its-passes-order.ts';

interface Forecast {
  win: number;
  felled: number;
}
const drill = { action: 'practice', target: 'tactical' };

/** Realm 0's commander leads three companies from his capital onto the wild province next door, where a chieftain
 *  leads two. Every forecast asked returns `f`. Gives the plan the judgement leaves him, the chieftain as the
 *  forecast was asked of him, and whether he is his realm's lair hero. `aStrongerComrade` stands a hero of more hit
 *  points beside him, who is then the realm's lair hero. */
function theJudgement(who: { king: boolean; aStrongerComrade?: boolean; staysHome?: boolean }, f: Forecast) {
  const s = aRealmOf('Druidic');
  const wild = s.ring(0);
  s.b.own(wild, null);
  const chieftain = s.b.hero({ player: null, at: wild, troops: 2 });
  Object.assign(chieftain, { _isNeutralGuard: true, skills: { melee: 6, archery: 5 }, hp: 44, maxHp: 44 });
  const c = s.b.hero({ player: 0, at: s.b.X, king: who.king, troops: 3, skills: { melee: 3 }, hp: 30 });
  if (who.aStrongerComrade) s.b.hero({ player: 0, at: s.b.X, troops: 1, skills: { melee: 3 }, hp: 40 });
  const seen: { plan?: unknown; isTheLairHero?: boolean; asked: { hp: number; melee: number; archery: number }[] } = {
    asked: [],
  };
  theOrders(
    s,
    [
      (input) => {
        const me = input.heroes().find((h) => h.id === c.id);
        if (!me) throw new Error('the staged hero is not in the world');
        seen.isTheLairHero = theRealmsLairHero(input)?.id === c.id;
        theRealmsLairHeroJudgesTheChieftainHisMarchEndsOn(input, me, (_a, e) => {
          seen.asked.push({ hp: e.hp, melee: e.skills.melee ?? 0, archery: e.skills.archery ?? 0 });
          return f;
        });
        seen.plan = me.encounterPlan;
      },
    ],
    {
      [c.id]: who.staysHome
        ? [drill, drill, drill, drill, drill]
        : [{ action: 'move', target: theStep(s, s.b.X, wild).slice('move '.length) }, drill, drill, drill, drill],
    },
  );
  return seen;
}
const STRONG = { win: 0.8, felled: 0.05 };

test('a lair hero forecast to win challenges the chieftain, and his plan carries the mark', () => {
  const r = theJudgement({ king: false }, STRONG);
  expect(r.isTheLairHero).toBe(true);
  expect(r.plan).toMatchObject({ duelStance: 'challenge', _botStance: true, _botDuelsAChieftain: true });
});

test('a king who is the lair hero duels only where he risks one fall in ten or less', () => {
  expect(theJudgement({ king: true }, STRONG).plan).toMatchObject({
    duelStance: 'challenge',
    _botDuelsAChieftain: true,
  });
  const risky = theJudgement({ king: true }, { win: 0.7, felled: 0.2 });
  expect(risky.plan).toMatchObject({ duelStance: 'refuse' });
  expect(risky.plan).not.toHaveProperty('_botDuelsAChieftain');
});

test('a lair hero forecast to lose refuses, and his plan carries no mark', () => {
  const r = theJudgement({ king: false }, { win: 0.3, felled: 0.4 });
  expect(r.plan).toMatchObject({ duelStance: 'refuse' });
  expect(r.plan).not.toHaveProperty('_botDuelsAChieftain');
});

test('the realm has one lair hero: the hero of the most hit points, so a weaker commander is not he', () => {
  expect(theJudgement({ king: false, aStrongerComrade: true }, STRONG).isTheLairHero).toBe(false);
});

test('a lair hero whose plan holds no march onto the chieftain is not judged', () => {
  const r = theJudgement({ king: false, staysHome: true }, STRONG);
  expect(r.asked).toEqual([]);
  expect(r.plan ?? {}).not.toHaveProperty('_botDuelsAChieftain');
});

test('a chieftain whose details the realm cannot see is judged as a fresh one: 15 hit points, Melee 2, Archery 1', () => {
  // the chieftain staged has 44 hit points, Melee 6 and Archery 5: none of it is in the realm's view (R-043)
  expect(theJudgement({ king: false }, STRONG).asked).toEqual([{ hp: 15, melee: 2, archery: 1 }]);
});
