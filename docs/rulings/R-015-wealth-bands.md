# R-015: Wealth bands, and no land province below tax 2

- **Decided:** 2026-09-21, a maintainer
- **Status:** Confirmed
- **Source:** Recorded in PR #84 (P0-12), from before the game moved to this repository.
- **Enforced by:** [`no-land-province-of-a-new-world-can-be-worth-less-than-2-in-tax`](../../tests/unit/no-land-province-of-a-new-world-can-be-worth-less-than-2-in-tax.test.ts) (the least of 2), [`every-new-world-keeps-the-promises-of-r-018-for-each-home-king-hero-lair-and-neutral-garrison`](../../tests/unit/every-new-world-keeps-the-promises-of-r-018-for-each-home-king-hero-lair-and-neutral-garrison.test.ts) (the garrisons' sizes)

Provinces read Poor at tax 2–3, Prosperous at 4–6 and Rich at 7–10. No land province is ever worth less than 2. Neutral defenders follow the same bands, so a tax-3 province holds 1–2 neutral defenders.

**Open:** Open-water sea stays at tax 1 (an agent's reading of the rule, never confirmed). Say if the sea should follow the "never below 2" rule too.
