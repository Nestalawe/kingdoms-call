// B-50o (G1, R-420, R-421, the maintainer's answers of 17 December 2026): a computer Good realm's king swears the Vow of
// the Banner, kept for him while he has none; and its heroes with no companies and nothing to do walk to the realm's land
// that has no garrison and raise one there: people's land first, then the wild's, with its cheapest company, while the
// chest holds 20 gold or more.
// Why: in 48 seeded games every Good king swore the Vow of the Champion, and from turn 5 its land stood empty for 1,731
// province-turns, 655 of them the wild's.
// Level 1 (unit): the march (runBotMovement) called on the middle of a bot world (tests/lib/a-computer-realm-of-a-creed-…).
// Not lower: which vow is left to whom, and which hero walks where, show only in the plans the march writes for them all.
import { describe, expect, test } from 'vitest';
import { botLedger } from '../../src/engine/bots/strategy.ts';
import { itsLoneHeroesGarrisonItsEmptyLand } from '../../src/engine/bots/the-empty-land-a-good-realm-sends-its-lone-heroes-to-garrison.ts';
import {
  aCompany,
  aRealmOf,
  inWords,
  theOrders,
  theStep,
} from '../lib/a-computer-realm-of-a-creed-on-the-middle-of-a-bot-world-and-what-its-passes-order.ts';

test('its king swears the Banner, whatever his best skill, and no other hero takes it from him', () => {
  const s = aRealmOf('Good');
  const { b } = s;
  const tactician = b.hero({ player: 0, at: b.X, skills: { tactical: 6 }, troops: 2 });
  const king = b.hero({ player: 0, at: b.X, king: true, skills: { melee: 6 }, troops: 2 });
  const orders = theOrders(s);
  expect(inWords(orders(king))).toContain('swear_vow banner');
  expect(inWords(orders(tactician))).not.toContain('swear_vow banner');
});

describe('its lone heroes garrison its empty land', () => {
  const WILD = { race: 'Primal:Stone Giant', garrisonArmies: [], armyTypes: ['Stone Giants', 'Thunderbirds'] };
  const PEOPLES = { garrisonArmies: [], armyTypes: ['Garrison', 'Men-at-Arms'] };
  /** The plan of a hero alone at one corner of the realm once the march has given him nothing to do, the land about the
   *  capital as the test lays it out. */
  const thePlan = (
    layTheLand: (s: ReturnType<typeof aRealmOf>) => void,
    gold?: number,
    areItsWagesAtTheirMost = false,
  ) => {
    const s = aRealmOf('Good', gold);
    layTheLand(s);
    s.b.hero({ player: 0, at: s.b.X, king: true, troops: 3 });
    const hero = s.b.hero({ player: 0, at: s.ring(0) });
    const orders = theOrders(s, [
      (input) => {
        const L = botLedger(input);
        itsLoneHeroesGarrisonItsEmptyLand(input, areItsWagesAtTheirMost ? { ...L, upkeepCap: L.upkeep } : L);
      },
    ]);
    return { s, plan: inWords(orders(hero)) };
  };
  const twoStepsAway = ({ b, ring }: ReturnType<typeof aRealmOf>) =>
    b.must(
      b.ring1.find((p) => p !== ring(0) && !b.nbrs(ring(0)).includes(p)),
      'land two provinces off',
    );
  const aRecruitIn = (plan: readonly string[]) => plan.filter((o) => o.startsWith('recruit '));

  test("people's land two provinces off before the wild's beside him", () => {
    const { s, plan } = thePlan((x) => {
      Object.assign(twoStepsAway(x), PEOPLES);
      Object.assign(x.ring(1), WILD);
    });
    expect(plan[2]).toBe('recruit Garrison|1,to:garrison');
    expect(s.b.nbrs(s.ring(0)).map((p) => theStep(s, s.ring(0), p))).toContain(plan[0]);
  });
  test("the wild's with its cheapest company, while the chest holds 20 gold or more", () => {
    const onWildLand = (gold: number) => aRecruitIn(thePlan((x) => Object.assign(x.ring(1), WILD), gold).plan);
    expect(onWildLand(60)).toEqual(['recruit Thunderbirds|1,to:garrison']);
    expect(onWildLand(19)).toEqual([]);
  });
  test('from its hoard, when its hosts already draw the most wages it plans for', () => {
    const garrisoned = (gold: number) => aRecruitIn(thePlan((x) => Object.assign(x.ring(1), PEOPLES), gold, true).plan);
    expect(garrisoned(60)).toEqual(['recruit Garrison|1,to:garrison']);
    expect(garrisoned(19)).toEqual([]);
  });
  test('not land that holds a company already', () => {
    const { plan } = thePlan((x) => {
      Object.assign(x.ring(1), WILD, { garrisonArmies: [aCompany('Thunderbirds', 'Primal:Thunderbird')] });
    });
    expect(aRecruitIn(plan)).toEqual([]);
  });
  test('each empty province by one hero, when the march leaves several free', () => {
    const s = aRealmOf('Good');
    const { b, ring } = s;
    b.ring2.forEach((p) => {
      b.own(p, 1); // a realm at peace with his: nowhere to march
    });
    Object.assign(ring(1), PEOPLES);
    // all sworn, and enough of them that none is sent to look for wanderers
    const heroes = [true, false, false, false, false].map((king) =>
      Object.assign(b.hero({ player: 0, at: b.X, king }), { vow: 'mercy' }),
    );
    const orders = theOrders(s, ['march']);
    expect(heroes.flatMap((h) => aRecruitIn(inWords(orders(h))))).toEqual(['recruit Garrison|1,to:garrison']);
  });
});
