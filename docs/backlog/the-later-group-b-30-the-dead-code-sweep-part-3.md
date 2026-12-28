# The backlog: Later, B-30, dead code, and conditions that never change a value (part 3)

Part of the [Later](the-later-group-what-serves-a-later-outcome-or-waits.md) group of [the backlog](README.md), in the
same columns ([how to read a row](README.md#how-to-read-a-row)). What remains of
[B-30, the dead-code sweep](the-later-group-what-serves-a-later-outcome-or-waits.md#the-words-batch-and-the-sweeps),
whose row says which parts are built. A row stays because a type, a test or an old save needs the code, because a
maintainer chooses first, or because its fix isn't built yet; its text says which. Whoever works a row checks it
first, and the pull request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-230 | **The Grand Library's `discoveries ?? []` in the new turn can't change the outcome, but narrows a type** (found 2026-10-20 in P1-08k5a). In `turn/new-turn-counter-…`, `pl.discoveries = … ?? []` is dead by the code: a realm the Library serves holds the Wonder, so it has a list. It stays because `discoveries` is optional in the save's schema (`src/schemas/saved-game-state.ts`), and the lines after need the list. Two lines beside it are needed, not dead: the `return` after "the Grand Library has no discovery left" (without it a die is drawn and the pick throws on an empty list), and the heir's `heirSkills[…] ?? 0` (a creed's skill may be none of the three he starts with). Fix: with a change to the save's shape that makes the list required. | Maintainers: One new-turn fallback only the save's schema needs; tidying | Phase 1 | Small | – | ⬜ | | B-30's sweep |
| KD-233 | **Conditions in the set-up that can't change the outcome, kept for a type** (found 2026-10-20 in P1-08k7, by planted faults that stayed green; nothing a player can notice). In `turn/set-up-the-turns-start-…`, the merge's four `G._pending… ??= []`: the save's schema has no such lists, so the types need each before its `push`. The hire card's plan's `return` is needed, not dead: without it the card's id is set aside as a hero not in the realm's service, and the GM is told. Fix: narrower types for the four lists. | Maintainers: Set-up fallbacks only the types need; tidying | Phase 1 | Small | – | ⬜ | | B-30's sweep |
