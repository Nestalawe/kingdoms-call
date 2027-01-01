// R-411 (the maintainer's answers of 17 December 2026): a Neutral computer realm has word of a rival king
// before its host attacks him. With none, its king buys word by the Broker, or, where the Broker can't reach, a lone hero
// goes to spy (its admiral who leads no ships, where no other lone hero can), and the host Defends that turn; with word it attacks if it is strong enough, else it Defends on its own
// land. With no Broker and no lone hero in reach it attacks as any computer realm does. And the Broker buys word
// only from a province the order reaches (R-190), else the bots would pay for an order the turn refuses.
// Why: in 48 seeded games Neutral hosts attacked a rival king 63 times and won 20, at most 11 of them with word first.
// Level 1 (unit): the march (runBotMovement) called directly on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: the choice is the orders three heroes get
// together, from the realm's view, its notes and its ledger.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { runBotMovement } from '../../src/engine/bots/movement.ts';
import { BOT_CARRIER_TYPES, BOT_HEX_DIRS } from '../../src/engine/bots/intel.ts';
import { botSpyTarget } from '../../src/engine/bots/spellcraft.ts';
import { doItsBrokersReach } from '../../src/engine/bots/a-realm-with-brokers-has-word-of-a-rival-king-before-its-hosts-attack-him.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { THE_ALIGNMENT_ORDERS } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

/** A fleet a port raises. */
const THE_FLEET = [...BOT_CARRIER_TYPES][0] ?? '';
const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const TURN = 12;
const BROKER = THE_ALIGNMENT_ORDERS.broker.key;
type Orders = ({ action?: string; target?: string; desc?: string } | null | undefined)[];

interface Staged {
  creed?: string;
  /** The companies the rival king leads. */
  theirs?: number;
  /** Whether a spy or its brokers saw his province last turn. */
  word?: boolean;
  visited?: boolean;
  gold?: number;
  lone?: boolean;
  /** Whether open sea lies beside its capital, a port: sea worth taking, so that it names an admiral. Not given: as the
   *  seed's world has it. */
  coast?: boolean;
  /** Another lone hero at the capital, a worse spy and no sailor. */
  another?: boolean;
  kingIsThere?: boolean;
  /** No second host, the one that guards the realm's richest land near a rival king. */
  oneHost?: boolean;
  /** The host stands beside the Ford on land no realm holds. */
  abroad?: boolean;
  /** That land is of no humanoid people, so no Trade Pact buys it. */
  landNoneMayBuy?: boolean;
}
/** Realm 0 holds its capital, the middle province and all about it but one, the Ford, which realm 1 holds and where its king stood last
 *  turn. Its own king, alone, is at the capital; a hero of it leads eight companies in the middle province, beside the
 *  Ford; another host guards the richest of its land. */
function stage(opts: Staged = {}) {
  const b = aBotBoard(SEED);
  b.G.turn = TURN;
  b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
  const theFord = b.must(b.ring1[0], 'the Ford');
  const home = b.must(
    b.ring2.find((p) => !b.nbrs(p).some((q) => b.nbrs(theFord).includes(q) || q === theFord)),
    'a capital out of his reach',
  );
  b.G.world.provinces
    .filter((p) => p.owner === 0)
    .forEach((p) => {
      b.own(p, null);
    });
  [b.X, home, ...b.ring1].forEach((p) => {
    b.own(p, 0);
    Object.assign(p, { race: 'Human', tax: 4, armyTypes: [] });
  });
  b.own(theFord, 1);
  Object.assign(theFord, {
    visitedBy: opts.visited === false ? [] : [0],
    exploredBy: {},
    tax: 9,
  });
  Object.assign(b.must(b.G.players[0], 'realm 0'), {
    alignment: opts.creed ?? 'Neutral',
    homeProvinceId: home.id,
    gold: opts.gold ?? 40,
    _encountered: [1],
    _spiedProvincesThisTurn: opts.word ? [theFord.id] : [],
  });
  Object.assign(b.must(b.G.players[1], 'realm 1'), { alignment: 'Good', _encountered: [0] });
  if (opts.coast !== undefined) {
    const beyond = b.nbrs(home).filter((p) => p !== b.X && !b.ring1.includes(p) && !b.ring2.includes(p));
    beyond.forEach((p) => {
      b.own(p, null);
      Object.assign(p, { terrain: 'plain', features: [], garrisonArmies: [], neutralDefenders: [], npcArmies: 0 });
    });
    if (opts.coast) {
      b.must(beyond[0], 'a province beyond its capital').terrain = 'sea';
      home['armyTypes'] = [THE_FLEET];
    }
  }
  const king = b.hero({ player: 0, at: home, king: true });
  const abroad = b.must(
    b.ring1.find((p) => b.nbrs(theFord).includes(p)),
    'land beside the Ford',
  );
  if (opts.abroad) b.own(abroad, null);
  if (opts.landNoneMayBuy) abroad['race'] = null;
  const general = b.hero({ player: 0, at: opts.abroad ? abroad : b.X, troops: 8 });
  const theRichest = b.must(b.ring1[3], 'the land its guard stands on');
  if (!opts.oneHost) {
    theRichest.tax = 20;
    b.hero({ player: 0, at: theRichest, troops: 9 });
  }
  const lone = opts.lone ? b.hero({ player: 0, at: home, skills: { spy: 2, naval: 2 } }) : null;
  const another = opts.another ? b.hero({ player: 0, at: home, skills: { spy: 0 } }) : null;
  const rival = b.hero({ player: 1, at: theFord, king: opts.kingIsThere !== false, troops: opts.theirs ?? 2 });
  b.must(b.G.players[0], 'realm 0')['_botIntel'] = {
    heroes: {},
    generals: {
      [rival.id]: {
        turn: TURN - 1,
        provId: theFord.id,
        units: opts.theirs ?? 2,
        name: rival.name,
        player: 1,
        isKing: rival.isKing,
        strength: 4 * (opts.theirs ?? 2),
        skillsKnown: false,
      },
    },
  };
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  G.turnOrders = {};
  kcRng.seed(SEED);
  const inputs = theInputsOfTheComputerRealms(G, new Set([0]));
  const input = b.must(inputs.get(0), 'the input of realm 0');
  const orders = () => {
    runBotMovement(inputs, {});
    const of = (c: { id: number } | null): Orders => (c ? (G.turnOrders[String(c.id)] ?? []) : []);
    return { king: of(king), general: of(general), lone: of(lone), another: of(another) };
  };
  return { b, theFord, abroad, king, lone, input, orders };
}
const theWord = (s: ReturnType<typeof stage>, orders: Orders) =>
  orders.some((o) => o?.action === BROKER && o.target === `spy:${String(s.theFord.id)}`);
const marches = (orders: Orders) => orders.some((o) => o?.action === 'move');
const attacksTheFord = (s: ReturnType<typeof stage>, orders: Orders) =>
  orders.find((o) => o?.action === 'move')?.target ===
  'dir:' + String(BOT_HEX_DIRS[s.b.nbrs(s.b.X).indexOf(s.theFord)]);

describe('a rival king beside its host', () => {
  test('with no word of him its king buys word from his province, and the host Defends', () => {
    const s = stage();
    const { king, general } = s.orders();
    expect(theWord(s, king)).toBe(true);
    expect(marches(general)).toBe(false);
    expect(general.map((o) => o?.action)).toContain('defend');
  });
  test('with word of him the host attacks, when it is strong enough, though it is the only one to guard the land near him', () => {
    for (const oneHost of [false, true]) {
      const s = stage({ word: true, oneHost });
      expect(attacksTheFord(s, s.orders().general), String(oneHost)).toBe(true);
    }
  });
  test('told he is stronger, the host Defends where it stands, on its own land', () => {
    const s = stage({ word: true, theirs: 16 });
    const { general } = s.orders();
    expect(marches(general)).toBe(false);
    expect(general.map((o) => o?.action)).toContain('defend');
  });
  test('told so on land that is not its own, it goes to the nearest that is, and Defends there', () => {
    const s = stage({ word: true, theirs: 16, abroad: true, landNoneMayBuy: true });
    const { general } = s.orders();
    expect(general.slice(0, 2).map((o) => o?.action)).toEqual(['move', 'defend']);
    const to = s.b.nbrs(s.abroad)[BOT_HEX_DIRS.indexOf(String(general[0]?.target).slice('dir:'.length))];
    expect(to?.owner).toBe(0);
  });
  test('told so on land it has just bought by Trade Pact, it Defends there: the land is its own now', () => {
    const s = stage({ word: true, theirs: 16, abroad: true });
    const { general } = s.orders();
    expect(general.slice(0, 2).map((o) => o?.action)).toEqual(['trade_pact', 'defend']);
    expect(marches(general)).toBe(false);
  });
  test('with a fight it can win ahead, it buys the land it stands on and still marches to the fight', () => {
    const s = stage({ word: true, abroad: true });
    const { general } = s.orders();
    const whatFollows = general.slice(general.findIndex((o) => o?.action === 'trade_pact'));
    expect(whatFollows.slice(0, 2).map((o) => o?.action)).toEqual(['trade_pact', 'move']);
    const to = s.b.nbrs(s.abroad)[BOT_HEX_DIRS.indexOf(String(whatFollows[1]?.target).slice('dir:'.length))];
    expect(to?.id).toBe(s.theFord.id);
  });
  test('a host no king leads is attacked without word, and so is a king by a realm of another creed', () => {
    for (const opts of [{ kingIsThere: false }, { creed: 'Good' }]) {
      const s = stage(opts);
      expect(attacksTheFord(s, s.orders().general), JSON.stringify(opts)).toBe(true);
    }
  });
});

describe('a king its brokers give no word of', () => {
  test('a lone hero goes there to spy, and the host waits', () => {
    for (const opts of [{ visited: false }, { gold: 0 }]) {
      const s = stage({ ...opts, lone: true });
      const { king, general, lone } = s.orders();
      expect(theWord(s, king), JSON.stringify(opts)).toBe(false);
      expect(lone.map((o) => o?.action).slice(-1), JSON.stringify(opts)).toEqual(['spy']);
      expect(marches(lone), JSON.stringify(opts)).toBe(true);
      expect(marches(general), JSON.stringify(opts)).toBe(false);
    }
  });
  test('its admiral who leads no ships goes, where no other lone hero can', () => {
    const s = stage({ visited: false, lone: true, coast: true });
    const { general, lone } = s.orders();
    expect(s.lone?.['_botRole']).toBe('admiral');
    expect(lone.map((o) => o?.action).slice(-1)).toEqual(['spy']);
    expect(marches(lone)).toBe(true);
    expect(marches(general)).toBe(false);
  });
  test('another lone hero goes before its admiral, though the admiral is the better spy', () => {
    const s = stage({ visited: false, lone: true, another: true, coast: true });
    const { general, lone, another } = s.orders();
    expect(s.lone?.['_botRole']).toBe('admiral');
    expect(another.map((o) => o?.action).slice(-1)).toEqual(['spy']);
    expect(lone.map((o) => o?.action)).not.toContain('spy');
    expect(marches(general)).toBe(false);
  });
  test('with no lone hero either, the host attacks him as it would any other', () => {
    const s = stage({ visited: false });
    expect(attacksTheFord(s, s.orders().general)).toBe(true);
  });
});

test('the Broker looks for word only where the order reaches: its own land, or land visited or explored', () => {
  // no king stands at the Ford, the best target of all, which the realm's map shows and no hero of it has visited
  const s = stage({ visited: false, kingIsThere: false });
  const reached = (provId: number) => doItsBrokersReach(s.input, provId);
  expect([reached(s.theFord.id), reached(s.b.X.id)]).toEqual([false, true]);
  expect(botSpyTarget(s.input, s.king as never, 99)?.X.id).toBe(s.theFord.id);
  expect(botSpyTarget(s.input, s.king as never, 99, reached)?.X.id).not.toBe(s.theFord.id);
  expect(theWord(s, s.orders().king)).toBe(false);
  const visited = stage({ kingIsThere: false });
  expect(theWord(visited, visited.orders().king)).toBe(true);
});
