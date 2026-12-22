# Making a change: the six kinds and the plan's format

Every piece of work starts with the skill `making-a-change` (type `/making-a-change`). It leads the work through the
same steps whatever its kind. This file says what each kind is, what differs between them, the one format every
plan takes, and how work too big for one PR is found, scoped and built as a stack (a tranche). The rules themselves are in [CLAUDE.md](../../CLAUDE.md#rules) and the docs it links; this file points to
them and doesn't restate them.

## The six kinds

| Kind | What it is | Example | Branch and PR title |
|---|---|---|---|
| **Refactor** | The game stays the same; the code changes for a purpose | Today's alignment rules moved into one registry family | A backlog row's, as [the roles](../ways-of-working/who-does-what-the-roles-the-review-by-kind-and-the-owners-keys.md#the-roles) give it (`b-32g-…`, `[B-32g] …`), or `refactor/<what>`; label `refactor-only` |
| **Fix** | A defect mended: the game doesn't do what its rules and rulings say | A beaten fleet's companies are in two places at once | A backlog row's, as [the roles](../ways-of-working/who-does-what-the-roles-the-review-by-kind-and-the-owners-keys.md#the-roles) give it (`kd-nnn-…`, `[KD-NNN] …`), or `fix/<what>`; a batch item if it came in a batch |
| **Update** | Dependencies across the stack brought up to date | Vite, Playwright, the Node pin, the Supabase CLI, a GitHub action | `update/<what>` |
| **Audit** | The docs, rules and tests worked through, so that every claim is consistent and tested | Both rulebooks' numbers checked against the content rows | `audit/<what>` (only if the audit itself writes a file) |
| **Change** | An update to the game, big or small | A batch: a number, a new order, a reworded report line | `batch/YYYY-MM-DD`, `Batch YYYY-MM-DD: <a few items>` |
| **Exploration** | A proposed change worked through: its impact and its options | The new alignment abilities, before any is built | `explore/<what>`, never merged; its write-up in `docs/explorations/` |

### Telling the kinds apart

1. **Will a player notice anything?** No: a refactor, an update or an audit. Yes: a fix or a change.
2. **A fix or a change?** A fix makes the game do what a rule or ruling already says. A change alters the rule. If the
   rule is unclear, or two copies of it disagree, it is a question for the maintainers first
   ([CLAUDE.md](../../CLAUDE.md#rules), "Design forks go to the maintainers"); the answer makes it a fix or a change.
3. **Is the outcome a decision rather than code on `main`?** Then it is an exploration. Its chosen option becomes a
   change.
4. **A request of two kinds is split** ([CLAUDE.md](../../CLAUDE.md#rules), "One concern per PR"). A bug found during a
   refactor becomes its own fix. A refactor that an exploration needs first becomes its own refactor.

### Typed with no request

`/making-a-change` typed on its own asks one question first, with Claude Code's question tool (AskUserQuestion):
"What would you like to work on?" Its options, in this order:
1. **The backlog's next item:** the first row not yet started of [the top](../backlog/README.md#the-top-in-order),
   read from the backlog at the time ([finding it](#finding-the-next-tranche)), named in game terms: what players or
   the maintainers will notice. Its description says what it delivers and its size, or what it waits for, if it
   can't start yet.
2. **A batch of changes** to the game, in the person's own words.
3. **A defect they have seen:** what happened, and where. A player's report stays in the session
   ([CLAUDE.md](../../CLAUDE.md#rules), "Never" 4).
4. **The waiting questions:** [the questions for the maintainers](../questions-for-the-maintainers.md), one at a time.

Anything else is the question's own free answer ("Other"). The answer is the request, and the skill goes on. Typed
with a request, it asks nothing first.

## The plan's format

Every plan, of every kind, has these seven parts in this order. Write the first two and the questions in game terms
for the maintainers; the rest can be technical.

```text
1. Kind and purpose      One line each: which kind, and what it is for.
2. What stays the same   What must not change (below, by kind).
3. The rows              One row per item (below).
4. Questions             Numbered, in the questions' shape (below).
5. Proof                 How we will know it is done: the checks and what each must show.
6. The pull requests     How it splits; each PR's branch, title, labels, and who must look (a maintainer, dangerous paths).
7. After                 What happens once each PR is merged.
```

**The questions** take [the questions' shape](../questions-for-the-maintainers.md#how-a-question-is-written-and-kept).

**A row** says:
- what the item is, in game terms;
- every place it lives: files, both rulebooks, report words, hints, content rows
  ([the search](where-a-change-goes-from-an-item-in-game-terms-to-the-files.md#find-every-place-first-the-search));
- the rulings it meets, and the traps of its areas, by title ([docs/traps.md](../traps.md));
- its test: the level, why a lower level won't do, and how it fails first
  ([tests/README.md](../../tests/README.md#the-levels));
- whether the save's shape changes ([the save](a-saved-game-its-version-its-upgrade-its-check.md));
- whether the database changes (if so, its own PR first, with a maintainer:
  [supabase/README.md](../../supabase/README.md#the-rules-every-database-change-follows));
- staging: needed or not, and why ([docs/staging.md](../staging.md#when-a-change-needs-staging));
- for a fix or a change, what changes in play, predicted now;
- every number, share or choice the item leaves open, as a question for the stop: an item that spreads the wild
  provinces out but names no share asks the share, and doesn't pick one. A number picked while building and
  answered after the merge costs a second pull request, its baselines and its recorded game again.

## By kind

Whatever the kind, the effort goes to the change itself: a small issue met while gathering or building gets its one
`KD-` row ([CLAUDE.md](../../CLAUDE.md#where-documentation-goes)), and the work goes on.

### Refactor

- **Stays the same:** everything a player sees, and every seeded game: the balance baseline doesn't move.
- **Gather:** the purpose (what the move makes possible), the code and tests it moves, the ratchet's counts it lowers.
- **Do:** label `refactor-only`; no behaviour change, however small. A defect found on the way gets its backlog row
  (a `KD-` row) and becomes a fix.
- **Prove:** new tests pass both before and after; CI's balance check agrees "no change".

### Fix

- **Stays the same:** everything but the defect.
- **Gather:** the defect, retold with made-up names; the rulings (is it really a defect, or deliberate?); every copy
  of the rule ([A rule written twice must change twice](../traps.md#a-rule-written-twice-must-change-twice)).
- **Do:** first a test at the lowest level that would have caught it, failing on `main`; then the fix.
- **Prove:** that test fails before and passes after; the balance report if the engine changes. A security fix gets a
  neutral title and description ([CLAUDE.md](../../CLAUDE.md#rules), "Never" 5).

### Update

- **Stays the same:** what the game does and how it looks; the balance baseline.
- **Gather:** what moves, from which version to which; the changelogs' breaking changes; what in the repo uses it.
- **Do:** one tool, or one group of tools that move together, a PR. `package.json`, the lockfile, `.nvmrc` and
  `.github/` are [dangerous paths](../../CLAUDE.md#dangerous-paths-talk-it-through-with-a-maintainer).
- **Prove:** `npm test`, `npx playwright test` and the access-rule tests, all green; the balance baseline doesn't move.

### Audit

- **Stays the same:** everything. The audit writes findings, not code.
- **Gather:** the scope (which docs, rules or area) and what each claim in it is checked against: the code, a content
  row, a test.
- **Do:** check every claim. Each finding names its doc and line, the code or row it disagrees with, and how it was
  checked.
- **Prove:** the list is complete for its scope: every claim checked, or named as not checked.
- **Output:** the findings, each becoming a fix, a refactor, or a question for the maintainers. A claim no test checks becomes a
  test (a fix, if the test fails).

### Change

- **Stays the same:** everything the items don't name.
- **Gather:** the items in game terms; every place each rule is written (the skill
  `changing-a-rule-everywhere-it-is-written`); the rulings each meets.
- **Do:** one PR a batch, one commit an item ([CLAUDE.md](../../CLAUDE.md#how-work-arrives)); each item's test first,
  failing; a ruling for each of the maintainers' answers ([adding a ruling](../rulings/README.md#adding-a-ruling)). An item
  that isn't ready is split out.
- **Prove:** each test fails first; "What changes in play" predicted, then written from the balance report; staging
  when needed.
- **The words a turn saves:** an item may change the texts a turn saves into the realms' reports (a title card, a
  Wonder's text) as a words change. It is labelled "wording only", and its pull request still gives "What
  changes in play", predicted first, and its playtester notes (a maintainer's answer of 4 December 2026).

### Exploration

- **Stays the same:** `main`. An exploration's branch is never merged.
- **Gather:** the proposal as a maintainer wrote it; the rules it touches today; how each option will be measured (the bot
  matrix, hand-played games) and against what targets.
- **Do:** branch from current `main`, and start again from `main` rather than let the branch fall far behind. Keep a
  list of **every rule the branch changes**, including any the proposal doesn't mention, as each change is made: the
  measurements hold only for the rules as built.
- **Prove:** the measurements, each with the rules it was measured with.
- **Output:** a write-up in `docs/explorations/<name>.md`, in a docs-only PR, so that the change starts from `main`
  ([what it holds](../explorations/README.md)). The chosen option is then built as a change.

## A tranche: a stack of pull requests

Work too big for one PR is a **tranche**: a set of rows, one PR each, built one on top of the other as a stack and
merged together. Each row is one kind (most often a refactor); a tranche can hold rows of several kinds, each still one
concern.

### Finding the next tranche

Asked "what next?", the answer is **the top of [the backlog](../backlog/README.md#the-top-in-order)**: its first row
not yet started, in one lane ([the decisions](../decisions/README.md#the-decisions-on-how-the-work-runs)).
1. **Check that it can start:** nothing else is open against `main` (the open PRs), and nothing it waits for (its
   "After") is still open.
2. **Scope it**, as one PR or a tranche ([scoping a tranche](#scoping-a-tranche)), and ⏸ stop for a go.
3. **Only if the top is unclear** (the ordered top is empty, or its first rows are blocked): give two or three
   candidates from the top and Next, each with what it delivers, its risk (the files it shares with other work,
   staging, the database, a maintainer's look) and what it leaves for later. Recommend one, and ⏸ stop: the person
   picks.

A new item (a batch's item, a defect, a ruling to build, a step found while scoping) gets its place in the backlog
before work on it starts: [ordering the backlog by impact](../ways-of-working/ordering-the-backlog-by-impact.md).

### Scoping a tranche

The tranche's plan is the seven parts above. Its rows (part 3) add, for each row:
- an id and a short name; its kind;
- its base (the row before; the first from `main`) and what it depends on;
- its size (in minutes, from the last tranche's rows of the same kind), and a split it may make if it grows;
- the counts it lowers, measured on `main` at the scoping, not copied from an older plan;
- whether a maintainer must look ([dangerous paths](../../CLAUDE.md#dangerous-paths-talk-it-through-with-a-maintainer)).

How a scoping measures, and the check a run makes before it decides a fork:
[scoping a tranche](../ways-of-working/scoping-a-tranche-and-deciding-a-fork-in-a-run.md). A fork found while
scoping is a question with a recommendation. In an unattended run, the run takes the recommended option only when it
serves the goal and is safe and easy to undo, and says so in its note; a rule of the game is never
decided this way (it waits for the maintainers). The approved scoping is the go for every row: a row whose own plan goes beyond
its line stops and reports.

The tranche's plan goes into its first row's PR description, and each row's PR links to it; its steps join
[the backlog](../backlog/README.md). A security fix's plan stays out of git, in a private
security advisory ([private data](../ways-of-working/private-data-what-is-private-and-how-each-kind-is-handled.md#how-each-kind-is-handled),
item 7); its place in the order is the backlog's one row B-12.

### Building a tranche as a stack

- **One conductor, an agent per row.** The conductor writes no code. It gives each row to its own agent with a brief
  ([a helper agent's brief](../ways-of-working/a-helper-agents-brief-and-what-it-reads-for-its-kind-of-work.md): the
  row's line, what the gathering found, a reading list for its kind, the lessons so far) and checks the result
  against the line.
- **Each row's agent goes through steps 3 to 10 of the skill** as its kind, on a branch from the row before
  ([a row of a stack](../ways-of-working/a-row-of-a-stack-from-its-branch-to-its-report-and-the-proof-it-gives.md)). Its PR
  opens as a draft and joins one GitHub Stack (`gh stack link`; what `gh stack` is:
  [who merges](../ways-of-working/who-does-what-the-roles-the-review-by-kind-and-the-owners-keys.md#who-merges)), so
  each row is reviewed and scanned on its own.
- **A row commits as it goes**, so a session lost to an error resumes from its last commit, not from the start. The
  conductor checks on each agent regularly and resumes one that has stopped.
- **A clock, if unattended:** a time after which no row starts, and the time the note is due. A row that runs long is
  asked what is left, and split if its line allows it. Before leaving a run, its heartbeat and how much to queue:
  [a run no one watches](../ways-of-working/a-run-no-one-watches-before-leaving-it-its-heartbeat-and-its-note.md).
- **The close:** a mutation session over the tranche's code for a large tranche (it checks that the tests catch
  planted faults); then one staging pass on the top PR, with one numbered list for the whole stack.
- **The note** for the person: first what needs them (anything stopped, any fork decided, any dangerous path), then
  what was built, the counts from the start to the top, and their steps: try the staging list, mark the PRs ready, read
  each row's alerts, and merge the stack as one group from its top
  ([who merges](../ways-of-working/who-does-what-the-roles-the-review-by-kind-and-the-owners-keys.md#who-merges)).

## The stops

The skill stops for a person:
1. **After the plan.** Nothing is built before "go". For a tranche there is one more stop before it: picking the
   tranche. In a run, the scoping the person approved is the go; a new question found during the run is stored for
   the maintainers, not decided.
2. **Before a PR is marked ready.** Staging, if needed, comes with a numbered list a maintainer can follow.

**The step's row moves in its own pull request.** The pull request that finishes a backlog row moves it to the
finished list itself: once the pull request is open, one more commit names its number there. No pull request of its
own follows the merge.

**CI is watched in the background.** After a push, one `gh pr checks <N> --watch` runs in the background (Claude
Code's background command), and the session is woken when CI ends; never a loop of `sleep` and `gh`. Meanwhile the
session goes on with its next step, or ends its turn saying CI is running. When CI ends, its result, the review
comments and the code-scanning alerts are read before it is called green
([traps.md](../traps.md#codeql-reads-the-tests-too-and-any-alert-fails-the-merge)): the pull request's own
(`gh api "repos/<owner>/<repo>/code-scanning/alerts?ref=refs/pull/<N>/head&state=open"`) and `main`'s
(`ref=refs/heads/main`), which a pull request's list leaves out; an alert open on `main` that wasn't when the work
began is reported.

Agents never merge: a maintainer does ([who merges](../ways-of-working/who-does-what-the-roles-the-review-by-kind-and-the-owners-keys.md#who-merges)).
