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

Found on 7 December 2026 (#1034). *Unlocks:* one of what B-17ck waits on. The pick asks "am I at war, whom have I
met" from what the realm knows, but through the saved game, where hidden state could later be read.

1. **The pick keeps the saved game, an exception to B-17ck's check (as built).** Same play.
2. **The turn hands the pick the realm's own input.** Same play; a third maker of inputs.
3. **The bots' diplomacy makes the picks.** Each then comes before later realms' declarations: play can change.

*Assessment:* (2). *Example:* Fernholt picks a lead the turn Duskmarch declares war on it: under (1) and (2) it
knows of that war; under (3) it may not.

*Touches:* R-043

## 207. Does a Sage of level 8 raise the tax of any province he stands in, or only of one his realm holds?

Found on 7 December 2026 (B-41). *Unlocks:* R-059's first test, and words that match it. R-059 and the Sage's level-8
line say "the province you are in"; the Research order raises the tax only where his own realm holds that province.

1. **Only a province his realm holds (as built).** A discovery made in other land raises nothing; the line changes.
2. **Any province he stands in.** A discovery made abroad raises that land's tax, for whoever holds it.

*Assessment:* (1): a rise in land his realm doesn't hold mostly helps a rival. *Example:* Master Quill, a Sage 8 of
the made-up realm of Varn, makes a discovery in a neutral valley: its tax stays 4 under (1), becomes 5 under (2).

*Touches:* R-059

## 208. Is every database change tried on staging before it merges, or only when its risk asks for it?

Found on 7 December 2026 (B-41). *Unlocks:* one rule in the docs, so whoever reviews a database change knows whether
to ask for staging. The staging guide sends a migration there when the access-rule tests don't fully cover it; the
database's README and the review table say each one is tried there first.

1. **Every migration on staging first.** Each database pull request waits for one staging run (a label, minutes).
2. **Only when its risk asks.** A migration the access-rule tests fully cover (a new column, an index) skips it.

*Assessment:* (1): the live database holds real players' games, and a run costs little. *Example:* a migration adds
a column for a new game setting: under (1) it first runs over staging's made-up games; under (2) its tests suffice.

*Touches:* none
