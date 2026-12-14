# R-269: Every fight between two heroes counts for Fellowship, and the hero carried off loses one magic item

- **Decided:** 2026-12-10, a maintainer
- **Status:** Confirmed
- **Source:** Building B-09c1, 10 December 2026, question 218: Fellowship of the Table carries a Good hero struck down in a duel off the field; which fights count as a duel, and does he lose anything? Answer: option 1, as recommended: every fight between two heroes counts, and he loses one random magic item to the winner.
- **Enforced by:** [`fellowship-of-the-table-carries-a-good-hero-struck-down-by-another-hero-off-the-field`](../../tests/unit/fellowship-of-the-table-carries-a-good-hero-struck-down-by-another-hero-off-the-field.test.ts)

A hero of a Good realm struck down in any fight with another hero, with a companion beside him
([R-268](R-268-a-good-heros-companions-are-the-other-living-heroes-of-his-realm-and-its-allies-beside-him.md)), is
not slain: his companions carry him off the field with 1 HP. The fights that count are a battle's duel, an Encounter,
a Challenge, a pursuit, an ambush laid from Defend, a caught thief's brawl and a Charm's fight. An assassin's blade, an
archer's volley and a lair's guardians are not fights with another hero. He loses one of his magic items, chosen at
random, to the hero who struck him down, as a hero who flees a duel may; a Mithril relic never passes, and with no other
item he loses nothing. Battlefield Surgery is rolled first: if it saves him he loses nothing, and if it fails his
companions still carry him off. Example: Sir Aldric of a Good realm loses a duel before a battle, Dame Elin at his side;
she carries him off with 1 HP, and his foe takes his Wolf-Tooth Blade.

**Note:** the same fights take a captive (B-09l, [R-401](R-401-every-fight-between-two-heroes-can-take-a-captive-when-the-neutral-hero-strikes-the-other-down.md)): a hero struck down by a Neutral realm's hero set to take captives is taken alive, after Fellowship of the Table ([R-403](R-403-battlefield-surgery-and-fellowship-of-the-table-come-before-a-capture.md)); his captor takes one of his magic items the same way ([R-404](R-404-the-captor-takes-one-of-the-captives-magic-items-at-random.md)).

In the maintainer's words: "Go, as recommended"
