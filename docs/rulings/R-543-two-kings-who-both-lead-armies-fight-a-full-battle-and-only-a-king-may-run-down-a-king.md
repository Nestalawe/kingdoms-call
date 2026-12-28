# R-543: Two kings who both lead armies fight a full battle, and only a king may run down a king

- **Decided:** 2026-12-28, a maintainer
- **Status:** Confirmed
- **Source:** Asked on the pull requests that rewrote the rulebooks (#1248 to #1253): when two kings who both lead armies meet, should they duel, as [R-021](R-021-king-may-run-down-king.md) and the rulebook said, or fight a full battle, as the game does? Answer: a full battle.
- **Enforced by:** [`pursuits-and-the-catch-roll`](../../tests/unit/pursuits-and-the-catch-roll.test.ts), [`the-rulebook-and-the-creed-texts-say-what-the-engine-does-by-the-maintainers-answers`](../../tests/static/the-rulebook-and-the-creed-texts-say-what-the-engine-does-by-the-maintainers-answers.test.ts)

Only a king may run down another king with Encounter Character. A common hero who corners one is turned away, unless
that king set out after him in the same phase.

A king who catches a king is treated as any hunter who catches his quarry:
1. **Both lead companies:** their armies fight a full battle.
2. **The hunter leads none and the quarry does:** he must slip through the quarry's camp, and then they duel.
3. **The quarry leads none:** they duel.

Example: King Halvard and King Osric each lead four companies. Halvard catches Osric, and their armies fight.

In the maintainer's words: "They should fight a full battle"
