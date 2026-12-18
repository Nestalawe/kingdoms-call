# The backlog: Later

The Later group of [the backlog](README.md), in the same columns ([how to read a row](README.md#how-to-read-a-row)).
Its first group is the rulings and the known defects. The other rows are placed here on one assumption: the row
serves an outcome after Phase 1 (Phase 2, Phase 3, the ground for the redesign), or waits for several Phase 1 rows
first, or is deferred (⏸). A row moves up once it is assessed against its neighbours.

## The rulings and the known defects, after the rebuild

They come after the rebuild, as [the default order](../ways-of-working/ordering-the-backlog-by-impact.md#3-compare-it-with-its-neighbours) places them.
The rebuild's tranches and B-17's Runs C and D are done; the top's first four groups come first (speeding up the work, by a maintainer's answer of 9 December, then the new alignment abilities, by one of 8 December, then what the computer realms learn from the seven played games, by one of 16 December, then the bots' topic file, by one of 6 December), then [the top's group 5](README.md#5-the-first-rulings-and-known-defects) lists the first of these rows. After this group come [the known defects that change a turn's result](the-later-group-the-known-defects-that-change-a-turns-result.md), then [the rulings to build](the-rulings-decided-not-built.md), then [the words batch and the sweeps](#the-words-batch-and-the-sweeps) (the assessment of 5 December, a maintainer's answers).
The first ordering pass placed these rows by impact. Among rows of equal harm, the harm more games meet goes first,
then the row that unblocks others, then the smaller row. A known defect was placed only when it is plainly harm in
live play: its row says players notice it in running games, the turn's result is wrong (not only its words), and its
fix needs no new ruling. The other rulings to build are in
[their own file](the-rulings-decided-not-built.md).

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-049 | **Counter-spy discoveries never take anything off a Spy** (found 2026-10-19 in P1-08j6, Spy; live, players can notice it). Cipher Scripts, Watchmen and six creed discoveries (`effect.kind:'counterSpy'`) are worked out only from the province the order names (`targetProvForSpy`). But the order form and the bots send no province (`target:''`), so the reduction is always 0. Example: Realm B knows Cipher Scripts ("45% lower success"); Realm A's Spy 1 hero spies on B's province where he stands at 40%, not 0%. Fix: read the province he stands in when the order names none; a change in play, so its own PR with a balance report and playtester notes. A P1-08j6 case pins today's behaviour. The order form's Spy note gives Cipher Scripts' 45% (R-167). Waits for a maintainer's day on what a realm sees. | Players: counter-spy discoveries cut a Spy's chance, as their texts say | Phase 1 | Small | – | ⏸ | | Harm in each Spy order against a realm with a counter-spy discovery: eight discoveries take nothing off; Small |
| P1-23j | [R-142](../rulings/R-142-a-declaration-of-war-meets-the-realm-that-declared-it.md): a declaration of war meets the realm that declared it. Folds in KD-040 and KD-739 (the realm declared on is told of the war a turn before its form lists the declarer). Waits for a maintainer's day on what a realm sees. | Players: a realm at war can write to its foe | Phase 1 | Small | ✓ | ⏸ | | Harm when a realm declares war on one that never met it: the realm declared on can't answer; Small |
| P1-23h | [R-138](../rulings/R-138-an-onlooker-with-a-hero-there-reads-a-battles-one-line-summary.md): an onlooker with a hero there reads a battle's one-line summary. Folds in KD-238. Waits for a maintainer's day on what a realm sees. | Players: a realm with a hero on the spot learns how a battle there ended | Phase 1 | Small | ✓ | ⏸ | | Harm in what a realm learns: an onlooker with a hero there isn't told how the battle ended; Small |

## The words batch and the sweeps

The assessment of 5 December gathered the known defects a maintainer banded as words players read, or as what only
the maintainers notice, under five rows; each gathered row stays in its row's files, its Why here naming the row. A
row is built as one pull request or a few, each deleting the defect rows it fixes. B-32, the docs sweep, is a group
([its heading](the-later-group-b-32-the-docs-sweep.md#b-32-the-docs-sweep)): its lettered rows sit here in the order
of work (B-32e is done).

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-34 | The words batch: the 22 known defects in [its file](the-later-group-b-34-the-words-batch.md), where the books, a text or a report's line say other than the game does; one pull request, a words change, its `## For playtesters` | Players: the books and the report's lines say what the game does | Phase 1 | Medium | – | ⬜ | | Words players read, after the turn's results and the rulings to build |
| B-42 | The guides' link check widened, a test that fails first: it reads the READMEs of `supabase/` and `tools/` too; each topic file must be linked from ARCHITECTURE.md, and each file of the ways of working from its index; a link's label must name its target's title or heading, and it accepts besides only a `Detail` link to the heading of the same title and a term linked to the glossary. Folds in KD-639: a backticked path counts only if git tracks it, so a path git ignores fails on every computer, not only in CI, with a case that proves it. | Maintainers and agents: a guide no route reaches, or a link whose label misleads, fails the tests | Phase 1 | Small | – | ⬜ | | A check that keeps the routes true; small, before the facts it guards |
| B-32a | The guides' facts: CLAUDE.md, the root README, `tests/README.md`, `supabase/README.md` and the staging guide say what the code and the tools do (a command that names no real file, a setting said to be in the wrong file, a count gone stale, a file that moved), and so does the database topic file's sentence on what a merge applies a migration to (a merge doesn't change staging). With KD-357 and KD-384, their rows in [B-32's file](the-later-group-b-32-the-docs-sweep.md). KD-384 edits `.dependency-cruiser.mts`, a dangerous path | Agents: the guides read first say what is true, so no session follows a wrong command | Phase 1 | Small | ✓ | ⬜ | | Wrong facts in the guides read first cost the maintainers' time: before the tidying |
| B-32b | The topic files' facts, engine side: the guides to the turn, the battles, the content and the saves say what the engine does (about twenty stale facts: a function renamed or moved, a table's shape, a count). With KD-409 and KD-543 | Agents: a change to the engine starts from a guide that matches the code | Phase 1 | Medium | – | ⬜ | | Wrong facts in the engine's guides; after the guides read first |
| B-32c | The topic files' facts, tooling side: the guides to the build, the tests, the balance matrix, the league and the database say what the tools do (about thirty stale facts). With KD-354 and KD-527 | Agents: a change to the tools starts from a guide that matches them | Phase 1 | Medium | – | ⬜ | | Wrong facts in the tools' guides; after the engine's |
| B-30 | The dead-code sweep: the 115 known defects in its files ([part 1](the-later-group-b-30-the-dead-code-sweep-part-1.md), [part 2](the-later-group-b-30-the-dead-code-sweep-part-2.md), [part 3](the-later-group-b-30-the-dead-code-sweep-part-3.md), [part 4](the-later-group-b-30-the-dead-code-sweep-part-4.md), [part 5](the-later-group-b-30-the-dead-code-sweep-part-5.md)), dead code and conditions that never change a value; `refactor-only` pull requests, an area each | Maintainers: less code to read, and no branch that can't be reached | Phase 1 | Large | – | ⬜ | | Maintainers only; mechanical tidying, after the wrong facts in the docs |
| B-31 | The tests-and-tools sweep: the 106 known defects in its files ([part 1](the-later-group-b-31-the-tests-and-tools-sweep-part-1.md), [part 2](the-later-group-b-31-the-tests-and-tools-sweep-part-2.md), [part 3](the-later-group-b-31-the-tests-and-tools-sweep-part-3.md), [part 4](the-later-group-b-31-the-tests-and-tools-sweep-part-4.md), [part 5](the-later-group-b-31-the-tests-and-tools-sweep-part-5.md)), tests and checks that can't fail, the tools, CI and the harness | Maintainers: each check can fail, and the tools say what is true | Phase 1 | Large | ✓ | ⬜ | | Maintainers only; after the dead code, as its checks guard the rest |
| B-32f | The rulings' index and notes: the index grouped by topic, each title the same as its ruling's first heading, the column of what enforces each ruling cut, and a budget for the file; the rulings' notes made current (a step named by its real id, a ruling that extends another linked both ways, the present tense); and the citations of the old development log taken out of the rulings, as the log isn't published (it may hold private data) and no ruling depends on it | Maintainers and agents: a ruling is found by its topic, and cites only what a reader can open | Phase 1 | Medium | – | ⬜ | | Tidying the rulings; after the tests-and-tools sweep |
| B-32d | The present tense and headings in the topic files: each says what is true now, its history left to git; headings where a long file has none; a file split only where it stays close to its budget. A stack, a group of files a row; no fact changes. With KD-361, whose budgets (`tests/the-docs-budgets.json`, a dangerous path) come back down | Agents: shorter guides, with no history to sort from the rule | Phase 1 | Large | – | ⬜ | | Tidying the guides, a stack; after the rulings' index |
| B-33 | The other maintainers-only defects: the 85 known defects in its files ([part 1](the-later-group-b-33-the-other-maintainers-only-defects-sweep-part-1.md), [part 2](the-later-group-b-33-the-other-maintainers-only-defects-sweep-part-2.md), [part 3](the-later-group-b-33-the-other-maintainers-only-defects-sweep-part-3.md), [part 4](the-later-group-b-33-the-other-maintainers-only-defects-sweep-part-4.md)), in the bots, the portal, sight and the rest, that no player notices | Maintainers: the code does what it says where no player can tell | Phase 1 | Large | – | ⬜ | | Maintainers only; before the comments sweep |
| B-32g | The code comments: the comments in `src/`, `tests/`, `tools/`, `.github/` (the old plan's pointers left in `ci.yml`, `nightly.yml`, `balance-report.yml` and `staging.yml`) and the database, and the messages the tests print (a harness test's assertion message that names a person, for one), say what the code does now, with no people's names, no pointer to the old plan and no step history. With the comment rows in B-32's file: KD-351, KD-358, KD-359, KD-360, KD-362, KD-364, KD-395, KD-415, KD-425, KD-461, KD-472 and KD-518 (the database's comments in the next database pull request that touches their function) | Agents: a comment can be trusted, and none sends a reader to a person or a plan | Phase 1 | Large | – | ⬜ | | Tidying, Large: last |

## Phase 1's later rows

In [their own file](the-later-group-phase-1s-later-rows.md).

## Phase 2: the database decides, and turns are kept

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| P2-01 | Every turn kept: the state before it, its orders and its seed | GMs: any turn can be looked at again; unblocks P2-02, P2-06 and P2-08 | Phase 2 | Medium | ✓ | ⬜ | | |
| P2-02 | "Restore turn N": the GM puts a game back to a kept turn. After P2-01 | GMs: a turn that went wrong can be undone | Phase 2 | Medium | ✓ | ⬜ | | |
| P2-03 | A turn lock and a breaker: one turn runs at a time, and a game whose turn keeps failing pauses | GMs and players: no turn runs twice, and a failing game stops safely | Phase 2 | Medium | ✓ | ⬜ | | |
| P2-04 | The database keeps the published facts (which realms have met, which are out) and the dispatch rules (D-02) | Players: who may write to whom rests on the database's facts | Phase 2 | Medium | ✓ | ⬜ | | |
| P2-05 | Orders are sent through one database function that checks them (expand, then the order form through it, then contract); the function holds [R-184](../rulings/R-184-orders-sent-after-the-turns-deadline-are-refused.md), orders sent after the deadline refused. The function, the order form and the contract (a player's realm changes only through the function) are done. Last part: the rule that refuses a player's direct change is removed once no page from before #620 remains | Maintainers: orders reach the database through one function; unblocks P2-14 | Phase 2 | Medium | ✓ 🔑 | 🟦 | #617, #620, #622 | |
| P2-06 | The player page reads its realm's own view of the game (expand; Unit C); the first half of KD-657's fix. After P2-01 | Maintainers: the player page reads one view a realm, built by the database; unblocks P2-07 and P2-11 | Phase 2 | Large | ✓ | ⬜ | | |
| P2-07 | The database's access rules follow P2-06 (contract; Unit C): a player reads only their realm's view (KD-657), joins only a game that takes them (KD-658), and a GM seats only an account that joined or was invited (KD-659). After P2-06 and a wait | Maintainers: closes Unit C | Phase 2 | Small | ✓ 🔑 | ⬜ | | |
| P2-08 | A turn exported with the names removed, for tests. After P2-01 | Maintainers: a live problem can be studied with no player data | Phase 2 | Medium | ✓ | ⏸ | | |
| P2-09 | Live turns replayed as a test level; deferred with Phase 4 | Maintainers: each live turn becomes a test | Phase 2 | – | – | ⏸ | | |
| P2-10 | Staging fed from exported turns. After P2-08 | Maintainers: staging plays like a real game | Phase 2 | Small | – | ⏸ | | |
| P2-11 | "Download my chronicle" (D-04). After P2-06 | Players: each keeps their own game's story; unblocks P2-12 | Phase 2 | Medium | – | ⬜ | | |
| P2-12 | Turn logs trimmed 30 days after a game ends (D-04). After P2-11 | Players: old logs don't stay for ever | Phase 2 | Medium | ✓ 🔑 | ⬜ | | |
| P2-13 | A way to reproduce a live bug. Deferred: a live bug becomes a made-up test from a maintainer's description. After P2-08 | Maintainers: a live bug is replayed, not retold | Phase 2 | Small | – | ⏸ | | |
| P2-15 | A GM sees less of their own games, on screen (D-13d). After a maintainer's ruling on the detail | Players: a GM who also plays sees no more than a player | Phase 2 | Medium | – | ⬜ | | |
| P2-14 | Players told what Phase 2 changed. The maintainers do it. After P2-05, P2-07 and P2-16 | Players: they know what changed and why | Phase 2 | Small | ✓ 🔑 | ⬜ | | |

D-02, D-04, D-10 and D-13: [the decisions](../decisions/README.md#the-sites-decisions-d-01-to-d-13).

## Phase 3: one home for each number

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| P3-01 | The content checked against its schemas | Maintainers: a content row that breaks its shape fails the build; unblocks P3-02 | Phase 3 | Medium | – | ⬜ | | |
| P3-02 | The rulebooks' numbers checked against the content: one words-test helper, a check for every number. After P3-01 | Players: every number in the books is the game's | Phase 3 | Medium | – | ⬜ | | |
| P3-03 | A content spreadsheet: exported from the content, read back with checks. Deferred until a maintainer wants it | The maintainers: the content edited as a sheet | Phase 3 | Medium | – | ⏸ | | |
| P3-04 | Blurbs and tooltips from the content. Deferred: P3-02's checks cover them | Players: each blurb's numbers come from the content | Phase 3 | Small | – | ⏸ | | |
| P3-05 | The changelog and "What's new" written from the pull requests | Players and maintainers: "What's new" is never forgotten | Phase 3 | Small | ✓ | ⬜ | | |

## The ground for the redesign

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-07 | The instruments, in `tools/` only: the design matrix and its scorecard (the cost of a game measured first), the tool that reads players' games as totals only, and the page that shows the game as it is. The tool that reads players' games has its database pull request first | The maintainers: each option of a rule scored before it lands | The ground for the redesign | Large | ✓ | ⬜ | | |
| B-08 | A long-lived playtest site, with its own database, where players try a rule's options; its running cost checked first. A step still to plan, with a database part | Players and the maintainers: options tried in play before one is chosen | The ground for the redesign | Large | ✓ 🔑 | ⬜ | | |
| B-52 | The new racial abilities: each race's own abilities, designed anew once the alignments' new abilities are playtested, built in place of the eight set aside by [R-431](../rulings/R-431-the-races-own-abilities-are-set-aside-until-the-new-racial-abilities.md), with the books' and the join screen's words. KD-098 and KD-687 are judged again then. Waits for the owner's design | Players: each race plays in its own way again | The ground for the redesign | Large | – | ⏸ | | |

B-17, the bots' improvement machinery, is a group: BOT-V1 is done
([its file](the-b-17-group-bot-v1-a-computer-realm-plans-from-its-realms-view.md)). Its rows still to come after it (B-17ad3, B-17o3, B-17o4 and B-17an) are
here, in [B-17's file](the-b-17-group-the-bots-improvement-machinery.md#after-runs-c-and-d).

## Phase 4: turns run by a server

Deferred, with no rows yet: [Phase 4](../the-goal-and-the-road.md#phase-4-turns-run-by-a-server) says when it starts.
