# R-295: A portal screen handed malformed data shows a plain error in its place

- **Decided:** 2026-12-11, a maintainer
- **Status:** Confirmed
- **Source:** Question (11 December 2026): what does a player see when the report, the game lists or the order form are handed a malformed record? Answer: the whole screen shows a plain error.
- **Enforced by:** [`the-player-portals-report-screen-on-the-values-handed-it`](../../tests/page/the-player-portals-report-screen-on-the-values-handed-it.test.ts), [`the-player-portals-game-lists-save-and-submit-on-the-values-handed-them`](../../tests/page/the-player-portals-game-lists-save-and-submit-on-the-values-handed-them.test.ts), [`the-player-portals-order-form-on-the-values-handed-them`](../../tests/page/the-player-portals-order-form-on-the-values-handed-them.test.ts)

When the player portal's report, game lists or order form are handed data they can't read (a missing seat or game,
a report that isn't a report, a gap among the heroes, the discoveries or the log), the screen shows a plain error in
its place, such as "This report couldn't be read: tell the GM.", instead of stopping with a script error. It doesn't
show the parts it could read. Example: one hero in Esterhold's report is missing; the report screen reads "This
report couldn't be read: tell the GM."

**Note:** 22 December 2026, built, and the cause goes to the browser's console. The game lists read "Your games
couldn't be loaded: tell the GM.", and the order form "The order form couldn't be opened: tell the GM." (the
maintainer's words of 22 December). A discovery the report gives with no kind is malformed data too: the report
screen shows its plain error, never a heading reading "undefined" (a maintainer's answer of 22 December).
