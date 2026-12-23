# The backlog: Later, B-32, the docs and the comments in the code

Part of the [Later](the-later-group-what-serves-a-later-outcome-or-waits.md) group of [the backlog](README.md), in the
same columns ([how to read a row](README.md#how-to-read-a-row)). B-32 is a group: its heading is below, and its
lettered rows sit where the order of work puts them. The known defects it gathers follow, each Why here naming the
lettered row that fixes it.

## The groups

### B-32: the docs sweep

What it delivers: the docs and the comments in the code say what the code does, so that an agent or a maintainer who
reads them is told what is true. It has seven lettered rows, from the docs assessment of 6 December: B-32a, B-32b and
B-32c (the wrong facts in the guides and the topic files), B-32d (the present tense and headings in the topic files),
B-32e (the bots' topic file, [done](finished-steps-the-new-items-b-nn-part-2.md)), B-32f (the rulings' index and
notes) and B-32g (the comments in the code). The others are in
[Later's words batch and sweeps](the-later-group-what-serves-a-later-outcome-or-waits.md#the-words-batch-and-the-sweeps).

## The known defects it gathers

Assessed on 5 December (a maintainer validated the bands). Each row is a known defect as it was recorded, checked
against `main` at `133531b2` by reading only: whoever works it checks it first, and the pull request that fixes it
deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-361 | **`docs/traps.md` runs over its first budget** (a maintainer's choice, 2026-10-29, agreeing the tranche after P1-12d's first slice; tooling, nothing a player notices). `docs/traps.md` was 29,777 of its 30,000 bytes; a maintainer chose to extend its budget (`tests/the-docs-budgets.json`, raised by the first row of the run that needs room: 36,000, and `readFirst` 66,000) rather than keep new traps out of it. Fix: a later docs PR risk-assesses each entry (what a reader loses if it goes), cuts or moves the low-risk ones to their topic files, and brings the budgets back down, with the reason in the PR. | Maintainers: The traps doc's raised budget was never brought back down; agents only | Phase 1 | Small | – | ⬜ | | B-32d's |
| KD-425 | **A comment says a Prosperous province's tax is 3 to 6; the code rolls 4 to 6** (found 2026-11-22 scoping B-06, read in the code; a comment only). S3, `engine/world/the-worlds-making/s03-every-province-made-its-terrain-tax-armies-and-lairs.ts` ~154: the Prosperous roll's comment `// Prosperous = 3-6`. **Fix:** the comment says 4-6, in T7's world generation (B-06u). | Maintainers: A comment gives the wrong tax range for Prosperous provinces; agents only | Phase 1 | Small | – | ⬜ | | B-32g's |
| KD-461 | **Stale comments in the bots** (found 2026-11-24 building P1-19bb7, read in the code; words in the code only, nothing a player notices). The comments on `botDiplomacyTreatsAndWarsByAlignmentTheGrudgeAndAReckoningClaim` (`bots/bot-diplomacy-…ts`), above `BOT_ALLY_ALIGN_DIST` (`bots/intel.ts`) and above `pickBotAlignmentBalanced` (`bots/setup.ts`) say two steps or more on the ladder is war: `botWarAssess` decides it now. **Fix:** each comment says what the code does. | Maintainers: Bot comments describe old war rules; misleads agents tuning bots | Phase 1 | Small | – | ⬜ | | B-32g's |
| KD-472 | **A comment says Tactical leaves out flying units; flyers take it** (found 2026-11-25 building B-06az, read in the code; a comment only, nothing a player notices). In `theSetUpTheDuelAndTheSidesOfTheBattleAgainstTheDefenders` (`engine/battle/the-battle-against-the-defenders/`, the set-up of `combatVsNPC`), the comment above `isLandBattle` says Tactical applies to land armies "(not flying or naval)"; flyers take Tactical since 2026-09-23c, as the comment beside it and the battle ladder say. **Fix:** the comment says what the code does: Tactical applies only on land, to ground units and flyers. | Maintainers: A comment wrongly says flyers get no Tactical; agents only | Phase 1 | Small | – | ⬜ | | B-32g's |
| KD-518 | **Three database comments say the late-drafts rule waits for the maintainers** (found 2026-11-28 building B-24; words in the code only, nothing a player notices). `supabase/schemas/public/functions/submit_orders.sql`, its migration `20261115103705_orders_saved_through_one_function.sql` and `supabase/tests/database/23_saving_orders.test.sql` say whether drafts, the order of heroes and Revise follow the deadline rule waits for the maintainers (question 80), and that until they rule, they do. Question 80 is answered: they do ([R-184](../rulings/R-184-orders-sent-after-the-turns-deadline-are-refused.md)). Fix: in the next database pull request that touches the function, the schema's and the test's comments name R-184 (a migration already applied stays as it is). | Maintainers: Database comments say a rule awaits the maintainers when R-184 settled it; agents only | Phase 1 | Small | – | ⬜ | | B-32g's |
| KD-644 | **The comment above `botHasMetPlayers` describes a test it no longer makes** (found 7 December 2026 in #1034's end review, from the code; older than #1034; no player notices). Its header (`bots/strategy.ts`) says a realm has met another crown when a non-neutral relation holds, or another realm's land or armed hero stands within 2 hexes of its own land. The body reads the relations as the realm knows them, then the realm's own record of the realms it has met (`_encountered`, the list that opens a player's Treat and Declare War controls); no distance is measured. A reader trusting the header misreads what the realm knows. Fix: the header says what the body does. | Maintainers and agents: No player effect; a reader of the bots' code misreads when a computer realm has met another crown | Phase 1 | Small | – | ⬜ |  | B-32g's, placed 20 December |
