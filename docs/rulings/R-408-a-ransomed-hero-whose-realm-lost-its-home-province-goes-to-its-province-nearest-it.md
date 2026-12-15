# R-408: A ransomed hero whose realm lost its home province goes to its province nearest it

- **Decided:** 2026-12-15, a maintainer
- **Status:** Confirmed
- **Source:** Question 357 (B-09l's plan, 15 December 2026): His realm no longer holds its home province? Answer: option 1.
- **Enforced by:** [`ransom-a-captives-realm-pays-for-him-else-he-is-freed-when-his-captor-falls-or-released-after-three-turns`](../../tests/unit/ransom-a-captives-realm-pays-for-him-else-he-is-freed-when-his-captor-falls-or-released-after-three-turns.test.ts)

If a ransomed or freed hero's realm no longer holds its home province, he goes to the province of his realm nearest it, over land; on a tie, the one with the lowest id.

Example: Hollowmere lost its capital; its ransomed hero stands in the Hollowmere province two provinces from the old capital.

In the maintainer's words: "Go, as recommended, otherwise with these choices: 344: 3, 345: 2, 350: 2, 351: 2, 353: 2"
