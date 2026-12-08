// R-256 (B-09a): each kind of king's order is given once a turn, and one the turn refuses for its target still counts
// as given (the maintainers' answer of 8 December 2026). The rulebook says so where it marks the king's orders, and in
// each of the three creeds' entries that gives one: Consecrate, Call to Arms and Broker.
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
});

test("each creed's king's order is marked once a turn in its creed's entry", () => {
  const rules = readPage('kingdoms-call-rules.html');
  expect({
    consecrate: rules.includes('<strong>Consecrate</strong> (king only, once a turn)'),
    callToArms: rules.includes('<strong>Call to Arms</strong> (king, once per turn'),
    broker: rules.includes('<strong>Broker</strong> (king, once a turn)'),
  }).toEqual({ consecrate: true, callToArms: true, broker: true });
});
