# R-430: A report shows the falls its heroes saw, and the bodies they came on, that year

- **Decided:** 2026-12-18, a maintainer
- **Status:** Confirmed
- **Source:** A defect, put to a maintainer with a batch: a realm forgot the falls its heroes had seen before its report was written. Show them in that year's report, or not at all? Answer: option 1, show them.
- **Enforced by:** [`new-turn-war-academy-to-the-final-reconcile-called-directly`](../../tests/unit/new-turn-war-academy-to-the-final-reconcile-called-directly.test.ts), [`set-up-and-order-merge-called-directly`](../../tests/unit/set-up-and-order-merge-called-directly.test.ts)

When a realm's hero sees another hero fall, or comes on a body or spies one out, that year's report shows it: on the map, in
the Fallen Heroes list, and to the Hierophant. It does so even if the realm's hero has since marched away. The next turn
starts afresh; a body is shown after that only as it always was.

Example: in spring Lady Wren sees Corr of Grimholt fall in Brackmoor, and by winter she is home. Esterhold's report that year
shows where Corr lies.

In the maintainer's words: "Go with your recommendations on all three, build all eleven"
