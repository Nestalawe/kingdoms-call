# R-349: Holy ground an Undead realm takes is never holy again, and one company rises

- **Decided:** 2026-12-13, a maintainer
- **Status:** Confirmed
- **Source:** Question 299 (B-09h's plan, 13 December 2026): Desecrate: does a desecrated province stay out of reach (no capture)? Answer: "no, it only means the province can't be consecrated, it can still be captured".
- **Enforced by:** [`desecrate-holy-ground-an-undead-realm-takes-is-never-holy-again-and-one-company-rises`](../../tests/unit/desecrate-holy-ground-an-undead-realm-takes-is-never-holy-again-and-one-company-rises.test.ts)

A consecrated province an Undead realm takes loses its holiness and can never be consecrated again, by any route: the
Consecrate order and a crusade's conquest both pass it by, whoever holds it. It may be captured as any other province.
One living company of the host that took it, drawn by lot from those that can rise (never a skeletal or an Elite one),
rises a tier; none if all are skeletal. This replaces the Undead half of
[R-045](R-045-consecration-capture-experience.md).
Builder's reading: the province is desecrated whenever an Undead realm takes it while consecrated, with or without a
host; the company rises only when a hero's host takes it.
Example: Captain Vesk's host of two living and two skeletal companies takes Esterhold's holy Ashvale: one living company
rises a tier, and when Esterhold wins Ashvale back on crusade it stays ordinary ground.

In the maintainer's words: "no, it only means the province can't be consecrated, it can still be captured"
