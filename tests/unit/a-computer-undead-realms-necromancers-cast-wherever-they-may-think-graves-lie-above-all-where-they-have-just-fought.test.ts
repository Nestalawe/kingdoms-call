// R-565 (the owner's words of 30 December 2026): the king and the heroes of a computer Undead realm cast Skeletal Armies
// wherever they may think graves lie: right after they march into land they fight for, where a hero of the realm fought
// last turn, and in land of a people no hero of the realm has been to; and before a march leaves known graves behind.
// Why: the realm counted only graves it knew of on land it held as the turn began, so it never raised the dead of the
// battle it had just won.
// Level 1 (unit): the march (runBotMovement) called on the middle of a bot world. Not lower: the phase a cast takes shows
// only in the plan the pass writes.
import { describe, expect, test } from 'vitest';
import {
  aCompany,
  aRealmOf,
  inWords,
  theOrders,
} from '../lib/a-computer-realm-of-a-creed-on-the-middle-of-a-bot-world-and-what-its-passes-order.ts';

const RAISE = 'cast_spell Skeletal Armies';

/** A realm with no graves and no site on its map. */
function theBareRealm() {
  const s = aRealmOf('Undead');
  s.b.G.world.provinces.forEach((p) => {
    Object.assign(p, { features: [], battleGraves: [], visitedBy: [0] });
  });
  return s;
}
const aKing = (s: ReturnType<typeof aRealmOf>, at = s.b.X) =>
  s.b.hero({ player: 0, at, king: true, troops: 9, skills: { necromancy: 2, tactical: 3 } });

describe('land he has just entered', () => {
  /** The king's plan at the edge of his land, the land beyond as given. */
  const theKingsPlan = (beyond: Record<string, unknown>) => {
    const s = theBareRealm();
    const from = s.ring(0);
    s.b.ring2.forEach((p) => Object.assign(p, beyond));
    const king = aKing(s, from);
    return inWords(theOrders(s, ['march'])(king));
  };
  test('is cast on in the very next phase, once he has fought for it', () => {
    const plan = theKingsPlan({ tax: 4, visitedBy: [] });
    const theAttack = plan.findIndex((o) => o.startsWith('move'));
    expect(theAttack).toBeGreaterThanOrEqual(0);
    expect(plan[theAttack + 1]).toBe(RAISE);
  });
});

test('where he fought last turn he casts before he marches on', () => {
  const theKingsPlan = (didHeFight: boolean) => {
    const s = theBareRealm();
    const king = aKing(s, s.ring(0));
    const theBattle = { t: s.b.G.turn - 1, p: s.ring(0).id, h: king.id, a: true, w: true, o: null, n: 5, s: 10 };
    Object.assign(s.b.must(s.b.G.players[0], 'realm 0'), { _theBattlesItsHeroesLed: didHeFight ? [theBattle] : [] });
    return inWords(theOrders(s, ['march'])(king));
  };
  const without = theKingsPlan(false);
  const plan = theKingsPlan(true);
  const theMarch = plan.findIndex((o) => o.startsWith('move'));
  expect(without[0]).not.toBe(RAISE);
  expect(plan.indexOf(RAISE)).toBeGreaterThanOrEqual(0);
  expect(plan.indexOf(RAISE)).toBeLessThan(theMarch);
});

test('never for want of a phase to spare: no step of a march is given up', () => {
  const theSteps = (doesHeKnowOfGraves: boolean) => {
    const s = theBareRealm();
    const king = aKing(s, s.ring(0));
    Object.assign(s.b.must(s.b.G.players[0], 'realm 0'), {
      _graveIntel: doesHeKnowOfGraves ? { [s.ring(0).id]: { turn: 11 } } : {},
    });
    return inWords(theOrders(s, ['march'])(king)).filter((o) => o.startsWith('move')).length;
  };
  expect(theSteps(false)).toBeGreaterThan(0);
  expect(theSteps(true)).toBe(theSteps(false));
});
