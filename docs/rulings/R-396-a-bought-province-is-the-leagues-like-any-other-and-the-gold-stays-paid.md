# R-396: A bought province is the League's like any other, and the gold stays paid

- **Decided:** 2026-12-15, a maintainer
- **Status:** Confirmed
- **Source:** Question 345 (B-09l's plan, 15 December 2026): Another realm marches into the bought province later that turn? Answer: option 2.
- **Enforced by:** [`trade-pact-a-neutral-hero-buys-another-realms-humanoid-province-none-of-its-companies-hold`](../../tests/unit/trade-pact-a-neutral-hero-buys-another-realms-humanoid-province-none-of-its-companies-hold.test.ts)

A province the League buys with a Trade Pact is the League's like any province it holds. A realm takes it back only as a march takes any League province: by entering it empty while at war with the League. Nothing special happens for the rest of the turn. The gold stays paid. The seller's half of the price rounds down; the League pays the full price.

Example: Brackmoor buys a tax-5 province of Hollowmere's for 15g; Hollowmere receives 7g. If Hollowmere is at war with Brackmoor and its host marches into the empty province later that turn, it takes it back as it would any Brackmoor province, and neither realm gets gold back.

In the maintainer's words: "Go, as recommended, otherwise with these choices: 344: 3, 345: 2, 350: 2, 351: 2, 353: 2"
