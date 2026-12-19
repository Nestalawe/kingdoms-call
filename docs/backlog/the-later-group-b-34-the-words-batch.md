# The backlog: Later, B-34, the words players read: the books, the texts and the lines

Part of the [Later](the-later-group-what-serves-a-later-outcome-or-waits.md) group of [the backlog](README.md), in the
same columns ([how to read a row](README.md#how-to-read-a-row)). The known defects B-34 gathers, assessed on 5 December
(a maintainer validated the bands). Each row is a known defect as it was recorded, checked against `main` at `133531b2`
by reading only: whoever works it checks it first, and the pull request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-555 | **Two rows are named Imperial Regalia** (found 2026-11-29 reviewing P1-23z, `src/content/kingdoms-call-data.ts`): both give +10 tax gold, with different tiers and words. `migrateItemTiers` (`engine/items/equipment.ts`) finds a copy's row by name, and its map keeps the last, so since R-152 a true copy dealt from the first row takes the second's words (its tier was already the second's). The power is the same. | Players: One Imperial Regalia shows the other row's words; the power is the same | Phase 1 | Small | – | ⬜ | | B-34's words batch |
| KD-423 | **The rulebook leaves out that a pacified guardian counts half for the Monster-Bane** (found 2026-11-22 scoping B-06, read in the code; the words only). The title's text in content (`kingdoms-call-data.ts` ~11948) says "a pacified guardian counts half", as R-157 rules; the rulebook's table of titles (`kingdoms-call-rules.html` ~1452) says only "Greatest total HP of lair guardians slain". A player whose hero talks lairs down reads that it earns him nothing. It waits for Talk's return, as the comment at Talk's switch says. **Fix:** the book's line says a pacified guardian counts half, with P1-23ai (R-157). | Players: The rulebook hides that talking a lair guardian down counts half toward the Monster-Bane | Phase 1 | Small | – | ⬜ | | B-34's words batch |
