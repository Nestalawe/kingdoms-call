# R-213: An Undead realm never rolls zeal, and War Chants gives it none

- **Decided:** 2026-12-05, a maintainer
- **Status:** Confirmed
- **Source:** a known defect found by B-01c (asked in a session on 5 December, after #1018): an Orcish realm of the Undead creed that holds War Chants rolls zeal when it attacks, though R-030 says an Undead realm never does: which gives way? Answer: the creed's "never" holds, and War Chants gives an Undead realm nothing; the maintainer's answer of 5 December.
- **Enforced by:** [`the-sides-of-a-battle-between-heroes-in-the-lines-no-matrix-game-reaches`](../../tests/unit/the-sides-of-a-battle-between-heroes-in-the-lines-no-matrix-game-reaches.test.ts), [`the-rule-registry-holds-each-effect-once-in-the-order-of-its-stage`](../../tests/unit/the-rule-registry-holds-each-effect-once-in-the-order-of-its-stage.test.ts)

No realm of the Undead creed rolls zeal ([R-030](R-030-fervour.md)), whatever its discoveries add to a side's zeal. War
Chants, the Orcish Heritage discovery that adds to the zeal of an attacking host, gives an Undead realm nothing; every
other creed's hosts keep its share. Example: the made-up Orcish Undead realm of Grimholt holds War Chants. Its hero
Skarn leads Orc Berserkers against a rival's column, and his host never fights at the zeal's lift.

**Note:** Built in B-09g (item 1): the Undead zeal row says its realm's discoveries add no zeal, and both battles read it; War Chants' text says so.
