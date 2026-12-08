---
name: making-a-change
description: Use at the start of any work, before any code: a refactor, a fix, an update, an audit, a change to the game (a batch's items), an exploration, building a ruling, or "what's next?". Works out the kind and the size, writes the plan in one format, stops for a go, then builds, proves, reviews and opens the PRs.
---

# Making a change

This skill gives the order; every rule is in the doc it links:
[making a change](../../../docs/architecture/making-a-change-the-six-kinds-and-the-plans-format.md).

1. **Start clean.** Pull `main`; read [CLAUDE.md](../../../CLAUDE.md)'s reading order; list the open PRs.
2. **Name the kind** ([telling them apart](../../../docs/architecture/making-a-change-the-six-kinds-and-the-plans-format.md#telling-the-kinds-apart))
   **and the size:** one PR, or a tranche (a stack). Typed alone: ask first (its doc says how). Asked "what next?":
   [the backlog's top](../../../docs/architecture/making-a-change-the-six-kinds-and-the-plans-format.md#finding-the-next-tranche).
   A new item goes through `ordering-the-backlog`. Ask only what the request doesn't say; split two kinds.
3. **Keep private things out**: reports, live names, security ([CLAUDE.md](../../../CLAUDE.md#rules), "Never" 4, 5).
4. **Gather** by the kind's section: every place first
   ([the search](../../../docs/architecture/where-a-change-goes-from-an-item-in-game-terms-to-the-files.md#find-every-place-first-the-search)),
   `changing-a-rule-everywhere-it-is-written` for a rule, the rulings, the traps, the waiting questions and the
   backlog's `KD-` rows.
5. **Write the plan** in [its seven parts](../../../docs/architecture/making-a-change-the-six-kinds-and-the-plans-format.md#the-plans-format);
   a tranche's, a line a row ([scoping](../../../docs/architecture/making-a-change-the-six-kinds-and-the-plans-format.md#scoping-a-tranche)).
6. ⏸ **Stop.** The plan; its questions numbered (options, impact, assessment), each number the item leaves open too.
   Nothing is built before "go".
7. **Build.** A draft PR early, each test first and failing first. A tranche:
   [as a stack](../../../docs/architecture/making-a-change-the-six-kinds-and-the-plans-format.md#building-a-tranche-as-a-stack),
   a row's agent doing steps 3 to 10 on its [brief](../../../docs/ways-of-working/a-helper-agents-brief-and-what-it-reads-for-its-kind-of-work.md).
8. **Prove it** by the kind's proof ([fail first](../../../tests/README.md#proving-it-fails-first)).
9. **Review** with `the-review-before-a-batchs-pull-request`; fix what it finds.
10. ⏸ **Open, then stop** before ready: the template, playtester notes, the Staging line (a stack: one list, on its
    top); its row to the finished list here; CI watched [in the background](../../../docs/architecture/making-a-change-the-six-kinds-and-the-plans-format.md#the-stops).
11. **After the merge:** the `deploy` job, the live `version.json`, playtester notes to the maintainers; then step 2.
