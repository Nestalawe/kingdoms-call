# R-211: A commander slain in the duel still leads his own race's companies freely

- **Decided:** 2026-12-05, a maintainer
- **Status:** Decided, not built
- **Source:** KD-603 (asked in a session on 5 December, after #1018): when a commander falls in the duel before a battle, do the companies of his own race that need Druid fight short? Answer: no; his skills go, but his own race's companies still follow him as if he had Druid 1; the maintainer's answer of 5 December.
- **Enforced by:** no test yet

Any commander leads companies of his own race as if he had at least Druid 1. A commander who falls in the duel before
a battle keeps that rule: only his skills leave the battle ([R-161](R-161-a-commander-slain-before-the-battle-takes-his-skills-out-of-it.md)).
So his own race's companies that need Druid 1 fight at full strength; the beasts that need more Druid fight short, as
R-161 says. Example: King Halvard, a made-up Elf with Druid 3, falls in the duel as he storms Fenwatch. His Elven Forest
Wardens fight at full strength; his Cave Trolls, which needed his Druid, fight short. Today the Forest Wardens fight
20% short too.

**Note:** Decided, not yet built. Left: in both battles the Druid check (`druIdPenaltyMult`) keeps the same-race rule
for a commander who falls in the duel; a unit case each first, and its balance report. The answer names the duel only: a
Psychic Blast also drops the same-race rule today (KD-603), and that case is question 205 in
[the questions file](../questions-for-the-maintainers.md). Both cases set one mark on the commander
(`_druidNegated`), so the build tells a death in the duel apart from a Blast.
