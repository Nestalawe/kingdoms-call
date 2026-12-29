// R-564 (the owner's words of 30 December 2026): every hero of a computer Undead realm but its king practises
// Necromancy until he has trained it to level 3, from none, then his usual skills; no other creed's do.
// Why: only a hero with Necromancy trained may raise the dead, and in 72 seeded games the realm's heroes had 0.8 levels
// of it by turn 18.
// Level 1 (unit): the passes called on the middle of a bot world. Not lower: the skill shows only in the plan written.
import { expect, test } from 'vitest';
import { BOT_SKILL_BUILD } from '../../src/engine/bots/setup.ts';
import {
  aRealmOf,
  inWords,
  theOrders,
} from '../lib/a-computer-realm-of-a-creed-on-the-middle-of-a-bot-world-and-what-its-passes-order.ts';

/** The skills a hero practises this turn, alone on land his realm has explored, and his king's beside him. */
function whatTheyPractise(alignment: string, skills: Record<string, number>) {
  const s = aRealmOf(alignment);
  s.b.G.world.provinces.forEach((p) => {
    Object.assign(p, { features: [], battleGraves: [] });
  });
  const king = s.b.hero({ player: 0, at: s.b.X, king: true, skills: { necromancy: 2, melee: 4 } });
  const hero = s.b.hero({ player: 0, at: s.ring(0), skills });
  const written = [{ action: 'practice', target: 'melee' }, null, null, null, null];
  const orders = theOrders(s, [], { [king.id]: written, [hero.id]: [...written] });
  const practised = (c: typeof hero) => inWords(orders(c)).filter((o) => o.startsWith('practice'));
  return { his: practised(hero), theKings: practised(king) };
}

test('Necromancy first, from none and up to level 3, then the skill he would have practised', () => {
  expect(whatTheyPractise('Undead', { melee: 2 }).his).toEqual(['practice necromancy']);
  expect(whatTheyPractise('Undead', { melee: 2, necromancy: 2 }).his).toEqual(['practice necromancy']);
  expect(whatTheyPractise('Undead', { melee: 2, necromancy: 3 }).his).toEqual(['practice melee']);
});
test("the king's practice is his own, and another creed's heroes keep theirs", () => {
  expect(whatTheyPractise('Undead', { melee: 2 }).theKings).toEqual(['practice melee']);
  expect(whatTheyPractise('Evil', { melee: 2 }).his).toEqual(['practice melee']);
});
test('the king starts the game with two levels of Necromancy, of his four', () => {
  expect(BOT_SKILL_BUILD.Undead).toEqual({ necromancy: 2, melee: 1, tactical: 1 });
});
