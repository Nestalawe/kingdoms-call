// What the world's making deals, on maps staged so the dice can't miss it: the guards the whole-world tests lean on,
// that each kind of province they check is really dealt, held here whatever the dice.
//   - the seas by kind (S6, called directly on six staged seas): on a die under the primal share every sea is a
//     prosperous sea, and its three beasts are dealt the least dealt first (R-252), so each of Sea Giants, Eldritch
//     Kraken and Great Turtles is dealt twice, with its beast's race, a tax of 4 to 6 and its own defenders; on a die
//     in the poor waters' share every sea is poor waters, whale waters and shark waters dealt three each;
//   - the province pass (S3, called directly on an open 8×5 map of every terrain that has wild Creatures): the wild
//     country is two cells or more (its share of the 40, rounded), the second always of the kind the first isn't, so
//     it holds Creature provinces, and each one's beast is in its terrain's pool;
//   - the units an ordinary province offers (S3 then S4, on an open map of plain land): a die under the chance of the
//     fewer gives each province of a people two of its own land units, a die at or above it three (or all of a
//     two-unit list), and the chance is three in four, as the rule says;
//   - a neutral province's mix (bestNeutralMix, on a Dwarven mountain province offering Dwarven Guard and Mountain
//     Guns, two Average defenders): the most effective mix is one of each, so a mix of types is something a neutral
//     province fields.
// The whole-world tests check every province they find on worlds made from KC_SEED; these cases replace the counts
// they once made of what the dice dealt there (since B-31's sweep): scenario/the-new-creatures-are-dealt-…,
// scenario/shark-waters-are-half-the-poor-seas-…, simulation/an-ordinary-province-offers-two-or-three-units-…,
// simulation/every-neutral-province-fields-the-most-effective-mix-….
//
// Level 1 (unit): each stage called directly on the set-up's (S0's) tables, every cell's terrain staged and the dice
// fixed (kcRng.use); bestNeutralMix draws no dice. Not lower: what a stage deals is worked out inside it.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { kcRng } from '../../src/engine/rng.ts';
import { KC_UNIT_CLASS, PROVINCE_ARMIES_P } from '../../src/content/kingdoms-call-data.ts';
import { THE_WILD_CREATURES_BY_TERRAIN } from '../../src/content/the-worlds-making-its-name-pools-sea-features-wild-beasts-fleets-skill-pools-and-the-bots-realms.ts';
import {
  THE_PROVINCE_POOLS_AND_THEIR_CHANCES,
  THE_SEAS_BY_KIND,
} from '../../src/content/the-worlds-making-its-numbers-by-stage-the-sea-the-capitals-the-taxes-the-lairs-the-seas-the-homes-and-the-heroes.ts';
import { theSetUpTheMapsGridAndTheProvincesNames } from '../../src/engine/world/the-worlds-making/s00-the-set-up-the-maps-grid-and-the-provinces-names.ts';
import { everyProvinceMadeItsTerrainTaxArmiesAndLairs } from '../../src/engine/world/the-worlds-making/s03-every-province-made-its-terrain-tax-armies-and-lairs.ts';
import { theRacesDealtToTheirHeartlandsInEqualShares } from '../../src/engine/world/the-worlds-making/s04-the-races-dealt-to-their-heartlands-in-equal-shares.ts';
import { theSeasByKindPrimalPoorWatersAndOpenWater } from '../../src/engine/world/the-worlds-making/s06-the-seas-by-kind-primal-poor-waters-and-open-water.ts';
import type {
  ACellsTailoring,
  ATerrainOfTheMaking,
} from '../../src/engine/world/the-worlds-making/what-every-stage-shares-the-shapes-it-hands-on-and-its-two-checks.ts';
import { bestNeutralMix } from '../../src/engine/units/drill-and-spoils.ts';

/** A world of `cols`×`rows` cells, each cell's terrain `terrainOf` its id, made by S0 and S3 (and S4 when `races`) on
 *  the die `die`, nothing tailored; S6 too when `seas`. Its set-up, the provinces filled in. */
function theStagedWorld(
  cols: number,
  rows: number,
  terrainOf: (id: number) => ATerrainOfTheMaking,
  die: number,
  { races = false, seas = false } = {},
) {
  const setUp = theSetUpTheMapsGridAndTheProvincesNames({ setupPlayers: [], sz: { cols, rows }, genOpts: null });
  const constraint: Partial<Record<number, ACellsTailoring>> = {};
  for (let id = 0; id < cols * rows; id++) constraint[id] = { terrain: terrainOf(id), taxBand: null };
  const theDiceBefore = kcRng.use(() => die);
  try {
    everyProvinceMadeItsTerrainTaxArmiesAndLairs({
      ...setUp,
      seaTarget: 0,
      pickLand: () => 'plain',
      constraint,
      SEA_BASE_RATE: 0,
      SEA_CLUSTER_RATE: 0,
    });
    if (races) theRacesDealtToTheirHeartlandsInEqualShares(setUp);
    if (seas) theSeasByKindPrimalPoorWatersAndOpenWater(setUp);
  } finally {
    kcRng.use(theDiceBefore);
  }
  return setUp;
}

/** How many of `provinces` hold each beast (their pool's one type), by the beast's name. */
const theBeastsHeld = (provinces: readonly { readonly armyTypes: readonly string[] }[]) => {
  const held: Record<string, number> = {};
  for (const p of provinces) {
    const beast = p.armyTypes[0];
    if (beast !== undefined) held[beast] = (held[beast] ?? 0) + 1;
  }
  return held;
};

describe('the seas by kind: the sea pass called directly on six staged seas', () => {
  const sixSeas = (die: number) =>
    theStagedWorld(3, 2, () => 'sea', die, { seas: true }).provinces.filter((p) => p.terrain === 'sea');

  /** A die in the poor waters' share: halfway between the primal share's top and the poor waters'. */
  const IN_THE_POOR_WATERS =
    (THE_SEAS_BY_KIND.theDieUnderWhichASeaIsPrimal + THE_SEAS_BY_KIND.theDieUnderWhichASeaIsPoorWaters) / 2;
  test('on a die under the primal share, the three prosperous beasts are dealt two each: the Great Turtles among them', () => {
    const seas = sixSeas(0);
    expect(seas).toHaveLength(6);
    expect(theBeastsHeld(seas)).toEqual({ 'Sea Giants': 2, 'Eldritch Kraken': 2, 'Great Turtles': 2 });
    for (const p of seas) {
      expect(p.tax).toBeGreaterThanOrEqual(4);
      expect(p.tax).toBeLessThanOrEqual(6);
      expect(p.neutralDefenders.length).toBeGreaterThan(0);
      expect(p.neutralDefenders.every((d) => d.type === p.armyTypes[0] && d.race === 'Primal')).toBe(true);
    }
    expect(seas.find((p) => p.armyTypes[0] === 'Great Turtles')?.race).toBe('Primal:Great Turtle');
  });
  test('on a die in the poor waters, whale waters and shark waters are dealt three each', () => {
    const seas = sixSeas(IN_THE_POOR_WATERS);
    expect(seas).toHaveLength(6);
    const held = theBeastsHeld(seas);
    expect(held).toEqual({ 'Whale Cohort': 3, 'Shark Shoals': 3 });
    expect(seas.filter((p) => p.race === 'Primal:Shark').every((p) => p.tax >= 2 && p.tax <= 3)).toBe(true);
  });
});

describe('the wild country: the province pass called directly on an open map of every Creature terrain', () => {
  const TERRAINS = Object.keys(THE_WILD_CREATURES_BY_TERRAIN) as ATerrainOfTheMaking[];
  const CREATURES = new Set<string>(KC_UNIT_CLASS.creature);
  test.each([0, 0.5, 0.999])("on the die %s: Creature provinces are dealt, each its terrain's beast", (die) => {
    const pool: Readonly<Partial<Record<string, readonly string[]>>> = THE_WILD_CREATURES_BY_TERRAIN;
    const { provinces } = theStagedWorld(8, 5, (id) => TERRAINS[id % TERRAINS.length] ?? 'plain', die);
    const creatures = provinces.filter((p) => CREATURES.has(p.armyTypes[0] ?? '') && p.race?.startsWith('Primal'));
    // two wild cells or more, and the second always takes the kind the first didn't: one is a Creature province
    expect(Math.round(THE_PROVINCE_POOLS_AND_THEIR_CHANCES.theShareOfLandThatIsWild * 40)).toBeGreaterThanOrEqual(2);
    expect(creatures.length).toBeGreaterThan(0);
    expect(creatures.filter((p) => !(pool[p.terrain] ?? []).includes(p.armyTypes[0] ?? ''))).toEqual([]);
  });
});

describe('the units an ordinary province offers: S3 and S4 called directly on an open map of plain land', () => {
  const theUnitTypes = THE_PROVINCE_POOLS_AND_THEIR_CHANCES.theUnitTypesAHumanoidProvinceOffers;
  const SEA = new Set<string>(KC_UNIT_CLASS.sea);
  const cells: Readonly<Partial<Record<string, Readonly<Partial<Record<string, readonly string[]>>>>>> =
    PROVINCE_ARMIES_P;
  const ownLand = (types: readonly string[]) => types.filter((u) => !/garrison/i.test(u) && !SEA.has(u));
  /** Each ordinary province's land units offered, and how many its people's list holds. */
  const offered = (die: number) =>
    theStagedWorld(8, 5, () => 'plain', die, { races: true })
      .provinces.filter((p) => p.terrain !== 'sea' && !(p.race ?? '').startsWith('Primal'))
      .map((p) => ({
        offers: ownLand(p.armyTypes).length,
        list: ownLand(cells[p.terrain]?.[p.race ?? ''] ?? []).length,
      }));

  test('two three times in four: the chance of the fewer is three in four', () => {
    expect(theUnitTypes).toEqual({ theChanceOfTheFewer: 0.75, theFewer: 2, theMore: 3 });
  });
  test('on a die under the chance of the fewer, every province offers two of its own land units', () => {
    const all = offered(theUnitTypes.theChanceOfTheFewer - 0.01);
    expect(all.length).toBeGreaterThan(0);
    expect(all.filter((o) => o.offers !== Math.min(2, o.list))).toEqual([]);
  });
  test('on a die at the chance of the fewer or above, every province offers three, or all of a shorter list', () => {
    const all = offered(theUnitTypes.theChanceOfTheFewer);
    expect(all.length).toBeGreaterThan(0);
    expect(all.some((o) => o.list >= 3)).toBe(true);
    expect(all.filter((o) => o.offers !== Math.min(3, o.list))).toEqual([]);
  });
});

test("a neutral province's most effective mix can be a mix of types: one Dwarven Guard and one Mountain Guns", () => {
  expect(
    bestNeutralMix(
      ['Dwarven Guard', 'Mountain Guns', 'Dwarf Garrison', 'Dwarf Ironclads'],
      ['Average', 'Average'],
      'mountain',
      'Dwarven',
    ),
  ).toEqual(['Dwarven Guard', 'Mountain Guns']);
});
