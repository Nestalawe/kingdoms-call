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
B-32e (the bots' topic file), B-32f (the rulings' index and notes) and B-32g (the comments in the code). B-32a, B-32b,
B-32c, B-32e and B-32f are [done](finished-steps-the-new-items-b-nn-part-2.md). The others are in
[Later's words batch and sweeps](the-later-group-what-serves-a-later-outcome-or-waits.md#the-words-batch-and-the-sweeps).

## The known defects it gathers

Assessed on 5 December (a maintainer validated the bands). Each row is a known defect as it was recorded, checked
against `main` at `133531b2` by reading only: whoever works it checks it first, and the pull request that fixes it
deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-361 | **`docs/traps.md` runs over its first budget** (a maintainer's choice, 2026-10-29, agreeing the tranche after P1-12d's first slice; tooling, nothing a player notices). `docs/traps.md` was 29,777 of its 30,000 bytes; a maintainer chose to extend its budget (`tests/the-docs-budgets.json`, raised by the first row of the run that needs room: 36,000, and `readFirst` 66,000) rather than keep new traps out of it. Fix: a later docs PR risk-assesses each entry (what a reader loses if it goes), cuts or moves the low-risk ones to their topic files, and brings the budgets back down, with the reason in the PR. | Maintainers: The traps doc's raised budget was never brought back down; agents only | Phase 1 | Small | – | ⬜ | | B-32d's |
| KD-518 | **Three database comments say the late-drafts rule waits for the maintainers** (found 2026-11-28 building B-24; words in the code only, nothing a player notices). `supabase/schemas/public/functions/submit_orders.sql`, its migration `20261115103705_orders_saved_through_one_function.sql` and `supabase/tests/database/23_saving_orders.test.sql` say whether drafts, the order of heroes and Revise follow the deadline rule waits for the maintainers (question 80), and that until they rule, they do. Question 80 is answered: they do ([R-184](../rulings/R-184-orders-sent-after-the-turns-deadline-are-refused.md)). Fix: in the next database pull request that touches the function, the schema's and the test's comments name R-184 (a migration already applied stays as it is). | Maintainers: Database comments say a rule awaits the maintainers when R-184 settled it; agents only | Phase 1 | Small | – | ⬜ | | B-32g's |
