// Neutral's old abilities go (B-09k item 1): a Neutral realm's creed gives its side no zeal of its own. Its row's chance
// is 0, so its discoveries' share (War Chants, for an Orcish Neutral realm attacking) is the whole chance (R-262), and
// the runner the battles ask gives Brackmoor (Neutral) 0, as it gives the Good, Divine, Druidic, Pagan and Evil creeds.
// A creed no row holds reads the row a realm of no creed reads as (Neutral's), not a figure of its own.
// Level 1 (unit): the content's row and the registry's runner called on a creed's name. A lower level can't run the
// runner; a whole battle adds only a die to what the runner gives.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import {
  ALIGNMENT_ABILITIES,
  THE_ALIGNMENT_A_REALM_OF_NONE_READS_AS,
} from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { theChanceOfZealARealmsAlignmentGivesASide } from '../../src/engine/rules/the-registry-of-alignment-abilities.ts';

test("Brackmoor's creed (Neutral) gives its side no zeal: its row's chance is 0 (R-262)", () => {
  expect(ALIGNMENT_ABILITIES['zeal-of-a-neutral-realm'].theNumbers.theChanceOfZeal.value).toBe(0);
  expect(theChanceOfZealARealmsAlignmentGivesASide('Neutral')).toBe(0);
});

test('a realm of no creed, and a creed no row holds, read the zeal of the creed a realm of none reads as', () => {
  const theCreedOfNone = theChanceOfZealARealmsAlignmentGivesASide(THE_ALIGNMENT_A_REALM_OF_NONE_READS_AS);
  expect([null, undefined, '', 'Mercantile'].map((a) => theChanceOfZealARealmsAlignmentGivesASide(a))).toEqual([
    theCreedOfNone,
    theCreedOfNone,
    theCreedOfNone,
    theCreedOfNone,
  ]);
  expect(theCreedOfNone).toBe(0);
});
