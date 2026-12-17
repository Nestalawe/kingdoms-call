// A computer realm's creed orders that cost gold (Blight the Land, Grow the Wild, the Rites of Awakening and
// Supplanting, Bind the Bones, Trade Pact) weigh their price against one figure: the gold it may spend, less what the
// year's wages take beyond the year's taxes. Before, all but Trade Pact took the whole year's wages off the chest, so a
// realm whose taxes paid its host read as broke and never gave them.
// Level 1 (unit): the figure on a ledger's plain values, and the realm's signature order (botSignaturePre) called
// directly on the middle of a bot world (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: the
// order reads the realm's view of the province its hero stands in, and its ledger.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_ALIGNMENT_ORDERS } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { botSignaturePre, theGoldACreedOrderMaySpend } from '../../src/engine/bots/missions.ts';
import { botLedger } from '../../src/engine/bots/strategy.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

describe('the gold a creed order may spend', () => {
  test("the year's taxes pay the year's wages: the whole of the gold it may spend", () => {
    expect(theGoldACreedOrderMaySpend({ budget: 40, income: 60, upkeep: 50 })).toBe(40);
  });
  test("the year's wages run beyond the year's taxes: the gold it may spend, less the shortfall", () => {
    expect(theGoldACreedOrderMaySpend({ budget: 40, income: 30, upkeep: 50 })).toBe(20);
  });
  test('a chest the wages empty: nothing, or less', () => {
    expect(theGoldACreedOrderMaySpend({ budget: 10, income: 0, upkeep: 50 })).toBeLessThan(0);
  });
});

/** Realm 0, of the alignment given, holds the middle province (its home) and a Human province of plain beside it, tax
 *  3, where its hero stands. With `wages`, it also holds six rich provinces and a host of 12 companies: the chest alone
 *  could not pay their year's wages, the year's taxes can. The order the realm gives the hero there. */
function theOrderOfTheHero(opts: { alignment: string; gold: number; wages: boolean; skills?: Record<string, number> }) {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.G.world.provinces
    .filter((p) => p.owner === 0)
    .forEach((p) => {
      b.own(p, null);
    });
  b.own(b.X, 0);
  const theField = b.must(b.ring1[2], 'a neighbour');
  b.own(theField, 0);
  Object.assign(theField, { race: 'Human', tax: 3, terrain: 'plain', armyTypes: [], features: [] });
  const realm = b.must(b.G.players[0], 'realm 0');
  Object.assign(realm, { alignment: opts.alignment, homeProvinceId: b.X.id, gold: opts.gold });
  // a host of three and an enemy's land two steps off: where a Druidic hero grows the wild (B-50p, R-422)
  const hero = b.hero({ player: 0, at: theField, troops: 3, ...(opts.skills ? { skills: opts.skills } : {}) });
  if (opts.wages) {
    b.ring2.slice(0, 6).forEach((p) => {
      b.own(p, 0);
      Object.assign(p, { race: 'Human', tax: 10, armyTypes: [] });
    });
    b.hero({ player: 0, at: b.must(b.ring2[0], 'a province two steps off'), troops: 12 });
  }
  b.G.relations = { '0-1': 'enemy' };
  b.own(
    b.must(
      b.nbrs(theField).find((p) => b.ring2.includes(p)),
      "a province beside the hero's",
    ),
    1,
  );
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  G.turnOrders = {};
  const input = b.must(theInputsOfTheComputerRealms(G, new Set([0])).get(0), 'the input of realm 0');
  const L = botLedger(input);
  return { order: botSignaturePre(input, hero as never, theField, L)?.action, L };
}

describe("a computer realm gives its creed order when the year's taxes pay the year's wages, though the chest alone could not", () => {
  const BLIGHT = THE_ALIGNMENT_ORDERS['blight-the-land'].key;
  const GROW = THE_ALIGNMENT_ORDERS['grow-the-wild'].key;
  const theDruid = { melee: 1, druid: 9 };

  test("the case is the one meant: the year's wages are more than the gold it may spend, and the taxes more than the wages", () => {
    const { L } = theOrderOfTheHero({ alignment: 'Undead', gold: 40, wages: true });
    expect(L.upkeep).toBeGreaterThan(L.budget);
    expect(L.income).toBeGreaterThanOrEqual(L.upkeep);
    expect(L.budget).toBeGreaterThanOrEqual(THE_ALIGNMENT_ORDERS['blight-the-land'].theNumbers.thePrice.value);
  });
  test('an Undead hero blights the land', () => {
    expect(theOrderOfTheHero({ alignment: 'Undead', gold: 40, wages: true }).order).toBe(BLIGHT);
  });
  test('a Druidic hero grows the wild', () => {
    expect(theOrderOfTheHero({ alignment: 'Druidic', gold: 40, wages: true, skills: theDruid }).order).toBe(GROW);
  });
  test('not when the chest holds nothing to spend', () => {
    expect(theOrderOfTheHero({ alignment: 'Undead', gold: 0, wages: true }).order).not.toBe(BLIGHT);
    expect(theOrderOfTheHero({ alignment: 'Druidic', gold: 0, wages: true, skills: theDruid }).order).not.toBe(GROW);
  });
});
