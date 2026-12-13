// The Wood Provides (B-09i item 7, R-358, R-359): the Creature companies in a host of a Druidic realm that stands in a
// forest or jungle province as the turn ends draw half wages; Monsters pay in full, and a garrison is no host. Its half
// is the Druid 6 leader's half, never a second one: a company already at half pays half, not a quarter. One rule on plain
// values, which Early Winter, the report, the army card, the ledger and the bots' upkeep ask.
// Level 1 (unit): the rule and the army card called on made-up values. Early Winter's own wages are checked on the same
// rule by its cases (tests/lib/early-winter-cases.ts: unit/early-winter-called-directly and the whole-turn scenario).
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { doesTheWoodProvideForACompany } from '../../src/engine/rules-on-plain-values/the-chance-a-practice-alone-raises-a-skill-and-the-price-and-wage-a-druid-or-a-host-leader-cuts.ts';
import { theArmyCardsFiguresOfAColumn } from '../../src/ui/player/skills-and-projections.ts';

describe('the rule', () => {
  test.for([
    ["Thornwood's Great Bears in Greywood (forest): half", 'Druidic', 'forest', 'Great Bears', true],
    ["Thornwood's Great Bears in jungle: half", 'Druidic', 'jungle', 'Great Bears', true],
    ["Thornwood's Great Bears in Fernholm (plains): full", 'Druidic', 'plain', 'Great Bears', false],
    ["Thornwood's Cave Trolls (a Monster) in Greywood: full", 'Druidic', 'forest', 'Cave Trolls', false],
    ["Thornwood's Men-at-Arms in Greywood: full", 'Druidic', 'forest', 'Men-at-Arms', false],
    ["Brackmoor's Great Bears in Greywood: full", 'Good', 'forest', 'Great Bears', false],
  ] as const)('%s', ([, alignment, terrain, type, halves]) => {
    expect(doesTheWoodProvideForACompany(alignment, terrain, type)).toBe(halves);
  });
});

describe("the army card: Warden Fenn's column in Greywood", () => {
  /** Warden Fenn's column of Great Bears (8g) and Cave Trolls (8g), standing in province 3 of the terrain given. */
  const card = (alignment: string, terrain: string, druid = 0) =>
    theArmyCardsFiguresOfAColumn(
      [
        { type: 'Great Bears', quality: 'Average', race: 'Primal', cost: 8 },
        { type: 'Cave Trolls', quality: 'Average', race: 'Primal', cost: 8 },
      ],
      { id: 2, items: null, race: 'Elven', skills: { druid }, locationId: 3 },
      { kingdom: { alignment }, provinceOrderData: { 3: { terrain } } },
    ).totalCost;
  test("Thornwood's in forest pays 12g (the Bears 4g, the Trolls 8g); on plains 16g; Brackmoor's in forest 16g", () => {
    expect([card('Druidic', 'forest'), card('Druidic', 'plain'), card('Good', 'forest')]).toEqual([12, 16, 16]);
  });
  test('under a Druid 6 leader (trained 5) in forest the Bears pay half once: 4g, not 2g', () => {
    expect(card('Druidic', 'forest', 5)).toBe(4 + 4);
  });
});
