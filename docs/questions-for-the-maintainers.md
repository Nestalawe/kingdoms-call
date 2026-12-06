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

## 204. When a computer realm picks a research lead at the turn's start, how is it held to what its realm knows?

Found on 7 December 2026 (#1034, B-17cj). *Unlocks:* the research pick's part of B-17cj, and B-17ck. The turn asks
each computer realm to pick between two leads (`botResearchPick`) beside the plan, so the pick still reads the saved
game: whether the realm is at war, and whom it has met.

1. **The pick reads the saved game, a named exception to B-17ck's check (as built).** No change in play; nothing stops
   a later change reading a rival's hidden state there.
2. **The turn gives the realm its own input for the pick**, a third place allowed to make one. No change in play.
3. **The bots' diplomacy, which makes the inputs that turn, makes the picks too.** No change in play, if nothing
   between the two steps reads the picks (proved by the balance matrix).

*Assessment:* (3), no new maker and the same play. *Example:* Fernholt's computer realm chooses between two leads its
scholars found; under (2) or (3) it judges "am I at war, whom have I met" only from its own view.

*Touches:* R-043
