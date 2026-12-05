// The world's making (src/engine/world/generate.ts) on the inputs no game of the balance matrix gives it: a sea share
// in words or none, a map too small for its realms or for its share of sea, a sea so wide its names run out, a setup
// whose king or kingdom has no name of its own, a king's skills in the join form's own words, a race the land tables
// don't hold (its names the Human ones), and an eleventh realm, past the ten colours; each race's heartland and the
// fleet its home offers, content's, and the strongest neutral mix of a province of no race (B-06ad). Each case reads what the world records: the share, the
// warnings to the GM, the provinces' names, the realms' and kings' names, the king's skills and home roster, a realm's
// colour. And (plan P1-21i, the mutation session of 2026-11-05) the crowded maps again on a planted copy of src/ in
// which no home finds a prosperous neighbour, so each forces one: never a cell an earlier king was promised.
//
// Level 1 (unit): generateNewGame called directly on the engine's modules, the dice seeded (kcRng), no turn played.
// Not lower: each value is made inside the one function, from the dice and the passes before it. The guarantees a
// world keeps around its homes are tests/unit/the-two-crowns-have-wild-country-within-two-provinces.test.ts, and the
// spacing of the homes
// tests/unit/the-home-placement-gives-each-king-a-cell-of-their-own-off-the-edge-rows-and-prints-the-spacing.test.ts.
// The wide sea's case leaves out the lair stocking (items/lair-items.ts' ensureAllLairHoards, a spy that runs the real
// one in every other case): it runs after the provinces are named, so their names are the same without it, and on the
// 60 by 40 world it took nine tenths of the case's time (1.9 s of the case's 2.2 s locally; past 5 s on CI).
import path from 'node:path';
import { importTheWholeEngineFrom } from '../lib/the-whole-engine.ts';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { plantedSrc, replaceInitializer } from '../lib/source.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';
import { ensureAllLairHoards } from '../../src/engine/items/lair-items.ts';
import { kcRng } from '../../src/engine/rng.ts';
import {
  REALM_COLOURS,
  REALM_COLOUR_FALLBACK,
} from '../../src/engine/world/the-worlds-making/s09-each-home-tailored-and-its-king-and-heroes-made.ts';
import { SEA_PCT_DEFAULT, generateNewGame, normSeaPct } from '../../src/engine/world/generate.ts';
import { getNeighborsP } from '../../src/engine/world/map-helpers.ts';
import { SIGNATURE_TERRAIN_P, theFleetAHomeOfItsRaceOffers } from '../../src/engine/world/tables.ts';
import { everyNeutralProvinceFieldsTheStrongestMixOfItsOwnUnits } from '../../src/engine/world/the-worlds-making/s15-every-neutral-province-fields-the-strongest-mix-of-its-own-units.ts';
import type { AProvinceAsTheWorldIsMadeIt } from '../../src/engine/world/the-worlds-making/what-every-stage-shares-the-shapes-it-hands-on-and-its-two-checks.ts';
import { KC_HUMANOID_RACES } from '../../src/content/kingdoms-call-data.ts';
import { THE_FIRST_HALVES_OF_A_PROVINCES_NAME_BY_ITS_RACE } from '../../src/content/the-worlds-making-its-name-pools-sea-features-wild-beasts-fleets-skill-pools-and-the-bots-realms.ts';

vi.mock('../../src/engine/items/lair-items.ts', { spy: true });

type TheSetUps = Parameters<typeof generateNewGame>[0];
type TheWorld = ReturnType<typeof generateNewGame>;

let warnings: string[] = [];
beforeEach(() => {
  warnings = [];
  vi.spyOn(console, 'warn').mockImplementation((...words: unknown[]) => {
    warnings.push(words.map(String).join(' '));
  });
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
});
afterEach(() => {
  vi.restoreAllMocks();
});

/** `n` realms, each Human and Good unless `each` says otherwise, named Realm i, King i. */
function realms(n: number, each: (i: number) => Partial<TheSetUps[number]> = () => ({})): TheSetUps {
  return Array.from({ length: n }, (_, i) => ({
    id: i,
    gamePlayerId: 'gp' + String(i),
    name: 'Realm' + String(i),
    kingName: 'King' + String(i),
    kingdomName: 'Kingdom' + String(i),
    race: 'Human',
    alignment: 'Good',
    temper: 'Brave',
    skills: { melee: 1 },
    ...each(i),
  }));
}
/** The world made from `setUps` on a `cols` by `rows` map with `seaPct` of sea, on the dice of `seed`. */
function aWorld(setUps: TheSetUps, cols: number, rows: number, seaPct: unknown, seed = 7): TheWorld {
  kcRng.seed(seed);
  return generateNewGame(setUps, { cols, rows }, 0, { seaPct });
}

test('a sea share in words, or none, is the default share; a number is held between 20% and 80%', () => {
  expect([normSeaPct('lots'), normSeaPct(undefined), normSeaPct(null)]).toEqual([35, 35, 35]);
  expect(SEA_PCT_DEFAULT).toBe(35);
  expect([normSeaPct(5), normSeaPct('47'), normSeaPct(95)]).toEqual([20, 47, 80]);
  expect(aWorld(realms(2), 8, 5, 'lots').world.seaPct).toBe(35);
});

test('a map too small for its realms warns the GM with the best spacing it found, and the realms still get homes', () => {
  const w = aWorld(realms(5), 8, 5, 20);
  const warning = warnings.find((x) => x.startsWith('World gen: no home layout'));
  expect(warning).toMatch(
    /^World gen: no home layout on a 8x5 map keeps 4 hexes between all 5 capitals \(best [0-3]\) — the map is too small for this many realms\.$/,
  );
  expect(new Set(w.players.map((p) => p.homeProvinceId)).size).toBe(5);
});

test('a sea share the homes leave out of reach warns the GM with the nearest share it reached', () => {
  aWorld(realms(5), 8, 5, 80);
  const warning = warnings.find((x) => x.startsWith('World gen: sea share'));
  expect(warning).toMatch(
    /^World gen: sea share 80% asked for 32 sea provinces on 8x5; the home neighbourhoods fix \d+ cells, so \d+ was the nearest reachable\.$/,
  );
});

test('a sea so wide that its names run out numbers them, in Roman numerals to XII and in figures after', () => {
  vi.mocked(ensureAllLairHoards).mockImplementationOnce(() => undefined);
  const w = aWorld(realms(2), 60, 40, 80);
  expect(ensureAllLairHoards).toHaveBeenCalledTimes(1);
  const names = w.world.provinces.map((p) => p.name ?? '');
  expect(new Set(names).size).toBe(names.length);
  expect(names.some((n) => n.endsWith(' II'))).toBe(true);
  expect(names.some((n) => n.endsWith(' XII'))).toBe(true);
  expect(names.some((n) => / 1[3-9]$/.test(n))).toBe(true);
});

test("a king or a kingdom with no name of its own takes the setup's name", () => {
  const w = aWorld(
    realms(2, (i) => (i === 0 ? { kingName: '', kingdomName: '' } : { kingName: undefined, kingdomName: undefined })),
    8,
    5,
    20,
  );
  expect(w.players.map((p) => [p.name, p.kingName])).toEqual([
    ['Realm0', 'Realm0'],
    ['Realm1', 'Realm1'],
  ]);
  expect(w.players.map((p) => w.characters.find((c) => c.id === p.king)?.name)).toEqual(['Realm0', 'Realm1']);
});

test("a king's skills in the join form's words are the engine's, added to his own; a Naval king's home builds ships", () => {
  const w = aWorld(
    realms(2, () => ({ skills: { Naval: 1, 'White Magic': 2, Melee: 1, Sage: 0 } })),
    8,
    5,
    20,
  );
  const king = w.characters.find((c) => c.id === w.players[0]?.king);
  expect(king?.skills).toEqual({ melee: 3, archery: 1, sage: 1, naval: 1, white: 2 });
  const home = w.world.provinces[w.players[0]?.homeProvinceId ?? -1];
  expect(home?.armyTypes).toContain('Galleon Fleet');
});

test("a race the land tables don't hold opens with the levies, a galleon for a Naval king, and no racial fleet", () => {
  const w = aWorld(
    realms(2, (i) => (i === 0 ? { race: 'Gnomish', skills: { naval: 1 } } : {})),
    8,
    5,
    20,
  );
  const king = w.characters.find((c) => c.id === w.players[0]?.king);
  expect(king?.armies.map((a) => [a.type, a.race])).toEqual([
    ['Shieldwall Levies', 'Gnomish'],
    ['Shieldwall Levies', 'Gnomish'],
  ]);
  const home = w.world.provinces[w.players[0]?.homeProvinceId ?? -1];
  expect(home?.race).toBe('Gnomish');
  expect(home?.armyTypes).toEqual(['Shieldwall Levies', 'Galleon Fleet']);
});

// B-06ad: the land name pools by race (content's) hold no Gnomish names, so a Gnomish province reads its names as a
// province of no race does, the Human ones (THE_RACE_A_COMPANY_OR_PROVINCE_OF_NO_RACE_READS_AS); a Gnomish home and the
// neighbours re-raced to its king's race are such provinces.
test("a province of a race the name pools don't hold takes the first half of its name from the Human pool", () => {
  const w = aWorld(
    realms(3, () => ({ race: 'Gnomish' })),
    8,
    5,
    20,
  );
  const gnomish = w.world.provinces.filter((p) => p.race === 'Gnomish');
  expect(gnomish.length, 'the Gnomish provinces').toBeGreaterThanOrEqual(3);
  const humanFirstHalves = THE_FIRST_HALVES_OF_A_PROVINCES_NAME_BY_ITS_RACE.Human;
  expect(
    gnomish.filter((p) => !humanFirstHalves.some((half) => String(p.name).startsWith(half))).map((p) => p.name),
    'the Gnomish provinces whose name starts with no Human first half',
  ).toEqual([]);
});

// B-06ad: each humanoid race's heartland and the one fleet its home offers are content's, as the world's making read
// them before (SIGNATURE_TERRAIN_P, and HOME_FLEET_BY_RACE, a copy of the first of each race's coastal fleets); a race
// content doesn't list offers none, and a Naval king of one opens with the galleon (the case above).
test("each race's heartland, and the fleet a home of each race offers, are content's", () => {
  expect(SIGNATURE_TERRAIN_P).toEqual({ Human: 'plain', Elven: 'forest', Dwarven: 'mountain', Orcish: 'desert' });
  expect(
    [...KC_HUMANOID_RACES, 'Gnomish', ''].map((race) => theFleetAHomeOfItsRaceOffers(race)),
    'the fleet of a Human, Elven, Dwarven, Orcish, Gnomish and raceless home',
  ).toEqual(['Galleon Fleet', 'Elven Galleys', 'Dwarf Ironclads', 'Orcish Longships', undefined, undefined]);
});

// B-06ad: the strongest neutral mix (S15) called directly on a made world's neutral province turned raceless, its one
// company of no race and of a type the province doesn't offer: each slot of the new mix is a new company, of the race
// a province of no race reads as (THE_RACE_A_COMPANY_OR_PROVINCE_OF_NO_RACE_READS_AS), Human. No world makes one: a
// land province always has a race, and so do its companies.
test('the strongest neutral mix of a province and companies of no race fields Human companies', () => {
  const w = aWorld(realms(2), 8, 5, 20);
  const p = w.world.provinces.find(
    (q) => q.owner === null && q.terrain === 'plain' && q.race === 'Human' && q.neutralDefenders.length > 0,
  );
  if (!p) throw new Error('the world has no neutral Human plain with defenders');
  const raceless: AProvinceAsTheWorldIsMadeIt = {
    ...p,
    race: '',
    armyTypes: ['Shieldwall Levies', 'Free Lances', 'Yeoman Longbows'],
    neutralDefenders: [{ type: 'Gnomish Pikes', quality: 'Average', race: '', unitName: 'the Gnomish Pikes' }],
  };
  everyNeutralProvinceFieldsTheStrongestMixOfItsOwnUnits({ provinces: [raceless] });
  expect(
    raceless.neutralDefenders.map((d) => [d.type === 'Gnomish Pikes', d.race]),
    'each company of the mix: whether it is the old one, and its race',
  ).toEqual([[false, 'Human']]);
});

test('an eleventh realm, past the ten colours, takes the fallback colour', () => {
  const w = aWorld(realms(11), 20, 12, 20);
  const colours = w.players.map((p) => p.color);
  expect(new Set(colours.slice(0, 10))).toEqual(new Set(REALM_COLOURS));
  expect(colours[10]).toBe(REALM_COLOUR_FALLBACK);
});

// The alignments' ladder (plan P1-19av2): each king's two starting heroes are dealt an alignment within one step of his
// (the ladder's steps, by its rungs' order). Ten realms of the five middle alignments, so no step is cut at an end: every
// hero is within one step, and with twenty heroes dealt some are one step off (the deal is spread, not his own).
test("a king's two starting heroes are dealt alignments within one step of his own", () => {
  const RUNGS = ['Divine', 'Good', 'Druidic', 'Neutral', 'Pagan', 'Evil', 'Undead'];
  const middle = ['Good', 'Druidic', 'Neutral', 'Pagan', 'Evil'];
  const w = aWorld(
    realms(10, (i) => ({ alignment: middle[i % middle.length] ?? '' })),
    20,
    12,
    20,
  );
  const steps = w.players.flatMap((p) => {
    const king = w.characters.find((c) => c.id === p.king);
    return w.characters
      .filter((c) => c.player === p.id && !c.isKing)
      .map((h) => Math.abs(RUNGS.indexOf(String(h.alignment)) - RUNGS.indexOf(String(king?.alignment))));
  });
  expect(steps).toHaveLength(20);
  expect(Math.max(...steps)).toBe(1);
});

/** The modules a world is made with: this checkout's, or a planted copy's. */
interface TheMaking {
  generateNewGame: typeof generateNewGame;
  kcRng: typeof kcRng;
  getNeighborsP: typeof getNeighborsP;
}
/** On five maps crowded with realms, made by `m`: the promises of a home's ring it breaks (a poor and a prosperous
 *  humanoid neighbour, and its own people beside it), each named by its realm, its map and its seed. */
function theRingsPromisesBrokenOnCrowdedMaps(m: TheMaking): string[] {
  const broken: string[] = [];
  for (const [n, cols, rows, seed] of [
    [5, 8, 5, 7],
    [5, 8, 5, 8],
    [6, 9, 6, 7],
    [6, 9, 6, 9],
    [4, 7, 5, 7],
  ] as const) {
    m.kcRng.seed(seed);
    const w = m.generateNewGame(
      realms(n, (i) => ({ race: ['Human', 'Elven', 'Dwarven', 'Orcish'][i % 4] ?? 'Human' })),
      { cols, rows },
      0,
      { seaPct: 35 },
    );
    const at = (id: number) => w.world.provinces[id];
    for (const pl of w.players) {
      const home = at(pl.homeProvinceId);
      const ring = m
        .getNeighborsP(home ?? { row: -9, col: -9 }, cols, rows, w.world.provinces)
        .filter((q) => q.terrain !== 'sea' && q.owner == null);
      const humanoid = ring.filter((q) => !(q.race ?? '').startsWith('Primal'));
      const where = `realm ${String(pl.id)} of ${String(n)} on ${String(cols)}x${String(rows)}, seed ${String(seed)}`;
      if (!humanoid.some((q) => q.tax >= 2 && q.tax <= 3)) broken.push(where + ': a poor neighbour');
      if (!humanoid.some((q) => q.tax >= 4 && q.tax <= 6)) broken.push(where + ': a prosperous neighbour');
      if (!ring.some((q) => q.race === pl.race)) broken.push(where + ': its own people beside it');
    }
  }
  return broken;
}

test("on maps crowded with realms, every home keeps its ring's promises: a poor and a prosperous neighbour, its own people near", () => {
  expect(theRingsPromisesBrokenOnCrowdedMaps({ generateNewGame, kcRng, getNeighborsP })).toEqual([]);
});

describe('a crowded home with no prosperous neighbour (a planted copy of src/ in which no home finds one)', () => {
  let planted: ReturnType<typeof plantedSrc> | undefined, made: TheMaking | undefined;
  afterAll(() => {
    planted?.remove();
  });
  // the copy made and its engine imported: every file of src/ twice
  beforeAll(
    async () => {
      planted = plantedSrc({
        // the homes' stage (S9 of the world's making), in its own file since B-06y
        'engine/world/the-worlds-making/s09-each-home-tailored-and-its-king-and-heroes-made.ts': (code, file) =>
          replaceInitializer(code, file, 'eachHomeTailoredAndItsKingAndHeroesMade', 'prospNbr', 'null'),
      });
      await importTheWholeEngineFrom(planted.dir);
      const from = async <M>(file: string) => (await import(path.join(planted?.dir ?? '', file))) as M;
      made = {
        generateNewGame: (await from<typeof import('../../src/engine/world/generate.ts')>('engine/world/generate.ts'))
          .generateNewGame,
        kcRng: (await from<typeof import('../../src/engine/rng.ts')>('engine/rng.ts')).kcRng,
        getNeighborsP: (
          await from<typeof import('../../src/engine/world/map-helpers.ts')>('engine/world/map-helpers.ts')
        ).getNeighborsP,
      };
    },
    timeLimitForTheWork({ everyFileReads: 2 }).timeout,
  );

  test("forcing one never takes an earlier king's promised neighbour: every home keeps its ring's promises", () => {
    if (!made) throw new Error("the planted copy's engine was not imported");
    expect(theRingsPromisesBrokenOnCrowdedMaps(made)).toEqual([]);
  });
});
