// A neutral province's mix is scored on the battle grid by the world's making's own rule, not by the bots' estimate
// (#956). The world's making fields each neutral province's strongest mix of its own units (bestNeutralMix, Toby's
// item 13 of 13 October 2026); it scored each mix with the bots' battle estimate (botBattleForce), so a weight the
// bots' estimate reads on that path would have changed how every world is made. It now scores a mix with the strength
// of a host with no commander and no realm on the battle grid, and never calls the bots' estimate (asserted on a
// counting stand-in for it); and over every three neighbouring land unit types, every ground, three races and three
// deals of qualities (one of more companies than the widest land front holds, so lines stand behind it) it picks the
// very mix the bots' estimate picked (the estimate, called as the world's making called it, is the reference), so no
// world is made differently.
//
// Level 1 (unit): bestNeutralMix called directly on plain values, the bots' module a vi.mock stand-in that counts the
// estimate's calls and hands each to the real one. Not lower: a static test can't run the score, and the question is
// which mix it picks.
import '../lib/the-whole-engine.ts';
import { describe, expect, test, vi } from 'vitest';
import type * as TheBotsIntel from '../../src/engine/bots/intel.ts';
import { botBattleForce } from '../../src/engine/bots/intel.ts';
import { bestNeutralMix } from '../../src/engine/units/drill-and-spoils.ts';
import { BATTLE_FRONT_RANGE } from '../../src/engine/battle/lines.ts';
import { UNIT_BASE_STR } from '../../src/engine/rules-on-plain-values/unit-types-and-base-strength.ts';
import { SEA_TYPES_GEN } from '../../src/engine/world/tables.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';

const theEstimatesCalls = vi.hoisted(() => ({ count: 0 }));
vi.mock('../../src/engine/bots/intel.ts', async (importOriginal) => {
  const theModule = await importOriginal<typeof TheBotsIntel>();
  return {
    ...theModule,
    botBattleForce: (...theArguments: Parameters<typeof theModule.botBattleForce>) => {
      theEstimatesCalls.count++;
      return theModule.botBattleForce(...theArguments);
    },
  };
});

/** The mix the bots' estimate picks, as the world's making picked it before #956: every mix of the slots' count
 *  from the province's land types (repeats allowed, in the types' order), the first strictly best kept. */
function theMixTheBotsEstimatePicks(
  armyTypes: readonly string[],
  quals: readonly string[],
  terrain: string,
  race: string | null,
): string[] | null {
  const types = [...new Set(armyTypes.filter((t) => !t.toLowerCase().includes('garrison') && !SEA_TYPES_GEN.has(t)))];
  const n = quals.length;
  if (types.length < 2 || !n) return null;
  const G = { players: [], turn: -1 };
  let best: string[] | null = null;
  let bestF = -1;
  const pick: string[] = [];
  const walk = (from: number) => {
    if (pick.length === n) {
      const armies = pick.map((t, i) => ({ type: t, quality: quals[i], race }));
      const f = botBattleForce(theInputAComputerRealmPlansFrom(G as unknown as GameState, 0), null, armies, terrain, {
        defending: true,
      });
      if (f > bestF + 1e-9) {
        bestF = f;
        best = pick.slice();
      }
      return;
    }
    for (let i = from; i < types.length; i++) {
      pick.push(types[i] ?? '');
      walk(i);
      pick.pop();
    }
  };
  walk(0);
  return best;
}

const theLandTypes = Object.keys(UNIT_BASE_STR)
  .filter((t) => !t.toLowerCase().includes('garrison') && !SEA_TYPES_GEN.has(t))
  .sort();
const theGrounds = Object.keys(BATTLE_FRONT_RANGE);
const theRaces = [null, 'Elven', 'Orcish'];
const theDeals = [
  ['Average', 'Veteran', 'Green'],
  ['Elite', 'Crack'],
  // more companies than the widest land front (8), so lines stand behind it
  ['Green', 'Average', 'Veteran', 'Crack', 'Elite', 'Average', 'Green', 'Veteran', 'Average'],
];

describe("a neutral province's mix (bestNeutralMix)", () => {
  test("never calls the bots' estimate", () => {
    theEstimatesCalls.count = 0;
    const theMix = bestNeutralMix(['Infantry', 'Archers', 'Cavalry'], ['Average', 'Veteran'], 'plain', 'Human');
    expect(theMix).not.toBeNull();
    expect(theEstimatesCalls.count).toBe(0);
  });
  test("picks the mix the bots' estimate picked, on every ground, race and deal", () => {
    expect(theLandTypes.length).toBeGreaterThan(10);
    let theCasesCompared = 0;
    for (let k = 0; k + 3 <= theLandTypes.length; k++) {
      const theTypes = theLandTypes.slice(k, k + 3);
      for (const terrain of theGrounds)
        for (const race of theRaces)
          for (const quals of theDeals) {
            expect(
              bestNeutralMix(theTypes, quals, terrain, race),
              `${theTypes.join('/')} ${terrain} ${race ?? 'no race'}`,
            ).toEqual(theMixTheBotsEstimatePicks(theTypes, quals, terrain, race));
            theCasesCompared++;
          }
    }
    expect(theCasesCompared).toBe((theLandTypes.length - 2) * theGrounds.length * theRaces.length * theDeals.length);
  });
});
