# The backlog: known defects in the player portal and the GM page

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-657 | **A game's players can read all of the saved game and every turn log, more than their realms see** (found 7 December 2026, read in `supabase/schemas/`; a player who reads the database directly, not through the page, can notice). The rule on `games` lets every player of a game read the saved game in full, and the rule on `turn_logs` lets them read every log of the game, the GM's lines included. The player page shows a realm only its own view, but the database hands over the rest to anyone who asks it outside the page. Example: a player in a made-up game asks the database for the game's row and reads where every rival army stands, though his realm's map shows only its own borders. **Fix:** P2-06 gives each player page its realm's own view from the database, then P2-07 narrows the two rules to it | Not yet assessed | – | – | ✓ | ⬜ | | |
| KD-963 | **A hero hired this turn is offered himself as the target of his other orders** (found 30 December 2026, read in `src/ui/player/order-targets.ts` and `titles.ts`; a player can notice). Spy, Steal, Assassinate, Challenge and the Charm spell list the wandering heroes the report shows where he stands, and the report still shows him as one of them. Example: Ashford hires Brother Ash in Spring, and Ash's own Spy in Summer offers to spy on Brother Ash. **Fix:** leave him out of those lists by his underlying id, as Hire Hero does (`theHeroesAHireInAPhaseCannotReach`), and any hero an earlier order hires | Not yet assessed | – | – | | ⬜ | | |
