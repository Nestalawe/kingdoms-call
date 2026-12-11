# R-293: A hero Divine Grace returns rises at half his most health

- **Decided:** 2026-12-11, a maintainer
- **Status:** Confirmed
- **Source:** Question 242 (B-09e's plan, 11 December 2026): with how much health does a fallen Divine hero return? Answer: option 1.
- **Enforced by:** [`new-turn-war-academy-to-the-final-reconcile-called-directly`](../../tests/unit/new-turn-war-academy-to-the-final-reconcile-called-directly.test.ts), [`new-turn-war-academy-to-the-final-reconcile-in-a-whole-turn`](../../tests/scenario/new-turn-war-academy-to-the-final-reconcile-in-a-whole-turn.test.ts)

A hero Divine Grace returns rises with half his most health, rounded down (8 if that would be none). Example: Sir
Aldo, 12 health at most, rises with 6.

In the maintainers' words: "Go, as recommended"
