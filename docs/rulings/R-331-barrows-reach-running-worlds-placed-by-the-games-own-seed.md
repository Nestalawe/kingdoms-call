# R-331: Barrows reach running worlds, placed by the game's own seed

- **Decided:** 2026-12-13, a maintainer
- **Status:** Confirmed
- **Source:** Question 281 (B-09h's plan, 13 December 2026): how do barrows reach a running game? Answer: 1, placed in every running world when the change goes live, by the game's own seed, as a new world would place them.
- **Enforced by:** [`barrows-lie-in-a-world-with-an-undead-realm-one-near-its-capital-and-reach-running-games`](../../tests/unit/barrows-lie-in-a-world-with-an-undead-realm-one-near-its-capital-and-reach-running-games.test.ts)

A world with an Undead realm that was made before barrows came in is given them once, when the change goes live, by the same rule that places a new world's ([R-332](R-332-barrows-lie-only-in-a-world-with-an-undead-realm.md) to [R-334](R-334-the-barrow-near-the-undead-capital-lies-one-or-two-hexes-from-it.md)), hidden until found. The save's shape moves from version 3 to version 4, whose upgrade step places them. Its dice come from a stream the world itself seeds (its map's size and its provinces' names), not the turn's, so every copy of one save gains the same barrows. **Builder's reading:** "the game's own seed" is read as that stream, since a save keeps no seed of its own. Example: Grimholt is on turn 14 when the change goes live; a barrow lies hidden at Barrowmere, two hexes from Gravenhold, and Mother Sable finds it by exploring.

**Note:** The upgrade keeps the rule of the day it went live, by lot, though a new world's barrows are now spread out and never side by side: [R-502](R-502-barrows-go-in-a-fifth-of-the-land-spread-out-and-never-side-by-side.md).

In the maintainer's words: "Go, as recommended"
