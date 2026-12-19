# R-458: Every true copy of a catalogue row takes its row's words at the turn's start

- **Decided:** 2026-12-19, a maintainer
- **Status:** Confirmed
- **Source:** Batch 5's question 1: an item found before its row's words were mended keeps the words it was rolled with, unless an earlier ruling listed its power. Should every copy take its row's words? Answer: yes, at each turn's start every true copy takes its row's words, found by name; its power is never touched; one rule replaces the per-ruling lists for the words. The maintainer's answer of 19 December 2026.
- **Enforced by:** [`every-true-copy-of-a-catalogue-row-takes-its-rows-words-at-the-turns-start`](../../tests/unit/every-true-copy-of-a-catalogue-row-takes-its-rows-words-at-the-turns-start.test.ts)

At the start of every turn, every item in play (a hero's items, a lair's hoard, a realm's vault) is found by its name in
the catalogue. If its power is its row's (a true copy), it takes the row's description and lore. Its power changes only
where an earlier ruling lists it ([R-153](R-153-two-second-wind-items-shrug-off-a-killing-blow-and-four-say-the-30-percent.md)
and the rulings beside it). An item with another item's power under a look-alike name keeps its own words. Example: a
Blade of Fury Lady Wren's hero found in October reads the words its row has today from the next turn on.
