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

## 201. When a computer realm's king falls, does his heir act at once?

Found on 5 December 2026 (B-17cs, KD-586, #1019). *Unlocks:* B-17cs, then B-17ck.

A player's first orders after a crowning name the heir and clear his mark. A computer realm sends no such orders, so
its new king stays marked, and idle, for life.

1. **Clear the mark for computer realms only, at the succession.** His 4 points stay unspent.
2. **As 1, and the bots spend his 4 points.** A slightly stronger computer heir.
3. **Clear it for every realm, as the row says.** Players lose the heir's naming.

*Assessment:* (1), the smallest change; players see none. *Example:* Ostmark's computer king falls in turn 9; today
his heir never leaves the capital, under (1) he marches from turn 10.

*Touches:* none.

## 202. Do last turn's Clairvoyance target and a realm's own war of this turn leave the saved game?

Found on 5 December 2026 (B-17cd, #1019). *Unlocks:* the rest of B-17cd's row, then B-17ck.

B-17cd's row says both leave the save. #1019 makes the bots read both from their view instead.

1. **The reads (as built).** Both come from the view; the save doesn't change.
2. **The fields.** The realm's own war of this turn was never saved. Removing the Clairvoyance target would take the
   watched hero out of the kept world the bots' view is drawn from, so they would lose him again, unless a new saved
   record replaces it.

*Assessment:* (1), the bots no longer read either from the save, and (2) changes the save for no change in play.
*Example:* Brae's computer realm watched Lord Corvin last turn; either way it sees him this turn where its report
draws him.

*Touches:* R-043, R-155.
