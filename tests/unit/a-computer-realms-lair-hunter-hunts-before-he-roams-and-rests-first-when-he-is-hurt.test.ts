// How a computer realm's lair hunter gets to his lairs (a batch of 31 December 2026: in 120 seeded games the computer
// realms' heroes first won a Weak lair on turn 9, where a player's hunter wins two a turn from turn 2).
// - A fighter alone, with a lair he may ask of or search, hunts before he is sent to roam for wandering heroes: a
//   court of fewer than three heroes sent him roaming turn after turn.
// - Hurt, he opens his hunt with the rest that heals him. He was barred from the hunt under 70% of his hit points
//   and nothing made him rest, so he roamed on unhealed (one for ten turns at 8 of 18) and never hunted again.
// Level 1 (unit): the march called on the middle of a bot world. Not lower: the choice shows only in the plan written.
import { expect, test } from 'vitest';
import {
  aRealmOf,
  inWords,
  theOrders,
} from '../lib/a-computer-realm-of-a-creed-on-the-middle-of-a-bot-world-and-what-its-passes-order.ts';

/** What the realm's one hero alone is ordered, standing beside the only lair his realm knows of: a Weak one. */
function whatTheHunterIsOrdered(hp: number) {
  // of 18 hit points
  const s = aRealmOf('Druidic');
  s.b.G.world.provinces.forEach((p) => {
    Object.assign(p, { features: [], battleGraves: [] });
  });
  const land = s.ring(0);
  Object.assign(land, {
    features: [
      {
        name: 'Den',
        tier: 'Weak',
        monster: { name: 'Wolf', power: 'Weak', hp: 12 },
        discovered: true,
        discoveredBy: [0],
        cleared: false,
      },
    ],
  });
  s.b.hero({ player: 0, at: s.b.X, king: true, troops: 3, skills: { tactical: 3 } });
  // a second hero at court, as a realm starts with: the second host is his to raise, and the fighter stays alone
  s.b.hero({ player: 0, at: s.b.X, skills: { tactical: 2, march: 2 } });
  const hunter = Object.assign(s.b.hero({ player: 0, at: land, skills: { melee: 3 } }), { hp, maxHp: 18 });
  return inWords(theOrders(s, ['march'])(hunter));
}

test('the lair hunter asks of a lair where he stands and searches it, before he roams for wandering heroes', () => {
  expect(whatTheHunterIsOrdered(18).slice(0, 2)).toEqual(['hunt_rumours 0', 'search 0']);
});

test('hurt, he rests first and then hunts', () => {
  expect(whatTheHunterIsOrdered(8).slice(0, 3)).toEqual(['rest', 'hunt_rumours 0', 'search 0']);
});
