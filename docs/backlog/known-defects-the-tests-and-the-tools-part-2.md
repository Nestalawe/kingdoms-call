# The backlog: known defects in the tests and the tools, part 2

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row. Part 1: [the tests and the tools](known-defects-the-tests-and-the-tools.md).

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-736 | **The sheet Claude reads first doesn't mark skeletal companies, says "his" of every fallen hero, and heads a person's realm "the scripted realm"** (found 15 December 2026 in seven seeded games Claude played as a person, then read in the code; tooling, small). `the-sheet-a-person-or-claude-reads-first…ts`: a company's line gives its kind and quality only; a fallen hero's line is written with "his"; the heading is the matrix's name for realm 0. Fix: mark the dead, "their", and "the realm played". | Not yet assessed | – | – | – | ⬜ | | |
| KD-870 | **The quick check and a static test's header still name `npx depcruise`** (found 23 December 2026 in B-32a, read in the code; a tool's message, no player notices). When the list of known import findings holds one no longer found, `tools/checking-the-code/check.ts` (about line 155) tells the agent to run `npx depcruise src --baseline --baseline-mode shrink-only`, and the header of `tests/static/the-architecture-rules-refuse-planted-imports-cycles-and-unused-code.test.ts` names the same; the docs now say `npx --no-install depcruise …`, so the project's own dependency-cruiser runs and npx never fetches another. Fix: the message and the header say `npx --no-install depcruise`, `refactor-only`. | Not yet assessed | – | Small | – | ⬜ | | |
