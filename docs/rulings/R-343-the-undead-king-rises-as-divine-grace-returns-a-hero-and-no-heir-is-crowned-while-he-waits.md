# R-343: The Undead king rises as Divine Grace returns a hero, and no heir is crowned while he waits

- **Decided:** 2026-12-13, a maintainer
- **Status:** Confirmed
- **Source:** Question 293 (B-09h's plan, 13 December 2026): Lichdom: how does the king rise? Answer: 1, as Divine Grace returns a hero: at half his most health, without his companies (his skeletons crumble as now) and items (they go to his slayer); no heir is crowned while he waits; every time he falls while a barrow is held at the next turn's start.
- **Enforced by:** [`lichdom-an-undead-king-slain-rises-at-the-nearest-barrow-his-realm-holds`](../../tests/unit/lichdom-an-undead-king-slain-rises-at-the-nearest-barrow-his-realm-holds.test.ts)

When an Undead realm's king falls, no heir is crowned while he waits. At the start of the next turn, if the realm holds
a barrow, he rises there ([R-342](R-342-lichdom-raises-the-undead-king-at-the-held-barrow-nearest-where-he-fell.md)) at
half his most health, without companies or items, still king; his skeletons crumbled when he fell, and his items went
to his slayer. He rises every time he falls. If the realm holds no barrow at that turn's start, he stays dead and the
heir is crowned. One rule for both returns
([R-297](R-297-a-hero-divine-grace-returns-rises-at-half-his-most-health.md),
[R-298](R-298-a-hero-divine-grace-returns-comes-back-without-his-companies-and-items-a-king-too.md)).
Builder's reading: a realm with no land left when he falls is not held waiting (as for a Divine king).
Example: King Morth (40 HP at most) falls in Spring; he rises at Barrowmere at the next turn's start with 20 HP, no
host and no sword.

**Note:** Batch C (2026-12-21): a Divine hero now misses a whole turn before Divine Grace returns him, but Lichdom is
unchanged: the Undead king still rises at the start of the next turn, as a Divine king does
([R-491](R-491-a-divine-hero-returns-at-the-start-of-the-second-turn-after-his-fall-and-a-divine-king-at-the-next.md)).

In the maintainer's words: "Go, as recommended"
