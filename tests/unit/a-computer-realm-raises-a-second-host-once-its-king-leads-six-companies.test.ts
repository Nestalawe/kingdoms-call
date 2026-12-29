// R-414 (the maintainer's answers of 17 December 2026): once a computer realm's king leads six companies, its
// best free commander raises a second host. A lone one walks to the nearest of its land that raises companies and raises
// them there; until the two hosts are as large as each other every new company goes to the smaller. While the capital is
// threatened, or no hero is free to command, the king raises companies for his own host.
// Why: in 48 seeded games a computer realm's king led six companies or more in 635 turns of a realm, and in 370 of them
// no other host of his realm led three: it attacked two places the next turn 31 times in 100, and 51 with a second.
// Level 1 (unit): the march and the economy (runBotMovement, runBotEconomy) called one after the other on the middle of a
// bot world (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: who raises companies, and for
// whom, is the orders several heroes get from the roles, the ledger and two passes.
import { describe, expect, test } from 'vitest';
import { aBotBoard, type Character, type Province } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { runBotMovement } from '../../src/engine/bots/movement.ts';
import { runBotEconomy } from '../../src/engine/bots/economy.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
type Orders = ({ action?: string; target?: string; extra?: string; desc?: string } | null | undefined)[];

/** Realm 0 holds the middle province, its capital, and all the land about it, rich enough to pay many companies; only
 *  the capital and the Muster Field beside it raise any. No other realm is in sight. */
function stage() {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.G.relations = {};
  b.G.world.provinces
    .filter((p) => p.owner !== null)
    .forEach((p) => {
      b.own(p, null);
    });
  const theGuard = { type: 'Garrison', quality: 'Average', race: 'Human' };
  [b.X, ...b.ring1, ...b.ring2].forEach((p) => {
    b.own(p, 0);
    Object.assign(p, { race: 'Human', tax: 12, armyTypes: [] });
    p.garrisonArmies = (p === b.X ? [1, 2] : [1]).map((n) => ({
      ...theGuard,
      unitName: `Guard ${String(p.id)}.${String(n)}`,
    }));
  });
  const theField = b.must(b.ring1[0], 'the Muster Field');
  [b.X, theField].forEach((p) => Object.assign(p, { armyTypes: ['Men-at-Arms', 'Archers'] }));
  Object.assign(b.must(b.G.players[0], 'realm 0'), { alignment: 'Pagan', homeProvinceId: b.X.id, gold: 120 });
  return { b, theField };
}
/** What realm 0's march and economy order each of its heroes. */
function theOrders({ b }: ReturnType<typeof stage>) {
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  G.turnOrders = {};
  kcRng.seed(SEED);
  const inputs = theInputsOfTheComputerRealms(G, new Set([0]));
  runBotMovement(inputs, {});
  runBotEconomy(inputs);
  return (c: Character): Orders => G.turnOrders[String(c.id)] ?? [];
}
/** Whether a hero raises companies for the field, for himself or for the hero named. */
const raises = (orders: Orders, theirLeader: Character | null = null) =>
  orders.some(
    (o) =>
      o?.action === 'recruit' &&
      !o.target?.includes('to:garrison') &&
      (theirLeader ? o.target?.includes(`to:${String(theirLeader.id)}`) : !o.target?.includes('to:')),
  );
/** The king, with `king` companies at the Muster Field, and a hero, with `second`, at the capital. */
function twoHosts(king: number, second: number) {
  const s = stage();
  return {
    s,
    king: s.b.hero({ player: 0, at: s.theField, king: true, troops: king }),
    second: s.b.hero({ player: 0, at: s.b.X, troops: second }),
  };
}

describe('the second host', () => {
  /** The king leads `troops` companies at the capital; two lone heroes stand in land that raises none, the better
   *  commander and the worse. */
  const aLoneCommander = (troops: number) => {
    const s = stage();
    const at: Province = s.b.must(
      s.b.ring2.find((p) => s.b.nbrs(p).includes(s.theField) && !s.b.nbrs(p).includes(s.b.X)),
      'land beside the Muster Field',
    );
    const king = s.b.hero({ player: 0, at: s.b.X, king: true, troops });
    const worse = s.b.hero({ player: 0, at, skills: { sage: 3 } });
    const better = s.b.hero({ player: 0, at, skills: { tactical: 3, march: 1 } });
    const orders = theOrders(s);
    return { king: orders(king), worse: orders(worse), better: orders(better) };
  };
  test('once the king leads six, the best free commander walks to the nearest land that raises companies and raises them', () => {
    const { king, worse, better } = aLoneCommander(6);
    expect(better.slice(0, 2).map((o) => o?.action)).toEqual(['move', 'recruit']);
    expect(raises(better)).toBe(true);
    expect(raises(king)).toBe(false);
    expect(raises(worse)).toBe(false);
  });
  test('while the king leads five he raises companies, as before', () => {
    expect(raises(aLoneCommander(5).king)).toBe(true);
  });
});

describe('each new company goes to the smaller host', () => {
  test('to the second, while it is the smaller; to the king, once his is', () => {
    const smaller = twoHosts(7, 3);
    let orders = theOrders(smaller.s);
    expect([raises(orders(smaller.king)), raises(orders(smaller.second))]).toEqual([false, true]);
    const larger = twoHosts(6, 7);
    orders = theOrders(larger.s);
    expect([raises(orders(larger.king)), raises(orders(larger.second))]).toEqual([true, false]);
  });
  test('where the two stand together the king raises companies for the other', () => {
    const s = stage();
    const king = s.b.hero({ player: 0, at: s.b.X, king: true, troops: 7 });
    const second = s.b.hero({ player: 0, at: s.b.X, troops: 3 });
    const orders = theOrders(s);
    expect(raises(orders(king))).toBe(false);
    expect(raises(orders(king), second) || raises(orders(second))).toBe(true);
  });
  test('a hero bringing companies keeps them from the larger host he stands with, and marches to the smaller', () => {
    const { s, king, second } = twoHosts(8, 4);
    const bringer = s.b.hero({ player: 0, at: s.theField, troops: 1, skills: { sage: 1 } });
    const orders = theOrders(s)(bringer);
    expect(orders.some((o) => o?.action === 'leave_army' && o.extra === String(king.id))).toBe(false);
    expect(orders[0]?.action).toBe('move');
    expect(orders[0]?.desc).toBe(`Bring troops to ${second.name}`);
  });
});

describe('the king raises companies as before', () => {
  test('when no hero is free to command', () => {
    const s = stage();
    const king = s.b.hero({ player: 0, at: s.b.X, king: true, troops: 7 });
    expect(raises(theOrders(s)(king))).toBe(true);
  });
  test('while the capital is threatened', () => {
    const s = stage();
    s.b.G.relations = { '0-1': 'enemy' };
    const king = s.b.hero({ player: 0, at: s.b.X, king: true, troops: 7 });
    s.b.hero({ player: 0, at: s.theField, troops: 3 });
    const theirs = s.b.must(s.b.ring1[3], 'land beside the capital');
    s.b.hero({ player: 1, at: theirs, troops: 12 });
    expect(raises(theOrders(s)(king))).toBe(true);
  });
});
