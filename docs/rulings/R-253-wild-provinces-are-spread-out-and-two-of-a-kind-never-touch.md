# R-253: Wild provinces are spread out, and two of a kind never touch

- **Decided:** 2026-12-07, a maintainer
- **Status:** Confirmed
- **Source:** The batch of 7 December 2026, item 10: should a new world's Creature and Monster provinces be spread out, never two Creature or two Monster provinces side by side, and what if the map can't allow it? Answer: option 1, the province that can't be placed becomes an ordinary province; the maintainer's answer of 7 December. How much of the land is wild: as much as before, about 22% to 25%, not the 30% first built; the maintainer's answer of 8 December.
- **Enforced by:** [`no-two-wild-provinces-of-a-kind-touch-and-the-wild-country-is-spread-out`](../../tests/unit/no-two-wild-provinces-of-a-kind-touch-and-the-wild-country-is-spread-out.test.ts)

When a new world is made, 23.5% of its land provinces (rounded) are wild, about a quarter, as before this
ruling. Its Creature and Monster provinces are spread across the land as evenly as the map allows
(not exactly). Two Creature provinces are never side by side, nor two Monster provinces; a Creature beside a Monster
is allowed. Where a wild province can't be placed without touching one of its own kind, it becomes an ordinary
province of a humanoid race. The guarantees near a Druidic or an Evil home ([R-104](R-104-evil-and-druidic-crowns.md):
wild country of its kind within two provinces) still hold, placed so as not to touch one of the same kind. Running
games keep their worlds. Example: on a two-realm map, a third Monster province that could only sit beside another
becomes an ordinary Human province.

**Note:** Adds to [R-018](R-018-world-generation-guarantees.md).

**Note:** Near a Druidic or an Evil home, a wild province further out gives way to the home's own, so the two never touch: [R-441](R-441-a-druidic-or-evil-homes-wild-neighbour-wins-over-a-wild-province-of-its-kind-further-out.md).

**Note:** The ritual sites and the barrows are spread by the same rule, and no two of a kind touch: [R-501](R-501-ritual-sites-go-in-a-fifth-of-the-land-spread-out-and-never-side-by-side.md), [R-502](R-502-barrows-go-in-a-fifth-of-the-land-spread-out-and-never-side-by-side.md). A wild province may hold no ritual site.
