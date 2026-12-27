# The backlog: Later, B-30, dead code, and conditions that never change a value (part 5)

Part of the [Later](the-later-group-what-serves-a-later-outcome-or-waits.md) group of [the backlog](README.md), in the
same columns ([how to read a row](README.md#how-to-read-a-row)). What remains of
[B-30, the dead-code sweep](the-later-group-what-serves-a-later-outcome-or-waits.md#the-words-batch-and-the-sweeps),
whose row says which parts are built. A row stays because a type, a test or an old save needs the code, because a
maintainer chooses first, or because its fix isn't built yet; its text says which. Whoever works a row checks it
first, and the pull request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-295 | **The turn report sends three fields that are always 0** (found 2026-11-04 building P1-10b30, by its types and lint; nothing a player notices). `buildTurnReport` (`src/views/turn-report.ts`) writes `sdAgri`, `sdMining` and `sdAqueduct` as 0. The player portal's realm card (`src/ui/player/report.ts`) reads them only where a report has no `sageDiscG`: a report stored before 20 September 2026, which may hold real figures. So that fallback is needed while a game holds a report so old. Fix: once a maintainer says none does, the three fields and the portal's fallback go together, with the balance check's baseline of the reports. | Maintainers: No one: the report carries three always-zero fields for old reports | Phase 1 | Small | – | ⬜ | | B-30's sweep |
