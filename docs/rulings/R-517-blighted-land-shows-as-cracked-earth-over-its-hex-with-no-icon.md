# R-517: Blighted land shows as cracked earth over its hex, with no icon

- **Decided:** 2026-12-26, a maintainer
- **Status:** Confirmed
- **Source:** The batch "the report and the map" (26 December 2026), items 7 and 10: the wilted rose is hard to see, and sits where the prosperity dot does. The plan's question: a larger icon, or a pattern over the hex? Answer: a "cracked earth" pattern over the hex, and no icon.
- **Enforced by:** [`the-player-portals-map-hero-order-and-icons-on-the-values-handed-them`](../../tests/page/the-player-portals-map-hero-order-and-icons-on-the-values-handed-them.test.ts)

On the map, a blighted province is drawn with dark cracks across its whole hex, over its terrain's colour and under
its terrain's sign, its name and every marker. It has no icon of its own: the wilted rose (🥀) of
[R-340](R-340-blighted-land-is-never-cleansed-and-cannot-be-consecrated.md) is gone from the map, so nothing shares
the corner of the prosperity dot. The cracks have a pale edge, so they read on a dark terrain (forest, jungle) as on a
pale one (plain, desert, mountain), at desktop and at phone width. The "Blighted" button above the map hides and shows
them, and the legend has an entry, "Blighted land (cracked earth)". As before, a realm sees the cracks on the
provinces it owns, sees this turn or borders; a province it only remembers shows none. The report's lines keep their
🥀.

Example: Grimholt blights Varn's Ford, a forest. On every map that sees it, the green hex is crossed by dark cracks;
its prosperity dot stays where it was.

In the maintainer's words: "some options for instead of using an icon to show blight, to put some sort of background pattern
over the terrain of the hex, so it will be more obvious that the province is blighted"; from the options drawn, the
maintainer chose the cracked earth, with no icon.
