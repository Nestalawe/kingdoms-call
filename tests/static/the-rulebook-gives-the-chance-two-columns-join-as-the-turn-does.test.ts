// The full rulebook explains the roll that joins two columns (batch 5, 19 December 2026). When two columns of a realm
// march on the same province in the same phase, each column after the first rolls to join the first one's attack; the
// chance is read from the leading hero's March and how far the joining column starts from the leader's province
// (contingentUnifyChance, src/engine/units/movement-pools.ts). The book's table gives each chance as the turn reads it,
// so a changed chance in either turns this red. A Sage discovery that raises it is hinted at, never named (R-005).
//
// Level 0 (static): the rulebook as built (site/), and the unify chance on plain numbers; no turn runs. The claim is
// the book's words, so no lower level holds it.
import { expect, test } from 'vitest';
import { contingentUnifyChance } from '../../src/engine/units/movement-pools.ts';
import { readPage } from '../lib/boot.ts';

const BOOK = readPage('kingdoms-call-rules.html');
const THE_DISTANCES = ["In the leader's province", 'One province away', 'Two or more provinces away'];

test("the full rulebook's table of the chance that a column joins gives every chance the turn reads", () => {
  const at = BOOK.indexOf('Chance that a column joins the attack');
  expect(at, 'the rulebook has the table').toBeGreaterThan(0);
  const table = BOOK.slice(at, BOOK.indexOf('</table>', at));
  THE_DISTANCES.forEach((words, distance) => {
    const row = table.split('<tr>').find((r) => r.includes(words));
    expect(row, `the table has the row "${words}"`).toBeDefined();
    const chances = [...(row ?? '').matchAll(/<td class="num">(\d+)%<\/td>/g)].map((m) => Number(m[1]));
    const theTurns = [0, 1, 2, 3, 4, 5].map((march) => contingentUnifyChance(march, distance, false));
    expect(chances, `"${words}", March 0 to 5 or more`).toEqual(theTurns);
  });
});

test('the rulebook says a column that misses attacks on its own, and hints at a discovery without naming it', () => {
  // Each tag becomes a space, never nothing, so no two pieces of the book join into new words.
  const text = BOOK.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
  expect(text).toMatch(/one that misses attacks on its own when its order comes/);
  expect(text).toMatch(/Certain Sage discoveries raise the chance, to 100% at most/);
  expect(text).not.toMatch(/Signal Fires/);
});
