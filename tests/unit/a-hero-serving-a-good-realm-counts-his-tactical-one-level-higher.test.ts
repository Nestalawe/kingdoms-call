// A hero serving a Good realm counts his Tactical one level higher (B-09b item 2; R-260, R-261): every hero of a Good
// realm, whatever his own creed, who has at least one trained level of Tactical counts it a level higher, as an item's
// bonus counts, within Tactical's ceiling of 5. A hero with no Tactical gains nothing; a Neutral realm's hero gains
// nothing. Read through effStat (the turn's every reader: battle Tactical, duels, lairs, spells, research) and
// skillBonusBreakdown (the report's effective skills, which the order form reads), on staged made-up heroes.
// Level 1 (unit): the engine's functions called on a staged state. Not lower: the rule is the registry's runner handed
// the realm's alignment by effStat's caller, which no static check can run. Not higher: a turn adds nothing the rule
// reads.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { effStat } from '../../src/engine/heroes/effective-skills-and-hidden-heroes.ts';
import { skillBonusBreakdown, theAlignmentOfTheRealmAHeroServes } from '../../src/engine/heroes/skills-and-hp.ts';

/** A made-up hero of realm 0, with his own creed and his trained skills. */
const aHero = (skills: Readonly<Record<string, number>>, alignment = 'Good') => ({
  id: 7,
  name: 'Sir Aldric Fenwood',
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

describe('effStat: the level the turn counts a Good hero’s Tactical at', () => {
  test.for([
    ['Tactical 2 counts 3', 'Good', 'Good', 2, 3],
    ['Tactical 1 counts 2', 'Good', 'Good', 1, 2],
    ['Tactical 0 counts 0 (no trained level, no gain)', 'Good', 'Good', 0, 0],
    ['Tactical 5 counts 5 (the ceiling)', 'Good', 'Good', 5, 5],
    ['Tactical 7 counts 5 (the ceiling)', 'Good', 'Good', 7, 5],
    ["a Neutral realm's Tactical 2 counts 2", 'Neutral', 'Neutral', 2, 2],
    ['a Divine-creed hero serving a Good realm: Tactical 2 counts 3 (R-260)', 'Good', 'Divine', 2, 3],
    ['a Good-creed hero serving a Neutral realm: Tactical 2 counts 2 (R-260)', 'Neutral', 'Good', 2, 2],
  ] as const)('%s', ([, theRealms, hisOwn, trained, counted]) => {
    const hero = aHero({ tactical: trained }, hisOwn);
    expect(effStat(aTurnOf(theRealms, hero), hero, 'tactical')).toBe(counted);
  });
  test('no other skill of his counts higher: Melee 3 and Sage 2 count as trained', () => {
    const hero = aHero({ tactical: 2, melee: 3, sage: 2 });
    const turn = aTurnOf('Good', hero);
    expect([effStat(turn, hero, 'melee'), effStat(turn, hero, 'sage')]).toEqual([3, 2]);
  });
  test('it never raises his trained level (no mastery comes of it, R-261)', () => {
    const hero = aHero({ tactical: 2 });
    effStat(aTurnOf('Good', hero), hero, 'tactical');
    expect(hero.skills).toEqual({ tactical: 2 });
  });
});

describe("skillBonusBreakdown: the report's effective skills show where the level comes from", () => {
  test('a Good hero of Tactical 2: 3, the rule worth 1, named by its alignment', () => {
    const hero = aHero({ tactical: 2 });
    expect(skillBonusBreakdown(hero, 'tactical', [hero], 'Good')).toMatchObject({
      base: 2,
      rules: 1,
      total: 3,
      bonus: 1,
      sources: [{ delta: 1, kind: 'alignment' }],
    });
  });
  test('a Good hero of Tactical 5: still 5, and the rule shown as worth nothing more', () => {
    const hero = aHero({ tactical: 5 });
    expect(skillBonusBreakdown(hero, 'tactical', [hero], 'Good')).toMatchObject({ base: 5, total: 5, bonus: 0 });
  });
  test('a Neutral hero of Tactical 2: 2, no source', () => {
    const hero = aHero({ tactical: 2 }, 'Neutral');
    expect(skillBonusBreakdown(hero, 'tactical', [hero], 'Neutral')).toMatchObject({
      base: 2,
      rules: 0,
      total: 2,
      sources: [],
    });
  });
});

describe('the alignment a hero is counted by is his realm’s (R-260)', () => {
  test("his realm's, whatever his own; none for a hero of no realm", () => {
    const realms = [{ alignment: 'Good' }, { alignment: 'Pagan' }];
    expect(theAlignmentOfTheRealmAHeroServes(realms, { player: 0 })).toBe('Good');
    expect(theAlignmentOfTheRealmAHeroServes(realms, { player: 1 })).toBe('Pagan');
    expect(theAlignmentOfTheRealmAHeroServes(realms, { player: null })).toBeUndefined();
    expect(theAlignmentOfTheRealmAHeroServes(realms, { player: 5 })).toBeUndefined();
  });
});
