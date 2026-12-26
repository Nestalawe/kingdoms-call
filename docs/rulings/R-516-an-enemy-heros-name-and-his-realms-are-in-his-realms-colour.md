# R-516: An enemy hero's name and his realm's name are in his realm's colour

- **Decided:** 2026-12-26, a maintainer
- **Status:** Confirmed
- **Source:** The batch "the report and the map" (26 December 2026), item 17: in the turn report's "Enemy Heroes" section, the hero names and the names of their realms should be in the colours of their realms. The plan's question: the realm names in Spied Provinces too? Answer: yes.
- **Enforced by:** [`the-player-portals-report-screen-on-the-values-handed-it`](../../tests/page/the-player-portals-report-screen-on-the-values-handed-it.test.ts)

In the report's Enemy Heroes list, each hero's name and the name of his realm are drawn in his realm's colour, the
colour its land has on the map. In Spied Provinces, an enemy hero's realm is drawn in that colour too, as his name
already was. The colour is darkened where it must be to read on the report's parchment, as every realm colour on the
report is, so a pale realm stays readable. A hero whose realm's colour the report doesn't give keeps the plain ink.

Example: Grimholt's land is dark red on the map. Thornmere's report lists "Lord Vex of Grimholt" under Enemy Heroes
with both names in that red.

In the maintainer's words: "in the turn report, in the 'enemy heroes' section, the hero names and the names of their
realms should be in the colours of their realms"
