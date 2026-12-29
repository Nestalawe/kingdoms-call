// R-566 (the owner's words of 30 December 2026): a hero of a computer Undead realm with skeletal companies brings them
// to his king and hands them all over, where the king stands or where his plan has him stand later this turn; too far
// off, he goes towards him. No other creed's hero does, and the companies stay with a hero who leads living ones too.
// Why: no rule sent the raised dead to the king: in 72 seeded games he led 1.2 skeletal companies by turn 18.
// Level 1 (unit): the march (runBotMovement) called on the middle of a bot world. Not lower: the meeting shows only in
// the two plans the pass writes.
import { expect, test } from 'vitest';
import {
  aCompany,
  aRealmOf,
  inWords,
  theOrders,
  theStep,
} from '../lib/a-computer-realm-of-a-creed-on-the-middle-of-a-bot-world-and-what-its-passes-order.ts';

const theDead = (n: number) =>
  Array.from({ length: n }, () => aCompany('Men-at-Arms', 'Undead', { _isSkeletal: true }));

/** The king at his capital with nothing to attack, and a hero beside it with the companies given. */
function aHeroNextDoorTo(alignment: string, armies: unknown[]) {
  const s = aRealmOf(alignment);
  s.b.G.world.provinces.forEach((p) => {
    Object.assign(p, { features: [], battleGraves: [] });
  });
  s.b.ring2.forEach((p) => {
    s.b.own(p, 1); // a realm at peace with his: nowhere to march
  });
  const king = s.b.hero({ player: 0, at: s.b.X, king: true, troops: 3 });
  const from = s.ring(0);
  const hero = s.b.hero({ player: 0, at: from, skills: { necromancy: 2 } });
  Object.assign(hero, { armies });
  const orders = theOrders(s, ['march'])(hero);
  return { s, king, hero, from, orders, words: inWords(orders) };
}

test('he walks to the king and hands him every company', () => {
  const { s, king, from, orders, words } = aHeroNextDoorTo('Undead', theDead(2));
  expect(words[0]).toBe(theStep(s, from, s.b.X));
  expect(orders[1]).toMatchObject({ action: 'leave_army', target: 'all', extra: String(king.id) });
});

test('he meets the king where the march takes him', () => {
  const s = aRealmOf('Undead');
  const { b } = s;
  b.G.world.provinces.forEach((p) => {
    Object.assign(p, { features: [], battleGraves: [] });
  });
  const from = s.ring(0);
  const king = b.hero({ player: 0, at: b.X, king: true, troops: 3 });
  const hero = b.hero({ player: 0, at: from, skills: { necromancy: 2 } });
  Object.assign(hero, { armies: theDead(2) });
  const orders = theOrders(s, ['march']);
  const his = orders(hero);
  const phase = his.findIndex((o) => o?.action === 'leave_army');
  // the places each plan leads through
  const placeAt = (start: typeof from, plan: typeof his, p: number) =>
    plan.slice(0, p).reduce((at, o) => {
      const next = b.nbrs(at).find((n) => o?.action === 'move' && `move ${o.target}` === theStep(s, at, n));
      return next ?? at;
    }, start);
  expect(phase).toBeGreaterThan(0);
  expect(his[phase]).toMatchObject({ target: 'all', extra: String(king.id) });
  expect(placeAt(from, his, phase).id).toBe(placeAt(b.X, orders(king), phase).id);
  expect(inWords(orders(king)).some((o) => o.startsWith('move'))).toBe(true); // he is on the march
});

test("a hero who leads living companies too, and another creed's, keep to their own plans", () => {
  const theDeadsWalk = 'Bring the dead to the king';
  const isHisWalk = (o: { desc?: string } | null) => o?.desc === theDeadsWalk;
  expect(aHeroNextDoorTo('Undead', theDead(2)).orders.some(isHisWalk)).toBe(true);
  expect(aHeroNextDoorTo('Undead', [...theDead(1), aCompany('Archers')]).orders.some(isHisWalk)).toBe(false);
  expect(aHeroNextDoorTo('Evil', theDead(2)).orders.some(isHisWalk)).toBe(false);
});
