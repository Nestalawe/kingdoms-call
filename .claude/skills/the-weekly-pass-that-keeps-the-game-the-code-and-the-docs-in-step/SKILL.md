---
name: the-weekly-pass-that-keeps-the-game-the-code-and-the-docs-in-step
description: Use once a week, or when a maintainer asks whether everything is in step. Checks what waits on a maintainer, the nightly runs, the alerts and the players' reports; triages the known defects, answers the waiting questions, proposes rows to drop and orders the backlog; then, alternating weeks, reviews the rulings or the architecture against the code. Finds, never fixes. States the size first and stops at the maintainer's limit.
---

# The weekly pass

Every step's how, the two halves and what stays private:
[the weekly pass](../../../docs/ways-of-working/the-weekly-pass-keeping-the-game-the-code-and-the-docs-in-step.md).

**The pass finds; it doesn't fix.** Each finding goes to its home: a `KD-` row, a question, a docs pull request, or a
proposal to drop a row. **The alerts and the players' reports stay in this session** ([CLAUDE.md](../../../CLAUDE.md#rules),
"Never" 4 and 5).

0. **The size:** week A or B (an odd ISO week is A), how much changed, how long. ⏸ Stop for a go and a limit.

The health:

1. What waits on a maintainer: migrations, pull requests, branches; the live `version.json` against `main`; staging.
2. The nightly runs, both jobs: each red night repeated, then a `KD-` row.
3. The alerts: Dependabot's and code scanning's, read here only.
4. The players' reports since last week: a `KD-` row each, with made-up names.
5. The playtester notes of each merged pull request players can notice: passed on?

The backlog:

6. Triage "Not yet assessed": fold in, propose to drop, or describe and place.
7. The questions: put them to the maintainer; each answer becomes a ruling with its row.
8. What was set aside: quarantined tests, `KNOWN_BREACHES`.
9. Rows to drop: each with one line of reasoning. ⏸ The maintainer decides each.
10. The order: `ordering-the-backlog` for each row added or moved; the top serves the road's next outcome.

The deep review, this week's half (what changed in 14 days, and a sample):

11. Week A: the rulings and the rules' topic files against the code. Week B: architecture drift and the machinery's
    topic files. A code mismatch is a `KD-` row; an unclear ruling is a question. Never change a ruling here.

12. **The report:** a few plain lines in game terms. **The pull requests:** the records (rows, drops, rulings), and
    the docs, one an area. Nothing to record: no pull request.
