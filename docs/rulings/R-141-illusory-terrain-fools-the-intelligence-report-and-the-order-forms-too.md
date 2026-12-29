# R-141: Illusory Terrain fools the Intelligence report and the order forms too, as it fools the map

- **Decided:** 2026-10-31, a maintainer
- **Status:** Confirmed
- **Source:** Question 11: Illusory Terrain fools the map; does it fool the Intelligence report and the order forms too? Answer: option 1, they show the false land too, until one of the realm's heroes enters.
- **Enforced by:** [`the-bots-province-checks-read-the-world-as-the-last-turn-ended`](../../tests/unit/the-bots-province-checks-read-the-world-as-the-last-turn-ended.test.ts), [`what-each-realm-may-see-of-the-world`](../../tests/unit/what-each-realm-may-see-of-the-world.test.ts), [`the-remembered-map-keeps-the-land-as-an-illusory-terrain-made-it-look`](../../tests/unit/the-remembered-map-keeps-the-land-as-an-illusory-terrain-made-it-look.test.ts)

A province under another realm's Illusory Terrain shows its false land everywhere that realm reads it: the map,
the Intelligence report and the order forms, until one of its heroes enters. The caster's allies are never fooled
([R-555](R-555-illusory-terrain-never-fools-an-ally-of-the-caster.md)). Example: Varn's mage makes the forest of
Wendmeadow look like desert. Lady Wren's map, her Intelligence report and her order forms all say desert, until one
of her heroes walks in.

The question was: the map showed the false land, the report and the forms the true one. Option 1: "the report and the
order forms show the false land too, as the map does, until one of her heroes enters".

In the maintainer's words: "(1)"

**Note:** Built on 21 December 2026, in PR #1101's batch "What a realm sees". The map, the Intelligence report, the order forms'
words and move forecasts, and the computer realms read the false land; the caster's realm and its allies read the true land. The
maintainer's answer of 21 December 2026: what a realm pays and what the turn works out stay on the true land: wages,
fees, and the engine's own copies of the land (a druid's wage, The Wood Provides, the yield of an Explore, the checks
of Trade Pacts and Grow the Wild). A realm's own land under the spell is never fooled
([R-450](R-450-illusory-terrain-never-fools-a-realm-about-land-it-holds.md)). The map a realm
remembers keeps the land as it looked to that realm: the false land, unless one of its heroes marched in.
