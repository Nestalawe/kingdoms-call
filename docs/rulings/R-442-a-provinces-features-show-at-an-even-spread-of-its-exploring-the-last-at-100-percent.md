# R-442: A province's features show at an even spread of its exploring, the last at 100%

- **Decided:** 2026-12-19, a maintainer
- **Status:** Confirmed
- **Source:** The backlog's row KD-638, put to a maintainer on 19 December 2026 with the batch's plan: a province explored to 100% can keep its last lair hidden (three lairs show at 34%, 68% and 102%); how are they spread? Answer: option 2, evenly.
- **Enforced by:** [`the-share-of-a-province-an-explore-order-maps`](../../tests/unit/the-share-of-a-province-an-explore-order-maps.test.ts), [`what-each-realm-may-see-of-the-world`](../../tests/unit/what-each-realm-may-see-of-the-world.test.ts)

Feature n of a province's N features shows once the province is explored to 100 × n / N percent, rounded up. So the
last always shows at 100%. The map and the Hunting Rumours ask one rule.

Example: a province with three lairs shows them at 34%, 67% and 100% explored. Before, the third needed 102%, which no
realm can reach.

In the maintainer's words: "5: b"
