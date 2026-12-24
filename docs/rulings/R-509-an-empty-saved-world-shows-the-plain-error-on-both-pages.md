# R-509: An empty saved world shows the plain error on both pages

- **Decided:** 2026-12-24, a maintainer
- **Status:** Confirmed
- **Source:** Question (B-33's PR #1176, 24 December 2026): when a game's saved world is empty, should both pages show the plain error, or both treat it as a blank world? Answer: both show the plain error.
- **Enforced by:** [`a-games-saved-world-is-read-from-its-row-alike-on-the-gm-page-and-the-player-page`](../../tests/unit/a-games-saved-world-is-read-from-its-row-alike-on-the-gm-page-and-the-player-page.test.ts), [`the-gms-game-list-turn-log-and-game-screen-on-the-values-handed-them`](../../tests/unit/the-gms-game-list-turn-log-and-game-screen-on-the-values-handed-them.test.ts)

A game whose saved world is empty (only a damaged record has one) shows the plain error on the GM page as on the player
page ([R-295](R-295-a-portal-screen-handed-malformed-data-shows-a-plain-error-in-its-place.md)), never a blank world,
so the GM sees at once that the record is damaged. Both pages read a game's record with one shared reader.

Example: a damaged record's saved world is empty. The GM's game screen reads "This game's saved world couldn't be
read: tell a maintainer." in its place.

In the maintainer's words: "Go with your recommendations"
