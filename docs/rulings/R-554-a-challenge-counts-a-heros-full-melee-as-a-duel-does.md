# R-554: A Challenge counts a hero's full Melee, as a duel does

- **Decided:** 2026-12-28, a maintainer
- **Status:** Confirmed
- **Source:** A known defect's row, put to a maintainer on 28 December 2026: does a Challenge count a hero's Melee above 5? Answer: option (a), it counts the full level.
- **Enforced by:** [`war-orders-called-directly`](../../tests/unit/war-orders-called-directly.test.ts)

A Challenge reads each hero's Melee as every other fight between two heroes does: his full level, up to 9, not the level
his sheet counts, which stops at 5.

**Builder's reading** (not in the answer; a maintainer may change it): his Archery, scored beside his Melee, counts in
full too.

Example: Sir Bren, trained to Melee 7, challenges Korg. He counts as Melee 7, as he would in a duel.

In the maintainer's words: "Accept all - go with your recommendations for those I haven't specifically answered and also go with your recommendations on your new questions"
