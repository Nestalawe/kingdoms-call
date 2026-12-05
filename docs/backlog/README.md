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

### 1. BOT-V1, each computer realm plans from its own view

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

### 2. The tools' defects found building Runs C and D

Placed before the rulings by a maintainer's answer of 3 December, so that the tools that judge a bot change and play a
realm are sound when BOT-V1's rows start. Each of them is fixed, so the group holds no row.

### 3. The first rulings and known defects

After group 2, the rulings and the known defects come by the default order:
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
