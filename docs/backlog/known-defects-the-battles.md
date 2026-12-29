# The backlog: known defects in the battles

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-762 | **A hero who flees a lair with two identical items can lose both** (found 19 December 2026 building the batch of that day; read in the code, not played). The lair's flee drop (`engine/personal-combat/lair-guardians-and-the-odds.ts` ~420) takes the dropped item off the battle copy by name and tier, the fault a duel's flee drop had until 19 December. Fix: take one off, a unit case first. | Not yet assessed | – | – | – | ⬜ | | |
| KD-952 | **A Forced March that slips past a rival's garrison leaves a copy of the garrison as the province's neutral defenders** (found 29 December 2026 building R-558; read in the code, not played; players may notice). The Move order (`src/engine/orders/move-order-marches-voyages-and-battles-on-arrival.ts`, "Unled garrison") puts the garrison's companies in `neutralDefenders` for the battle, then the slip returns before they are put back; the slip past a chieftain does the same with the chieftain's companies. Fix: roll the slip before the swap, or put the list back. | Not yet assessed | – | Small | – | ⬜ | | |
