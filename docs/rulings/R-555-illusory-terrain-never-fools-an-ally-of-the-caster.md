# R-555: Illusory Terrain never fools an ally of the caster

- **Decided:** 2026-12-28, a maintainer
- **Status:** Confirmed
- **Source:** A known defect's row, put to a maintainer on 28 December 2026: Illusory Terrain fools every realm but the caster's, while its text says it fools enemies; should it fool the caster's allies? Answer: option (a), no, allies see the truth.
- **Enforced by:** [`what-each-realm-may-see-of-the-world`](../../tests/unit/what-each-realm-may-see-of-the-world.test.ts)

A realm allied with the caster's sees the true land under Illusory Terrain: on its map, in its Intelligence report, on its
order forms and in a computer realm's plans. Every other realm is fooled as before
([R-141](R-141-illusory-terrain-fools-the-intelligence-report-and-the-order-forms-too.md), [R-450](R-450-illusory-terrain-never-fools-a-realm-about-land-it-holds.md)).

Example: Varn casts it on Highmere, a plain, and it reads as desert. Wren, Varn's ally, still reads a plain; Korg, at war
with Varn, reads a desert.

In the maintainer's words: "Accept all - go with your recommendations for those I haven't specifically answered and also go with your recommendations on your new questions"
