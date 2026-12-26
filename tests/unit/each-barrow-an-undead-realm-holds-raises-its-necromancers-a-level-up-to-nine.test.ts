// Each barrow an Undead realm holds raises its necromancers a level, up to nine (R-335): every hero of an
// Undead realm who has trained Necromancy to level 1 or more counts it one level higher for each barrow his realm holds,
// on top of the alignment skill's level (R-330), as an item's bonus counts, in every reading: the graves Skeletal Armies
// raises and its chance to cast. The level counts at most 9, every bonus included. A barrow held by another realm, or
// one an Evil realm holds, adds nothing; a hero with no Necromancy gains nothing.
// Read through effStat (the turn's every reader, handed the world), skeletalRaiseCount on it, castChanceFor (handed the
// count, as the cast order and the report hand it) and theBarrowsARealmHolds, on staged made-up heroes and provinces.
// Level 1 (unit): the engine's functions called on a staged state. Not lower: the rule is the registry's runner handed
// the realm's barrows by effStat's caller. Not higher: a turn adds nothing the rule reads.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { castChanceFor } from '../../src/engine/chances-and-lair-grades.ts';
import { skeletalRaiseCount } from '../../src/engine/graves.ts';
import { effStat } from '../../src/engine/heroes/effective-skills-and-hidden-heroes.ts';
import { theBarrowsARealmHolds } from '../../src/engine/rules-on-plain-values/the-world-each-creed-is-made-in-its-wild-country-its-first-skills-and-one-realm-a-game.ts';

/** A made-up hero of realm 0, with his trained Necromancy. */
const aHero = (necromancy: number) => ({
  id: 7,
  name: 'Mother Sable',
  player: 0,
  location: 3,
  alive: true,
  alignment: 'Undead',
  skills: { necromancy },
  items: [],
});
/** A province held by `owner`, with a barrow its holder has found (an unfound one raises nothing: R-532) or a lair. */
const aProvince = (id: number, owner: number | null, barrow: boolean) => ({
  id,
  owner,
  features: [
    {
      name: barrow ? 'Barrow of the Old Kings' : 'Wolf Den',
      barrow: barrow || undefined,
      ...(barrow && owner != null ? { discovered: true, discoveredBy: [owner] } : {}),
    },
  ],
});
/** The turn's context: realm 0 of the creed given, realm 1 Divine; the world's provinces as given. */
const aTurnOf = (
  creed: string,
  hero: ReturnType<typeof aHero>,
  provinces: readonly ReturnType<typeof aProvince>[],
) => ({
  G: {
    turn: 4,
    characters: [hero],
    players: [{ alignment: creed }, { alignment: 'Divine' }],
    world: { provinces },
  },
});
/** Realm 0 holding `n` barrows, realm 1 holding one more, and a lair province of realm 0's. */
const holding = (n: number) => [
  ...Array.from({ length: n }, (_, i) => aProvince(10 + i, 0, true)),
  aProvince(30, 1, true),
  aProvince(3, 0, false),
];

describe('effStat: the level the turn counts an Undead hero’s Necromancy at', () => {
  test.for([
    ['Necromancy 1, two barrows held: counts 4 and raises 2', 'Undead', 1, 2, 4, 2],
    ['Necromancy 1, no barrow held: counts 2 (the alignment skill alone)', 'Undead', 1, 0, 2, 1],
    ['Necromancy 0, two barrows held: counts 0', 'Undead', 0, 2, 0, 1],
    ['Necromancy 5, six barrows held: counts 9, the most', 'Undead', 5, 6, 9, 3],
    ["an Evil realm's Necromancy 2, two barrows held: counts 2", 'Evil', 2, 2, 2, 1],
  ] as const)('%s', ([, creed, trained, barrows, counted, raised]) => {
    const hero = aHero(trained);
    const level = effStat(aTurnOf(creed, hero, holding(barrows)), hero, 'necromancy');
    expect([level, skeletalRaiseCount(level)]).toEqual([counted, raised]);
  });
  test('a barrow another realm holds adds nothing, though he stands in it', () => {
    const hero = { ...aHero(1), location: 30 };
    expect(effStat(aTurnOf('Undead', hero, holding(0)), hero, 'necromancy')).toBe(2);
  });
});

test('the barrows a realm holds: those of its provinces that hold one', () => {
  expect([theBarrowsARealmHolds(holding(2), 0), theBarrowsARealmHolds(holding(2), 1)]).toEqual([2, 1]);
});

test('the chance to cast: Necromancy 1 with two barrows held casts at 70%', () => {
  const hero = aHero(1);
  expect(
    castChanceFor(
      hero,
      'necromancy',
      { alignment: 'Undead', discoveries: [] },
      { chars: [hero], theBarrowsHisRealmHolds: 2 },
    ).chance,
  ).toBe(70);
});
