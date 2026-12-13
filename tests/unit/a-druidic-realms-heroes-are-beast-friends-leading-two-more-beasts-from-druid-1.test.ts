// A Druidic realm's heroes are Beast-friends (B-09i item 6, R-357): a hero of a Druidic realm with Druid 1 or more leads
// 2 more Creature and Monster companies than his Druid allows, the one rule Evil's Beast-masters reads (R-304); a hero
// with Druid 0 leads none. His Druid is the level it counts at, the creed's level included (R-356).
// Level 1 (unit): the rule on plain values (theMostBeastsALeaderLeads), the engine's room and the line called on made-up
// heroes. A lower level can't run a function; a whole turn adds nothing the rule reads.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { ALIGNMENT_ABILITIES } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { theMostBeastsALeaderLeads } from '../../src/engine/rules-on-plain-values/beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts';
import { beastCommandRoom, theBeastCommandAsALineTellsIt } from '../../src/engine/world/tables.ts';
import { theWordsOfABeastCommand } from '../../src/views/prose/the-words-of-the-army-orders-lines.ts';

/** Warden Fenn, of realm 0, his trained Druid and his companies as given. */
const wardenFenn = (druid: number, armies: { type: string }[] = []) => ({
  id: 2,
  name: 'Warden Fenn',
  alive: true,
  player: 0,
  location: 4,
  skills: { druid },
  armies,
});

test('its row holds the 2 more beasts, as Beast-masters', () => {
  const theRow = ALIGNMENT_ABILITIES['beast-friend'];
  expect([theRow.alignment, theRow.theNumbers.theMoreBeastsAHeroLeads.value]).toEqual(['Druidic', 2]);
});

describe('the most beasts a leader leads', () => {
  test('a hero of a Druidic realm: his Druid and 2 more from Druid 1; none at Druid 0', () => {
    expect([0, 1, 2, 4].map((d) => theMostBeastsALeaderLeads(d, 'Druidic'))).toEqual([0, 3, 4, 6]);
  });
  test('Evil keeps its own 2; any other realm leads his Druid', () => {
    expect([theMostBeastsALeaderLeads(3, 'Evil'), theMostBeastsALeaderLeads(3, 'Good')]).toEqual([5, 3]);
  });
});

describe("the engine's room and the line", () => {
  test("Thornwood's Warden Fenn, trained Druid 3 (counting 4), leads 6; Brackmoor's leads 3", () => {
    expect(beastCommandRoom(wardenFenn(3), [], 'Druidic')).toBe(6);
    expect(beastCommandRoom(wardenFenn(3), [], 'Good')).toBe(3);
    expect(beastCommandRoom(wardenFenn(0), [], 'Druidic')).toBe(0);
  });
  test('the line names Beast-friend beside his Druid', () => {
    expect(theWordsOfABeastCommand(theBeastCommandAsALineTellsIt(wardenFenn(3), [], 'Druidic'))).toBe(
      'Warden Fenn can lead only 6 Creature or Monster units (Druid 4, Beast-friend +2)',
    );
  });
});
