# R-295: A portal screen handed malformed data shows a plain error in its place

- **Decided:** 2026-12-11, a maintainer
- **Status:** Decided, not built
- **Source:** Question (KD-715, 11 December 2026): what does a player see when the report, the game lists or the order form are handed a malformed record? Answer: the whole screen shows a plain error.
- **Enforced by:** no test yet

When the player portal's report, game lists or order form are handed data they can't read (a missing seat or game,
a report that isn't a report, a gap among the heroes, the discoveries or the log), the screen shows a plain error in
its place, such as "This report couldn't be read: tell the GM.", instead of stopping with a script error. It doesn't
show the parts it could read. Example: one hero in Esterhold's report is missing; the report screen reads "This
report couldn't be read: tell the GM."

**Note:** Decided, not yet built (KD-715).
