# The backlog: known defects in the battles

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-980 | **A spectral double's fighting copy can outlive its battle, and the turn then does not run** (found 31 December 2026 in a seeded game of computer realms; not staged in a test; players can notice). Phantasmal Armies and Phantom Host give a host spectral doubles; a battle adds a fighting copy of each at its start (`injectPhantoms`, `src/engine/world/map-helpers.ts`) and removes it at its end (`clearPhantomCopies`). In one game a copy was still in a hero's host when the turn was saved, so the save's check refused the turn: "The saved game holds 1 thing this build of Kingdoms Call doesn't know … characters.12.armies.15: a field this build doesn't know, _phantomOf." Which battle leaves the copy behind is not found. Example: Lady Wren's host fights with two spectral doubles; one stays in her host after the battle, and the next turn does not run. **To replay:** set the bots' weight `theUnitsAKingLeadsFromWhichASecondHostIsRaised` to 4 and run `npm run balance -- --only bots-02 --out <a file>` (seed 1002): it stops at turn 23. The weight only changes which battles that game has; with today's weights every game of the balance matrix plays through | Not yet assessed | – | Small | ✓ | ⬜ | | |
