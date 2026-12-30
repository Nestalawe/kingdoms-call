// A hero who leads companies, the king too, gives the phases his plan ends with to the lairs of the province his march
// leaves him in: a rumour, then a search if the talk is good. Where his realm knows of no lair there he may hunt, and
// has not mapped the land, he maps it: that is how its lairs are found. Why: a computer realm's king, its best fighter
// at the start, drilled his host in those phases and never grew; a player's king wins two lairs a turn in them.
// Level 1 (unit): the pass called on the middle of a bot world. Not lower: the choice shows only in the plan written.
import { expect, test } from 'vitest';
import { theHeroesWhoLeadCompaniesHuntTheLairsWhereTheyStand } from '../../src/engine/bots/the-lairs-a-hero-who-leads-companies-hunts-where-he-stands-in-his-phases-to-spare.ts';
import {
  aRealmOf,
  inWords,
  theOrders,
  theStep,
  type Orders,
} from '../lib/a-computer-realm-of-a-creed-on-the-middle-of-a-bot-world-and-what-its-passes-order.ts';

const aWeakLair = {
  name: 'Den',
  tier: 'Weak',
  monster: { name: 'Wolf', power: 'Weak', hp: 12 },
  discovered: true,
  discoveredBy: [0],
  cleared: false,
};
const drill = { action: 'practice', target: 'tactical' };

/** The king's plan once the pass has run: he leads three companies from his capital, his realm's only known lair in
 *  the province given, his plan written as the march would leave it. */
function theKingsPlan(
  theLairIs: 'at his capital' | 'where he marches to' | 'nowhere',
  written: (s: ReturnType<typeof aRealmOf>) => Orders,
) {
  const s = aRealmOf('Druidic');
  s.b.G.world.provinces.forEach((p) => {
    Object.assign(p, { features: [], battleGraves: [] });
  });
  if (theLairIs !== 'nowhere')
    Object.assign(theLairIs === 'at his capital' ? s.b.X : s.ring(0), { features: [{ ...aWeakLair }] });
  const king = s.b.hero({ player: 0, at: s.b.X, king: true, troops: 3, skills: { melee: 3 } });
  const orders = theOrders(
    s,
    [
      (input) => {
        theHeroesWhoLeadCompaniesHuntTheLairsWhereTheyStand(new Map([[input.seat, input]]));
      },
    ],
    { [king.id]: written(s) },
  );
  return { s, plan: inWords(orders(king)) };
}

test('the phases his plan ends with go to the lair where he stands: a rumour, then a search', () => {
  const { plan } = theKingsPlan('at his capital', () => [
    { action: 'recruit', target: 'Men-at-Arms' },
    drill,
    drill,
    drill,
    drill,
  ]);
  expect(plan).toEqual(['recruit Men-at-Arms', 'hunt_rumours 0', 'search 0', 'practice tactical', 'practice tactical']);
});

test('after a march, the lair of the province it leaves him in, and none he would have to walk to', () => {
  const marched = theKingsPlan('where he marches to', (s) => [
    { action: 'move', target: theStep(s, s.b.X, s.ring(0)).slice('move '.length) },
    drill,
    drill,
    drill,
    drill,
  ]);
  expect(marched.plan.slice(1, 3)).toEqual(['hunt_rumours 0', 'search 0']);
  const stayed = theKingsPlan('where he marches to', () => [drill, drill, drill, drill, drill]);
  expect(stayed.plan).toEqual(Array(5).fill('practice tactical'));
});

test('an order that is no spare phase is kept, and one phase to spare is too few', () => {
  const { plan } = theKingsPlan('at his capital', () => [
    drill,
    drill,
    drill,
    { action: 'recruit', target: 'Men-at-Arms' },
    drill,
  ]);
  expect(plan).toEqual([
    'practice tactical',
    'practice tactical',
    'practice tactical',
    'recruit Men-at-Arms',
    'practice tactical',
  ]);
});

test('where he knows of no lair and the land is not mapped, he maps it; mapped land keeps his drill', () => {
  const unmapped = (s: ReturnType<typeof aRealmOf>) => {
    Object.assign(s.b.X, { exploredBy: { 0: 40 } });
    return [drill, drill, drill, drill, drill];
  };
  expect(theKingsPlan('nowhere', unmapped).plan).toEqual(Array(5).fill('explore'));
  expect(theKingsPlan('nowhere', () => [drill, drill, drill, drill, drill]).plan).toEqual(
    Array(5).fill('practice tactical'),
  );
});
