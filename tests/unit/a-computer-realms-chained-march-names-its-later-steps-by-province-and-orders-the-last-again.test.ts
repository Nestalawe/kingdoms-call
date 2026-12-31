// A computer realm's march that goes on behind a step into land not its realm's is written so that a fight running on
// into the next phase doesn't cost it the rest: each later step names its province, and the last step is ordered
// again in a phase the hero has to spare.
// Why: a battle whose losers rally is fought on in the next phase and that phase's order is not carried out. In three
// seeded games of computer realms (bots-00 to bots-02, turns 1 to 20), 89 of 317 attacks ran over two or three phases,
// and in 63 of them a step was ordered behind: it was lost, and each later compass step was taken from the wrong
// province.
// Level 1 (unit): the function on plans written on the middle of a bot world (tests/lib/a-computer-realm-of-a-creed-…).
// Not lower: which land is the realm's own, and where a compass step leads, are read from the realm's view of a world.
import { describe, expect, test } from 'vitest';
import { theChainedMarchesNameTheirProvincesAndOrderTheLastStepAgain } from '../../src/engine/bots/a-chained-march-names-its-provinces-and-orders-its-last-step-again-behind-a-fight.ts';
import {
  aRealmOf,
  inWords,
  type Orders,
  theOrders,
  theStep,
} from '../lib/a-computer-realm-of-a-creed-on-the-middle-of-a-bot-world-and-what-its-passes-order.ts';

const PRACTICE = { action: 'practice', target: 'tactical', extra: '', desc: 'Drill' };
const aMove = (line: string) => ({ action: 'move', target: line.slice('move '.length), extra: '', desc: 'Attack' });

/** A host at the edge of the realm's land, the province beyond it that no realm holds, and one beyond that. */
function theStage() {
  const s = aRealmOf('Divine');
  const { b, ring } = s;
  const held = new Set([b.X.id, ...b.ring1.map((p) => p.id)]);
  const edge = ring(0);
  const beyond = b.must(
    b.nbrs(edge).find((n) => !held.has(n.id)),
    'land beyond the realm',
  );
  const further = b.must(
    b.nbrs(beyond).find((n) => !held.has(n.id) && n.id !== beyond.id),
    'land beyond that',
  );
  const inside = b.must(
    b.nbrs(edge).find((n) => held.has(n.id)),
    "the realm's own land beside it",
  );
  const hero = b.hero({ player: 0, at: edge, troops: 6 });
  /** His plan once the function has read the orders written for him. */
  const after = (written: Orders) =>
    inWords(theOrders(s, [theChainedMarchesNameTheirProvincesAndOrderTheLastStepAgain], { [hero.id]: written })(hero));
  return { s, edge, beyond, further, inside, after };
}

describe("a march that goes on behind a step into land not its realm's", () => {
  test('names its later steps by province, and its last step is ordered again in a phase to spare', () => {
    const { s, edge, beyond, further, after } = theStage();
    const out = theStep(s, edge, beyond);
    const on = theStep(s, beyond, further);
    expect(after([aMove(out), aMove(on), PRACTICE, PRACTICE, PRACTICE])).toEqual([
      out,
      `move ${String(further.id)}`,
      `move ${String(further.id)}`,
      'practice tactical',
      'practice tactical',
    ]);
  });
  test('orders nothing again where the next phase is not one to spare', () => {
    const { s, edge, beyond, further, after } = theStage();
    const out = theStep(s, edge, beyond);
    const on = theStep(s, beyond, further);
    const RECRUIT = { action: 'recruit', target: 'Garrison|1', extra: '', desc: 'Raise a garrison' };
    expect(after([aMove(out), aMove(on), RECRUIT, PRACTICE, PRACTICE])).toEqual([
      out,
      `move ${String(further.id)}`,
      'recruit Garrison|1',
      'practice tactical',
      'practice tactical',
    ]);
  });
  test('orders no Night Attack again: only a Move takes a province by name', () => {
    const { s, edge, beyond, further, after } = theStage();
    const out = theStep(s, edge, beyond);
    const on = theStep(s, beyond, further);
    const byNight = { action: 'night_attack', target: on.slice('move '.length), extra: '', desc: 'Night Attack' };
    expect(after([aMove(out), byNight, PRACTICE, PRACTICE, PRACTICE])).toEqual([
      out,
      `night_attack ${on.slice('move '.length)}`,
      ...Array.from({ length: 3 }, () => 'practice tactical'),
    ]);
  });
});

describe('a plan left as it was written', () => {
  test('a march of one step', () => {
    const { s, edge, beyond, after } = theStage();
    const out = theStep(s, edge, beyond);
    expect(after([aMove(out), PRACTICE, PRACTICE, PRACTICE, PRACTICE])).toEqual([
      out,
      ...Array.from({ length: 4 }, () => 'practice tactical'),
    ]);
  });
  test("a march whose steps before the last stay on the realm's own land", () => {
    const { s, edge, inside, after } = theStage();
    const home = theStep(s, edge, inside);
    const back = theStep(s, inside, edge);
    expect(after([aMove(home), aMove(back), PRACTICE, PRACTICE, PRACTICE])).toEqual([
      home,
      back,
      ...Array.from({ length: 3 }, () => 'practice tactical'),
    ]);
  });
});
