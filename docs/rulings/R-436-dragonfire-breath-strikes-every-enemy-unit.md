# R-436: Dragonfire Breath strikes every enemy unit

- **Decided:** 2026-12-18, a maintainer
- **Status:** Confirmed
- **Source:** A known defect, put to a maintainer on 18 December 2026: the rulebook says Dragonfire Breath strikes the front line, and the battle strikes every unit; which is the rule? Answer: every enemy unit, as built; the book is corrected.
- **Enforced by:** [`each-unit-abilitys-name-and-numbers-are-in-both-books`](../../tests/static/each-unit-abilitys-name-and-numbers-are-in-both-books.test.ts)

Dragonfire Breath strikes every unit of the enemy host, not only its front line. The ability's content row, the unit's
own description and the rulebook's key say so already.

Example: an Elder Dragon breathes on a host of six companies, three in front and three behind: all six are struck.

**Note:** The game does this, and so do the words: the Elder Dragons' row of the rulebook's roster (the full book's only
place that names Dragonfire Breath) and the ability's flavour, which the battle report prints, say every enemy unit.

In the maintainer's words: "5: a"
