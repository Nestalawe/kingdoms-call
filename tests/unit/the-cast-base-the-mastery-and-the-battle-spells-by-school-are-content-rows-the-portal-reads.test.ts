// The cast chance's base and the mastery's rise, and the battle spells each school casts, are content rows (KD-479):
// the engine reads them (SPELL_CAST_BASE, magicL8CastBonus, BATTLE_SPELLS_BY_SCHOOL) and so do the player portal's
// copies: the order form's cast-chance note (castChanceNote: the base, the rise a level, the most and its cap's words),
// and the two sea notes (poSeaAnalysis and the army card's: Naval 8 as its mastery's row's tier, the doubling and each
// land unit's share of a hull from the sea lift's row). Here, on the rows' values:
// - the engine's constant and the mastery's bonus read the row: 30, and 10 for each school trained to 8;
// - each school's battle spells, in the draw's order, are battle spells of that school;
// - the cast-chance note a hero with no turn's record reads (30 + 10 a level, at most 95, its cap named);
// - a Naval 7 and a Naval 8 leader: the order form's sea note and the army card's hull count.
// Level 1 (unit): the functions called on staged values. A lower level can't run them; the matrix never draws the
// order form's note without the report's record, nor the army card's words, and plants in the rows' readers turn
// these red.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import {
  KC_A_SPELLS_CAST_CHANCE_ITS_BASE_AND_THE_RISE_EACH_MASTERED_SCHOOL_GIVES,
  KC_THE_BATTLE_SPELLS_EACH_SCHOOL_CASTS_IN_THE_ORDER_THE_DRAW_READS_THEM,
  SPELL_DEFS_P,
} from '../../src/content/kingdoms-call-data.ts';
import { SPELL_CAST_BASE, magicL8CastBonus } from '../../src/engine/chances-and-lair-grades.ts';
import { BATTLE_SPELLS_BY_SCHOOL } from '../../src/engine/magic/pre-battle-spell-choice.ts';
import { BATTLE_MAGIC_SPELL_NAMES } from '../../src/engine/army-tables.ts';
import { castChanceNote } from '../../src/ui/player/order-chances.ts';
import { poSeaAnalysis } from '../../src/ui/player/the-order-forms-forecast-where-a-hero-stands-what-he-carries-and-leads.ts';
import { theArmyCardsAirAndSeaNotesOfAColumn } from '../../src/ui/player/skills-and-projections.ts';

const THE_ROW = KC_A_SPELLS_CAST_CHANCE_ITS_BASE_AND_THE_RISE_EACH_MASTERED_SCHOOL_GIVES;

test("the engine's cast base and the mastery's rise are the row's: 30, and 10 for each school trained to 8", () => {
  expect(SPELL_CAST_BASE).toBe(THE_ROW.theBase);
  expect(THE_ROW).toEqual({ theBase: 30, theTrainedLevelOfAMasteredSchool: 8, theRiseEachMasteredSchoolGives: 10 });
  const hero = (skills: Record<string, number>) => ({ skills });
  expect(magicL8CastBonus(hero({ white: 7, elemental: 9 }))).toBe(10);
  expect(magicL8CastBonus(hero({ white: 8, elemental: 9, psychic: 8 }))).toBe(30);
  expect(magicL8CastBonus(hero({}))).toBe(0);
});

test("each school's battle spells, in the draw's order, are battle spells of that school", () => {
  expect(BATTLE_SPELLS_BY_SCHOOL).toBe(KC_THE_BATTLE_SPELLS_EACH_SCHOOL_CASTS_IN_THE_ORDER_THE_DRAW_READS_THEM);
  expect(BATTLE_SPELLS_BY_SCHOOL).toEqual({
    white: ['Holy Symbol', 'Spiritwrack'],
    elemental: ['Fireball', 'Lightning Bolt'],
    psychic: ['Psychic Blast', 'Telekinetic Storm'],
    necromancy: ['Curse', 'Control Undead'],
  });
  const theSpells: Readonly<Partial<Record<string, { readonly school: string }>>> = SPELL_DEFS_P;
  for (const [school, spells] of Object.entries(BATTLE_SPELLS_BY_SCHOOL))
    for (const spell of spells) {
      expect(BATTLE_MAGIC_SPELL_NAMES, spell).toContain(spell);
      expect(theSpells[spell]?.school, spell).toBe(school);
    }
});

test("the order form's cast-chance note, with no turn's record: 30 + 10 a level, at most 95, its cap named", () => {
  // trained to 5 at most; items carry the level on (the report's skillEff)
  const at = (trained: number, items = 0) =>
    String(castChanceNote({ skills: { elemental: trained }, skillEff: { elemental: { items } } }, 'Fireball'));
  expect(at(3)).toContain('<strong>60%</strong>');
  expect(at(3)).not.toContain('cap');
  expect(at(5)).toContain('<strong>80%</strong>');
  expect(at(5, 2)).toContain('<strong>95%</strong>');
  expect(at(5, 2)).toContain(' — the 95% cap');
});

test("the sea notes read Naval 8 as its mastery's tier: one hull carries two units' room", () => {
  const foot = { type: 'Free Lances' }; // not light foot: a whole hull each
  const fleet = { type: 'Galleon Fleet' };
  const column = [foot, foot, fleet];
  expect(poSeaAnalysis(column, 7).navalL8).toBe(false);
  expect(poSeaAnalysis(column, 8).navalL8).toBe(true);
  const card = (naval: number) =>
    String(theArmyCardsAirAndSeaNotesOfAColumn(column, { skills: { naval }, effectiveSeaSpeed: 0 } as never)._seaNote);
  expect(card(7)).toContain('needs 2 hulls, has 1');
  expect(card(8)).toContain('needs 1 hull, has 1');
});
