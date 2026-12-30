# R-256: Each kind of king's order is given once a turn

- **Decided:** 2026-12-08, a maintainer
- **Status:** Confirmed
- **Source:** The re-planning of the new alignment abilities (B-09), 8 December 2026, question 3: does "all realms' king orders may only be made once per turn" mean each kind of king's order once a turn, or one king's order of any kind a turn? Answer: option 1, each kind once a turn. B-09a's plan, 8 December 2026, question 1: does a king's order the turn refuses (a Consecrate on ground already holy) still use up its kind for the turn? Answer: option 2, giving it is enough.
- **Enforced by:** [`recruit-hire-and-realm-works-orders-in-a-whole-turn`](../../tests/scenario/recruit-hire-and-realm-works-orders-in-a-whole-turn.test.ts), [`recruit-hire-and-realm-works-orders-called-directly`](../../tests/unit/recruit-hire-and-realm-works-orders-called-directly.test.ts), [`the-alignment-orders-the-names-the-form-writes-and-who-may-give-each`](../../tests/unit/the-alignment-orders-the-names-the-form-writes-and-who-may-give-each.test.ts), [`the-rulebook-says-each-kind-of-kings-order-is-given-once-a-turn`](../../tests/static/the-rulebook-says-each-kind-of-kings-order-is-given-once-a-turn.test.ts)

A king may give each kind of king's order once a turn, and may give several kinds in the same turn. A king's order is
an order only the king may give (today Consecrate and Broker, Call to Arms having gone in B-09b; the new alignment abilities add more). The
rule holds for every realm. Example: King Aldous of a Divine realm may proclaim a crusade and give one other kind of
king's order in the same turn, but not proclaim two crusades in one turn; he may proclaim a second one next turn.

**An order counts once it is given,** even if the turn then refuses it for its target or its cost: King Aldous
consecrates Thornmere in Spring, but it is holy already; his second Consecrate, in Summer, is refused as given already
this turn. An order refused because the realm isn't of its creed, or because the hero isn't the king, was never his to
give, and doesn't count. The record is the realm's, so an heir crowned in the turn can't give a second one. The order
form stops offering a king's order in later phases once it is set in one.

In the maintainer's words: "Yes, as recommended" (question 3); "2" (B-09a's question 1)

**Note:** Consecrate is any hero's order (B-09d), not a king's, and is not once a turn; the king's orders are Broker, Lend the King's Arm, Proclaim Crusade and End Crusade.

**Note (B-09g, R-327):** Bind the Bones is the one exception: refused because no company can rise or the gold pays for none, it is not spent.

**Note (B-09k):** a Neutral king's Embargo is a king's order too, given once a turn
([R-391](R-391-an-embargo-lasts-this-turns-early-winter-and-the-next-two-and-two-embargoes-dont-stack.md)).

**Note (B-09l):** Pay the Ransom is a realm order, given in the realm's block at the top of the orders, not a king's order: it is not counted here ([R-407](R-407-a-captives-realm-may-pay-his-ransom-in-the-three-turns-after-his-capture.md)).
