# R-474: A lent skill opens a hero's passive mastery perks, never a mastery order

- **Decided:** 2026-12-20, a maintainer
- **Status:** Confirmed
- **Source:** Building PR #1112's batch "Good alignment", 20 December 2026, questions 394 and 395: which bonuses does the lent total open, and does the report show them? Answers: option 1 to both, as recommended: the passive mastery perks, not the mastery orders; and yes, marked "(lent)".
- **Enforced by:** [`lend-the-kings-arm-a-good-king-lends-a-hero-his-trained-level-in-a-skill`](../../tests/unit/lend-the-kings-arm-a-good-king-lends-a-hero-his-trained-level-in-a-skill.test.ts), [`the-player-pages-titles-card-reckoning-and-spell-targets-on-the-values-handed-them`](../../tests/unit/the-player-pages-titles-card-reckoning-and-spell-targets-on-the-values-handed-them.test.ts), [`the-rulebooks-say-a-lent-skill-counts-for-what-a-hero-does-and-not-for-what-he-is`](../../tests/static/the-rulebooks-say-a-lent-skill-counts-for-what-a-hero-does-and-not-for-what-he-is.test.ts)

A hero's passive mastery perks read his own trained level and a lent King's Arm's added to it
([R-473](R-473-a-hero-lent-the-kings-arm-adds-the-kings-trained-level-to-his-own-up-to-nine.md)): those of the level he
reaches (Parry at Melee 6, Counterattack at Melee 8, Druid 6's half wages…) are his until the turn ends. A mastery
order (the 20 at level 7 or 9: Challenge, Rampage, Assassinate, Forced March…) reads only his own trained level, so a
lend never opens one. A school's spells keep reading the lent level, as everything he does with the skill does. The
king who lent the skill keeps his own masteries. The report's Skill Mastery card shows the lent level marked
"(lent)", with the perks it opens and no mastery order beyond his own. Example: Sir Bran, Melee 4, is lent the king's
Melee 4: this turn he holds Parry and Counterattack, and the card reads "Melee 8 (lent)", but he cannot order a
Challenge.

In the maintainer's words: "Go as recommended"
