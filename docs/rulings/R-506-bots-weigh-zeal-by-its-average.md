# R-506: Computer realms weigh zeal by its average

- **Decided:** 2026-12-24, a maintainer
- **Status:** Confirmed
- **Source:** Question 2 (B-33's plan, 24 December 2026): should the computer realms weigh zeal when they size up a battle? Answer: 1, by its expected value (its chance times its factor).
- **Enforced by:** [`the-bots-battle-estimate-reads-the-battles-rows-and-weighs-its-own-tuning-as-weights-of-kind-battle-strength`](../../tests/unit/the-bots-battle-estimate-reads-the-battles-rows-and-weighs-its-own-tuning-as-weights-of-kind-battle-strength.test.ts)

When a computer realm sizes up a battle, it counts zeal as it counts the other rolls: a side's strength is multiplied by
what zeal adds on average, the side's chance of zeal times the extra strength zeal gives. Only a side that belongs to a
realm has a chance of zeal, and the chance is never counted above 1.

Example: a Divine host with a 10% chance of zeal, and zeal's ×1.30, counts at ×1.03 in the computer realm's estimate
(1 + 0.10 × 0.30).

**Note:** every creed's own chance of zeal is 0 today, so the example's 10% is an illustration; a realm with Sacred
Oaths (15%) counts its hosts at ×1.045.

In the maintainer's words: "go as recommended"
