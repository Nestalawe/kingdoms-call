# The backlog

Every open item, in one list: what it delivers, its impact, the outcome it serves, its size, who must look at it, and
where it is. What comes next is the top of the list ([the decision](../decisions/README.md#the-decisions-on-how-the-work-runs));
each outcome is in [the goal and the road](../the-goal-and-the-road.md). The list runs in four parts:
1. [**The top, in order**](#the-top-in-order): the next rows, grouped by tranche, each with why it is there.
2. [**Next**](the-next-group-the-rebuilds-other-rows.md): the other rows of the rebuild (Phase 1, [the engine rebuilt
   on a standard TypeScript stack](../the-goal-and-the-road.md#phase-1-the-engine-rebuilt-on-a-standard-typescript-stack)),
   to place in the top soon.
3. [**Later**](the-later-group-what-serves-a-later-outcome-or-waits.md): first the rulings and the known defects
   ([the defects that change a turn's result](the-later-group-the-known-defects-that-change-a-turns-result.md),
   [the rulings to build](the-rulings-decided-not-built.md), then the words batch and the sweeps); then
   [Phase 1's later rows](the-later-group-phase-1s-later-rows.md), and the rows that serve a later outcome, or wait
   ([B-17's](the-b-17-group-the-bots-improvement-machinery.md) among them).
4. [**Not yet assessed**](#not-yet-assessed): rows whose impact no one has described yet.

Finished items are a record, in eight files: [Phase 0, and P1-01 to P1-10](finished-steps-phase-0-and-p1-01-to-p1-10.md),
[P1-11 and P1-12](finished-steps-p1-11-and-p1-12.md), P1-13 to P1-25 ([part 1](finished-steps-p1-13-to-p1-25.md),
[part 2](finished-steps-p1-13-to-p1-25-part-2.md)), [Phase 2](finished-steps-phase-2.md) and the new items (B-NN: [part 1](finished-steps-the-new-items-b-nn.md),
[part 2](finished-steps-the-new-items-b-nn-part-2.md)), and
[the known defects closed without a change](finished-steps-the-known-defects-closed-without-a-change.md).

## How to read a row

The backlog is the one place that tracks the work: no other list, file or note says what is open, or its status. Every
table in it has the same nine columns, in this order: Id, What, Impact, Outcome, Size, Maintainer ✓, Status, PR,
Why here. An item is one row: no id is an open row twice, or both open and in a finished list. A static test checks
this (`tests/static/the-backlog-tracks-each-item-one-way.test.ts`).

- **Id:** a step of the old phases keeps its id, `P<phase>-<nn>` (for example `P1-16`), because code and pull requests
  cite it. A new item gets `B-NN`; a known defect `KD-NNN`. A step built in several pull requests gets lettered rows
  (`P1-16q`), and a row split in two gets a number (`P1-16o1`, `P1-16o2`). An id is never reused or renumbered: a
  dropped item keeps its id, and the finished list names it as dropped ("KD-484, on 2026-12-29").
- **A group, not a row:** a step that is only the sum of its lettered rows (P1-23) has no row of its
  own. Its heading, under "The groups" of its file, says what it delivers and holds its decisions in force; its rows
  sit wherever the order puts them. A step with work of its own beside its rows gives that work a lettered row.
- **Folded in:** a known defect that is the same fault as another row is no row of its own. That row's What names it
  ("Folds in", then its id), so the id still leads somewhere.
- **Rescoping:** when a row has delivered part of what it says, the id keeps what was delivered, and goes to the
  finished list; the rest is a new row, with a new id.
- **What:** what the row delivers. A row that must wait for another says so at its end ("After P1-16q").
- **Impact:** one line: who notices, what changes in play or for the maintainers, and what it unblocks.
- **Outcome:** the outcome of [the road](../the-goal-and-the-road.md#the-outcomes) the row serves.
- **Size:** Small is one small pull request; Medium is one larger pull request, or two or three small ones; Large is
  a series, often in lettered rows. Sizes compare items; they are not times.
- **Maintainer ✓:** a maintainer looks before it merges
  ([dangerous paths](../../CLAUDE.md#dangerous-paths-talk-it-through-with-a-maintainer)). A row has it when it touches
  security, the database, CI and deploy, the harness, or who can see or change data, which covers how much one realm
  can see of another's (a maintainer's answer of 4 December). **🔑** in the same column: part of it needs the owner's admin access (the repository's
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
The bots' improvement machinery (B-17) works end to end: its finished rows are in the finished lists
([part 1](finished-steps-the-new-items-b-nn.md#b-17-the-bots-improvement-machinery) and
[part 2](finished-steps-the-new-items-b-nn-part-2.md#b-17-continued)).

### 1. The overnight runs pass

The full overnight run, at a random seed, isn't trusted yet: a test that leaves a detail of its world to the seed fails
on a seed where the game is right. The thirteen test files found since 27 December are mended, the last six of
them on 31 December; no full run has had all thirteen mended yet. The run on Windows is green. No row is left in
[its own file](the-top-group-1-the-overnight-runs-pass.md), which says when the group is done: 30 green seeds.

**Why here** (a maintainer's answer of 21 December): an overnight check that can be trusted comes before a faster
one; the alignment work it waited for is done.

### 2. Speeding up the work

Most of an agent's time goes on running the same checks again and again, watching CI, and the reading it does before
it starts, more than on writing code (measured over the sessions of 3 to 8 December). The whole-tree lint, which ran
out of memory in a clone holding the private plan's folder, finishes again and caches.

**Why here** (a maintainer's answer of 9 December): each of the new alignment abilities' twelve batches gains from it.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-986 | **The tool that totals where the time goes misses much of it** (found 2 January 2027; tooling, no player notices). `tools/where-the-time-goes/where-the-time-goes.ts` reads only the sessions of worktrees inside the checkout (`.claude/worktrees/`), so a worktree in a folder elsewhere isn't counted. And a command sent to the background counts about a second, because its result comes back at once; its end is a later notice. | The maintainers choose what to speed up from its totals, and they leave out most of the tests' hours | – | Small | – | 🟦 | | Every later row of the group is judged by its totals |
| B-73 | The seeded trial games and the balance matrix's replays can be played on GitHub, started by hand on a branch, in parts side by side: for trial games and baselines only. `npm test` and the browser specs stay on the computer before every push. | The maintainers: a replay of both sets took 66 minutes of a Windows laptop's time, and only one session at a time can have the laptop | – | Medium | ✓ | ⬜ | | It frees the laptop for the longest work the sessions queue for |
| B-74 | How many test files a Windows computer runs at once (3, `tests/lib/the-test-files-at-once.mts`), measured again at 3 and at 4 on an idle computer. It goes to 4 only if every test passes well inside its limit; no limit is raised and no retry added. Before it: the fault that two runs started together in one checkout can fail writing the engine's bundle on Windows. | The maintainers: every session's `npm test` before a push | – | Small | ✓ | ⬜ | | After the two rows that save more |

### 3. The new alignment abilities

B-09, re-planned on 8 December 2026 into twelve batches, one chat and one pull request each, in this order (a
maintainer's answers of 8 December). Each batch builds from its alignment's sheet in
[the sheet of the new alignment abilities](../the-goal-and-the-road.md#the-new-alignment-abilities-and-the-design-documents),
by the rules for building them that the same section gives.

**Why here** (a maintainer's answer of 8 December): the owner's key change to the game, slotted in ahead of the rebuild's
next rows. Other changes come first because every later batch reads its sight and its garrisons; then Good, the weakest
alignment; then the alignments in the order that lets each build what the later ones read.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|

### 4. What the computer realms learn from the seven played games

B-50: each suggestion of section 6 of
[the exploration](../explorations/what-the-computer-realms-should-learn-from-seven-games-a-person-played-against-them.md),
all accepted by a maintainer. Each is a choice a computer realm makes, never a rule of the game, and no change to the
Neutral alignment's abilities. Five batches, one pull request each, the next opened once the last is merged: B-50a to
c; d to f; g, h and s; i to l; m to r. B-50s came from building B-50c, not from the exploration.

**Why here** (a maintainer's answer of 16 December): it comes before every other row, in the exploration's order.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|

### 5. The bots' topic file

A lettered row of [B-32, the docs sweep](the-later-group-b-32-the-docs-sweep.md#b-32-the-docs-sweep).

**Why here** (a maintainer's answer of 6 December): the next fixes to the bots start from a guide to their code, and
BOT-V1 is done ([its file](the-b-17-group-bot-v1-a-computer-realm-plans-from-its-realms-view.md)): each computer
realm plans from its own view, so the guide describes the code as it stands.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|

### 6. The first rulings and known defects

The order, as a maintainer agreed it on 18 December, in few large batches, one pull request each:

1. [The known defects that change a turn's result](the-later-group-the-known-defects-that-change-a-turns-result.md)
   (a turn that stops first): none is open.
2. [The rulings to build](the-rulings-decided-not-built.md).
3. What a realm sees: built (the batch of 21 December).
4. The order form's and the report's forecasts: built (the batch of 22 December).
5. The words and the rulebooks' footers (P1-23ab): built (19 December, in four pull requests).
6. The computer realms' weaknesses: built (the batch of 20 December). They are not tuned again for
   [R-431](../rulings/R-431-the-races-own-abilities-are-set-aside-until-the-new-racial-abilities.md).
7. The sweeps of [Later](the-later-group-what-serves-a-later-outcome-or-waits.md#the-words-batch-and-the-sweeps): the
   tests and the tools (B-31, done), the docs (B-32), the other maintainers-only defects (B-33, done), the dead code
   (B-30, done).
8. Phase 1's later rows, then the later phases.

A batch of docs only, or of tests only, may run beside an engine batch.

### 7. Clearing the known defects

A maintainer approved this plan on 29 December 2026: every known defect open that day is in one of sixteen batches, one
pull request each (batch 10 is two), but KD-657, which waits for P2-06 and P2-07. A batch's rows are given by number
(657 is KD-657); a number with no row left is done. Each row was read against the code on that day, and
[those closed without a change](finished-steps-the-known-defects-closed-without-a-change.md) are listed with their reasons.

1. **The battles and the generals on Defend:** built.
2. **The order form and the report say what the turn will do:** built.
3. **What a realm sees, and a fallen realm:** built.
4. **The words players read:** built.
5. **Who may join a game** (the database): built.
6. **The computer realms' choices:** built.
7. **The computer realms measured again:** built.
8. **One rule written once, and dead code out:** built.
9. **Names and comments:** built.
10. **The last lint exceptions:** built.
11. **Tests that fail only on a busy computer:** built.
12. **Tests that would miss a fault:** built.
13. **The backlog's check, the tests' words and the closings:** built.
14. **The tools Claude plays a realm with:** built.
15. **The tools (Windows, the league, the proofs):** built.
16. **CI and staging:** built.

**What is left:** every batch is built. KD-657 waits for P2-06 and P2-07.

**Why here** (a maintainer's answer of 29 December): the defects players notice come first, then the computer realms, then
what only the maintainers see.

## Not yet assessed

Rows whose impact no one has described yet. The known defects start here, as `KD-` rows, in one file an area. Each
joins the top, Next or Later once its impact is assessed. A new defect gets a `KD-` row here, in its area's file (a
new `known-defects-<area>.md` where the area has none left), with the next id not yet used; the pull request that
fixes a defect deletes its row. The assessment of 5 December placed every row a maintainer could band; those left
need a ruling first (their questions come next), or are BOT-V1's, or only players' words and screens.

- [The battles](known-defects-the-battles.md)
- [The turn's rules, the orders, the items and the save](known-defects-the-rules-of-the-turn-the-orders-and-the-save.md)
- [The turn's rules, the orders, the items and the save, part 2](known-defects-the-rules-of-the-turn-the-orders-and-the-save-part-2.md)
- [The words players read: the books, the texts and the lines](known-defects-the-words-players-read.md)
- [The words players read, part 2](known-defects-the-words-players-read-part-2.md)
- [The player portal and the GM page](known-defects-the-player-portal-and-the-gm-page.md)
- [The bots](known-defects-the-bots.md)
- [The tests and the tools](known-defects-the-tests-and-the-tools.md)
- [The tests and the tools, part 2](known-defects-the-tests-and-the-tools-part-2.md)
- [The tests and the tools, part 3](known-defects-the-tests-and-the-tools-part-3.md)
