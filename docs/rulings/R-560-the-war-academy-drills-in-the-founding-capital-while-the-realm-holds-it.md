# R-560: The War Academy drills in the founding capital, while the realm holds it

- **Decided:** 2026-12-29, a maintainer
- **Status:** Confirmed
- **Source:** A known defect's row, put to a maintainer on 29 December 2026 with the plan to clear the known defects: where does the War Academy drill, when a realm holds two provinces of tax 10? Answer: option 1, in the realm's founding capital, while it holds it.
- **Enforced by:** [`new-turn-war-academy-to-the-final-reconcile-called-directly`](../../tests/unit/new-turn-war-academy-to-the-final-reconcile-called-directly.test.ts), [`new-turn-war-academy-to-the-final-reconcile-in-a-whole-turn`](../../tests/scenario/new-turn-war-academy-to-the-final-reconcile-in-a-whole-turn.test.ts)

The War Academy trains the companies the realm's heroes keep in its founding capital, and only while the realm holds it,
as holy ground does ([R-283](R-283-holy-ground-grows-from-the-founding-capital-only-while-the-realm-holds-it.md)).
Another province of tax 10 changes nothing. Once the capital is lost the Academy drills nobody; if it is won back, it
drills again.

Example: Esterhold takes a second province of tax 10. The companies with the heroes at home go on being drilled, and those
in the new province are not.

In the maintainer's words: "Go, as recommended"
