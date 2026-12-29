# The weekly pass: keeping the game, the code and the docs in step

Once a week, a maintainer runs the weekly pass with an agent: `/the-weekly-pass-that-keeps-the-game-the-code-and-the-docs-in-step`.
It checks what waits on a maintainer and what broke since last week, keeps [the backlog](../backlog/README.md) current
and in order, and then compares half of the project with the code: the game's rules one week, the machinery the next.

**The pass finds; it doesn't fix.** Each finding goes to its home: a defect to a `KD-` row, an unclear rule to
[the questions](../questions-for-the-maintainers.md), a doc that no longer matches the code to a docs pull request, and
a row that no longer earns its place to a proposal to drop it. Fixes start later, with `/making-a-change`.

## Who runs it, and what stays in the session

A maintainer runs it, in a Claude Code session, because four of its steps need one: the alerts and the players' reports
are private, and only a maintainer answers a question or drops a row.

- **The alerts** (Dependabot's and code scanning's) are read in the session only. Never write one, or what it is
  about, into a pull request, a row, a commit or a doc ([CLAUDE.md](../../CLAUDE.md#rules), "Never" 5).
- **A player's report** stays in the session. Its `KD-` row and its test use made-up names
  ([private data](private-data-what-is-private-and-how-each-kind-is-handled.md#how-each-kind-is-handled), item 5;
  item 7 says which faults are public rows).

## Which week: A or B

The week's number decides, so nothing has to remember it: an odd ISO week (`date +%V`) is week A, an even one week B.
Each half is reviewed every two weeks. A week the pass is missed, the next pass does both halves' changes and only its
own half's sample.

| | Week A: the game's rules | Week B: the machinery |
|---|---|---|
| The areas, as the [known defects](../backlog/README.md#not-yet-assessed) split them | The battles; the rules of the turn, the orders and the save; the words players read | The bots; the player portal and the GM page; the tests and the tools |
| The folders to start from | `src/engine/` but `bots/`, `src/content/`, `src/schemas/`, `src/views/`, the rulebooks (`src/kingdoms-call-rules*.html`) | `src/engine/bots/`, `src/ui/`, `src/db/`, `tests/`, `tools/`, `.github/` |
| The deep review | The rulings against the code, and the rules' topic files | Architecture drift, and the machinery's topic files |

## What changed, and the sample

A full read of half the project doesn't fit in a week, and drift almost always comes from a change. So the deep review
reads:
1. **What changed:** every ruling and topic file whose code changed in the last 14 days, found with
   `git log --since="14 days ago" --name-only` over the half's folders.
2. **A sample of what didn't:** five rulings of the half and one topic file, picked at random in the session. Prefer
   the rulings whose own file says "**Enforced by:** no test yet": nothing else would notice their drift.

## The steps

0. **The size.** Say which week it is, how many changes the deep review has to read, and roughly how long the pass
   will take. ⏸ Stop for a maintainer's go, and a limit.

**The health, every week:**

1. **What waits on a maintainer:** a migration waiting for approval (it holds every deploy:
   [traps.md](../traps.md#a-migration-waiting-for-approval-holds-every-deploy)); pull requests waiting for a review
   or a merge, and branches left open; the live `version.json` names `main`'s latest commit
   ([the standing reminders](README.md#the-standing-reminders)). If the call that keeps staging awake is
   red or has stopped running ([staging](../staging.md#things-to-know)), say so before anyone needs it.
2. **The nightly runs since last week**, both jobs (`.github/workflows/nightly.yml`'s header says how to repeat each):
   a red full run is repeated with its seed, a red Windows night on Windows. Each failure becomes a `KD-` row.
3. **The alerts**, in the session only: Dependabot's pull requests and alerts, and code scanning's.
4. **The players' reports** from live games since last week: each becomes a `KD-` row. Anything that reached live play
   gets a test first when it is fixed ([CLAUDE.md](../../CLAUDE.md#rules), "When something slips through").
5. **The playtester notes:** each pull request merged since last week that players can notice had its notes passed on
   ([the playtester notes](writing-for-people-plain-language-and-the-playtester-notes.md#the-playtester-notes)).

**The backlog, every week:**

6. **Triage "Not yet assessed":** a row that is the same fault as another is folded in; a row whose fault is gone is
   proposed for dropping; the rest get their impact and a place ([ordering the backlog](ordering-the-backlog-by-impact.md)).
7. **The questions:** put the waiting questions to the maintainer. Each answer becomes a ruling, "Decided, not built",
   with its row, and leaves the questions file ([adding a ruling](../rulings/README.md#adding-a-ruling)). Check that
   every ruling "Decided, not built" has its row.
8. **What was set aside:** a quarantined test whose reason no longer applies
   ([quarantined tests](../../tests/README.md#quarantined-tests)), and an entry of `KNOWN_BREACHES`
   (`tests/lib/invariants.ts`) whose row is fixed.
9. **Rows to drop** (below). ⏸ The maintainer decides each.
10. **The order:** `/ordering-the-backlog` for each row added or moved; then check that the top still serves the next
    outcome of [the road](../the-goal-and-the-road.md#the-outcomes).

**The deep review, this week's half:**

11. **Week A, the rulings against the code**, or **week B, architecture drift** (both below), and the half's topic
    files against the code: what changed, and the sample.

12. **The report and the pull requests** (below).

## The rulings against the code (week A)

For each ruling read: does the code do what the ruling says, in every place the rule is written
([a rule written twice must change twice](../traps.md#a-rule-written-twice-must-change-twice))? A ruling that the code
breaks is a `KD-` row. A ruling that is unclear, or that two copies of the rule read differently, is a question. The
pass never changes a ruling, and never "fixes" what a ruling says is deliberate.

## Architecture drift (week B)

The checks already catch some drift, so the pass doesn't read for it: the import rules (`npm run lint:arch`), the
[known findings](../architecture/the-layers-of-src-and-the-module-map-generated-from-its-imports.md#the-known-findings)
and unused code (the ratchet counts both), and the module map (a static test). The pass reads for what they can't see:
- **The code's guardrails** ([ARCHITECTURE.md](../ARCHITECTURE.md#the-codes-guardrails)): plain data, dice from
  `kcRng()`, `emit`, iteration order, names. New code that goes around one is a `KD-` row.
- **A rule outside its home:** an effect written beside a registry instead of in it, or a shared rule written again
  instead of read from [the one source](../architecture/the-rule-registry-and-the-one-source-for-shared-rules.md).
- **A topic file that describes a shape the code no longer has:** a docs pull request.
- **Growth:** a file that grew sharply in the fortnight. One line in the report, for a maintainer.

A change of direction (a new layer, a registry retired) is a question for the maintainers, not a row.

## Rows to drop

A row is proposed for dropping when:
- its defect is in code since rewritten or deleted, and a check of the new code finds the fault gone;
- a ruling replaced what it asks for;
- it is the same fault as another row (then it is folded in: [how to read a row](../backlog/README.md#how-to-read-a-row));
- it has sat untouched in Later for more than three months (`git blame` on its line), and its impact line no longer serves an
  outcome of [the road](../the-goal-and-the-road.md#the-outcomes).

Each proposal names the row and one line of reasoning. Where a dropped row goes:
[how to read a row](../backlog/README.md#how-to-read-a-row), "Status".

## The report and the pull requests

**The report**, in the session: a few plain lines for the maintainer, in game terms. What waits on them, what broke,
the rows added, placed and dropped, the questions answered, and what the deep review found.

**The pull requests**, each one concern, titled and branched as
[the roles](who-does-what-the-roles-the-review-by-kind-and-the-owners-keys.md#the-roles) give the weekly pass:
- **The records:** the backlog's new rows, placings and drops, and the rulings from the answers.
- **The docs:** a topic file or a guide brought back in step with the code; one pull request for each area.

A week with nothing to record opens no pull request. The fixes the pass finds wait for their rows' turn.
