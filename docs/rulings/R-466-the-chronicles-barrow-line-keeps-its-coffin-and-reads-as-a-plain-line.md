# R-466: The Chronicle's barrow line keeps its ⚰ and reads as a plain line

- **Decided:** 2026-12-20, a maintainer
- **Status:** Confirmed
- **Source:** Question 385 (PR #1110's batch "the player report and map", 20 December 2026): should the "barrow stirs" line in the Chronicle lose its ⚰, now the map marks a barrow with a mound? (1) keep ⚰ and only stop shading it as a battle's losses; (2) open it with a new text symbol, for new reports only. Answer: (1), as recommended.
- **Enforced by:** [`the-player-portals-join-form-and-chronicle-on-the-values-handed-them`](../../tests/page/the-player-portals-join-form-and-chronicle-on-the-values-handed-them.test.ts)

The Chronicle's line "⚰ The barrow at … stirs: … graves of the old dead lie open to your necromancers" keeps its ⚰ and
reads as a plain line. Only a battle's losses tally ("⚰ Losses — …") takes the tally's shading, in old reports too.
The map, the pop-up and the Known Lairs card mark a barrow with the drawn mound
([R-465](R-465-a-barrow-a-realm-knows-shows-on-its-map-as-a-drawn-mound.md)); a Chronicle line is text, which can't
hold the drawn mound.

Example: Grimholt's report reads "⚰ The barrow at Barrowmere stirs: 2 graves…" in plain type, and two lines on,
"⚰ Losses — Grimholt: 1 of 6 units lost" in the shaded battle style.
