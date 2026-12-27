# R-302: Holy wrath's more harm is each melee blow's, rounded up, before the half cap

- **Decided:** 2026-12-11, a maintainer
- **Status:** Confirmed
- **Source:** Question 247 (B-09e's plan, 11 December 2026): what do Holy wrath's 25% more harm count on, and how is it rounded: each melee blow, or melee blows and arrows alike? Answer: option 1.
- **Enforced by:** [`holy-wrath-a-divine-realms-hero-fights-a-hero-of-the-realm-it-crusades-against-at-higher-melee-and-harder-blows`](../../tests/unit/holy-wrath-a-divine-realms-hero-fights-a-hero-of-the-realm-it-crusades-against-at-higher-melee-and-harder-blows.test.ts)

In holy wrath ([R-301](R-301-holy-wrath-counts-in-every-fight-between-two-heroes.md)) each of the hero's melee blows
does 25% more harm, rounded up, before any ward and before the cap at half the target's most health
([R-248](R-248-no-single-hit-anywhere-takes-more-than-half-a-fighters-hp-and-the-fight-says-so.md)). His arrows are
unchanged, and the chance to hit gains only the level of Melee holy wrath adds
([R-542](R-542-a-crusading-divine-realms-heroes-have-10-points-more-to-catch-their-quarry-and-fight-at-melee-plus-1-in-holy-wrath.md)). Example: a blow of 5 does 7 (6.25 rounded up); a
blow of 2 does 3.

In the maintainers' words: "the +25% should be added to the damage dealt, not the chance to hit (the +2 melee levels already helps with the chance to hit)"
