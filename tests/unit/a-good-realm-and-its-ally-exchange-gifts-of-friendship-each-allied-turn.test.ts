// A Good realm and its ally exchange gifts of friendship each allied turn (B-09c2 item 12, R-278): each realm of an
// alliance with a Good realm earns gold at Early Winter each turn from the turn after they ally: 2g its first allied
// turn, 4g its second, 6g its third, rising 2g a turn, with no cap. Two allies neither of which is Good earn nothing.
// The save holds the turn each alliance began (`theTurnEachAllianceBegan`, version 3): diplomacy writes it when a pair
// becomes allied (its first allied turn, the next) and takes it away when they stop; an alliance of an older save
// counts from the upgrade, its first turn after it paying 2g. The realm's report forecasts next turn's gift in its tax
// income, as a line of its own.
// Staged on a world of four bot realms made by the engine from a fixed seed (alliances need more than three): the
// diplomacy resolution and Early Winter called directly, each on a turn's context made in the test; the report built
// from the realm's view (buildTurnReport, playerView); the upgrade called on the save.
// Level 1 (unit): each function called directly, no turn played. Not lower: each reads a whole world and its realms'
// relations. Not higher: a whole turn adds nothing the rule reads.
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { KC_SEASONS } from '../../src/content/kingdoms-call-data.ts';
import { THE_TREAT_DECLARATION } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { THE_DIPLOMACY_LADDER } from '../../src/content/the-diplomacy-ladder-a-mutual-treats-step-a-wars-step-the-overtures-kind-and-the-small-games-alliance-limit.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { generateBotSetups, isBotRow } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { createTurnContext } from '../../src/engine/turn/context.ts';
import { diplomacyResolutionOverturesPeaceAlliancesWarAndWarFrontWarnings } from '../../src/engine/turn/diplomacy-resolution-and-victory-the-reckoning-elimination-concession-and-the-announcement.ts';
import { earlyWinterCharmsFadeTaxesWagesRaidersMusterAndGarrisonDrill } from '../../src/engine/turn/early-winter-charms-fade-taxes-wages-raiders-muster-and-garrison-drill.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { THE_SAVED_GAMES_VERSION_THIS_BUILD_WRITES } from '../../src/engine/saves/the-saved-games-version-this-build-writes.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { buildTurnReport } from '../../src/views/turn-report.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import type { TurnContext } from '../../src/engine/turn/context.ts';
import { addTheFieldsResolveTurnAdds } from '../lib/the-fields-resolve-turn-adds-to-the-turns-context.ts';

// The GM's log echoes each line on the console: quiet while the stages write lines.
const consoleLog = console.log;
beforeAll(() => {
  console.log = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
});

// A world of four bot realms, made by the engine from a fixed seed, kept as JSON: each case stages a fresh copy.
kcRng.seed(1);
const THE_WORLD = JSON.stringify(
  generateNewGame(
    generateBotSetups([], 4, 0).map((b) => ({ ...b, gamePlayerId: 'gp' + String(b.id), name: b.kingdomName })),
    { cols: 10, rows: 8 },
    999,
    { seaPct: 10 },
  ),
);

/** A fresh copy of the world on turn `turn`: realms 0 and 1 of the creeds given (2 and 3 Neutral), every realm met by
 *  every other, the relations given, and the turn each alliance began as given. */
function aWorld(o: {
  turn: number;
  creeds: [string, string];
  relations?: Record<string, string>;
  theTurnEachAllianceBegan?: Record<string, number>;
}): GameState {
  const G = JSON.parse(THE_WORLD) as GameState;
  G.turn = o.turn;
  G.players.forEach((p, i) => {
    p.alignment = i === 0 ? o.creeds[0] : i === 1 ? o.creeds[1] : 'Neutral';
    p._encountered = G.players.map((_, j) => j).filter((j) => j !== i);
  });
  G.relations = o.relations ?? {};
  G.theTurnEachAllianceBegan = o.theTurnEachAllianceBegan ?? {};
  return G;
}
const aTurnOn = (G: GameState): TurnContext => {
  const tc = addTheFieldsResolveTurnAdds(createTurnContext(G, [], G.turn), { KC_SEASONS, isBotRow });
  tc._currentPhase = null;
  return tc as unknown as TurnContext;
};
/** Realm `pi`'s gold Early Winter adds beyond what it adds with no alliance: the gold after it, with the world's
 *  alliances, less the gold after it on a copy where the pair stands at peace. */
function theGiftsAt(G: GameState, pi: number): number {
  const goldAfter = (W: GameState) => {
    kcRng.seed(1);
    earlyWinterCharmsFadeTaxesWagesRaidersMusterAndGarrisonDrill(aTurnOn(W));
    return W.players[pi]?.gold ?? 0;
  };
  const without = structuredClone(G);
  without.relations = {};
  without.theTurnEachAllianceBegan = {};
  return goldAfter(structuredClone(G)) - goldAfter(without);
}

describe('the turn each alliance began, as diplomacy writes it', () => {
  test('a pair that becomes allied at the end of turn 5 holds 6, its first allied turn; a broken alliance holds none', () => {
    const G = aWorld({ turn: 5, creeds: ['Good', 'Neutral'] });
    const tc = aTurnOn(G);
    tc.diploDeclarations = { 0: { 1: THE_TREAT_DECLARATION }, 1: { 0: THE_TREAT_DECLARATION } };
    diplomacyResolutionOverturesPeaceAlliancesWarAndWarFrontWarnings(tc);
    expect([G.relations['0-1'], G.theTurnEachAllianceBegan]).toEqual(['allied', { '0-1': 6 }]);
    G.turn = 9;
    const tc2 = aTurnOn(G);
    tc2.diploDeclarations = { 0: { 1: THE_DIPLOMACY_LADDER.aWarIsDeclaredAs } };
    diplomacyResolutionOverturesPeaceAlliancesWarAndWarFrontWarnings(tc2);
    expect(G.relations['0-1'] === 'allied').toBe(false);
    expect(G.theTurnEachAllianceBegan).toEqual({});
  });
});

describe('the gifts of friendship at Early Winter', () => {
  test('each realm of an alliance with a Good realm: 2g its first allied turn, 4g its second, 6g its third, 20g its tenth', () => {
    const giftsIn = (turn: number) =>
      [0, 1, 2].map((pi) =>
        theGiftsAt(
          aWorld({
            turn,
            creeds: ['Good', 'Pagan'],
            relations: { '0-1': 'allied' },
            theTurnEachAllianceBegan: { '0-1': 6 },
          }),
          pi,
        ),
      );
    expect([6, 7, 8, 15].map(giftsIn)).toEqual([
      [2, 2, 0],
      [4, 4, 0],
      [6, 6, 0],
      [20, 20, 0],
    ]);
  });
  test('a realm allied with two Good realms earns a gift from each', () => {
    const G = aWorld({
      turn: 7,
      creeds: ['Good', 'Neutral'],
      relations: { '0-1': 'allied', '1-2': 'allied' },
      theTurnEachAllianceBegan: { '0-1': 6, '1-2': 7 },
    });
    const p2 = G.players[2];
    if (p2) p2.alignment = 'Good';
    expect(theGiftsAt(G, 1)).toBe(4 + 2);
  });
  test('allies neither of which is Good earn nothing; nor a pair no longer allied', () => {
    expect(
      theGiftsAt(
        aWorld({
          turn: 7,
          creeds: ['Neutral', 'Divine'],
          relations: { '0-1': 'allied' },
          theTurnEachAllianceBegan: { '0-1': 6 },
        }),
        0,
      ),
    ).toBe(0);
    expect(
      theGiftsAt(
        aWorld({ turn: 7, creeds: ['Good', 'Neutral'], relations: {}, theTurnEachAllianceBegan: { '0-1': 6 } }),
        0,
      ),
    ).toBe(0);
  });
});

describe("the report's forecast", () => {
  test("next turn's gift is in the tax income, as a line of its own", () => {
    const G = aWorld({
      turn: 8,
      creeds: ['Good', 'Neutral'],
      relations: { '0-1': 'allied' },
      theTurnEachAllianceBegan: { '0-1': 6 },
    });
    const without = structuredClone(G);
    without.relations = {};
    without.theTurnEachAllianceBegan = {};
    const kingdomOf = (W: GameState, pi: number) => {
      const k: unknown = buildTurnReport(playerView(W, pi)).kingdom;
      return k as { taxIncome: number; giftsOfFriendshipG?: number };
    };
    // turn 8 is its third allied turn: 6g
    expect([kingdomOf(G, 0).giftsOfFriendshipG, kingdomOf(G, 0).taxIncome - kingdomOf(without, 0).taxIncome]).toEqual([
      6, 6,
    ]);
    expect([kingdomOf(G, 1).giftsOfFriendshipG, kingdomOf(G, 2).giftsOfFriendshipG]).toEqual([6, 0]);
  });
});

describe('an older save (version 2) is upgraded to version 3', () => {
  test('each alliance it holds counts from the upgrade: its first turn after it pays 2g; a pair not allied gets none', () => {
    const G = aWorld({ turn: 12, creeds: ['Good', 'Neutral'], relations: { '0-1': 'allied', '2-3': 'enemy' } });
    const old: Partial<GameState> = G;
    delete old.theTurnEachAllianceBegan;
    G.schemaVersion = 2;
    upgradeGameState(G);
    // the version this build writes: version 3's step, and every later one, ran
    expect([G.schemaVersion, G.theTurnEachAllianceBegan]).toEqual([
      THE_SAVED_GAMES_VERSION_THIS_BUILD_WRITES,
      { '0-1': 12 },
    ]);
    expect(theGiftsAt(G, 0)).toBe(2);
  });
});
