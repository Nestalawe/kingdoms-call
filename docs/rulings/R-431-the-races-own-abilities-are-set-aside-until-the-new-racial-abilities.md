# R-431: The races' own abilities are set aside until the new racial abilities

- **Decided:** 2026-12-18, a maintainer
- **Status:** Confirmed
- **Source:** A batch's plan, put to a maintainer on 18 December 2026 with seven questions: how are the current racial abilities taken out while the new alignment abilities are playtested? Answers: kept and switched off in one place; Raiders' Muster stays; kinship and the grudges stay; the recommendations for the heritage discoveries, the heroes alive, the running games and the words.
- **Enforced by:** [`the-race-gifts-each-a-row-of-content-and-the-battles-ask-their-runner`](../../tests/unit/the-race-gifts-each-a-row-of-content-and-the-battles-ask-their-runner.test.ts), [`the-race-gifts-on-heroes-and-companies-each-a-row-of-content-and-the-engine-asks-their-runner`](../../tests/unit/the-race-gifts-on-heroes-and-companies-each-a-row-of-content-and-the-engine-asks-their-runner.test.ts), [`the-discovery-effects-no-matrix-game-meets-keep-their-values`](../../tests/unit/the-discovery-effects-no-matrix-game-meets-keep-their-values.test.ts), [`messenger-birds-is-retired-no-realm-is-offered-it-and-one-holding-it-keeps-it`](../../tests/unit/messenger-birds-is-retired-no-realm-is-offered-it-and-one-holding-it-keeps-it.test.ts), [`a-saved-games-old-shapes-are-mended-before-the-turn`](../../tests/unit/a-saved-games-old-shapes-are-mended-before-the-turn.test.ts), [`after-the-phases-called-directly`](../../tests/unit/after-the-phases-called-directly.test.ts), [`before-the-first-phase-called-directly`](../../tests/unit/before-the-first-phase-called-directly.test.ts), [`the-rulebook-and-the-creed-texts-say-what-the-engine-does-by-the-maintainers-answers`](../../tests/static/the-rulebook-and-the-creed-texts-say-what-the-engine-does-by-the-maintainers-answers.test.ts)

No race has an ability of its own for now, in any game, from its next turn. The eight set aside are Woodland Mastery and
Homeward Flight (Elven), the Bulwark and Mithril Armour (Dwarven), Quick learners and Drillmasters (Human), and the
War-spoils and Iron constitution (Orcish). New racial abilities follow once the alignments' new abilities are playtested.

Each gift keeps its row and its effect, tested as they are. One list names the gifts in play
(`THE_RACE_GIFTS_IN_PLAY`, beside the rows), and the registry's runners ask only those: a gift comes back by being
named there. What stays, and what follows from the eight leaving:

1. **Raiders' Muster stays.** Both books write it as the Orc Garrison's ability, not a race's gift.
2. **Kinship and the old grudges stay:** the King's kin, the Leader's kin and a rival race's leader, as every race has them.
3. **The heritage discoveries stay**, each with its own figure. Homeward Song gives a fallen Elven company of its realm a
   40% chance to slip home, on any ground, alone. Mithril Craft leaves the draw (no suit is left for it to strengthen); a
   realm that holds it keeps it.
4. **A hero alive is reckoned again at once.** An Orcish hero of an Orcish realm loses Iron constitution's 3 maximum HP
   at his realm's next turn, and a Dwarven hero's suit of Mithril Armour is withdrawn at the turn's start. His own realm
   alone is told, once, in a line that names the ability set aside ([R-249](R-249-a-heros-maximum-hp-changing-outside-a-fight-names-its-cause.md)).
5. **Both rulebooks and the join screen's race boxes say so** in a short note, and name none of the eight.

[R-065](R-065-orcish-war-spoils.md) is how the War-spoils work when they are in play. A suit of Mithril Armour, if one
is ever worn again, still never changes hands ([R-129](R-129-what-the-order-form-says-a-hero-will-hold-follows-the-turn.md),
[R-269](R-269-every-fight-between-two-heroes-counts-for-fellowship-and-the-hero-carried-off-loses-one-magic-item.md),
[R-404](R-404-the-captor-takes-one-of-the-captives-magic-items-at-random.md)).

Example: Thrain's Dwarven Guard holds Karak Dun. It defends with the defender's edge and its kin, and no Bulwark; Thrain
reads "Thrain's suit of Mithril Armour is withdrawn: Mithril Armour, his people's racial ability, is set aside for now."

In the maintainer's words: "I want to remove all the current racial abilities while we are playtesting the new alignment abilities (we will develop new racial abilities once we've playtested the alignments)"
