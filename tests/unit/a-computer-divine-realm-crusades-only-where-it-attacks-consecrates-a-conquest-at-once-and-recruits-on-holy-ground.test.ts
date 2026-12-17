// B-50n (D1, R-416, R-418, R-419, the maintainer's answers of 17 December 2026): a computer Divine realm's king proclaims
// a crusade only in a turn when one of its hosts attacks that foe, in a phase before the attack; its heroes consecrate
// land in a phase after it is taken, the same turn; and a host with no fight ahead goes up to two provinces to raise its
// companies on holy ground.
// Why: in 48 seeded games 20 of 38 crusades had no attack in their turn or the next, and 61 of 171 conquests that could
// be consecrated were, within two turns.
// Level 1 (unit): the march (runBotMovement) called on the middle of a bot world (tests/lib/a-computer-realm-of-a-creed-…).
// Not lower: the phase each order takes, before or after an attack, shows only in the plans the march writes.
import { describe, expect, test } from 'vitest';
import { THE_ALIGNMENT_ORDERS } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import {
  theHolyWarOnceTheMarchIsPlanned,
  thePricesOfTheHolyWarAreKeptBack,
} from '../../src/engine/bots/the-holy-war-of-a-divine-realm-its-crusade-before-an-attack-its-conquests-consecrated-and-its-companies-raised-on-holy-ground.ts';
import { botSignaturePre } from '../../src/engine/bots/missions.ts';
import { botLedger } from '../../src/engine/bots/strategy.ts';
import type { TheInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import {
  aRealmOf,
  inWords,
  theOrders,
  theStep,
  type Orders,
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
    expect(Math.min(...theAttacksOf(s, plan))).toBeGreaterThan(plan.indexOf(CRUSADE));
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

describe('once the march is planned', () => {
  const PRACTICE = { action: 'practice', target: 'melee', extra: '' };
  const theHolyWar = (input: TheInputAComputerRealmPlansFrom) => {
    theHolyWarOnceTheMarchIsPlanned(input, botLedger(input));
  };
  /** The king's plan and Aldo's, the phase of each one's march into the foe's land given. */
  const thePlans = (theKingsPhase: number, aldosPhase = theKingsPhase) => {
    const { s, king } = atWarWithTheRingBeyond(true);
    const { b, ring } = s;
    Object.assign(b.must(b.G.players[0], 'realm 0'), { consecratedProvIds: b.ring1.map((p) => p.id) });
    const aldo = b.hero({ player: 0, at: ring(0), troops: 4 });
    const theLand = b.must(
      b.nbrs(ring(0)).find((p) => b.ring2.includes(p)),
      'land beyond the realm',
    );
    const planned = (theMarchesPhase: number): Orders =>
      Array.from({ length: 5 }, (_, p) =>
        p === theMarchesPhase ? { action: 'move', target: String(theLand.id), extra: '', desc: 'Assault' } : PRACTICE,
      );
    const orders = theOrders(s, [theHolyWar], {
      [king.id]: planned(theKingsPhase),
      [aldo.id]: planned(aldosPhase),
    });
    return [king, aldo].map((c) => inWords(orders(c)).map((o) => (o.startsWith('move ') ? 'march' : o)));
  };
  test('hosts that attack together wait a phase together for the crusade', () => {
    const [theKings = [], aldos = []] = thePlans(0);
    expect(theKings[0]).toBe(CRUSADE);
    expect([theKings.indexOf('march'), aldos.indexOf('march')]).toEqual([1, 1]);
  });
  test('a crusade is proclaimed for an attack in the last phase', () => {
    expect(thePlans(4)[0]).toContain(CRUSADE);
  });
  test('land taken in the crusade just proclaimed is holy at once, so nobody pays to consecrate it', () => {
    const [theKings = []] = thePlans(1);
    expect(theKings.indexOf(CRUSADE)).toBe(0);
    expect(theKings).not.toContain(CONSECRATE);
    // nor land Aldo takes in the very phase of the crusade: the turn proclaims it before he marches
    expect(thePlans(1, 0)[0]).not.toContain(CONSECRATE);
  });
});

test('the gold kept for a conquest pays for the land a hero stands on, when the realm has no more', () => {
  const s = aRealmOf('Divine');
  const { b, ring } = s;
  b.hero({ player: 0, at: b.X, king: true });
  const hero = b.hero({ player: 0, at: ring(0), skills: { white: 3 } });
  let theOrder: string | undefined;
  theOrders(s, [
    (input) => {
      const L = botLedger(input);
      L.budget = THE_ALIGNMENT_ORDERS.consecrate.theNumbers.thePrice.value;
      thePricesOfTheHolyWarAreKeptBack(input, L);
      theOrder = botSignaturePre(
        input,
        b.must(
          input.heroes().find((c) => c.id === hero.id),
          'him',
        ),
        ring(0),
        L,
      )?.action;
      theHolyWarOnceTheMarchIsPlanned(input, L);
      expect(L.budget).toBe(0); // paid for once
    },
  ]);
  expect(theOrder).toBe(CONSECRATE);
});
