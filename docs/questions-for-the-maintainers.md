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

## 448. May a fleet sail into or out of a parted sea?

Found on 2026-12-27 (KD-937). *Unlocks:* the fix of KD-937.

1. **Yes, and Part Sea's texts lose the sentence that bars it (as built).** Play stays as it is; the spell opens dry
   ground and stops no fleet.
2. **No, from the next phase on, as the texts say.** The Move order bars fleets; Part Sea can also shut a strait or
   strand a fleet.

*Assessment:* (1), since running games have played so, and (2) makes the spell stronger. *Example:* Maelis parts Calm
Channel in Early Summer; Admiral Corin lands there with three galleons in Late Summer and sails on in Autumn. Under
(2) both moves are refused.

*Touches:* R-084, R-201, R-217

## 449. What becomes of the forecast of a fallen Divine hero's return, which no new report can show?

Found on 2026-12-27 (KD-914). *Unlocks:* the fix of KD-914.

1. **It stays, unseen (as built).** The report's code keeps a part nobody meets.
2. **It is removed.** Players notice nothing: the Chronicle tells the fall and the return in one report.
3. **It moves before the fall:** each Divine hero's card shows where he would rise. A new feature.
4. **The longer wait comes back.** Fallen Divine heroes miss more turns; this undoes R-528.

*Assessment:* (2), since the return is always settled before the report is written. *Example:* Sir Aldo falls in turn
12; the turn 13 report says that he fell, and that he is back at Ashvale.

*Touches:* R-493, R-528
