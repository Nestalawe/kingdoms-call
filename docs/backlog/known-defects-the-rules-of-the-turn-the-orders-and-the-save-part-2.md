# The backlog: known defects in the turn's rules, the orders, the items and the save, part 2

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row. Part 1:
[the turn's rules, the orders, the items and the save](known-defects-the-rules-of-the-turn-the-orders-and-the-save.md).

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-969 | **A courier's parcel is handed to a hero who has left his realm, and no realm is told** (found 31 December 2026 by the pinned bot games, once computer heroes sent more kit; players can notice). In `src/engine/turn/after-the-phases-stand-offs-the-dead-graves-couriers-mass-healing-cowards-and-location-names.ts` a parcel goes to the hero it was sent to if he lives, whatever realm he now serves; if he serves none, the items are his, and the line of it is filed for the GM alone. Example: Lady Wren sends a ring to Sir Aldous by courier; he leaves Moonhold's service that season; the ring reaches him as a wandering hero, and Moonhold's report says nothing of it. The parcel should go to the sender's king, as it does when the hero is dead, or the sender should be told. The two kinds' pinned forms list "the GM's alone" until then | Not yet assessed | – | Small | – | ⬜ | | |
