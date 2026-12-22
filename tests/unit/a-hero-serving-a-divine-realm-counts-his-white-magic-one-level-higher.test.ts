// A hero serving a Divine realm counts his White Magic one level higher (B-09d item 2; R-280, as R-260 and R-261 for
// Good's Tactical): every hero of a Divine realm, whatever his own creed, who has at least one trained level of White
// Magic counts it a level higher, as an item's bonus counts, within a school's ceiling of 9. The king is no exception: his
// first White 1 counts 2 (R-280). A hero with no White gains nothing; a Neutral realm's hero gains nothing. Read
// through effStat (the turn's every reader: a spell's power, the Bless ward, the bots' casting limit) and
// skillBonusBreakdown (the report's effective skills, which the order form reads), on staged made-up heroes.
// Level 1 (unit): the engine's functions called on a staged state. Not lower: the rule is the registry's runner handed
// the realm's alignment by effStat's caller, which no static check can run. Not higher: a turn adds nothing the rule
// reads.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { effStat } from '../../src/engine/heroes/effective-skills-and-hidden-heroes.ts';
import { skillBonusBreakdown } from '../../src/engine/heroes/skills-and-hp.ts';

/** A made-up hero of realm 0, with his own creed and his trained skills. */
const aHero = (skills: Readonly<Record<string, number>>, alignment = 'Divine') => ({
  id: 7,
  name: 'Brother Osric',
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

describe('effStat: the level the turn counts a Divine hero’s White Magic at', () => {
  test.for([
    ['White 2 counts 3', 'Divine', 'Divine', 2, 3],
    ['White 1 counts 2 (a Divine king’s first level: R-280)', 'Divine', 'Divine', 1, 2],
    ['White 0 counts 0 (no trained level, no gain)', 'Divine', 'Divine', 0, 0],
    ["White 5 counts 6 (a school of magic counts to 9, as an item's bonus does)", 'Divine', 'Divine', 5, 6],
    ["a Neutral realm's White 2 counts 2", 'Neutral', 'Neutral', 2, 2],
    ["a Good realm's White 2 counts 2", 'Good', 'Good', 2, 2],
    ['a Good-creed hero serving a Divine realm: White 2 counts 3', 'Divine', 'Good', 2, 3],
    ['a Divine-creed hero serving a Neutral realm: White 2 counts 2', 'Neutral', 'Divine', 2, 2],
  ] as const)('%s', ([, theRealms, hisOwn, trained, counted]) => {
    const hero = aHero({ white: trained }, hisOwn);
    expect(effStat(aTurnOf(theRealms, hero), hero, 'white')).toBe(counted);
  });
  test('no other skill of his counts higher: Tactical 2 and Necromancy 1 count as trained', () => {
    const hero = aHero({ white: 2, tactical: 2, necromancy: 1 });
    const turn = aTurnOf('Divine', hero);
    expect([effStat(turn, hero, 'tactical'), effStat(turn, hero, 'necromancy')]).toEqual([2, 1]);
  });
  test('it never raises his trained level (no mastery comes of it)', () => {
    const hero = aHero({ white: 1 });
    effStat(aTurnOf('Divine', hero), hero, 'white');
    expect(hero.skills).toEqual({ white: 1 });
  });
});

describe("skillBonusBreakdown: the report's effective skills show where the level comes from", () => {
  test('a Divine hero of White 1: 2, the rule worth 1, named by its alignment', () => {
    const hero = aHero({ white: 1 });
    expect(skillBonusBreakdown(hero, 'white', [hero], 'Divine')).toMatchObject({
      base: 1,
      rules: 1,
      total: 2,
      bonus: 1,
      sources: [{ delta: 1, kind: 'alignment' }],
    });
  });
  test('a Neutral hero of White 1: 1, no source', () => {
    const hero = aHero({ white: 1 }, 'Neutral');
    expect(skillBonusBreakdown(hero, 'white', [hero], 'Neutral')).toMatchObject({
      base: 1,
      rules: 0,
      total: 1,
      sources: [],
    });
  });
});
