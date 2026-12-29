// No land province is ever worth less than 2 in tax (R-015; the rulebook says so to players). No stage of the world's
// making lifts a tax, so the promise rests on the rolls' own figures alone (src/content/): the Poor band a home's ring
// is dealt, and the tax each land terrain is rolled in. The open sea isn't held to it.
//
// Level 1 (unit): the figures themselves. Not lower: a type can't hold a number to a least. A made world would be a
// weaker test, as a roll of 1 comes only now and then.
import { expect, test } from 'vitest';
import {
  EACH_PROVINCE,
  THE_TAX_BANDS,
} from '../../src/content/the-worlds-making-its-numbers-by-stage-the-sea-the-capitals-the-taxes-the-lairs-the-seas-the-homes-and-the-heroes.ts';

const THE_LEAST_A_LAND_PROVINCE_IS_WORTH = 2;

test("the least tax of the Poor band and of each land terrain's roll is at least 2", () => {
  const { sea, ...theLand } = EACH_PROVINCE.theTaxOfEachTerrain;
  expect(sea, 'the sea, left out').toBeDefined();
  const theRolls = { 'the Poor band': THE_TAX_BANDS.thePoor, ...theLand };
  expect(Object.keys(theRolls)).toEqual(['the Poor band', 'plain', 'desert', 'forest', 'jungle', 'mountain']);
  for (const [name, { theLeast }] of Object.entries(theRolls))
    expect(theLeast, name).toBeGreaterThanOrEqual(THE_LEAST_A_LAND_PROVINCE_IS_WORTH);
});
