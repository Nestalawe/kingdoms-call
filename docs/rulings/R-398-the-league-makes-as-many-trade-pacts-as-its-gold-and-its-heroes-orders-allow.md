# R-398: The League makes as many Trade Pacts as its gold and its heroes' orders allow

- **Decided:** 2026-12-15, a maintainer
- **Status:** Confirmed
- **Source:** Question 347 (B-09l's plan, 15 December 2026): How many Trade Pacts a turn? Answer: option 1.
- **Enforced by:** [`trade-pact-a-neutral-hero-buys-the-unclaimed-humanoid-province-he-stands-in`](../../tests/unit/trade-pact-a-neutral-hero-buys-the-unclaimed-humanoid-province-he-stands-in.test.ts)

A Neutral realm may make any number of Trade Pacts in a turn. The only limits are its gold and each hero's one order a phase.

Example: Brackmoor has 30g and two heroes in two unclaimed provinces; both may buy in the same phase, and one may buy again in a later phase.

In the maintainer's words: "Go, as recommended, otherwise with these choices: 344: 3, 345: 2, 350: 2, 351: 2, 353: 2"
