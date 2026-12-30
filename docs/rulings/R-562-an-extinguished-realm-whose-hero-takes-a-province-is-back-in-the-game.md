# R-562: An extinguished realm whose hero takes a province is back in the game

- **Decided:** 2026-12-29, a maintainer
- **Status:** Confirmed
- **Source:** A known defect's row, put to a maintainer on 29 December 2026 with the plan to clear the known defects: a realm is extinguished, but its last hero takes a province: what then? Answer: option 1, the realm is back.
- **Enforced by:** [`new-turn-succession-and-summons-called-directly`](../../tests/unit/new-turn-succession-and-summons-called-directly.test.ts), [`new-turn-succession-and-summons-in-a-whole-turn`](../../tests/scenario/new-turn-succession-and-summons-in-a-whole-turn.test.ts)

A realm is extinguished when its king has fallen and it has no land left. If a hero it still has then takes a province,
the realm is back: it is no longer marked extinguished, its heir rules, and war, treaties and gifts are open to it and
with it again, as for any realm. [R-576](R-576-a-realm-that-concedes-leaves-the-world-before-any-hero-moves-and-its-land-is-neutral-again.md)
closes a realm to every declaration only while it is extinguished.

Example: Thornwick's king is dead and its land gone. Sir Bren of Thornwick, still abroad, storms Elder Howe. Thornwick is
back, with its heir on the throne, and Vellmoor may declare war on it.

**Note:** The realm is back as the next turn begins, and it and the realms that have met it are told. A realm that had also
conceded stays out ([R-576](R-576-a-realm-that-concedes-leaves-the-world-before-any-hero-moves-and-its-land-is-neutral-again.md)), so no one is told.

In the maintainer's words: "Go, as recommended"
