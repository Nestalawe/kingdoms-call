# The backlog: known defects in the bots

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-974 | **A computer realm's hunter spends whole turns after one rival hero and does nothing else** (found 31 December 2026 in a trace of one computer hero in a seeded game; read in the code, not staged in a test; players can notice). At war, a hero who leads no companies and is fit to duel is ordered to hunt a rival hero he rates beatable (`botHuntTarget`, `bots/movement.ts`): one Encounter order, and Hold for the rest of the season while the chase runs. Nothing stops the same hunt being ordered turn after turn when he doesn't catch his quarry. In the trace he held for turns 15 to 18 with 14 Weak lairs known. Whether a hunt should be given up after a turn without a catch, and for what, is a choice about how the bots play: for a maintainer or a later batch | Not yet assessed | – | Small |  | ⬜ | | |
