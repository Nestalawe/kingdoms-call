# R-222: A refused mastery attempt doesn't spend the turn's use

- **Decided:** 2026-12-05, a maintainer
- **Status:** Confirmed
- **Source:** A known defect's row (asked in a session on 5 December, after #1018): a hero who lacks a war mastery is refused, and on his next try is told he has "already used" it: should a refused attempt spend the turn's use, or only the words change? Answer: an attempt that is refused leaves the mastery unused for the turn; the maintainer's answer of 5 December.
- **Enforced by:** [`order-dispatch-called-directly`](../../tests/unit/order-dispatch-called-directly.test.ts), [`order-dispatch-in-a-whole-turn`](../../tests/scenario/order-dispatch-in-a-whole-turn.test.ts)

A war mastery order (a Grand Stratagem or a Forced March, for example) that is refused because the hero lacks the
mastery's level doesn't spend his once-a-turn use of it. Each later attempt that turn is judged afresh and told the
same reason. Example: Sir Aldric, a made-up Tactical 8 general, is ordered to a Grand Stratagem in spring and again in
summer; both times he reads that he lacks the Tactical mastery (9).

**Note:** Built in P1-23ab ("The words"); this is a change in play: a hero who reaches the level later in the turn may then use the mastery.
