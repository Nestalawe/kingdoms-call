// Graves seeded at the world's making (B-09h item 10, R-350): every humanoid province of a new world holds none, one
// or two graves (a quarter none, a half one, a quarter two, by the world's dice), each an Average company of a kind
// drawn by lot from those the province recruits (garrisons and fleets left out), of its race. No wild or sea province
// holds one; capitals count. Every world, with an Undead realm or none.
// Level 1 (unit): the seeding on a small world made in the test with its dice fixed; and a whole new world made on the
// engine's modules (generateNewGame, seeded), read for what the rule promises of every province. Not higher: no turn
// runs. The new world's outcome is read whole, not one die's: every province, whatever the seed draws.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import {
  botWorld,
  loadTheEngineOnItsModules,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { theGravesSeededInEveryHumanoidProvince } from '../../src/engine/world/the-graves-seeded-in-every-humanoid-province-at-the-worlds-making.ts';
import { isTheRaceTheWildsOrOneOfItsSubRaces } from '../../src/engine/rules-on-plain-values/whether-a-race-is-the-wilds-or-one-of-its-sub-races.ts';
import { KC_UNIT_CLASS } from '../../src/content/kingdoms-call-data.ts';

interface AGrave {
  type: string;
  quality: string;
  race: string;
  unitName: string;
}
interface AProvince {
  id: number;
  terrain: string;
  race: string;
  armyTypes: string[];
  battleGraves?: AGrave[];
}

/** Fernwick (Human, plain), Varn's Ford (Human, recruiting two kinds and a garrison), the Thornwood (the wilds' Beasts)
 *  and the Grey Sound (sea). */
const aWorld = (): AProvince[] => [
  { id: 0, terrain: 'plain', race: 'Human', armyTypes: ['Men-at-Arms'] },
  { id: 1, terrain: 'hills', race: 'Human', armyTypes: ['Men-at-Arms', 'Longbowmen', KC_UNIT_CLASS.garrison[0] ?? ''] },
  { id: 2, terrain: 'forest', race: 'Primal:Wolf', armyTypes: ['Dire Wolves'] },
  { id: 3, terrain: 'sea', race: 'Human', armyTypes: ['War Galleys'] },
];
/** Dice that give the listed values in turn (then 0). */
const theDice = (values: number[]) => () => values.shift() ?? 0;

describe('the seeding, its dice fixed', () => {
  test('a die under a quarter gives none, under three quarters one, else two; each Average, of a kind it recruits', () => {
    const provinces = aWorld();
    // Fernwick: 0.9 → two, both Men-at-Arms; Varn's Ford: 0.5 → one, its kind's die 0.7 → the second, Longbowmen
    theGravesSeededInEveryHumanoidProvince(provinces, theDice([0.9, 0, 0, 0.5, 0.7]));
    expect(provinces.map((p) => (p.battleGraves ?? []).map((g) => [g.type, g.quality, g.race]))).toEqual([
      [
        ['Men-at-Arms', 'Average', 'Human'],
        ['Men-at-Arms', 'Average', 'Human'],
      ],
      [['Longbowmen', 'Average', 'Human']],
      [],
      [],
    ]);
  });
  test('a die under a quarter gives none', () => {
    const provinces = aWorld();
    theGravesSeededInEveryHumanoidProvince(provinces, theDice([0.2, 0.2]));
    expect(provinces.map((p) => p.battleGraves?.length ?? 0)).toEqual([0, 0, 0, 0]);
  });
});

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
const world = JSON.parse(botWorld(engine, 3, { cols: 10, rows: 8 })) as { world: { provinces: AProvince[] } };
describe('a new world', () => {
  const theProvinces = world.world.provinces;
  const isHumanoid = (p: AProvince) => p.terrain !== 'sea' && !isTheRaceTheWildsOrOneOfItsSubRaces(p.race);
  test('every humanoid province holds none, one or two graves, each Average and of a kind it recruits', () => {
    const humanoid = theProvinces.filter(isHumanoid);
    expect(humanoid.length).toBeGreaterThan(0);
    for (const p of humanoid) {
      const graves = p.battleGraves ?? [];
      expect(graves.length, `province ${String(p.id)}`).toBeLessThanOrEqual(2);
      for (const g of graves)
        expect([p.armyTypes.includes(g.type), g.quality, g.race]).toEqual([true, 'Average', p.race]);
    }
    expect(humanoid.some((p) => (p.battleGraves ?? []).length > 0)).toBe(true);
  });
  test('no wild or sea province holds one', () => {
    expect(theProvinces.filter((p) => !isHumanoid(p) && (p.battleGraves ?? []).length > 0)).toEqual([]);
  });
});
