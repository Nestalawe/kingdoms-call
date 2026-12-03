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

## 195. How is the form to give a Spy on a hero the turn's figure, the realm's spying discoveries counted (R-167)?

Found on 2026-12-04 (#989). *Unlocks:* the rest of R-167. The form gives 25% + 10% a level. The turn adds Forgery Arts,
Shadow Couriers and three creed discoveries that count only on some ground or the coast. The report gives the form a
Spy on a province's odds, Forgery Arts in them, but nothing for a Spy on a hero.

1. **The report carries each hero's figure.** Every realm's report changes in its data (no game plays differently).
   One figure can't follow the ground: a creed discovery for forest counts only if he stands in a forest.
2. **The form adds the shares itself,** from the realm's discoveries and their rows. No report changes, and the
   form reads the ground of the province where he will spy. The rule is then written in the form too, or moved to
   the code both share.

*Assessment:* (2): no report changes, and it counts every discovery where he spies. *Example:* Lady Wren's Spy 1 hero,
with Shadow Couriers, sees 35% today; both options show the turn's 85%.

*Touches:* R-167, R-114

## 196. The rulebook's races evened out: "within one province of each other", or "as evenly as the map allows"?

Found on 2026-12-04 (B-20, KD-481). *Unlocks:* B-27's item "the races evened out as R-018 says". The rulebook says the
land is shared "exactly equally" between the four races; R-018 says the neutral races end within one province of each
other; the world's making misses that in about one world in eight (KD-481), so the words can't promise it as built.

1. **The words say "as evenly as the map allows" (no rule change).** The rulebook stops promising what the making
   sometimes misses; KD-481 stays a defect of R-018 or R-018 is reworded the same way.
2. **The making always evens them out (a rule change, KD-481's fix).** The words then say "within one province of
   each other", as R-018 does; it needs its own balance report.

*Assessment:* (1) tonight, as it changes no game; (2) only if an uneven world is felt in play. *Example:* a 4-realm
world at 35% sea; the neutral Dwarven provinces number 8 and every other race 6. With (1) the book allows it; with (2)
the making moves two of them.

*Touches:* R-018, KD-481
