// B-50n (D1, R-416, R-418, R-419, the maintainer's answers of 17 December 2026): a computer Divine realm's king proclaims
// a crusade only in a turn when one of its hosts attacks that foe, in a phase before the attack; its heroes consecrate
// land in a phase after it is taken, the same turn; and a host with no fight ahead goes up to two provinces to raise its
// companies on holy ground.
// Why: in 48 seeded games 20 of 38 crusades had no attack in their turn or the next, and 61 of 171 conquests that could
// be consecrated were, within two turns.
// Level 1 (unit): the march (runBotMovement) called on the middle of a bot world (tests/lib/a-computer-realm-of-a-creed-…).
// Not lower: the phase each order takes, before or after an attack, shows only in the plans the march writes.
import { describe, expect, test } from 'vitest';
import {
  aRealmOf,
  inWords,
  theOrders,
  theStep,
} from '../lib/a-computer-realm-of-a-creed-on-the-middle-of-a-bot-world-and-what-its-passes-order.ts';

const CRUSADE = 'proclaim_crusade 1';
const CONSECRATE = 'consecrate';

/** A Divine realm at war with realm 1, which holds the outer ring or none of it, its king's host in the place given. */
function atWarWithTheRingBeyond(theFoeHolds: boolean) {
  const s = aRealmOf('Divine');
  const { b, ring, atWar } = s;
  atWar();
  if (theFoeHolds)
    b.ring2.forEach((p) => {
      b.own(p, 1);
    });
  const king = b.hero({ player: 0, at: ring(0), king: true, troops: 8, skills: { white: 3 } });
  return { s, king };
}
/** The phases of a plan that march into land beyond the realm. */
function theAttacksOf(s: ReturnType<typeof aRealmOf>, plan: readonly string[]): number[] {
  const { b, ring } = s;
  const held = new Set([b.X.id, ...b.ring1.map((p) => p.id)]);
  let at = ring(0);
  return plan.flatMap((o, p) => {
    const to = b.nbrs(at).find((n) => o === theStep(s, at, n));
    if (!to) return [];
    at = to;
    return held.has(to.id) ? [] : [p];
  });
}

describe('a crusade is proclaimed for an attack', () => {
  test('in a phase before the attack on that foe', () => {
    const { s, king } = atWarWithTheRingBeyond(true);
    const plan = inWords(theOrders(s)(king));
    expect(plan).toContain(CRUSADE);
    expect(Math.max(...theAttacksOf(s, plan))).toBeGreaterThan(plan.indexOf(CRUSADE));
  });
  test('not when none of its hosts attacks that foe', () => {
    const { s, king } = atWarWithTheRingBeyond(false);
    const plan = inWords(theOrders(s)(king));
    expect(theAttacksOf(s, plan).length).toBeGreaterThan(0); // he marches, on land no realm holds
    expect(plan).not.toContain(CRUSADE);
  });
});

test('land a host takes beside holy ground is consecrated in a later phase of the same turn', () => {
  const { s, king } = atWarWithTheRingBeyond(false);
  const { b } = s;
  Object.assign(b.must(b.G.players[0], 'realm 0'), { consecratedProvIds: b.ring1.map((p) => p.id) });
  const plan = inWords(theOrders(s)(king));
  const at = plan.indexOf(CONSECRATE);
  expect(at).toBeGreaterThan(0);
  expect(theAttacksOf(s, plan)).toContain(at - 1);
});

describe('a host raises its companies on holy ground', () => {
  /** The king's host at a corner of his realm with no land to take, and holy ground the steps given away. */
  const holyGround = (steps: 1 | 2, more: (s: ReturnType<typeof aRealmOf>) => void = () => undefined) => {
    const s = aRealmOf('Divine');
    const { b, ring } = s;
    b.ring2.forEach((p) => {
      b.own(p, 1); // a realm at peace with his: nowhere to fight
    });
    b.ring1.concat(b.X).forEach((p) => Object.assign(p, { armyTypes: ['Men-at-Arms', 'Archers'] }));
    const holy = b.must(
      b.ring1.find((p) => p !== ring(0) && b.nbrs(ring(0)).includes(p) === (steps === 1)),
      'holy ground',
    );
    Object.assign(b.must(b.G.players[0], 'realm 0'), { consecratedProvIds: [holy.id] });
    const king = b.hero({ player: 0, at: ring(0), king: true, troops: 3 });
    more(s);
    const plan = inWords(theOrders(s)(king));
    /** The province he stands in when he first raises field companies. */
    let at = ring(0);
    for (const o of plan) {
      if (/^recruit (?!Garrison)/.test(o)) return at === holy ? 'on holy ground' : 'elsewhere';
      at = b.nbrs(at).find((n) => o === theStep(s, at, n)) ?? at;
    }
    return 'nowhere';
  };

  test('one or two provinces away, when no fight is ahead', () => {
    expect(holyGround(1)).toBe('on holy ground');
    expect(holyGround(2)).toBe('on holy ground');
  });
  test('but not while its capital is threatened', () => {
    const theThreat = ({ b, atWar }: ReturnType<typeof aRealmOf>) => {
      atWar();
      b.hero({ player: 1, at: b.must(b.ring1[3], 'land beside the capital'), king: true, troops: 12 });
    };
    expect(holyGround(1, theThreat)).toBe('elsewhere');
  });
});
