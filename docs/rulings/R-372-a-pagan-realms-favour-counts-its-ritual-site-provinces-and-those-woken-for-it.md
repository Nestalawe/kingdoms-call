# R-372: A Pagan realm's Favour counts its ritual-site provinces, and those woken for it

- **Decided:** 2026-12-14, a maintainer
- **Status:** Confirmed
- **Source:** Question 316 (B-09j's plan, 14 December 2026): which ritual sites count towards a Pagan realm's Favour? Answer: option 1, a province with a ritual site counts only while the realm holds it; lose the province, lose its points. Follow-up 3 (B-09j's plan, 14 December 2026): which woken sites add the extra point? Answer: a woken site in a province the realm holds and that is sacred to it. And the maintainer's answer after the PR, 14 December 2026: a site must be found before it grants Favour.
- **Enforced by:** [`favour-of-the-old-gods-lifts-every-company-of-a-pagan-realm-by-its-ritual-sites`](../../tests/unit/favour-of-the-old-gods-lifts-every-company-of-a-pagan-realm-by-its-ritual-sites.test.ts)

A Pagan realm's **Favour of the Old Gods** is 1 for each province it holds holding a ritual site it has found, and 1
more for each of those whose site is woken and sacred to the realm
([R-368](R-368-a-woken-ritual-site-is-sacred-to-one-pagan-realm-at-a-time-and-is-woken-once.md)).
A site woken for the realm in a province it doesn't hold adds nothing, and nor does a site it hasn't found, even in a
province it holds. A realm finds a site as it finds a lair, by discovering it or by exploring its province far enough
for it to show on its map ([R-532](R-532-barrows-and-ritual-sites-are-found-as-lairs-are-and-give-nothing-until-found.md)),
and waking a site finds it. Ground of the Old Gods asks for a found site too
([R-374](R-374-ground-of-the-old-gods-the-higher-of-x1-5-and-favour-defending-a-ritual-site-province.md)). What Favour
does: [R-373](R-373-favour-lifts-every-company-of-a-pagan-realm-and-nothing-a-pagan-hero-brings-to-another.md).

Example: Hollowmere holds the Grey Ring, Elder Howe and Cragmaw, each with a ritual site. The sites of the Grey Ring
and Cragmaw are woken and sacred to Hollowmere: its Favour is 5. Brackmoor takes Cragmaw: Hollowmere's Favour is 3.
Had Hollowmere never found Elder Howe's site, its Favour would be 4.

In the maintainer's words: "Go with all your recommendations".
