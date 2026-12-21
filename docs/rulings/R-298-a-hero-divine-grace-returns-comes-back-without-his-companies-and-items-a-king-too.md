# R-298: A hero Divine Grace returns comes back without his companies and items, a king too

- **Decided:** 2026-12-11, a maintainer
- **Status:** Confirmed
- **Source:** Question 243 (B-09e's plan, 11 December 2026): does a fallen Divine hero still return without his companies and items, and does a king still return the same way, with no heir crowned while he waits? Answer: option 1.
- **Enforced by:** [`new-turn-war-academy-to-the-final-reconcile-called-directly`](../../tests/unit/new-turn-war-academy-to-the-final-reconcile-called-directly.test.ts), [`new-turn-war-academy-to-the-final-reconcile-in-a-whole-turn`](../../tests/scenario/new-turn-war-academy-to-the-final-reconcile-in-a-whole-turn.test.ts), [`new-turn-succession-and-summons-called-directly`](../../tests/unit/new-turn-succession-and-summons-called-directly.test.ts)

A hero Divine Grace returns comes back alone and empty-handed: his companies stay where he fell, and his items go to
his killer when he falls, as for any fallen hero. A Divine king returns the same way, and no heir is crowned while he
waits for it. A hero already dead when the grace's timing changes returns by the timing in force when his turn comes
([R-491](R-491-a-divine-hero-returns-at-the-start-of-the-second-turn-after-his-fall-and-a-divine-king-at-the-next.md)).
Example: King Odo falls in Spring; at the next turn's start he rises at Ashvale, still king, without the sword his
slayer now carries.

In the maintainers' words: "Go, as recommended"
