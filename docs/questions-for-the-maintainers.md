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

## 377. Whose news is a charmed hero's rise in maximum HP?

Found on 21 December 2026 (building the batch "What a realm sees", KD-633). *Unlocks:* KD-633, the build of R-221, and
KD-789.

1. **Both realms (as built).** The realm he served when the line was written reads it, and so does his own lord, by
   "its hero".
2. **Only his true lord.** The realm that charmed him reads nothing of his rise.
3. **Only the realm he served when it was written.** The leak check counts the charmer as a realm he served.

*Assessment:* (1), he fought and was hardened in the charmer's service, and his own lord still keeps his sheet.
*Example:* Varn charms Sir Aldric of Highmere in Spring; he is hardened fighting for Varn in Summer and returns to
Highmere at Early Winter. Today both realms read the rise.

*Touches:* R-221, R-117, R-179, R-049, R-181

## 378. Does Illusory Terrain fool a realm about land it holds?

Found on 21 December 2026 (building the batch "What a realm sees", P1-23i). *Unlocks:* the rule for a realm's own
land under another realm's Illusory Terrain.

1. **No (as built).** A realm always sees the land it holds as it is.
2. **Yes.** Its own land looks false to it too, until one of its heroes enters.

*Assessment:* (1), a realm knows its own fields: its taxes and its orders there read the true land.
*Example:* Varn's mage makes Wren's forest of Highmere look like desert. Today Wren's map shows forest; every
other realm's but Varn's shows desert.

*Touches:* R-141
