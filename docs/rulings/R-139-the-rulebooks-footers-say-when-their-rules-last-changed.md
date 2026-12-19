# R-139: Each rulebook's footer says when its rules last changed

- **Decided:** 2026-10-31, a maintainer
- **Status:** Confirmed
- **Source:** Question 3: what do the rulebooks' footers say: a hand-typed version, or when their rules last changed? Answer: option 2, "Rules last changed <date>", worked out from the history by the build. Built by P1-23ab; which history counts: [R-462](R-462-a-rulebooks-date-is-the-day-a-change-to-its-own-file-merged-into-main.md).
- **Enforced by:** [`the-rulebooks-footers-say-when-their-rules-last-changed`](../../tests/unit/the-rulebooks-footers-say-when-their-rules-last-changed.test.ts), [`pages-build`](../../tests/static/pages-build.test.ts), [`harness`](../../tests/static/harness.test.ts)

Each rulebook's footer reads "Rules last changed <date>", worked out by the build from the repository's history,
not typed by hand: "Rulebook (Comprehensive) · Rules last changed 19 Dec 2026 · Adventurer Kings ruleset". Which
history and which day: [R-462](R-462-a-rulebooks-date-is-the-day-a-change-to-its-own-file-merged-into-main.md).

The question was: the rulebooks' footers still said a hand-typed version. Option 2: "Rules last changed <date>",
worked out from the history by the build.

In the maintainer's words: (2), "Rules last changed <date>", worked out automatically
