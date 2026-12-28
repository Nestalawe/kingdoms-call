# R-556: When a hero changes realms holding his title, both realms are told

- **Decided:** 2026-12-28, a maintainer
- **Status:** Confirmed
- **Source:** A known defect's row, put to a maintainer on 28 December 2026: when a hero changes realms while he holds a title, which realm is told? Answer: option (a), both.
- **Enforced by:** [`titles-at-the-turns-end-called-directly`](../../tests/unit/titles-at-the-turns-end-called-directly.test.ts)

When a hero who holds a title joins another realm and still holds it at the turn's end, the realm he left is told it has
lost the title, and to whom; the realm he joined is told it has won it.

Example: Dame Elin, who holds the Swift, leaves Fernwick for Esterhold. Fernwick reads that the title has passed to
Esterhold; Esterhold reads that it has won it.

In the maintainer's words: "Accept all - go with your recommendations for those I haven't specifically answered and also go with your recommendations on your new questions"
