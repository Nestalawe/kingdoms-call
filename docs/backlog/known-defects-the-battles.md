# The backlog: known defects in the battles

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-762 | **A hero who flees a lair with two identical items can lose both** (found 19 December 2026 building the batch of that day; read in the code, not played). The lair's flee drop (`engine/personal-combat/lair-guardians-and-the-odds.ts` ~420) takes the dropped item off the battle copy by name and tier, the fault a duel's flee drop had until 19 December. Fix: take one off, a unit case first. | Not yet assessed | – | – | – | ⬜ | | |
| KD-956 | **A Forced March that slips past a chieftain is still told that a combined force goes into battle** (found 29 December 2026 building batch 3 of the known defects; read in the code, not played; players may notice). When friends join the march, the Move order (`src/engine/orders/move-order-marches-voyages-and-battles-on-arrival.ts`) makes one host of them, and writes that line, before it rolls the slip; past a rival's garrison it rolls first. Example: Lady Wren and Sir Holt march on Fernholm; the report says that their combined force goes into battle, then that she slipped in without one. Fix: roll the slip before the host is made, and see that the dice keep their order | Not yet assessed | – | Small | – | ⬜ | | |
