// R-256 (B-09a): each kind of king's order is given once a turn, and one the turn refuses for its target still counts
// as given (the maintainers' answer of 8 December 2026). The rulebook says so where it marks the king's orders, and in
// each creed's entry that gives one: Broker, Lend the King's Arm and Bind the Bones (Call to Arms went in B-09b). Consecrate became a
// hero's order in B-09d, given by any hero of a Divine realm and as often as he likes: its entry no longer says once a
// turn.
//
// Level 0 (static): the rulebook's words, read, not run (the rulebook as built). The rule itself is played by the
// king's orders' cases (tests/lib/recruit-hire-and-realm-works-order-cases.ts), the shared check by
// tests/unit/the-alignment-orders-the-names-the-form-writes-and-who-may-give-each.test.ts.
import { expect, test } from 'vitest';
import { readPage } from '../lib/boot.ts';

test("the rulebook says each king's order is given once a turn, and that a failed one still counts", () => {
  const rules = readPage('kingdoms-call-rules.html');
  expect(rules).toContain('can be taken only by your king, and <strong>each of them once a turn</strong>');
  expect(rules).toContain('An order counts once he gives it, even if it then fails');
  // Bind the Bones (B-09g, R-327): refused because no company can rise or the gold pays for none, it is not spent
  expect(rules).toContain('<em>Bind the Bones</em> is the one exception: refused because no company can rise');
});

test("each creed's king's order is marked once a turn in its creed's entry, and Consecrate, a hero's order, is not", () => {
  const rules = readPage('kingdoms-call-rules.html');
  expect({
    consecrate: /<strong>Consecrate<\/strong> \([^)]*once a turn/.test(rules),
    broker: rules.includes('<strong>Broker</strong> (king, once a turn)'),
    lend: rules.includes("<strong>Lend the King's Arm</strong> (king, free, once a turn)"),
    bind: rules.includes('<strong>Bind the Bones</strong> (king, once a turn)'),
  }).toEqual({ consecrate: false, broker: true, lend: true, bind: true });
});
