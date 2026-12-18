# R-301: Holy wrath counts in every fight between two heroes

- **Decided:** 2026-12-11, a maintainer
- **Status:** Confirmed
- **Source:** Question 246 (B-09e's plan, 11 December 2026): in which fights between heroes does Holy wrath count: every one, or only outside a battle's duel? Answer: option 1.
- **Enforced by:** [`holy-wrath-a-divine-realms-hero-fights-a-hero-of-the-realm-it-crusades-against-at-melee-plus-two-and-harder-blows`](../../tests/unit/holy-wrath-a-divine-realms-hero-fights-a-hero-of-the-realm-it-crusades-against-at-melee-plus-two-and-harder-blows.test.ts), [`war-orders-called-directly`](../../tests/unit/war-orders-called-directly.test.ts)

While a Divine realm crusades against a realm it is at war with, a hero serving it
([R-299](R-299-a-divine-hero-for-the-crusades-abilities-is-every-hero-serving-the-divine-realm.md)) fights a hero of
that realm in holy wrath in every fight between the two: an Encounter or a chase, a Challenge, an ambush, an
assassination that comes to blows, and the duel before a battle. His Melee counts 2 levels higher, never above 9 and
never his trained level ([R-261](R-261-a-skill-that-counts-levels-higher-counts-as-an-items-bonus-does.md)), and the
fight's opening line says so. Example: a Divine general meets the general of the realm he crusades against in the duel
before a battle, and fights at Melee 6 instead of 4.

In the maintainers' words: "Go, as recommended"

**Note:** A hero trained past 5 fights 2 higher too: [R-433](R-433-holy-wraths-melee-plus-2-is-always-2-higher-up-to-9.md).
