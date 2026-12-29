// R-415 (the maintainer's answers of 17 December 2026): a computer Undead realm's hero blights any land taxed 5
// or less where he stands, never richer land, and only once its garrison is raised and after every company raised there
// this turn; and its necromancers raise the dead in their spare phases, the king too, where they stand or by a walk of
// one or two provinces, a barrow first, within the wages the realm can pay.
// Why: in 48 seeded games the turn refused 39 recruit orders on land blighted earlier the same turn, and a realm that held
// a barrow with open graves in 493 turns raised from one in 23.
// Level 1 (unit): the march and the economy (runBotMovement, runBotEconomy) called on the middle of a bot world
// (tests/lib/a-computer-realm-of-a-creed-…). Not lower: which phase each order takes shows only in the plans two passes write.
import { describe, expect, test } from 'vitest';
import { botLedger } from '../../src/engine/bots/strategy.ts';
import {
  theNecromancersRaiseTheDead,
  theWagesOfTheDeadAreKeptBack,
  theWayOfAMageToTheDead,
} from '../../src/engine/bots/the-dead-the-necromancers-of-an-undead-realm-raise-in-their-spare-phases.ts';
import {
  aCompany,
  aRealmOf,
  inWords,
  theOrders,
  theStep,
} from '../lib/a-computer-realm-of-a-creed-on-the-middle-of-a-bot-world-and-what-its-passes-order.ts';

const BLIGHT = 'blight_land';
const RAISE = 'cast_spell Skeletal Armies';
const theGraves = (n: number) => Array.from({ length: n }, () => aCompany('Men-at-Arms'));

describe('land taxed 5 or less is blighted where a hero stands', () => {
  /** A hero alone on land of the tax given, the realm's other land about it poorer unless its tax is given. */
  const onLandTaxed = (tax: number, more: Record<string, unknown> = {}, theRest = 1) => {
    const s = aRealmOf('Undead');
    const { b, ring } = s;
    b.ring1.forEach((p) => Object.assign(p, { tax: theRest }));
    Object.assign(ring(0), { tax, ...more });
    b.hero({ player: 0, at: b.X, king: true });
    const hero = b.hero({ player: 0, at: ring(0) });
    return inWords(theOrders(s)(hero));
  };
  test('at tax 5 though poorer land is held, and never at tax 6', () => {
    expect(onLandTaxed(5)).toContain(BLIGHT);
    expect(onLandTaxed(6, {}, 6)).not.toContain(BLIGHT); // no poorer land to go to (R-569)
  });
  test('a province with no garrison raises it first, then is blighted', () => {
    const plan = onLandTaxed(4, { garrisonArmies: [], armyTypes: ['Garrison'] });
    expect(plan.findIndex((o) => o.startsWith('recruit Garrison'))).toBeGreaterThanOrEqual(0);
    expect(plan.indexOf(BLIGHT)).toBeGreaterThan(plan.findIndex((o) => o.startsWith('recruit Garrison')));
  });
  test('after the companies raised there this turn, by him or by another', () => {
    const s = aRealmOf('Undead', 90);
    const { b, ring } = s;
    Object.assign(ring(0), { tax: 3, armyTypes: ['Men-at-Arms', 'Archers'] });
    const king = b.hero({ player: 0, at: ring(0), king: true, troops: 4 });
    const alone = b.hero({ player: 0, at: ring(0), skills: { sage: 1 } });
    const orders = theOrders(s);
    const plans = [king, alone].map((c) => inWords(orders(c)));
    const theRecruits = plans.flatMap((plan) => plan.flatMap((o, p) => (o.startsWith('recruit ') ? [p] : [])));
    const theBlights = plans.flatMap((plan) => plan.flatMap((o, p) => (o === BLIGHT ? [p] : [])));
    expect(theRecruits.length).toBeGreaterThan(0);
    expect(theBlights).toHaveLength(1);
    expect(Math.min(...theBlights)).toBeGreaterThan(Math.max(...theRecruits));
  });
});

describe('the necromancers raise the dead', () => {
  const aBarrow = { features: [{ name: 'Old Barrow', barrow: true, discovered: true }], battleGraves: theGraves(3) };
  test('the king too, in his spare phases at a barrow his realm holds', () => {
    const s = aRealmOf('Undead');
    Object.assign(s.b.X, aBarrow);
    s.b.ring2.forEach((p) => {
      s.b.own(p, 1); // a realm at peace with his: nowhere to march
    });
    const king = s.b.hero({ player: 0, at: s.b.X, king: true, troops: 3, skills: { necromancy: 3, tactical: 2 } });
    expect(inWords(theOrders(s)(king))).toContain(RAISE);
  });
  test('a lone one walks up to two provinces, to a barrow before a nearer battlefield', () => {
    const s = aRealmOf('Undead');
    const { b, ring } = s;
    const from = ring(0);
    const battlefield = ring(1);
    const barrow = b.must(
      b.ring1.find((p) => p !== from && !b.nbrs(from).includes(p)),
      'a province two steps off',
    );
    Object.assign(battlefield, { battleGraves: theGraves(2) });
    Object.assign(barrow, aBarrow);
    Object.assign(b.must(b.G.players[0], 'realm 0'), { _graveIntel: { [battlefield.id]: { turn: 11 } } });
    b.ring2.forEach((p) => {
      b.own(p, 1); // a realm at peace with his: no land to take alone
    });
    b.hero({ player: 0, at: b.X, king: true });
    // a court large enough that no hero is sent to look for wanderers
    [1, 2, 3].forEach(() => b.hero({ player: 0, at: b.X, skills: { melee: 4, sage: 2 } }));
    const hero = b.hero({ player: 0, at: from, skills: { necromancy: 2 } });
    const plan = inWords(theOrders(s)(hero));
    expect(plan[2]).toBe(RAISE);
    const theWays = b.nbrs(from).filter((p) => b.nbrs(p).includes(barrow));
    expect(theWays.map((p) => `${theStep(s, from, p)} ${theStep(s, p, barrow)}`)).toContain(
      `${String(plan[0])} ${String(plan[1])}`,
    );
  });
  test('a mage who stands at a barrow stays there', () => {
    const s = aRealmOf('Undead');
    Object.assign(s.ring(0), aBarrow);
    s.b.hero({ player: 0, at: s.b.X, king: true });
    const mage = s.b.hero({ player: 0, at: s.ring(0), skills: { necromancy: 2 } });
    let theWay: unknown = null;
    theOrders(s, [
      (input) => {
        theWay = theWayOfAMageToTheDead(
          input,
          s.b.must(
            input.heroes().find((c) => c.id === mage.id),
            'him',
          ),
          botLedger(input),
        );
      },
    ]);
    expect(theWay).toEqual([]); // no step: not null, which sends him to a battlefield
  });
  test('the gold kept for their wages comes back whole when nobody casts', () => {
    const s = aRealmOf('Undead');
    Object.assign(s.b.X, aBarrow);
    const king = s.b.hero({ player: 0, at: s.b.X, king: true, skills: { necromancy: 3 } });
    const busy = Array.from({ length: 5 }, () => ({ action: 'search', target: '0' }));
    const theGold: number[] = [];
    theOrders(
      s,
      [
        (input) => {
          const L = botLedger(input);
          L.theGoldTheWagesLeave = L.budget + 1; // the wages, not the chest, hold what it may spend
          theGold.push(L.budget);
          theWagesOfTheDeadAreKeptBack(input, L);
          theGold.push(L.budget);
          theNecromancersRaiseTheDead(input, L);
          theGold.push(L.budget);
        },
      ],
      { [king.id]: busy },
    );
    expect(theGold[1]).toBeLessThan(theGold[0] ?? 0);
    expect(theGold[2]).toBe(theGold[0]);
  });
  test('none when the realm can pay no more wages', () => {
    const s = aRealmOf('Undead', 0);
    [s.b.X, ...s.b.ring1].forEach((p) => Object.assign(p, { tax: 0 }));
    Object.assign(s.b.X, aBarrow);
    const king = s.b.hero({ player: 0, at: s.b.X, king: true, troops: 3, skills: { necromancy: 3 } });
    expect(inWords(theOrders(s)(king))).not.toContain(RAISE);
  });
});
