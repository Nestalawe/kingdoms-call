# The questions waiting for the maintainers

These are the questions about the game's rules that wait for a maintainer's answer. Each one names what its answer
unlocks.

**To answer on the GitHub website:** open this file, click the pencil icon, and write your answer on a new line under
the question (for example "2026-11-20: (1)"). Then click **Commit changes**.

## How a question is written and kept

- **Written** as a design fork ([CLAUDE.md](../CLAUDE.md#rules), "Design forks go to the maintainers"), in this
  shape, about 700 bytes a question. Either maintainer answers.

  ```markdown
  ## N. The question, in game terms?

  Found on <date> (<row or PR>). *Unlocks:* <what the answer lets us build>.

  1. **<Option> (as built).** <its impact on play, one line>
  2. **<Option>.** <its impact on play, one line>

  *Assessment:* (n), <one reason>. *Example:* <one line from inside the game, made-up names>.

  *Touches:* <R-NNN, by id, or "none">
  ```

  The option the game follows today says "(as built)". Detail that doesn't fit stays in the pull request that asks
  the question, or in the ruling's Open line, and the question links there.
- **Kept here** with what its answer unlocks, so that the questions are answered together, in one sitting
  ([the decision](decisions/README.md#the-decisions-on-how-the-work-runs), "Questions stored, asked in one sitting").
- **Checked against the rulings:** each question ends with a line *Touches:*, the rulings it was checked against
  in [the rulings' index](rulings/README.md), by id, or "none". A static test checks the line
  (`tests/static/each-open-question-names-the-rulings-it-was-checked-against.test.ts`).
- **Numbered** in one series. A number is never reused.
- **Answered:** an answer becomes a ruling at once. The next pull request adds the ruling, with the status "Decided,
  not built", and takes the question out of this file ([adding a ruling](rulings/README.md#adding-a-ruling)). Building
  it is a row of [the backlog](backlog/README.md), and its own pull request.

Also open: the one point each ruling marked "(open question)" in [the rulings' index](rulings/README.md) leaves, in its
"Open" line. For example, [R-082](rulings/R-082-run-them-down.md) leaves open whether +15% is the right figure.

## 179. A copy whose power was rewritten by the turn's re-stamp since 28 November: restore it?

Found on 2026-11-29 (run33's re-stamp fix, the pull request that makes the re-stamp take only a true copy). *Unlocks:*
what the copies already rewritten in running games carry. From 11 to 24 September 2026 a look-alike name could be dealt
carrying another item's power (a Riveted Mail with the Blood-Bound Cuirass's first-blow ward). From 28 November the
turn's start gave such a copy its name's power and words; the fix stops that, but leaves the copies already rewritten.

1. **Leave them as they are now (as built).** Each keeps the power its name gives today.
2. **Restore each from the item it was made from** (`_variantOf`, which the save still holds): its power and words as
   that item's row gives them today, and its tier.
3. **Restore, and tell the realm in its report** which item changed back, and to what.

*Assessment:* (1): such a copy can only be in a game begun before 25 September, and each now does what its name and
words say; (2) gives back the power the realm had, but changes a hero's item a second time, and (3) also names it.
*Example:* Sir Aldric's Riveted Mail stopped the first blow each fight; since 28 November it gives the second wind,
and its words say so.

*Touches:* R-153, R-149
