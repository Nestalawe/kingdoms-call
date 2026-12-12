# R-317: Any way an Evil realm's hero slays a hero lays the stack of Terror

- **Decided:** 2026-12-12, a maintainer
- **Status:** Confirmed
- **Source:** Question 266 (B-09f's review, 12 December 2026): does a hero slain outside a fight between two heroes (by an assassin, a Psychic spell, or a thief caught by his victim) lay R-308's stack? Answer: yes, a hero killed by an Evil realm's hero in any way lays it, unless the slayer's realm holds the province.
- **Enforced by:** [`an-evil-heros-slaying-of-a-hero-in-a-challenge-lays-terror-where-he-falls`](../../tests/scenario/an-evil-heros-slaying-of-a-hero-in-a-challenge-lays-terror-where-he-falls.test.ts), [`espionage-orders-called-directly`](../../tests/unit/espionage-orders-called-directly.test.ts)

[R-308](R-308-an-evil-realms-hero-who-slays-a-hero-leaves-a-stack-of-terror-where-he-falls.md)'s stack falls however
an Evil realm's hero slays a hero, not only in a fight between two heroes: an assassin's blade, a Psychic spell, a
caught thief slain by his victim, and every other way the turn names a slayer. Everything else is R-308's. A province
another Evil realm holds takes the stack too ([R-321](R-321-another-evil-realms-province-takes-the-stack-a-slain-hero-lays.md)).
Example: Captain Mord of Grimholt assassinates Sir Holt at Fernwick; Fernwick gains a stack of Grimholt's Terror.

In the maintainer's words: "yes a hero killed by an Evil hero in any way should cause a stack of terror to be laid in the province they died in (unless the province was controlled by the evil hero's realm)"
