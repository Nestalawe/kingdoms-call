# R-220: The Noble Griffons and the Galleon Fleet are Human for the recruiting discoveries

- **Decided:** 2026-12-05, a maintainer
- **Status:** Confirmed
- **Source:** A known defect's row (asked in a session on 5 December, after #1018): the table of each unit's race leaves out the Noble Griffons and the Galleon Fleet, so a Human discovery that lowers a race's recruiting price or raises its recruits' quality may pass them by: do they belong? Answer: yes, those discoveries count both as Human units; the maintainer's answer of 5 December.
- **Enforced by:** [`the-racial-flyers-are-humanoid-to-the-discoveries-the-druid-ladder-holds-and-orc-war-spoils-halve-wages`](../../tests/unit/the-racial-flyers-are-humanoid-to-the-discoveries-the-druid-ladder-holds-and-orc-war-spoils-halve-wages.test.ts), [`every-unit-order-and-effect-the-content-names-is-in-every-table-that-must-list-it`](../../tests/static/every-unit-order-and-effect-the-content-names-is-in-every-table-that-must-list-it.test.ts)

The Noble Griffons, the Human flyer, and the Galleon Fleet, the Human fleet, are Human units wherever a discovery asks
a unit's race by its kind, as every other race's flyer and fleet already is for its own race. So a discovery that
lowers the Human recruiting price or raises Human recruits' quality reaches them too. Example: an Elven realm's
discovery that cuts the Elven recruiting price counts the Elven flyer and fleet among its units; a Human discovery of
that kind counts Lady Wren's made-up Noble Griffons and Galleon Fleet the same way. Today it may pass both by.

**Note:** Built on 19 December 2026. No discovery asks a Human unit its race by its kind today, so nothing changes in play.