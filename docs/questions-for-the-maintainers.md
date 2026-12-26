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

## 447. When Spread Dread is ordered where Terror already grips, what does it lay?

Found on 27 December 2026 (#1215). *Unlocks:* building R-534 (B-60).

1. **A new stack with its own three turns.** As every other Terror laid (R-530): the old stacks still fade on their own turns, and at three a new one replaces the oldest. The order is free and any hero may give it in any phase, so one hero can raise a province to three stacks in one turn.
2. **A new stack, one a province a turn from the order.** As (1), but a second Spread Dread there in the same turn is refused: Terror by the order grows one stack a turn.
3. **It renews the oldest stack.** No stack is added; the stack nearest its end starts its three turns again. The order holds Terror where it is and never deepens it.

*Assessment:* (2), it follows the stack rule and keeps the order from doing in one turn what battles do in three. *Example:* Skarn stands in Grimfen, whose one stack fades next turn, and orders Spread Dread in phases 1 and 2: (1) three stacks, (2) two, (3) one, renewed.

*Touches:* R-311, R-530, R-534
