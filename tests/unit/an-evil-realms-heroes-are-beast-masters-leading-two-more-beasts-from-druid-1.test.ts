// An Evil realm's heroes are Beast-masters (B-09f item 8, R-103, R-304): a hero of an Evil realm with Druid 1 or more
// leads 2 more Creature and Monster companies than his Druid level; a hero with Druid 0 leads none, Evil or not; a hero
// of any other realm leads as many as his Druid level. The engine's room (beastCommandRoom) and the line that tells a
// beast command (its words) both count it.
// Level 1 (unit): the rule on plain values (theMostBeastsALeaderLeads) and the engine's room called on made-up heroes,
// and the line's words on its fact. A lower level can't run a function; a whole turn adds nothing the rule reads (the
// orders that ask the room: tests/scenario/recruit-hire-and-realm-works-orders-in-a-whole-turn.test.ts).
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { theMostBeastsALeaderLeads } from '../../src/engine/rules-on-plain-values/beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts';
import { beastCommandRoom, theBeastCommandAsALineTellsIt } from '../../src/engine/world/tables.ts';
import { theWordsOfABeastCommand } from '../../src/views/prose/the-words-of-the-army-orders-lines.ts';

const trolls = { type: 'Cave Trolls' };
const foot = { type: 'Infantry' };
const captainMord = (druid: number, armies: { type: string }[]) => ({
  id: 1,
  name: 'Captain Mord',
  alive: true,
  player: 0,
  location: 4,
  skills: { druid },
  armies,
});

describe('the most beasts a leader leads', () => {
  test('a hero of an Evil realm: his Druid level and 2 more from Druid 1; none at Druid 0', () => {
    expect([0, 1, 2, 4].map((d) => theMostBeastsALeaderLeads(d, 'Evil'))).toEqual([0, 3, 4, 6]);
  });
  test('a hero of any other realm but a Druidic one (Beast-friend, R-357), or of none: his Druid level', () => {
    expect([theMostBeastsALeaderLeads(1, 'Neutral'), theMostBeastsALeaderLeads(2, 'Good')]).toEqual([1, 2]);
    expect([theMostBeastsALeaderLeads(0, 'Pagan'), theMostBeastsALeaderLeads(3, undefined)]).toEqual([0, 3]);
  });
});

describe("the engine's room and the line", () => {
  test("Grimholt's Captain Mord, Druid 1, leading one Cave Troll, has room for 2 more; at Druid 0, none", () => {
    expect(beastCommandRoom(captainMord(1, [trolls, foot]), [], 'Evil')).toBe(2);
    expect(beastCommandRoom(captainMord(0, []), [], 'Evil')).toBe(0);
    expect(beastCommandRoom(captainMord(1, [trolls]), [], 'Neutral')).toBe(0);
  });
  test('the line names the most he leads, and the Beast-masters beside his Druid', () => {
    expect(theWordsOfABeastCommand(theBeastCommandAsALineTellsIt(captainMord(1, []), [], 'Evil'))).toBe(
      'Captain Mord can lead only 3 Creature or Monster units (Druid 1, Beast-masters +2)',
    );
    expect(theWordsOfABeastCommand(theBeastCommandAsALineTellsIt(captainMord(1, []), [], 'Neutral'))).toBe(
      'Captain Mord can lead only 1 Creature or Monster unit (Druid 1)',
    );
  });
});
