# R-434: A quarry the Hounds of God catch after his Vanish can die in that fight

- **Decided:** 2026-12-18, a maintainer
- **Status:** Confirmed
- **Source:** Question 250: can a quarry the Hounds of God catch after his Vanish die in that fight? Answer: option 2, he can.
- **Enforced by:** [`war-orders-called-directly`](../../tests/unit/war-orders-called-directly.test.ts), [`war-orders-in-a-whole-turn`](../../tests/scenario/war-orders-in-a-whole-turn.test.ts), [`espionage-orders-called-directly`](../../tests/unit/espionage-orders-called-directly.test.ts), [`espionage-orders-in-a-whole-turn`](../../tests/scenario/espionage-orders-in-a-whole-turn.test.ts), [`the-rulebook-and-the-creed-texts-say-what-the-engine-does-by-the-maintainers-answers`](../../tests/static/the-rulebook-and-the-creed-texts-say-what-the-engine-does-by-the-maintainers-answers.test.ts)

A hero who Vanished and is caught by the Hounds of God
([R-300](R-300-the-hounds-of-god-overrule-only-the-catch-roll-and-the-quarrys-vanish.md)) has lost his Vanish for that catch: in
the fight that follows he can be slain as any other quarry. His Vanish no longer saves him from death in that fight.

Example: Brother Cael corners a spy who Vanished. The spy is caught and fought, and if the fight goes against him he
may fall.

**Note:** Confirmed on 2026-12-19, in PR #1100: the Hounds take his Vanish only for their catch and the fight that
follows it. For the rest of that turn his Vanish still hides him from every other hero. Example: the spy Brother Cael
catches survives the fight; a rival hero who hunts him later that turn still can't find him. In the maintainer's
words: "the narrow Vanish reading stays".

In the maintainer's words: "3: b"
