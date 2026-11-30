# The backlog: B-17, the bots' improvement machinery

Part of [the backlog](README.md), in the same columns ([how to read a row](README.md#how-to-read-a-row)): B-17's
group heading and its rows. Run B's rows are in [the top's group 1](README.md#1-b-17-the-counts-fix-then-run-b);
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
  B-17ap is done too (#896). Next, before the rest of the rulings, Run B (B-17g to B-17k3): it runs overnight, as a
  maintainer answered on 30 November. Run C's rest (B-17o, aq) and Run D (B-17ad to ai, aj, ak) after the rulings.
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
- **A computer realm a human realm declares war on** bears a grudge against that realm from the next turn: it offers
  it no treaty again unless that realm grows far stronger than it, when it treats to survive until the gap narrows
  (the grudge's truce), and it goes to war on it only if its own war assessment says so (as built, #925;
  a maintainer's answer of 1 December).
- **A rival hero the bots know nothing of** counts as 20 hit points in their duel forecasts (as built, #927): the
  bots' judgement, not a rule (a maintainer's answer of 1 December).

Its known defects, each keeping its id and its row in the bots' known defects
([part 1](known-defects-the-bots.md), [part 2](known-defects-the-bots-part-2.md)):
- the bots' copies of a rule that agree with it, made to ask the rule by B-17l and B-17m (the move
  reaches, KD-519, and the infiltration's reach, KD-523, folded into KD-519, differ and go with the copies below);
  KD-175 (two more copies of the hex step) and KD-534 (the engine's own copies of the five orders a season) agree with
  their rule too, each a `refactor-only` row outside Run B;
- the copies that differ from their rule, each a fix with its balance report: KD-466, KD-165 and KD-519 (with
  KD-523) in the top's group 1, with Run B; KD-432, KD-433, KD-465 and KD-477 after it.

No rows yet: BOT-V1's rows (the bot's input becomes its realm's view, pass by pass) are scoped after Run B, and BOT-P
waits for B-07's tool that reads players' games as totals only.

## Run B: the bots read only what their realm sees

Run B runs overnight, as a maintainer answered on 30 November, after #896. Each row changes how the bots
play: its own pull request, with its balance report and BOT-S's figures; a row that ends a read empties its entry in
B-17f's list. B-17au, a tool row, changes no game. The maintainers' answers of 1 December place each row in
[the top's group 1](README.md#1-b-17-the-counts-fix-then-run-b).

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-17j3 | The bots read only what their realm sees (B-17j's part 3 of 3), "The bots choose where to march from their own realm's map": a host's next province and a fleet's or flying column's target, only among the provinces the realm's map shows; a never-mapped province beside its land still counts as open frontier. After #941: its play met a garrison's rally mark left in the save, which #941 fixes | The maintainers: the bots keep R-043 on this read; the balance baselines move; B-17f's entry for B-17j empty | The ground for the redesign | Small | ✓ | ⬜ | | After #941: a maintainer's answer of 1 December fixes the garrison's rally mark first |
| B-17au | A required named scenario for each alignment ability the matrix's games show in only one or two games, so the ability check no longer hangs on the games' luck: a maintainer's answer of 1 December lets the check's list take this new kind of entry. A tool | The maintainers: a row that reshapes play is no longer stopped because a rare ability's one game changed; unblocks B-17j2 | The ground for the redesign | Medium | ✓ (the harness) | ⬜ | | After KD-466: a maintainer's answer of 1 December puts it before B-17j2 |
| B-17j2 | The bots read only what their realm sees (B-17j's part 2 of 3), "The bots weigh a province by their own realm's map": a far province, a second front and a war's prize, weighed by the realm's map, its holder as the report last gave it. After B-17au: its reshaped play leaves set B with a rare ability in no game, which B-17au's scenario covers | The maintainers: the bots keep R-043 on this read; the balance baselines move | The ground for the redesign | Small | ✓ | ⬜ | | After B-17au: a maintainer's answer of 1 December adds the scenario first |
| B-17h2 | The bots read only what their realm sees (B-17h's part 2 of 3), "The bots plan their turn from their realm's diplomacy as it stood when the turn began": when a rival breaks the peace this turn without warning, its victim plans as if it already knew; instead, a bot plans from its relations at the start of the turn, plus its own declarations. Its play leads an Orcish Undead realm into KD-483, so the ability check names KD-483 as its one known exception until KD-483 is fixed (a maintainer's answer of 1 December). Until it is built, B-17f's list keeps B-17h (its variation B-17h (4)); it adds back to that variation its keeper of the relations as the turn began | The maintainers: the bots keep R-043 on this read; the balance baselines move | The ground for the redesign | Small | ✓ | ⬜ | | After B-17j2: a maintainer's answer of 1 December lets it go ahead with KD-483 as the check's exception |
| B-17av | A computer realm that holds the Loremaster weighs a met rival by the discoveries its board shows, as the bots weigh a rival by the gold the Vaultkeeper's board shows (a maintainer's answer of 1 December) | Players: a computer realm holding the title plans as a player holding it could; the balance baselines move | The ground for the redesign | Small | ✓ | ⬜ | | After KD-519: a later bots row, as a maintainer's answer of 1 December asked |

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
