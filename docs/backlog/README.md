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
| B-48a | `npm run check` runs only the tests a change can reach: the static level, the tests that import a changed file (followed through `src/` too), and the tests that load the engine in a way imports can't show; the 62-second simulation of what the bots can't see (R-043) runs in CI and the nightly run only (a maintainer's answer of 9 December) | Agents: the check before a session stops takes seconds where it took about 100 s; nothing a player notices | Phase 1 | Small | ✓ | ⬜ | | Speeds every row and batch after it |
| B-48b | How the work runs, four changes: every number or choice an item doesn't give is asked at the plan's stop; a step's last pull request moves its own row to the finished list; a helper agent reads a short list made for its kind of work, not the whole reading order; CI is watched in the background, not polled. After B-48a | Maintainers: fewer follow-up pull requests and fewer round trips; agents start sooner | Phase 1 | Medium | ✓ | ⬜ | | Speeds every batch; after B-48a, whose check it describes |
| B-48c | A skill for speeding up the work safely: how to measure where an agent's time goes (a tool that prints totals by kind, never a session's text), the safe changes and how to make each, the ones that need a maintainer, and which steps may use a cheaper model (a maintainer's answer of 9 December). After B-48b | Maintainers: can find and remove the next slowdown themselves | Phase 1 | Small | ✓ | ⬜ | | Last: it describes B-48a and B-48b |
| B-48d | R-043's simulation of what the bots can't see proves the same with fewer or shorter bot games: it takes about 83 s under a full run's load, 15% of the test levels' time (measured 9 December on a 14-core Mac) | Maintainers and agents: `npm test` and CI finish sooner, on Windows most; nothing a player notices | Phase 1 | Small | – | ⬜ | | The longest test file; every run waits for it |
| B-48e | The league's test and the padding orders' test prove the same on fewer turns: about 27 s and 24 s under load, each playing whole bot games | As B-48d | Phase 1 | Small | – | ⬜ | | The next longest after R-043 |
| B-48f | The four slowest static tests share their work or plant less: the harness (21 s), the rule registry's compile (18 s), the architecture rules' planted imports (15 s) and the pages' build (13 s), each starting a compiler or a build | As B-48d; the static level runs in every check | Phase 1 | Medium | ✓ | ⬜ | | The static level runs in every check |
| B-48g | Three slow unit and scenario tests prove the same with less: the turn's properties (15 s), the mutant scorer (12 s) and the source read by its syntax tree (9 s) | As B-48d | Phase 1 | Small | – | ⬜ | | Last of the slow files that stand out |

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
| B-09b | Good, part 1: Shield of the Realm, the Victor's Choice, the vows, Loyal hearts and the alignment skill; Good's old abilities go, and the question of Sacred Oaths and Blood Runes once a creed's zeal is gone is asked. Builds a skill that counts levels higher, and the Defend that rides out 2 hexes. Battle bonuses by [R-258](../rulings/R-258-alignment-battle-bonuses-multiply-unless-their-rule-says-otherwise.md). After B-09a | Good players: a realm of sworn heroes instead of one that can only defend | The ground for the redesign | Large | – | ⬜ | | The weakest alignment first |
| B-09c | Good, part 2: Fellowship of the Table, Sworn Friends (its shared sight), Watch-fires and Lend the King's Arm. After B-09b | Good players and their allies: sight, defence and gold from a Good alliance | The ground for the redesign | Large | ✓ | ⬜ | | Ends Good's batch |
| B-09d | Divine, part 1: the new Consecrate (a hero's order, in a chain from the capital), Tithes, Blessed levies, Smite the Unholy, the crusades and the alignment skill; Divine's old abilities go, and the maintainers are asked whether a Divine king who starts with White Magic also counts it one level higher. After B-09c | Divine players: holy ground spread one province at a time, and crusades | The ground for the redesign | Large | – | ⬜ | | Its holy ground is read by Evil, Undead and Druidic |
| B-09e | Divine, part 2: Hounds of God, Holy wrath, Divine Grace in its new form and the Last Rites. After B-09d | Divine players: heroes who return to holy ground and hunt the crusade's foes | The ground for the redesign | Medium | – | ⬜ | | Ends Divine's batch |
| B-09f | Evil: Terror in stacks, Spread Dread, Savage Fury, Dominion of the Pits, Night Attack, Tribute of Fear, Beast-masters and Casting down the altars; Evil's old abilities go. Builds 2 more beast companies a hero leads, and the order that stops a Defend riding out. After B-09e | Evil players: fear that spreads and pays, and monster hosts | The ground for the redesign | Large | – | ⬜ | | Its Terror is read by Druidic; reads holy ground |
| B-09g | Undead, part 1: raising the dead by the Skeletal Armies spell alone (Harvest the Field goes), Bind the Bones, the dead fear nothing, the standing dead, 2 skeletal companies at the start ([R-257](../rulings/R-257-the-set-up-rules-of-the-alignments-stay-unless-a-new-ability-changes-them.md)) and the alignment skill; Undead's old abilities go. After B-09f | Undead players: armies raised by necromancers' spells, cheap and fearless | The ground for the redesign | Large | – | ⬜ | | |
| B-09h | Undead, part 2: barrows in the world, the barrow dead, Blight the Land, Grave Goods, Lichdom, the soul taken (with Divine Grace's two exceptions) and Desecrate. After B-09g | Undead players, and the Divine realm they fight: barrows and blighted land on the map | The ground for the redesign | Large | – | ⬜ | | Its blight is read by Druidic |
| B-09i | Druidic: its ten abilities, Beast mastery's gain for every other alignment among them; Druidic's old abilities go. After B-09h | Druidic players: a realm strongest in forest and jungle, leading the most beasts; every realm's beasts fight by the new mastery | The ground for the redesign | Medium | ✓ | ⬜ | | Reads holy ground, Terror and blight; its Hidden Paths hides from sight |
| B-09j | Pagan: Favour of the Old Gods, the Old Stones, the four rites, Blood Harvest, Call the Mist and the ancestors' watch; Pagan's old abilities go. After B-09i | Pagan players: power from the stones they find, hold and wake | The ground for the redesign | Large | ✓ | ⬜ | | Its mist and its ancestors change sight |
| B-09k | Neutral, part 1: Condottieri, Open ranks, the mercenaries (hired best, drawn to the League, deserters turned mercenary), Markets, Embargo, the Broker kept and the alignment skill; Neutral's old abilities go. After B-09j | Neutral players: a realm whose gold hires the best soldiers and starves a rival | The ground for the redesign | Large | – | ⬜ | | |
| B-09l | Neutral, part 2: the two Trade Pacts, Guilds and Ransom (a hero taken captive). With it, every alignment is built as the test games played them ([R-178](../rulings/R-178-the-new-alignment-abilities-are-built-as-the-test-games-played-them.md)). After B-09k | Neutral players, and every realm beside them: land bought without a battle, heroes held for ransom | The ground for the redesign | Large | – | ⬜ | | Last: its captives touch every realm's heroes |

### 3. The bots' topic file

A lettered row of [B-32, the docs sweep](the-later-group-b-32-the-docs-sweep.md#b-32-the-docs-sweep).

**Why here** (a maintainer's answer of 6 December): the next fixes to the bots start from a guide to their code, and
BOT-V1 is done ([its file](the-b-17-group-bot-v1-a-computer-realm-plans-from-its-realms-view.md)): each computer
realm plans from its own view, so the guide describes the code as it stands.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-32e | The bots' topic file: a guide in `docs/architecture/` to the bots' code (how a computer realm plans its turn from its realm's view, its weights, and the league that judges a change to them), linked from ARCHITECTURE.md and from the search guide's table of areas | Agents and the maintainers: a change to the bots starts from a guide, not from reading their code whole | Phase 1 | Medium | – | ⬜ | | After BOT-V1: the next bots fixes start from it |

### 4. The first rulings and known defects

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
- [The player portal and the GM page](known-defects-the-player-portal-and-the-gm-page.md)
- [The bots](known-defects-the-bots.md)
- [The tests and the tools](known-defects-the-tests-and-the-tools.md)
