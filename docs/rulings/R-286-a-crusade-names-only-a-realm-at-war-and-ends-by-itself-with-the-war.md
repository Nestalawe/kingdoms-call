# R-286: A crusade names only a realm at war, and ends by itself with the war

- **Decided:** 2026-12-11, a maintainer
- **Status:** Confirmed
- **Source:** Question 235 (B-09d's plan, 11 December 2026): which realms may a crusade name, and when does it end without an End Crusade? Answer: option 1.
- **Enforced by:** [`proclaim-crusade-and-end-crusade-a-divine-kings-orders-and-their-price-at-early-winter`](../../tests/unit/proclaim-crusade-and-end-crusade-a-divine-kings-orders-and-their-price-at-early-winter.test.ts)

Proclaim Crusade names only a realm the Divine realm is at war with; any other is refused, with a line. The crusade's
factor counts only while the two are at war. A crusade ends by itself, with a line and no price, when the two make
peace or ally, or when the foe has no realm left: at the next Early Winter, where its price would be paid. Example:
Esterhold crusades against the Iron March; in Summer they make peace, and at Early Winter the crusade ends, unpaid.

In the maintainers' words: "Go, as recommended"
