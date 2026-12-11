# R-205: A blow's and an arrow's damage in a personal combat

- **Decided:** 2026-12-05, a maintainer
- **Status:** Confirmed
- **Source:** B-01e's and B-01f's audits of R-054 and R-077 found the game and the rulebook differ from the ruling: R-054's arrows deal 2–5, the game's 1–3; R-077's guardian adds half its Melee, the game's its whole Melee; which stands? Answer: the game's; the maintainer's answer of 5 December. It records a maintainer's change of 14 October (item 20).
- **Enforced by:** [`guardian-melee`](../../tests/unit/guardian-melee.test.ts)

A hero's melee blow deals 1–3, plus half his Melee (rounded up), plus his temper's bonus, at least 1. Out-skilling a
foe shows only in the chance to hit, not in damage. A guardian's blow is a base roll by its grade (Weak 1–3, Moderate
2–5, Powerful 3–7, Legendary 4–9) plus its whole Melee, at least 1. An arrow deals 1–3 plus half the archer's Archery
(rounded up). Example: Edric (Archery 4) hits a Sea Wyrm with an arrow for 3–5; a Moderate guardian of Melee 4 hits
for 6–9.

**Note:** Nothing changes: the game and the full rulebook already do this. It supersedes [R-054](R-054-melee-damage.md) and [R-077](R-077-guardian-melee.md).

**Note (B-09e):** a hero in holy wrath's melee blow does 25% more, rounded up
([R-302](R-302-holy-wraths-more-harm-is-each-melee-blows-rounded-up-before-the-half-cap.md)).
