# The backlog: B-17, the bots' improvement machinery

Part of [the backlog](README.md), in the same columns ([how to read a row](README.md#how-to-read-a-row)): B-17's
group heading and its rows. B-17ap and Run B's rows are in [the top's group 1](README.md#1-b-17-the-counts-fix-then-run-b);
the rows after the rulings belong to Later's [ground for the redesign](the-later-group-what-serves-a-later-outcome-or-waits.md#the-ground-for-the-redesign).

## The groups

### B-17: the bots' improvement machinery

A group, not a row ([how to read a row](README.md#how-to-read-a-row)): one repeatable way to find what the bots do
badly, change them, and prove the change made them better, as [its requirements](../explorations/the-bots-improvement-machinery-its-intent-its-outcome-and-its-requirements.md)
say (the ids BOT-S1 and so on are theirs). Impact: the maintainers get a bot change judged better or worse on the same
seeds, and a balance verdict that holds because the bots play every alignment well. Outcome: the ground for the
redesign. Its plan (27 November) is in B-17a's pull request, #868; its decisions in force, a maintainer's answers of
28 November:
- **The order:** Run A (B-17a to f, l, m, q, r, s) is done, and Run C's B-17n, p, t to ac and ao were built early
  as its overflow; their rows are in [the finished list](finished-steps-the-new-items-b-nn.md#b-17-the-bots-improvement-machinery).
  Next B-17ap, before the rest of the rulings; then Run B (B-17g to B-17k3), which runs overnight (run34), as a maintainer answered on 30 November; Run C's
  rest (B-17o, aq) and Run D (B-17ad to ai, aj, ak) after the rulings.
- **Each alignment ability's bot valuation lives in the bots,** in one table keyed by the ability (BOT-V5): content
  holds rules only.
- **BOT-S3's exceptions:** a set-up ability counts as used when the world is made with it; the Neutral mercenary
  discount stands in a named scenario, with its row, until the bots hire mercenaries; the Undead realm's 0% zeal is
  listed as "cannot act", its reason a maintainer's line.
- **The bots' reads beyond their realm's view are fixed now, in Run B,** each a fix with its balance report and
  BOT-S's figures.
- **The league seats an older bot by its weights file first,** then the base commit's bots packaged on their own: a
  trial first, and B-17ad stops if it can't run.
- **A spell cast with no hero named is aimed at its caster** from #895, right after Run A, so Run A's figures show
  the bots' spells on themselves starting to work.

Its known defects, each keeping its id and its row in the bots' known defects
([part 1](known-defects-the-bots.md), [part 2](known-defects-the-bots-part-2.md)):
- the bots' copies of a rule that agree with it, made to ask the rule by B-17l and B-17m (the move reaches, KD-519, and the infiltration's reach, KD-523, folded into KD-519, differ and go with the copies below); KD-175 (two more copies of the hex step) and KD-534 (the engine's own copies of two numbers, the hit points R-194's) agree with their rule too, each a `refactor-only` row outside Run B;
- the copies that differ from their rule, each a fix with its balance report after Run B, by impact: KD-165, KD-171, KD-519 (with KD-523),
  KD-173 (with KD-458 and KD-459), KD-432, KD-433, KD-434, KD-435, KD-447, KD-448, KD-462, KD-463, KD-465,
  KD-466 and KD-477.

No rows yet: BOT-V1's rows (the bot's input becomes its realm's view, pass by pass) are scoped after Run B, and BOT-P
waits for B-07's tool that reads players' games as totals only.

## Before Run B: the count counts only an order that takes effect

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-17ap | The ability count counts only an order that takes effect, and no line where the turn refuses one (for example "a Call to Arms must name a province of the realm", "only the folk of settled land answer a Call to Arms", the brokers' reach refusals, "the stones have already answered a rite this turn"): only an order that takes effect is a use ([A14](../explorations/the-bots-improvement-machinery-its-intent-its-outcome-and-its-requirements.md#3-the-questions-and-their-answers)). A tool; it changes the statistics' columns only, as #892 did, so it is not `refactor-only` | The maintainers: an ability's use counts what happened in the game, not what a bot tried; the competence bar (B-17ag) and Run B's figures read real uses | The ground for the redesign | Small | – | 🟦 | #896 | Before Run B, after #895 (a spell cast with no hero named lands on its caster): the count is right before Run B's fixes and the bar read it |

## Run B: the bots read only what their realm sees

Run B runs overnight (run34), as a maintainer answered on 30 November, after B-17ap. Each row changes how the bots
play: its own pull request, with its balance report and BOT-S's figures; a row that ends a read empties its entry in
B-17f's list.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-17g | The bots read only what their realm sees (part 1 of 1), "The bots plan whom to face from their own realm's report": they plan from the saved game, where a hero cloaked by Invisibility last turn still shows; instead, from the heroes their realm's report lists | The maintainers: the bots keep R-043 on this read; the balance baselines move | The ground for the redesign | Small | ✓ | ⬜ | | After B-17ap and B-17ar (this plan into the backlog); B-17f proves it |
| B-17h1 | The same (part 1 of 3), "The bots plan their treaties from their own realm's report": a Treat sent this turn, a player's or another bot's earlier in the same pass, is in the declarations when the bots weigh their diplomacy, so a bot answers it at once; instead, the offers its report lists as proposed last turn | The same, for this read | The ground for the redesign | Small | ✓ | ⬜ | | After B-17g |
| B-17h2 | The same (part 2 of 3), "The bots plan their turn from their realm's diplomacy as it stood when the turn began": a war without warning declared this turn already reads as war when its victim's bots plan; instead, the relations as the turn began, with the bot's own declarations | The same, for this read | The ground for the redesign | Small | ✓ | ⬜ | | After B-17h1 |
| B-17h3 | The same (part 3 of 3), "A bot's grudge begins the turn after a king declares war on it": the grudge is recorded from this turn's declarations, and a second diplomacy call after the phases weighs this turn's news. As a maintainer answered on 30 November: the grudge from the next turn, when the realm's Chronicle reports the war, and one diplomacy call a turn, before the season's orders (KD-167 goes). One engine line moves: when the grudge is recorded | The same, for this read; B-17f's entry for B-17h empty | The ground for the redesign | Small | ✓ | ⬜ | | After B-17h2 |
| B-17i1 | The same (part 1 of 2), "The bots weigh a rival's gold and discoveries from their own realm's report": a bot thief weighs the Grand Heist by a rival's true treasury, and the battle sums, the forecast and the spy raid count a rival realm's discoveries; instead, a treasury only from the Vaultkeeper's board, for its holder, and no rival's discoveries | The same, for this read | The ground for the redesign | Small | ✓ | ⬜ | | After B-17h3 |
| B-17i2 | The same (part 2 of 2), "The bots judge a rival's heroes from their own realm's report": they read a rival hero's live skills, hit points, temper, battle plan, Druid and items, and every holder's merit for the titles; instead, their spies' latest word while it holds, else an ordinary hero at full health, and the titles' race from turn 5 | The same, for this read; B-17f's entry for B-17i empty | The ground for the redesign | Small | ✓ | ⬜ | | After B-17i1 |
| B-17j1 | The same (part 1 of 3), "The bots plan their routes on their own realm's map": their routes read the land or sea and the holder of provinces their realm has never mapped; instead, the realm's map: what it sees now, else what it last saw, else unknown | The same, for this read | The ground for the redesign | Medium | ✓ | ⬜ | | After B-17i2 |
| B-17j2 | The same (part 2 of 3), "The bots weigh a province by their own realm's map": a far province, a second front and a war's prize, weighed by the realm's map, its holder as the report last gave it | The same, for this read | The ground for the redesign | Small | ✓ | ⬜ | | After B-17j1 |
| B-17j3 | The same (part 3 of 3), "The bots choose where to march from their own realm's map": a host's next province and a fleet's or flying column's target, only among the provinces the realm's map shows; a never-mapped province beside its land still counts as open frontier | The same, for this read; B-17f's entry for B-17j empty | The ground for the redesign | Small | ✓ | ⬜ | | After B-17j2 |
| B-17k1 | The same (part 1 of 3), "The bots plan from their realm's last report of a rival hero": they read a remembered hero's present state (alive or not, where, his host, his hit points, his cloak) and a death out of sight; instead, the realm's notes for six turns, its record of the dead and its Diplomacy card | The same, for this read | The ground for the redesign | Small | ✓ | ⬜ | | After B-17j3 |
| B-17k2 | The same (part 2 of 3), "The bots plan their wars and treaties from their own realm's diplomacy": they read the alliances and wars of two other realms; as a maintainer answered on 30 November, they take no account of them (no player is told them) | The same, for this read; B-17f's list empty | The ground for the redesign | Small | ✓ | ⬜ | | After B-17k1 |
| B-17k3 | The same (part 3 of 3), "Each bot plans from its own realm's notes": each bot copies its allies' notes on a common foe and hears their battles; as a maintainer answered on 30 November, allies don't pool their notes: each plans from its own heroes' reports | The same, for this read | The ground for the redesign | Small | ✓ | ⬜ | | After B-17k2, Run B's last row; then the folded-in copies by impact |

## After the rulings: Runs C and D, and the work by hand

In Later's [ground for the redesign](the-later-group-what-serves-a-later-outcome-or-waits.md#the-ground-for-the-redesign),
after the rulings, as a maintainer placed them on 28 November (answer 3). B-17aq may be built early as a run's spare
row; its place stays here.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-17o | The bots' orders go through the player portal's door (BOT-V2, part 2): one merge takes them as it takes a player's. If the merge's checks move a game, the row stops and reports a fork. After B-17n | The maintainers: one door for a bot's, a player's and Claude's orders | The ground for the redesign | Small | – | ⬜ | | After B-17n, with a person near: it may become a fork |
| B-17aq | The bots' Call to Arms threshold becomes a weight: in `src/engine/bots/missions.ts` the bots send a Call to Arms only to land with tax 4 or more, or to their capital. The engine's Call to Arms has no tax rule (any land the realm owns that isn't sea or the Wilds answers), and no ruling sets one, so the 4 is the bots' judgement within the rule: a weight. The comment that calls it the maintainer's garrison rule is wrong, and goes in the same row. `refactor-only` | The maintainers: the threshold can be tuned with the other weights; no comment calls a judgement a rule | The ground for the redesign | Small | – | ⬜ | | After B-17o, Run C's last: B-17v and B-17w left it, read as a rule; the tuning (B-17ah) needs it as a weight |
| B-17ad | A bot version per seat, in the league's set-up only (BOT-L1, A3): a weights file per seat, then the base commit's bots packaged on their own, a trial first (answer 7). A tool | The maintainers: an older bot can sit beside a newer one; unblocks the league | The ground for the redesign | Small | – | ⬜ | | Run D's first, after Run C (answer 3) |
| B-17ae | The league (BOT-L2, L5, L6, L7): seats, races and alignments rotate; normal and hostile bots; the same seeds for both versions; a quick and a full mode. A tool | The maintainers: a bot change played against the bot it replaces | The ground for the redesign | Small | – | ⬜ | | After B-17ad |
| B-17af | The league's report (BOT-L3, X7): by version and by alignment, the win share, the Reckoning's score, survival to turns 10 and 20, and BOT-S's figures, under the noise rule. A tool | The maintainers: a bot change gets its verdict | The ground for the redesign | Small | – | ⬜ | | After B-17ae |
| B-17ag | The competence bar (BOT-L4): a maintainer's figures (the uses' bars are A1's; the win share's margin is set after Run A's first report), checked by the league. A tool | The maintainers: each alignment's bot held to a bar | The ground for the redesign | Small | ✓ (the figures) | ⬜ | | After B-17af |
| B-17ah | The tuning tool (BOT-W4): a fixed search seed, judged by the league, the aims in order; local only | The maintainers: a better weights file proposed with its league report | The ground for the redesign | Small | – | ⬜ | | After B-17ag |
| B-17aj | The tool for Claude's turns (BOT-C1, C6): a seeded, synthetic game; for a realm and a turn, its report, its view and the orders its form offers. After B-17n | The maintainers: Claude can read a bot realm's turn; unblocks B-17ak | The ground for the redesign | Small | – | ⬜ | | After B-17ah: Claude's tools (B-17n is in already), needed by B-17ai |
| B-17ak | The tool reads an orders file (BOT-C2, C5): checks it against the typed orders, refuses an order with its reason, plays the turn; each recording replays exactly (its test) | The maintainers: a Claude-played game kept and replayed without Claude | The ground for the redesign | Small | – | ⬜ | | After B-17aj |
| B-17ai | Outside opponents take seats in the league (BOT-L8): the scripted realm, then Claude's recordings. After B-17ak | The maintainers: a bot never judged only against copies of itself | The ground for the redesign | Small | – | ⬜ | | After B-17ak, Run D's last row: it seats Claude's recordings |
| B-17al | The skill that reviews the bots' turns (BOT-C3, C8): findings become proposals a maintainer accepts, then rows. By hand | The maintainers: the bots' poor moves found, each with its game, turn and realm | The ground for the redesign | Small | – | ⬜ | | By hand, after B-17ai: it reads turns through B-17ak's tool |
| B-17am | The skill that plays a realm (BOT-C4, C7): it states its size first and stops at the maintainer's limit. By hand | The maintainers: realms played by Claude, recorded for the league | The ground for the redesign | Small | – | ⬜ | | By hand, after B-17al |
| B-17an | The profile per alignment (BOT-S4), set against each alignment's flavour (BOT-D: Claude drafts it, the owner corrects it, answer 2). A tool. After BOT-D | The maintainers: aim 2 measured, alignment by alignment | The ground for the redesign | Small | – | ⬜ | | Last: it needs BOT-D, after Runs A to D (answer 2) |
