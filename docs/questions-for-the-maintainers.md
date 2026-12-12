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

## 249. Does Holy wrath's Melee +2 reach a hero trained past Melee 5?

Found on 11 December 2026 (B-09e). *Unlocks:* Holy wrath at its full strength for the best fighters. A skill raised
some levels adds as an item's bonus does (R-261), and in a fight a hero trained past 5 fights at his trained level.

1. **As an item's bonus (as built).** Trained 7 still fights at 7; the line says +0. Only the 25% harm helps him.
2. **Always 2 higher, within 9.** Trained 7 fights at 9; R-261 gains an exception.

*Assessment:* (2): the wrath is meant to be felt by a crusade's champions. *Example:* Sir Bren (Melee 7) meets a
Hollow Crown hero: under (1) he hits as a 7, under (2) as a 9.

*Touches:* R-261, R-301

## 250. Can a quarry the Hounds of God catch after his Vanish die in that fight?

Found on 11 December 2026 (B-09e). *Unlocks:* the Hounds' catch ending in a death. The hounds catch a hero who
Vanished (R-300), but his Vanish still saves him from being slain that turn.

1. **He can't die that turn (as built).** He is caught and fought, and lives.
2. **He can.** A caught quarry dies as any other.

*Assessment:* (2): "can't Vanish first" means the Vanish fails him. *Example:* Brother Cael corners a spy who
Vanished; under (1) the spy is beaten but lives, under (2) he may fall.

*Touches:* R-300

## 251. Do the Last Rites stop the Iron Throne and a dead commander's skeletons too?

Found on 11 December 2026 (B-09e). *Unlocks:* holy ground closed to every raising. The Iron Throne still raises a
battle's fallen on holy ground, and a slain commander's skeletal companies still crumble to graves there.

1. **No (as built).** The Last Rites stop only graves a battle leaves.
2. **Yes.** No raising and no grave on holy ground from a battle.

*Assessment:* (2): R-303 means nothing rises from holy ground. *Example:* an Evil realm that built the Iron
Throne wins at Ashvale; under (1) the fallen still rise to join its host.

*Touches:* R-303, R-215, R-254

## 270. Does an Evil realm's hero who slays a hero in another Evil realm's province lay Terror there?

Found on 12 December 2026 (B-09f's review). *Unlocks:* R-308 and R-317 in one reading. R-308's confirmed reading
spares a province any Evil realm holds; R-317's answer spares one "controlled by the evil hero's realm".

1. **No stack where any Evil realm holds it (as built).** Evil realms never terrorise each other's land this way.
2. **Only the slayer's own realm's land is spared.** A stack falls in another Evil realm's province.

*Assessment:* (2), the latest words name the slayer's realm alone. *Example:* Captain Mord of Grimholt slays Sir Holt
in Brackmoor, held by another Evil realm; under (2) Brackmoor gains a stack of Grimholt's Terror.

*Touches:* R-308, R-317
