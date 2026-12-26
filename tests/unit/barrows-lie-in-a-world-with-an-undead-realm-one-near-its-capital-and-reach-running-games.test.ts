// Barrows lie in a world with an Undead realm, one near its capital, and reach running games (R-331 to
// R-334). World generation places a barrow in a fifth of the land provinces (the row's share, rounded), only when an
// Undead realm plays (R-332): one of them one or two hexes from the Undead capital, never the capital itself, one no
// realm holds if there is one (R-334). A barrow is a site with no guardian, hidden until found, never cleared (R-333);
// holding its province shows it to no realm, and the one near the Undead capital is known to its realm from the start
// (R-532). A save of version 3 is given its barrows once by the upgrade's step to version
// 4, drawn from a stream seeded by the world itself, so two copies of one save gain the same barrows, and a second
// upgrade adds none (R-331). The upgrade keeps the rule of the day it went live, by lot (R-502): the version-3 save
// fixture, its first realm made Undead, gains exactly the barrows that rule gives (a pinned list; a new world's rule
// would give others).
// Staged on worlds of three bot realms made by the engine from fixed seeds (realm 0 made Undead, or Good when the case
// wants no Undead realm); the upgrade called on a copy with its barrows taken away and its version set to 3.
// Level 1 (unit): world generation, the realm's view and the upgrade, called directly. Not lower: the placing reads a
// whole map and its capitals. Not higher: no turn is needed.
import '../lib/the-whole-engine.ts';
import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { THE_BARROWS } from '../../src/content/the-worlds-making-its-numbers-by-stage-the-sea-the-capitals-the-taxes-the-lairs-the-seas-the-homes-and-the-heroes.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { generateBotSetups } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { getNeighborsP } from '../../src/engine/world/map-helpers.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { theBarrowsARunningWorldIsGiven } from '../../src/engine/saves/version-4-the-barrows-a-running-world-is-given.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';

const consoleLog = console.log;
beforeAll(() => {
  console.log = () => undefined;
});
afterAll(() => {
  console.log = consoleLog;
});

/** A world of three bot realms from `seed`, realm 0 of the creed given, the others Good and Neutral. */
function aWorld(seed: number, creedOfRealm0: string): GameState {
  kcRng.seed(seed);
  const creeds = [creedOfRealm0, creedOfRealm0 === 'Good' ? 'Pagan' : 'Good', 'Neutral'];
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
const theLand = (G: GameState) => G.world.provinces.filter((p) => p.terrain !== 'sea');
const theBarrowProvinces = (G: GameState) =>
  G.world.provinces.filter((p) => p.features.some((f) => (f as { barrow?: boolean }).barrow));
/** The ids of the provinces one or two hexes from `id`. */
function withinTwo(G: GameState, id: number): Set<number> {
  const { cols, rows, provinces } = G.world;
  const home = provinces[id];
  if (!home) return new Set();
  const one = getNeighborsP(home, cols, rows, provinces);
  const near = new Set<number>(one.map((p) => p.id));
  for (const p of one) for (const q of getNeighborsP(p, cols, rows, provinces)) near.add(q.id);
  near.delete(id);
  return near;
}

describe('a new world with an Undead realm', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    test(`seed ${String(seed)}: a fifth of the land holds a barrow, one within two hexes of the Undead capital, none in it`, () => {
      const G = aWorld(seed, 'Undead');
      const capital = G.players[0]?.homeProvinceId ?? -1;
      const barrows = theBarrowProvinces(G);
      expect(barrows.length).toBe(Math.round(theLand(G).length * THE_BARROWS.theShareOfTheLandProvinces));
      expect(barrows.map((p) => p.id)).not.toContain(capital);
      expect(barrows.some((p) => withinTwo(G, capital).has(p.id) && p.owner == null)).toBe(true);
      for (const p of barrows) {
        const theBarrow = p.features.filter((f) => (f as { barrow?: boolean }).barrow);
        expect(theBarrow.length).toBe(1);
        expect(theBarrow[0]).toMatchObject({ monster: null, cleared: false, treasure: 0 });
      }
      // hidden until found, but the one near the Undead capital, which its realm knows from the start (R-532)
      const known = barrows.filter((p) => p.features.some((f) => (f as { barrow?: boolean }).barrow && f.discovered));
      expect(known.length).toBe(1);
      expect(withinTwo(G, capital).has(known[0]?.id ?? -1)).toBe(true);
    });
  }

  test('holding a barrow’s province shows it to no realm: it is known once found (R-532)', () => {
    const G = aWorld(1, 'Undead');
    const p = theBarrowProvinces(G).find((q) => !q.features.some((f) => f.discovered));
    if (!p) throw new Error('no unfound barrow');
    Object.assign(p, { owner: 1 });
    G.players[1]?.provinces.push(p.id);
    const seenBy = (realm: number) =>
      playerView(G, realm)
        .provinces.find((q) => q.id === p.id)
        ?.features.some((f) => f.barrow) ?? false;
    expect([seenBy(1), seenBy(2)]).toEqual([false, false]);
    const theBarrow = p.features.find((f) => (f as { barrow?: boolean }).barrow);
    Object.assign(theBarrow ?? {}, { discovered: true, discoveredBy: [1] });
    expect([seenBy(1), seenBy(2)]).toEqual([true, false]);
  });
});

describe('a new world with no Undead realm', () => {
  test('holds no barrow', () => {
    for (const seed of [1, 2, 3]) expect(theBarrowProvinces(aWorld(seed, 'Good'))).toEqual([]);
  });
});

describe('a running game (a save of version 3) is upgraded to version 4', () => {
  /** The world from `seed` as a version-3 save: no barrows, and the version 3. */
  function anOlderSave(seed: number, creed: string): GameState {
    const G = aWorld(seed, creed);
    G.world.provinces.forEach((p) => {
      p.features = p.features.filter((f) => !(f as { barrow?: boolean }).barrow);
    });
    G.schemaVersion = 3;
    return G;
  }
  test('it gains its barrows, the same on two copies; a second upgrade adds none', () => {
    const one = anOlderSave(2, 'Undead');
    const two = structuredClone(one);
    upgradeGameState(one);
    upgradeGameState(two);
    expect(one.schemaVersion).toBe(5); // then version 5's step, which finds nothing here
    const placed = theBarrowProvinces(one).map((p) => p.id);
    expect(placed.length).toBe(Math.round(theLand(one).length * THE_BARROWS.theShareOfTheLandProvinces));
    expect(theBarrowProvinces(two).map((p) => p.id)).toEqual(placed);
    upgradeGameState(one);
    expect(theBarrowProvinces(one).map((p) => p.id)).toEqual(placed);
  });
  test("version 4's step itself, called on a world that holds its barrows already, adds none", () => {
    // (the upgrade skips the step on a save of version 4, so "a second upgrade adds none" never reaches the step)
    const G = aWorld(2, 'Undead');
    const before = theBarrowProvinces(G).map((p) => p.id);
    expect(before.length).toBeGreaterThan(0);
    theBarrowsARunningWorldIsGiven(G);
    expect(
      theBarrowProvinces(G).map((p) => [p.id, p.features.filter((f) => (f as { barrow?: boolean }).barrow).length]),
    ).toEqual(before.map((id) => [id, 1]));
  });
  test('one with no Undead realm gains none, and its dice are not drawn', () => {
    const G = anOlderSave(2, 'Good');
    kcRng.seed(7);
    const before = kcRng();
    kcRng.seed(7);
    upgradeGameState(G);
    expect([G.schemaVersion, theBarrowProvinces(G).length, kcRng()]).toEqual([5, 0, before]);
  });
});

describe("version 4's step keeps the rule of the day it went live (R-502)", () => {
  test('the version-3 save fixture, its first realm made Undead, gains exactly the barrows it gained before', () => {
    const G = JSON.parse(
      fs.readFileSync(path.resolve(import.meta.dirname, '../fixtures/saves/version-3.json'), 'utf8'),
    ) as GameState;
    Object.assign(G.players[0] ?? {}, { alignment: 'Undead' });
    upgradeGameState(G);
    expect(
      theBarrowProvinces(G).map((p) => [p.id, p.features.find((f) => (f as { barrow?: boolean }).barrow)?.name]),
    ).toEqual([
      [5, 'Howe of the Fallen'],
      [7, 'Barrow of the Nameless'],
      [10, 'Howe of the Fallen'],
      [14, 'Howe of the Fallen'],
      [17, 'Barrow of the Old Kings'],
      [21, 'Howe of the Fallen'],
      [30, 'Grave Mound'],
      [41, 'Grave Mound'],
      [50, 'Howe of the Fallen'],
    ]);
  });
});
