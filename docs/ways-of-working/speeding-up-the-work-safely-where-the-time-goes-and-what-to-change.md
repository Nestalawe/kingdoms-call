# Speeding up the work safely: where the time goes, and what to change

How to find what slows the agents down, and the changes that speed them up without weakening a check. The skill
`speeding-up-the-work-safely` gives the order; this file holds the detail. What may never be traded for speed is
[a decision](../decisions/README.md#the-decisions-on-how-the-work-runs) ("Speed without weaker checks").

## Measure first

```sh
npx tsx tools/where-the-time-goes/where-the-time-goes.ts --since 2026-12-01
```

It reads this repository's Claude Code sessions on the computer it runs on (the main checkout's and each worktree's, inside the checkout or in a folder elsewhere), and prints the hours by kind of work: each
kind of command (the tests, the lint, the type check, the balance matrix, CI, waiting), each other tool, the model's
own time, and the time waiting for a person. A command that ran in the background has a line of its own ("the tests, in the
background"), up to the notice that it ended: the agent may have worked on meanwhile, so it isn't all time lost. It prints totals only, never a command or a session's words, so its
output can be pasted into a pull request. Helper agents run side by side, so the hours add up to more than the clock's.
Each maintainer measures on their own computer: a Windows computer runs 3 test files at once where a Mac runs 8
(`vitest.config.mts`), so its tests take about four times as long.

## What each kind points to

| A large share of | Look at |
|---|---|
| **The tests** | How often they run (a helper runs only its own tests and the static level before a commit: [its checks](a-helper-agents-brief-and-what-it-reads-for-its-kind-of-work.md#the-brief)), and the slowest files: `npx vitest run --reporter=json --outputFile=<file>` gives each file's time. The levels the check runs are in `tools/checking-the-code/check.ts`'s header. |
| **The lint** | Whether the whole tree is linted more than once a push: while working, `npm run lint:cached` (about 2 s once warm); once before the push, `npm run lint`. |
| **Edit and Write** | The edit hook: each edit waits for the type check, lint and format of its file (about 26 s an edit, measured 10 December on a Windows computer). Many small edits to one file cost more than one larger edit. |
| **`npm run check`** | Whether agents run it by hand after each change: the edit hook already checks each edited file, and the Stop hook runs the quick check. |
| **Waiting (sleep, a loop)** and **CI (`gh`)** | Polling: CI is [watched in the background](../architecture/making-a-change-the-six-kinds-and-the-plans-format.md#the-stops). |
| **Waiting for a person** | Questions asked one at a time, mid-build: every open number belongs at [the plan's stop](../architecture/making-a-change-the-six-kinds-and-the-plans-format.md#the-plans-format). |
| **The model's own time** | Long reading before work: a helper agent reads [its brief's list](a-helper-agents-brief-and-what-it-reads-for-its-kind-of-work.md). |
| **The balance matrix** | Baselines and the recorded game rewritten more than once a batch: once, at the end. Long games on the computer: [play them on GitHub](../architecture/the-trial-games-and-the-baselines-played-on-github.md). |

## Making a slow test lighter

A slow test is made lighter in its own pull request, one test a pull request, and only when it proves the same:
1. **Measure what it meets.** A test that plays games counts what it checks (each variation tried, each kind met).
   Print those counts on a temporary copy of the test at the size it has and at smaller ones (fewer games, fewer
   turns); delete the copy.
2. **Choose the size that keeps what it meets.** Every kind still met, each enough times; the modes it alternates (normal and
   hostile diplomacy) both played. Fewer turns often starve what happens late in a game; fewer games seldom do.
3. **Plant a fault it must find,** at the size chosen (`npm run proof:plant`, or a change put back byte for byte), and
   show the test fails on it.
4. **Say what it gives up** in the test's header and the pull request: the tries before and after.

A test whose size is its proof stays as it is: the league's deals, a property run's count, a planted copy a check
must refuse. Then the work itself can be shared (one compiler run for many plants) as its own row.

## Which steps may use a cheaper model

A maintainer's answer of 9 December: a conductor may hand these steps to a helper agent on a cheaper, faster model
(the Agent tool's `model` option, such as `sonnet` or `haiku`):
- rewriting the balance baselines and the recorded game (`npm run balance:update`), and committing them;
- moving a finished row to the finished list, and other one-line edits of the backlog;
- watching CI and reading back its result, its review comments and its alerts;
- a search that only lists where something is.

Never: writing or changing code or tests, the plan and its questions, a ruling, the review before a pull request, or a
pull request's top half. The main session's model is the person's choice (`/model`).

## The levers not yet taken

The backlog's group [speeding up the work](../backlog/README.md#2-speeding-up-the-work) holds the rows still open (the
slowest static tests, among them). Known faults that cost time are rows of their own.
