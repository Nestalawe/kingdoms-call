# The backlog: known defects in the turn's rules, the orders, the items and the save

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-696 | **A rules file, its test and the leak check's example are named for Call to Arms, an order that is gone** (found 2026-12-10 reviewing B-09b; nothing a player notices). `src/engine/rules-on-plain-values/the-company-a-call-to-arms-musters-a-blood-offerings-companies-and-a-consecrations-checks.ts` and its unit test keep the old name since B-09b took the order away; the file holds only a Blood Offering's companies and a Consecration's checks, and four files and the tests list import or name the path. The leak check (`tests/lib/report-leaks.ts`) also keeps `📯 Call to Arms!` as its one private line naming no hero, which no turn writes now, and `report-leaks.test.ts` uses it as its example. Fix: P1-24 renames both (for example `a-blood-offerings-companies-and-a-consecrations-checks.ts`), with their readers, as B-33 renamed the realm works' file; the leak check takes another line naming no hero as its example. | Not yet assessed | – | – | – | ⬜ | | |
| KD-908 | **Two names in the world's making say what the code no longer does** (found 26 December 2026 building the batch "the new world"; no player notices). `backfillHomeRosters` (`src/engine/world/tables.ts`) now gives an older save's coastal home only its missing fleet, never a land unit (R-519); the stage file `s16-every-neutral-province-gets-its-guard-hero-and-garreth-his-province.ts` gives a chieftain only to a people's land (R-521). Fix: rename each to what it does, with its callers, its tests and the docs that name it, as a refactor of its own. | Not yet assessed | – | – | – | ⬜ | | |
