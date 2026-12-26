# R-465: A barrow a realm knows shows on its map as a drawn mound

- **Decided:** 2026-12-20, a maintainer
- **Status:** Confirmed
- **Source:** PR #1110's batch "the player report and map", item 9: barrows should show on the map once found, with an icon unlike the battle reports' ⚰. Question 384 (that batch's plan, 20 December 2026): how should the barrow marker look? (1) a grey burial mound with a dark doorway, drawn as a shape (R-004); (2) a phone's emoji, such as a headstone. Answer: (1), as recommended.
- **Enforced by:** [`the-player-portals-map-hero-order-and-icons-on-the-values-handed-them`](../../tests/page/the-player-portals-map-hero-order-and-icons-on-the-values-handed-them.test.ts), [`the-player-portals-report-screen-on-the-values-handed-it`](../../tests/page/the-player-portals-report-screen-on-the-values-handed-it.test.ts)

Every barrow a realm knows (found by exploring, or held: [R-333](R-333-a-barrow-is-a-site-with-no-guardian-found-by-exploring.md))
shows on its map as a grey mound with a dark doorway at its foot, drawn as a shape, not a font's glyph
([R-004](R-004-one-map-on-every-screen.md)). It stands at the end of the hex's bottom-left row: the fallen hero, the
army banner, the Wonder, the ritual site, then the barrow. The same mound marks the barrow in the hex's pop-up, in the
Known Lairs card and in the map's legend, and the map's "Barrows" button hides and shows it. The ⚰ stays the mark of a
battle's losses alone.

**Note:** since 2026-12-26 a barrow is known only by finding it: holding its province shows nothing ([R-532](R-532-barrows-and-ritual-sites-are-found-as-lairs-are-and-give-nothing-until-found.md)).

Example: Captain Vesk explores Barrowmere and finds its barrow; from the next report, Barrowmere's hex shows the grey
mound at its lower left, beside the moon of the ritual site there.
