// A computer realm's ledger and its war helpers read its own books, land and heroes from its view of the world as the
// last turn ended (R-043): its chest and its income (botLedger; a Pagan realm's with the gold its woken ritual
// sites pay it), whether a met rival has fallen (botAtWar), how
// many land provinces it holds (botLandCount), its wage bill (botUpkeep), its own strength (botOwnPower), whether it
// still has free land on its border (botStillExpanding), a rival province on its border as a prize (botWarPrize), and
// where its economy raises troops (runBotEconomy), on a march's spare phase too. Each case keeps the world as the turn does, then changes the world as it stands, and asks
// again: an answer that follows the change is a read still on the saved game.
// Level 1 (unit): each helper called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: the helpers read a whole world and the
// realm's view of it.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botAtWar, botLandCount, botLedger, botRoles, botUpkeep } from '../../src/engine/bots/strategy.ts';
import { buildTurnReport } from '../../src/views/turn-report.ts';
import { theGoldARealmsWokenRitualSitesPayIt } from '../../src/engine/rules-on-plain-values/the-ritual-sites-a-pagan-realm-wakes-holds-and-may-use.ts';
import { botOwnPower, botStillExpanding, botWarPrize } from '../../src/engine/bots/war.ts';
import { runBotEconomy } from '../../src/engine/bots/economy.ts';
import { botTheNeighbourOnTheMap } from '../../src/engine/bots/intel.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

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
  b.X.garrisonArmies = [{ type: 'Men-at-Arms', quality: 'Average', race: 'Human', unitName: 'Men-at-Arms' }];
  b.hero({ player: 0, at: b.X, king: true });
  b.hero({ player: 0, at: b.X, troops: 3 });
  [1, 2].forEach((pi, k) => b.hero({ player: pi, at: b.must(b.ring2[k], 'a province'), king: true }));
  const realm = (pi: number) => b.must(b.G.players[pi], 'realm ' + String(pi));
  realm(0)['_encountered'] = [1, 2];
  realm(0)['gold'] = 120;
  // Dwarven and Neutral, whatever the seed dealt it: the kinds of troops it may raise, and so whether its economy
  // musters any, follow its race and its creed
  realm(0)['race'] = 'Dwarven';
  realm(0)['alignment'] = 'Neutral';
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
    const land = botLandCount(theInputAComputerRealmPlansFrom(G, 0));
    // its income: the gold its next Early Winter brings, as its report forecasts it as the last turn ended (KD-433)
    const income = buildTurnReport(playerView(G, 0)).kingdom.taxIncome;
    const wages = botUpkeep(theInputAComputerRealmPlansFrom(G, 0));
    expect(land).toBeGreaterThan(0);
    expect(income).toBeGreaterThan(0);
    // after the last turn ended: the chest emptied and the land lost
    realm(0)['gold'] = 0;
    itLosesItsLand(b, G);
    G.characters.forEach((c) => {
      if (c.player === 0) c.alive = false;
    });
    const L = botLedger(theInputAComputerRealmPlansFrom(G, 0));
    expect(L.diag?.gold, 'the chest').toBe(120);
    expect(L.income, 'the income').toBe(income);
    expect(botUpkeep(theInputAComputerRealmPlansFrom(G, 0)), 'the wage bill').toBe(wages);
    expect(botLandCount(theInputAComputerRealmPlansFrom(G, 0)), 'its land provinces').toBe(land);
  });

  test('a Pagan realm’s income counts the gold its woken ritual sites pay it, in its land or another’s (R-369)', () => {
    const { b, realm } = stage();
    realm(0)['alignment'] = 'Pagan';
    const aWokenSite = (name: string) => ({
      name,
      ritualSite: true,
      monster: null,
      discovered: true,
      discoveredBy: [0],
      cleared: false,
      treasure: 0,
      sacredTo: 0,
    });
    const elderHowe = b.must(b.ring2[0], 'a province');
    b.own(elderHowe, 1);
    Object.assign(b.X, { features: [aWokenSite('Circle of the Old Gods')] });
    Object.assign(elderHowe, { features: [aWokenSite('Blood Altar')] });
    const G = keptThen(b);
    const theSitesGold = theGoldARealmsWokenRitualSitesPayIt(G.world.provinces, 0).theGold;
    const theReport = buildTurnReport(playerView(G, 0)).kingdom;
    expect([theSitesGold, theReport.ritualSitesG, botLedger(theInputAComputerRealmPlansFrom(G, 0)).income]).toEqual([
      6,
      6,
      theReport.taxIncome,
    ]);
  });

  test('a met rival at war is not beaten while its Diplomacy card shows him standing', () => {
    const { b, realm } = stage();
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
    const G = keptThen(b);
    // after the last turn ended: realm 1 beaten
    realm(1)['_eliminated'] = true;
    expect(botAtWar(theInputAComputerRealmPlansFrom(G, 0))).toBe(true);
  });

  test('its own strength and its free border land as its view shows them', () => {
    const { b } = stage();
    const G = keptThen(b);
    const power = botOwnPower(theInputAComputerRealmPlansFrom(G, 0));
    const expanding = botStillExpanding(theInputAComputerRealmPlansFrom(G, 0));
    expect(expanding).toBe(true);
    // after the last turn ended: its land lost, and its heroes fallen
    itLosesItsLand(b, G);
    G.characters.forEach((c) => {
      if (c.player === 0) c.alive = false;
    });
    expect(botOwnPower(theInputAComputerRealmPlansFrom(G, 0)), 'its own strength').toBe(power);
    expect(botStillExpanding(theInputAComputerRealmPlansFrom(G, 0)), 'its free border land').toBe(true);
  });

  test('its economy counts its heroes standing in a province its view shows as its own and that raises troops', () => {
    const { b } = stage();
    b.X['armyTypes'] = ['Shieldwall Levies', 'Yeoman Longbows'];
    const G = keptThen(b);
    // after the last turn ended: the middle province, where its two heroes stand, lost
    b.own(b.X, null);
    runBotEconomy(theInputsOfTheComputerRealms(G, new Set([0])));
    expect(botLedger(theInputAComputerRealmPlansFrom(G, 0)).diag?.holdersInRecruit, 'counted').toBe(2);
    const theirOrders = G.characters
      .filter((c) => c.player === 0 && c.location === b.X.id)
      .flatMap((c) => G.turnOrders[c.id] ?? []);
    expect(JSON.stringify(theirOrders), 'troops raised').toContain('"action":"recruit"');
  });

  test("a rival's province beside its land is a prize while its view shows that land its own and its host alive", () => {
    const { b } = stage();
    const prize = b.must(b.ring2[0], 'a province');
    b.own(prize, 1);
    const G = keptThen(b);
    expect(botWarPrize(theInputAComputerRealmPlansFrom(G, 0), 1), 'as kept').toBe(true);
    // after the last turn ended: its land lost, and its heroes fallen
    itLosesItsLand(b, G);
    G.characters.forEach((c) => {
      if (c.player === 0) c.alive = false;
    });
    expect(botWarPrize(theInputAComputerRealmPlansFrom(G, 0), 1), 'as its view shows').toBe(true);
  });

  test("a rival's province two away from its land is a prize while its view shows that land its own", () => {
    const { b } = stage();
    // its heroes stand in the ring it doesn't hold, so it sees the ring beyond
    b.ring1.forEach((p) => {
      b.own(p, null);
      b.hero({ player: 0, at: p });
    });
    const prize = b.must(b.ring2[0], 'a province');
    b.own(prize, 1);
    // beside only its heroes: its holder as they last saw it, the memory a turn writes
    b.must(b.G.players[0], 'realm 0')['_provMemory'] = {
      [String(prize.id)]: { turn: 11, terrain: 'plain', owner: 1, tax: 1, armyTypes: [] },
    };
    const G = keptThen(b);
    expect(botWarPrize(theInputAComputerRealmPlansFrom(G, 0), 1), 'as kept').toBe(true);
    // after the last turn ended: the middle province lost
    b.own(G.world.provinces[b.X.id] ?? b.X, null);
    expect(botWarPrize(theInputAComputerRealmPlansFrom(G, 0), 1), 'as its view shows').toBe(true);
  });

  test("a rival's province beside the one province it holds is a prize while its view shows that province its own", () => {
    const { b } = stage();
    [b.X, ...b.ring1].forEach((p) => {
      b.own(p, null);
    });
    const G0 = b.state();
    const held = b.must(b.ring1[0], 'a province');
    const prize = b.must(
      [0, 1, 2, 3, 4, 5]
        .map((d) => botTheNeighbourOnTheMap(theInputAComputerRealmPlansFrom(G0, 0), held, d))
        .find((q) => q != null && b.ring2.some((r) => r.id === q.id)),
      'a province beyond it',
    );
    b.own(held, 0);
    b.own(
      b.must(
        b.ring2.find((r) => r.id === prize.id),
        'the prize',
      ),
      1,
    );
    b.hero({ player: 0, at: held, troops: 3 });
    // the prize's other neighbours are sea, so no way round by two steps reaches the province it held
    [0, 1, 2, 3, 4, 5].forEach((d) => {
      const q = botTheNeighbourOnTheMap(theInputAComputerRealmPlansFrom(G0, 0), prize, d);
      const theProvinceThere = q ? G0.world.provinces[q.id] : undefined;
      if (theProvinceThere && theProvinceThere.id !== held.id) theProvinceThere.terrain = 'sea';
    });
    const G = keptThen(b);
    expect(botWarPrize(theInputAComputerRealmPlansFrom(G, 0), 1), 'as kept').toBe(true);
    // after the last turn ended: the province it held lost
    b.own(G.world.provinces[held.id] ?? held, null);
    expect(botWarPrize(theInputAComputerRealmPlansFrom(G, 0), 1), 'as its view shows').toBe(true);
  });

  test('its economy turns a training phase into a muster in a province its view shows as its own', () => {
    const { b } = stage();
    const where = b.must(b.ring1[0], 'a province');
    where['armyTypes'] = ['Shieldwall Levies', 'Yeoman Longbows'];
    const trainee = b.hero({ player: 0, at: where });
    const practice = { action: 'practice', target: 'melee', extra: '', desc: 'Practice Melee' };
    const G = keptThen(b);
    Object.assign(G.turnOrders, {
      [trainee.id]: [practice, practice, practice, practice, practice].map((o) => ({ ...o })),
    });
    // after the last turn ended: the province where he trains lost
    b.own(G.world.provinces[where.id] ?? where, null);
    runBotEconomy(theInputsOfTheComputerRealms(G, new Set([0])));
    expect(JSON.stringify(G.turnOrders[trainee.id]), 'a muster').toContain('(for the host)');
  });

  test('its wage bill counts the companies garrisoned in the provinces its view shows as its own (B-17bn)', () => {
    const { b } = stage();
    const G = keptThen(b);
    const wages = botUpkeep(theInputAComputerRealmPlansFrom(G, 0));
    // after the last turn ended: two more companies stand in the middle province's garrison
    const more = { type: 'Men-at-Arms', quality: 'Average', race: 'Human', unitName: 'Men-at-Arms' };
    b.X.garrisonArmies = [...b.X.garrisonArmies, { ...more }, { ...more }];
    expect(botUpkeep(theInputAComputerRealmPlansFrom(G, 0)), 'the wage bill').toBe(wages);
  });

  test("a general's spare phase on his march musters men in a province its view shows as its own (B-17bn)", () => {
    const { b } = stage();
    b.X['armyTypes'] = ['Shieldwall Levies', 'Yeoman Longbows'];
    const onward = b.must(b.ring1[0], 'a province');
    const G = keptThen(b);
    const general = b.must(botRoles(theInputAComputerRealmPlansFrom(G, 0)).leaders[0], 'its general');
    const hold = { action: 'defend', target: '', extra: '', desc: 'Hold' };
    const march = { action: 'move', target: String(onward.id), extra: '', desc: 'March' };
    const explore = { action: 'explore', target: '', extra: '', desc: 'Explore' };
    const busy = G.characters.filter((c) => c.player === 0 && c.id !== general); // none idle to spend the chest first
    Object.assign(
      G.turnOrders,
      Object.fromEntries(busy.map((c) => [c.id, [1, 2, 3, 4, 5].map(() => ({ ...explore }))])),
    );
    Object.assign(G.turnOrders, { [general]: [hold, march, null, null, null] });
    // after the last turn ended: the province he marches from lost
    b.own(G.world.provinces[b.X.id] ?? b.X, null);
    runBotEconomy(theInputsOfTheComputerRealms(G, new Set([0])));
    expect(JSON.stringify(G.turnOrders[general]?.[0]), 'a muster before he marches').toContain('"action":"recruit"');
  });
});
