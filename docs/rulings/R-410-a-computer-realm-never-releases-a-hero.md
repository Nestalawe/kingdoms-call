# R-410: A computer realm never releases a hero, even one it cannot pay

- **Decided:** 2026-12-17, a maintainer
- **Status:** Confirmed
- **Source:** B-50s, a question asked in its session on 17 December 2026: Measured in 48 games, releasing heroes as a last resort lost realms with no company more heroes than not paying them: keep it, release only when the gap is at least half the wages, or never release? Answer: never.
- **Enforced by:** [`the-bots-plan-called-directly`](../../tests/unit/the-bots-plan-called-directly.test.ts), [`the-bots-plan-in-a-whole-turn`](../../tests/scenario/the-bots-plan-in-a-whole-turn.test.ts)

A computer realm never gives the Release order, however little gold it has. When it can't pay, its unpaid heroes leave by
lot at Early Winter, as any realm's do; a Good realm's stay. It replaces [R-409](R-409-a-computer-realm-releases-a-hero-it-cannot-pay-only-as-a-very-last-resort.md). The order
itself is unchanged: a player's realm may still release a hero.

Why: a realm often takes more gold than it can foresee, so a release sends away a hero it could have paid. In 48 seeded
games, over the winters that realms with no company left began (Good realms not counted), they lost 143 heroes in 209
winters when they released some, and 133 in 277 when they released none.

Example: Orla's realm has no companies, owes 40 gold and expects 37. She keeps Sir Aldo and takes the chance that the gold comes in.

In the maintainer's words: "Go with choice 3"
