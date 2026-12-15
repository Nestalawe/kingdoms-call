# R-397: A realm's home province can't be bought

- **Decided:** 2026-12-15, a maintainer
- **Status:** Confirmed
- **Source:** Question 346 (B-09l's plan, 15 December 2026): May a capital be bought? Answer: option 1.
- **Enforced by:** [`trade-pact-a-neutral-hero-buys-another-realms-humanoid-province-none-of-its-companies-hold`](../../tests/unit/trade-pact-a-neutral-hero-buys-another-realms-humanoid-province-none-of-its-companies-hold.test.ts)

A Trade Pact can't buy another realm's home province (its capital), even when no company of that realm stands in it.

Example: a Brackmoor hero stands in Hollowmere's empty capital; his Trade Pact is refused with a line.

In the maintainer's words: "Go, as recommended, otherwise with these choices: 344: 3, 345: 2, 350: 2, 351: 2, 353: 2"
