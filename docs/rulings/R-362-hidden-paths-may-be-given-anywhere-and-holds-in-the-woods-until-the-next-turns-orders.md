# R-362: Hidden Paths may be given anywhere and holds in the woods until the next turn's orders

- **Decided:** 2026-12-14, a maintainer
- **Status:** Confirmed
- **Source:** Question 311 (B-09i's plan, 14 December 2026): Hidden Paths: when and where does it hold? Answer: (1) given anywhere; for the rest of the turn (until the next turn's orders), his host is hidden whenever it stands in forest or jungle, the turn's end and its views included.
- **Enforced by:** [`hidden-paths-a-druidic-kings-host-is-hidden-from-the-border-sight-and-the-watch-fires-in-the-woods`](../../tests/unit/hidden-paths-a-druidic-kings-host-is-hidden-from-the-border-sight-and-the-watch-fires-in-the-woods.test.ts)

The king may give Hidden Paths in any province. From then until the next turn's orders, his host is hidden
([R-361](R-361-hidden-paths-hides-the-kings-host-only-from-the-border-sight-and-the-watch-fires.md)) whenever it stands in
forest or jungle, the turn's end and the views made from it included. Outside the woods it is seen as usual. The next
turn's start lifts it unless the king gives it again.

Example: King Alder gives Hidden Paths in Fernholm (plains) and marches to Greywood (forest): he is hidden at the
turn's end.

In the maintainer's words: "Go with all your recommendations"
