# A helper agent's brief, and what it reads for its kind of work

A session that hands work to another agent (a conductor giving a row of a stack, a batch giving an item, a session
asking for a search) writes it a brief. The brief carries what the session already knows, and a short reading list
made for the work. The helper reads that list, not [CLAUDE.md](../../CLAUDE.md#read-in-this-order)'s whole reading
order: that order is about 36,000 words, and the list of tests alone about 20,000, most of it about parts the work
doesn't touch. CLAUDE.md itself the helper has already (Claude Code loads it in every session), so its Rules and Never
hold as they always do.

## The brief

In this order:
1. **The work:** the row's line of the plan, or the batch's item in the maintainer's words, and its
   [kind](../architecture/making-a-change-the-six-kinds-and-the-plans-format.md#the-six-kinds).
2. **Where it starts:** the base branch, and for a row of a stack the row before's report
   ([a row of a stack](a-row-of-a-stack-from-its-branch-to-its-report-and-the-proof-it-gives.md)).
3. **What the gathering found,** so the helper doesn't search again: every place the rule or code lives (files, both
   rulebooks, report words, content rows), the rulings by id, the traps by title, the maintainers' answers that bear
   on it, and every number or choice the plan's questions settled.
4. **Its test:** the level, and how it fails first.
5. **Its reading list:** the lists below for its kind of work, and any section the work needs beyond them.
6. **The lessons so far** in the run, what to report, and when to stop and ask.
7. **Its checks:** before each commit, the tests its work touches and the static level
   (`npx vitest run <its test files> tests/static`). The whole of `npm test`, `npm run lint` and `npx playwright test`
   run once, before the push ([CLAUDE.md's commands](../../CLAUDE.md#commands)), by the session that pushes.

## One helper for a batch

A batch's items go to one helper, resumed for each next item (SendMessage, with that item's brief), not a new helper
an item: it reads its list once, and keeps what it learnt. B-09b's twelve items, each to a fresh helper that read the
docs again and ran the whole of `npm test` before each commit, took about 40 hours for about 12 of work, most of the
rest waiting on the usage limits (a maintainer's answer of 10 December). A new helper is started only when the work
moves to another kind (its reading list changes) or the helper has stopped.

## What every helper reads

- [ARCHITECTURE.md](../ARCHITECTURE.md)'s [guardrails](../ARCHITECTURE.md#the-codes-guardrails) and
  [glossary](../ARCHITECTURE.md#the-glossary).
- The entries of [traps.md](../traps.md) its brief names, by title: not the whole file.
- A helper that writes a test: [tests/README.md](../../tests/README.md)'s
  [levels](../../tests/README.md#the-levels), [proving it fails first](../../tests/README.md#proving-it-fails-first),
  [the same answer every time](../../tests/README.md#the-same-answer-every-time) and
  [time limits](../../tests/README.md#time-limits-sized-to-the-work-never-a-retry).
- [The list of tests](../../tests/every-test-its-level-and-what-it-checks.md): searched for the area's words, never
  read whole.

## What each kind of work reads too

| The work | It reads too |
|---|---|
| **A rule of the game** (a batch's item, a fix, a ruling to build) | The skill `changing-a-rule-everywhere-it-is-written`; the rulings its brief names; the topic file of its part ([the turn engine](../architecture/the-turn-engine.md), its family's registry guide, [the world's making](../architecture/the-worlds-making-its-stages-their-files-and-how-a-stage-is-moved-into-one.md)); [a saved game](../architecture/a-saved-game-its-version-its-upgrade-its-check.md) when the save's shape changes; [the balance matrix in brief](../../tests/README.md#the-balance-matrix-in-brief) |
| **New content** (a unit, an order, a discovery) | All of the row above, and [adding or changing content](../architecture/adding-or-changing-content-units-orders-and-discoveries.md) |
| **A refactor** | [The layers of `src/`](../architecture/the-layers-of-src-and-the-module-map-generated-from-its-imports.md); [making a change's refactor](../architecture/making-a-change-the-six-kinds-and-the-plans-format.md#refactor); for a row of a stack, its [proof tiers](a-row-of-a-stack-from-its-branch-to-its-report-and-the-proof-it-gives.md#the-proof-a-row-gives) |
| **What players see** (the portals, the report's words) | [The pages](../architecture/the-pages-how-a-portal-boots-and-how-a-page-builds-html.md); [how the tests reach the site](../architecture/how-the-tests-reach-the-site.md); [the browser specs](../architecture/the-browser-specs-what-only-chromium-shows-and-how-a-spec-waits.md) when a spec changes; [plain language](writing-for-people-plain-language-and-the-playtester-notes.md) for the words |
| **The bots** | [The bots' guide](../architecture/the-bots-how-a-computer-realm-plans-its-turn-its-weights-and-how-a-change-to-them-is-judged.md); [the league](../architecture/the-league-two-bot-versions-played-seat-for-seat-and-how-to-run-it.md); [the balance matrix](../architecture/the-balance-matrix.md) |
| **The tools, the checks, the hooks** | [The toolchain](../architecture/the-toolchain-the-checks-and-the-harness.md); [the quick check, the ratchet and CI](../../tests/README.md#the-quick-check-the-ratchet-and-ci) |
| **The database** | [supabase/README.md](../../supabase/README.md)'s rules; [the database](../architecture/the-database-and-what-it-holds.md); [private data](private-data-what-is-private-and-how-each-kind-is-handled.md) |
| **Docs only** | CLAUDE.md's [where documentation goes](../../CLAUDE.md#where-documentation-goes); [plain language](writing-for-people-plain-language-and-the-playtester-notes.md); the budgets (`tests/the-docs-budgets.json`) |

A helper that finds its work reaches a part its list doesn't cover reads that part's topic file
([the parts](../ARCHITECTURE.md#the-parts)) and says so in its report, so the next brief names it.
