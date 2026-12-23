# R-501: Ritual sites go in a fifth of the land, spread out, and never side by side

- **Decided:** 2026-12-21, a maintainer
- **Status:** Confirmed
- **Source:** Question 440 (PR #1120's plan, 21 December 2026): how many ritual sites does a Pagan world hold? Answer: 1, about a fifth of the land, where the map allows. Question 441 (PR #1120's plan, 21 December 2026): which provinces get the ritual sites first? Answer: 1, the spread decides; where two provinces are equally far, a wild province wins, and a wild province may stand without a site.
- **Enforced by:** [`ritual-sites-and-barrows-are-spread-out-and-never-touch-their-own-kind`](../../tests/unit/ritual-sites-and-barrows-are-spread-out-and-never-touch-their-own-kind.test.ts), [`the-cells-picked-farthest-first-never-touch-and-stop-when-none-is-left`](../../tests/unit/the-cells-picked-farthest-first-never-touch-and-stop-when-none-is-left.test.ts), [`the-rulebook-and-the-creed-texts-say-what-the-engine-does-by-the-maintainers-answers`](../../tests/static/the-rulebook-and-the-creed-texts-say-what-the-engine-does-by-the-maintainers-answers.test.ts)

When a new world with a Pagan realm is made, a fifth of its land provinces (rounded) hold a ritual site. The sites are
spread across the map as evenly as it allows, as the wild provinces are
([R-253](R-253-wild-provinces-are-spread-out-and-two-of-a-kind-never-touch.md)):

- The Pagan home's neighbour site is placed first, where the map allows
  ([R-227](R-227-a-pagan-home-borders-a-ritual-site-where-the-map-allows.md)).
- Each other site goes on the land province farthest from every site placed before it.
- No two sites are side by side, and no capital holds one
  ([R-500](R-500-a-home-never-holds-a-ritual-site-or-a-barrow.md)).
- Where two provinces are equally far, a wild (Creature or Monster) province wins, where both rites work; else the dice
  decide.
- When no province is left that may take one, the world has fewer.

A wild province may hold no site. The Wild Hunt still binds its beasts from a site next to it
([R-379](R-379-the-wild-hunt-binds-from-the-sites-own-wild-province-or-one-beside-it-the-player-names.md)). A world with
no Pagan realm holds no ritual site. Running games keep their worlds.

Example: on a map with 112 land provinces, 22 hold a ritual site, about half as many as before. A Monster province of
Cave Trolls with no stones of its own, beside a humanoid province's Blood Altar, still feeds the Wild Hunt there.

In the maintainer's words: "Go as recommended"

**Note (2026-12-21, a maintainer):** the balance report for this ruling showed Pagan computer realms winning 10% of
their games instead of 42%, because a capital no longer holds a ritual site and the sites are half as many. The owner
keeps the sites as this ruling places them, to be tried in games with human players, in the owner's words: "Keep the
ritual sites as they are currently are, we will test them in games with human players".
