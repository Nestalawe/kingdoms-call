// An Evil realm takes a tribute of fear from each province under its Terror (B-09f item 7, R-315): each Early Winter,
// each province its Terror grips that another realm holds costs its holder 1g (never below 0) and pays it to the Evil
// realm, which gains the 1g even when the holder's treasury is empty; a province no realm holds gives the Evil realm 1g
// from nowhere. The realm's own provinces never pay, nor a province under another realm's Terror; a realm of another
// creed takes none. The paying realm's line names its provinces under the Terror (R-316); an ally pays too (R-320).
// The Evil realm's report forecasts its tribute in its tax income, as a line of its own.
// The rule on plain values (theTributeOfFearARealmTakes, theTributeAHolderPays) called directly; then Early Winter
// called on a turn's context made in the test, on a world of four bot realms made by the engine from a fixed seed, and
// the report built from the realm's view (buildTurnReport, playerView).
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
import { spreadTerror } from '../../src/engine/battle/evil-terror.ts';
import { layATerrorStackOnAProvince } from '../../src/engine/world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import {
  theTributeAHolderPays,
  theTributeOfFearARealmTakes,
} from '../../src/engine/rules-on-plain-values/an-evil-realms-tribute-of-fear-from-the-provinces-under-its-terror.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { buildTurnReport } from '../../src/views/turn-report.ts';
import { theWordsOfAnEarlyWintersLine } from '../../src/views/prose/the-words-of-early-winters-lines.ts';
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

describe('the tribute on plain values', () => {
  test("Grimholt (realm 0) takes 1g from each province its Terror grips but its own: two of Fernwick's and one unclaimed", () => {
    const theTribute = theTributeOfFearARealmTakes(0, [
      { id: 0, _terrorStacks: 2, _terrorisedBy: 0, owner: 1 },
      { id: 1, _terrorStacks: 1, _terrorisedBy: 0, owner: 1 },
      { id: 2, _terrorStacks: 3, _terrorisedBy: 0, owner: null },
      // another Evil realm's Terror, Grimholt's own province (an older save's), no stacks left: none pays
      { id: 3, _terrorStacks: 1, _terrorisedBy: 3, owner: 2 },
      { id: 4, _terrorStacks: 1, _terrorisedBy: 0, owner: 0 },
      { id: 5, _terrorStacks: 0, _terrorisedBy: 0, owner: 2 },
    ]);
    expect(theTribute).toEqual({
      theGold: 3,
      theProvincesThatPay: 3,
      whatEachHolderOwes: [{ theHolder: 1, theGold: 2, theProvinces: 2, theProvinceIds: [0, 1] }],
    });
  });
  test('a holder pays what it owes, never below 0 (the Evil realm gains it all the same)', () => {
    expect([theTributeAHolderPays(2, 5), theTributeAHolderPays(2, 1), theTributeAHolderPays(2, 0)]).toEqual([2, 1, 0]);
  });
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

/** A fresh copy of the world on turn 6: realm 0 of the creed given, the others Neutral; realm 0's Terror on the first
 *  province of realm 1 and of realm 2, and on one no realm holds, unless `noTerror`. */
function aWorld(o: { creed: string; noTerror?: boolean }): GameState {
  const G = JSON.parse(THE_WORLD) as GameState;
  G.turn = 6;
  G.players.forEach((p, i) => {
    p.alignment = i === 0 ? o.creed : 'Neutral';
  });
  if (o.noTerror) return G;
  const theirs = [1, 2].flatMap((pi) => (G.players[pi]?.provinces ?? []).slice(0, 1));
  const unclaimed = G.world.provinces.find((pv) => pv.owner == null);
  expect([theirs.length, unclaimed === undefined]).toEqual([2, false]);
  [...theirs.map((id) => G.world.provinces[id]), unclaimed].forEach((pv) => {
    if (pv) layATerrorStackOnAProvince(pv, 5, 0, 0.1);
  });
  return G;
}
const aTurnOn = (G: GameState): TurnContext => {
  const tc = addTheFieldsResolveTurnAdds(createTurnContext(G, [], G.turn), { KC_SEASONS, isBotRow });
  tc._currentPhase = null;
  return tc as unknown as TurnContext;
};
/** Each realm's gold after Early Winter, less its gold after it on a copy with no Terror. */
function theTributeEachRealmGains(creed: string): number[] {
  const goldAfter = (W: GameState) => {
    kcRng.seed(1);
    earlyWinterCharmsFadeTaxesWagesRaidersMusterAndGarrisonDrill(aTurnOn(W));
    return W.players.map((p) => p.gold || 0);
  };
  const withIt = goldAfter(aWorld({ creed }));
  const without = goldAfter(aWorld({ creed, noTerror: true }));
  return withIt.map((g, i) => g - (without[i] ?? 0));
}

describe('the tribute at Early Winter', () => {
  test('an Evil Grimholt gains 3g; Fernwick and Esterhold, which hold one of the provinces each, pay 1g each', () => {
    expect(theTributeEachRealmGains('Evil')).toEqual([3, -1, -1, 0]);
  });
  test('a realm of another creed takes none', () => {
    expect(theTributeEachRealmGains('Pagan')).toEqual([0, 0, 0, 0]);
  });
});

describe("an Evil realm's victory in its ally's province (R-320)", () => {
  test('lays Terror there, and the ally pays the tribute for it', () => {
    const G = aWorld({ creed: 'Evil', noTerror: true });
    G.relations = { '0-1': 'allied' };
    const theAllys = G.world.provinces[G.players[1]?.provinces[0] ?? -1];
    if (!theAllys) throw new Error('realm 1 holds no province');
    spreadTerror(aTurnOn(G), theAllys, 0, null);
    expect([theAllys._terrorStacks, theAllys._terrorisedBy]).toEqual([1, 0]);
    expect(
      theTributeOfFearARealmTakes(0, G.world.provinces).whatEachHolderOwes.find((h) => h.theHolder === 1)
        ?.theProvinceIds,
    ).toContain(theAllys.id);
  });
});

describe('the paying realm is told which of its provinces lie under the Terror (R-316)', () => {
  test("Fernwick's line names its province under Grimholt's Terror, and the gold", () => {
    const G = aWorld({ creed: 'Evil' });
    const tc = aTurnOn(G);
    kcRng.seed(1);
    earlyWinterCharmsFadeTaxesWagesRaidersMusterAndGarrisonDrill(tc);
    const theProvince = G.world.provinces.find((pv) => pv.owner === 1 && (pv._terrorStacks ?? 0) > 0);
    const theLines = tc.turnLog.flatMap((line) =>
      line.fact?.kind === 'a realm pays a tribute of fear' && line.targets.includes(1)
        ? [theWordsOfAnEarlyWintersLine(line.fact)]
        : [],
    );
    expect(theLines).toEqual([
      `💀 ${G.players[1]?.name ?? ''} pays ${G.players[0]?.name ?? ''} 1g in Tribute of Fear for its province under its Terror: ${theProvince?.name ?? 'none'}.`,
    ]);
  });
});

describe("the report's forecast", () => {
  test("next turn's tribute is in the Evil realm's tax income, as a line of its own", () => {
    const kingdomOf = (W: GameState) => {
      const k: unknown = buildTurnReport(playerView(W, 0)).kingdom;
      return k as { taxIncome: number; tributeOfFearG?: number };
    };
    const withIt = kingdomOf(aWorld({ creed: 'Evil' }));
    const without = kingdomOf(aWorld({ creed: 'Evil', noTerror: true }));
    expect([withIt.tributeOfFearG, withIt.taxIncome - without.taxIncome]).toEqual([3, 3]);
  });
});
