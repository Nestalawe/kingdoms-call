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

## 444. A Good general on Defend can't reach the strongest column in his watch: does he ride to a weaker one he can?

Found on 2026-12-21 (#1127, reading the Defend rules for the tests of the ride). *Unlocks:* the test holds him to one
answer; today it takes either. The rules send him to the strongest column, and say he stays with too few points or no
open way.

1. **He rides to the strongest he can reach (as built).** He saves what he can.
2. **He stays.** A strong column he can't reach pins him, and a province next door falls unmet.

*Assessment:* (1), a watch is there to save what it can. *Example:* Sir Aldric has one point left. Six companies march
on Fernwick, two provinces away; two march on Highmoor, next door. Does he ride to Highmoor?

*Touches:* R-470, R-471 (how far he rides, and when he stays)

## 445. When the Weak items run low, may two lairs side by side give the same effect?

Found on 2026-12-22 (KD-859, a sweep of new seeds). *Unlocks:* KD-859: the stocking or its test follows the answer.
R-052 lets nearby lairs repeat an effect only once the treasury has "nothing else to give"; it doesn't say whether an
item of another kind counts.

1. **The effect repeats once the Weak items run low (as built).** Each lair keeps the kind of item its stocking gave it.
2. **A Weak item of another kind comes first.** Lairs side by side differ while any Weak item is left.
3. **A Moderate item comes first.** They differ too, but a Weak lair holds fighting kit, which R-051 keeps for last.

*Assessment:* (2), neighbours differ and no Weak lair gets stronger. *Example:* on a map of ten realms, a hero finds
Thief +2 in the Clockwork Ruin, then again in the Wolf Den next door.

*Touches:* R-052, R-051 (what each lair grade holds)

## 446. Does a Pagan realm's ancestors' watch meet the realms whose land it shows?

Found on 2026-12-22 (KD-866, a sweep of new seeds). *Unlocks:* KD-866: the engine follows the answer. Today neither
holds: the watch shows a province's owner by name, but the realm doesn't count as met, which R-046 forbids.

1. **The watch meets them, as a hero standing there would.** The realm may then treat with them.
2. **The watch shows the land, not whose it is,** until the realm meets them another way.

*Assessment:* (1), R-384 says the watch sees "as if a hero of its own stood" there. *Example:* Hollowmere has never met
Varn. Its map names Varn on the sea beside its fallen huntsman's grave, yet it can't offer Varn a treaty.

*Touches:* R-384, R-046 (unmet realms are nameless)
