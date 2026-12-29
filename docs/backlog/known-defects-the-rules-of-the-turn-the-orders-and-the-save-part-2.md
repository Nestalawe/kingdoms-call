# The backlog: known defects in the turn's rules, the orders, the items and the save, part 2

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row. Part 1:
[the turn's rules, the orders, the items and the save](known-defects-the-rules-of-the-turn-the-orders-and-the-save.md).

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-925 | **A claim to the throne can collapse with the wrong reason told** (found 27 December 2026 in B-30's sweep of diplomacy and victory, read in the code, not staged; players could notice). When a claimant has no land and no living hero left but his allies still hold the bar, the claim ends, rightly, with the line for a bloc that falls below the bar, and its figures contradict it. Example: King Aldric is wiped out while his ally Tarn holds 60% against a bar of 50%; the report says his bloc "no longer commands the world (60% < 50%)". The test is in `turn/diplomacy-resolution-…` (`!claimantAlive \|\| share < thr`). Fix: check that an alliance outlasts a realm's end, then give a fallen claimant his own line. | Not yet assessed | – | Small | – | ⬜ | | |
| KD-928 | **The Search hides any error of its statistics record** (found 27 December 2026 in B-30's sweep of the Search, by lint run with no suppressions; no player notices). `resolveSearchLairOrder` (`src/engine/orders/explore-and-search-orders-maps-lairs-rites-and-rumours.ts`) records each lair fight for the statistics inside a `try` whose `catch (_te) {}` is empty, so a fault there leaves the record short and tells no one; `eslint-suppressions.json` holds the finding. The Cast Spell order, `src/engine/realms/relations-and-captures.ts` and `src/engine/turn/log-line-helpers.ts` have the same empty `catch`. Fix: warn as the turn's other statistics do (`console.warn`), or drop the `try`; the suppressions go with it. | Not yet assessed | – | Small | – | ⬜ | | |
