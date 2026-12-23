# R-014: Orders for a hero you mean to hire, raise or charm

- **Decided:** 2026-09-21, a maintainer
- **Status:** Confirmed
- **Source:** Recorded in PR #84 (P0-12), from before the game moved to this repository.
- **Enforced by:** [`cast-spell-order-called-directly`](../../tests/unit/cast-spell-order-called-directly.test.ts)

Orders and an encounter plan written for a hero you are about to hire, raise or charm take effect only if that hire, raise or charm succeeds, and only from the phase after it lands; his remaining phases default to Defend. When two realms reach for the same wandering hero, initiative decides.
