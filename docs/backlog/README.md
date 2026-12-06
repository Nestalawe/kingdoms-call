# The backlog

Every open item, in one list: what it delivers, its impact, the outcome it serves, its size, who must look at it, and
where it is. What comes next is the top of the list ([the decision](../decisions/README.md#the-decisions-on-how-the-work-runs));
each outcome is in [the goal and the road](../the-goal-and-the-road.md). The list runs in four parts:
1. [**The top, in order**](#the-top-in-order): the next rows, grouped by tranche, each with why it is there.
2. [**Next**](the-next-group-the-rebuilds-other-rows.md): the rebuild's other rows, to place
   in the top soon.
3. [**Later**](the-later-group-what-serves-a-later-outcome-or-waits.md): first the rulings and the known defects
   ([the defects that change a turn's result](the-later-group-the-known-defects-that-change-a-turns-result.md),
   [the rulings to build](the-rulings-decided-not-built.md), then the words batch and the sweeps); then
   [Phase 1's later rows](the-later-group-phase-1s-later-rows.md), and the rows that serve a later outcome, or wait
   ([B-17's](the-b-17-group-the-bots-improvement-machinery.md) among them).
4. [**Not yet assessed**](#not-yet-assessed): rows whose impact no one has described yet.

Finished items are a record, in six files: [Phase 0, and P1-01 to P1-10](finished-steps-phase-0-and-p1-01-to-p1-10.md),
[P1-11 and P1-12](finished-steps-p1-11-and-p1-12.md), P1-13 to P1-25 ([part 1](finished-steps-p1-13-to-p1-25.md),
[part 2](finished-steps-p1-13-to-p1-25-part-2.md)) and the new items (B-NN: [part 1](finished-steps-the-new-items-b-nn.md),
[part 2](finished-steps-the-new-items-b-nn-part-2.md)).

## How to read a row

The backlog is the one place that tracks the work: no other list, file or note says what is open, or its status. Every
table in it has the same nine columns, in this order: Id, What, Impact, Outcome, Size, Maintainer ✓, Status, PR,
Why here. An item is one row: no id is an open row twice, or both open and in a finished list. A static test checks
this (`tests/static/the-backlog-tracks-each-item-one-way.test.ts`).

- **Id:** a step of the old phases keeps its id, `P<phase>-<nn>` (for example `P1-16`), because code and pull requests
  cite it. A new item gets `B-NN`; a known defect `KD-NNN`. A step built in several pull requests gets lettered rows
  (`P1-16q`), and a row split in two gets a number (`P1-16o1`, `P1-16o2`). An id is never reused or renumbered: a
  dropped item keeps its id, and the finished list names it as dropped.
- **A group, not a row:** a step that is only the sum of its lettered rows (P1-23) has no row of its
  own. Its heading, under "The groups" of its file, says what it delivers and holds its decisions in force; its rows
  sit wherever the order puts them. A step with work of its own beside its rows gives that work a lettered row.
- **Folded in:** a known defect that is the same fault as another row is no row of its own. That row's What names it
  ("Folds in KD-145"), so the id still leads somewhere.
- **Rescoping:** when a row has delivered part of what it says, the id keeps what was delivered, and goes to the
  finished list; the rest is a new row, with a new id.
- **What:** what the row delivers. A row that must wait for another says so at its end ("After P1-16q").
- **Impact:** one line: who notices, what changes in play or for the maintainers, and what it unblocks.
- **Outcome:** the outcome of [the road](../the-goal-and-the-road.md#the-outcomes) the row serves.
- **Size:** Small is one small pull request; Medium is one larger pull request, or two or three small ones; Large is
  a series, often in lettered rows. Sizes compare items; they are not times.
- **Maintainer ✓:** talk it through with a maintainer before it merges
  ([D-07](../decisions/README.md#the-sites-decisions-d-01-to-d-13)). It touches security, the database, CI and deploy,
  the harness, or who can see or change data, which covers how much one realm can see of another's (a maintainer's
  answer of 4 December). **🔑** in the same column: part of it needs the owner's admin access (the repository's
  settings, a production approval, Supabase's live project, or the owner's claude.ai Project). Either maintainer can pick up any
  other item, or start an agent on it. An agent does each item unless the row says otherwise.
- **Status:** one of three: ⬜ not started · 🟦 in progress · ⏸ waiting or deferred (the What says for what). A row
  whose PR column lists a merged pull request is 🟦 at least. Once every part is merged, the row leaves for a finished
  list, with its pull requests; a dropped row leaves too, and the finished list names it as dropped.
- **PR:** the pull requests so far; a step's finished rows are in the finished list.
- **Why here:** in the top and in Later's first group, one line of reasoning for the row's place; elsewhere empty.
- **Unit:** a set of steps that go together, in a fixed order (expand, wait, then contract), because doing only part of
  it would break the live site. Unit A, the cutover (P0-07 to P0-11), and Unit B (P0-20, then P0-21) are done. Unit C
  is P2-06, then a wait, then P2-07.

## The top, in order

What comes next is the first row of the first group. The top is grouped by tranche, a heading a group, its rows in
order; inside a group, the rows' "After" decides the order. The order of work is this list's order, and lives only
here: each row is placed by [the default order](../ways-of-working/ordering-the-backlog-by-impact.md#3-compare-it-with-its-neighbours)
of ordering the backlog, and a maintainer validates its place.
T6 and T7, the rebuild's other tranches, and B-17's Runs A to D are done: their rows are in the finished lists (B-17's
[part 1](finished-steps-the-new-items-b-nn.md#b-17-the-bots-improvement-machinery) and
[part 2](finished-steps-the-new-items-b-nn-part-2.md#b-17-continued)). The bots' improvement machinery works end to end.

### 1. The handover's docs fixes

The routes through the docs, set right before the owner's own sessions start: every guide found from the reading
order, the pull request template, one home for each word and fact, roles in place of people's names, and one way to
merge. One stack, in this order.

**Why here** (a maintainer's answer of 6 December): before the handover, so that the owner's first sessions follow the
right routes through the docs, and merge one way.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-35 | Every topic file reachable from the overview: ARCHITECTURE.md links each topic file of `docs/architecture/` (eleven have no link there), and names the Imperial Titles beside the minor titles; CLAUDE.md's table links the ways of working's index, and its rule on private data links its file; each entry of the traps links its detail; each link's label names its target; the review skill's description covers any pull request, not only a batch's | Agents and the maintainers: each guide is found from the reading order, so a session reads the right one before it changes a part; unblocks B-42 | Phase 1 | Small | – | ⬜ | | First: the rows after it link to the files it makes reachable |
| B-36 | The pull request template: the section for playtesters first, deleted when players notice nothing; a row's title as `[<row id>] …` and its branch named from its id, in the template, the roles table and the six kinds' table; the `db` test level among the levels; no Node version in its example. `.github/` is a dangerous path (its warning) | Maintainers and playtesters: each pull request opens with what players notice, and names its row the same way | Phase 1 | Small | – | ⬜ | | Every pull request starts from it; small |
| B-37 | A glossary, and one home for each fact: ARCHITECTURE.md explains the words the docs use without explaining them (a row's id, a tranche, a stack, a run, a unit, the matrix, the ratchet, the balance report, BOT-V1, the Overlord, a realm's view), and how to read a step's id and an old "Decision N"; the facts written in several places (the Node version, when a maintainer looks at a change before it merges, a migration waiting to go live, a stacked pull request, staging, the checks before a push) each keep one home, the others linking it | Agents and the owner: a word is looked up in one place, and a fact changes in one file | Phase 1 | Small | – | ⬜ | | The words the rows after it use get their home first |
| B-38 | The handover's wording: roles, not people's names, in what the tools and CI say and in the guides (the Stop hook's last message, the dangerous paths' warning and its script, the deploy's approval, the root README, `tests/README.md` and the tools' READMEs), and the names test extended to them; the roles table as it stands after the handover; the rule itself where a doc cites the old plan's "Decision N" or a step's history; `gh stack` for a stack and `gh pr` or GitHub's Merge button for one pull request, the ways to merge. It builds B-03's part in `.github/`, the READMEs and `tools/`, and fixes KD-399 (its row deleted). Dangerous paths (`.github/`, `tools/hooks/`) | Maintainers: each message and guide says "a maintainer", as the docs do, so no session sends work to a person by name | Phase 1 | Small | ✓ | ⬜ | | After B-37, whose homes it links |
| B-44 | The merge helper kc-merge removed: `tools/merging/` (the tool and its README), its unit test, the steps of CI and the nightly that install zsh to run it, its lines in the harness test and the list of tests, and every other place that names it (the trap, the root README, the tools' map of imports). It fixes KD-286 and KD-575 (their rows deleted). Dangerous paths (`.github/`, `tests/static/harness.test.ts`) | Maintainers: one way to merge stays, and CI no longer installs zsh | Phase 1 | Small | ✓ | ⬜ | | Last: B-38 names the ways to merge first |

### 2. Ready for the owner's sessions

**Why here** (a maintainer's answer of 6 December): the owner's first "what next?" reads the top of this list, so it is
made current first; a maintainer's answers take days, so the questions go early; the owner's own runs need a run
written down.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-39 | The backlog made current: the top and Next say what is left and what comes next (no empty group, no history restated, the rows waiting for a maintainer marked ⏸); a row whose pull requests have all merged leaves, or is rescoped; an After already met is dropped; the sweeps' rows stop naming a finished step as the change that will fix them, and name `.ts` files, not `.js`; the road gives each part of the redesign's ground its state. It edits KD-359 and KD-395 (each half fixed) and KD-213 (its first part gone) | The owner and the maintainers: a session's first "what next?" reads a top that is true | Phase 1 | Small | – | ⬜ | | First: the owner's first "what next?" reads the top |
| B-41 | Three questions for the maintainers: whether the Sage's level-8 perk raises the tax of the province he stands in, as [R-059](../rulings/R-059-sage-level-8.md) says, or only of one his realm holds, as the game does; whether an Undead realm can roll zeal ([R-030](../rulings/R-030-fervour.md) says never; KD-483 finds a case that does); and whether every migration is tried on staging, or only when its risk asks (two docs say each). Each answer becomes a ruling or a decision in the pull request after | The maintainers: three places where the docs and the game disagree get an answer, not a guess | Phase 1 | Small | – | ⬜ | | Early: the answers take days |
| B-43 | The ways of working for the owner: a file on running work while no one watches (a job that wakes the run, an agent stopped by an error resumed with a message, the run's folder kept outside `/tmp`, a fresh sign-in before it is left, how many rows to queue); the other rules for runs, each in the doc it belongs to; a heartbeat script in `tools/` that takes its paths as arguments, with a test | The owner: runs that go on unwatched, by the same rules as the maintainers' runs | Phase 1 | Medium | – | ⬜ | | The owner's runs need a run defined |

### 3. BOT-V1, each computer realm plans from its own view

B-17 is a group ([its heading and its rows](the-b-17-group-the-bots-improvement-machinery.md#b-17-the-bots-improvement-machinery)).
BOT-V1 makes a computer realm plan from its realm's view. The move is built. #1019 built the bots' input (B-17cf),
the check on a realm's own forces (B-17cr) and most fixes; #1020 built the heir (B-17cs), the fixes' tails, B-17ct and
most of B-17cg to B-17cj: one commit a row, with one proof at the end (a maintainer's answer of 5 December). What is
left, in [its own file](the-b-17-group-bot-v1-a-computer-realm-plans-from-its-realms-view.md): KD-567 of B-17cb
(waiting on question 203), the rest of B-17cg to B-17cj (the helpers that still take the saved game, and the reads the
switched functions make themselves), then B-17ck. #1019 also found KD-635, KD-636 and KD-637, and #1020 found KD-638
(not yet assessed).

**Why here** (a maintainer's answers of 3, 4 and 5 December): BOT-V1 is the next change to how the bots play, and
the work most at hand. It comes before the new alignment abilities, so that their balance reports measure the
abilities, not a bots fix landing beside them.

### 4. The bots' topic file

A lettered row of [B-32, the docs sweep](the-later-group-b-32-the-docs-sweep.md#b-32-the-docs-sweep).

**Why here** (a maintainer's answer of 6 December): the next fixes to the bots start from a guide to their code, and
the guide describes BOT-V1's code once B-17ck is built.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-32e | The bots' topic file: a guide in `docs/architecture/` to the bots' code (how a computer realm plans its turn from its realm's view, its weights, and the league that judges a change to them), linked from ARCHITECTURE.md and from the search guide's table of areas. After B-17ck | Agents and the maintainers: a change to the bots starts from a guide, not from reading their code whole | Phase 1 | Medium | – | ⬜ | | After BOT-V1: the next bots fixes start from it |

### 5. The tools' defects found building Runs C and D

Placed before the rulings by a maintainer's answer of 3 December, so that the tools that judge a bot change and play a
realm are sound when BOT-V1's rows start. Each of them is fixed, so the group holds no row.

### 6. The first rulings and known defects

After group 5, the rulings and the known defects come by the default order:
[Later's first group](the-later-group-what-serves-a-later-outcome-or-waits.md#the-rulings-and-the-known-defects-after-the-rebuild)
in its order, then [the known defects that change a turn's result](the-later-group-the-known-defects-that-change-a-turns-result.md)
(a turn that stops first), then [the rulings to build](the-rulings-decided-not-built.md), then the words batch and the
sweeps ([Later](the-later-group-what-serves-a-later-outcome-or-waits.md#the-words-batch-and-the-sweeps)). The rows on
what a realm sees (KD-049, P1-23j, P1-23h, P1-23i, P1-23ag, P1-23bd, P1-23bg, and the defects marked ✓) wait for a
maintainer's day: the next rows are the known defects that change a turn's result.

## Not yet assessed

Rows whose impact no one has described yet. The known defects start here, as `KD-` rows, in one file an area. Each
joins the top, Next or Later once its impact is assessed. A new defect gets a `KD-` row here, in its area's file (a
new `known-defects-<area>.md` where the area has none left), with the next id not yet used; the pull request that
fixes a defect deletes its row. The assessment of 5 December placed every row a maintainer could band; those left
need a ruling first (their questions come next), or are BOT-V1's, or only players' words and screens.

- [The battles](known-defects-the-battles.md)
- [The turn's rules, the orders, the items and the save](known-defects-the-rules-of-the-turn-the-orders-and-the-save.md)
- [The words players read: the books, the texts and the lines](known-defects-the-words-players-read.md)
- [The player portal and the GM page](known-defects-the-player-portal-and-the-gm-page.md)
- [The bots](known-defects-the-bots.md)
- [The tests and the tools](known-defects-the-tests-and-the-tools.md)
