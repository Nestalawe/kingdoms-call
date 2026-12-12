# R-319: A Curse cast on a commander the night falls on weighs his halved Tactical

- **Decided:** 2026-12-12, a maintainer
- **Status:** Confirmed
- **Source:** Question 268 (B-09f's review, 12 December 2026): does a defender's halved Tactical also count when a battle Curse picks the skill it withers? Answer: Tactical is cursed only if it is still the target's highest skill.
- **Enforced by:** [`an-evil-kings-night-attack-silences-the-defenders-volley-and-halves-their-commanders-tactical`](../../tests/unit/an-evil-kings-night-attack-silences-the-defenders-volley-and-halves-their-commanders-tactical.test.ts)

When a battle Curse picks the skill to wither on a commander whose Tactical a Night Attack halves
([R-314](R-314-night-attack-is-an-evil-kings-move-into-a-neighbour-by-night.md)), it weighs his Tactical at half,
rounded down: it withers Tactical only if Tactical is still his highest skill after halving, else his Druid or Naval.
Both battles do so, for the attacker's spell; the king's own side is never halved.
Example: King Varg strikes Brackmoor by night and curses Sir Holt, Tactical 4 and Druid 3: by night his Tactical
weighs 2, so the Curse withers his Druid.

In the maintainer's words: "only if the tactical skill is still the highest of the targets skills"
