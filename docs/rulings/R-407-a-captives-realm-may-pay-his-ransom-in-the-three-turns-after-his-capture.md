# R-407: A captive's realm may pay his ransom in the three turns after his capture

- **Decided:** 2026-12-15, a maintainer
- **Status:** Confirmed
- **Source:** Question 356 (B-09l's plan, 15 December 2026): When the ransom is paid, and when the captive is released? Answer: option 1.
- **Enforced by:** [`ransom-a-captives-realm-pays-for-him-else-he-is-freed-when-his-captor-falls-or-released-after-three-turns`](../../tests/unit/ransom-a-captives-realm-pays-for-him-else-he-is-freed-when-his-captor-falls-or-released-after-three-turns.test.ts)

A hero taken in turn 5 may be ransomed by his realm in turns 6, 7 or 8. The payment settles at the turn's start; he then stands in his realm's home province and takes orders from the next turn. Unpaid at the end of turn 8, he is released where he stands as a wandering hero anyone may hire.

Example: Hollowmere's hero is taken in turn 5. Hollowmere pays in turn 7: at the start of turn 7 he stands in its capital, and gives orders again in turn 8.

**Note (B-09l review):** a captive released while his captor stands at sea is set ashore on the nearest land province (the lowest id on a tie). A computer realm decides in its plan, from what its report shows, which ransoms to pay.

In the maintainer's words: "Go, as recommended, otherwise with these choices: 344: 3, 345: 2, 350: 2, 351: 2, 353: 2"
