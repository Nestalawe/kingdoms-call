# R-220: The Noble Griffons and the Galleon Fleet are Human for the recruiting discoveries

- **Decided:** 2026-12-05, a maintainer
- **Status:** Decided, not built
- **Source:** KD-407 (asked in a session on 5 December, after #1018): the table of each unit's race leaves out the Noble Griffons and the Galleon Fleet, so a Human discovery that lowers a race's recruiting price or raises its recruits' quality may pass them by: do they belong? Answer: yes, those discoveries count both as Human units; the maintainer's answer of 5 December.
- **Enforced by:** no test yet

The Noble Griffons, the Human flyer, and the Galleon Fleet, the Human fleet, are Human units wherever a discovery asks
a unit's race by its kind, as every other race's flyer and fleet already is for its own race. So a discovery that
lowers the Human recruiting price or raises Human recruits' quality reaches them too. Example: an Elven realm's
discovery that cuts the Elven recruiting price counts the Elven flyer and fleet among its units; a Human discovery of
that kind counts Lady Wren's made-up Noble Griffons and Galleon Fleet the same way. Today it may pass both by.

**Note:** Decided, not yet built. Left: the table of each unit's race
(`THE_RACE_OF_EACH_UNIT_TYPE_OF_THE_FOUR_RACES`, in `src/content/kingdoms-call-data.ts`) names both as Human; the
content test's known gaps lose them; a unit case first, and its balance report.
