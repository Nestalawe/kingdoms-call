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

## 179. An item the turn's re-stamp rewrote since 28 November: give it back its old power?

Found on 2026-11-29 (#902). *Unlocks:* what those items carry. A look-alike dealt from 11 to 24 September 2026 could
carry another item's power; from 28 November the turn gave it its name's power and words. #902 stops that, but leaves
the items already rewritten.

1. **Leave them (as built).** Each keeps the power its name gives today.
2. **Restore each from the item it was made from** (`_variantOf`). Each gets back that item's power and words today.
3. **Restore, and say so in the realm's report.** As (2), and the realm reads which item changed back.

*Assessment:* (1): only games begun before 25 September can hold one, and each does what its words say. *Example:* Sir
Aldric's Riveted Mail stopped the first blow; since 28 November it gives the second wind, and says so.

*Touches:* R-153, R-149

## 180. Whale Cohorts roll at one moment in both battles: after both sides' volleys, or before the attacker's?

Found on 2026-11-29 (#907). *Unlocks:* R-163's moment. R-163 says one moment, not which.

1. **After both sides' volleys (as built),** as between heroes: a hull the archers shot may then sink.
2. **Before the attacker's volley,** the guards' old moment: between heroes too, the whales strike before any arrow.

*Assessment:* (1): it moves only the guards' battle, and the matrix's fleets meet it there. *Example:* Sir Aldric's
bowmen shoot at a guards' galley; with (1) his whales may then sink her, with (2) she sinks first and they shoot at
another.

*Touches:* R-163, R-162

## 181. Does R-163 cover a realm's garrison fought with no hero, its whales sinking an attacker's ships?

Found on 2026-11-29 (#907). *Unlocks:* whether a garrison's whales roll. A garrison with no hero fights the guards'
battle, so it rolls as built.

1. **Yes, a garrison's whales too (as built).** Every side's whales, a realm's garrison included.
2. **Guards only.** A garrison's whales never sink an attacker's ships.

*Assessment:* (1): "every side" reads so, and it matches R-164 (a garrison fights with its realm's rules). *Example:*
Lady Wren's harbour garrison of two Whale Cohorts may sink one of Sir Aldric's Galleons as he attacks.

*Touches:* R-163, R-164

## 182. While a flooded forest lies parted, is it ordinary land for a retreat, or parted ground taken only as a last resort?

Found on 2026-11-30 (#909). *Unlocks:* where a beaten army falls back when a parted flooded province and ordinary land
are both open. R-084 lifts the Flood's effects there, but doesn't say whether Part Sea's last-resort rule still holds.

1. **Last resort (as built).** Parted ground, like a parted sea: taken only when no ordinary land is open.
2. **Ordinary land.** The dry wood is as good a retreat as any friendly province.

*Assessment:* (1): the smaller change, and consistent with Part Sea's other ground; either is one line in the retreat's
choice, and no matrix game meets it. *Example:* Lord Bram's host, beaten beside the dry Elder Wood and a friendly
farmland, falls back to the farmland with (1), and to either, by their worth, with (2).

*Touches:* R-084

## 183. Does R-175's "price, then wage" cover every discovery that cuts a hero's wage, or Granaries only?

Found on 2026-11-30 (#915). *Unlocks:* which realms see "3g, then 2g a turn" in the hire list. R-175 names Granaries;
the turn cuts a hero's wage for Inspiring Leadership, Loyal Retainers and Mercenary Contracts too.

1. **Every hero-wage discovery (as built).** The list gives the wage the turn charges, whichever discovery cuts it.
2. **Granaries only.** The other discoveries' heroes stay at "2g/turn", though the turn charges less.

*Assessment:* (1): the list then says what the turn does for every realm, and it is the same rule the turn charges.
*Example:* Lady Wren's Neutral realm holds Mercenary Contracts; hiring a Neutral hero at 2g, she sees "2g, then 1g a
turn" with (1), and "2g/turn" with (2).

*Touches:* R-175

## 197. Where do the four hidden reads BOT-V1's move found go: each its own bots fix, or into a fix row already planned?

Found on 2026-12-04 (run39, #999 to #1001). *Unlocks:* the backlog's place for KD-623, KD-626, KD-628 and KD-629. The
computer realms still read, from the saved game: which provinces its spies saw two turns back (KD-623); how two realms
it never met stand (KD-626); a rival's concession the turn it is ordered (KD-628); its own war declared this turn
without warning (KD-629).

1. **Leave them as known defects (as built).** The bots keep each read until someone places it.
2. **Fold each into a BOT-V1 fix row:** KD-623 and KD-629 into B-17cd (the bots read less than the view), KD-626 and
   KD-628 into B-17bv (the notes and diplomacy). No new rows; those rows grow.
3. **One bots-fix row each,** after BOT-V1's fixes. Four small rows, each with its own balance report.

*Assessment:* (2): each sits beside reads those rows already change, so one balance report covers them. *Example:*
Esterhold's bots still steer around Vellmark's surrender before Vellmark's own report could say it.

*Touches:* R-043

## 198. The Spy-stealth stamp the computer realms' kept copy lacks (KD-624): save it, or leave it with KD-565?

Found on 2026-12-04 (B-17bh's review). *Unlocks:* whether a wanderer who slipped past a realm's report stays out of its
computer realm's sight.

1. **Leave it (as built).** As the answer of 30 November left KD-565: about twice a game a bot sees such a wanderer.
2. **Save the stamp** (a new saved field, the save's version bumped). The bots then miss him exactly as the report does.

*Assessment:* (1): the 30 November answer weighed the same gap and kept it; (2) adds a saved field for a rare case.
*Example:* a wandering archer with Spy 3 slips past Kethran's report, yet Kethran's bots try to hire him.

*Touches:* R-043

## 199. The maintainer's ✓ on P1-23ab and the sight rows: keep it, or drop it under its narrow meaning?

Found on 2026-12-04 (run39's end review). *Unlocks:* the Maintainer column of P1-23ab, P1-23i, P1-23ag, P1-23bd,
P1-23bg, P1-23j and P1-23h. Since 4 December the ✓ covers only security, the database, CI and deploy, the harness or a
dangerous path.

1. **Keep the ✓ (as built).** These rows decide what a realm can see of another's: who can see data.
2. **Drop it.** They change what the turn shows, not who can read the database; they get the ordinary review.

*Assessment:* (1): what a realm sees of another's is near enough to who sees data to want a maintainer's eye.
*Example:* a sight row that let Esterhold see Vellmark's hidden general would reach every live game.

*Touches:* none
