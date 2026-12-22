// A hero serving a Neutral realm counts his Sage one level higher (B-09k item 3; as R-385 for Pagan's Explorer, R-330
// for Undead's Necromancy and R-260, R-261 for Good's Tactical): every hero of a Neutral realm, whatever his own creed,
// who has at least one trained level of Sage counts it a level higher, as an item's bonus counts, in every reading of
// the skill (a Research's chance), and never past the level a skill counts at (5). The king is no exception: his first
// Sage 1 counts 2. A hero with no Sage gains nothing; a Good realm's hero gains nothing. The masteries read his trained
// level (theTrainedLevelAMasteryReads: Research Breakthrough, the Grand Design; perkTier: the Sage 6 and 8 rewards).
// Read through effStat (the turn's every reader: Research's chance), skillBonusBreakdown (the report's effective
// skills, which the order form reads), on staged made-up heroes.
// Level 1 (unit): the engine's functions called on a staged state. Not lower: the rule is the registry's runner handed
// the realm's alignment by effStat's caller, which no static check can run. Not higher: a turn adds nothing the rule
// reads (the Research case of tests/lib/research-and-practice-order-cases.ts plays it through a turn).
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { effStat } from '../../src/engine/heroes/effective-skills-and-hidden-heroes.ts';
import { skillBonusBreakdown } from '../../src/engine/heroes/skills-and-hp.ts';
import { perkTier, theTrainedLevelAMasteryReads } from '../../src/engine/titles/perks.ts';

/** A made-up hero of realm 0 (Brackmoor), with his own creed and his trained skills. */
const aHero = (skills: Readonly<Record<string, number>>, alignment = 'Neutral') => ({
  id: 7,
  name: 'Master Quill',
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

describe('effStat: the level the turn counts a Neutral hero’s Sage at', () => {
  test.for([
    ['Sage 2 counts 3', 'Neutral', 'Neutral', 2, 3],
    ['Sage 1 counts 2 (a Neutral king’s first level)', 'Neutral', 'Neutral', 1, 2],
    ['Sage 0 counts 0 (no trained level, no gain)', 'Neutral', 'Neutral', 0, 0],
    ['Sage 4 counts 5', 'Neutral', 'Neutral', 4, 5],
    ['Sage 5 counts 5 (no skill counts past 5)', 'Neutral', 'Neutral', 5, 5],
    ['Sage 7 counts 5', 'Neutral', 'Neutral', 7, 5],
    ["a Good realm's Sage 2 counts 2", 'Good', 'Good', 2, 2],
    ['a Good-creed hero serving a Neutral realm: Sage 2 counts 3', 'Neutral', 'Good', 2, 3],
    ['a Neutral-creed hero serving a Good realm: Sage 2 counts 2', 'Good', 'Neutral', 2, 2],
  ] as const)('%s', ([, theRealms, hisOwn, trained, counted]) => {
    const hero = aHero({ sage: trained }, hisOwn);
    expect(effStat(aTurnOf(theRealms, hero), hero, 'sage')).toBe(counted);
  });
  test('no other skill of his counts higher: Explorer 2 and Melee 1 count as trained (Spy and Thief are Guilds’ own)', () => {
    const hero = aHero({ sage: 2, explorer: 2, melee: 1 });
    const turn = aTurnOf('Neutral', hero);
    expect([effStat(turn, hero, 'explorer'), effStat(turn, hero, 'melee')]).toEqual([2, 1]);
  });
  test('it never raises his trained level: the masteries read Sage 6 as 6', () => {
    const hero = aHero({ sage: 6 });
    effStat(aTurnOf('Neutral', hero), hero, 'sage');
    expect(hero.skills).toEqual({ sage: 6 });
    expect([theTrainedLevelAMasteryReads(hero, 'sage'), perkTier(hero, 'sage')]).toEqual([
      theTrainedLevelAMasteryReads(aHero({ sage: 6 }, 'Good'), 'sage'),
      perkTier(aHero({ sage: 6 }, 'Good'), 'sage'),
    ]);
  });
});

describe("skillBonusBreakdown: the report's effective skills show where the level comes from", () => {
  test('a Neutral hero of Sage 1: 2, the rule worth 1, named by its alignment', () => {
    const hero = aHero({ sage: 1 });
    expect(skillBonusBreakdown(hero, 'sage', [hero], 'Neutral')).toMatchObject({
      base: 1,
      rules: 1,
      total: 2,
      bonus: 1,
      sources: [{ delta: 1, kind: 'alignment' }],
    });
  });
  test('a Good hero of Sage 1: 1, no source', () => {
    const hero = aHero({ sage: 1 }, 'Good');
    expect(skillBonusBreakdown(hero, 'sage', [hero], 'Good')).toMatchObject({
      base: 1,
      rules: 0,
      total: 1,
      sources: [],
    });
  });
});
