# R-257: The set-up rules of the alignments stay unless a new ability changes them

- **Decided:** 2026-12-08, a maintainer
- **Status:** Confirmed
- **Source:** The re-planning of the new alignment abilities (B-09), 8 December 2026, question 4: when the old alignment abilities are removed, do the rules that set a realm up go too (a king's first skill, a capital beside the ritual stones, Creatures or Monsters, one Divine and one Undead realm a game)? Answer: option 1, they stay unless a new ability changes them.
- **Enforced by:** [`the-world-each-creed-is-made-in-reads-its-rows-its-stones-its-wild-country-its-first-skills-and-one-realm-a-game`](../../tests/unit/the-world-each-creed-is-made-in-reads-its-rows-its-stones-its-wild-country-its-first-skills-and-one-realm-a-game.test.ts)

The old alignment abilities are removed as each alignment's new abilities arrive, but the rules that set a realm up
at the start of a game stay: a king's first skill, a Pagan capital beside the ritual stones, a Druidic capital beside
Creatures, an Evil capital beside Monsters, and one Divine and one Undead realm a game. A new ability that changes one
of them replaces it: an Undead realm begins with 2 skeletal companies instead of 1 (and with no others:
[R-517](R-517-an-undead-king-starts-with-his-two-skeletal-companies-and-no-others.md)). Example: a new Pagan realm still
opens beside the stones, so its heroes can wake them early.

In the maintainer's words: "Yes, as recommended"
