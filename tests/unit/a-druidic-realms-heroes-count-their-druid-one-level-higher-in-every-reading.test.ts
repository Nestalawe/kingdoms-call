// A Druidic realm's heroes count their Druid one level higher in every reading (B-09i item 5, R-356, as R-330 for
// Undead's Necromancy): every hero of a Druidic realm with at least one trained level of Druid counts it a level higher,
// to 9 every bonus included. It counts for the skill as the turn reads it (beast command, the need, the mastery) and,
// for Druid alone, for its masteries too (Druid 6's half price and wage, Druid 8's tier, Awaken Grove and Wild
// Calling): R-261 still holds for every other skill and every other source. Hedge-witch Mossa of Thornwood (Druidic)
// against a hero of Brackmoor (Good), on made-up heroes and realms.
// Level 1 (unit): effStat, the battle's mastery, the shared mastery read, the Recruit order's price and the army card
// called on staged values. A lower level can't run a function; a whole turn adds nothing the rule reads.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { effStat } from '../../src/engine/heroes/effective-skills-and-hidden-heroes.ts';
import { druidMasteryGain } from '../../src/engine/battle/terrain-and-unit-strength.ts';
import { thePriceTheRecruitOrderChargesForACompany } from '../../src/engine/discoveries.ts';
import { theDruidAMasteryReads } from '../../src/engine/rules-on-plain-values/beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts';
import { theArmyCardsFiguresOfAColumn } from '../../src/ui/player/skills-and-projections.ts';
import type { HeroInABattle } from '../../src/engine/army-tables.ts';
import type { TurnContext } from '../../src/engine/turn/context.ts';

/** Hedge-witch Mossa, of realm 0, her own creed Neutral, her trained Druid and items as given. */
const mossa = (druid: number, items: { name: string; effect: { stat: string; bonus: number } }[] = []) => ({
  id: 1,
  name: 'Hedge-witch Mossa',
  player: 0,
  location: 3,
  alive: true,
  race: 'Elven',
  alignment: 'Neutral',
  skills: { druid },
  items,
});
/** The turn's context with one realm, of the alignment given, and Mossa. */
const aTurnOf = (theRealmsAlignment: string, hero: ReturnType<typeof mossa>) => ({
  G: { turn: 4, characters: [hero], players: [{ alignment: theRealmsAlignment, race: 'Elven', discoveries: [] }] },
});
const greatBears = { type: 'Great Bears', race: 'Primal', quality: 'Average', unitName: 'the Great Bears' };

describe('effStat: the level the turn counts her Druid at', () => {
  test.for([
    ["Thornwood's trained 2 counts 3", 'Druidic', 2, 3],
    ["Brackmoor's trained 2 counts 2", 'Good', 2, 2],
    ["Thornwood's trained 0 counts 0 (no trained level, no gain)", 'Druidic', 0, 0],
    ["Thornwood's trained 9 counts 9 (capped)", 'Druidic', 9, 9],
  ] as const)('%s', ([, theRealms, trained, counted]) => {
    const hero = mossa(trained);
    expect(effStat(aTurnOf(theRealms, hero), hero, 'druid')).toBe(counted);
  });
  test("Thornwood's trained 8 with a +1 Druid item counts 9, never 10", () => {
    const hero = mossa(8, [{ name: 'Antler Crown', effect: { stat: 'druid', bonus: 1 } }]);
    expect(effStat(aTurnOf('Druidic', hero), hero, 'druid')).toBe(9);
  });
  test('it never raises her trained level', () => {
    const hero = mossa(2);
    effStat(aTurnOf('Druidic', hero), hero, 'druid');
    expect(hero.skills).toEqual({ druid: 2 });
  });
});

test("the battle's mastery reads it: Thornwood's trained 4 leads Great Bears (need 4) at Druid 5, +40%", () => {
  const gain = (realm: string) =>
    druidMasteryGain(
      aTurnOf(realm, mossa(4)) as unknown as TurnContext,
      mossa(4) as unknown as HeroInABattle,
      greatBears,
      realm,
    );
  expect(gain('Druidic')).toMatchObject({ lvl: 5, min: 4 });
  expect(gain('Druidic').gain).toBeCloseTo(0.4, 10);
  expect(gain('Good')).toMatchObject({ lvl: 4, gain: 0 });
});

test('the masteries read her trained level and the creed’s, to 9, nothing from items', () => {
  expect([
    theDruidAMasteryReads(5, 'Druidic'),
    theDruidAMasteryReads(5, 'Good'),
    theDruidAMasteryReads(7, 'Druidic'),
    theDruidAMasteryReads(8, 'Druidic'),
    theDruidAMasteryReads(9, 'Druidic'),
    theDruidAMasteryReads(0, 'Druidic'),
    theDruidAMasteryReads(6, null),
  ]).toEqual([6, 5, 8, 9, 9, 0, 6]);
});

test("Druid 6's half price: Thornwood's trained 5 pays half for Great Bears, Brackmoor's trained 5 the full price", () => {
  const price = (alignment: string) =>
    thePriceTheRecruitOrderChargesForACompany({ alignment, discoveries: [] }, mossa(5), 'Great Bears', 1);
  expect(price('Druidic') * 2).toBeLessThanOrEqual(price('Good'));
  expect(price('Druidic')).toBeLessThan(price('Good'));
});

describe("the army card: Druid 6's half wage and Druid 8's tier", () => {
  const card = (alignment: string, druid: number) =>
    theArmyCardsFiguresOfAColumn(
      [{ type: 'Great Bears', quality: 'Average', race: 'Primal', cost: 8 }],
      { id: 1, items: null, race: 'Elven', skills: { druid } },
      { kingdom: { alignment } },
    );
  test("Thornwood's trained 5 pays the beast's half wage (4g of 8g); Brackmoor's trained 5 pays 8g", () => {
    expect([card('Druidic', 5).totalCost, card('Good', 5).totalCost]).toEqual([4, 8]);
  });
  test("Thornwood's trained 7 leads at Druid 8's tier, as its trained 8 does; Brackmoor's trained 7 doesn't", () => {
    expect(card('Druidic', 7).totalStr).toBe(card('Druidic', 8).totalStr);
    expect(card('Good', 7).totalStr).toBeLessThan(card('Good', 8).totalStr);
  });
});
