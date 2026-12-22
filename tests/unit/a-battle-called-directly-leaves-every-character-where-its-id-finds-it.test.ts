// A battle called directly leaves every character where its id finds it (B-31's sweep). The engine finds a character
// by its place in the world's list (`G.characters[id]`, the id a province's list gives), so the list must stay whole.
// `aFieldAndTheGroundBesideIt` (tests/lib/a-battle-called-directly.ts) used to take the neutral characters off the
// field and the ground beside it out of the list, and every character after one taken out sat a place below its id: a
// staged Spy scene read the wrong hero's skills. It now marks them fallen and takes them off the two provinces' lists,
// as a death does, and the list stays whole.
// Level 1 (unit): the helper on a world the engine makes from KC_SEED; no turn is played. Not lower: the world's list
// of characters is the engine's own, made by generateNewGame.
// - Two neutral characters made by the test, one on the field and one elsewhere after it, then the field staged: each
//   character is at the place its id names, the one on the field is fallen and on neither province's list, and the
//   other is untouched.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import { aFieldAndTheGroundBesideIt, aGuardMadeByTheTest, aWorld, companies } from '../lib/a-battle-called-directly.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

test('the field staged, every character is at the place its id names, and the one on the field has fallen', () => {
  const G = aWorld(SEED);
  const { field, from } = aFieldAndTheGroundBesideIt(G);
  const elsewhere = G.world.provinces.find((p) => p.id !== field.id && p.id !== from.id && p.terrain !== 'sea');
  if (!elsewhere) throw new Error('no other land province');
  const onTheField = aGuardMadeByTheTest(G, field, companies('Militia', 1, 'Green'));
  const after = aGuardMadeByTheTest(G, elsewhere, companies('Militia', 1, 'Green'));
  expect(after.id, 'the second character is made after the first').toBeGreaterThan(onTheField.id);

  aFieldAndTheGroundBesideIt(G);

  expect(
    G.characters.flatMap((c, place) => (c.id === place ? [] : [`${c.name} (id ${String(c.id)}) at ${String(place)}`])),
    'each character at the place its id names',
  ).toEqual([]);
  expect(G.characters[onTheField.id], 'the one on the field, found by its id').toBe(onTheField);
  expect(onTheField.alive, 'the one on the field has fallen').toBe(false);
  expect([...(field.characters ?? []), ...(from.characters ?? [])]).not.toContain(onTheField.id);
  expect(G.characters[after.id], 'the other, found by its id').toBe(after);
  expect(after.alive, 'the other is untouched').toBe(true);
  expect(elsewhere.characters).toContain(after.id);
});
