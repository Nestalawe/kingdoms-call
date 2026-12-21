// A new world's wild beasts are dealt as evenly as the map allows (R-252): every beast a Creature or Monster province,
// a primal sea or poor waters is given comes from the dealer
// (src/engine/world/the-worlds-making/the-wild-beasts-dealt-the-least-dealt-first.ts), which takes, of the beasts the
// province's terrain allows, the one the fewest provinces of the world hold so far. Checked on whole worlds, from 2
// realms to the largest size, 4 worlds a size (12 under KC_FULL), the dice seeded from KC_SEED, one realm Pagan and the
// others Druidic or Evil, so the creed's neighbour (S9) and the wild country near the two crowns (S10) deal too. On every
// world, whatever the dice:
//   - the dealer is reached for the land on every world, and for the seas on every world where S6 left at least one
//     sea holding a beast (a primal sea or poor waters). S6 rolls each sea's kind, and open water, which holds no beast,
//     is its likeliest roll, three in five; a small map has few seas, so all of them may roll it, and then no sea beast
//     is dealt. How many seas S6 gave a beast is read from a spy on S6's entry in the stages' list (the entry's own id
//     checked to be S6, so a reordered list turns the case red), which generateNewGame calls;
//   - every deal of one world reads and adds to one count (the stages hand it on);
//   - every deal takes a beast the fewest provinces hold, of those offered (so every beast appears before any twice,
//     wherever the terrain allows: the dealer's own case is
//     tests/unit/a-wild-beast-is-dealt-the-least-dealt-first-of-those-its-terrain-allows.test.ts);
//   - once the world is made, the count is the map's: each beast on a wild province, land or sea, was dealt from it, and
//     each beast a later stage took off the map (a wild province made humanoid, a sea made open water) was given back.
// It prints, for each size, how far apart the most and the least held beasts are among the land Creatures, the land
// Monsters and the primal seas (the greatest gap over its worlds), a figure the terrain shapes, not a check.
//
// Level 1 (unit): generateNewGame called directly on the engine's modules, no turn played, with a spy on the dealer
// (vi.spyOn, which reaches its calls from the stages' files) that records each deal and calls the real one, and one on
// S6's entry in the stages' list that calls the real stage and counts the seas it gave a beast. Not lower:
// that every stage deals from the one count, and gives back what it takes off, shows only on a whole world.
import path from 'node:path';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { importTheWholeEngineFrom } from '../lib/the-whole-engine.ts';
import { timeLimitForPropertyRuns, timeLimitForTheWork } from '../lib/time-limits.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const WORLDS_A_SIZE = process.env['KC_FULL'] === '1' ? 12 : 4;
/** Realms, columns and rows: from 2 realms to the largest size. */
const SIZES = [
  [2, 8, 5],
  [3, 8, 7],
  [4, 9, 7],
  [6, 16, 10],
  [10, 20, 12],
] as const;
/** A 10-realm world on a 20×12 map, the slowest, takes under 0.5 s on a laptop. */
const A_LIMIT_FOR_THE_WORLDS = timeLimitForPropertyRuns(SIZES.length * WORLDS_A_SIZE, 750).timeout;
const SRC = path.resolve(import.meta.dirname, '../../src');

type TheDealer =
  typeof import('../../src/engine/world/the-worlds-making/the-wild-beasts-dealt-the-least-dealt-first.ts');
interface Province {
  name: string;
  terrain: string;
  race?: string | null;
  armyTypes?: string[];
}
interface World {
  world: { provinces: Province[] };
}
/** One deal as the spy saw it: the beasts offered, the count as it stood before, the beast dealt and the count itself. */
interface ADeal {
  offered: readonly string[];
  before: ReadonlyMap<string, number>;
  dealt: string;
  count: Map<string, number>;
}
/** What one world shows: its deals, its provinces once made, and how many seas S6 gave a beast, a primal sea or poor
 *  waters (unset if S6's spy wasn't reached). */
interface AWorldsDeals {
  size: string;
  deals: ADeal[];
  provinces: Province[];
  seasGivenABeast: number | undefined;
}

const made: AWorldsDeals[] = [];
/** The id of the stages' list entry the seas' spy is on: S6, unless the list was reordered. */
let theStageSpiedOn: string | undefined;
let primalSeas: readonly string[] = [];
let landCreatures = new Set<string>(),
  landMonsters = new Set<string>();

// the engine's modules, fresh: every file of src/ read once
beforeAll(
  async () => {
    vi.resetModules();
    await importTheWholeEngineFrom(SRC);
  },
  timeLimitForTheWork({ everyFileReads: 1 }).timeout,
);

beforeAll(async () => {
  const from = async <M>(file: string) => (await import(path.join(SRC, file))) as M;
  const { generateNewGame } =
    await from<typeof import('../../src/engine/world/generate.ts')>('engine/world/generate.ts');
  const { generateBotSetups } = await from<typeof import('../../src/engine/bots/setup.ts')>('engine/bots/setup.ts');
  const { kcRng } = await from<typeof import('../../src/engine/rng.ts')>('engine/rng.ts');
  const { THE_WORLDS_MAKINGS_STAGES_IN_THE_ORDER_THEY_RUN } = await from<
    typeof import('../../src/engine/world/the-worlds-making/the-stages-in-the-order-they-run.ts')
  >('engine/world/the-worlds-making/the-stages-in-the-order-they-run.ts');
  const { KC_UNIT_CLASS } = await from<typeof import('../../src/content/kingdoms-call-data.ts')>(
    'content/kingdoms-call-data.ts',
  );
  const { THE_WILD_CREATURES_BY_TERRAIN, THE_WILD_MONSTERS_BY_TERRAIN } = await from<
    typeof import('../../src/content/the-worlds-making-its-name-pools-sea-features-wild-beasts-fleets-skill-pools-and-the-bots-realms.ts')
  >('content/the-worlds-making-its-name-pools-sea-features-wild-beasts-fleets-skill-pools-and-the-bots-realms.ts');
  landCreatures = new Set(Object.values(THE_WILD_CREATURES_BY_TERRAIN).flat());
  landMonsters = new Set(Object.values(THE_WILD_MONSTERS_BY_TERRAIN).flat());
  primalSeas = KC_UNIT_CLASS.primalSea.filter((t) => t !== 'Whale Cohort' && t !== 'Shark Shoals');
  const dealer = await from<TheDealer>('engine/world/the-worlds-making/the-wild-beasts-dealt-the-least-dealt-first.ts');
  const theRealDealer = dealer.theBeastDealtLeastSoFar;
  let deals: ADeal[] = [];
  vi.spyOn(dealer, 'theBeastDealtLeastSoFar').mockImplementation((offered, count, rnd) => {
    const before = new Map(count);
    const dealt = theRealDealer(offered, count, rnd);
    deals.push({ offered: [...offered], before, dealt, count });
    return dealt;
  });
  // S6, the seas by kind (the list's seventh entry: its type says so, and the first case checks its id), the real
  // stage, then the seas it gave a beast counted
  const theSeasByKind = THE_WORLDS_MAKINGS_STAGES_IN_THE_ORDER_THEY_RUN[6];
  theStageSpiedOn = theSeasByKind.stage;
  const theRealSeasByKind = theSeasByKind.run;
  let seasGivenABeast: number | undefined;
  vi.spyOn(theSeasByKind, 'run').mockImplementation((read) => {
    theRealSeasByKind(read);
    seasGivenABeast = read.provinces.filter((p) => p.terrain === 'sea' && p.armyTypes.length > 0).length;
  });
  const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  try {
    kcRng.seed(SEED);
    for (const [realms, cols, rows] of SIZES)
      for (let k = 0; k < WORLDS_A_SIZE; k++) {
        const setup = generateBotSetups([], realms, 0).map((b, i) => ({
          ...b,
          alignment: i === 0 ? 'Pagan' : (i + k) % 2 ? 'Evil' : 'Druidic',
          gamePlayerId: 'gp' + String(b.id),
          name: b.kingdomName,
        }));
        deals = [];
        seasGivenABeast = undefined;
        const S = generateNewGame(setup, { cols, rows }, 999, { seaPct: 25 }) as unknown as World;
        made.push({
          size: `${String(realms)} realms, ${String(cols)}x${String(rows)}`,
          deals,
          provinces: S.world.provinces,
          seasGivenABeast,
        });
      }
  } finally {
    log.mockRestore();
    warn.mockRestore();
  }
}, A_LIMIT_FOR_THE_WORLDS);

/** The beasts on a world's wild provinces, land and sea, by the beast's name. */
function theBeastsOnTheMap(provinces: readonly Province[]): Map<string, number> {
  const onTheMap = new Map<string, number>();
  for (const p of provinces)
    if ((p.race ?? '').startsWith('Primal')) {
      const beast = p.armyTypes?.[0];
      if (beast !== undefined) onTheMap.set(beast, (onTheMap.get(beast) ?? 0) + 1);
    }
  return onTheMap;
}
const withoutTheNones = (count: ReadonlyMap<string, number>) =>
  new Map([...count].filter(([, n]) => n > 0).sort(([a], [b]) => a.localeCompare(b)));

test('enough worlds were made, and the dealer was reached for the land on every world, and for the seas on every world where S6 left a sea holding a beast', () => {
  expect(made).toHaveLength(SIZES.length * WORLDS_A_SIZE);
  expect(theStageSpiedOn, "the seas' spy is on S6's entry in the stages' list").toBe('S6');
  for (const { size, deals, seasGivenABeast } of made) {
    expect(seasGivenABeast, `${size}: the seas by kind (S6) seen`).toBeDefined();
    expect(
      deals.some((d) => landCreatures.has(d.dealt) || landMonsters.has(d.dealt)),
      `${size}: a land beast dealt`,
    ).toBe(true);
    // where S6 rolled open water for every sea, no sea holds a beast, so none is dealt
    expect(
      seasGivenABeast === 0 ||
        deals.some((d) => primalSeas.includes(d.dealt) || d.dealt === 'Whale Cohort' || d.dealt === 'Shark Shoals'),
      `${size}: ${String(seasGivenABeast)} seas S6 gave a beast, and a sea beast dealt`,
    ).toBe(true);
  }
});

test("every deal of one world reads and adds to one count, the world's", () => {
  for (const { size, deals } of made) expect(new Set(deals.map((d) => d.count)).size, size).toBe(1);
});

test('every deal takes a beast the fewest provinces hold, of those offered', () => {
  const notTheLeast: string[] = [];
  for (const { size, deals } of made)
    for (const { offered, before, dealt } of deals) {
      const least = Math.min(...offered.map((b) => before.get(b) ?? 0));
      if (!offered.includes(dealt) || (before.get(dealt) ?? 0) !== least)
        notTheLeast.push(`${size}: ${dealt} of ${offered.join(', ')}`);
    }
  expect(notTheLeast).toEqual([]);
});

test("once the world is made, the count is the map's: every beast on it was dealt, and every one taken off given back", () => {
  for (const { size, deals, provinces } of made) {
    const count = deals[0]?.count;
    expect(count, `${size}: a count`).toBeDefined();
    expect(withoutTheNones(count ?? new Map()), size).toEqual(withoutTheNones(theBeastsOnTheMap(provinces)));
  }
});

describe('the spread printed', () => {
  test('each size: the greatest gap between the most and the least held beast, among those its worlds hold', () => {
    const gap = (provinces: readonly Province[], beasts: ReadonlySet<string>, sea: boolean) => {
      const held = [...theBeastsOnTheMap(provinces.filter((p) => (p.terrain === 'sea') === sea))]
        .filter(([b]) => beasts.has(b))
        .map(([, n]) => n);
      return held.length ? Math.max(...held) - Math.min(...held) : 0;
    };
    const lines = [
      'size                  land Creatures  land Monsters  primal seas  (the greatest gap over its worlds)',
    ];
    for (const [realms, cols, rows] of SIZES) {
      const size = `${String(realms)} realms, ${String(cols)}x${String(rows)}`;
      const worlds = made.filter((w) => w.size === size);
      const most = (beasts: ReadonlySet<string>, sea: boolean) =>
        Math.max(...worlds.map((w) => gap(w.provinces, beasts, sea)));
      lines.push(
        `${size.padEnd(22)}${String(most(landCreatures, false)).padStart(14)}${String(most(landMonsters, false)).padStart(15)}${String(most(new Set(primalSeas), true)).padStart(13)}`,
      );
    }
    process.stdout.write(lines.join('\n') + '\n');
    expect(lines).toHaveLength(SIZES.length + 1);
  });
});
