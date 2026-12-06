# A run's heartbeat

Says what a run no one watches needs on each heartbeat: an agent an error stopped, which gets a message to carry on (that agent, not a new one), a quiet one to ask, a conductor to recover from the run's log, or, once the log says the run has ended, the heartbeat's job to delete. It reads the run's log and the times in the session's transcripts, writes nothing, and starts no program, so it runs the same on Windows, macOS and Linux.

## Its command

- `npx tsx tools/a-runs-heartbeat/what-a-run-needs-on-each-heartbeat.ts --log <the run's log> --session <the session's folder>`, with `--quiet-after-minutes N` (30 unless given: give the slowest step the run expects). Every path is an argument.
- The session's folder is in the projects folder under `.claude` in the home folder (`%USERPROFILE%` on Windows), in the folder named from the clone's path.

## What it uses, and what uses it

- It uses: no other tool.
- Used by: no tool: the conductor, on each beat.

## How to use it

[A run no one watches](../../docs/ways-of-working/a-run-no-one-watches-before-leaving-it-its-heartbeat-and-its-note.md), "The heartbeat"; what it reads, in the header of [`what-a-run-needs-on-each-heartbeat.ts`](what-a-run-needs-on-each-heartbeat.ts).
