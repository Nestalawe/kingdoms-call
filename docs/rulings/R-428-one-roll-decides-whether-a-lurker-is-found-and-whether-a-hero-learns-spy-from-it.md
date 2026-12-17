# R-428: One roll decides whether a lurker is found and whether a hero learns Spy from it

- **Decided:** 2026-12-18, a maintainer
- **Status:** Confirmed
- **Source:** A defect, put to a maintainer with a batch: a hero could learn Spy from finding an enemy his realm was never shown, because the lesson rolled apart from the map. One roll for both, or leave them apart? Answer: option 1, one roll for both.
- **Enforced by:** [`the-warnings-of-a-lone-lurker-in-your-land-follow-the-maps-spotting-roll`](../../tests/unit/the-warnings-of-a-lone-lurker-in-your-land-follow-the-maps-spotting-roll.test.ts)

Whether a realm's people find a lone enemy in its land is rolled once for each enemy, province and turn. The map, the
warnings, the report and the Spy lesson all follow that one roll. If he is found, the realm is told, and its hero near by
may learn Spy; if he is not, neither happens. The chance itself is as it was.

Example: Corr, a spy of Grimholt, hides in Brackmoor. Esterhold's people miss him: its map shows nothing, and Sir Aldric
next door learns nothing. Next turn they find him: the map shows him, and Aldric may learn.

In the maintainer's words: "Go with your recommendations on all three, build all eleven"
