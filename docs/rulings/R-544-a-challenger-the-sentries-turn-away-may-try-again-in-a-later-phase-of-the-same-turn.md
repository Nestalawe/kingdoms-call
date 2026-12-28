# R-544: A challenger the sentries turn away may try again in a later phase of the same turn

- **Decided:** 2026-12-28, a maintainer
- **Status:** Confirmed
- **Source:** Asked on the pull requests that rewrote the rulebooks (#1248 to #1253): may a challenger the sentries turn away try that duel again in the next phase, as the game lets him, or not again that turn, as the rulebook said? Answer: he may keep trying in the same turn.
- **Enforced by:** [`pursuits-and-the-catch-roll`](../../tests/unit/pursuits-and-the-catch-roll.test.ts), [`the-rulebook-and-the-creed-texts-say-what-the-engine-does-by-the-maintainers-answers`](../../tests/static/the-rulebook-and-the-creed-texts-say-what-the-engine-does-by-the-maintainers-answers.test.ts)

A hero who leads no companies must slip through the camp of a quarry who leads some before they duel. If the sentries
turn him away, that chase ends. He may set out after the same quarry again in any later phase of the turn, as often as
he has phases left. Each try needs a new Encounter Character order, and makes both rolls again: to catch the quarry, and
to slip through his camp. The quarry's realm is told of each try that fails at the camp.

Example: Sir Aldric rides alone after Lady Maren, who leads three companies. Her sentries turn him away in phase 2. He
is ordered after her again in phase 3, slips through, and they duel.

In the maintainer's words: "yes a challenger can keep trying to duel in the same turn"
