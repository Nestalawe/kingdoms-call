# The backlog: B-17, the bots' improvement machinery

Part of [the backlog](README.md), in the same columns ([how to read a row](README.md#how-to-read-a-row)): B-17's
group heading and its rows. Runs C and D are [the top's group 1](README.md#1-b-17-runs-c-and-d); the rows after them
belong to Later's [ground for the redesign](the-later-group-what-serves-a-later-outcome-or-waits.md#the-ground-for-the-redesign).

## The groups

### B-17: the bots' improvement machinery

A group, not a row ([how to read a row](README.md#how-to-read-a-row)): one repeatable way to find what the bots do
badly, change them, and prove the change made them better, as [its requirements](../explorations/the-bots-improvement-machinery-its-intent-its-outcome-and-its-requirements.md)
say (the ids BOT-S1 and so on are theirs). Impact: the maintainers get a bot change judged better or worse on the same
seeds, and a balance verdict that holds because the bots play every alignment well. Outcome: the ground for the
redesign. Its plan (27 November) is in B-17a's pull request, #868; its decisions in force, a maintainer's answers of
28 November unless a line gives its own date:
- **The order:** Run A (B-17a to f, l, m, q, r, s) is done, and Run C's B-17n, p, t to ac and ao were built early
  as its overflow; their rows are in [the finished list](finished-steps-the-new-items-b-nn.md#b-17-the-bots-improvement-machinery).
  B-17ap is done too (#896), and so is Run B (B-17g to B-17k3, overnight, as a maintainer answered on 30 November).
  Next, before the rulings and the known defects, Runs C and D, until the machinery works end to end: the known
  defects wait, and a row that meets one reports it, unless it can't be built without it (a maintainer's answer of
  2 December). Runs C and D are two runs: one overnight (B-17aq, KD-585, B-17ad1 to B-17ay, the loop), then one by
  day (B-17o1 to B-17ai, the door and the outside opponents); B-17al and B-17am are done by hand in a session with a
  maintainer; BOT-D and B-17an come after the tranche (a maintainer's answer of 2 December).
- **Each alignment ability's bot valuation lives in the bots,** in one table keyed by the ability (BOT-V5): content
  holds rules only.
- **BOT-S3's exceptions:** a set-up ability counts as used when the world is made with it; the Neutral mercenary
  discount stands in a named scenario, with its row, until the bots hire mercenaries; the Undead realm's 0% zeal is
  listed as "cannot act", its reason a maintainer's line.
- **The bots' reads beyond their realm's view are fixed now, in Run B,** each a fix with its balance report and
  BOT-S's figures; three found since (KD-590 to KD-592) wait for BOT-V1's scoping.
- **The league seats an older bot by its weights file** (B-17ad2). The base commit's bots, packaged on their own,
  wait until after BOT-V1 and the door (B-17ad3): they run today, but not faithfully seat by seat (a maintainer's
  answer of 2 December).
- **The door comes first as a refactor** (B-17o1, B-17o2): the bots' orders go through it with the bots' own typed
  extension for what the order form can't say, so no game changes. Whether the bots should plan within the form's
  choices is decided later, by the league (B-17o3, B-17o4) (a maintainer's answer of 2 December).
- **BOT-V1 is a tranche of its own,** scoped once the loop works; KD-585 (four rules that read the bots' weights) is
  fixed in Run C, `refactor-only`, since a tuned weights file mustn't change a rule (a maintainer's answer of
  2 December).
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
  reaches and the infiltration's reach differed, and are fixed by #950);
  KD-175 (two more copies of the hex step) and KD-534 (the engine's own copies of the five orders a season) agree with
  their rule too, each a `refactor-only` row outside Run B;
- the copies that differ from their rule, each a fix with its balance report: the bots' sea lift (fixed by #949) and
  their marches' reach (fixed by #950) with Run B; KD-432, KD-433, KD-465 and KD-477 after it.

No rows yet: BOT-V1's rows (the bot's input becomes its realm's view, pass by pass) are scoped as their own tranche
after Runs C and D, and BOT-P waits for B-07's tool that reads players' games as totals only.

## Run B: the bots read only what their realm sees

Run B is done: each row changed how the bots play, in its own pull request with its balance report and BOT-S's
figures. Its rows are in [the finished list](finished-steps-the-new-items-b-nn-part-2.md#b-17-continued).

## Runs C and D, and the work by hand: next, before the rulings

[The top's group 1](README.md#1-b-17-runs-c-and-d), as a maintainer placed them on 2 December. Run C's rows come first,
in one overnight run; KD-585 comes second, after B-17aq, and keeps its row in
[the bots' known defects](known-defects-the-bots-part-2.md). Run D's rows follow in a run by day, then B-17al and
B-17am by hand.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-17aq | The bots' Call to Arms threshold becomes a weight: in `src/engine/bots/missions.ts` the bots send a Call to Arms only to land with tax 4 or more, or to their capital. The engine's Call to Arms has no tax rule (any land the realm owns that isn't sea or the Wilds answers), and no ruling sets one, so the 4 is the bots' judgement within the rule: a weight. The comment that calls it the maintainer's garrison rule is wrong, and goes in the same row. `refactor-only` | The maintainers: the threshold can be tuned with the other weights; no comment calls a judgement a rule | The ground for the redesign | Small | – | ⬜ | | Run C's first: B-17v and B-17w left it, read as a rule; the tuning (B-17ah) needs it as a weight |
| B-17ad1 | Each computer realm reads the weights its seat plays: every weight a bot reads comes through one slot, set in each pass's loop over the bot realms and read live (an object's property, never a copy taken when the module loads). No seats yet, so every game reads the one weights file. `refactor-only`. After KD-585 | The maintainers: a realm can play a weights file of its own; unblocks B-17ad2 | The ground for the redesign | Small | – | ⬜ | | After KD-585: a realm's own weights must change no rule another realm reads |
| B-17ad2 | The league's set-up seats a weights file per realm (BOT-L1, A3): the turn takes it as an optional input, parsed by the weights' schema and never saved; a matrix game names its seats. A live game passes none and reads the newest weights (A15). A tool | The maintainers: an older bot's weights can sit beside a newer one's; unblocks the league | The ground for the redesign | Small | – | ⬜ | | After B-17ad1 |
| B-17ax | The matrix records each bot realm's result: won or not (a game not ended by turn 30 has no winner), its score at the Reckoning, its standing at turns 10 and 20, and each ability used or not, split by normal and hostile bots. A tool: new figures, no game plays differently | The maintainers: each alignment's win share, which the competence bar needs | The ground for the redesign | Small | – | ⬜ | | After B-17ad2: the league's report reads these figures |
| B-17ae | The league (BOT-L2, L5, L6, L7): each deal rotates seats, races and alignments, with normal and hostile bots, and is played twice on one seed with the seats swapped, so a bot against itself comes out exactly even; a quick and a full mode, both run locally, never in CI (a maintainer's answer of 2 December). A tool | The maintainers: a bot change played against the bot it replaces | The ground for the redesign | Small | – | ⬜ | | After B-17ax |
| B-17af | The league's report (BOT-L3, X7): by version, alignment and mode, the win share (with the share of games no one won beside it), the Reckoning's score, survival to turns 10 and 20, and BOT-S's figures, under the noise rule; its answer first, in game terms. A tool | The maintainers: a bot change gets its verdict | The ground for the redesign | Small | – | ⬜ | | After B-17ae |
| B-17ag | The competence bar (BOT-L4): A1's figures, the win share's margin among them, judged by the full league; the figures today's bots already miss are listed with their rows, in a list that only shrinks (BOT-W5): KD-587 and KD-588 go on it. A tool | The maintainers: each alignment's bot held to a bar | The ground for the redesign | Small | ✓ (the figures) | ⬜ | | After B-17af |
| B-17ah | The tuning tool (BOT-W4): a fixed search seed, candidates tried by the quick league, the best judged by the full league, the aims in order; local only. A tool | The maintainers: a better weights file proposed with its league report | The ground for the redesign | Small | – | ⬜ | | After B-17ag |
| B-17ay | The acceptance row: the tuning tool searches the Good realms' weights (their Call to Arms threshold and their attack margins), the full league judges the best against today's bots, and the bar checks it (a maintainer's answer of 2 December). It lands only if the league says better and the bar holds; if not, no weights change, and its pull request keeps the league's report as the proof that the loop works | Players, if it lands: the Good computer realms play better. The maintainers: the loop proven once, on real code | The ground for the redesign | Small | ✓ (it changes how live bots play, if it lands) | ⬜ | | After B-17ah, Run C's last: the Good realms are the bots' weakest alignment |
| B-17o1 | The merge's work for one realm becomes one function, which the players' loop calls (BOT-V2, the door's first part). `refactor-only` | The maintainers: one function a bot's orders can go through; unblocks B-17o2 | The ground for the redesign | Small | – | ⬜ | | Run D's first, by day, after Run C |
| B-17o2 | The bots' orders go through the player portal's door (BOT-V2): a typed adapter after the bots' plan, with the bots' own extension for what the order form can't say, so no game changes (a maintainer's answer of 2 December). `refactor-only`. After B-17o1 | The maintainers: one door for a bot's, a player's and Claude's orders | The ground for the redesign | Small | – | ⬜ | | After B-17o1 |
| B-17aj | The tool for Claude's turns (BOT-C1, C6): a seeded, synthetic game; for a realm and a turn, its report, its view and the orders its form offers. A tool | The maintainers: Claude can read a bot realm's turn; unblocks B-17ak1 | The ground for the redesign | Small | – | ⬜ | | After B-17o2: Claude's tools, needed by B-17ai |
| B-17ak1 | The tool reads an orders file (BOT-C2): checks it as the order form would, refuses an order with its reason, and plays the turn. A tool | The maintainers: Claude's orders played through the same checks as a player's | The ground for the redesign | Small | – | ⬜ | | After B-17aj |
| B-17ak2 | The recording (BOT-C5): each turn's orders kept beside the seed; a committed recording replays exactly (its test). A tool | The maintainers: a Claude-played game kept and replayed without Claude | The ground for the redesign | Small | – | ⬜ | | After B-17ak1 |
| B-17ai | Outside opponents take seats in the league (BOT-L8): the scripted realm, then Claude's recordings. After B-17ak2 | The maintainers: a bot never judged only against copies of itself | The ground for the redesign | Small | – | ⬜ | | After B-17ak2, Run D's last row: it seats Claude's recordings |
| B-17al | The skill that reviews the bots' turns (BOT-C3, C8): findings become proposals a maintainer accepts, then rows. By hand, in a session with a maintainer | The maintainers: the bots' poor moves found, each with its game, turn and realm | The ground for the redesign | Small | – | ⬜ | | By hand, after B-17ai: it reads turns through B-17ak1's tool |
| B-17am | The skill that plays a realm (BOT-C4, C7): it states its size first and stops at the maintainer's limit. By hand, in a session with a maintainer | The maintainers: realms played by Claude, recorded for the league | The ground for the redesign | Small | – | ⬜ | | By hand, after B-17al |

## After Runs C and D

In Later's [ground for the redesign](the-later-group-what-serves-a-later-outcome-or-waits.md#the-ground-for-the-redesign),
after the tranche, as a maintainer answered on 2 December. BOT-V1's scoping comes first: its rows are not written yet.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-17ad3 | The base commit's bots packaged to take a seat in the league (BOT-L1's older bot), after BOT-V1 and B-17o2: today they run, but not faithfully seat by seat (a maintainer's answer of 2 December). A tool | The maintainers: a bot change judged against the bots as a commit had them, not only their weights | The ground for the redesign | Small | – | ⬜ | | After BOT-V1 and the door |
| B-17o3 | A bot's conditional searches (a search made only if a talk goes well) planned within what a player can send, instead of the bots' extension. A change in how the bots play, judged by the league, with its balance report and BOT-S's figures | The maintainers: the bots send only what a player could; players may see the bots take fewer lairs | The ground for the redesign | Small | – | ⬜ | | After B-17o2 and the league (a maintainer's answer of 2 December) |
| B-17o4 | A bot hero's battle plan names one school, as a player's does, instead of the engine's own plan with several. A change in how the bots play, judged by the league, with its balance report and BOT-S's figures | Players: a computer realm's heroes plan their battle magic by the rule a player's follow | The ground for the redesign | Small | – | ⬜ | | After B-17o2 and the league (a maintainer's answer of 2 December) |
| B-17an | The profile per alignment (BOT-S4), set against each alignment's flavour (BOT-D: Claude drafts it, the owner corrects it, answer 2). A tool. After BOT-D | The maintainers: aim 2 measured, alignment by alignment | The ground for the redesign | Small | – | ⬜ | | Last: it needs BOT-D, after Runs A to D (answer 2), and comes after the tranche (a maintainer's answer of 2 December) |
