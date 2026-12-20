# R-482: Oratory and Phantasmal Armies reach an allied realm's hero in the province

- **Decided:** 2026-12-21, a maintainer
- **Status:** Confirmed
- **Source:** Question 407: Oratory and Phantasmal Armies say "you or an allied hero in your province", but they work only on a hero of your own realm; which is right? Answer: option 1, the words: both reach an ally's hero.
- **Enforced by:** [`cast-spell-order-called-directly`](../../tests/unit/cast-spell-order-called-directly.test.ts), [`spells-the-order-form-offers-and-where-their-marks-must-stand`](../../tests/unit/spells-the-order-form-offers-and-where-their-marks-must-stand.test.ts), [`the-player-pages-titles-card-reckoning-and-spell-targets-on-the-values-handed-them`](../../tests/unit/the-player-pages-titles-card-reckoning-and-spell-targets-on-the-values-handed-them.test.ts)

Oratory and Phantasmal Armies may be cast on the caster, or on a hero of his realm or of an allied realm who stands in
his province (his companions, R-268), as Invisibility may (R-480). A cast on an ally's hero is a friend's spell: no
Vanish, Veil or Cloak on him turns it aside. His realm is told who stirred his troops or doubled his host. Oratory
aimed at a hero of any other realm, or a wanderer, is refused; Phantasmal Armies aimed at one falls on the caster
himself, as before. The order form lists the allies' heroes beside the caster for both.

Example: Brother Aldric, an orator of Fernmoor, stands with Sir Bram of the allied realm of Highmoor. His Oratory lifts
Sir Bram's host one quality level, and Highmoor reads that it was Aldric of Fernmoor who did it.

In the maintainer's words: "407: 1"
