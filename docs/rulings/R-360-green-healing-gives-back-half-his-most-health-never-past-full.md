# R-360: Green healing gives back half his most health, never past full

- **Decided:** 2026-12-14, a maintainer
- **Status:** Confirmed
- **Source:** Question 309 (B-09i's plan, 14 December 2026): Green healing: how much? Answer: (1) he regains half his most health, never past full.
- **Enforced by:** [`green-healing-a-druidic-hero-regains-half-his-most-health-in-forest-and-jungle`](../../tests/unit/green-healing-a-druidic-hero-regains-half-his-most-health-in-forest-and-jungle.test.ts)

At the turn's end, each hero of a Druidic realm who stands in a forest or jungle province regains half his most hit
points, rounded up, never past full. It adds to any other healing that turn, a Rest included.

Example: Warden Fenn, 40 HP at most, ends the turn in Greywood at 10 HP: he has 30. At 35 HP he has 40.

In the maintainer's words: "Go with all your recommendations"
