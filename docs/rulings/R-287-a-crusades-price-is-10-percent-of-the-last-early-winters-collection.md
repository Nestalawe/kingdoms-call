# R-287: A crusade's price is 10% of the last Early Winter's collection

- **Decided:** 2026-12-11, a maintainer
- **Status:** Confirmed
- **Source:** Question 236 (B-09d's plan, 11 December 2026): 10% of which income, when is it paid, and what if the treasury can't pay? Answer: option 1.
- **Enforced by:** [`proclaim-crusade-and-end-crusade-a-divine-kings-orders-and-their-price-at-early-winter`](../../tests/unit/proclaim-crusade-and-end-crusade-a-divine-kings-orders-and-their-price-at-early-winter.test.ts)

A crusade costs 10% of the gold the realm collected at its last Early Winter (its taxes and other income, before
wages), rounded up, for each crusade. It is paid when the king proclaims it, and at each Early Winter after, once that
winter's collection is in: the price then is 10% of that collection. A crusade proclaimed this turn is not paid for
again at this turn's Early Winter. A proclaim the treasury can't pay is refused; at Early Winter a crusade the
treasury can't pay ends, with a line. A realm that has collected nothing yet pays nothing. Example: Esterhold
collected 47g at its last Early Winter, so a crusade costs it 5g now; next winter it collects 52g and pays 6g.

In the maintainers' words: "Go, as recommended"
