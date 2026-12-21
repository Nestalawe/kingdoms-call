// B-09l: the Neutral computer realms use Trade Pact in play. A Neutral bot's hero who leads no companies (not the
// king), standing where he can buy nothing, steps into a neighbouring unclaimed province of humanoid people its view
// shows, whose price (2g a point of its tax) the treasury pays beyond the wages, and makes the pact there in the next
// phase; the richest such province first. Not when the treasury cannot pay, and never the king. Beyond the wages: the
// gold it may spend, less what the year's wages take beyond the year's income (a chest less a whole year's wages read
// every Neutral realm of the balance games as broke, so none ever bought). The review of B-09l: on a rival's land, a
// host of the holder's its view shows there stops the pact (botSignaturePre called directly); a lone hero stops nothing.
// An ally's land (R-395) the hero buys only when no unclaimed land beside him can be bought: by the same step next
// door, or where he stands; never where his realm's view shows the ally's companies.
// Level 1 (unit): the march (runBotMovement) called directly on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: the choice reads the realm's view of the
// provinces round its hero, its ledger and the march's other errands.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { runBotMovement } from '../../src/engine/bots/movement.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { THE_ALIGNMENT_ORDERS } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { botSignaturePre } from '../../src/engine/bots/missions.ts';
import { botLedger } from '../../src/engine/bots/strategy.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const PACT = THE_ALIGNMENT_ORDERS['trade-pact'].key;

/** Realm 0, Neutral, holds the middle province (its home) where its hero stands; the ring round it is no realm's, its
 *  people beasts, but for one Human province of tax 5 and one of tax 3. The hero's orders from the march. */
function theOrdersOfTheHero(opts: { gold: number; king?: boolean; wages?: boolean }) {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
  b.G.world.provinces
    .filter((p) => p.owner === 0)
    .forEach((p) => {
      b.own(p, null);
    });
  b.own(b.X, 0);
  b.X['race'] = 'Human';
  b.X['armyTypes'] = [];
  // no pact buys the land further off, which he could walk to as well (B-50d)
  b.G.world.provinces.forEach((p) => {
    if (p.owner === null) Object.assign(p, { race: 'Primal:beast', armyTypes: [] });
  });
  b.ring1.forEach((p) => {
    Object.assign(p, { race: 'Primal:beast', tax: 4, armyTypes: [] });
  });
  const theRich = b.must(b.ring1[2], 'a neighbour');
  const thePoor = b.must(b.ring1[4], 'another neighbour');
  Object.assign(theRich, { race: 'Human', tax: 5 });
  Object.assign(thePoor, { race: 'Dwarven', tax: 3 });
  const realm = b.must(b.G.players[0], 'realm 0');
  Object.assign(realm, { alignment: 'Neutral', homeProvinceId: b.X.id, gold: opts.gold, _encountered: [1] });
  const hero = b.hero({ player: 0, at: b.X, king: !!opts.king });
  if (opts.wages) {
    // a host whose wages the chest alone could not pay for the year, and the land whose taxes pay them
    b.ring2.slice(0, 6).forEach((p) => {
      b.own(p, 0);
      Object.assign(p, { race: 'Human', tax: 10, armyTypes: [] });
    });
    b.hero({ player: 0, at: b.must(b.ring2[0], 'a province two steps off'), troops: 12 });
  }
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  G.turnOrders = {};
  kcRng.seed(SEED);
  runBotMovement(theInputsOfTheComputerRealms(G, new Set([0])), {});
  const orders = (G.turnOrders[String(hero.id)] ?? []) as ({ action?: string; desc?: string } | null)[];
  return { orders, theRich };
}

describe("a Neutral computer realm's lone hero steps next door to buy unclaimed land by Trade Pact", () => {
  test('he steps into the richest humanoid province round him and makes the pact there', () => {
    const { orders, theRich } = theOrdersOfTheHero({ gold: 400 });
    expect(orders.slice(0, 2).map((o) => o?.action)).toEqual(['move', PACT]);
    expect(orders[1]?.desc).toContain(theRich.name);
  });
  test('not when the treasury cannot pay its price', () => {
    const { orders } = theOrdersOfTheHero({ gold: 0 });
    expect(orders.map((o) => o?.action)).not.toContain(PACT);
  });
  test("when the year's taxes pay the year's wages, though the chest alone could not", () => {
    const { orders } = theOrdersOfTheHero({ gold: 40, wages: true });
    expect(orders.slice(0, 2).map((o) => o?.action)).toEqual(['move', PACT]);
  });
  test('never the king', () => {
    const { orders } = theOrdersOfTheHero({ gold: 400, king: true });
    expect(orders.map((o) => o?.action)).not.toContain(PACT);
  });
});

describe("a Neutral computer realm's hero buys a rival's land only where its view shows no host of the holder (B-09l review)", () => {
  /** Realm 0's hero stands in a Human province of tax 5 that realm 1 (at war with it) holds, not its home; a hero of realm
   *  1 stands there too, leading `troops` companies. The order the hero's realm gives him there. */
  function theOrderThere(troops: number) {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.own(b.X, 0);
    const theRivals = b.must(b.ring1[2], 'a neighbour');
    b.own(theRivals, 1);
    Object.assign(theRivals, { race: 'Human', tax: 5, armyTypes: [] });
    const realm = b.must(b.G.players[0], 'realm 0');
    Object.assign(realm, { alignment: 'Neutral', homeProvinceId: b.X.id, gold: 400 });
    Object.assign(b.must(b.G.players[1], 'realm 1'), { alignment: 'Good' });
    const hero = b.hero({ player: 0, at: theRivals });
    b.hero({ player: 1, at: theRivals, troops });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    G.turnOrders = {};
    const input = b.must(theInputsOfTheComputerRealms(G, new Set([0])).get(0), 'the input of realm 0');
    return botSignaturePre(input, hero as never, theRivals, botLedger(input))?.action;
  }
  test('a lone hero of the holder stops nothing: the pact is made', () => {
    expect(theOrderThere(0)).toBe(PACT);
  });
  test("a host of the holder's standing there, as its view shows it: no pact", () => {
    expect(theOrderThere(3)).not.toBe(PACT);
  });
});

describe("a Neutral computer realm buys an ally's land only when no unclaimed land is in reach (R-395)", () => {
  /** Realm 0, Neutral, holds the middle province (its home) where its lone hero stands, allied to realm 1 (Good), which
   *  holds a Human province of tax 6 beside it, with `garrison` companies. Every province no realm holds, in the ring and
   *  beyond it, is beasts' country, but for one Dwarven province of tax 3 beside him when `unclaimed`. The hero's orders
   *  from the march. */
  function theOrdersOfTheHero(opts: { unclaimed: boolean; garrison?: number; gold?: number }) {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.allied };
    b.G.world.provinces
      .filter((p) => p.owner === 0)
      .forEach((p) => {
        b.own(p, null);
      });
    b.own(b.X, 0);
    b.X['race'] = 'Human';
    b.X['armyTypes'] = [];
    // no humanoid land the seed's world left unclaimed further off, which he could walk to and buy (B-50d)
    b.G.world.provinces.forEach((p) => {
      if (p.owner === null) Object.assign(p, { race: 'Primal:beast', armyTypes: [] });
    });
    b.ring1.forEach((p) => {
      Object.assign(p, { race: 'Primal:beast', tax: 4, armyTypes: [] });
    });
    const theAllys = b.must(b.ring1[2], 'a neighbour');
    b.own(theAllys, 1);
    Object.assign(theAllys, { race: 'Human', tax: 6 });
    theAllys.garrisonArmies = Array.from({ length: opts.garrison ?? 0 }, (_, n) => ({
      type: 'Men-at-Arms',
      quality: 'Regular',
      race: 'Human',
      unitName: `Watch of the Gate ${String(n)}`,
    }));
    const theFree = b.must(b.ring1[4], 'another neighbour');
    if (opts.unclaimed) Object.assign(theFree, { race: 'Dwarven', tax: 3 });
    const realm = b.must(b.G.players[0], 'realm 0');
    Object.assign(realm, { alignment: 'Neutral', homeProvinceId: b.X.id, gold: opts.gold ?? 400, _encountered: [1] });
    Object.assign(b.must(b.G.players[1], 'realm 1'), { alignment: 'Good', _encountered: [0] });
    const hero = b.hero({ player: 0, at: b.X });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    G.turnOrders = {};
    kcRng.seed(SEED);
    runBotMovement(theInputsOfTheComputerRealms(G, new Set([0])), {});
    const orders = (G.turnOrders[String(hero.id)] ?? []) as ({ action?: string; desc?: string } | null)[];
    return { orders, theAllys, theFree };
  }
  test("no unclaimed humanoid land beside him: he steps into his ally's ungarrisoned province and buys it", () => {
    const { orders, theAllys } = theOrdersOfTheHero({ unclaimed: false });
    expect(orders.slice(0, 2).map((o) => o?.action)).toEqual(['move', PACT]);
    expect(orders[1]?.desc).toContain(theAllys.name);
  });
  test("unclaimed humanoid land beside him, though poorer: he buys that, and leaves his ally's land alone", () => {
    const { orders, theFree } = theOrdersOfTheHero({ unclaimed: true });
    expect(orders.slice(0, 2).map((o) => o?.action)).toEqual(['move', PACT]);
    expect(orders[1]?.desc).toContain(theFree.name);
  });
  test('not when the treasury cannot pay the price of held land (3g a point of its tax)', () => {
    const { orders } = theOrdersOfTheHero({ unclaimed: false, gold: 17 });
    expect(orders.map((o) => o?.action)).not.toContain(PACT);
  });

  /** Realm 0's lone hero stands in a Human province of tax 5 that its ally, realm 1, holds with `garrison` companies
   *  (he stands there, so his realm's view lists them); with `unclaimed`, a Dwarven province no realm holds lies
   *  beside it. The order his realm gives him there. */
  function theOrderInTheAllysProvince(opts: { garrison: number; unclaimed: boolean }) {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.allied };
    b.own(b.X, 0);
    const theAllys = b.must(b.ring1[2], 'a neighbour');
    b.own(theAllys, 1);
    Object.assign(theAllys, { race: 'Human', tax: 5, armyTypes: [] });
    theAllys.garrisonArmies = Array.from({ length: opts.garrison }, (_, n) => ({
      type: 'Men-at-Arms',
      quality: 'Regular',
      race: 'Human',
      unitName: `Watch of the Gate ${String(n)}`,
    }));
    b.nbrs(theAllys)
      .filter((p) => p !== b.X)
      .forEach((p) => {
        b.own(p, null);
        Object.assign(p, { race: 'Primal:beast', tax: 4, armyTypes: [] });
      });
    if (opts.unclaimed)
      Object.assign(
        b.must(
          b.nbrs(theAllys).find((p) => p !== b.X && b.ring1.includes(p)),
          "a province beside it and beside the realm's own",
        ),
        { race: 'Dwarven', tax: 3 },
      );
    Object.assign(b.must(b.G.players[0], 'realm 0'), { alignment: 'Neutral', homeProvinceId: b.X.id, gold: 400 });
    Object.assign(b.must(b.G.players[1], 'realm 1'), { alignment: 'Good' });
    const hero = b.hero({ player: 0, at: theAllys });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    G.turnOrders = {};
    const input = b.must(theInputsOfTheComputerRealms(G, new Set([0])).get(0), 'the input of realm 0');
    return botSignaturePre(input, hero as never, theAllys, botLedger(input))?.action;
  }
  test("standing in his ally's ungarrisoned province, no unclaimed land beside it: he buys it", () => {
    expect(theOrderInTheAllysProvince({ garrison: 0, unclaimed: false })).toBe(PACT);
  });
  test("not where his ally's companies hold the province, as his realm's view shows them", () => {
    expect(theOrderInTheAllysProvince({ garrison: 2, unclaimed: false })).not.toBe(PACT);
  });
  test('not while unclaimed humanoid land he could buy lies beside it', () => {
    expect(theOrderInTheAllysProvince({ garrison: 0, unclaimed: true })).not.toBe(PACT);
  });
});
