# R-218: A province spell with no province picked aims at the caster's own

- **Decided:** 2026-12-05, a maintainer
- **Status:** Decided, not built
- **Source:** KD-547 (asked in a session on 5 December, after #1018): a spell aimed at a province, cast with no province picked, is aimed at the map's first province: should it find the caster's own province, or should the order form refuse it? Answer: the spell finds the province its caster stands in; the maintainer's answer of 5 December.
- **Enforced by:** no test yet

A Cast Spell order for a spell aimed at a province, sent with no province picked, aims the spell at the province
where its caster stands. A province picked is aimed at as today, the map's first province included. Example: Brann,
a made-up mage, casts Bless Province and picks no province; the spell blesses the province he stands in. Today it is
aimed at the map's first province: refused as beyond his reach, or worked there if it borders him.

**Note:** Decided, not yet built. Left: the Cast Spell order (`resolveCastSpellOrder`) reads an empty province as the
caster's own; a staged case red first, with a case that a picked province 0 still finds province 0, and its balance
report.
