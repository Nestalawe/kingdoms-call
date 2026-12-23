# R-473: A hero lent the King's Arm adds the king's trained level to his own, up to 9

- **Decided:** 2026-12-20, a maintainer
- **Status:** Confirmed
- **Source:** Building PR #1112's batch "Good alignment", 20 December 2026, questions 392 and 393: what is the most a lent skill can reach, and does the king still count 0 in it? Answers: option 1 to both, as recommended: 9, and yes. Replaces [R-273](R-273-a-hero-lent-the-kings-arm-counts-the-kings-trained-level-and-the-king-counts-none-to-the-turns-end.md).
- **Enforced by:** [`lend-the-kings-arm-a-good-king-lends-a-hero-his-trained-level-in-a-skill`](../../tests/unit/lend-the-kings-arm-a-good-king-lends-a-hero-his-trained-level-in-a-skill.test.ts), [`the-rulebooks-say-a-lent-skill-counts-for-what-a-hero-does-and-not-for-what-he-is`](../../tests/static/the-rulebooks-say-a-lent-skill-counts-for-what-a-hero-does-and-not-for-what-he-is.test.ts)

From the phase the king lends it to the end of the turn, the hero counts his own trained level in the named skill and
the king's added to it, up to 9, the most a skill is trained to; the king counts that skill as 0. The sum counts as a
trained level does: what the hero does with the skill reads it within the usual ceilings (a trained level counts at
most 5 in its effect for most skills), and items, auras and the realm's other rules still add to each as before.
Neither trained level changes, so his wage, fame, titles, maximum HP and Practice keep his own. Example: King Odo,
Melee 4, lends his Melee to Sir Bran, Melee 4: until the turn ends Sir Bran counts Melee 8 and the king Melee 0; next
turn each has his own again. Lent to Sir Bran at Melee 6, it would count 9, not 10.

In the maintainer's words: "Go as recommended"
