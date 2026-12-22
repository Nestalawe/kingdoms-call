// A hero serving a Pagan realm counts his Explorer one level higher (B-09j item 12; R-385, as R-330 for Undead's
// Necromancy and R-260, R-261 for Good's Tactical): every hero of a Pagan realm, whatever his own creed, who has at least
// one trained level of Explorer counts it a level higher, as an item's bonus counts, in every reading of the skill, and
// never past the level a skill counts at (5). The king is no exception: his first Explorer 1 counts 2. A hero with no
// Explorer gains nothing; a Good realm's hero gains nothing. Read through effStat (the turn's every reader: the share an
// Explore maps, a march's), the share an Explore maps on it (the rule the order form's forecast asks too) and
// skillBonusBreakdown (the report's effective skills, which the order form reads), on staged made-up heroes.
// Level 1 (unit): the engine's functions called on a staged state. Not lower: the rule is the registry's runner handed
// the realm's alignment by effStat's caller, which no static check can run. Not higher: a turn adds nothing the rule
// reads.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { effStat } from '../../src/engine/heroes/effective-skills-and-hidden-heroes.ts';
import { skillBonusBreakdown } from '../../src/engine/heroes/skills-and-hp.ts';
import { theShareOfAProvinceAnExploreOrderMaps } from '../../src/engine/rules-on-plain-values/the-share-of-a-province-an-explore-order-maps.ts';

/** A made-up hero of realm 0 (Hollowmere), with his own creed and his trained skills. */
const aHero = (skills: Readonly<Record<string, number>>, alignment = 'Pagan') => ({
  id: 7,
  name: 'Huntsman Odo',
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

describe('effStat: the level the turn counts a Pagan hero’s Explorer at', () => {
  test.for([
    ['Explorer 2 counts 3', 'Pagan', 'Pagan', 2, 3],
    ['Explorer 1 counts 2 (a Pagan king’s first level)', 'Pagan', 'Pagan', 1, 2],
    ['Explorer 0 counts 0 (no trained level, no gain)', 'Pagan', 'Pagan', 0, 0],
    ['Explorer 4 counts 5', 'Pagan', 'Pagan', 4, 5],
    ['Explorer 5 counts 5 (no skill counts past 5)', 'Pagan', 'Pagan', 5, 5],
    ['Explorer 7 counts 5', 'Pagan', 'Pagan', 7, 5],
    ["a Good realm's Explorer 2 counts 2", 'Good', 'Good', 2, 2],
    ['a Good-creed hero serving a Pagan realm: Explorer 2 counts 3', 'Pagan', 'Good', 2, 3],
    ['a Pagan-creed hero serving a Good realm: Explorer 2 counts 2', 'Good', 'Pagan', 2, 2],
  ] as const)('%s', ([, theRealms, hisOwn, trained, counted]) => {
    const hero = aHero({ explorer: trained }, hisOwn);
    expect(effStat(aTurnOf(theRealms, hero), hero, 'explorer')).toBe(counted);
  });
  test('no other skill of his counts higher: Tactical 2 and Druid 1 count as trained', () => {
    const hero = aHero({ explorer: 2, tactical: 2, druid: 1 });
    const turn = aTurnOf('Pagan', hero);
    expect([effStat(turn, hero, 'tactical'), effStat(turn, hero, 'druid')]).toEqual([2, 1]);
  });
  test('it never raises his trained level (no mastery comes of it)', () => {
    const hero = aHero({ explorer: 1 });
    effStat(aTurnOf('Pagan', hero), hero, 'explorer');
    expect(hero.skills).toEqual({ explorer: 1 });
  });
});

test('the share of Cragmaw an Explore maps: Huntsman Odo, Explorer 2, maps as Explorer 3 does', () => {
  const hero = aHero({ explorer: 2 });
  const asTheTurnCountsHim = (theRealms: string) =>
    theShareOfAProvinceAnExploreOrderMaps('forest', effStat(aTurnOf(theRealms, hero), hero, 'explorer'), false, 1);
  expect(asTheTurnCountsHim('Pagan')).toBe(theShareOfAProvinceAnExploreOrderMaps('forest', 3, false, 1));
  expect(asTheTurnCountsHim('Pagan')).toBeGreaterThan(asTheTurnCountsHim('Good'));
});

describe("skillBonusBreakdown: the report's effective skills show where the level comes from", () => {
  test('a Pagan hero of Explorer 1: 2, the rule worth 1, named by its alignment', () => {
    const hero = aHero({ explorer: 1 });
    expect(skillBonusBreakdown(hero, 'explorer', [hero], 'Pagan')).toMatchObject({
      base: 1,
      rules: 1,
      total: 2,
      bonus: 1,
      sources: [{ delta: 1, kind: 'alignment' }],
    });
  });
  test('a Good hero of Explorer 1: 1, no source', () => {
    const hero = aHero({ explorer: 1 }, 'Good');
    expect(skillBonusBreakdown(hero, 'explorer', [hero], 'Good')).toMatchObject({
      base: 1,
      rules: 0,
      total: 1,
      sources: [],
    });
  });
});
