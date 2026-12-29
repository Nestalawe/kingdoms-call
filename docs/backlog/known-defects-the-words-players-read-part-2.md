# The backlog: known defects in the words players read, part 2

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row. Part 1: [the words players read](known-defects-the-words-players-read.md).

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-937 | **A guardian's weakness says a school's magic "always takes hold against it", but a cast takes hold 95 times in 100** (found 28 December 2026 rewriting the rulebooks; read in the code, not played; players can notice, words only). About 70 weakness texts in `src/content/kingdoms-call-data.ts` say so, for example "White Magic always takes hold against it". The fight takes a flat 95% (`src/engine/personal-combat/combat-spells-and-guardian-abilities.ts`), and both rulebooks' chapters say 95%. Example: Lady Maren casts Holy Symbol at a wight and it fizzles. **Fix:** "takes hold 95 times in 100" | Not yet assessed | – | Small | – | ⬜ | | |
