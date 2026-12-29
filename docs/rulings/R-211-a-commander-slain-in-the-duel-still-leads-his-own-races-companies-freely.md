# R-211: A commander slain in the duel still leads his own race's companies freely

- **Decided:** 2026-12-05, a maintainer
- **Status:** Confirmed
- **Source:** A known defect (asked in a session on 5 December, after #1018): when a commander falls in the duel before a battle, do the companies of his own race that need Druid fight short? Answer: no; his skills go, but his own race's companies still follow him as if he had Druid 1; the maintainer's answer of 5 December.
- **Enforced by:** [`a-commander-slain-in-the-duel-before-a-battle-takes-his-skills-out-of-it`](../../tests/unit/a-commander-slain-in-the-duel-before-a-battle-takes-his-skills-out-of-it.test.ts)

Any commander leads companies of his own race as if he had at least Druid 1. A commander who falls in the duel before
a battle keeps that rule: only his skills leave the battle ([R-161](R-161-a-commander-slain-before-the-battle-takes-his-skills-out-of-it.md)).
So his own race's companies that need Druid 1 fight at full strength; the beasts that need more Druid fight short, as
R-161 says. A Psychic Blast keeps the rule too
([R-238](R-238-a-commander-struck-by-a-psychic-blast-keeps-leading-his-own-races-companies.md)).

Example: King Halvard, a made-up Elf with Druid 3, falls in the duel as he storms Fenwatch. His Elven Forest Wardens
fight at full strength; his Cave Trolls, which needed his Druid, fight short.
