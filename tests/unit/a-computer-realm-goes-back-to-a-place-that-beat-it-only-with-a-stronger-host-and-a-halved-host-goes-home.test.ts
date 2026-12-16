// B-50g (A4, the maintainer's answers of 17 December 2026): a computer realm learns from its last battle. Whoever beat its
// host counts, for the next turn, as at least as strong as the host they beat, so it goes back there only with a stronger
// one; the turn after, or once the land has changed hands, it judges them by what it sees again. A host that lost half
// its companies in the turn goes to the nearest land of its own that raises companies, raises them there for one turn, and
// is free again; the king's stays to answer a threat to the capital.
// Why: in four of seven played games a computer realm attacked a defender that had just beaten it, two or three times over.
// Level 1 (unit): the estimate and the march called directly on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts), the last turn's battle written on the realm's record;
// and the note itself, from creditBattle. Not lower: who marches shows only in the orders the march writes.
import { describe, expect, test } from 'vitest';
import { aBotBoard, type BotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { runBotMovement } from '../../src/engine/bots/movement.ts';
import { BOT_HEX_DIRS, botBattleForce, botTargetDefence } from '../../src/engine/bots/intel.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { creditBattle } from '../../src/engine/titles/title-holders-and-battle-merit.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const TURN = 12;
type Orders = ({ action?: string; target?: string } | null)[];

/** Realm 0 (Good, at peace) holds the middle province, which raises nothing, and, two steps off, its capital, which raises
 *  Men-at-Arms. Beside the middle lies the Ford, nobody's, held by two companies. */
function stage() {
  const b = aBotBoard(SEED);
  b.G.turn = TURN;
  b.G.relations = {};
  b.G.world.provinces
    .filter((p) => p.owner === 0)
    .forEach((p) => {
      b.own(p, null);
    });
  const theFord = b.must(b.ring1[0], 'the Ford');
  const theWay = b.must(b.ring1[3], 'the way home');
  const home = b.must(
    b.ring2.find((p) => b.nbrs(p).includes(theWay) && !b.nbrs(p).includes(theFord)),
    'the capital',
  );
  [b.X, theWay, home].forEach((p) => {
    b.own(p, 0);
    Object.assign(p, { race: 'Human', tax: 4, armyTypes: [] });
  });
  home['armyTypes'] = ['Men-at-Arms'];
  Object.assign(b.must(b.G.players[0], 'realm 0'), {
    alignment: 'Good',
    race: 'Human',
    homeProvinceId: home.id,
    gold: 60,
    _encountered: [],
  });
  theFord.neutralDefenders = ['The Reeds', 'The Bank'].map((unitName) => ({
    type: 'Men-at-Arms',
    quality: 'Green',
    race: 'Human',
    unitName,
  }));
  Object.assign(theFord, { npcArmies: 2, race: 'Human', tax: 4 });
  return { ...b, theFord, theWay, home };
}
type Stage = ReturnType<typeof stage>;
/** The battle a hero of realm 0 led at the Ford `ago` turns ago, with `n` companies, `l` of them lost. */
const aDefeat = (b: Stage, hero: number, n: number, l: number, opts: { ago?: number; won?: boolean } = {}) => {
  b.must(b.G.players[0], 'realm 0')['_theBattlesItsHeroesLed'] = [
    { t: TURN - (opts.ago ?? 1), p: b.theFord.id, o: null, h: hero, a: 1, w: opts.won ? 1 : 0, n, l, s: n * 4 },
  ];
};
function theInputsOf(b: BotBoard) {
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  G.turnOrders = {};
  kcRng.seed(SEED);
  return { G, inputs: theInputsOfTheComputerRealms(G, new Set([0])) };
}
function theMarch(b: BotBoard, id: number): Orders {
  const { G, inputs } = theInputsOf(b);
  runBotMovement(inputs, {});
  return (G.turnOrders[String(id)] ?? []);
}
const theDirections = (b: Stage, from: BotBoard['X'], to: BotBoard['X']) => BOT_HEX_DIRS[b.nbrs(from).indexOf(to)];

/** The provinces a plan walks through from the middle one. */
const thePlacesOf = (b: Stage, orders: Orders): number[] => {
  let at = b.X;
  return orders.flatMap((o) => {
    if (o?.action !== 'move') return [];
    at = b.must(b.nbrs(at)[BOT_HEX_DIRS.indexOf(String(o.target).slice(4))], 'a step on the map');
    return [at.id];
  });
};

describe('the defenders who beat its host', () => {
  /** What it reckons the Ford's defence at, and the force of the five companies that march there now. */
  const theReckoning = (opts: { n?: number; ago?: number; won?: boolean; taken?: boolean; noNote?: boolean } = {}) => {
    const b = stage();
    const hero = b.hero({ player: 0, at: b.X, troops: 5 });
    if (!opts.noNote) aDefeat(b, hero.id, opts.n ?? 5, 0, opts);
    if (opts.taken) b.own(b.theFord, 0);
    const input = b.must(theInputsOf(b).inputs.get(0), 'the input of realm 0');
    return {
      defence: botTargetDefence(input, b.theFord),
      force: botBattleForce(input, hero, null, 'plain', undefined),
    };
  };
  test('count for the next turn as at least as strong as the host they beat', () => {
    const { defence, force } = theReckoning();
    expect(defence).toBeCloseTo(force, 6);
    expect(theReckoning({ noNote: true }).defence).toBeLessThan(force);
  });
  test('so a bigger host is what it takes: the seven that were beaten outweigh the five that are left', () => {
    const { defence, force } = theReckoning({ n: 7 });
    expect(defence).toBeGreaterThan(force);
  });
  test('but not the turn after, nor after a battle it won, nor once the land has changed hands', () => {
    const before = theReckoning({ noNote: true }).defence;
    expect(theReckoning({ ago: 2 }).defence).toBe(before);
    expect(theReckoning({ won: true }).defence).toBe(before);
    expect(theReckoning({ taken: true }).defence).toBeLessThan(theReckoning().defence);
  });
  test('a host attacks them, and does not go back with fewer than were beaten there', () => {
    const toTheFord = (n?: number) => {
      const b = stage();
      b.ring1
        .filter((p) => p !== b.theFord)
        .forEach((p) => {
          b.own(p, 0); // the Ford is the only land beside him left to take
        });
      const king = b.hero({ player: 0, at: b.X, king: true, troops: 5 });
      if (n) aDefeat(b, king.id, n, 1);
      return thePlacesOf(b, theMarch(b, king.id)).includes(b.theFord.id);
    };
    expect(toTheFord()).toBe(true);
    expect(toTheFord(6)).toBe(false);
  });
});

describe('a host that lost half its companies', () => {
  const steps = (orders: Orders) => orders.filter((o) => o?.action === 'move').map((o) => o?.target);
  test('goes to the nearest land of its own that raises companies, and attacks nobody', () => {
    const b = stage();
    const king = b.hero({ player: 0, at: b.X, king: true, troops: 3 });
    aDefeat(b, king.id, 6, 3);
    const way = steps(theMarch(b, king.id));
    expect(way[0]).toBe('dir:' + String(theDirections(b, b.X, b.theWay)));
    expect(king['_botGoesHomeToRaiseCompanies']).toBe(true);
  });
  test('goes home after a battle it won, too, and keeps on its way the turn after', () => {
    const won = stage();
    const king = won.hero({ player: 0, at: won.X, king: true, troops: 3 });
    aDefeat(won, king.id, 6, 3, { won: true });
    expect(steps(theMarch(won, king.id))[0]).toBe('dir:' + String(theDirections(won, won.X, won.theWay)));
    const later = stage();
    const hero = later.hero({ player: 0, at: later.X, king: true, troops: 3 });
    hero['_botGoesHomeToRaiseCompanies'] = true;
    expect(steps(theMarch(later, hero.id))[0]).toBe('dir:' + String(theDirections(later, later.X, later.theWay)));
  });
  test('raises companies there for a turn, and is free again', () => {
    const b = stage();
    const king = b.hero({ player: 0, at: b.home, king: true, troops: 3 });
    king['_botGoesHomeToRaiseCompanies'] = true;
    const orders = theMarch(b, king.id);
    expect(orders.map((o) => o?.action)).toContain('recruit');
    expect(steps(orders)).toEqual([]);
    expect(king['_botGoesHomeToRaiseCompanies']).toBeUndefined();
  });
  test('one that lost less than half is free', () => {
    const b = stage();
    const king = b.hero({ player: 0, at: b.X, king: true, troops: 4 });
    aDefeat(b, king.id, 6, 2);
    theMarch(b, king.id);
    expect(king['_botGoesHomeToRaiseCompanies']).toBeUndefined();
  });
  test("the king's stays to answer a threat to the capital", () => {
    const b = stage();
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
    b.must(b.G.players[0], 'realm 0')['_encountered'] = [1];
    const king = b.hero({ player: 0, at: b.X, king: true, troops: 3 });
    b.hero({ player: 1, at: b.theWay, troops: 3 });
    aDefeat(b, king.id, 6, 3);
    theMarch(b, king.id);
    expect(king['_botGoesHomeToRaiseCompanies']).toBeUndefined();
  });
});

describe("the note each commander's realm keeps of the battles he led this turn", () => {
  test('both sides, as the battle began; the turn before is dropped', () => {
    const b = stage();
    const [attacker, defender] = [b.hero({ player: 0, at: b.X }), b.hero({ player: 1, at: b.theFord })];
    b.own(b.theFord, 1);
    aDefeat(b, attacker.id, 9, 9);
    const G = b.state();
    creditBattle(
      { G } as never,
      attacker as never,
      defender as never,
      {
        won: false,
        atkLost: 3,
        defLost: 1,
        theAttackersSide: { companies: 5, left: 2, strength: 21 },
        theDefendersSide: { companies: 4, left: 3, strength: 30 },
      },
      b.theFord as never,
    );
    const theNote = { t: TURN, p: b.theFord.id, o: 1 };
    expect(G.players[0]?._theBattlesItsHeroesLed).toEqual([
      { ...theNote, h: attacker.id, a: 1, w: 0, n: 5, l: 3, s: 21 },
    ]);
    expect(G.players[1]?._theBattlesItsHeroesLed).toEqual([
      { ...theNote, h: defender.id, a: 0, w: 1, n: 4, l: 1, s: 30 },
    ]);
  });
});
