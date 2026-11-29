# R-171: The order form shows hand-overs and Pick Ups at sea as the turn does them

- **Decided:** 2026-11-15, a maintainer
- **Status:** Confirmed
- **Source:** Question 63: after hand-overs and Pick Ups at sea, the order form shows a column overfilling its ships: which is right? Answer: option 1, the form follows the turn.
- **Enforced by:** [`the-order-forms-forecasts-on-the-orders-handed-them`](../../tests/unit/the-order-forms-forecasts-on-the-orders-handed-them.test.ts)

At sea, the turn refuses a hand-over that would leave either column without the ships to carry it, and sends
back what a column's ships can't carry; the order form shows the same. Example: Lady Wren's fleet is at sea with one
longship, and she takes up three companies from a comrade's column; the form shows only what her ship can carry
coming aboard.

The question was: the form shows a column overfilling its ships. Option 1: "the form follows the turn".

In the maintainer's words: "(1)"
