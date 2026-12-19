// Healers' fees (B-09i item 8): each hero of a Druidic realm who ends the turn in a humanoid province, whoever holds it,
// earns his realm half his Druid as it counts (R-356: the creed's level included), rounded up; one fee for each hero.
// No fee in the wild's land or at sea, nor in a consecrated province, one under any Terror, or a blighted one.
// The report's forecast asks whether Terror lingers where its heroes stand, which a Druidic realm's view tells it there
// alone (the maintainer's answer of 22 December 2026): a lingering Terror forecasts no fee, a lifted one the fee.
// Level 1 (unit): the rule on plain values, which Early Winter and the report ask. Early Winter's line and gold are
// checked on the same rule by its cases (tests/lib/early-winter-cases.ts: unit/early-winter-called-directly).
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { kcRng } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { buildTurnReport } from '../../src/views/turn-report.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import { theHealersFeeAHeroEarns } from '../../src/engine/rules-on-plain-values/healers-fees-a-druidic-heros-gold-from-the-humanoid-province-he-ends-the-turn-in.ts';

/** Fernholm, a Human plains province of Brackmoor's, with none of the three marks (each case adds its own). */
const fernholm = {
  terrain: 'plain',
  race: 'Human',
  isItConsecrated: false,
  isItUnderTerror: false,
  isItBlighted: false,
};

describe("Warden Fenn of Thornwood's fee", () => {
  test('trained Druid 1 to 6 earns 1, 2, 2, 3, 3, 4 (counting 2 to 7: half, rounded up)', () => {
    expect([1, 2, 3, 4, 5, 6].map((d) => theHealersFeeAHeroEarns('Druidic', d, fernholm))).toEqual([1, 2, 2, 3, 3, 4]);
  });
  test('trained Druid 0 earns nothing; nor does a hero of Brackmoor (Good) trained 3', () => {
    expect([theHealersFeeAHeroEarns('Druidic', 0, fernholm), theHealersFeeAHeroEarns('Good', 3, fernholm)]).toEqual([
      0, 0,
    ]);
  });
  test.for([
    ['consecrated Ashby', { ...fernholm, isItConsecrated: true }],
    ['a province under Terror', { ...fernholm, isItUnderTerror: true }],
    ['a blighted province', { ...fernholm, isItBlighted: true }],
    ['the Howling Fen (the wild)', { ...fernholm, race: 'Primal' }],
    ['the sea', { ...fernholm, terrain: 'sea', race: null }],
  ] as const)('trained Druid 3 in %s earns nothing', ([, theProvince]) => {
    expect(theHealersFeeAHeroEarns('Druidic', 3, theProvince)).toBe(0);
  });
  test('he earns it in a forest of the Dwarves as on plains of Men: 2g', () => {
    expect(theHealersFeeAHeroEarns('Druidic', 3, { ...fernholm, terrain: 'forest', race: 'Dwarf' })).toBe(2);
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
/** Druidic realm 0's report: its next turn's Healers' fees and its tax income, its heroes (in its capital) trained to the Druid given. */
function theReportOf(
  druid: number,
  terror: 'none' | 'lingering' | 'lifted' = 'none',
): { taxIncome: number; healersFeesG?: number; heroes: number } {
  const G = JSON.parse(THE_WORLD) as GameState;
  G.players.forEach((p, i) => {
    p.alignment = i === 0 ? 'Druidic' : 'Neutral';
  });
  const theirs = G.characters.filter((c) => c.player === 0 && c.alive);
  theirs.forEach((c) => {
    c.skills = { ...c.skills, druid };
  });
  // Terror an Evil realm's victory left where they stand (realm 1's), still lingering, or lifted (its stacks gone)
  if (terror !== 'none')
    for (const c of theirs) {
      const prov = G.world.provinces[c.location];
      if (!prov) throw new Error('a hero stands nowhere (staging)');
      Object.assign(prov, { _terrorStacks: terror === 'lingering' ? 2 : 0, _terrorTurn: G.turn, _terrorisedBy: 1 });
    }
  const k: unknown = buildTurnReport(playerView(G, 0)).kingdom;
  return { ...(k as { taxIncome: number; healersFeesG?: number }), heroes: theirs.length };
}

describe("the report's forecast", () => {
  test("next turn's fees are in a Druidic realm's tax income, a line of their own: 2g a hero trained to Druid 3", () => {
    const withIt = theReportOf(3);
    // trained Druid 0 counts 0 (the creed adds from 1): no fee
    const without = theReportOf(0);
    expect(withIt.heroes).toBeGreaterThan(0);
    expect([withIt.healersFeesG, withIt.taxIncome - without.taxIncome]).toEqual([2 * withIt.heroes, 2 * withIt.heroes]);
  });
  // the turn pays no fee where Terror lingers (terrorLingersOnAProvince); a Druidic realm's view tells it where its own
  // heroes stand (the maintainer's answer of 22 December 2026), and the forecast asks it
  test('Terror lingering where its heroes stand: no fee forecast; Terror lifted there: the fee again', () => {
    const lingering = theReportOf(3, 'lingering');
    const lifted = theReportOf(3, 'lifted');
    expect([lingering.healersFeesG, lifted.healersFeesG]).toEqual([0, 2 * lifted.heroes]);
  });
  test('the view tells a Druidic realm whether Terror lingers only where its own heroes stand; a realm of another creed, nowhere', () => {
    const G = JSON.parse(THE_WORLD) as GameState;
    G.players.forEach((p, i) => {
      p.alignment = i === 0 ? 'Druidic' : 'Neutral';
    });
    const whereItIsTold = (realm: number) =>
      playerView(G, realm)
        .provinces.filter((pv) => pv.terrorLingersWhereItsHeroStands !== undefined)
        .map((pv) => pv.id)
        .sort((a, b) => a - b);
    const whereItsHeroesStand = [
      ...new Set(G.characters.filter((c) => c.player === 0 && c.alive).map((c) => c.location)),
    ].sort((a, b) => a - b);
    expect(whereItsHeroesStand.length).toBeGreaterThan(0);
    expect([whereItIsTold(0), whereItIsTold(1)]).toEqual([whereItsHeroesStand, []]);
  });
});
