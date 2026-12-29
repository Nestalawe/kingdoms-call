# The backlog: Later, B-30, dead code, and conditions that never change a value (part 1)

Part of the [Later](the-later-group-what-serves-a-later-outcome-or-waits.md) group of [the backlog](README.md), in the
same columns ([how to read a row](README.md#how-to-read-a-row)). What remains of
[B-30, the dead-code sweep](the-later-group-what-serves-a-later-outcome-or-waits.md#the-words-batch-and-the-sweeps),
whose row says which parts are built. A row stays because a type, a test or an old save needs the code, because a
maintainer chooses first, or because its fix isn't built yet; its text says which. Whoever works a row checks it
first, and the pull request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-180 | **The world's making holds fallbacks that content's rows rule out today, but no type does** (found 2026-11-05 building P1-10b39, by planted faults; nothing a player notices). In its stages' files (`world/the-worlds-making/`), each `??` or `\|\|` fallback that stays has a reason. A unit test reaches some, through a setup's `race: string` or an eleventh realm (`tests/unit/the-worlds-making-in-the-lines-no-matrix-game-reaches.test.ts`): the name pools' in S0, the levies, the fleets and the eleventh colour in S9, and S15 on companies of no race; they are dead only once a setup's race is narrowed to the four races, in the GM page and the bots' setup. Only content's rows rule out `(primalDefs[unit]?.race ?? '') \|\| unit` (S3, S9, S10): dropping it turns a content slip into a throw. The tables read by a province's `terrain: string` (S0, S3, S9, S10) have land candidates by a filter the type doesn't carry. S3's `(race ?? '') \|\| …` narrows a type. `p.tax \|\| 1` and `m.power \|\| …` (S7, S3) are not checked. Fix: narrow the types first, then drop each, `refactor-only`. | Maintainers: No player effect; fallbacks in world generation that only content's rows rule out | Phase 1 | Medium | – | ⬜ | | B-30's sweep |
