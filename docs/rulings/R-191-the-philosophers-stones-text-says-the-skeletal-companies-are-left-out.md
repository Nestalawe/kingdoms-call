# R-191: The Philosopher's Stone's text says the skeletal companies are left out

- **Decided:** 2026-11-27, a maintainer
- **Status:** Confirmed
- **Source:** A maintainer's answer to #847's review, 27 November: the Stone's text says the undead (skeletal
  companies) are not promoted, as the game does. Question 168 (2026-11-27): does a Philosopher's Stone already found take the Stone's new words, and its power too? Answer: option 3, the words and the power, re-stamped, as the Ring's and the Helm's are; the maintainers' answer of 28 November. Built in #898.
- **Enforced by:** [`the-philosophers-stones-text-says-the-skeletal-companies-are-left-out`](../../tests/unit/the-philosophers-stones-text-says-the-skeletal-companies-are-left-out.test.ts), [`every-copy-of-the-philosophers-stone-takes-its-rows-power-and-words`](../../tests/unit/every-copy-of-the-philosophers-stone-takes-its-rows-power-and-words.test.ts), [`item-and-army-orders-in-a-whole-turn`](../../tests/scenario/item-and-army-orders-in-a-whole-turn.test.ts) (an old Stone worked the turn it is re-stamped)

Worked with a Use Item order, the Philosopher's Stone raises every company of its realm one quality tier, led or in a
garrison, but a skeletal company, which stays as it is. The Stone's description and its lore say so, and so does the
line a realm reads when the Stone finds nothing to raise. Example: King Aldric leads two Green Men-at-Arms and a Green
company of risen dead. He works the Stone: the Men-at-Arms rise to Average, and the skeletal company stays Green. A
realm whose only companies are skeletal reads that it has no living armies, and keeps the Stone.

A Stone already in a running game (in a pack or a hoard) takes its row's words and power at the start of each turn,
as the Ring and the Helm do ([R-153](R-153-two-second-wind-items-shrug-off-a-killing-blow-and-four-say-the-30-percent.md)).
King Aldric's Stone, found three turns ago, reads the new words, and a Stone dealt before 12 September 2026, which
carries an older power, can be worked again.
