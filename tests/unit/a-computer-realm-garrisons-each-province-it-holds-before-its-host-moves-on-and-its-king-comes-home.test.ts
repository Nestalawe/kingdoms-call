// B-50a: a computer realm garrisons what it holds. Its target (botGarrisonTarget): two companies in the capital, three
// while an enemy host is near its land, two on holy ground, one in every other land province, none at sea or on land it
// doesn't hold. A host standing in a province short of its target raises the garrison before it recruits for itself and
// marches on, a slow host too (one province a turn). A hero who takes up a surplus leaves the whole target behind. The
// king's host comes home while a host at war with the realm stands within two provinces of the capital, one company or
// many, though the capital would hold without him; he strikes it instead where he can win.
// Why: in seven played games the computer realms lost land they had left empty, more than in any other way.
// Level 1 (unit): the target, the pick-up and the march (runBotMovement) called directly on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: each choice reads the realm's view of its
// provinces and of the hosts round them.
import { describe, expect, test } from 'vitest';
import { aBotBoard, type BotBoard, type Province } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { runBotMovement } from '../../src/engine/bots/movement.ts';
import { botPickupOrder } from '../../src/engine/bots/missions.ts';
import { botGarrisonTarget } from '../../src/engine/bots/strategy.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

const companies = (n: number) =>
  Array.from({ length: n }, (_, k) => ({
    type: 'Human Garrison',
    quality: 'Average',
    race: 'Human',
    unitName: `Watch ${String(k)}`,
  }));

/** Realm 0 (Good) holds the middle province, its capital, and the ring round it, all Human land of tax 4; it is at war
 *  with realm 1, and has met no other. Nobody stands anywhere. */
function stage(gold = 40) {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
  b.G.world.provinces
    .filter((p) => p.owner === 0)
    .forEach((p) => {
      b.own(p, null);
    });
  [b.X, ...b.ring1].forEach((p) => {
    b.own(p, 0);
    Object.assign(p, { race: 'Human', tax: 4, armyTypes: ['Shieldwall Levies', 'Human Garrison'] });
  });
  Object.assign(b.must(b.G.players[0], 'realm 0'), {
    alignment: 'Good',
    homeProvinceId: b.X.id,
    gold,
    _encountered: [1],
  });
  return b;
}
/** Realm 0's input, the world kept as the last turn ended. */
function theInputOf(b: BotBoard) {
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  G.turnOrders = {};
  return b.must(theInputsOfTheComputerRealms(G, new Set([0])).get(0), 'the input of realm 0');
}
function theOrdersOf(b: BotBoard, id: number) {
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  G.turnOrders = {};
  kcRng.seed(SEED);
  runBotMovement(theInputsOfTheComputerRealms(G, new Set([0])), {});
  return (G.turnOrders[String(id)] ?? []) as ({ action?: string; target?: string; desc?: string } | null)[];
}
/** The province two steps from the capital and beside `p`. */
const beyond = (b: BotBoard, p: Province) =>
  b.must(
    b.ring2.find((q) => b.nbrs(p).includes(q)),
    'a province beyond',
  );

describe('how many companies a computer realm garrisons a province with', () => {
  test('two in the capital, two on holy ground, one in other land, none at sea or on land it does not hold', () => {
    const b = stage();
    const [holy, plain, sea, lost] = b.ring1.slice(0, 4).map((p) => b.must(p, 'a neighbour'));
    b.must(b.G.players[0], 'realm 0')['consecratedProvIds'] = [holy?.id];
    Object.assign(b.must(sea, 'the sea'), { terrain: 'sea' });
    b.own(b.must(lost, 'the lost land'), null);
    const input = theInputOf(b);
    const all = [b.X, holy, plain, sea, lost].map((p) => botGarrisonTarget(input, p));
    expect(all).toEqual([2, 2, 1, 0, 0]);
  });
  test('three in the capital while an enemy host stands beside its land; the rest as in peace', () => {
    const b = stage();
    const plain = b.must(b.ring1[0], 'a neighbour');
    b.hero({ player: 0, at: plain });
    b.hero({ player: 1, at: beyond(b, plain), troops: 3 });
    const input = theInputOf(b);
    expect([b.X, plain].map((p) => botGarrisonTarget(input, p))).toEqual([3, 1]);
  });
});

describe('a host garrisons the province it stands in before it recruits for itself and moves on', () => {
  const theOrders = (march: number) => {
    const b = stage(5); // gold for a company or two beyond the chest's reserve, not for both the host and the garrison
    const taken = b.must(b.ring1[0], 'a neighbour');
    const host = b.hero({ player: 0, at: taken, troops: 4, skills: { melee: 2, tactical: 2, march } });
    return theOrdersOf(b, host.id);
  };
  test('the garrison is the first company raised there', () => {
    const raised = theOrders(1).filter((o) => o?.action === 'recruit');
    expect(raised[0]?.target).toBe('Human Garrison|1,to:garrison');
  });
  test('a host that marches one province a turn too', () => {
    const raised = theOrders(0).filter((o) => o?.action === 'recruit');
    expect(raised.map((o) => o?.target)).toContain('Human Garrison|1,to:garrison');
  });
});

describe('a hero who takes up a surplus leaves the whole garrison behind', () => {
  test('of five companies in a threatened capital he takes two', () => {
    const b = stage();
    b.X.garrisonArmies = companies(5);
    const hero = b.hero({ player: 0, at: b.X });
    const plain = b.must(b.ring1[0], 'a neighbour');
    b.hero({ player: 0, at: plain });
    b.hero({ player: 1, at: beyond(b, plain), troops: 3 });
    const order = botPickupOrder(theInputOf(b), hero as never, b.X);
    expect(order?.target.split(',').length).toBe(2);
  });
});

describe("the king's host comes home while an enemy host stands within two provinces of the capital", () => {
  /** The king, with `his` companies, stands in a province beside the capital, which thirty companies hold; a host of realm 1
   *  of `theirs` stands two provinces from the capital, on the far side, seen by a hero of realm 0 beside it. */
  function theKingsOrders(his: number, theirs: number) {
    const b = stage();
    b.X.garrisonArmies = companies(30);
    const here = b.must(b.ring1[0], 'a neighbour');
    const far = b.must(
      b.ring1.find((p) => p !== here && !b.nbrs(here).includes(p)),
      'a neighbour on the far side',
    );
    const king = b.hero({ player: 0, at: here, king: true, troops: his });
    b.hero({ player: 0, at: far });
    if (theirs) b.hero({ player: 1, at: beyond(b, far), troops: theirs });
    return { orders: theOrdersOf(b, king.id), b, king };
  }
  const descs = (o: ReturnType<typeof theKingsOrders>['orders']) => o.map((x) => x?.desc ?? '').join('; ');
  test('though the capital would hold without him', () => {
    expect(descs(theKingsOrders(2, 12).orders)).toContain('Fall back to the capital');
  });
  test('a host of one company he can beat, he strikes', () => {
    expect(descs(theKingsOrders(6, 1).orders)).toContain('March on the invader');
  });
  test('with no enemy host near, he goes about his own business', () => {
    expect(descs(theKingsOrders(2, 0).orders)).not.toContain('Fall back to the capital');
  });
});
