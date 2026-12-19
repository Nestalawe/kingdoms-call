// The battle report's lines read as plain English (batch 5, "The words", its battle lines): each line is written from
// a plain fact, as the turn records it, and read back word for word.
// - A name that brings its own "the" ("the Ironfoot Company", "The Riven Gate") is never written "the the …".
// Level 1 (unit): the words functions called on plain facts; no world, no turn, no dice. Not lower: the words are the
// functions' output. Not higher: a battle or an order adds dice and a world, and none of these lines needs either.
import { describe, expect, test } from 'vitest';
import { theWordsOfABattlesLine } from '../../src/views/prose/the-words-of-a-battles-lines.ts';
import { theWordsOfTheCastSpellOrdersLine } from '../../src/views/prose/the-words-of-the-cast-spell-orders-lines.ts';
import { theWordsOfTheExploreAndSearchOrdersLine } from '../../src/views/prose/the-words-of-the-explore-and-search-orders-lines.ts';
import { theWordsOfTheMoveOrdersLine } from '../../src/views/prose/the-words-of-the-move-orders-lines.ts';

describe('a name that brings its own "the" is never written "the the"', () => {
  test('the gyrocopters harry a company named "the Grey Footmen"', () => {
    expect(
      theWordsOfABattlesLine({
        kind: 'the gyrocopters harry a flying unit off its line',
        targetUnitName: 'the Grey Footmen',
        strengthLost: 2,
      }),
    ).toBe('  💨 Gyrocopters harry the Grey Footmen — driven off their line (−2 strength).');
  });
  test('a whale cohort sinks a ship named "the Black Swan"', () => {
    expect(
      theWordsOfABattlesLine({
        kind: 'a whale cohort sinks a defending ship before a shot is fired',
        targetUnitName: 'the Black Swan',
        targetUnitType: 'Galleon',
      }),
    ).toBe(
      '🌊 A whale cohort breaches beneath the Black Swan and rolls her over — she goes down before the lines join.',
    );
  });
  test('Control Undead wrests a company named "the Pale Shades"', () => {
    expect(
      theWordsOfTheCastSpellOrdersLine({
        kind: 'Control Undead wrests a company from a hero',
        heroName: 'Morwen',
        unitName: 'the Pale Shades',
        targetName: 'Sir Bren',
        provinceName: 'Ashvale',
      }),
    ).toBe(
      "✨ Morwen's Control Undead wrests the Pale Shades from Sir Bren in Ashvale — it now marches under your banner!",
    );
  });
  test('a hero exploring discovers "The Riven Gate"', () => {
    expect(
      theWordsOfTheExploreAndSearchOrdersLine({
        kind: 'a hero explores a province and discovers a site',
        heroName: 'Lady Wren',
        provinceName: 'Ashvale',
        gain: 10,
        explored: 40,
        site: { name: 'The Riven Gate', isARitualSite: false, isABarrow: false, guardianName: 'Archdemon' },
      }),
    ).toMatch(/^Lady Wren explores Ashvale \(\+10%, now 40% mapped\) and discovers The Riven Gate! /);
  });
  test('a hero on the march discovers "The Riven Gate", and a lair without "the" keeps one', () => {
    expect(
      theWordsOfTheMoveOrdersLine({
        kind: 'a hero spots a site as he marches into a province',
        heroName: 'Lady Wren',
        provinceName: 'Ashvale',
        site: {
          name: 'The Riven Gate',
          isARitualSite: false,
          isABarrow: false,
          isCleared: false,
          guardianName: 'Archdemon',
        },
      }),
    ).toMatch(/^Moving into Ashvale, Lady Wren discovers The Riven Gate! /);
    expect(
      theWordsOfTheMoveOrdersLine({
        kind: 'a hero spots a site as he marches into a province',
        heroName: 'Lady Wren',
        provinceName: 'Ashvale',
        site: {
          name: 'Pit of the Last Bargain',
          isARitualSite: false,
          isABarrow: false,
          isCleared: false,
          guardianName: 'Archdemon',
        },
      }),
    ).toMatch(/^Moving into Ashvale, Lady Wren discovers the Pit of the Last Bargain! /);
  });
});
