# A run no one watches: before leaving it, its heartbeat, and its note

A tranche is built as [a stack](../architecture/making-a-change-the-six-kinds-and-the-plans-format.md#building-a-tranche-as-a-stack),
and a run is often left to build it overnight. This file is the method for a run no one watches: what to do before
leaving it, how it survives an error, how much to queue, what each brief says, and the note at the end. The rules
every session follows are in [CLAUDE.md](../../CLAUDE.md#rules); how a row is built is in
[a row of a stack](a-row-of-a-stack-from-its-branch-to-its-report-and-the-proof-it-gives.md).

## What a run is

- **A conductor:** one Claude Code session that writes no code. It gives each row to an agent with a brief, reads the
  agent's report, checks it against the row's line, and writes the note.
- **One builder at a time, in the one clone.** Each row's agent works on its own branch in the maintainer's clone; the
  next starts when the last has reported. Two builders in one clone undo each other's work.
- **A reviewer, or a long run of the league, in its own copy** (`git worktree add`), never in the clone, so it can run
  beside the builder without touching its files.

## Before leaving it

1. **Sign in afresh** (`/login`). A sign-in that runs out stops every agent, and nothing in the run can sign in again.
2. **Fast mode, if wanted** (`/fast`): the same model, faster, at a higher cost.
3. **Nothing else open against `main`** (one lane: [the decisions](../decisions/README.md#the-decisions-on-how-the-work-runs)).
4. **Keep the computer awake**, by a means that doesn't depend on Claude Code (it stops a background command after two
   hours), with the lid open and the power plugged in. On Windows 11: Settings, System, Power & battery, "Screen and
   sleep": when plugged in, never sleep (Windows 10 calls the page "Power & sleep"). On a Mac: `caffeinate -i` in a
   Terminal window of its own, left open, or System Settings, Battery, Options, "Prevent automatic sleeping on power
   adapter when the display is off" (on a desktop Mac: Energy). Neither keeps a laptop awake with its lid closed.
5. **The run's folder** (its briefs, its log, its working files) **lives outside the temporary folder** (`/tmp`, or
   `%TEMP%` on Windows), which a restart empties. A folder in the home folder survives it.

## The heartbeat

A turn of the conductor that ends on an error (the service overloaded, a dropped connection) never resumes by itself,
and neither does an agent's. So at the run's start, the conductor makes **a recurring job that wakes it every 15
minutes** (Claude Code's `/loop 15m …`, or its scheduling tool), and writes the job's id in the run's log as a line
`heartbeat job <id>`. On each beat it goes through these cases, in order; [the heartbeat's tool](../../tools/a-runs-heartbeat/README.md)
reads the log and the agents' transcripts and says which apply. Claude Code keeps a session's transcripts in the
projects folder under `.claude` in the home folder (`%USERPROFILE%` on Windows), one folder for each clone, named from
its path; the conductor's session is the newest there.

1. **An agent stopped by an error:** log it, check its branch for what is committed and what is half-made, then
   **send that agent a message to carry on**, with where it stood and its next step. Another agent put on its row
   would repeat or reverse what it did. When the message fails as well, log that and move to a row that doesn't
   depend on it, rather than trying again.
2. **An agent gone quiet** (no step for longer than its slowest test: give the tool that time as
   `--quiet-after-minutes`): ask it what it is doing.
3. **The conductor's own turn ended on an error:** recover from the run's log: its last line says which row was
   running and what came next.
4. **The run has ended** (the log says `run ended`): delete the job by its id, so it stops waking the session.

**Beyond its reach:** a session someone closed or a computer asleep (nothing is left to wake), and a sign-in that has run
out (it can't sign in). Those are why the steps before leaving come first.

## How much to queue

Give the run more rows than its hours can hold: an idle hour at the end is the loss, and a row not reached stays queued for the
next run. Size each row from the measured times of the last rows of its kind, not from a guess, and keep time for the
proof, the reviews and the note. Put the next run's rows behind this run's, so a fast night goes on into them.

## A brief's outline

Each row's agent gets a brief with its row's line, its base, the row before's report, and these rules:
- **Commit as each item passes** ([building a tranche](../architecture/making-a-change-the-six-kinds-and-the-plans-format.md#building-a-tranche-as-a-stack)).
- **Each push runs by itself** (`git push -u origin <branch>`, nothing chained to it), so a refused push is seen as one.
- **A stop time** (no row starts after it) and the time the note is due.
- **Only your row** ([a row of a stack](a-row-of-a-stack-from-its-branch-to-its-report-and-the-proof-it-gives.md#building)).
- **The game's rules, the save's fields and what each realm knows stay as the maintainers have them:** a fork the
  [check](scoping-a-tranche-and-deciding-a-fork-in-a-run.md#deciding-a-fork-in-a-run-instead-of-stopping) doesn't let
  the run decide is skipped and written up as a question.
- **A refusal is quoted, not worked round** ([CLAUDE.md](../../CLAUDE.md#rules), "Changes").
- **The report** in [the row's shape](a-row-of-a-stack-from-its-branch-to-its-report-and-the-proof-it-gives.md#the-report),
  and nothing else.

## Seeing a run's progress

- **The run's log:** one line for each start, commit and push, with its time, so anyone can read where the run stands.
- **The pull requests:** each row's draft and its CI (`gh pr list --draft`, `gh pr checks <N>`).
- **The branch:** `git log --oneline origin/main..<branch>` lists the commits so far.

## The note at the end

The conductor's last message, for the person who left it: first what needs them (anything stopped and why, each fork
decided by the run and how to undo it, each dangerous path), then what was built (each row, its pull request and its
proof), the counts from the start to the top, the questions stored, and their steps
([building a tranche](../architecture/making-a-change-the-six-kinds-and-the-plans-format.md#building-a-tranche-as-a-stack),
"The note"). Then `run ended` in the log, and the heartbeat's job deleted.
