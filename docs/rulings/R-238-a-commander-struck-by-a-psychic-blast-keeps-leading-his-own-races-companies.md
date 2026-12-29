# R-238: A commander struck by a Psychic Blast keeps leading his own race's companies

- **Decided:** 2026-12-07, a maintainer
- **Status:** Confirmed
- **Source:** Question 205: now that a commander who falls in the duel keeps leading his own race as if at Druid 1, does one hit by a Psychic Blast lose that? Answer: option 2; the Blast leaves it, as the duel does.
- **Enforced by:** [`battle-magic-takes-effect-at-one-moment-in-both-kinds-of-battle`](../../tests/unit/battle-magic-takes-effect-at-one-moment-in-both-kinds-of-battle.test.ts)

This extends [R-211](R-211-a-commander-slain-in-the-duel-still-leads-his-own-races-companies-freely.md) from the duel
to the Blast. A commander struck by a Psychic Blast before a battle still leads the companies of his own race as if he
had Druid 1, so those that need Druid 1 fight at full strength. What the Blast takes is the rest of his Druid: the
beasts that need more fight short, and their special strikes lose what his Druid added
([R-229](R-229-a-psychic-blast-takes-the-commanders-druid-from-his-beasts-strikes-no-more.md)). Example: the made-up
mage Morwen blasts King Halvard, an Elf, as he storms Fenwatch. His Elven Forest Wardens fight at full strength.
