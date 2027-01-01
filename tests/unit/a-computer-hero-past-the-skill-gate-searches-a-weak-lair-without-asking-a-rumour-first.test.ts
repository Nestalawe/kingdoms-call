// A computer realm's hero at Melee or Archery 3 or more (the skill gate) searches a Weak lair without asking a
// rumour of it first; under the gate he hunts no lair, as before. Why (R-587): a rumour costs a phase and gold for every Weak
// lair until two are won, and a hero of that skill wins a Weak lair far more often than not, so a realm's best hero
// had 3 to 5 Weak wins by turn 20 with 10 to 30 Weak lairs known.
// Level 1 (unit): the pass called on the middle of a bot world. Not lower: the choice shows only in the plan written.
import { expect, test } from 'vitest';
import { theHeroesWhoLeadCompaniesHuntTheLairsWhereTheyStand } from '../../src/engine/bots/the-lairs-a-hero-who-leads-companies-hunts-where-he-stands-in-his-phases-to-spare.ts';
import {
  aRealmOf,
  inWords,
  theOrders,
} from '../lib/a-computer-realm-of-a-creed-on-the-middle-of-a-bot-world-and-what-its-passes-order.ts';

const aLair = (tier: 'Weak' | 'Moderate') => ({
  name: 'Den',
  tier,
  monster: { name: 'Wolf', power: tier, hp: 12 },
  discovered: true,
  discoveredBy: [0],
  cleared: false,
});
const drill = { action: 'practice', target: 'tactical' };

/** The plan of a king who leads three companies and drills all turn at his capital, its one lair of the grade given. */
function theKingsPlan(skills: { melee?: number; archery?: number }, tier: 'Weak' | 'Moderate' = 'Weak') {
  const s = aRealmOf('Druidic');
  s.b.G.world.provinces.forEach((p) => {
    Object.assign(p, { features: [], battleGraves: [] });
  });
  Object.assign(s.b.X, { features: [aLair(tier)] });
  const king = s.b.hero({ player: 0, at: s.b.X, king: true, troops: 3, skills });
  const orders = theOrders(
    s,
    [
      (input) => {
        theHeroesWhoLeadCompaniesHuntTheLairsWhereTheyStand(new Map([[input.seat, input]]));
      },
    ],
    { [king.id]: [drill, drill, drill, drill, drill] },
  );
  return inWords(orders(king));
}

test('at Melee 3 or Archery 3 he searches the Weak lair at once', () => {
  expect(theKingsPlan({ melee: 3 })[0]).toBe('search 0');
  expect(theKingsPlan({ archery: 3 })[0]).toBe('search 0');
});

test('under the gate he searches no lair, as before', () => {
  expect(theKingsPlan({ melee: 2 })).not.toContain('search 0');
});

test('a Moderate lair still waits for its rumour', () => {
  expect(theKingsPlan({ melee: 3 }, 'Moderate')).not.toContain('search 0');
});
