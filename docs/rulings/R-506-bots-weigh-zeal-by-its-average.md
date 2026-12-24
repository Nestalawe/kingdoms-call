# R-506: Computer realms weigh zeal by its average

- **Decided:** 2026-12-24, a maintainer
- **Status:** Decided, not built
- **Source:** Question 2 (B-33's plan, 24 December 2026): should the computer realms weigh zeal when they size up a battle? Answer: 1, by its expected value (its chance times its factor).
- **Enforced by:** no test yet

When a computer realm sizes up a battle, it counts zeal as it counts the other rolls: a side's strength is multiplied by
what zeal adds on average, the side's chance of zeal times the extra strength zeal gives. Today the estimate leaves zeal
out (KD-465), so a Divine realm's host can be stronger than the computer realm thinks.

Example: a Divine host with a 10% chance of zeal, and zeal's ×1.30, counts at ×1.03 in the computer realm's estimate
(1 + 0.10 × 0.30).

**Note:** Decided, not yet built. Building it is KD-465.

In the maintainer's words: "go as recommended"
