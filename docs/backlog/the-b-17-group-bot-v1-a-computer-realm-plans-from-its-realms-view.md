# The backlog: B-17's BOT-V1, computer realms that plan from their own realm's view

Part of [the backlog](README.md). **BOT-V1 is done:** each computer realm plans its turn from its own input, which
holds only what a player in its seat could read ([R-043](../rulings/R-043-bots-know-what-a-player-knows.md)): its
view of the world as the last turn ended, its own record and memory, its own heroes (the fallen too), its door for
orders, the game's two settings the bots read and the map's size. The bots keep what they remember of a turn by a key
the input carries, never by the saved game. Only the plan's entry point, the bots' diplomacy and the turn's research
choice ([R-240](../rulings/R-240-a-computer-realm-picks-its-research-lead-from-its-own-input.md)) make an input, and
`tests/static/the-bots-read-the-saved-game-only-where-a-computer-realms-input-is-made.test.ts` fails if any other
bots' file names the saved game (BOT-V3). Its rows sit under
[B-17](the-b-17-group-the-bots-improvement-machinery.md#b-17-the-bots-improvement-machinery), and each is in
[the finished list](finished-steps-the-new-items-b-nn-part-2.md#b-17-continued), B-17ck last.

None of its rows altered the database or any player's report
([R-209](../rulings/R-209-the-bots-read-last-turns-clairvoyance-target-and-their-own-war-of-this-turn-from-their-view.md));
the saved game's one new field is each realm's log, on its own record, of the battles it fought, which its computer
realm reads as its memory
([R-242](../rulings/R-242-a-computer-realm-remembers-the-battles-it-fought-on-its-own-record.md)).

The next fixes to the bots start from [the guide to their code](../architecture/the-bots-how-a-computer-realm-plans-its-turn-its-weights-and-how-a-change-to-them-is-judged.md) (B-32e).
