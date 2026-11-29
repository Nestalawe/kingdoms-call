# R-175: Under Granaries the hire list says a hero's price and his wage after it

- **Decided:** 2026-11-15, a maintainer
- **Status:** Confirmed
- **Source:** Question 67: under Granaries the hire list and the ledger say different things about a hero's cost: which is right? Answer: option 1, the hire list says both his price and his wage after it.
- **Enforced by:** [`the-player-pages-order-target-fields-on-the-values-handed-them`](../../tests/unit/the-player-pages-order-target-fields-on-the-values-handed-them.test.ts) (the wage read from the cuts the turn charges)

For a realm that holds Granaries, the hire list (and the Broker's hire choices) says both what a hero costs to
hire and what he costs a turn after: "3g, then 2g a turn". Example: Lady Wren's realm holds Granaries; Sir Aldric's pay
is 3g, which she pays to hire him, and the turn then charges 2g a turn while Granaries' saving lasts.

**Open:** whether the words follow every discovery that cuts or caps a hero's wage, as built, or Granaries only
(question 183).

The question was: the hire list and the ledger say different things. Option 1: "the hire list says both".

In the maintainer's words: "(1)"
