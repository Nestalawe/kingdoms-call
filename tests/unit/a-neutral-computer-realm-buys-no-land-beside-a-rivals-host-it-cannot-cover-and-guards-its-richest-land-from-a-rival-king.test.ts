// B-50f (the maintainer's answers of 16 December 2026): cover what it buys. A Neutral computer realm makes no Trade Pact
// for land a rival's host stands beside, unless a host of its own can reach it this turn. A rival is a realm at war with
// it, or one whose creed wars without warning and that is no ally. While a rival king's host is within two provinces of
// its land, one host of its own goes to the richest of that land and Defends.
// Level 1 (unit): the march (runBotMovement) called directly on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: both choices read the rivals the realm's
// view shows, its map and its heroes' places.
import { describe, expect, test } from 'vitest';
import { aBotBoard, type Province } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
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
const { atWar, neutral, allied } = THE_STATES_TWO_REALMS_STAND_IN;

/** Realm 0, Neutral, holds the middle province, its capital, garrisoned; all else is land of beasts no realm holds,
 *  which no pact buys. Realm 1 has met it, of the creed given, and stands with it as given. */
function stage(creed = 'Good', theyStandAs: string = atWar) {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.G.relations = { '0-1': theyStandAs };
  b.G.world.provinces.forEach((p) => {
    if (p.owner === 0) b.own(p, null);
    if (p.owner === null) Object.assign(p, { race: 'Primal:beast', armyTypes: [] });
  });
  b.own(b.X, 0);
  Object.assign(b.X, { race: 'Human', tax: 24, armyTypes: [] });
  b.X.garrisonArmies = ['The Gate', 'The Wall'].map((unitName) => ({
    type: 'Men-at-Arms',
    quality: 'Average',
    race: 'Human',
    unitName,
  }));
  Object.assign(b.must(b.G.players[0], 'realm 0'), {
    alignment: 'Neutral',
    homeProvinceId: b.X.id,
    gold: 60,
    _encountered: [1],
  });
  Object.assign(b.must(b.G.players[1], 'realm 1'), { alignment: creed, _encountered: [0] });
  const beyond = (p: Province) =>
    b.must(
      b.ring2.find((q) => b.nbrs(p).includes(q)),
      'a province beyond',
    );
  return { b, beyond };
}
function theOrders({ b }: ReturnType<typeof stage>) {
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  G.turnOrders = {};
  kcRng.seed(SEED);
  runBotMovement(theInputsOfTheComputerRealms(G, new Set([0])), {});
  return (id: number) => (G.turnOrders[String(id)] ?? []) as ({ action?: string; desc?: string } | null)[];
}

describe('land beside a rival host', () => {
  /** The one province for sale lies beside the capital; a host of realm 1 stands beyond it, and the hero who would buy
   *  it at the capital, with another of his realm in sight of the host. */
  const isItBought = (opts: { creed?: string; theyStandAs?: string; ownHost?: boolean; troops?: number }) => {
    const s = stage(opts.creed, opts.theyStandAs);
    const { b } = s;
    const land = b.must(b.ring1[2], 'a neighbour');
    Object.assign(land, { race: 'Human', tax: 4 });
    const theirs = s.beyond(land);
    b.hero({ player: 1, at: theirs, troops: opts.troops ?? 3 });
    const watcher = b.hero({ player: 0, at: theirs });
    const lone = b.hero({ player: 0, at: b.X });
    if (opts.ownHost) b.hero({ player: 0, at: b.X, troops: 2 });
    const orders = theOrders(s);
    return [watcher, lone].some((c) => orders(c.id).some((o) => o?.action === PACT));
  };
  test('no pact while a host at war with it stands beside the land and none of its own can come', () => {
    expect(isItBought({})).toBe(false);
  });
  test('a pact when a host of its own can reach the land this turn', () => {
    expect(isItBought({ ownHost: true })).toBe(true);
  });
  test('a lone hero of a rival bars nothing', () => {
    expect(isItBought({ troops: 0 })).toBe(true);
  });
  test('an Evil or Undead realm at peace bars it as one at war does; a Good one, or an ally, does not', () => {
    expect(isItBought({ creed: 'Evil', theyStandAs: neutral })).toBe(false);
    expect(isItBought({ creed: 'Undead', theyStandAs: neutral })).toBe(false);
    expect(isItBought({ creed: 'Good', theyStandAs: neutral })).toBe(true);
    expect(isItBought({ creed: 'Evil', theyStandAs: allied })).toBe(true);
  });
});

describe('its land near a rival king', () => {
  /** Realm 0 holds two more provinces beside its capital, side by side, of tax 2 and 7; a hero of realm 1 leads `troops`
   *  companies, too many to attack, beside them both. What the host at the capital is ordered. */
  const theHost = (opts: { king: boolean; troops: number }) => {
    const s = stage('Evil', neutral);
    const { b } = s;
    const rich = b.must(b.ring1[2], 'a neighbour');
    const poor = b.must(
      b.ring1.find((p) => p !== rich && b.nbrs(rich).includes(p)),
      'its neighbour',
    );
    [poor, rich].forEach((p, i) => {
      b.own(p, 0);
      Object.assign(p, { race: 'Human', tax: i ? 7 : 2, armyTypes: [] });
    });
    const theirs = b.must(
      b.ring2.find((q) => b.nbrs(rich).includes(q) && b.nbrs(poor).includes(q)),
      'a province beside both',
    );
    b.hero({ player: 1, at: theirs, troops: opts.troops, king: opts.king });
    b.hero({ player: 0, at: theirs });
    const host = b.hero({ player: 0, at: b.X, troops: 2 });
    return { orders: theOrders(s)(host.id), rich };
  };
  test('the host marches to the richest and Defends there', () => {
    const { orders, rich } = theHost({ king: true, troops: 12 });
    expect(orders.slice(0, 2).map((o) => o?.action)).toEqual(['move', 'defend']);
    expect(orders[0]?.desc).toBe(`Take post at ${rich.name}`);
  });
  test('not for a host no king leads, nor a king with no host', () => {
    for (const opts of [
      { king: false, troops: 12 },
      { king: true, troops: 0 },
    ])
      expect(theHost(opts).orders[0]?.desc, JSON.stringify(opts)).not.toContain('Take post');
  });
});
