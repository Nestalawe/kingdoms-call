# R-170: A hand-over that names a kind of company moves the one the turn moves, on the order form too

- **Decided:** 2026-11-15, a maintainer
- **Status:** Confirmed
- **Source:** Question 62: a hand-over that names a kind of company moves one company on the order form and another in the turn: which is right? Answer: option 1, the form follows the turn.
- **Enforced by:** [`the-player-pages-order-target-fields-on-the-values-handed-them`](../../tests/unit/the-player-pages-order-target-fields-on-the-values-handed-them.test.ts)

A hand-over (or a Disband) that names a kind of company moves the first company whose name or kind matches, and
the order form shows that one going, as the turn does. Example: Sir Aldric leads the Veteran "Iron Company"
(Men-at-Arms), recruits more Men-at-Arms in Spring, and in Summer hands "Men-at-Arms" to Sir Bram: the Iron Company
goes, and the form says so.

The question was: the form and the turn move different companies. Option 1: "the form follows the turn".

In the maintainer's words: "(1)"
