# The backlog: Later, Phase 1's later rows

Part of the [Later](the-later-group-what-serves-a-later-outcome-or-waits.md) group of [the backlog](README.md), in the
same columns ([how to read a row](README.md#how-to-read-a-row)): the rows that close Phase 1 after the rulings and the
known defects, in order.

## Phase 1's later rows

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-339 | **Dead code and empty catches across `src/`** (found 2026-10-20 scoping P1-09, ESLint's non-type-aware rules on the module copy: 351 findings in 87 files, e.g. 203 names never used and 63 empty blocks, mostly `catch(e){}`). Not touched by the switch (move, don't improve): they become warnings with a ratcheted count at P1-09 and leave file by file in P1-10 and P1-16. Since P1-09d the bundler leaves the unreached ones out of the built pages; they stay in `src/`. knip (P1-13's scoping, 2026-10-21, on `7f35eae`) counts **15 unused exports** (e.g. `qualityAdj`, `pctRoll`, `kcRaw`); P1-13a makes them the ratchet's count of unused code, which only falls. | Maintainers: No player effect; unused names and empty catches remain in src/, ratcheted down file by file | Phase 1 | Large | – | ⬜ | | Closes Phase 1's "no unused code" criterion; mechanical, so first |
| KD-290 | **No row owns the engine side's 225 ESLint suppressions** (found 2026-11-10 scoping P1-16; a plan gap). P1-13's Decision 13 wants 0 suppressions in the engine side's folders before Phase 1's exit, and P1-10b's rows are built, but 225 remain on `e8d6ed6` (`no-unnecessary-condition` 51, `prefer-nullish-coalescing` 51, `prefer-optional-chain` 38, `no-unused-vars` 27; `eslint --fix` clears 35). Fix: a slice of its own (value changes, tier 1 against the matrix), then `eslint-suppressions.json` deleted. | Maintainers: 216 lint exceptions in the engine hide code quality findings; no play change | Phase 1 | Medium | – | ⬜ | | Closes Phase 1's "no ESLint suppression on the engine side" criterion |
| P1-20 | State reshapes that earn their place: items get ids first | Maintainers: an item can be named in a rule or a test by its id; closes a Phase 1 criterion | Phase 1 | Medium | – | ⬜ | | |
| P1-24 | Long, descriptive names: a glossary a maintainer agrees, then the renames, one area a pull request (saved-state, content and database names left out). | Maintainers: names say what the code does; closes a Phase 1 criterion | Phase 1 | Large | – | ⬜ | | |
| B-11 | #218's balance comment, which quotes the first lines whose filing changed, is hidden on GitHub (a maintainer's answer of 18 December). No newer comment quotes a line. Waits for a maintainer to hide it: an agent changes nothing on GitHub but its own pull requests | Maintainers: an old comment out of view; tidying | Phase 1 | Small | – | ⏸ | | |
