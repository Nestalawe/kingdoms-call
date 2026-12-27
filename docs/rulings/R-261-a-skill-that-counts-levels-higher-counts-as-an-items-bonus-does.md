# R-261: A skill that counts levels higher counts as an item's bonus does

- **Decided:** 2026-12-08, a maintainer
- **Status:** Confirmed
- **Source:** Building B-09b, 8 December 2026, question 210: how far does a skill that "counts N levels higher" reach, and does it give mastery? Answer: option 1, as recommended.
- **Enforced by:** [`the-level-a-heros-skill-counts-at-and-his-items-each-name-once`](../../tests/unit/the-level-a-heros-skill-counts-at-and-his-items-each-name-once.test.ts), [`a-hero-serving-a-good-realm-counts-his-tactical-one-level-higher`](../../tests/unit/a-hero-serving-a-good-realm-counts-his-tactical-one-level-higher.test.ts)

When a rule makes a hero's skill count some levels higher, the levels add to the level the skill counts at the way an
item's bonus does, within today's ceilings: Melee, Archery and the five magic schools up to 9; Tactical, Sage and the
other skills up to 5; Druid as it counts today. They never raise his trained level, so no mastery perk or mastery
order comes of them: those read the trained level. Every rule that reads the skill sees the higher level: battles,
duels, lairs, a spell's cast chance, research, the character card and the order form. Example: Lady Wren's realm is
Good. Her general with Tactical 2 commands at Tactical 3; her general with Tactical 5 still commands at 5, and stays a
Tactical 5 hero for any mastery.

In the maintainer's words: "Yes build with your recommended answers"

**Note:** Druid is the one exception (B-09i): a Druidic realm's creed level counts for Druid's masteries too ([R-356](R-356-a-druidic-realms-heroes-count-their-druid-one-level-higher-in-every-reading-their-masteries-too.md)); items still give none.

**Note:** Holy wrath's Melee +1 is an exception: [R-542](R-542-a-crusading-divine-realms-heroes-have-10-points-more-to-catch-their-quarry-and-fight-at-melee-plus-1-in-holy-wrath.md).
