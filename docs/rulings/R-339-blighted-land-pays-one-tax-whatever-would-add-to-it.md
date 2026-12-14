# R-339: Blighted land pays 1 tax, whatever would add to it

- **Decided:** 2026-12-13, a maintainer
- **Status:** Confirmed
- **Source:** Question 290 (B-09h's plan, 13 December 2026): what does blighted land pay? Answer: 1, 1 tax to whoever holds it, whatever would add to it.
- **Enforced by:** [`blighted-land-pays-one-tax-to-whoever-holds-it`](../../tests/unit/blighted-land-pays-one-tax-to-whoever-holds-it.test.ts)

A blighted province pays its holder 1 tax a turn, whoever holds it, after every mark, discovery and Wonder that would
add to or take from its tax. The realm's own bonuses on its whole income (Neutral's Markets, Taxation Records) still count
that 1. The report's forecast and the computer realms' reckoning of their income count it the same way. Example: Varn
retakes Varn's Ford, taxed 6, which Grimholt blighted: it pays Varn 1.

In the maintainer's words: "Go, as recommended"
