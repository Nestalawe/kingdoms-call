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

## 451. When may a Pagan computer king call the mist, and how often should we expect it?

Found on 2026-12-30 (KD-961). *Unlocks:* the full league passes on the Pagan realms, and that row closes.

A king calls the mist in about 4 games in 10; the bar asks for half. He now calls it almost every time a host attacks
under it. The other realms never have such an attack: no woken site, no war while they hold one, or fights elsewhere. The
figures below are of the same 72 seeded games.

1. **Leave both (as built).** 40 games in 72 (39 before he was mended). The league goes on failing on this figure.
2. **Expect it in a tenth of games**, as for the King's Arm, Grow the Wild and the Embargo. Nothing changes in play, and
   the league stops failing.
3. **Let him also call it to hide a host** that waits by a woken site near a realm at war. About 44 games in 72, so the
   bar may still fail. Rivals lose sight of Pagan hosts on their border more often.
4. **Draw his hosts to ritual sites**, as Undead hosts are drawn to barrows. 40 games in 72 when tried, so no more mist,
   and the Pagan realms won 8 of those games, not 11 (too few to call it worse).

*Assessment:* (2), because the order is free and he no longer wastes it: what is rare is the fight it serves. (3) is a
good second step, for play and not for the bar. *Example:* King Brannoc of Hollowmere holds the Grey Ring but is at peace
all game. He has no attack to hide, so he never calls the mist, and nothing is wrong with his play.

*Touches:* R-425, R-382, R-383, R-423, R-563
