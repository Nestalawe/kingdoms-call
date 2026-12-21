// B-50c: a computer realm keeps its wages under its taxes. Its court (botHeroCap) is four heroes, then one more for every
// three companies its heroes lead, whatever its land or its gold. It buys nothing that would leave this winter's wages
// unpaid, the new company's or hero's own wage among them: a hire costs its wage now and again in Early Winter. A hero
// sets out to hire a wanderer only with the gold for it. Where the wages would fall short all the same (land
// lost), its heroes disband its weakest companies by choice, as few as cover it, never in contact with an enemy, before
// the unpaid wages choose at random.
// Why: in seven played games computer realms hired heroes with nothing to lead, then lost their best companies unpaid.
// Level 1 (unit): the court, the ledger, the hire, the march and the economy called directly on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: each reads the realm's view and its books.
import { describe, expect, test } from 'vitest';
import { aBotBoard, type BotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { runBotEconomy } from '../../src/engine/bots/economy.ts';
import { runBotMovement } from '../../src/engine/bots/movement.ts';
import { botCanAfford, botHeroCap, botHireOrder, botLedger, botSpend } from '../../src/engine/bots/strategy.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** Realm 0 (Good, Dwarven) holds the middle province, its capital, of the tax given, which raises no company; no other
 *  land. It is at peace with realm 1, the one realm it has met. The capital's people are Human, not the realm's own: a
 *  capital of its realm's race is given every troop kind of that race before the turn (backfillHomeRosters), and the
 *  king would spend the gold on companies. */
function stage(opts: { gold: number; tax: number }) {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.neutral };
  b.G.world.provinces
    .filter((p) => p.owner === 0)
    .forEach((p) => {
      b.own(p, null);
    });
  b.own(b.X, 0);
  Object.assign(b.X, { race: 'Human', tax: opts.tax, armyTypes: [] });
  Object.assign(b.must(b.G.players[0], 'realm 0'), {
    alignment: 'Good',
    race: 'Dwarven',
    homeProvinceId: b.X.id,
    gold: opts.gold,
    _encountered: [1],
  });
  return b;
}
/** The computer realms' inputs, the world kept as the last turn ended, and the world's orders empty. */
function theInputsOf(b: BotBoard) {
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  G.turnOrders = {};
  kcRng.seed(SEED);
  const inputs = theInputsOfTheComputerRealms(G, new Set([0]));
  return { G, inputs, input: b.must(inputs.get(0), 'the input of realm 0') };
}
const theOrders = (G: { turnOrders: unknown }, id: number) =>
  ((G.turnOrders as Record<string, unknown>)[String(id)] ?? []) as ({ action?: string; target?: string } | null)[];

describe('the court: four heroes, then one for every three companies its heroes lead', () => {
  test.for([
    [0, 10, 4],
    [2, 10, 4],
    [3, 10, 5],
    [7, 10, 6],
    [0, 500, 4],
  ] as const)('%i companies and %i gold: %i heroes', ([troops, gold, heroes]) => {
    const b = stage({ gold, tax: 10 });
    b.hero({ player: 0, at: b.X, king: true, troops });
    expect(botHeroCap(theInputsOf(b).input)).toBe(heroes);
  });
});

describe("it buys nothing that would leave this winter's wages unpaid", () => {
  test('the gold left over the wages bounds what it may buy, the new wage counted', () => {
    const b = stage({ gold: 30, tax: 1 });
    b.hero({ player: 0, at: b.X, king: true, troops: 10 });
    const L = botLedger(theInputsOf(b).input);
    L.upkeepCap = 1000; // the wage ceiling set aside: the gold alone decides
    let bought = 0;
    while (botCanAfford(L, 2) && bought < 50) {
      botSpend(L, 2);
      bought++;
    }
    // 30 gold and 1 of tax, less the host's wages, less each company's price and its wage, still leaves a coin
    const wages = L.upkeep;
    expect(31 - wages - 2 * bought).toBeGreaterThanOrEqual(1);
  });
  const theHire = (gold: number) => {
    const b = stage({ gold, tax: 0 });
    const hero = b.hero({ player: 0, at: b.X });
    b.hero({ player: null, at: b.X, skills: {} });
    const { input } = theInputsOf(b);
    const wage = b.must(input.view().provinces[b.X.id]?.wanderersItCouldHire[0]?.hireWage, "the wanderer's wage");
    return { order: botHireOrder(input, hero as never, botLedger(input)), wage };
  };
  test('a wanderer is hired with the gold for him now and for his first winter, and not with less', () => {
    const { wage } = theHire(100);
    expect(theHire(100).order?.action).toBe('hire');
    expect(theHire(2 * wage).order, 'the winter would take the last coin').toBe(null);
  });
  test('a hero sets out to hire a wanderer only with the gold for him', () => {
    const theMarch = (gold: number) => {
      const b = stage({ gold, tax: 0 });
      const next = b.must(b.ring1[0], 'a neighbour');
      b.own(next, 0); // its own land, so it sees who stands there
      Object.assign(next, { tax: 0, armyTypes: [] });
      b.hero({ player: 0, at: b.X, king: true, troops: 2 });
      const hero = b.hero({ player: 0, at: b.X, skills: { diplomacy: 1 } });
      b.hero({ player: null, at: next, skills: {} });
      const { G, inputs } = theInputsOf(b);
      runBotMovement(inputs, {});
      return theOrders(G, hero.id).map((o) => o?.action);
    };
    expect(theMarch(100)).toContain('hire');
    expect(theMarch(1)).not.toContain('hire');
  });
});

describe('where the wages would fall short, its weakest companies go by choice', () => {
  /** The king leads ten companies of Men-at-Arms and, named "The Raw", one Green one; the orders the economy gives him. */
  function theEconomysOrders(opts: { gold: number; enemy?: boolean }) {
    const b = stage({ gold: opts.gold, tax: 1 });
    if (opts.enemy) b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
    const king = b.hero({ player: 0, at: b.X, king: true, troops: 10 });
    king.armies.push({ type: 'Men-at-Arms', quality: 'Green', race: 'Human', unitName: 'The Raw' });
    if (opts.enemy) b.hero({ player: 1, at: b.must(b.ring1[0], 'a neighbour'), troops: 3 });
    const { G, inputs, input } = theInputsOf(b);
    const short = botLedger(input).upkeep - opts.gold - 1;
    runBotEconomy(inputs);
    return { disbands: theOrders(G, king.id).filter((o) => o?.action === 'disband_army'), short };
  }
  test('the weakest first, as few as cover the shortfall', () => {
    const enough = theEconomysOrders({ gold: 500 });
    expect(enough.disbands).toEqual([]);
    const aCoinShort = theEconomysOrders({ gold: enough.short + 500 - 1 });
    expect(aCoinShort.short).toBe(1);
    expect(aCoinShort.disbands.map((o) => o?.target)).toEqual(['The Raw']);
  });
  test('none while an enemy host stands beside him', () => {
    const { short } = theEconomysOrders({ gold: 0, enemy: true });
    expect(short).toBeGreaterThan(0);
    expect(theEconomysOrders({ gold: 0, enemy: true }).disbands).toEqual([]);
  });
});
