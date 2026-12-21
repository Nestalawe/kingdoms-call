# R-069: A fighter who steps into range strikes in the same action

- **Decided:** 2026-09-27, a maintainer
- **Status:** Confirmed
- **Source:** DEV_LOG v2026.09.27-2339 §319 (item 7)
- **Enforced by:** [`a-fighter-who-steps-into-range-strikes-in-the-same-action`](../../tests/unit/a-fighter-who-steps-into-range-strikes-in-the-same-action.test.ts), [`fuzz-personal-combat`](../../tests/unit/fuzz-personal-combat.test.ts)

In personal combat, a fighter who advances (from spell range towards melee) attacks in the same action if the new range allows: a melee blow, or a snap shot at bow range. Guardians gain it as characters do.
