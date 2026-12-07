# R-242: A computer realm remembers the battles it fought on its own record

- **Decided:** 2026-12-07, a maintainer
- **Status:** Confirmed
- **Source:** A fork found sorting BOT-V1's last reads (7 December 2026, #1042): a computer realm weighs a war on the battles it fought in the last four turns, which nothing it plans from keeps; where should that memory live? Answer: option 1, a log of those battles on the realm's own record, kept four turns, with the saved game's shape changed to hold it; the maintainer's answer of 7 December.
- **Enforced by:** [`the-battle-news-and-a-spied-heros-skills-keep-the-rules-turns-whatever-the-bots-weights-say`](../../tests/unit/the-battle-news-and-a-spied-heros-skills-keep-the-rules-turns-whatever-the-bots-weights-say.test.ts)

Each battle between two realms is told, in their reports, to the two realms that fought it. Each of them now keeps it
on its own record among the battles it fought, for as many turns as the world keeps the news of a battle (four), and
a computer realm reads its record against a rival, and whether that rival lost a battle to it lately, from there, not
from the world's list of every battle. It is the same memory a player in its seat keeps from the reports, so play
doesn't change. This keeps the bots within [R-043](R-043-bots-know-what-a-player-knows.md). Example: in a made-up
game, Corvane's army routed a Dunmere column by the Selby ford two turns back. This turn Corvane's computer realm asks
whether to press its war on Dunmere, and it finds that victory in its own log, just as Corvane's player would recall
the report.

**Note:** Built by #1042: `_botBattlesItFought` on a realm's record in the saved game (optional, so an older save
still meets the schema: no new version), written where the world notes a battle's news, and read by the war
assessment. A game saved before this keeps no such log: for its first four turns after the change, its computer
realms remember only the battles fought since.
