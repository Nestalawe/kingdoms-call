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

## 184. The bots' diplomacy row (B-17h2) leads an Orcish Undead realm into KD-483: fix KD-483 first, or excuse it?

Found on 2026-11-30 (building B-17h2). *Unlocks:* B-17h2. In one matrix game its play leads an Orcish Undead realm
with War Chants to fight with zeal (KD-483), and the ability check, which says Undead zeal never happens, fails.

1. **Fix KD-483 first.** A maintainer says whether R-030 or War Chants gives way; then B-17h2. Right, but slower.
2. **The check names KD-483 as its one known exception** until it is fixed. B-17h2 goes ahead now.
3. **Undead zeal leaves the check's list.** Nothing guards the rule any more.

*Assessment:* (1) if the answer is quick, else (2). *Example:* the Undead Orcs of Duskhollow hold War Chants; their
column meets a rival a turn earlier, and that battle is fought at ×1.3.

*Touches:* R-030, R-043

## 185. A row that reshapes play leaves a rare ability in no game, and the check stops it: add a scenario for it?

Found on 2026-11-30 (building B-17j2). *Unlocks:* B-17j2. Its play changes all 60 games, and in set B "an undead
hero is undead in personal combat" is then met in no game (1 of 31 before). Nothing about the ability changed.

1. **B-17j2 waits (as built).** Any reshaping row can meet this luck.
2. **A named scenario for each ability met in only one or two games,** so the check no longer hangs on the matrix's
   luck; then B-17j2. The check's list only shrinks, so this needs a maintainer's word.

*Assessment:* (2): it makes the check sure, not lucky. *Example:* Lord Hollin's undead champion duels a hero in a
fixed scenario every run, whatever the matrix's games do.

*Touches:* none

## 186. The bots' marching row (B-17j3) meets KD-100 in a matrix game: fix KD-100 now, or wait for Phase 1's end?

Found on 2026-11-30 (building B-17j3). *Unlocks:* B-17j3, and KD-165 and KD-519 behind it. In one game a garrison
company keeps a battle's `_fromGarrison` mark in the save, and the save check stops the matrix. KD-100's fix waits
for Phase 1's end (P1-04b).

1. **KD-100 fixed now,** as its own row with a scenario first; then B-17j3. Lifts the wait for this one fault.
2. **B-17j3 waits for Phase 1's end (as built).**

*Assessment:* (1): any game can meet KD-100, and live games show it to the GM. *Example:* after a siege at Barrowmere,
a company that rallied from the garrison keeps its mark, and the GM sees a save-check line.

*Touches:* none

## 187. A betrayed Evil or Undead computer realm: should it go to war over the betrayal?

Found on 2026-11-30 (#925). *Unlocks:* a bots row, or none. The bot now holds its grudge from the next turn; by then
the pair is Neutral (R-044), so the betrayal itself no longer starts a war (before: war the same turn).

1. **Keep it (as built).** It never offers the betrayer a treaty again; war only if its war assessment says so.
2. **A later bots row** lets it declare war on the betrayer from the next turn.

*Assessment:* (1), unless the betrayal should be answered. *Example:* the Ashen Throne's ally breaks with it in turn 9;
in turn 10 it bears the grudge, and marches only if the war seems worth it.

*Touches:* R-044, R-043

## 188. A rival hero the bots know nothing of: 20 hit points, or a fresh hero's 15?

Found on 2026-11-30 (#927). *Unlocks:* one figure in the bots' duel forecasts. A hero is made with 15.

1. **20 (as built).** The bots plan a little more warily against an unknown hero.
2. **15.** The bots plan as if he were fresh.

*Assessment:* (2): a fresh hero's figure; either is the bots' judgement, not a rule. *Example:* Lady Vessa
meets an unknown rival hero; she forecasts the duel as if he had 15 hit points.

*Touches:* R-194, R-043

## 189. Should a computer realm that holds the Loremaster count a met rival's discoveries?

Found on 2026-11-30 (#926). *Unlocks:* a bots row, or none. The Loremaster's board shows its holder each met rival's
discoveries, as the Vaultkeeper's shows their gold, and the bots count the gold.

1. **No (as built).** No computer realm counts a rival's discoveries.
2. **Yes, a later bots row.** Its holder weighs a rival by the discoveries the board shows.

*Assessment:* (2) in a later bots row: a player holding the title knows it. *Example:* Mordrin holds the
Loremaster and sees Solmere's four discoveries; with (2) his bots weigh Solmere's armies by them.

*Touches:* R-003, R-043

## 190. May a realm consecrate a sea province it holds?

Found on 2026-11-30 (#933). *Unlocks:* whether holy ground can lie at sea. The Consecrate order refuses no sea
province of the realm, and a computer king now consecrates one where he stands; the rulebook says "a province you
hold".

1. **Yes (as built).** The order allows it, and the bots follow the order.
2. **No.** A rule change: the order refuses a sea province.

*Assessment:* (1): the rulebook's words allow it, and no report changes. *Example:* the Divine king of Solmere, on his
fleet in the Pale Strait his realm holds, consecrates the strait.

*Touches:* R-045

## 191. The bots' battle-estimate row (KD-466) meets KD-569 in R-043's test: fix the test first, or wait?

Found on 2026-12-01 (building KD-466). *Unlocks:* KD-466. In 1 of 300 plans, a computer admiral watches against a hero
his spy saw last turn, which R-043 allows; R-043's test changes that hero and counts the change, because its view of
the realm drops last turn's spied provinces (KD-569). Counting them: 0 of 300.

1. **KD-569 fixed first,** a test-only row; then KD-466.
2. **KD-466 waits.**

*Assessment:* (1): the test is stricter than the ruling. *Example:* Lord Bram's spy saw a rival hero in the Grey Fen
last turn; his admiral may still guard against him this turn.

*Touches:* R-043
