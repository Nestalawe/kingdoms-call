// The world each creed is made in (plan P1-19's alignment abilities family, row P1-19ay1), read from its rows
// (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts) through
// src/engine/rules-on-plain-values/the-world-each-creed-is-made-in-its-wild-country-its-first-skills-and-one-realm-a-game.ts:
// the ritual stones placed only with a Pagan in the game, the wild country a capital opens beside (a Pagan's ritual
// stones, a Druidic's Creatures, an Evil's Monsters), a king's (and an heir's) first skill a level more, the Undead
// king's skeletal companies (2 since B-09g, R-257), the wanderers' deck of alignments and a Druidic wanderer's Druid, and the alignments one
// realm a game may hold (the join form and the bots' setup). Each reader is pinned to the literals the engine wrote
// before the row; then a seeded world of seven realms, one of each creed, and the same world with its Pagan made Good,
// read what world creation made of them with no die (so on any seed); Garreth the Independent is of the content's creed
// (P1-19bb5), with the wanderers' deck stood in to deal another; and the bots' setup (GM turn zero with bots, which
// the balance matrix doesn't play) never deals a second Divine or Undead realm. The wild country a capital opens beside
// needs a free neighbour, which a world may not have: so (P1-21t) a planted copy of src/ gives every capital one, and
// records each wild host the pass raises there: a Druidic capital's is a Creature, an Evil one's a Monster, on any seed.
//
// Level 1 (unit): the readers called directly, and generateNewGame and generateBotSetups called on the engine's
// modules (a planted copy's too), the dice seeded (kcRng), no turn played. Not lower: a static test can't build a world, and the readers'
// answers are the rows' as code reads them.
import path from 'node:path';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { HERO_NAME_PARTS, KC_ALIGNMENTS, KC_UNIT_CLASS } from '../../src/content/kingdoms-call-data.ts';
import { GARRETH_THE_INDEPENDENT } from '../../src/content/the-worlds-making-its-numbers-by-stage-the-sea-the-capitals-the-taxes-the-lairs-the-seas-the-homes-and-the-heroes.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { BOT_UNIQUE_ALIGNS, generateBotSetups } from '../../src/engine/bots/setup.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import {
  doTheRitualStonesStandWithARealmOf,
  doesACapitalOfTheAlignmentOpenBesideCreatures,
  doesACapitalOfTheAlignmentOpenBesideMonsters,
  doesACapitalOfTheAlignmentOpenBesideTheRitualStones,
  theSkeletalCompaniesAKingOfTheAlignmentStartsWith,
  theAlignmentsOnlyOneRealmAGameMayHold,
  theSkillAKingOfTheAlignmentStartsWith,
  theSkillAWandererOfTheAlignmentIsSureOf,
  theWanderingHeroesDeckOfAlignments,
} from '../../src/engine/rules-on-plain-values/the-world-each-creed-is-made-in-its-wild-country-its-first-skills-and-one-realm-a-game.ts';
import { plantBefore, plantedSrc, replaceInitializer } from '../lib/source.ts';
import { importTheWholeEngineFrom } from '../lib/the-whole-engine.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

type TheSetUps = Parameters<typeof generateNewGame>[0];

// (S16 calls the deck from its own file, so a stand-in on this module reaches it; every reader runs as it is unless a
// case stands one in)
vi.mock(
  '../../src/engine/rules-on-plain-values/the-world-each-creed-is-made-in-its-wild-country-its-first-skills-and-one-realm-a-game.ts',
  { spy: true },
);

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
});
afterEach(() => {
  vi.restoreAllMocks();
});

/** Each alignment, and what no row holds: none, an empty one, one no creed is. */
const EVERY_ALIGNMENT: readonly unknown[] = [...KC_ALIGNMENTS, null, undefined, '', 'Atheist'];

test("each reader of the world gives what the engine's literals gave before the row, for every alignment and none", () => {
  const each = (read: (a: unknown) => unknown) => EVERY_ALIGNMENT.map((a) => [a, read(a)]);
  const asBefore = (read: (a: unknown) => unknown) => EVERY_ALIGNMENT.map((a) => [a, read(a)]);
  expect(each(doTheRitualStonesStandWithARealmOf)).toEqual(asBefore((a) => a === 'Pagan'));
  expect(each(doesACapitalOfTheAlignmentOpenBesideTheRitualStones)).toEqual(asBefore((a) => a === 'Pagan'));
  expect(each(doesACapitalOfTheAlignmentOpenBesideCreatures)).toEqual(asBefore((a) => a === 'Druidic'));
  expect(each(doesACapitalOfTheAlignmentOpenBesideMonsters)).toEqual(asBefore((a) => a === 'Evil'));
  // R-257 (B-09g): an Undead king starts with 2 skeletal companies (Average Shieldwall Levies), every other king none
  expect(each(theSkeletalCompaniesAKingOfTheAlignmentStartsWith)).toEqual(asBefore((a) => (a === 'Undead' ? 2 : 0)));
  const oldKingsSkill: Readonly<Partial<Record<string, string>>> = {
    Divine: 'white',
    Druidic: 'druid',
    Evil: 'druid',
    Pagan: 'explorer',
    Undead: 'necromancy',
  };
  expect(each(theSkillAKingOfTheAlignmentStartsWith)).toEqual(
    asBefore((a) => {
      const theSkill = typeof a === 'string' ? oldKingsSkill[a] : undefined;
      return theSkill === undefined ? undefined : { theSkill, theLevelsMore: 1 };
    }),
  );
  expect(each(theSkillAWandererOfTheAlignmentIsSureOf)).toEqual(
    asBefore((a) => (a === 'Druidic' ? 'druid' : undefined)),
  );
  expect(theWanderingHeroesDeckOfAlignments()).toEqual([
    ...Array<string>(1).fill('Divine'),
    ...Array<string>(2).fill('Good'),
    ...Array<string>(4).fill('Druidic'),
    ...Array<string>(6).fill('Neutral'),
    ...Array<string>(4).fill('Pagan'),
    ...Array<string>(2).fill('Evil'),
    ...Array<string>(1).fill('Undead'),
  ]);
  expect(theAlignmentsOnlyOneRealmAGameMayHold()).toEqual(['Divine', 'Undead']);
  expect(BOT_UNIQUE_ALIGNS).toEqual(['Divine', 'Undead']);
});

/** Seven realms, one of each creed (the Pagan's made `pagansCreed`), named Realm i, King i, Human. */
const sevenRealms = (pagansCreed: string): TheSetUps =>
  KC_ALIGNMENTS.map((alignment, i) => ({
    id: i,
    gamePlayerId: 'gp' + String(i),
    name: 'Realm' + String(i),
    kingName: 'King' + String(i),
    kingdomName: 'Kingdom' + String(i),
    race: 'Human',
    alignment: alignment === 'Pagan' ? pagansCreed : alignment,
    temper: 'Brave',
    skills: {},
  }));

test('a seeded world of every creed: the kings start with their creed’s skill and the Undead king his 2 skeletal companies (R-257), every Druidic wanderer knows the Druid’s craft, and the stones stand only with a Pagan in the game', () => {
  kcRng.seed(11);
  const w = generateNewGame(sevenRealms('Pagan'), { cols: 18, rows: 12 }, 0, { seaPct: 30 });
  kcRng.seed(11);
  const noPagan = generateNewGame(sevenRealms('Good'), { cols: 18, rows: 12 }, 0, { seaPct: 30 });
  const kingOf = (world: typeof w, alignment: string) => {
    const realm = world.players.find((p) => p.alignment === alignment);
    const king = world.characters.find((c) => c.isKing && c.player === realm?.id);
    if (!realm || !king) throw new Error(`no ${alignment} king`);
    return { realm, king };
  };
  // a king's skills: the base (melee 2, archery 1, sage 1) and his creed's a level more
  const skillsOf = (a: string) => kingOf(w, a).king.skills;
  expect(KC_ALIGNMENTS.map((a) => [a, skillsOf(a)])).toEqual([
    ['Divine', { melee: 2, archery: 1, sage: 1, white: 1 }],
    ['Good', { melee: 2, archery: 1, sage: 1 }],
    ['Druidic', { melee: 2, archery: 1, sage: 1, druid: 1 }],
    ['Neutral', { melee: 2, archery: 1, sage: 1 }],
    ['Pagan', { melee: 2, archery: 1, sage: 1, explorer: 1 }],
    ['Evil', { melee: 2, archery: 1, sage: 1, druid: 1 }],
    ['Undead', { melee: 2, archery: 1, sage: 1, necromancy: 1 }],
  ]);
  // the skeletal company: the Undead king's alone
  expect(
    KC_ALIGNMENTS.filter((a) => kingOf(w, a).king.armies.some((u) => (u as { _isSkeletal?: unknown })._isSkeletal)),
  ).toEqual(['Undead']);
  // and they are of the risen dead's race (P1-19bb2: the content's THE_RACE_THE_RISEN_DEAD_ARE_MADE_AS)
  expect(
    kingOf(w, 'Undead')
      .king.armies.filter((u) => (u as { _isSkeletal?: unknown })._isSkeletal)
      .map((u) => u.race),
    "the Undead king's skeletal companies' race",
  ).toEqual(['Undead', 'Undead']);
  // R-257 (B-09g): the Undead king leads 2 skeletal companies, each of Average Shieldwall Levies
  expect(
    kingOf(w, 'Undead')
      .king.armies.filter((u) => (u as { _isSkeletal?: unknown })._isSkeletal)
      .map((u) => [u.type, u.quality]),
    "the Undead king's skeletal companies",
  ).toEqual([
    ['Shieldwall Levies', 'Average'],
    ['Shieldwall Levies', 'Average'],
  ]);
  // every Druidic wanderer (a neutral province's guard) is dealt the Druid's craft; there are some
  const druidicWanderers = w.characters.filter((c) => c.player === null && c.alignment === 'Druidic');
  expect(druidicWanderers.length).toBeGreaterThan(0);
  expect(druidicWanderers.filter((c) => !c.skills['druid'])).toEqual([]);
  // the ritual stones: with a Pagan in the game, in a fifth of the land (R-501); with none, nowhere
  const stones = (world: typeof w) => world.world.provinces.filter((p) => p.features.some((f) => f.ritualSite)).length;
  expect(stones(w)).toBeGreaterThan(1);
  expect(stones(noPagan)).toBe(0);
});

test("Garreth the Independent is of the content's creed, whatever the deck deals him; every other neutral guard is the deck's", () => {
  // the wanderers' deck stood in: Divine alone, so the creed the deck deals Garreth is never his own (P1-19bb5)
  const theDeck = vi.mocked(theWanderingHeroesDeckOfAlignments);
  theDeck.mockClear();
  theDeck.mockReturnValueOnce(['Divine']);
  kcRng.seed(11);
  const w = generateNewGame(sevenRealms('Pagan'), { cols: 18, rows: 12 }, 0, { seaPct: 30 });
  expect(theDeck, 'the stand-in deck is the one S16 deals from').toHaveBeenCalledTimes(1);
  const guards = w.characters.filter((c) => c.player === null);
  const garreth = guards.filter((c) => c.name === 'Garreth the Independent');
  expect(
    garreth.map((c) => c.alignment),
    "Garreth's creed",
  ).toEqual([GARRETH_THE_INDEPENDENT.theCreedHeIsMadeOf]);
  expect(
    [...new Set(guards.filter((c) => !garreth.includes(c)).map((c) => c.alignment))],
    "the other guards' creeds",
  ).toEqual(['Divine']);
  // the constant is the creed whose name pool holds his name parts (S0 keeps them back from every other hero)
  expect(HERO_NAME_PARTS[GARRETH_THE_INDEPENDENT.theCreedHeIsMadeOf].firsts).toContain('Garreth');
  expect(HERO_NAME_PARTS[GARRETH_THE_INDEPENDENT.theCreedHeIsMadeOf].epithets).toContain('the Independent');
});

test("the bots' setup deals no second Divine or Undead realm: none beside a human's, and one of each in a game of bots", () => {
  kcRng.seed(11);
  const withHumans = generateBotSetups([{ alignment: 'Divine' }, { alignment: 'Undead' }], 12, 2);
  expect(withHumans.filter((b) => b.alignment === 'Divine' || b.alignment === 'Undead')).toEqual([]);
  kcRng.seed(11);
  const botsAlone = generateBotSetups([], 14, 0).map((b) => b.alignment);
  expect([botsAlone.filter((a) => a === 'Divine').length, botsAlone.filter((a) => a === 'Undead').length]).toEqual([
    1, 1,
  ]);
});

/** The wild country the pass makes beside each capital in the planted copy: the realm's alignment, and the army types
 *  of the province it made wild (none when it made none). */
const THE_RECORDER = '__kcTheWildHostsBesideACapital';
const raised: { alignment: unknown; armyTypes: readonly string[] }[] = [];

describe('every capital given a free neighbour (a planted copy of src/), on KC_SEED', () => {
  let planted: ReturnType<typeof plantedSrc> | undefined;
  let theGame: typeof generateNewGame | undefined, theDice: typeof kcRng | undefined;
  afterAll(() => {
    planted?.remove();
    Reflect.deleteProperty(globalThis, THE_RECORDER);
  });
  // the copy made and its modules imported: every file of src/ twice
  beforeAll(
    async () => {
      Reflect.set(globalThis, THE_RECORDER, (alignment: unknown, armyTypes: readonly string[] | undefined) => {
        raised.push({ alignment, armyTypes: armyTypes ?? [] });
      });
      planted = plantedSrc({
        // the homes' stage (S9 of the world's making), in its own file since B-06y
        'engine/world/the-worlds-making/s09-each-home-tailored-and-its-king-and-heroes-made.ts': (code, file) =>
          plantBefore(
            // the free neighbours of a capital: its own when it has some, else every cell beside it (never none)
            replaceInitializer(
              code,
              file,
              'eachHomeTailoredAndItsKingAndHeroesMade',
              '_freeNbrs',
              '_allFreeNbrs.length > 0 ? _allFreeNbrs : getNeighborsP(best, cols, rows, provinces)',
            ),
            file,
            'eachHomeTailoredAndItsKingAndHeroesMade',
            '_ringPrimal',
            `Reflect.get(globalThis, '${THE_RECORDER}')(sp.alignment, provinces.find((q) => q.id === best._alignPrimalId)?.armyTypes);`,
          ),
      });
      await importTheWholeEngineFrom(planted.dir);
      const generate = (await import(
        path.join(planted.dir, 'engine/world/generate.ts')
      )) as typeof import('../../src/engine/world/generate.ts');
      const rng = (await import(path.join(planted.dir, 'engine/rng.ts'))) as typeof import('../../src/engine/rng.ts');
      theGame = generate.generateNewGame;
      theDice = rng.kcRng;
    },
    timeLimitForTheWork({ everyFileReads: 2 }).timeout,
  );

  test('a Druidic capital opens beside a Creature host and an Evil one beside a Monster host, the Pagan beside one or the other', () => {
    if (!theGame || !theDice) throw new Error("the planted copy's engine was not imported");
    theDice.seed(Number(process.env['KC_SEED']) >>> 0 || 1);
    theGame(sevenRealms('Pagan'), { cols: 18, rows: 12 }, 0, { seaPct: 30 });
    // a province of one kind only: every army type a Creature, or every one a Monster
    const kindOf = (armyTypes: readonly string[]) =>
      armyTypes.length === 0
        ? 'none'
        : armyTypes.every((u) => KC_UNIT_CLASS.creature.includes(u))
          ? 'Creature'
          : armyTypes.every((u) => KC_UNIT_CLASS.monster.includes(u))
            ? 'Monster'
            : armyTypes.join(', ');
    const each = raised.map(({ alignment, armyTypes }) => [alignment, kindOf(armyTypes)]);
    // the Pagan's stones' province is a Creature or a Monster one, as the dice say: read as either
    expect(
      each.map(([a, kind]) => [a, a === 'Pagan' && (kind === 'Creature' || kind === 'Monster') ? 'either' : kind]),
    ).toEqual([
      ['Divine', 'none'],
      ['Good', 'none'],
      ['Druidic', 'Creature'],
      ['Neutral', 'none'],
      ['Pagan', 'either'],
      ['Evil', 'Monster'],
      ['Undead', 'none'],
    ]);
  });
});
