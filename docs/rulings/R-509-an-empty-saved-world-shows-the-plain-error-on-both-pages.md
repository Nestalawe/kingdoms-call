# R-509: An empty saved world shows the plain error on both pages

- **Decided:** 2026-12-24, a maintainer
- **Status:** Decided, not built
- **Source:** Question (B-33's PR #1176, 24 December 2026): when a game's saved world is empty, should both pages show the plain error, or both treat it as a blank world? Answer: both show the plain error.
- **Enforced by:** no test yet

A game whose saved world is empty (only a damaged record has one) shows the plain error on the GM page as on the player
page ([R-295](R-295-a-portal-screen-handed-malformed-data-shows-a-plain-error-in-its-place.md)), never a blank world,
so the GM sees at once that the record is damaged. Today the GM page reads it as a blank world (KD-892).

**Note:** Decided, not yet built. Building it is KD-892.

In the maintainer's words: "Go with your recommendations"
