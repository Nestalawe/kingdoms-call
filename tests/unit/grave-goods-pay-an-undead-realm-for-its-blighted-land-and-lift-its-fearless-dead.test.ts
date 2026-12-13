// Grave Goods pay an Undead realm for its blighted land, and the blight lifts its fearless dead (B-09h item 6): each
// Early Winter, each blighted province an Undead realm holds pays it 5g (a line of its own, and its report's forecast
// agrees); and the dead fear nothing (R-325) gains 0.05 for each blighted province the realm holds, up to ×2: three
// make ×1.65, twelve ×2. A realm of another creed takes no Grave Goods; a blighted province another realm holds pays
// Grimholt nothing.
// The rules on plain values called directly; Early Winter called on a turn's context made in the test, on a world of
// four bot realms made by the engine from a fixed seed, and the report built from the realm's view; both battles
// called directly (tests/lib/a-battle-called-directly.ts), each side's ladder read for the dead's factor.
// Level 1 (unit): each function called directly, no turn played. Not lower: Early Winter, the report and the battles
// read a whole world. Not higher: a whole turn adds nothing the rules read.
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { KC_SEASONS } from '../../src/content/kingdoms-call-data.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { generateBotSetups, isBotRow } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { createTurnContext } from '../../src/engine/turn/context.ts';
import { earlyWinterCharmsFadeTaxesWagesRaidersMusterAndGarrisonDrill } from '../../src/engine/turn/early-winter-charms-fade-taxes-wages-raiders-muster-and-garrison-drill.ts';
import { theGraveGoodsARealmTakes } from '../../src/engine/rules-on-plain-values/grave-goods-an-undead-realms-gold-from-the-blighted-land-it-holds.ts';
import { theFactorARealmsAlignmentStrengthensACompanyItsCommanderLeadsBy } from '../../src/engine/rules/the-registry-of-alignment-abilities.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { buildTurnReport } from '../../src/views/turn-report.ts';
import { theWordsOfAnEarlyWintersLine } from '../../src/views/prose/the-words-of-early-winters-lines.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import type { TurnContext } from '../../src/engine/turn/context.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import { addTheFieldsResolveTurnAdds } from '../lib/the-fields-resolve-turn-adds-to-the-turns-context.ts';
import {
  aBattleAgainstTheProvince,
  aBattleBetweenHeroes,
  aFieldAndTheGroundBesideIt,
  aGuardMadeByTheTest,
  attackFrom,
  aWorld as aBattlesWorld,
  type Company,
  companies,
  MELEE_AND_NO_DUEL,
  own,
  place,
  theTurnsContext,
  type World,
} from '../lib/a-battle-called-directly.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

// The GM's log echoes each line on the console: quiet while the stages write lines.
const consoleLog = console.log;
beforeAll(() => {
  console.log = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
});

describe('the rules on plain values', () => {
  test('Grimholt (realm 0) takes 5g from each blighted province it holds: 3 of them, 15g', () => {
    const blighted = new Set([0, 1, 2, 3]);
    const theProvinces = [
      { id: 0, owner: 0 },
      { id: 1, owner: 0 },
      { id: 2, owner: 0 },
      // blighted but Fernwick's; Grimholt's but not blighted
      { id: 3, owner: 1 },
      { id: 4, owner: 0 },
    ];
    const isItBlighted = (id: number) => blighted.has(id);
    expect([
      theGraveGoodsARealmTakes(0, 'Undead', theProvinces, isItBlighted),
      theGraveGoodsARealmTakes(0, 'Evil', theProvinces, isItBlighted),
    ]).toEqual([
      { theGold: 15, theProvinces: 3 },
      { theGold: 0, theProvinces: 0 },
    ]);
  });
  test("the dead fear nothing: ×1.5, then 0.05 more for each blighted province the realm holds, ×2 at most", () => {
    const theFactor = (n: number, isItSkeletal = true) =>
      theFactorARealmsAlignmentStrengthensACompanyItsCommanderLeadsBy('Undead', {
        isItSkeletal,
        theBlightedProvincesItsRealmHolds: n,
      });
    expect([theFactor(0), theFactor(3), theFactor(10), theFactor(12), theFactor(3, false)]).toEqual([
      1.5,
      1.65,
      2,
      2,
      null,
    ]);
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

/** A fresh copy of the world on turn 6: realm 0 of the creed given, the others Neutral; realm 0 given three provinces
 *  no realm holds, each blighted, unless `noBlight`; and the first province of realm 1 blighted. */
function aWorld(o: { creed: string; noBlight?: boolean }): GameState {
  const G = JSON.parse(THE_WORLD) as GameState;
  G.turn = 6;
  G.players.forEach((p, i) => {
    p.alignment = i === 0 ? o.creed : 'Neutral';
  });
  const theNew = G.world.provinces.filter((pv) => pv.owner == null && pv.terrain !== 'sea').slice(0, 3);
  expect(theNew).toHaveLength(3);
  theNew.forEach((pv) => {
    Object.assign(pv, { owner: 0 });
    G.players[0]?.provinces.push(pv.id);
  });
  if (o.noBlight) return G;
  G.world.blightedProvIds = [...theNew.map((pv) => pv.id), ...(G.players[1]?.provinces ?? []).slice(0, 1)];
  return G;
}
const aTurnOn = (G: GameState): TurnContext => {
  const tc = addTheFieldsResolveTurnAdds(createTurnContext(G, [], G.turn), { KC_SEASONS, isBotRow });
  tc._currentPhase = null;
  return tc as unknown as TurnContext;
};
/** The Grave Goods lines Early Winter writes, in their words. */
function theGraveGoodsLines(G: GameState): string[] {
  const tc = aTurnOn(G);
  kcRng.seed(1);
  earlyWinterCharmsFadeTaxesWagesRaidersMusterAndGarrisonDrill(tc);
  return tc.turnLog.flatMap((line) =>
    line.fact?.kind === 'a realm takes its grave goods' ? [theWordsOfAnEarlyWintersLine(line.fact)] : [],
  );
}

describe('Grave Goods at Early Winter', () => {
  test('an Undead Grimholt holding 3 blighted provinces takes 15g, on a line of its own', () => {
    const G = aWorld({ creed: 'Undead' });
    const before = G.players[0]?.gold ?? 0;
    const lines = theGraveGoodsLines(G);
    expect(lines).toEqual([`🥀 Grave Goods: 3 blighted provinces of ${G.players[0]?.name ?? ''} pay 15g.`]);
    expect((G.players[0]?.gold ?? 0) - before).toBeGreaterThanOrEqual(15);
  });
  test('a realm of another creed takes none', () => {
    expect(theGraveGoodsLines(aWorld({ creed: 'Evil' }))).toEqual([]);
  });
});

describe("the report's forecast", () => {
  test("next turn's Grave Goods are in the Undead realm's tax income, as a line of its own", () => {
    const kingdomOf = (W: GameState) => {
      const k: unknown = buildTurnReport(playerView(W, 0)).kingdom;
      return k as { taxIncome: number; graveGoodsG?: number };
    };
    // the same blighted land under an Evil realm, which takes no Grave Goods (and no tribute: no Terror lies anywhere)
    const withIt = kingdomOf(aWorld({ creed: 'Undead' }));
    const without = kingdomOf(aWorld({ creed: 'Evil' }));
    expect([withIt.graveGoodsG, withIt.taxIncome - without.taxIncome]).toEqual([15, 15]);
  });
});

/** Each side's factors 'the dead fear nothing' gave its companies, in the order the battle tells the sides. */
function theDeadOf(narrative: readonly NarrativeLine[]): number[][] {
  const sides: number[][] = [];
  for (const line of narrative) {
    const fact = line as { kind?: string; theCommandMultipliers?: readonly { reason: { kind: string }; m: number }[] };
    if (fact.kind === "a side's strength ladder begins") sides.push([]);
    if (fact.kind === "the strength ladder's command" && sides.length > 0)
      sides[sides.length - 1] = (fact.theCommandMultipliers ?? [])
        .filter((c) => c.reason.kind === 'the dead fear nothing')
        .map((c) => c.m);
  }
  return sides;
}
const aSkeletalCompany = (): Company =>
  ({ ...companies('Men-at-Arms', 1, 'Average', 'Human')[0], unitName: 'Risen Company', _isSkeletal: true }) as Company;

/** A battle's world: realms 0 and 1 Undead, no discoveries; realm 0 holding `n` blighted provinces no realm held. */
function aBattlesWorldWithBlight(n: number): World {
  const G = aBattlesWorld(SEED);
  G.players.forEach((realm) => {
    realm.alignment = 'Undead';
    realm['discoveries'] = [];
  });
  const theBlighted = G.world.provinces.filter((pv) => pv.owner == null && pv.terrain !== 'sea').slice(0, n);
  expect(theBlighted).toHaveLength(n);
  theBlighted.forEach((pv) => {
    own(G, pv, 0);
  });
  Object.assign(G.world, { blightedProvIds: theBlighted.map((pv) => pv.id) });
  return G;
}

describe('both battles lift the dead by the blighted land their realm holds', () => {
  test("against a guard: Grimholt, holding 3 blighted provinces, sends its skeletal company in at ×1.65", () => {
    const G = aBattlesWorldWithBlight(3);
    const tc = theTurnsContext(G);
    const H = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
    if (!H) throw new Error('realm 0 has no hero but its king');
    const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
    own(G, from, 0);
    const guard = aGuardMadeByTheTest(G, field, companies('Shieldwall Levies', 1, 'Green'));
    attackFrom(G, H, from, field);
    Object.assign(H, { armies: [aSkeletalCompany()], items: [], encounterPlan: MELEE_AND_NO_DUEL() });
    const { narrative, words } = aBattleAgainstTheProvince(tc, H, field, guard);
    expect(theDeadOf(narrative)[0]).toEqual([1.65]);
    expect(words.filter((w) => w.includes('dead fear nothing:'))).toEqual([
      expect.stringMatching(/1 skeletal company fights at ×1\.65\.$/),
    ]);
  });
  test("between two hosts: Grimholt's at ×1.65, the other Undead realm's, with no blighted land, at ×1.5", () => {
    const G = aBattlesWorldWithBlight(3);
    const tc = theTurnsContext(G, 1);
    const hero = G.characters.find((c) => c.alive && c.player === 0 && !c.isKing);
    const king = G.characters.find((c) => c.alive && c.player === 1 && c.isKing);
    if (!hero || !king) throw new Error('the world has no hero in realm 0 or no king in realm 1');
    const { field, from } = aFieldAndTheGroundBesideIt(G, { terrain: 'plain' });
    own(G, from, 0);
    own(G, field, 1);
    for (const c of [hero, king])
      Object.assign(c, { items: [], encounterPlan: MELEE_AND_NO_DUEL(), armies: [aSkeletalCompany()] });
    attackFrom(G, hero, from, field);
    place(G, king, field);
    expect(theDeadOf(aBattleBetweenHeroes(tc, hero, king, field).narrative)).toEqual([[1.65], [1.5]]);
  });
});
