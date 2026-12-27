# R-537: The report foresees no Divine hero's return, and tells it once it happens

- **Decided:** 2026-12-27, a maintainer
- **Status:** Confirmed
- **Source:** Question 449 (2026-12-27): what becomes of the forecast of a fallen Divine hero's return, which no new report can show? Answer: 2, it is removed.
- **Enforced by:** [`what-each-realm-may-see-of-the-world`](../../tests/unit/what-each-realm-may-see-of-the-world.test.ts), [`the-player-portals-report-screen-on-the-values-handed-it`](../../tests/page/the-player-portals-report-screen-on-the-values-handed-it.test.ts)

The Fallen Heroes card no longer says when a Divine hero returns or where he would rise. Since
[R-528](R-528-a-divine-hero-returns-at-the-start-of-the-next-turn-as-a-king-does-and-a-freed-soul-too.md) he returns at the
start of the next turn, before any report is written, so there is no wait left to foresee. The Chronicle tells his fall
and his return in the same report. A report of an earlier turn, stored with the old line, no longer shows it.

Example: Sir Aldo falls at Varn's Ford in turn 12. The turn 13 report says that he fell, and that he is back at Ashvale.

This supersedes [R-493](R-493-the-realms-report-tells-when-each-fallen-divine-hero-returns-and-where-he-most-likely-rises.md).

In the maintainer's words: "Remove it"
