// R-567 (the owner's words of 30 December 2026): a computer Undead realm's second host starts once its king leads four
// companies, where another realm's waits for six (R-414). Its commander, a hero who can raise the dead before any who
// can't, goes to the nearest barrow his realm holds and stays there casting until he leads four.
// Why: the king of a computer Undead realm led under three companies by turn 18, so the second host almost never began.
// Level 1 (unit): the roles (botRoles) and the march (runBotMovement) called on the middle of a bot world. Not lower: who
// commands, and where he goes, shows only in the roles and the plan the pass writes.
import { expect, test } from 'vitest';
import { botRoles } from '../../src/engine/bots/strategy.ts';
import {
  aCompany,
  aRealmOf,
  inWords,
  theOrders,
  theStep,
} from '../lib/a-computer-realm-of-a-creed-on-the-middle-of-a-bot-world-and-what-its-passes-order.ts';

const RAISE = 'cast_spell Skeletal Armies';
const theDead = (n: number) =>
  Array.from({ length: n }, () => aCompany('Men-at-Arms', 'Undead', { _isSkeletal: true }));

/** A realm at peace whose king leads `kings` companies at the capital, with a barrow beside it; a necromancer who leads
 *  `his` companies, and a better general who can't raise the dead, stand on the far side. */
function twoHeroesAndABarrow(alignment: string, kings: number, his = 0, isHeAtTheBarrow = his > 0) {
  const s = aRealmOf(alignment);
  const { b } = s;
  b.G.world.provinces.forEach((p) => {
    Object.assign(p, { features: [], battleGraves: [] });
  });
  b.ring2.forEach((p) => {
    b.own(p, 1); // a realm at peace with his: nowhere to march
  });
  const barrow = s.ring(0);
  Object.assign(barrow, {
    features: [{ name: 'Old Barrow', barrow: true, discovered: true }],
    battleGraves: [1, 2, 3].map(() => aCompany('Men-at-Arms')),
  });
  b.hero({ player: 0, at: b.X, king: true, troops: kings, skills: { necromancy: 2 } });
  const necromancer = b.hero({ player: 0, at: isHeAtTheBarrow ? barrow : b.X, skills: { necromancy: 1 } });
  Object.assign(necromancer, { armies: theDead(his) });
  const general = b.hero({ player: 0, at: b.X, skills: { tactical: 3, melee: 3 } });
  let theCommander: number | undefined;
  const orders = theOrders(s, [
    (input) => {
      theCommander = botRoles(input).theSecondId;
    },
    'march',
  ]);
  return { s, barrow, necromancer, general, theCommander, plan: inWords(orders(necromancer)) };
}

test('from four companies for the Undead, the necromancer before the better general; from six for the rest', () => {
  const four = twoHeroesAndABarrow('Undead', 4);
  expect(four.theCommander).toBe(four.necromancer.id);
  expect(twoHeroesAndABarrow('Undead', 3).theCommander).toBeUndefined();
  expect(twoHeroesAndABarrow('Evil', 5).theCommander).toBeUndefined();
  const six = twoHeroesAndABarrow('Evil', 6);
  expect(six.theCommander).toBe(six.general.id);
});

test('he goes to the barrow, casts there, and stays with a host of three', () => {
  const alone = twoHeroesAndABarrow('Undead', 4);
  expect(alone.plan[0]).toBe(theStep(alone.s, alone.s.b.X, alone.barrow));
  expect(alone.plan[1]).toBe(RAISE);
  const three = twoHeroesAndABarrow('Undead', 6, 3).plan;
  expect(three).toContain(RAISE);
  const away = twoHeroesAndABarrow('Undead', 6, 3, false);
  expect(away.plan.slice(0, 2)).toEqual([theStep(away.s, away.s.b.X, away.barrow), RAISE]);
  expect(three.some((o) => o.startsWith('move') || o.startsWith('leave_army'))).toBe(false);
});
