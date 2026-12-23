# R-010: Skeletal Armies raises more with skill

- **Decided:** 2026-09-20, a maintainer
- **Status:** Confirmed
- **Source:** Recorded in PR #84 (P0-12), from before the game moved to this repository.
- **Enforced by:** [`skill-rises-terror-and-graves`](../../tests/unit/skill-rises-terror-and-graves.test.ts), [`cast-spell-order-called-directly`](../../tests/unit/cast-spell-order-called-directly.test.ts), [`cast-spell-order-in-a-whole-turn`](../../tests/scenario/cast-spell-order-in-a-whole-turn.test.ts)

One successful Skeletal Armies cast raises 1, 2 or 3 units at effective Necromancy 1–2, 3–4 or 5+, never more than the graves hold. A magic item cast by a non-necromancer raises one.
