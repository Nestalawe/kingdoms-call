# R-313: Savage Fury counts for any force of an Evil realm with a Monster, a garrison included

- **Decided:** 2026-12-11, a maintainer
- **Status:** Confirmed
- **Source:** Question 260 (B-09f's plan, 11 December 2026): does a garrison holding a Monster company, with no hero, have Savage Fury when it defends? Answer: yes, any force of an Evil realm with a Monster in it, garrison or host.
- **Enforced by:** [`an-evil-realms-force-with-a-monster-fights-in-savage-fury-harder-attacking`](../../tests/unit/an-evil-realms-force-with-a-monster-fights-in-savage-fury-harder-attacking.test.ts)

Savage Fury: a force of an Evil realm with any Monster company in it fights at ×1.5 attacking and ×1.25 defending,
with no roll. It is one of the side's whole-force factors, multiplied with the battle's others (zeal among them).
It needs no commander: a garrison of the realm with a Monster in it and no hero to lead it has it too.
Example: two Cave Trolls hold Grimholt's Pit of Ashes with no hero; Sir Holt attacks, and they fight at ×1.25.

In the maintainer's words: "yes"

This changes [R-164](R-164-a-garrison-with-no-hero-fights-with-its-realms-rules.md)'s "Fervour needs a
commander" for Savage Fury; skeletal fervour still needs one.
