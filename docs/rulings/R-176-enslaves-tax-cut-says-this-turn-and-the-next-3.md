# R-176: Enslave's tax cut is written as "this turn and the next 3"

- **Decided:** 2026-11-15, a maintainer
- **Status:** Confirmed
- **Source:** Question 68: the turn and every text disagree on how long Enslave's tax cut lasts: which is right? Answer: option 1, the words follow the game: "this turn and the next 3".
- **Enforced by:** [`enslaves-tax-cut-is-written-as-the-tax-days-the-turn-takes-it`](../../tests/unit/enslaves-tax-cut-is-written-as-the-tax-days-the-turn-takes-it.test.ts) (the tax days read from the turn's count)

A province taken with Enslave pays 1g less tax this turn and the next 3 (four tax days), and every text says so:
the order form, the turn's line, the report, the join form and the rulebook. Example: Lord Thorn takes Wendmeadow in
Spring with Enslave; it pays 1g less this Early Winter and the next three. Nothing changes in play.

The question was: the turn and every text disagree. Option 1: "the words follow the game".

In the maintainer's words: "(1)"
