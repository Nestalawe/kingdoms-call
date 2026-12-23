# R-467: A hero's name in his Chronicle heading lights the province he stands in

- **Decided:** 2026-12-20, a maintainer
- **Status:** Confirmed
- **Source:** PR #1110's batch "the player report and map", item 12: hovering a hero's name in his Chronicle heading should light the hex he is in, as a province's name does. Question 386 (that batch's plan, 20 December 2026): hover only, or a click or tap too, as for a province's name? Answer: both, as recommended. Question 387: which hex for a hero fallen this turn, and on a past turn's view? Answer: where he fell; on a past turn, where he stood that turn, or where he stands now when the page shows the current map; as recommended.
- **Enforced by:** [`the-player-portals-join-form-and-chronicle-on-the-values-handed-them`](../../tests/page/the-player-portals-join-form-and-chronicle-on-the-values-handed-them.test.ts), [`the-player-portals-report-screen-on-the-values-handed-it`](../../tests/page/the-player-portals-report-screen-on-the-values-handed-it.test.ts)

A hero's name in the heading of his section of the Chronicle works as a province's name does: hovering it lights the
hex of the province he stands in, and a click or a tap brings the map into view with that hex lit for a few seconds (on
a phone, the Map tab). The province is the one his report names: where he fell, for a hero fallen this turn. On a past
turn, it is where he stood that turn, on that turn's map; for a turn saved before the game kept each turn's report, the
page shows the current map, and his name lights where he stands now. A hero whose province the report doesn't name
shows his name alone.

Example: Sir Calder's section heads Thornmere's Chronicle. Hovering "Sir Calder" lights Redford, where he fell this
turn, under his skull; on a phone, tapping his name opens the map on Redford.
