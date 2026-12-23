# R-045: Taking holy ground: experience by the conqueror's crown

- **Decided:** 2026-09-24, a maintainer
- **Status:** Confirmed
- **Source:** Recorded in PR #84 (P0-12), from before the game moved to this repository.
- **Enforced by:** [`an-evil-column-casting-down-the-altars-raises-one-company-drawn-by-lot`](../../tests/unit/an-evil-column-casting-down-the-altars-raises-one-company-drawn-by-lot.test.ts)

Capturing a consecrated province breaks its consecration at once. The capturing commander's own units may each rise a quality tier: Undead 100% chance, Evil 50%, every other crown none ("the troops take no pride in the sacrilege").

**Note:** Only the province taken loses its consecration; the realm's holy ground beyond it stays holy ([R-291](R-291-only-the-province-that-changes-hands-loses-its-holiness.md)).

**Note:** B-09f (2026-12-11) replaced the Evil half: an Evil realm's column raises one company, drawn by lot from
those that can rise, one quality tier (Casting down the altars, the maintainer's sheet); the Undead's every unit stays.

**Note:** B-09h (2026-12-13) replaced the Undead half: an Undead realm's column raises one company drawn by lot, as the
Evil's, and the province is desecrated for good
([R-349](R-349-holy-ground-an-undead-realm-takes-is-never-holy-again-and-one-company-rises.md)).
