# R-307: A province's Terror goes when it changes hands

- **Decided:** 2026-12-11, a maintainer
- **Status:** Confirmed
- **Source:** Question 255 (B-09f's plan, 11 December 2026): when an Evil host captures a province, does its own new Terror land there? Answer: no: the Terror in a province disappears when an Evil realm captures it.
- **Enforced by:** [`terror-lasts-weakens-only-its-realms-attacks-and-goes-when-its-province-changes-hands`](../../tests/unit/terror-lasts-weakens-only-its-realms-attacks-and-goes-when-its-province-changes-hands.test.ts)

Every stack of Terror in a province goes whenever the province changes hands, an Evil realm's capture included. A
battle an Evil realm wins lays no Terror on a province it holds: the province it has just taken holds none, and its
neighbours still gain theirs. The builder's reading, confirmed: a win in defence lays none on the Evil realm's own province either,
only on the neighbours it doesn't hold. Example: Grimholt takes Fernwick; Fernwick shows no Terror, and each neighbour
Grimholt doesn't hold gains a stack.

In the maintainer's words: "No, the terror stacks in a province disappear when Evil captures the province"

The builder's reading was confirmed on 12 December 2026, in the maintainer's words: "I confirm your take on R-310 is correct and so are the other readings from your agent".
