# R-502: Barrows go in a fifth of the land, spread out, and never side by side

- **Decided:** 2026-12-21, a maintainer
- **Status:** Confirmed
- **Source:** Question 442 (PR #1120's plan, 21 December 2026): how many barrows does an Undead world hold? Answer: 1, a fifth of the land, as now, where the map allows.
- **Enforced by:** [`ritual-sites-and-barrows-are-spread-out-and-never-touch-their-own-kind`](../../tests/unit/ritual-sites-and-barrows-are-spread-out-and-never-touch-their-own-kind.test.ts), [`barrows-lie-in-a-world-with-an-undead-realm-one-near-its-capital-and-reach-running-games`](../../tests/unit/barrows-lie-in-a-world-with-an-undead-realm-one-near-its-capital-and-reach-running-games.test.ts)

When a new world with an Undead realm is made, a fifth of its land provinces (rounded) hold a barrow. The barrow one
or two provinces from the Undead capital is placed first
([R-334](R-334-the-barrow-near-the-undead-capital-lies-one-or-two-hexes-from-it.md)). Each other barrow goes on the
land province farthest from every barrow placed before it, never beside another barrow and never in a capital
([R-500](R-500-a-home-never-holds-a-ritual-site-or-a-barrow.md)); the dice decide between the equally far. When no
province is left that may take one, the world has fewer.

A running game that gained its barrows when they came in (the save's upgrade to version 4,
[R-331](R-331-barrows-reach-running-worlds-placed-by-the-games-own-seed.md)) keeps them, and an older save upgraded
now still gains them by the rule of that day: by lot, so two may lie side by side.

Example: on 100 land provinces, 20 barrows, none beside another. Grimholt's nearest lies two provinces from Gravenhold.

In the maintainer's words: "Go as recommended"
