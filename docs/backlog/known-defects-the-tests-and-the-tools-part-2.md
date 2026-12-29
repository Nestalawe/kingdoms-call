# The backlog: known defects in the tests and the tools, part 2

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row. Part 1: [the tests and the tools](known-defects-the-tests-and-the-tools.md).

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-957 | **Claude's orders file can't say where recruits muster, nor what an Equip Items puts on** (found 29 December 2026 in batch 14, read in the code; tooling, no player notices). The form asks both in lists of their own that write the order's hidden target: Recruit Armies' "to" list (the garrison, or a hero beside him) and Equip Items' list for each slot. `tools/claudes-turns/the-orders-the-booted-form-offers-a-realms-heroes.ts` sets boxes, the target's own field and the second field only. So a target that names the garrison is refused, recruits always join the hero who hires them, and Equip Items is listed as taking no target and wears what the form shows first. Fix: read and set those lists as the player does. | Not yet assessed | – | Small | – | ⬜ | | |
