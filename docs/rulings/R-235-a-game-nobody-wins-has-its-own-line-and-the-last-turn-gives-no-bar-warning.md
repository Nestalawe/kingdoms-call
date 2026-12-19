# R-235: A game nobody wins has its own line, and the last turn gives no bar warning

- **Decided:** 2026-12-05, a maintainer
- **Status:** Confirmed
- **Source:** A known defect's row (asked in a session on 5 December, after #1018): the game's last turn reads oddly in two rare endings, every realm conceding at once and a game ended by elimination from turn 15 on: leave both, or reword? Answer: option 2; the report says plainly that no realm has won, and on a game's final turn it drops the warning of the bar's next fall; the maintainer's answer of 5 December.
- **Enforced by:** [`diplomacy-and-victory-called-directly`](../../tests/unit/diplomacy-and-victory-called-directly.test.ts), [`diplomacy-and-victory-in-a-whole-turn`](../../tests/scenario/diplomacy-and-victory-in-a-whole-turn.test.ts), [`the-player-pages-titles-card-reckoning-and-spell-targets-on-the-values-handed-them`](../../tests/unit/the-player-pages-titles-card-reckoning-and-spell-targets-on-the-values-handed-them.test.ts), [`the-player-portals-join-form-and-chronicle-on-the-values-handed-them`](../../tests/page/the-player-portals-join-form-and-chronicle-on-the-values-handed-them.test.ts)

When every realm concedes in the same turn, the final report tells of a game that ends with no winner, in a line of
its own, instead of naming "No-one" as the last crown still contesting the world. On the turn a game ends, the report
gives no warning of how far the bar will fall at the end of next turn, since there is none. Example: in a made-up game
the last three realms all concede on turn 12; each reads that the game ends with no winner.
