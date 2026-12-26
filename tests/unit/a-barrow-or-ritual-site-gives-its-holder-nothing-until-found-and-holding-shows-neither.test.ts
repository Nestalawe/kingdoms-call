// R-532: a barrow or a ritual site is found as a lair is. Holding its province shows neither, and until its holder
// has found it, it gives that realm nothing. What is checked here: the one check of "found" (discovered, an older
// save's discovery for everyone, or the province explored far enough for the feature to show); the barrows a realm
// holds and has found; that a barrow's graves fill only for a holder that has found it; that a new world mixes each
// site in among its province's lairs with no die, makes the ritual site beside a Pagan capital and the barrow near an
// Undead capital known to that realm, and carries the save's mark; and that a running game's save, which has no mark,
// is mended once: each realm is given the sites in the provinces it holds, and a site in land it takes later is not.
// The realm's view (no unfound site in a province it holds) is in what-each-realm-may-see-of-the-world.test.ts.
//
// Level 1 (unit): the functions called directly on plain values, world generation from fixed seeds, and the upgrade on
// a copy of a made world. Not lower: the placing reads a whole map. Not higher: no turn is needed.
import '../lib/the-whole-engine.ts';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { kcRng } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { getNeighborsP } from '../../src/engine/world/map-helpers.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { theGravesOfTheBarrowsRefilled } from '../../src/engine/world/the-barrow-dead-graves-that-keep-and-fill-in-a-barrow.ts';
import {
  doesAProvinceHoldABarrowARealmHasFound,
  doesAProvinceHoldARitualSiteARealmHasFound,
  everyBarrowAndRitualSiteARealmHoldsKnownToIt,
  hasARealmFoundTheFeatureAtAPlace,
  theBarrowsAndRitualSitesMixedInAmongTheLairs,
  theBarrowsARealmHoldsAndHasFound,
} from '../../src/engine/world/the-barrows-and-ritual-sites-a-realm-has-found.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';

const consoleLog = console.log;
beforeAll(() => {
  console.log = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
});

describe('the one check of "found"', () => {
  const lair = { discovered: false, discoveredBy: [] };
  const barrow = (by: number[]) => ({ barrow: true, discovered: by.length > 0, discoveredBy: by });
  test('a realm has found a feature it discovered, and no other realm has', () => {
    const prov = { owner: 0, features: [lair, barrow([1])] };
    expect([0, 1, null].map((realm) => hasARealmFoundTheFeatureAtAPlace(prov, 1, realm))).toEqual([false, true, false]);
    expect(doesAProvinceHoldABarrowARealmHasFound(prov, 0), 'its holder has not').toBe(false);
    expect(doesAProvinceHoldABarrowARealmHasFound(prov, 1)).toBe(true);
  });
  test('…or one its province is explored far enough to show: the second of two features at 100%', () => {
    const prov = {
      owner: 0,
      features: [lair, { ritualSite: true, discoveredBy: [] }],
      exploredBy: { '0': 99, '2': 100 },
    };
    expect([0, 2].map((realm) => doesAProvinceHoldARitualSiteARealmHasFound(prov, realm))).toEqual([false, true]);
  });
  test('…or one an older save discovered for everyone', () => {
    const prov = {
      features: [
        { barrow: true, _legacyAll: true, discoveredBy: [] },
        { barrow: true, discovered: true },
      ],
    };
    expect([0, 1].map((place) => hasARealmFoundTheFeatureAtAPlace(prov, place, 3))).toEqual([true, true]);
  });
  test('the barrows a realm holds and has found: an unfound one counts nothing', () => {
    const provinces = [
      { owner: 0, features: [barrow([0])] },
      { owner: 0, features: [barrow([])] },
      { owner: 0, features: [barrow([1])] },
      { owner: 1, features: [barrow([0])] },
      null,
    ];
    expect(theBarrowsARealmHoldsAndHasFound(provinces, 0)).toBe(1);
    expect(theBarrowsARealmHoldsAndHasFound(provinces, null)).toBe(0);
  });
  test("a barrow's graves fill only for a holder that has found it, and no die is drawn for the other", () => {
    const aBarrowProvince = (id: number) => ({
      id,
      owner: 0,
      race: 'Human',
      armyTypes: ['Pikemen'],
      features: [{ barrow: true }],
      battleGraves: [],
    });
    const provinces = [aBarrowProvince(1), aBarrowProvince(2)];
    let draws = 0;
    const told = theGravesOfTheBarrowsRefilled(
      provinces,
      [{ alignment: 'Undead' }],
      () => {
        draws++;
        return 0;
      },
      (p) => p.id === 2,
    );
    expect(told.map((t) => t.provinceId)).toEqual([2]);
    expect(provinces.map((p) => p.battleGraves.length > 0)).toEqual([false, true]);
    expect(draws, 'dice for the found barrow alone').toBeGreaterThan(0);
  });
});

describe('a new world', () => {
  test('each site takes a place among its province’s lairs worked out from the province’s id: no die, the lairs in their order', () => {
    const L = (name: string): { name: string; ritualSite?: boolean; barrow?: boolean } => ({ name });
    const site = { name: 'the Stones', ritualSite: true };
    const mound = { name: 'the Mound', barrow: true };
    const provinces = [
      { id: 7, features: [L('a'), L('b'), site] }, // 7 % 3 = 1
      { id: 9, features: [L('a'), L('b'), site] }, // 9 % 3 = 0
      { id: 8, features: [L('a'), L('b'), site] }, // 8 % 3 = 2: last, as before
      { id: 4, features: [L('a'), site, mound] }, // the site at 4 % 2 = 0, then the mound at 5 % 3 = 2
      { id: 5, features: [site] },
      { id: 6, features: [L('a'), L('b')] },
      null,
    ];
    theBarrowsAndRitualSitesMixedInAmongTheLairs(provinces);
    expect(provinces.map((p) => p?.features.map((f) => f.name).join(','))).toEqual([
      'a,the Stones,b',
      'the Stones,a,b',
      'a,b,the Stones',
      'the Stones,a,the Mound',
      'the Stones',
      'a,b',
      undefined,
    ]);
  });

  /** A world of three bot realms from `seed`: Undead, Pagan and Neutral. */
  function aWorld(seed: number): GameState {
    kcRng.seed(seed);
    const creeds = ['Undead', 'Pagan', 'Neutral'];
    const G: unknown = generateNewGame(
      generateBotSetups([], 3, 0).map((b, i) => ({
        ...b,
        alignment: creeds[i] ?? 'Neutral',
        gamePlayerId: 'gp' + String(b.id),
        name: b.kingdomName,
      })),
      { cols: 10, rows: 8 },
      999,
      { seaPct: 20 },
    );
    return JSON.parse(JSON.stringify(G)) as GameState;
  }
  interface ASite {
    barrow?: boolean;
    ritualSite?: boolean;
    discovered?: boolean;
    discoveredBy?: number[];
  }
  const sitesOf = (p: { features: unknown[] }) => (p.features as ASite[]).filter((f) => !!f.barrow || !!f.ritualSite);

  test.for([11, 23, 47])(
    'seed %i: the home sites are known to their realms, no other site to anyone, and the world carries its mark',
    (seed) => {
      const G = aWorld(seed);
      const { cols, rows, provinces } = G.world;
      expect((G as { _sitesHeldKnownV1?: boolean })._sitesHeldKnownV1).toBe(true);
      const besideHome = (seat: number) => {
        const home = provinces[G.players[seat]?.homeProvinceId ?? -1];
        return home ? getNeighborsP(home, cols, rows, provinces) : [];
      };
      // the Pagan realm (seat 1): each ritual site beside its capital, and there is one (R-227)
      const theStones = besideHome(1).flatMap((p) => sitesOf(p).filter((f) => f.ritualSite));
      expect(theStones.length).toBeGreaterThan(0);
      expect(theStones.map((f) => f.discoveredBy)).toEqual(theStones.map(() => [1]));
      // the Undead realm (seat 0): exactly one barrow known to it, and no barrow known to another
      const theBarrows = provinces.flatMap((p) => sitesOf(p).filter((f) => f.barrow));
      expect(theBarrows.filter((f) => (f.discoveredBy ?? []).length > 0).map((f) => f.discoveredBy)).toEqual([[0]]);
      // every other site is unfound
      const known = provinces.flatMap((p) => sitesOf(p)).filter((f) => (f.discoveredBy ?? []).length > 0);
      expect(known.length).toBe(theStones.length + 1);
      // each province's single site sits at the place its id gives among the features
      const single = provinces.filter((p) => sitesOf(p).length === 1 && p.features.length > 1);
      expect(single.length).toBeGreaterThan(0);
      expect(single.map((p) => (p.features as ASite[]).findIndex((f) => !!f.barrow || !!f.ritualSite))).toEqual(
        single.map((p) => p.id % p.features.length),
      );
    },
  );

  test('a running game’s save is mended once: each realm is given the sites in the provinces it holds, and none after', () => {
    const G = aWorld(11);
    const save = G as GameState & { _sitesHeldKnownV1?: boolean };
    const withASite = G.world.provinces.filter((p) => sitesOf(p).some((f) => (f.discoveredBy ?? []).length === 0));
    const [held, taken, free] = withASite;
    if (!held || !taken || !free) throw new Error('could not stage: three provinces with an unfound site');
    Object.assign(held, { owner: 2 });
    Object.assign(taken, { owner: null });
    Object.assign(free, { owner: null });
    delete save._sitesHeldKnownV1; // as a game saved before the rule
    const lairsKnownBefore = JSON.stringify(
      G.world.provinces.map((p) => p.features.filter((f) => !sitesOf({ features: [f] }).length)),
    );
    upgradeGameState(save);
    expect(save._sitesHeldKnownV1).toBe(true);
    const unfound = (p: { features: unknown[] }) => sitesOf(p).filter((f) => !(f.discoveredBy ?? []).includes(2));
    expect(unfound(held), 'the holder keeps what it saw').toEqual([]);
    expect(
      sitesOf(free).every((f) => (f.discoveredBy ?? []).length === 0),
      'land no realm holds: untouched',
    ).toBe(true);
    expect(
      JSON.stringify(G.world.provinces.map((p) => p.features.filter((f) => !sitesOf({ features: [f] }).length))),
    ).toBe(lairsKnownBefore);
    // land taken after the mend: its site must be found
    Object.assign(taken, { owner: 2 });
    upgradeGameState(save);
    expect(unfound(taken).length, 'no second mend').toBeGreaterThan(0);
  });

  test('the mend leaves a site an older save discovered for everyone as it is', () => {
    const everyones = { barrow: true, discovered: true };
    const provinces = [
      { owner: 1, features: [everyones, { ritualSite: true, discovered: false }, { discovered: false }] },
    ];
    expect(everyBarrowAndRitualSiteARealmHoldsKnownToIt(provinces)).toBe(1);
    expect(provinces[0]?.features).toEqual([
      { barrow: true, discovered: true },
      { ritualSite: true, discovered: true, discoveredBy: [1] },
      { discovered: false },
    ]);
  });
});
