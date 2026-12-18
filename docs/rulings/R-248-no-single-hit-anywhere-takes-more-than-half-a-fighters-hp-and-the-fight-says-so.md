# R-248: No single hit, anywhere, takes more than half a fighter's HP, and the fight says so

- **Decided:** 2026-12-07, a maintainer
- **Status:** Confirmed
- **Source:** The batch of 7 December 2026, item 4: when the half-HP cap holds a blow back, should a line say why, and does the cap reach the hits outside a personal fight's blows? Answer: option 1, a line without figures; every hit is capped, each round's burn or poison included; the maintainer's answers of 7 December.
- **Enforced by:** [`no-single-hit-anywhere-takes-more-than-half-a-fighters-hp-and-the-fight-says-so`](../../tests/unit/no-single-hit-anywhere-takes-more-than-half-a-fighters-hp-and-the-fight-says-so.test.ts), [`war-orders-called-directly`](../../tests/unit/war-orders-called-directly.test.ts), [`cast-spell-order-called-directly`](../../tests/unit/cast-spell-order-called-directly.test.ts)

No single hit takes more than half the target's maximum HP. This holds for every hit, not only a personal fight's
blows, arrows and spells: a Challenge, Sniper's Mark, Divine Judgment, a spy's beating, reflected harm and thorns, a spell's recoil, and each round's burn or poison. A tighter cap (a Legendary
guardian's 20%, the Hit cap perk, a warding item) still applies first. When the cap holds a hit back, the fight's
narrative says so in words, with no figures, so that a rival never learns the target's maximum HP from it. Example:
"The blow is held back: no single blow can take more than half a fighter's strength."

This supersedes [R-080](R-080-one-blow-cap.md), which capped a personal fight's blows only and gave no line.

**Note:** A lair retreat deals no hit of its own: [R-438](R-438-a-hero-beaten-back-from-a-lair-takes-no-parting-blow.md).
