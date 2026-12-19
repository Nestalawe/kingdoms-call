// A wage raised by experience names the skill that raised it: the line of a hired hero whose skill rises in the field,
// and so his wage, names the skill and its new level as the cause ("💰 Sir Aldric's Melee 4 raises their wage to 5g/turn
// (was 4g/turn)."), not "growing renown". The practice's line names it too (the research and practice orders' cases).
//
// Level 1 (unit): the prose of a hero's experience lines, called on a fact as the engine records it. Not lower: the
// words are this function's; the engine's fact carries the skill and level by its type.
import { expect, test } from 'vitest';
import { theWordsOfAHerosExperienceLine } from '../../src/views/prose/the-words-of-a-heros-experience-lines.ts';

test('the wage line names the skill and its new level', () => {
  expect(
    theWordsOfAHerosExperienceLine({
      kind: "a hero's growing renown raises his wage",
      heroName: 'Sir Aldric',
      skill: 'melee',
      level: 4,
      wageBefore: 4,
      wageAfter: 5,
    }),
  ).toBe("💰 Sir Aldric's Melee 4 raises their wage to 5g/turn (was 4g/turn).");
});
