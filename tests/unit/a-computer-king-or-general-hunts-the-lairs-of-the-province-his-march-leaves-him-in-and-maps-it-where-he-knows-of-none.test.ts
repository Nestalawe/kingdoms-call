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

test('after a march, the lair of the province it leaves him in', () => {
  const marched = theKingsPlan('where he marches to', (s) => [
    { action: 'move', target: theStep(s, s.b.X, s.ring(0)).slice('move '.length) },
    drill,
    drill,
    drill,
    drill,
  ]);
  expect(marched.plan.slice(1, 3)).toEqual(['hunt_rumours 0', 'search 0']);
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

// THE REALM'S CARRIER: its hero of the most hit points at his best walks his host to a lair one province away, in his
// realm's own land, where his plan ends with three phases to spare. Why: a realm's lair wins count most on one hero,
// and a king who hunted only where he stood had one or two wins by turn 15 with eleven Weak lairs known.
/** The plans of the king and of a second general beside him, each leading companies and drilling all turn, with the
 *  realm's only known lair one province away: in its own land, or in land no one holds. A hero of another realm may
 *  stand in the realm's land beside the capital, where it sees him. */
function thePlansWithALairNextDoor(
  theLandIs: 'its own' | 'no one’s',
  theGeneralsHitPoints: number,
  aRivalHero: 'none in sight' | 'seen next to the lair' = 'none in sight',
) {
  const s = aRealmOf('Druidic');
  s.b.G.world.provinces.forEach((p) => {
    Object.assign(p, { features: [], battleGraves: [] });
  });
  Object.assign(s.ring(0), { features: [{ ...aWeakLair }] });
  if (theLandIs === 'no one’s') s.b.own(s.ring(0), null);
  const king = s.b.hero({ player: 0, at: s.b.X, king: true, troops: 3, skills: { melee: 3 } });
  const general = Object.assign(s.b.hero({ player: 0, at: s.b.X, troops: 2, skills: { melee: 3 } }), {
    hp: theGeneralsHitPoints,
    maxHp: theGeneralsHitPoints,
  });
  if (aRivalHero === 'seen next to the lair') s.b.hero({ player: 1, at: s.ring(1), skills: { melee: 3 } });
  const allDrill = [drill, drill, drill, drill, drill];
  const orders = theOrders(
    s,
    [
      (input) => {
        theHeroesWhoLeadCompaniesHuntTheLairsWhereTheyStand(new Map([[input.seat, input]]));
      },
    ],
    { [king.id]: allDrill, [general.id]: allDrill },
  );
  return { king: inWords(orders(king)), general: inWords(orders(general)), step: theStep(s, s.b.X, s.ring(0)) };
}

test('the carrier walks his host to a lair next door in his realm’s own land; the other general stays', () => {
  const { king, general, step } = thePlansWithALairNextDoor('its own', 10);
  expect(king.slice(0, 3)).toEqual([step, 'hunt_rumours 0', 'search 0']);
  expect(general).toEqual(Array(5).fill('practice tactical'));
});

test('the carrier is the hero of the most hit points at his best, king or not', () => {
  const { king, general, step } = thePlansWithALairNextDoor('its own', 40);
  expect(general.slice(0, 3)).toEqual([step, 'hunt_rumours 0', 'search 0']);
  expect(king).toEqual(Array(5).fill('practice tactical'));
});

test('he walks to no lair outside his realm’s land', () => {
  expect(thePlansWithALairNextDoor('no one’s', 10).king).toEqual(Array(5).fill('practice tactical'));
});

test('he walks nowhere while a hero of another realm is seen within two provinces of where his march ends', () => {
  expect(thePlansWithALairNextDoor('its own', 10, 'seen next to the lair').king).toEqual(
    Array(5).fill('practice tactical'),
  );
});
