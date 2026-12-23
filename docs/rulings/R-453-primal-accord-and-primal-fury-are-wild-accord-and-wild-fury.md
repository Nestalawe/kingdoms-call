# R-453: Primal Accord and Primal Fury are Wild Accord and Wild Fury

- **Decided:** 2026-12-19, a maintainer
- **Status:** Confirmed
- **Source:** A question (asked in a session on 19 December 2026, P1-23ab's question 5): R-038 keeps "primal" out of what players read, but two discoveries are named Primal Accord and Primal Fury and nine texts say "primal"; what are the new names? Answer: Wild Accord and Wild Fury, the other texts reworded, and a test for R-038; the maintainer's answer of 19 December ("Go, as recommended").
- **Enforced by:** [`no-text-players-read-says-primal`](../../tests/static/no-text-players-read-says-primal.test.ts), [`the-loremasters-board-names-a-rivals-discovery-by-the-name-the-catalogue-gives-it`](../../tests/unit/the-loremasters-board-names-a-rivals-discovery-by-the-name-the-catalogue-gives-it.test.ts), and the case "a secret copied from a rival crown's archives takes the name the catalogue gives it now" of [`espionage-orders-called-directly`](../../tests/unit/espionage-orders-called-directly.test.ts)

The Special discovery once named Primal Accord is **Wild Accord**, and the Druidic creed's discovery once named Primal
Fury is **Wild Fury**; their effects are unchanged. No other name, description, lore or flavour players read says
"primal": the discoveries that reach a realm's own soldiers say "no Creatures, Monsters or fleets", the Beastcaller's
Warhorn and the Totem of the Thunderhead speak of "Creature, Monster and special armies", and Elemental Summon is "as
strong as a powerful Creature or Monster". Internal identifiers keep the word (R-038).

A realm that already holds one of the two discoveries reads its new name at once: the report, the Loremaster's board
and a spy's copy of a rival's secret read a discovery's name by its id. A copy of the Warhorn or the Totem already in a save keeps the words it was found with until its row's words
reach it. The save's shape doesn't change.

Example: Sir Aldric's Druidic realm finds Wild Fury: "Your forces are 30% more likely to be seized by fanatical zeal in
battle when Creature armies march with them."

In the maintainer's words: "Go, as recommended"
