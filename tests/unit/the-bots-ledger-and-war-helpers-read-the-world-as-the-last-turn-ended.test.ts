// A computer realm's ledger and its war helpers read its own books, land and heroes from its view of the world as the
// last turn ended (B-17bl, R-043): its chest and its income (botLedger), whether a met rival has fallen (botAtWar), how
// many land provinces it holds (botLandCount), its own strength (botOwnPower) and whether it still has free land on its
// border (botStillExpanding). Each case keeps the world as the turn does, then changes the world as it stands, and asks
// again: an answer that follows the change is a read still on the saved game.
// Level 1 (unit): each helper called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: the helpers read a whole world and the
// realm's view of it.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botAtWar, botLandCount, botLedger, botTaxIncome } from '../../src/engine/bots/strategy.ts';
import { botOwnPower, botStillExpanding } from '../../src/engine/bots/war.ts';
import { runBotEconomy } from '../../src/engine/bots/economy.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** Realm 0 (a computer realm) holds the middle province and its first ring, with a king and a hero leading a host;
 *  it has met realms 1 and 2. */
function stage() {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.G.relations = {};
  [b.X, ...b.ring1].forEach((p) => {
    b.own(p, 0);
    p.tax = 3;
  });
  b.hero({ player: 0, at: b.X, king: true });
  b.hero({ player: 0, at: b.X, troops: 3 });
  [1, 2].forEach((pi, k) => b.hero({ player: pi, at: b.must(b.ring2[k], 'a province'), king: true }));
  const realm = (pi: number) => b.must(b.G.players[pi], 'realm ' + String(pi));
  realm(0)['_encountered'] = [1, 2];
  realm(0)['gold'] = 120;
  return { b, realm };
}

/** The world as the turn keeps it, then the saved game itself. */
function keptThen(b: ReturnType<typeof aBotBoard>) {
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  return G;
}

/** Every province of realm 0's lost to nobody, after the last turn ended. */
function itLosesItsLand(b: ReturnType<typeof aBotBoard>, G: ReturnType<typeof keptThen>) {
  G.world.provinces
    .filter((p) => p.owner === 0)
    .forEach((p) => {
      b.own(p, null);
    });
}

describe("a computer realm's ledger and war helpers read the world as the last turn ended", () => {
  test('its chest and its income in the ledger as its view shows them', () => {
    const { b, realm } = stage();
    const G = keptThen(b);
    const land = botLandCount(G, 0);
    const income = botTaxIncome(G, 0);
    expect(land).toBeGreaterThan(0);
    expect(income).toBeGreaterThan(0);
    // after the last turn ended: the chest emptied and the land lost
    realm(0)['gold'] = 0;
    itLosesItsLand(b, G);
    const L = botLedger(G, 0);
    expect(L.diag?.gold, 'the chest').toBe(120);
    expect(L.income, 'the income').toBe(income);
    expect(botLandCount(G, 0), 'its land provinces').toBe(land);
  });

  test('a met rival at war is not beaten while its Diplomacy card shows him standing', () => {
    const { b, realm } = stage();
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
    const G = keptThen(b);
    // after the last turn ended: realm 1 beaten
    realm(1)['_eliminated'] = true;
    expect(botAtWar(G, 0)).toBe(true);
  });

  test('its own strength and its free border land as its view shows them', () => {
    const { b } = stage();
    const G = keptThen(b);
    const power = botOwnPower(G, 0);
    const expanding = botStillExpanding(G, 0);
    expect(expanding).toBe(true);
    // after the last turn ended: its land lost, and its heroes fallen
    itLosesItsLand(b, G);
    G.characters.forEach((c) => {
      if (c.player === 0) c.alive = false;
    });
    expect(botOwnPower(G, 0), 'its own strength').toBe(power);
    expect(botStillExpanding(G, 0), 'its free border land').toBe(true);
  });

  test('its economy counts its heroes standing in a province its view shows as its own and that raises troops', () => {
    const { b } = stage();
    b.X['armyTypes'] = ['Shieldwall Levies', 'Yeoman Longbows'];
    const G = keptThen(b);
    // after the last turn ended: the middle province, where its two heroes stand, lost
    b.own(b.X, null);
    runBotEconomy(G, new Set([0]));
    expect(botLedger(G, 0).diag?.holdersInRecruit).toBe(2);
  });
});
