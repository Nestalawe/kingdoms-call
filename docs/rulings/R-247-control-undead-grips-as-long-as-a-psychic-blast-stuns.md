# R-247: Control Undead grips as long as a Psychic Blast stuns

- **Decided:** 2026-12-07, a maintainer
- **Status:** Confirmed
- **Source:** The batch of 7 December 2026, item 3: should Control Undead last as many rounds as Psychic Blast stuns, and does it double against a weakness as the Blast does? Answer: option 2, Psychic Blast's scale, doubled against a guardian weak to Necromancy; the maintainer's answer of 7 December.
- **Enforced by:** [`control-undead-grips-as-long-as-a-psychic-blast-stuns`](../../tests/unit/control-undead-grips-as-long-as-a-psychic-blast-stuns.test.ts), [`the-spell-texts-say-what-personal-combat-does`](../../tests/static/the-spell-texts-say-what-personal-combat-does.test.ts)

In a personal fight, Control Undead holds an undead foe helpless for 1 round, and 1 more for each 2 levels of
Necromancy (counted to 5): 1 round at Necromancy 1, 2 at 2 and 3, 3 at 4 and 5. Against a guardian weak to
Necromancy the rounds are doubled, as Psychic Blast's are against one weak to Psychic. The Dreamstone's extra round
stays Psychic Blast's alone. At Necromancy 3 to 5 this is shorter than before (5 rounds at the most, now 3). Example:
a Necromancy 4 hero grips a Bone Colossus for 3 rounds, or 6 if it is weak to Necromancy.
