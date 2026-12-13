// Blighted land pays 1 tax to whoever holds it (B-09h item 4, R-339): whatever would add to its tax, a blighted province
// pays its holder 1 a turn, and the blight stays when it changes hands. Grimholt (Undead) blighted Varn's Ford; Varn
// (realm 1, Pagan) has taken it back, and its tax of 6 pays 1. Early Winter's collection and the report's forecast
// agree.
// Early Winter called on a turn's context made in the test, on a world of four bot realms made by the engine from a
// fixed seed, and the report built from the realm's view (buildTurnReport, playerView), with the blight and without.
// Level 1 (unit): each function called directly, no turn played. Not lower: Early Winter and the report read a whole
// world. Not higher: a whole turn adds nothing the rule reads.
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { KC_SEASONS } from '../../src/content/kingdoms-call-data.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { generateBotSetups, isBotRow } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { createTurnContext } from '../../src/engine/turn/context.ts';
import { earlyWinterCharmsFadeTaxesWagesRaidersMusterAndGarrisonDrill } from '../../src/engine/turn/early-winter-charms-fade-taxes-wages-raiders-muster-and-garrison-drill.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { buildTurnReport } from '../../src/views/turn-report.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import type { TurnContext } from '../../src/engine/turn/context.ts';
import { addTheFieldsResolveTurnAdds } from '../lib/the-fields-resolve-turn-adds-to-the-turns-context.ts';

const consoleLog = console.log;
beforeAll(() => {
  console.log = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
});

kcRng.seed(1);
const THE_WORLD = JSON.stringify(
  generateNewGame(
    generateBotSetups([], 4, 0).map((b) => ({ ...b, gamePlayerId: 'gp' + String(b.id), name: b.kingdomName })),
    { cols: 10, rows: 8 },
    999,
    { seaPct: 10 },
  ),
);

/** A fresh copy on turn 6: Grimholt (realm 0) Undead, the others Pagan, none with discoveries; Varn's Ford, a land
 *  province no realm held, now Varn's (realm 1), taxed 6, with no garrison, blighted unless `unblighted`. */
function aWorld(o: { unblighted?: boolean } = {}): { G: GameState; varnsFord: number } {
  const G = JSON.parse(THE_WORLD) as GameState;
  G.turn = 6;
  G.players.forEach((p, i) => {
    p.alignment = i === 0 ? 'Undead' : 'Pagan';
    p.discoveries = [];
  });
  const varnsFord = G.world.provinces.find((pv) => pv.owner == null && pv.terrain !== 'sea');
  if (!varnsFord) throw new Error('no land province no realm holds');
  Object.assign(varnsFord, { name: "Varn's Ford", tax: 6, owner: 1, garrisonArmies: [] });
  G.players[1]?.provinces.push(varnsFord.id);
  if (!o.unblighted) Object.assign(G.world, { blightedProvIds: [varnsFord.id] });
  return { G, varnsFord: varnsFord.id };
}
const aTurnOn = (G: GameState): TurnContext => {
  const tc = addTheFieldsResolveTurnAdds(createTurnContext(G, [], G.turn), { KC_SEASONS, isBotRow });
  tc._currentPhase = null;
  return tc as unknown as TurnContext;
};
const goldAfterEarlyWinter = (G: GameState) => {
  kcRng.seed(1);
  earlyWinterCharmsFadeTaxesWagesRaidersMusterAndGarrisonDrill(aTurnOn(G));
  return G.players.map((p) => p.gold || 0);
};
const theTaxIncomeForecast = (G: GameState) =>
  (buildTurnReport(playerView(G, 1)).kingdom as unknown as { taxIncome: number }).taxIncome;

describe("blighted Varn's Ford pays Varn 1 tax, not its 6 (R-339)", () => {
  test("at Early Winter: Varn collects 5g less, and no other realm's gold moves", () => {
    const withIt = goldAfterEarlyWinter(aWorld().G);
    const without = goldAfterEarlyWinter(aWorld({ unblighted: true }).G);
    expect(withIt.map((g, i) => g - (without[i] ?? 0))).toEqual([0, -5, 0, 0]);
  });
  test("in Varn's report: next turn's tax income forecasts 5g less", () => {
    expect(theTaxIncomeForecast(aWorld().G) - theTaxIncomeForecast(aWorld({ unblighted: true }).G)).toBe(-5);
  });
});
