// B-50d (the maintainer's answers of 16 December 2026): land first. From turn 2 a Neutral computer realm's heroes who
// lead no companies buy unclaimed land before its hosts raise a company: the richest the treasury pays for within four
// provinces' walk, the nearer of two as rich, and again with the orders left. While an enemy host stands beside its
// land, and on turn 1, its hosts' companies come first. Never the king.
// Level 1 (unit): the march (runBotMovement) called directly on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: which comes first shows only where the
// heroes' plans share one ledger.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { runBotMovement } from '../../src/engine/bots/movement.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { THE_ALIGNMENT_ORDERS } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const PACT = THE_ALIGNMENT_ORDERS['trade-pact'].key;

/** Realm 0, Neutral, holds the middle province (its capital, where Men-at-Arms are raised, its two garrison companies
 *  in place) and the first of the ring; the rest of the ring and the ring beyond are unclaimed land of beasts, which
 *  no pact buys. */
function stage(gold: number, turn = 12) {
  const b = aBotBoard(SEED);
  b.G.turn = turn;
  b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
  b.G.world.provinces
    .filter((p) => p.owner === 0)
    .forEach((p) => {
      b.own(p, null);
    });
  b.G.world.provinces.forEach((p) => {
    if (p.owner === null) Object.assign(p, { race: 'Primal:beast', armyTypes: [] });
  });
  const held = b.must(b.ring1[0], 'a neighbour');
  b.own(b.X, 0);
  b.own(held, 0);
  Object.assign(b.X, { race: 'Human', tax: 24, armyTypes: ['Men-at-Arms'] });
  b.X.garrisonArmies = ['The Gate', 'The Wall'].map((unitName) => ({
    type: 'Men-at-Arms',
    quality: 'Average',
    race: 'Human',
    unitName,
  }));
  Object.assign(held, { race: 'Human', tax: 0, armyTypes: [] });
  Object.assign(b.must(b.G.players[0], 'realm 0'), {
    alignment: 'Neutral',
    homeProvinceId: b.X.id,
    gold,
    _encountered: [1],
  });
  return { b, held };
}
type Stage = ReturnType<typeof stage>;
/** Makes `p` land a pact buys, of this tax. */
const forSale = (p: Stage['held'], tax: number) => Object.assign(p, { race: 'Human', tax });
function theOrders({ b }: Stage) {
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  G.turnOrders = {};
  kcRng.seed(SEED);
  runBotMovement(theInputsOfTheComputerRealms(G, new Set([0])), {});
  return (id: number) => (G.turnOrders[String(id)] ?? []) as ({ action?: string; desc?: string } | null)[];
}
const beyond = ({ b }: Stage, p: Stage['held']) =>
  b.must(
    b.ring2.find((q) => b.nbrs(p).includes(q)),
    'a province beyond',
  );

describe('which land a lone hero buys', () => {
  test('the richest in reach, two provinces off, before the poorer one next door; then the poorer with the orders left', () => {
    const s = stage(400);
    const near = s.b.must(s.b.ring1[2], 'a neighbour');
    const far = beyond(s, near);
    forSale(near, 1);
    forSale(far, 6);
    const hero = s.b.hero({ player: 0, at: s.b.X });
    const orders = theOrders(s)(hero.id);
    expect(orders.map((o) => o?.action)).toEqual(['move', 'move', PACT, 'move', PACT]);
    expect(orders[2]?.desc).toContain(far.name);
    expect(orders[4]?.desc).toContain(near.name);
  });
  test('of two as rich, the nearer', () => {
    const s = stage(400);
    const near = s.b.must(s.b.ring1[2], 'a neighbour');
    forSale(beyond(s, near), 4);
    forSale(near, 4);
    const hero = s.b.hero({ player: 0, at: s.b.X });
    const orders = theOrders(s)(hero.id);
    expect(orders.slice(0, 2).map((o) => o?.action)).toEqual(['move', PACT]);
    expect(orders[1]?.desc).toContain(near.name);
  });
  test('two heroes never buy the same province', () => {
    const s = stage(400);
    const only = s.b.must(s.b.ring1[2], 'a neighbour');
    forSale(only, 4);
    const ids = [s.b.hero({ player: 0, at: s.b.X }).id, s.b.hero({ player: 0, at: s.b.X }).id];
    const orders = theOrders(s);
    expect(ids.flatMap(orders).filter((o) => o?.action === PACT).length).toBe(1);
  });
  test('never the king', () => {
    const s = stage(400);
    forSale(s.b.must(s.b.ring1[2], 'a neighbour'), 4);
    const king = s.b.hero({ player: 0, at: s.b.X, king: true });
    expect(theOrders(s)(king.id).map((o) => o?.action)).not.toContain(PACT);
  });
});

describe('land comes before companies', () => {
  /** A host at the capital, where companies are raised, and a lone hero in the land beside it, with gold for the land
   *  or for companies, not both: whether each was bought. */
  const whatIsBought = (opts: { turn?: number; anEnemyHostNear?: boolean }) => {
    const s = stage(12, opts.turn);
    const land = s.b.must(
      s.b.ring1.slice(1).find((p) => s.b.nbrs(s.held).includes(p)),
      'a neighbour of both',
    );
    forSale(land, 5);
    if (opts.anEnemyHostNear) {
      const farSide = s.b.must(
        s.b.ring1.find((p) => !s.b.nbrs(s.held).includes(p) && p !== s.held),
        'the far side',
      );
      s.b.hero({ player: 1, at: farSide, troops: 2 });
    }
    const host = s.b.hero({ player: 0, at: s.b.X, troops: 4 });
    const lone = s.b.hero({ player: 0, at: s.held });
    const orders = theOrders(s);
    return {
      land: orders(lone.id).some((o) => o?.action === PACT),
      companies: orders(host.id).some((o) => o?.action === 'recruit'),
    };
  };
  test('the gold goes to the land, and the host raises nothing', () => {
    expect(whatIsBought({})).toEqual({ land: true, companies: false });
  });
  test('while an enemy host stands beside its land, the host raises its companies first', () => {
    expect(whatIsBought({ anEnemyHostNear: true })).toEqual({ land: false, companies: true });
  });
  test('on the first turn too', () => {
    expect(whatIsBought({ turn: 1 })).toEqual({ land: false, companies: true });
  });
});
