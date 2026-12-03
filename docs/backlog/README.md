# The backlog

Every open item, in one list: what it delivers, its impact, the outcome it serves, its size, who must look at it, and
where it is. What comes next is the top of the list ([the decision](../decisions/README.md#the-decisions-on-how-the-work-runs));
each outcome is in [the goal and the road](../the-goal-and-the-road.md). The list runs in four parts:
1. [**The top, in order**](#the-top-in-order): the next rows, grouped by tranche, each with why it is there.
2. [**Next**](the-next-group-the-rebuilds-other-rows.md): the rebuild's other rows, to place
   in the top soon.
3. [**Later**](the-later-group-what-serves-a-later-outcome-or-waits.md): first the rulings and the known defects,
   with [the rulings to build](the-rulings-decided-not-built.md); then [Phase 1's later rows](the-later-group-phase-1s-later-rows.md),
   and the rows that serve a later outcome, or wait ([B-17's](the-b-17-group-the-bots-improvement-machinery.md) among them).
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
  ([D-07](../decisions/README.md#the-sites-decisions-d-01-to-d-13)). It touches security, the database, CI and deploy, or
  the harness. **🔑** in the same column: part of it needs the owner's admin access (the repository's settings, a
  production approval, Supabase's live project, or the owner's claude.ai Project). Either maintainer can pick up any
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

### 1. BOT-V1's scoping

B-17 is a group ([its heading and its rows](the-b-17-group-the-bots-improvement-machinery.md#b-17-the-bots-improvement-machinery)).
BOT-V1 makes the bots' input their realm's view, pass by pass. Its scoping comes first, and changes nothing: a plan,
what it finds, and questions for the maintainers. It has no row yet: its rows are written in
[B-17's file](the-b-17-group-the-bots-improvement-machinery.md#after-runs-c-and-d) once the questions are answered.

**Why here** (a maintainer's answer of 3 December): BOT-V1 is the next change to how the bots play; scoped first, its
questions reach the maintainers while the rows below are built.

### 2. The tools' defects found building Runs C and D

Placed from Not yet assessed by a maintainer's answer of 3 December: before the rulings, so the tools that judge a bot
change and play a realm are sound when BOT-V1's rows start. Three tests near their time limit are made fast among them,
with no row of their own.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-605 | **The sheet of a realm's turn shows a fallen hero with a place and his health, as if he lived** (found 2026-12-03 in B-17am's acceptance; nothing a player notices: Claude's tools only). `theSheetOfARealmsTurn` (`tools/claudes-turns/the-sheet-a-person-or-claude-reads-first-of-a-realms-turn.ts`) writes every hero of the report the same way and adds ", fallen" when he isn't alive. So a hero slain at a guarded province reads "fallen: at <his realm's capital>; hp 15/15", from the fields the report still holds for him. A session can count him among its heroes. Fix: a fallen hero gets a short line with no place, health or armies, tested at level 1 on a staged report. | A session that plays a realm, and the maintainer reading it: a fallen hero no longer reads as one still to command | The ground for the redesign | Small | – | ⬜ | | First: every turn Claude plays starts from this sheet; Small |
| KD-598 | **`npm run league -- --from` overwrites an earlier report beside its input, whatever `--out` says** (found 2026-12-03 building B-17ba, #970; tooling, nothing a player notices). In `league-run.ts`, `--from FILE` writes `FILE`'s report and bar to `FILE-report.md` and `.json` and ignores `--out`, so reading an old league again replaces the report kept beside it Fix: honour `--out`, or refuse it with `--from` | The maintainers: a kept league report is never lost to a second reading of its games | The ground for the redesign | Small | – | ⬜ | | A lost report is a lost verdict on a bot change; Small |
| KD-600 | **A weights file the schema accepts can crash the bots' plan** (found 2026-12-03 building B-17ai, in a league run of a made-up weights file). With `theLeastAttacksAGeneralPlansForAForcedMarchBetweenThem` at 1 (the schema takes any number; the newest file holds 2), the forced march step of `runBotPhaseOne` (`bots/phase-one.ts`) reads `theAttackAt(atk, 1)` on a general with one attack, and the turn fails. Every weight halved crashed 22 of the quick league's 112 games. Live games read the newest weights, so they are unaffected. The fix: the schema takes a whole number of 2 or more, or the step reads a second attack only when there is one | The maintainers: a tuned weights file that would break a computer realm's turn is turned away before a league plays it | The ground for the redesign | Small | – | ⬜ | | A tuning that crashes games gives no verdict; Small |
| KD-601 | **The proof tools and the balance matrix reach each other through a test helper** (found 2026-12-03 by #976's review; tooling, nothing a player notices). `tests/lib/boot.ts` loads the database-call recorder from `tools/proof/every-database-call-a-page-makes.ts` (a type import, and a `require` when `KC_RECORD_DATABASE_CALLS` is set). The matrix and Claude's tools boot their pages through `boot.ts`, and `proof/` uses `balance/`, so the two tools reach each other. The tools map reads only imports inside `tools/`, so its test can't see it. Other helpers in `tests/lib/` import the tools' libraries, and one (used only by tests) the league: one way. Fix: move the recorder into `tests/lib/`, in the PR that decides whether it joins `ENGINE_PATHS` (the harness test's helper walk would ask for it today) | The maintainers: the proof tools and the balance matrix no longer reach each other, so the tools map tells the truth | The ground for the redesign | Small | – | ⬜ | | A move, no game changes; Small, before the larger KD-599 |
| KD-599 | **The orders tool can't send every order as the form does** (found 2026-12-03 reviewing B-17ak1, #972; tooling, nothing a player notices). The form's copy (`the-orders-the-player-portal-sends.ts`) lacks a Search Lair's province after a Move, Search Feature's, and the hired, raised and charmed heroes' cards: the tool refuses those orders. Fix: send the booted form's own payload | The maintainers: Claude's tools can send every order the order form offers, so a played realm isn't kept from an order | The ground for the redesign | Medium | – | ⬜ | | Last: the largest of the five |

### 3. The first rulings and known defects

After group 2, the rulings and the known defects come by the default order:
[Later's first group](the-later-group-what-serves-a-later-outcome-or-waits.md#the-rulings-and-the-known-defects-after-the-rebuild)
in its order, then [the rulings to build](the-rulings-decided-not-built.md) in their file's
order. The rows on what a realm sees (KD-049, P1-23j, P1-23h, P1-23i, P1-23ag, P1-23bd, P1-23bg) wait for a
maintainer's day, so they are not in this list: the next rows are the rulings to build, in their file's order.

## Not yet assessed

Rows whose impact no one has described yet. The known defects start here, as `KD-` rows, in one file an area. Each
joins the top, Next or Later once its impact is assessed. A new defect gets a `KD-` row here, in its area's
file, with the next id not yet used; the pull request that fixes a defect deletes its row.

- [The battles](known-defects-the-battles.md)
- The turn's rules, the orders, the items and the save: [part 1](known-defects-the-rules-of-the-turn-the-orders-and-the-save-part-1.md), [part 2](known-defects-the-rules-of-the-turn-the-orders-and-the-save-part-2.md)
- The words players read: the books, the texts and the lines: [part 1](known-defects-the-words-players-read-part-1.md), [part 2](known-defects-the-words-players-read-part-2.md), [part 3](known-defects-the-words-players-read-part-3.md)
- The player portal and the GM page: [part 1](known-defects-the-player-portal-and-the-gm-page.md), [part 2](known-defects-the-player-portal-and-the-gm-page-part-2.md)
- The bots: [part 1](known-defects-the-bots.md), [part 2](known-defects-the-bots-part-2.md)
- Dead code, and conditions that never change a value: [part 1](known-defects-dead-code-and-conditions-that-never-change-a-value-part-1.md), [part 2](known-defects-dead-code-and-conditions-that-never-change-a-value-part-2.md), [part 3](known-defects-dead-code-and-conditions-that-never-change-a-value-part-3.md)
- The tests, and checks that can't fail: [part 1](known-defects-the-tests-and-checks-that-cannot-fail-part-1.md), [part 2](known-defects-the-tests-and-checks-that-cannot-fail-part-2.md)
- The tools, CI and the harness: [part 1](known-defects-the-tools-ci-and-the-harness-part-1.md), [part 2](known-defects-the-tools-ci-and-the-harness-part-2.md), [part 3](known-defects-the-tools-ci-and-the-harness-part-3.md)
- [The docs and the comments in the code](known-defects-the-docs-and-the-comments.md)
