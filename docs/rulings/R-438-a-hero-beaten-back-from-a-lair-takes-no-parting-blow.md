# R-438: A hero beaten back from a lair takes no parting blow

- **Decided:** 2026-12-19, a maintainer
- **Status:** Confirmed
- **Source:** The backlog's row KD-679, put to a maintainer on 19 December 2026 with the batch's plan: a lair retreat takes the fight's damage from the hero a second time; is there a parting blow? Answer: option 1, none.
- **Enforced by:** [`explore-and-search-orders-called-directly`](../../tests/unit/explore-and-search-orders-called-directly.test.ts)

A hero beaten back from a lair leaves on the hit points the fight left him, never below 1. The retreat itself deals
no hit. This takes "a lair retreat's parting blow" out of the hits [R-248](R-248-no-single-hit-anywhere-takes-more-than-half-a-fighters-hp-and-the-fight-says-so.md) lists.

Example: Sir Aldric, at 20 HP, loses 8 to the barrow's guardian and is beaten back: he leaves on 12. Before, the 8 was
taken twice and he left on 4.

In the maintainer's words: "1: a"
