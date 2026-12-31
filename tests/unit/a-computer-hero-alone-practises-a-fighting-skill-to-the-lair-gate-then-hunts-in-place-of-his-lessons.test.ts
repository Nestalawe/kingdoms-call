// A computer realm's hero who leads no companies, is no king and has no role (or the slayer's), with a Weak lair where
// he stands: under the skill gate his lessons go to his better fighting skill, and a comrade of the same kind in the
// province takes the same lessons with him; past the gate he hunts the lair in place of his lessons. An admiral and a
// flying general keep their own lessons, beside him too. Why (R-587): such a hero spent his turns on lessons that
// never opened the gate, so a realm's first lair search by a hero who is no king came at turn 10; a player's comes by
// turn 5.
// Level 1 (unit): the pass called on the middle of a bot world. Not lower: the choice shows only in the plan written.
import { expect, test } from 'vitest';
import { theHeroesWhoLeadCompaniesHuntTheLairsWhereTheyStand } from '../../src/engine/bots/the-lairs-a-hero-who-leads-companies-hunts-where-he-stands-in-his-phases-to-spare.ts';
import {
  aRealmOf,
  inWords,
  theOrders,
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
const sail = { action: 'practice', target: 'naval' };
const allDrill = [drill, drill, drill, drill, drill];

interface AHero {
  role?: string;
  king?: boolean;
  melee?: number;
  archery?: number;
  lessons?: (typeof drill)[];
}

/** The plans of heroes who lead no companies, all in the capital, once the pass has run. */
function thePlansOf(theLair: 'a Weak lair where they stand' | 'no lair', heroes: AHero[]) {
  const s = aRealmOf('Druidic');
  s.b.G.world.provinces.forEach((p) => {
    Object.assign(p, { features: [], battleGraves: [] });
  });
  if (theLair !== 'no lair') Object.assign(s.b.X, { features: [{ ...aWeakLair }] });
  const made = heroes.map((h) =>
    Object.assign(
      s.b.hero({
        player: 0,
        at: s.b.X,
        king: h.king ?? false,
        troops: 0,
        skills: { melee: h.melee ?? 0, archery: h.archery ?? 0 },
      }),
      h.role ? { _botRole: h.role } : {},
    ),
  );
  const orders = theOrders(
    s,
    [
      (input) => {
        theHeroesWhoLeadCompaniesHuntTheLairsWhereTheyStand(new Map([[input.seat, input]]));
      },
    ],
    Object.fromEntries(made.map((c, i) => [c.id, heroes[i]?.lessons ?? allDrill])),
  );
  return made.map((c) => inWords(orders(c)));
}

test('under the gate, his lessons go to his better fighting skill', () => {
  expect(thePlansOf('a Weak lair where they stand', [{ melee: 1 }])[0]).toEqual(Array(5).fill('practice melee'));
  expect(thePlansOf('a Weak lair where they stand', [{ melee: 1, archery: 2 }])[0]).toEqual(
    Array(5).fill('practice archery'),
  );
});

test('a comrade of the same kind takes the same lessons; an admiral and a flying general keep theirs', () => {
  const [he, comrade, admiral, flier] = thePlansOf('a Weak lair where they stand', [
    { melee: 1 },
    { melee: 0, role: 'slayer' },
    { melee: 2, role: 'admiral', lessons: [sail, sail, sail, sail, sail] },
    { melee: 2, role: 'skygeneral' },
  ]);
  expect(he).toEqual(Array(5).fill('practice melee'));
  expect(comrade).toEqual(Array(5).fill('practice melee'));
  expect(admiral).toEqual(Array(5).fill('practice naval'));
  expect(flier).toEqual(Array(5).fill('practice tactical'));
});

test('with no Weak lair where he stands, and for a king, the lessons stay', () => {
  expect(thePlansOf('no lair', [{ melee: 1 }])[0]).toEqual(Array(5).fill('practice tactical'));
  expect(thePlansOf('a Weak lair where they stand', [{ melee: 1, king: true }])[0]).toEqual(
    Array(5).fill('practice tactical'),
  );
});

test('past the gate he hunts the lair in place of his lessons; an admiral past it keeps his', () => {
  const [he, admiral] = thePlansOf('a Weak lair where they stand', [
    { melee: 3 },
    { melee: 3, role: 'admiral', lessons: [sail, sail, sail, sail, sail] },
  ]);
  expect(he?.slice(0, 2)).toEqual(['hunt_rumours 0', 'search 0']);
  expect(admiral).toEqual(Array(5).fill('practice naval'));
});
