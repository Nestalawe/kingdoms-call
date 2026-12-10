# R-283: Holy ground grows from the founding capital only while the realm holds it

- **Decided:** 2026-12-11, a maintainer
- **Status:** Confirmed
- **Source:** Question 232 (B-09d's plan, 11 December 2026): which capital does holy ground grow from, and what happens when the realm loses it? Answer: option 1.
- **Enforced by:** [`the-company-a-call-to-arms-musters-a-blood-offerings-companies-and-a-consecrations-checks`](../../tests/unit/the-company-a-call-to-arms-musters-a-blood-offerings-companies-and-a-consecrations-checks.test.ts), [`the-bots-plan-called-directly`](../../tests/unit/the-bots-plan-called-directly.test.ts)

The capital the chain grows from is the realm's founding capital (the home the turn reads), and only while the realm
holds it. Once it is lost, new holy ground grows only beside holy ground the realm still holds; if it is won back, it
counts again. Example: Varn takes Esterhold's capital; Brother Osric can no longer consecrate the province beside it,
but he can consecrate one beside holy Ashvale.

In the maintainers' words: "Go, as recommended"
