# R-061: A realm that has conceded

- **Decided:** 2026-09-27, a maintainer
- **Status:** Confirmed
- **Source:** Recorded in PR #84 (P0-12), from before the game moved to this repository.
- **Enforced by:** [`when-every-rival-but-one-concedes-the-reckoning-is-called-and-the-last-crown-wins`](../../tests/unit/when-every-rival-but-one-concedes-the-reckoning-is-called-and-the-last-crown-wins.test.ts), [`the-player-portals-diplomacy-card-shows-a-conceded-realm-and-an-extinguished-one`](../../tests/unit/the-player-portals-diplomacy-card-shows-a-conceded-realm-and-an-extinguished-one.test.ts)

A conceded or eliminated realm shows as such on the Diplomacy card, with no Treat or Declare controls. When every rival but one has conceded, the Reckoning is called at once: the last realm standing wins and every realm's Legacy is set down.

**Note:** What becomes of its land, heroes and units: [R-576](R-576-a-realm-that-concedes-leaves-the-world-before-any-hero-moves-and-its-land-is-neutral-again.md). Since it then holds nothing, a game that its concession decides ends by concession, never by elimination.
