# The backlog: Later, B-30, dead code, and conditions that never change a value (part 4)

Part of the [Later](the-later-group-what-serves-a-later-outcome-or-waits.md) group of [the backlog](README.md), in the
same columns ([how to read a row](README.md#how-to-read-a-row)). What remains of
[B-30, the dead-code sweep](the-later-group-what-serves-a-later-outcome-or-waits.md#the-words-batch-and-the-sweeps),
whose row says which parts are built. A row stays because a type, a test or an old save needs the code, because a
maintainer chooses first, or because its fix isn't built yet; its text says which. Whoever works a row checks it
first, and the pull request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-160 | **The bots' muster keeps a speed for a unit of no written speed** (found 2026-11-06 building P1-10b41, #434, by planted faults; nothing a player notices). In `bots/strategy.ts`, the fallback reads a weight, `theSpeedAUnitOfNoWrittenSpeedIsTakenToHave`, though every unit's speed is written. It stays while the weight does. **Fix:** the fallback and its weight go together. | Maintainers only: one weight in the bots' strategy that changes nothing | Phase 1 | Small | – | ⬜ | | B-30's sweep |
