# R-427: A hero keeps the alignment part of his wage for life, however he joined

- **Decided:** 2026-12-18, a maintainer
- **Status:** Confirmed
- **Source:** Answer 87 (a hired hero keeps the alignment part of his wage) and two defects put to a maintainer with a batch: does the same hold for a hero gained by a Broker or a Charm, and what is an heir paid who steps down? Answer: yes, and a hero's wage.
- **Enforced by:** [`cast-spell-order-called-directly`](../../tests/unit/cast-spell-order-called-directly.test.ts), [`recruit-hire-and-realm-works-orders-called-directly`](../../tests/unit/recruit-hire-and-realm-works-orders-called-directly.test.ts)

A wandering hero's wage has two parts: what his alignment's distance from the realm's asks, and a premium for his skill. He
keeps the first for as long as he serves, however he joined: hired, brokered by a Neutral king, or swayed by a Charm. When a
skill rises, only the second is worked out again. The first is never below 1g.

An heir who steps down because the old king is raised again serves as a hero from then on, and draws a hero's wage by
his skill, at least 1g. A king draws none.

Example: Lady Wren joins a Neutral realm through its king's Broker order for 4g: 3g for her creed and 1g for her skill. When she learns
more, her skill's part grows and the 3g stays.

**Note:** PR #1117 (2026-12-21): a hero raised by Resurrect from another realm, or from none, has the alignment part
worked out afresh for the raising realm, as a hire's is; a realm's own fallen keep theirs. A realm whose hero slew him
pays his whole wage twice over while he serves it
([R-486](R-486-a-realm-that-slew-a-hero-pays-him-double-while-he-serves-it.md)).

In the maintainer's words: "Go with your recommendations on all three, build all eleven"
