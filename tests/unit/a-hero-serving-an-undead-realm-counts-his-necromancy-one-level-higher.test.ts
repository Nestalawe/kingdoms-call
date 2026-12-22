// A hero serving an Undead realm counts his Necromancy one level higher (B-09g item 7; R-330, as R-280 for Divine's White
// Magic and R-260, R-261 for Good's Tactical): every hero of an Undead realm, whatever his own creed, who has at least
// one trained level of Necromancy counts it a level higher, as an item's bonus counts. It counts in every reading of the
// skill (R-330): the graves Skeletal Armies raises and its chance to cast. The king is no exception: his first
// Necromancy 1 counts 2. A hero with no Necromancy gains nothing; an Evil realm's hero gains nothing. Read through effStat
// (the turn's every reader), skeletalRaiseCount on it (as Skeletal Armies' work reads it), castChanceFor (the cast's
// roll, which the order form quotes) and skillBonusBreakdown (the report's effective skills), on staged made-up heroes.
// Level 1 (unit): the engine's functions called on a staged state. Not lower: the rule is the registry's runner handed
// the realm's alignment by effStat's caller, which no static check can run. Not higher: a turn adds nothing the rule
// reads.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { castChanceFor } from '../../src/engine/chances-and-lair-grades.ts';
import { skeletalRaiseCount } from '../../src/engine/graves.ts';
import { effStat } from '../../src/engine/heroes/effective-skills-and-hidden-heroes.ts';
import { skillBonusBreakdown } from '../../src/engine/heroes/skills-and-hp.ts';

/** A made-up hero of realm 0 (Grimholt), with his own creed and his trained skills. */
const aHero = (skills: Readonly<Record<string, number>>, alignment = 'Undead') => ({
  id: 7,
  name: 'Mother Sable',
  player: 0,
  location: 3,
  alive: true,
  alignment,
  skills,
  items: [],
});
/** The turn's context with one realm, of the alignment given, and its hero. */
const aTurnOf = (theRealmsAlignment: string, hero: ReturnType<typeof aHero>) => ({
  G: { turn: 4, characters: [hero], players: [{ alignment: theRealmsAlignment }] },
});

describe('effStat: the level the turn counts an Undead hero’s Necromancy at, and the graves it raises', () => {
  test.for([
    ['Necromancy 2 counts 3 and raises 2', 'Undead', 'Undead', 2, 3, 2],
    ['Necromancy 1 counts 2 (an Undead king’s first level) and raises 1', 'Undead', 'Undead', 1, 2, 1],
    ['Necromancy 0 counts 0 (no trained level, no gain)', 'Undead', 'Undead', 0, 0, 1],
    ['Necromancy 4 counts 5 and raises 3', 'Undead', 'Undead', 4, 5, 3],
    ["an Evil realm's Necromancy 2 counts 2 and raises 1", 'Evil', 'Evil', 2, 2, 1],
    ['an Evil-creed hero serving an Undead realm: Necromancy 2 counts 3', 'Undead', 'Evil', 2, 3, 2],
    ['an Undead-creed hero serving an Evil realm: Necromancy 2 counts 2', 'Evil', 'Undead', 2, 2, 1],
  ] as const)('%s', ([, theRealms, hisOwn, trained, counted, raised]) => {
    const hero = aHero({ necromancy: trained }, hisOwn);
    const level = effStat(aTurnOf(theRealms, hero), hero, 'necromancy');
    expect([level, skeletalRaiseCount(level)]).toEqual([counted, raised]);
  });
  test('no other skill of his counts higher: Tactical 2 and White 1 count as trained', () => {
    const hero = aHero({ necromancy: 2, tactical: 2, white: 1 });
    const turn = aTurnOf('Undead', hero);
    expect([effStat(turn, hero, 'tactical'), effStat(turn, hero, 'white')]).toEqual([2, 1]);
  });
  test('it never raises his trained level (no mastery comes of it)', () => {
    const hero = aHero({ necromancy: 1 });
    effStat(aTurnOf('Undead', hero), hero, 'necromancy');
    expect(hero.skills).toEqual({ necromancy: 1 });
  });
});

test("the chance to cast (R-330): an Undead realm's hero of Necromancy 1 casts at 50%, an Evil realm's at 40%", () => {
  const hero = aHero({ necromancy: 1 });
  const chanceIn = (theRealms: string) =>
    castChanceFor(hero, 'necromancy', { alignment: theRealms, discoveries: [] }, { chars: [hero] }).chance;
  expect([chanceIn('Undead'), chanceIn('Evil')]).toEqual([50, 40]);
});

describe("skillBonusBreakdown: the report's effective skills show where the level comes from", () => {
  test('an Undead hero of Necromancy 1: 2, the rule worth 1, named by its alignment', () => {
    const hero = aHero({ necromancy: 1 });
    expect(skillBonusBreakdown(hero, 'necromancy', [hero], 'Undead')).toMatchObject({
      base: 1,
      rules: 1,
      total: 2,
      bonus: 1,
      sources: [{ delta: 1, kind: 'alignment' }],
    });
  });
  test('an Evil hero of Necromancy 1: 1, no source', () => {
    const hero = aHero({ necromancy: 1 }, 'Evil');
    expect(skillBonusBreakdown(hero, 'necromancy', [hero], 'Evil')).toMatchObject({
      base: 1,
      rules: 0,
      total: 1,
      sources: [],
    });
  });
});
