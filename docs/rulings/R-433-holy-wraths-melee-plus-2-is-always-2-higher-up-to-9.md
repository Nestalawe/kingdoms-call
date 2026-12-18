# R-433: Holy wrath's Melee +2 is always 2 higher, up to 9

- **Decided:** 2026-12-18, a maintainer
- **Status:** Confirmed
- **Source:** Question 249: does Holy wrath's Melee +2 reach a hero trained past Melee 5? Answer: option 2, always 2 higher, within 9.
- **Enforced by:** [`holy-wrath-a-divine-realms-hero-fights-a-hero-of-the-realm-it-crusades-against-at-melee-plus-two-and-harder-blows`](../../tests/unit/holy-wrath-a-divine-realms-hero-fights-a-hero-of-the-realm-it-crusades-against-at-melee-plus-two-and-harder-blows.test.ts)

A Divine hero under Holy wrath ([R-301](R-301-holy-wrath-counts-in-every-fight-between-two-heroes.md)) fights at his
Melee as he would without it, plus 2, up to 9. This is an exception to
[R-261](R-261-a-skill-that-counts-levels-higher-counts-as-an-items-bonus-does.md), by which a skill that counts levels
higher adds as an item's bonus does, and so adds nothing to a hero trained past 5.

Example: Sir Bren, trained to Melee 7, meets a hero of the Hollow Crown: he fights at 9, not 7. A hero trained to 8
fights at 9 too.

In the maintainer's words: "2: b"
