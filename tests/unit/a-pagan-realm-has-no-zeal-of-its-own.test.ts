// Pagan's old abilities go (B-09j item 1): a Pagan realm's creed gives its side no zeal of its own. Its row's chance is
// 0, so its discoveries' share (Blood Runes, in forest, jungle or mountain) is the whole chance (R-262), and the runner
// the battles ask gives Hollowmere (Pagan) 0, as it gives the Good, Divine, Druidic and Evil creeds.
// Level 1 (unit): the content's row and the registry's runner called on a creed's name. A lower level can't run the
// runner; a whole battle adds only a die to what the runner gives.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import { ALIGNMENT_ABILITIES } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { theChanceOfZealARealmsAlignmentGivesASide } from '../../src/engine/rules/the-registry-of-alignment-abilities.ts';

test("Hollowmere's creed (Pagan) gives its side no zeal: its row's chance is 0 (R-262)", () => {
  expect(ALIGNMENT_ABILITIES['zeal-of-a-pagan-realm'].theNumbers.theChanceOfZeal.value).toBe(0);
  expect(theChanceOfZealARealmsAlignmentGivesASide('Pagan')).toBe(0);
});
