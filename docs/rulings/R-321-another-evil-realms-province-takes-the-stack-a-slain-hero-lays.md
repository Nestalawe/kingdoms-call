# R-321: Another Evil realm's province takes the stack a slain hero lays

- **Decided:** 2026-12-12, a maintainer
- **Status:** Confirmed
- **Source:** Question 270 (B-09f's review, 12 December 2026): does an Evil realm's hero who slays a hero in another Evil realm's province lay Terror there? Answer: yes, Evil realms are touched by each other's Terror in every way.
- **Enforced by:** [`espionage-orders-called-directly`](../../tests/unit/espionage-orders-called-directly.test.ts)

The stack a slain hero lays ([R-308](R-308-an-evil-realms-hero-who-slays-a-hero-leaves-a-stack-of-terror-where-he-falls.md),
[R-317](R-317-any-way-an-evil-realms-hero-slays-a-hero-lays-the-stack.md)) is spared only on the slayer's own realm's
provinces. A province another Evil realm holds takes it, as it takes the Terror of a battle, Spread Dread and the
Tribute of Fear: an Evil realm is never shielded from another Evil realm's Terror.
Example: Captain Mord of Grimholt slays Sir Holt in Brackmoor, held by another Evil realm; Brackmoor gains a stack of
Grimholt's Terror.

In the maintainer's words: "yes Evil realms can be affected by terror from different Evil realms in all ways"
