// Mercenary bands seeded at the world's making (batch E item 14, R-498, R-499): every humanoid province of a new world
// but the capitals holds no band or one (half the provinces none, half one, by the world's dice), each an Average
// company of a land kind drawn by lot from those the province recruits (garrisons and fleets left out), of its race,
// standing in it for any realm to hire. No wild or sea province, and no realm's home, holds one. A band so made carries
// nothing a band made in play doesn't, so from turn 1 it retires and marches as any band (R-390).
// Level 1 (unit): the seeding on a small world made in the test with its dice fixed; and a whole new world made on the
// engine's modules (generateNewGame, seeded), read for what the rule promises of every province. Not higher: no turn
// runs. The new world's outcome is read whole, not one die's: every province, whatever the seed draws.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import {
  botWorld,
  loadTheEngineOnItsModules,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { theMercenaryBandsSeededInEveryHumanoidProvince } from '../../src/engine/world/the-mercenary-bands-seeded-in-every-humanoid-province-at-the-worlds-making.ts';
import { isTheRaceTheWildsOrOneOfItsSubRaces } from '../../src/engine/rules-on-plain-values/whether-a-race-is-the-wilds-or-one-of-its-sub-races.ts';
import { KC_UNIT_CLASS } from '../../src/content/kingdoms-call-data.ts';

interface ABand {
  type: string;
  quality: string;
  race: string;
  unitName: string;
  location: number;
  isSea: boolean;
  id: string;
}
interface AProvince {
  id: number;
  terrain: string;
  race: string;
  armyTypes: string[];
}

const theGarrison = KC_UNIT_CLASS.garrison[0] ?? '';
const theFleet = KC_UNIT_CLASS.sea[0] ?? '';
/** Fernwick (Human, plain), Varn's Ford (Human, recruiting two kinds, a garrison and a fleet), the Thornwood (the
 *  wilds' Beasts), the Grey Sound (sea), and Highmoor (a Human realm's home). */
const aWorld = (): AProvince[] => [
  { id: 0, terrain: 'plain', race: 'Human', armyTypes: ['Men-at-Arms'] },
  { id: 1, terrain: 'hills', race: 'Human', armyTypes: [theGarrison, 'Men-at-Arms', theFleet, 'Longbowmen'] },
  { id: 2, terrain: 'forest', race: 'Primal:Wolf', armyTypes: ['Dire Wolves'] },
  { id: 3, terrain: 'sea', race: 'Human', armyTypes: ['War Galleys'] },
  { id: 4, terrain: 'plain', race: 'Human', armyTypes: ['Men-at-Arms'] },
];
const theHomes = [4];
/** Dice that give the listed values in turn (then 0.99), and count how many were drawn. */
const theDice = (values: number[]) => {
  const dice = Object.assign(() => (dice.drawn++, values.shift() ?? 0.99), { drawn: 0 });
  return dice;
};

describe('the seeding, its dice fixed', () => {
  test('a die of a half or more gives one band, Average, of a land kind it recruits, never a garrison or a fleet', () => {
    // Fernwick: 0.5 → one, Men-at-Arms (its kind's die 0); Varn's Ford: 0.7 → one, its kind's die 0.6 → the second of
    // its two land kinds, Longbowmen
    const dice = theDice([0.5, 0, 0.7, 0.6]);
    const bands = theMercenaryBandsSeededInEveryHumanoidProvince(aWorld(), theHomes, dice);
    expect(bands.map(({ unitName, ...b }) => ({ ...b, named: unitName !== '' }))).toEqual([
      {
        type: 'Men-at-Arms',
        quality: 'Average',
        race: 'Human',
        location: 0,
        isSea: false,
        id: 'merc_t0_1',
        named: true,
      },
      {
        type: 'Longbowmen',
        quality: 'Average',
        race: 'Human',
        location: 1,
        isSea: false,
        id: 'merc_t0_2',
        named: true,
      },
    ]);
    // two dice a province with a band; none for the wilds, the sea or the home
    expect(dice.drawn).toBe(4);
  });
  test('a die under a half gives none, and draws no die for its kind', () => {
    const dice = theDice([0.49, 0.2]);
    expect(theMercenaryBandsSeededInEveryHumanoidProvince(aWorld(), theHomes, dice)).toEqual([]);
    expect(dice.drawn).toBe(2);
  });
  test('every land kind can be drawn, and only those: a garrison and a fleet never', () => {
    const theKinds = new Set<string>();
    for (const die of [0, 0.25, 0.5, 0.75, 0.999]) {
      const [band] = theMercenaryBandsSeededInEveryHumanoidProvince(
        [aWorld()[1] ?? aWorld()[0]],
        [],
        theDice([0.9, die]),
      );
      theKinds.add(band?.type ?? '');
    }
    expect([...theKinds].sort()).toEqual(['Longbowmen', 'Men-at-Arms']);
  });
});

// the seed pinned, not the run's KC_SEED: the world must hold one band at least, which only the dice make so
// the run's seed (npm test sets KC_SEED; the nightly varies it), 1 when none is set
const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const engine = await loadTheEngineOnItsModules({ seed: SEED });
const world = JSON.parse(botWorld(engine, 3, { cols: 10, rows: 8 })) as {
  world: { provinces: AProvince[] };
  players: { homeProvinceId: number }[];
  mercenaries: ABand[];
};
describe('a new world', () => {
  const theProvinces = world.world.provinces;
  const theCapitals = new Set(world.players.map((r) => r.homeProvinceId));
  const isHumanoid = (p: AProvince) => p.terrain !== 'sea' && !isTheRaceTheWildsOrOneOfItsSubRaces(p.race);
  const theBandsIn = (p: AProvince) => world.mercenaries.filter((b) => b.location === p.id);
  test('every humanoid province but the capitals holds no band or one, Average, of a land kind it recruits', () => {
    const theLandKinds = (p: AProvince) =>
      p.armyTypes.filter((t) => !KC_UNIT_CLASS.garrison.includes(t) && !KC_UNIT_CLASS.sea.includes(t));
    for (const p of theProvinces.filter((q) => isHumanoid(q) && !theCapitals.has(q.id))) {
      const bands = theBandsIn(p);
      expect(bands.length, `province ${String(p.id)}`).toBeLessThanOrEqual(1);
      for (const b of bands)
        expect([theLandKinds(p).includes(b.type), b.quality, b.race, b.isSea]).toEqual([
          true,
          'Average',
          p.race,
          false,
        ]);
    }
    expect(world.mercenaries.length).toBeGreaterThan(0);
  });
  test('no wild or sea province, and no capital, holds one', () => {
    expect(theProvinces.filter((p) => (!isHumanoid(p) || theCapitals.has(p.id)) && theBandsIn(p).length > 0)).toEqual(
      [],
    );
  });
  test('each band is shaped as any band made in play, named once, and numbered merc_t0_1 on', () => {
    world.mercenaries.forEach((b, i) => {
      expect(Object.keys(b).sort()).toEqual(['id', 'isSea', 'location', 'quality', 'race', 'type', 'unitName']);
      expect(b.id).toBe(`merc_t0_${String(i + 1)}`);
      expect(b.unitName).not.toBe('');
    });
    expect(new Set(world.mercenaries.map((b) => b.unitName)).size).toBe(world.mercenaries.length);
  });
});
