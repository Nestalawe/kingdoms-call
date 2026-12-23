# R-061: A realm that has conceded

- **Decided:** 2026-09-27, a maintainer
- **Status:** Confirmed
- **Source:** Recorded in PR #84 (P0-12), from before the game moved to this repository.
- **Enforced by:** [`when-every-rival-but-one-concedes-the-reckoning-is-called-and-the-last-crown-wins`](../../tests/unit/when-every-rival-but-one-concedes-the-reckoning-is-called-and-the-last-crown-wins.test.ts), [`the-player-portals-diplomacy-card-shows-a-conceded-realm-and-an-extinguished-one`](../../tests/page/the-player-portals-diplomacy-card-shows-a-conceded-realm-and-an-extinguished-one.test.ts)

A conceded or eliminated realm shows as such on the Diplomacy card, with no Treat or Declare controls. When every rival but one has conceded, the Reckoning is called at once: the last realm standing wins and every realm's Legacy is set down.

**Note:** War may be declared on a conceded realm, and its card offers it: [R-443](R-443-war-may-be-declared-on-a-realm-that-has-conceded-and-nothing-else.md).
