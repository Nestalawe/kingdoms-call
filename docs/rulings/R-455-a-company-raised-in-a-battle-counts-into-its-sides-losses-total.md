# R-455: A company raised or summoned in a battle counts into its side's losses total

- **Decided:** 2026-12-19, a maintainer
- **Status:** Confirmed
- **Source:** A question (asked in a session on 19 December 2026, P1-23ab): the losses tally counts "n of m units
  lost", m the companies a side drew up; a company raised or summoned after that (skeletons risen, an elemental) isn't
  in m, so the tally could read "3 of 2 units lost". Leave it, count such companies into m, or list them apart? Answer:
  count them into the total ("3 of 3"); the maintainer's answer of 19 December.
- **Enforced by:** [`a-battles-losses-tally-is-written-from-the-facts-of-its-lines`](../../tests/unit/a-battles-losses-tally-is-written-from-the-facts-of-its-lines.test.ts)

A battle's losses tally counts each company a side lost or saw disband that its force drawn up for battle didn't list
(raised or summoned after it drew up) into that side's total, and names it by its own type. Example: Lady Wren's host
draws up two companies of Shieldwall Levies, and her necromancer raises a Skeletal Legion mid-battle; all three fall.
The tally reads "3 of 3 units lost (2× Shieldwall Levies, Skeletal Legion)", never "3 of 2 units lost (…, unit)".
