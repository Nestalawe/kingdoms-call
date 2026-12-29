// A lair guardian weak to a school of magic says how often a cast of that school takes hold against it, and the number
// is the one the fight rolls: a cast can fail, so no words say "always":
//   - every guardian of MONSTERS_P weak to a school says "<the school> takes hold N times in 100 against it", N the
//     row's (KC_A_COMBAT_SPELL_CAST_IN_PERSONAL_COMBAT), and no guardian's weakness says "always takes hold";
//   - the rulebook's two sentences on it (the cast's chance, and the table of weaknesses) give the same number.
// So a number changed in the row and not in the words, or in a text alone, turns this red. That the fight rolls the row's
// number: tests/unit/personal-combats-lair-guardians-spells-powers-and-the-fight-read-their-rows-where-no-game-reaches.test.ts.
// Level 0 (static): the content's guardians and row, and the rulebook, are files; nothing of the engine runs.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { KC_A_COMBAT_SPELL_CAST_IN_PERSONAL_COMBAT, MONSTERS_P } from '../../src/content/kingdoms-call-data.ts';
import { ROOT } from '../../tools/building-the-site/build.ts';

const CHANCE = String(KC_A_COMBAT_SPELL_CAST_IN_PERSONAL_COMBAT.theChanceOfACastAgainstAGuardianWeakToItsSchool);
const THE_WEAK_TO_A_SCHOOL = MONSTERS_P.filter((m) => m.weak.kind === 'school');

test('every guardian weak to a school says the chance its row gives, and none says "always"', () => {
  expect(THE_WEAK_TO_A_SCHOOL.length).toBeGreaterThan(50);
  const wrong = THE_WEAK_TO_A_SCHOOL.filter(
    (m) => !m.weak.desc.includes(` takes hold ${CHANCE} times in 100 against it, `),
  ).map((m) => `${m.name}: ${m.weak.desc}`);
  expect(wrong).toEqual([]);
  expect(MONSTERS_P.filter((m) => m.weak.desc.includes('always takes hold')).map((m) => m.name)).toEqual([]);
});

test('the rulebook gives the same chance, in the chapter on casting and in the table of weaknesses', () => {
  const rules = fs.readFileSync(path.join(ROOT, 'src/kingdoms-call-rules.html'), 'utf8');
  expect(rules).toContain(`<strong>Against a guardian weak to your school</strong> the cast is a flat ${CHANCE}%.`);
  expect(rules).toContain(`A spell of that school takes hold <strong>${CHANCE}%</strong> of the time`);
});
