# R-218: A province spell with no province picked aims at the caster's own

- **Decided:** 2026-12-05, a maintainer
- **Status:** Confirmed
- **Source:** A known defect's row (asked in a session on 5 December, after #1018): a spell aimed at a province, cast with no province picked, is aimed at the map's first province: should it find the caster's own province, or should the order form refuse it? Answer: the spell finds the province its caster stands in; the maintainer's answer of 5 December.
- **Enforced by:** [`cast-spell-order-called-directly`](../../tests/unit/cast-spell-order-called-directly.test.ts)

A Cast Spell order for a spell aimed at a province, sent with no province picked, aims the spell at the province
where its caster stands. A province picked is aimed at as today, the map's first province included. Example: Brann,
a made-up mage, casts Bless Province and picks no province; the spell blesses the province he stands in. Today it is
aimed at the map's first province: refused as beyond his reach, or worked there if it borders him.

**Note:** Built on 19 December 2026.