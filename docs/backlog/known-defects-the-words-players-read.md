# The backlog: known defects in the words players read: the books, the texts and the lines

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-820 | **A realm with Concede ticked in its draft orders still sees Declare War on its Diplomacy card** (found 19 December 2026 building batch 5, read in the code; players can notice). The card offers no control once a realm has conceded, but while Concede is only ticked in this turn's orders (`concedeGame`, `src/ui/player/items-and-heroes.ts`) it still offers them, and the turn drops what the realm declares along with its concession ([R-443](../rulings/R-443-war-may-be-declared-on-a-realm-that-has-conceded-and-nothing-else.md)). Example: Lady Wren ticks Concede and declares war on Tarn; the war is never declared. Fix: ticking Concede withdraws the card's controls too. | Not yet assessed | – | – | – | ⬜ | | |
