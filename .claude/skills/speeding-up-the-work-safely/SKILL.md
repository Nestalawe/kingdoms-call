---
name: speeding-up-the-work-safely
description: Use when a maintainer asks why the work is slow, where an agent's time goes, or how to make batches, rows, tests or checks faster. Measures where the time went on this computer (totals only, nothing private), points each large share to its cause, proposes changes that keep every check, and stops for a maintainer before any. Never trades away a check for speed.
---

# Speeding up the work safely

Every step's how: [speeding up the work safely](../../../docs/ways-of-working/speeding-up-the-work-safely-where-the-time-goes-and-what-to-change.md).
What is never traded for speed: [the decision](../../../docs/decisions/README.md#the-decisions-on-how-the-work-runs)
("Speed without weaker checks").

1. **Measure.** `npx tsx tools/where-the-time-goes/where-the-time-goes.ts --since <date>`, on the maintainer's own
   computer (a Windows computer's tests take about four times a Mac's). It prints totals only.
2. **Read the shares** against the guide's table: each large share points to its cause. Check a cause before naming
   it: time the command, or list the slowest test files.
3. **Propose,** numbered: each change with the time it saves (measured, not guessed), what it costs, and whether it
   keeps every check. A change that weakens one (fewer local tests, no fail-first proof, side-by-side batches,
   automatic merges) goes to the maintainers as a question, never into the plan as a step.
4. ⏸ **Stop** for the maintainer's choice. Then each change is work like any other: `/making-a-change`, its backlog
   row, its own pull request.
5. **A slow test made lighter** follows the guide's four steps: measure what it meets, choose the size that keeps it,
   plant a fault it must still find, say what it gives up.
6. **A cheaper model** only for the steps the guide lists; code, tests, plans, rulings and reviews never.
