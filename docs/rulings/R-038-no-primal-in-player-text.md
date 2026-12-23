# R-038: "Primal" is not a word players read

- **Decided:** 2026-09-23, a maintainer
- **Status:** Confirmed
- **Source:** Recorded in PR #84 (P0-12), from before the game moved to this repository.
- **Enforced by:** [`no-text-players-read-says-primal`](../../tests/static/no-text-players-read-says-primal.test.ts)

Player-facing text (rulebooks, portal help, battle lines, exports) says "Creature" or "Monster", never "Primal". Internal identifiers keep it.
