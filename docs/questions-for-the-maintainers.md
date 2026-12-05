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

## 203. How does a computer fleet judge whether a sea it can't see now is guarded, when it sails through?

Found on 6 December 2026 (#1020, KD-567). *Unlocks:* the rest of B-17cb, and so B-17ck. A fleet or a flying column
crosses an unheld sea only if no guards hold it; today the bots read those guards from the saved game, even for a sea
the realm neither sees nor has visited.

1. **The guards as the saved game holds them (as built).** No change in play; a computer realm knows what its report
   doesn't show.
2. **Guessed from the sea's wealth band, as KD-567's row says.** Every such sea counts as guarded, so fleets cross only
   seas in sight, visited or held: far less movement by sea.
3. **By the beasts its map shows.** The map gives a sea's kind, now or as last seen; the world makes open water with no
   guards, so open water is crossed and a sea with beasts is not. Close to today's play.

*Assessment:* (3), it reads only what the player's map shows and keeps fleets moving. *Example:* Esterhold's fleet
would sail through the Tern Reach, last seen three turns ago as open water; under (2) it would not.

*Touches:* R-043
