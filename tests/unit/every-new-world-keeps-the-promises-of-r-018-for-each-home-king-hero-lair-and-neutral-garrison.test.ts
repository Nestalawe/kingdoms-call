// What every new world guarantees (R-018), for the promises no other test holds:
//   - each home is worth 10 in tax, is its realm's, explored in full by it and of its king's race, with at least 2 land
//     provinces beside it and at most 2 of sea (3 in a world of 60% sea or more, 4 from 70%);
//   - each home holds a Weak lair and no Legendary one, and one that touches the sea touches undefended open water;
//   - each king starts at 15 HP (an Orc at 18 while Iron constitution is in play: R-431) with Melee 2, Archery 1
//     and Sage 1, his creed's own skill beside them;
//   - each realm has two heroes of 3 skill points, the first of the king's race, the second of no race that feuds with it;
//   - the world has exactly 22 Legendary lairs; the four peoples hold the neutral land to within one province of each
//     other; and each neutral province's garrison is the size its tax band gives (R-015).
// The ruling's other promises are held by the tests its "Enforced by" names beside this one.
//
// Checked over 3 worlds a size (12 under KC_FULL), on maps with room for their capitals (so "where the map allows" is
// always), at 25%, 60% and 70% sea, the kings of every race and creed, the dice seeded from KC_SEED. Each promise holds
// by construction, whatever the dice: a world that breaks one is an engine defect, repeatable from its seed.
//
// Level 1 (unit): generateNewGame called directly on the engine's modules, no turn played. Not lower: each promise is
// kept across several of the making's stages, and a later stage could undo what an earlier one made.
import '../lib/the-whole-engine.ts';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { THE_RACE_GIFTS_IN_PLAY } from '../../src/content/the-race-gifts-their-keys-races-and-numbers.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { getNeighborsP } from '../../src/engine/world/map-helpers.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { timeLimitForPropertyRuns } from '../lib/time-limits.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const WORLDS_A_SIZE = process.env['KC_FULL'] === '1' ? 12 : 3;
/** Realms, columns, rows, the share of sea, and the most seas a home may border at that share. */
const SIZES = [
  [2, 10, 8, 25, 2],
  [4, 14, 10, 25, 2],
  [7, 20, 12, 25, 2],
  [4, 18, 12, 60, 3],
  [4, 18, 12, 70, 4],
] as const;
const RACES = ['Human', 'Elven', 'Dwarven', 'Orcish'] as const;
const CREEDS = ['Good', 'Evil', 'Neutral', 'Druidic', 'Pagan', 'Undead', 'Divine'] as const;
/** The race each people feuds with. */
const THE_FEUDS: Readonly<Record<string, string>> = {
  Human: 'Orcish',
  Orcish: 'Human',
  Elven: 'Dwarven',
  Dwarven: 'Elven',
};
/** The skill each creed's king has a level more of. */
const THE_CREEDS_OWN_SKILL: Readonly<Record<string, string>> = {
  Divine: 'white',
  Druidic: 'druid',
  Evil: 'druid',
  Pagan: 'explorer',
  Undead: 'necromancy',
};

type AWorld = ReturnType<typeof generateNewGame>;
type AProvince = AWorld['world']['provinces'][number];
interface AMadeWorld {
  readonly named: string;
  readonly theMostSeas: number;
  readonly world: AWorld;
  readonly beside: (p: AProvince) => AProvince[];
}
interface AHome extends AMadeWorld {
  readonly realm: AWorld['players'][number];
  readonly home: AProvince;
  readonly where: string;
}

const made: AMadeWorld[] = [];
const homes: AHome[] = [];
beforeAll(
  () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      kcRng.seed(SEED);
      for (const [realms, cols, rows, seaPct, theMostSeas] of SIZES)
        for (let k = 0; k < WORLDS_A_SIZE; k++) {
          const setUp = Array.from({ length: realms }, (_, i) => ({
            id: i,
            gamePlayerId: 'gp' + String(i),
            name: 'Realm' + String(i),
            kingName: 'King' + String(i),
            kingdomName: 'Kingdom' + String(i),
            race: RACES[(i + k) % RACES.length] ?? 'Human',
            alignment: CREEDS[(i + k) % CREEDS.length] ?? 'Good',
            temper: 'Brave',
            skills: {},
          }));
          const world = generateNewGame(setUp, { cols, rows }, 999, { seaPct });
          const beside = (p: AProvince) => getNeighborsP(p, cols, rows, world.world.provinces);
          const named = `${String(realms)} realms on ${String(cols)}x${String(rows)} at ${String(seaPct)}% sea, world ${String(k + 1)}`;
          const aWorld = { named, theMostSeas, world, beside };
          made.push(aWorld);
          for (const realm of world.players) {
            const home = world.world.provinces[realm.homeProvinceId];
            if (!home) throw new Error(`${named}: realm ${String(realm.id)} has no home on the map`);
            homes.push({ ...aWorld, realm, home, where: `${named}: realm ${String(realm.id)}, ${realm.race}` });
          }
        }
    } finally {
      log.mockRestore();
      warn.mockRestore();
    }
  },
  timeLimitForPropertyRuns(SIZES.length * WORLDS_A_SIZE, 1500).timeout,
);

/** The homes a promise is broken for, each with what it holds instead. */
const broken = (holds: (h: AHome) => boolean, whatItHolds: (h: AHome) => unknown): string[] =>
  homes.filter((h) => !holds(h)).map((h) => `${h.where}: ${JSON.stringify(whatItHolds(h))}`);

test('every size was made, with kings of every race and creed', () => {
  expect(made).toHaveLength(SIZES.length * WORLDS_A_SIZE);
  expect(new Set(homes.map((h) => h.realm.race))).toEqual(new Set(RACES));
  expect(new Set(homes.map((h) => h.realm.alignment))).toEqual(new Set(CREEDS));
});

describe('each home (R-018)', () => {
  test("is worth 10, is its realm's, explored in full, and of its king's race", () => {
    const itsFacts = ({ home, realm }: AHome) => ({
      tax: home.tax,
      owner: home.owner,
      exploredByItsRealm: home.exploredBy?.[realm.id],
      race: home.race,
    });
    for (const h of homes)
      expect(itsFacts(h), h.where).toEqual({
        tax: 10,
        owner: h.realm.id,
        exploredByItsRealm: 100,
        race: h.realm.race,
      });
  });

  test('has at least 2 land provinces beside it, and no more seas than its world’s share of sea allows', () => {
    const lands = (h: AHome) => h.beside(h.home).filter((p) => p.terrain !== 'sea').length;
    const seas = (h: AHome) => h.beside(h.home).filter((p) => p.terrain === 'sea').length;
    expect(broken((h) => lands(h) >= 2, lands)).toEqual([]);
    expect(broken((h) => seas(h) <= h.theMostSeas, seas)).toEqual([]);
  });

  test('holds a Weak lair and no Legendary one', () => {
    const itsLairs = (h: AHome) => h.home.features.flatMap((f) => (f.monster ? [f.monster.power] : []));
    expect(broken((h) => itsLairs(h).includes('Weak'), itsLairs)).toEqual([]);
    expect(broken((h) => !itsLairs(h).includes('Legendary'), itsLairs)).toEqual([]);
  });

  test('touches undefended open water where it touches the sea', () => {
    const itsSeas = (h: AHome) =>
      h
        .beside(h.home)
        .filter((p) => p.terrain === 'sea')
        .map((p) => p.neutralDefenders.length);
    expect(homes.filter((h) => itsSeas(h).length > 0).length, 'homes on a coast').toBeGreaterThan(0);
    expect(broken((h) => itsSeas(h).length === 0 || itsSeas(h).includes(0), itsSeas)).toEqual([]);
  });
});

describe('each king and his two heroes (R-018)', () => {
  const the = (h: AHome, isKing: boolean) =>
    h.world.characters.filter((c) => c.player === h.realm.id && c.isKing === isKing);

  test("a king starts at 15 HP, an Orc at 18 while Iron constitution is in play, with Melee 2, Archery 1, Sage 1 and his creed's own skill", () => {
    for (const h of homes) {
      const creeds = THE_CREEDS_OWN_SKILL[h.realm.alignment];
      const hp = h.realm.race === 'Orcish' && THE_RACE_GIFTS_IN_PLAY.includes('iron-constitution') ? 18 : 15;
      expect(
        the(h, true).map((k) => ({
          hp: k.hp,
          maxHp: k.maxHp,
          skills: Object.fromEntries(Object.entries(k.skills).filter(([, level]) => Number(level) > 0)),
        })),
        h.where,
      ).toEqual([{ hp, maxHp: hp, skills: { melee: 2, archery: 1, sage: 1, ...(creeds ? { [creeds]: 1 } : {}) } }]);
    }
  });

  test("two heroes of 3 skill points, the first of the king's race, the second of none that feuds with it", () => {
    for (const h of homes) {
      const heroes = the(h, false);
      expect(
        heroes.map((c) => Object.values(c.skills).reduce<number>((sum, level) => sum + Number(level), 0)),
        h.where,
      ).toEqual([3, 3]);
      expect(heroes[0]?.race, `${h.where}: his first hero`).toBe(h.realm.race);
      expect(heroes[1]?.race, `${h.where}: his second hero`).not.toBe(THE_FEUDS[h.realm.race]);
    }
    // the second is dealt a race of his own, so the check above is no empty one
    expect(homes.some((h) => the(h, false)[1]?.race !== h.realm.race)).toBe(true);
  });
});

describe('the world round them (R-018)', () => {
  test('has exactly 22 Legendary lairs', () => {
    expect(
      made.map(({ named, world }) => ({
        named,
        legendary: world.world.provinces.flatMap((p) => p.features.filter((f) => f.monster?.power === 'Legendary'))
          .length,
      })),
    ).toEqual(made.map(({ named }) => ({ named, legendary: 22 })));
  });

  test('the four peoples hold the neutral land to within one province of each other', () => {
    for (const { named, world } of made) {
      const held = RACES.map(
        (race) => world.world.provinces.filter((p) => p.terrain !== 'sea' && p.owner == null && p.race === race).length,
      );
      expect(Math.max(...held) - Math.min(...held), `${named}: ${held.join(', ')}`).toBeLessThanOrEqual(1);
    }
  });

  test('each neutral land province is garrisoned by its tax band: Poor 1 or 2, Prosperous 2 or 3, Rich 3 or 4 (R-015)', () => {
    const itsBand = (tax: number) => (tax <= 3 ? [1, 2] : tax <= 6 ? [2, 3] : [3, 4]);
    const outsideItsBand = made.flatMap(({ named, world }) =>
      world.world.provinces
        .filter((p) => p.terrain !== 'sea' && p.owner == null && !itsBand(p.tax).includes(p.neutralDefenders.length))
        .map(
          (p) => `${named}: ${String(p.name)}, tax ${String(p.tax)}, ${String(p.neutralDefenders.length)} companies`,
        ),
    );
    expect(outsideItsBand).toEqual([]);
  });
});
