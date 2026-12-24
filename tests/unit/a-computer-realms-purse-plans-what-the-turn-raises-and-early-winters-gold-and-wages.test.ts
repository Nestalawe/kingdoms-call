// A computer realm's purse plans what the turn will really do. Its muster plans no more of a kind than the turn raises
// in a province (one, or two of a garrison, a fleet or Goblin Hordes, or of anything at its founder's own capital:
// getRecruitLimit, units/recruit-limits.ts), and no more beasts for a column than its leader's beast command leaves
// room for (beastCommandRoom, world/tables.ts): a beast past it would muster into the garrison, so the gold kept back
// for it went on a company the column never gets.
// Level 1 (unit): the muster (botFieldRecruitTokensCore, bots/strategy.ts) called directly on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: the muster reads the realm's view of the
// province (whether its founder's capital) and of its hero, and the bots' ledger.
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botFieldRecruitTokensCore, botLedger, botUpkeep } from '../../src/engine/bots/strategy.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { buildTurnReport } from '../../src/views/turn-report.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** Realm 0 (Good, Human) holds the middle province, of the levies given, its home or not; its king (of the Druid given)
 *  stands there; its ledger has gold and wage room for anything. The king's muster there: its tokens. */
function theMuster(opts: { levies: string[]; itsHome: boolean; druid?: number }) {
  const b = aBotBoard(SEED);
  const theRealm = b.must(b.G.players[0], 'realm 0');
  Object.assign(theRealm, { alignment: 'Good', race: 'Human', gold: 500 });
  b.own(b.X, 0);
  Object.assign(b.X, { race: 'Human', tax: 10, armyTypes: opts.levies });
  if (opts.itsHome) theRealm['homeProvinceId'] = b.X.id;
  const king = b.hero({
    player: 0,
    at: b.X,
    king: true,
    skills: { melee: 1, tactical: 1, march: 1, spy: 0, druid: opts.druid ?? 0 },
  });
  const G = b.state();
  const input = theInputAComputerRealmPlansFrom(G, 0);
  const L = botLedger(input);
  Object.assign(L, {
    budget: 500,
    upkeep: 0,
    upkeepCap: 999,
    theGoldTheWagesLeave: 999,
    defReserve: 0,
    navReserve: 0,
    airReserve: 0,
  });
  const theKing = G.characters.find((h) => h.id === king.id);
  if (!theKing) throw new Error('the staged king is not in the world');
  return botFieldRecruitTokensCore(input, theKing, b.X, L);
}

describe('the muster plans what the turn raises', () => {
  test('one of a kind in a province that is not its founder’s capital', () => {
    expect(theMuster({ levies: ['Men-at-Arms'], itsHome: false })).toEqual(['Men-at-Arms|1']);
  });
  test('two of a kind at its founder’s own capital', () => {
    expect(theMuster({ levies: ['Men-at-Arms'], itsHome: true })).toEqual(['Men-at-Arms|2']);
  });
  test('no beast past its leader’s beast command: none for a king of Druid 0, one for Druid 1', () => {
    expect(theMuster({ levies: ['Great Bears'], itsHome: true, druid: 0 })).toEqual([]);
    expect(theMuster({ levies: ['Great Bears'], itsHome: true, druid: 1 })).toEqual(['Great Bears|1']);
  });
});

// Its ledger's income is the gold its next Early Winter brings, as the realm's own report forecasts it (the Tax Income
// box): its provinces' tax after their lasting marks, the discoveries' gold, Neutral's Markets, the Thief's, the items'
// and the titles' among it. Level 1 (unit): the ledger and the report built on one staged world's view. Not
// lower: the forecast reads the realm's view of its provinces, heroes, discoveries and titles.
describe('its income is the gold its report forecasts for Early Winter', () => {
  /** Realm 0 (Neutral, Human) holds the middle province and its ring, of tax 5 each, with Advanced Agriculture and
   *  Taxation Records; a hero of Thief 6 stands at the middle. Its ledger's income, and its report's. */
  function theIncomes() {
    const b = aBotBoard(SEED);
    b.G.turn = 10;
    const theRealm = b.must(b.G.players[0], 'realm 0');
    Object.assign(theRealm, {
      alignment: 'Neutral',
      race: 'Human',
      gold: 40,
      homeProvinceId: b.X.id,
      discoveries: [{ id: 'sd11' }, { id: 'sd14' }],
    });
    [b.X, ...b.ring1].forEach((p) => {
      b.own(p, 0);
      Object.assign(p, { race: 'Human', tax: 5 });
    });
    b.hero({ player: 0, at: b.X, king: true, troops: 1 });
    b.hero({ player: 0, at: b.X, skills: { melee: 1, tactical: 1, march: 1, spy: 0, thief: 6 } });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const theReport = buildTurnReport(playerView(G, 0)).kingdom;
    return { theLedgers: botLedger(theInputAComputerRealmPlansFrom(G, 0)).income, theReports: theReport.taxIncome };
  }
  test("the ledger's income is the report's Tax Income, Thief, discoveries and Markets counted", () => {
    const { theLedgers, theReports } = theIncomes();
    expect(theReports).toBeGreaterThan(7 * 5);
    expect(theLedgers).toBe(theReports);
  });
});

// Its wage bill is what its next Early Winter charges, as its report forecasts it: a Druid 6 leader's beasts at half
// wage, the upkeep and hero-wage discoveries and the Host-Leader's cut among it. Level 1 (unit): the bots'
// upkeep and the report built on one staged world's view. Not lower: the forecast reads the realm's view of its heroes,
// their companies, its garrisons and its discoveries.
describe('its wage bill is the wages its report forecasts for Early Winter', () => {
  /** Realm 0 (Good, Human) holds the middle province, with Granaries; its king of Druid 6 leads four companies of
   *  Great Bears (the only companies of the realm, so he holds the Host-Leader's title) and a hero paid 3g stands
   *  beside him. Its upkeep, and its report's wages. */
  function theWages() {
    const b = aBotBoard(SEED);
    b.G.turn = 10;
    const theRealm = b.must(b.G.players[0], 'realm 0');
    Object.assign(theRealm, {
      alignment: 'Good',
      race: 'Human',
      gold: 40,
      homeProvinceId: b.X.id,
      discoveries: [{ id: 'sd17' }],
    });
    [b.X, ...b.ring1].forEach((p) => {
      b.own(p, 0);
      Object.assign(p, { race: 'Human', tax: 5 });
    });
    const king = b.hero({
      player: 0,
      at: b.X,
      king: true,
      skills: { melee: 1, tactical: 1, march: 1, spy: 0, druid: 6 },
    });
    king.armies = Array.from({ length: 4 }, (_, k) => ({
      type: 'Great Bears',
      quality: 'Average',
      race: 'Human',
      unitName: `Great Bears ${String(k)}`,
    }));
    Object.assign(b.hero({ player: 0, at: b.X }), { pay: 3 });
    const G = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const theReport = buildTurnReport(playerView(G, 0)).kingdom;
    return {
      theBots: botUpkeep(theInputAComputerRealmPlansFrom(G, 0)),
      theReports: (theReport.nextArmyWages ?? theReport.armyWages) + (theReport.nextHeroWages ?? theReport.heroWages),
    };
  }
  test("the bots' upkeep is the report's wages, the Druid's half, the Host-Leader's cut and Granaries counted", () => {
    const { theBots, theReports } = theWages();
    expect(theReports).toBeGreaterThan(0);
    expect(theBots).toBe(theReports);
  });
});
