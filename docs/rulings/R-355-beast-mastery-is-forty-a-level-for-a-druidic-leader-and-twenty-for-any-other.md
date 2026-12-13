# R-355: Beast mastery is +40% a level for a Druidic leader, and +20% for any other

- **Decided:** 2026-12-14, a maintainer
- **Status:** Confirmed
- **Source:** Question 304 (B-09i's plan, 14 December 2026): Beast mastery's 40%: when is the leader "Druidic"? Answer: (1) when his realm is Druidic; every other leader keeps +20% a level, always to +100%, Druid counted to 9.
- **Enforced by:** [`beast-mastery-lifts-a-druidic-realms-beasts-forty-a-level-and-any-others-twenty`](../../tests/unit/beast-mastery-lifts-a-druidic-realms-beasts-forty-a-level-and-any-others-twenty.test.ts)

Each level of Druid a leader holds above a Creature's or Monster's need lifts it +40% when his realm is Druidic, and
+20% under any other leader, always to +100%, his Druid counted to 9 ([R-036](R-036-druid-mastery.md), items, Curse and
Psychic Blast as before). The leader's own creed doesn't count, only his realm's. One row, Beast mastery, holds the
two shares, the cap and the level; the battle, the army card and the bots' battle estimate each read it.

Example: Hedge-witch Mossa of Thornwood, Druid 6, leads Great Bears (Druid 4): they fight at +80%. The same hero in
Brackmoor's service: +40%.

In the maintainer's words: "Go with all your recommendations"
