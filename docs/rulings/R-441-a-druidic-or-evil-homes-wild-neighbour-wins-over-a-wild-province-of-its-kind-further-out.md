# R-441: A Druidic or Evil home's wild neighbour wins over a wild province of its kind further out

- **Decided:** 2026-12-19, a maintainer
- **Status:** Confirmed
- **Source:** Two known defects' rows, put to a maintainer on 19 December 2026 with the batch's plan: a Druidic or Evil home can open with no wild province of its kind beside it, or none within two provinces; which gives way? Answer: the home's neighbour wins (option 2), and "always within two provinces" wins over "two of a kind never touch".
- **Enforced by:** [`no-two-wild-provinces-of-a-kind-touch-and-the-wild-country-is-spread-out`](../../tests/unit/no-two-wild-provinces-of-a-kind-touch-and-the-wild-country-is-spread-out.test.ts), [`the-two-crowns-have-wild-country-within-two-provinces`](../../tests/unit/the-two-crowns-have-wild-country-within-two-provinces.test.ts)

When a new world is made, a Druidic home gets its Creature neighbour and an Evil home its Monster neighbour
([R-104](R-104-evil-and-druidic-crowns.md)) wherever a free province beside the home exists. A wild province of the same kind further out that
the neighbour would touch gives way: it becomes an ordinary province of a humanoid race, as
[R-253](R-253-wild-provinces-are-spread-out-and-two-of-a-kind-never-touch.md) does for any wild province that can't be placed. Two limits: a province never gives way if it is
beside an earlier home, or if it is another crown's only wild province of its kind within two provinces. Where every
free province would need one of those, or none is free, the home goes without ("where the map allows").

Where the map allows, each such crown has wild country of its kind within two provinces of home. Where nothing else
qualifies, the one wild province beside the home changes kind. It never then touches another of its kind: one there
would itself be within two provinces of home, and nothing would need to change. Running games keep their worlds.

Example: Blackmoor's Evil king would have opened with his Monster province two steps away, because every free
neighbour sat beside another Monster province. Now a neighbour becomes Monster country, and the Monster province
beyond it becomes ordinary Human land.

**Note:** The rulebook promises this "where the map allows", not "always": [R-561](R-561-a-druidic-or-evil-home-has-wild-country-within-two-provinces-where-the-map-allows.md).

In the maintainer's words: "4: b", and "11: a"
