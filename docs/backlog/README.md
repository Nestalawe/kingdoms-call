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

### 1. Speeding up the work

Most of an agent's time goes on running the same checks again and again, watching CI, and the reading it does before
it starts, more than on writing code (measured over the sessions of 3 to 8 December). The whole-tree lint, which ran
out of memory in a clone holding the private plan's folder, finishes again and caches.

**Why here** (a maintainer's answer of 9 December): each of the new alignment abilities' twelve batches gains from it.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|

### 2. The new alignment abilities

B-09, re-planned on 8 December 2026 into twelve batches, one chat and one pull request each, in this order (a
maintainer's answers of 8 December). Each batch builds from its alignment's sheet in
[the sheet of the new alignment abilities](../the-goal-and-the-road.md#the-new-alignment-abilities-and-the-design-documents),
by the rules for building them that the same section gives.

**Why here** (a maintainer's answer of 8 December): the owner's key change to the game, slotted in ahead of the rebuild's
next rows. Other changes come first because every later batch reads its sight and its garrisons; then Good, the weakest
alignment; then the alignments in the order that lets each build what the later ones read.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|

### 3. What the computer realms learn from the seven played games

B-50: each suggestion of section 6 of
[the exploration](../explorations/what-the-computer-realms-should-learn-from-seven-games-a-person-played-against-them.md),
all accepted by a maintainer. Each is a choice a computer realm makes, never a rule of the game, and no change to the
Neutral alignment's abilities. Five batches, one pull request each, the next opened once the last is merged: B-50a to
c; d to f; g and h; i to l; m to r.

**Why here** (a maintainer's answer of 16 December): it comes before every other row, in the exploration's order.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-50a | A1: a computer realm garrisons what it holds, more in the capital and on holy ground; its king comes home when an enemy host is near | Players: land taken from a computer realm has to be fought for | Phase 1 | Medium | – | 🟦 | | Land lost unguarded was the commonest fault |
| B-50b | A2: it declares war only with the gold, a host in reach, and no other war it can fight | Players: fewer wars in name only | Phase 1 | Medium | – | 🟦 | | With B-50a |
| B-50c | A3: it keeps its wages under its taxes: fewer idle heroes, never an empty treasury by choice | Players: its hosts no longer melt away unpaid | Phase 1 | Medium | – | 🟦 | | Pays for B-50a's garrisons |
| B-50d | N1: a Neutral realm's heroes with no host buy the cheapest land in reach first. After B-50c | Players: Neutral realms grow by gold | Phase 1 | Medium | – | ⬜ | | Neutral's own, the best tested by play |
| B-50e | N2: it hires the bands just freed at its capital before its home recruits | Players: the mercenaries' ability shows | Phase 1 | Small | – | ⬜ | | With B-50d |
| B-50f | N3: it covers the land it buys with a host, and makes no pact it can't guard | Players: bought land isn't free to take | Phase 1 | Medium | – | ⬜ | | With B-50d |
| B-50g | A4: it reads its last battle: no attack at worse than even odds on a host that just beat it; a halved host goes home. After B-50f | Players: fewer hopeless attacks | Phase 1 | Medium | – | ⬜ | | Every alignment's, after the first wars are sound |
| B-50h | A5: a hero alone always has a job | Players: busier rival heroes | Phase 1 | Medium | – | ⬜ | | With B-50g |
| B-50i | A6: a second host once the king leads six companies. After B-50h | Players: attacks on two fronts | Phase 1 | Medium | – | ⬜ | | Needs B-50c's gold |
| B-50j | A7: a king's fight plan suits his Melee | Players: strong kings stand and fight | Phase 1 | Small | – | ⬜ | | With B-50i |
| B-50k | N4: a Neutral realm spies before it attacks a king | Players: its spies matter | Phase 1 | Small | – | ⬜ | | With B-50i |
| B-50l | N5: it leaves Embargo, Ransom and Guilds until its land is safe | Players: steadier Neutral realms | Phase 1 | Small | – | ⬜ | | With B-50i |
| B-50m | U1: Undead realms blight only poor land, and raise the dead where they lie. After B-50l | Players: larger Undead hosts | Phase 1 | Medium | – | ⬜ | | Each alignment's own come last |
| B-50n | D1: Divine realms consecrate fresh conquests, recruit on holy ground, and time the crusade | Players: the crusade bites | Phase 1 | Medium | – | ⬜ | | With B-50m |
| B-50o | G1: Good realms spend their hoard on garrisons and a second column | Players: Good realms press harder | Phase 1 | Small | – | ⬜ | | With B-50m |
| B-50p | W1: Druidic realms grow the Wild only where beasts will stand, later in the game | Players: the Wild where it matters | Phase 1 | Small | – | ⬜ | | With B-50m |
| B-50q | P1: Pagan realms hold the Rite of Awakening first, and spend Favour to win a fight | Players: stronger Pagan openings | Phase 1 | Small | – | ⬜ | | With B-50m |
| B-50r | E1: Evil realms' lone heroes lay Terror on rivals' land | Players: Evil is felt from afar | Phase 1 | Small | – | ⬜ | | With B-50m |

### 4. The bots' topic file

A lettered row of [B-32, the docs sweep](the-later-group-b-32-the-docs-sweep.md#b-32-the-docs-sweep).

**Why here** (a maintainer's answer of 6 December): the next fixes to the bots start from a guide to their code, and
BOT-V1 is done ([its file](the-b-17-group-bot-v1-a-computer-realm-plans-from-its-realms-view.md)): each computer
realm plans from its own view, so the guide describes the code as it stands.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-32e | The bots' topic file: a guide in `docs/architecture/` to the bots' code (how a computer realm plans its turn from its realm's view, its weights, and the league that judges a change to them), linked from ARCHITECTURE.md and from the search guide's table of areas | Agents and the maintainers: a change to the bots starts from a guide, not from reading their code whole | Phase 1 | Medium | – | ⬜ | | After BOT-V1: the next bots fixes start from it |

### 5. The first rulings and known defects

After the bots' topic file, the rulings and the known defects come by the default order:
[Later's first group](the-later-group-what-serves-a-later-outcome-or-waits.md#the-rulings-and-the-known-defects-after-the-rebuild)
in its order, then [the known defects that change a turn's result](the-later-group-the-known-defects-that-change-a-turns-result.md)
(a turn that stops first), then [the rulings to build](the-rulings-decided-not-built.md), then the words batch and the
sweeps ([Later](the-later-group-what-serves-a-later-outcome-or-waits.md#the-words-batch-and-the-sweeps)). The rows on
what a realm sees (KD-049, P1-23j, P1-23h, P1-23i, P1-23ag, P1-23bd, P1-23bg, B-45, and the defects marked ✓) wait for a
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
- [The words players read, part 2](known-defects-the-words-players-read-part-2.md)
- [The player portal and the GM page](known-defects-the-player-portal-and-the-gm-page.md)
- [The bots](known-defects-the-bots.md)
- [The tests and the tools](known-defects-the-tests-and-the-tools.md)
- [The tests and the tools, part 2](known-defects-the-tests-and-the-tools-part-2.md)
