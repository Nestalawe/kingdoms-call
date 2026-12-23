# R-461: A rulebook's date is the day a change to its own file merged into main

- **Decided:** 2026-12-19, a maintainer
- **Status:** Confirmed
- **Source:** A question (P1-23ab's plan, 19 December 2026, question 11): [R-139](R-139-the-rulebooks-footers-say-when-their-rules-last-changed.md) says each footer says when its rules last changed, from the history; which history counts: the book's own file, the book and the game's code, or only commits that change a rule? Answer: the book's own file, each book its own date, the day the change merged into main, in New Zealand time; the maintainer's "Go, as recommended" of 19 December.
- **Enforced by:** [`the-rulebooks-footers-say-when-their-rules-last-changed`](../../tests/unit/the-rulebooks-footers-say-when-their-rules-last-changed.test.ts), [`pages-build`](../../tests/static/pages-build.test.ts), [`harness`](../../tests/static/harness.test.ts)

Each rulebook's date comes from its own file only (`src/kingdoms-call-rules.html` for the Comprehensive,
`src/kingdoms-call-rules-intro.html` for the Introductory), so each book has its own date. It is the day the latest
change to that file merged into main (the merge commit's date, `git log -1 --first-parent`), as a day in New Zealand
time: "Rules last changed 19 Dec 2026". A change to the game's code alone moves neither date. With no history to read
(no git, or a shallow clone), the footer reads "Rules last changed: unknown". Deploy's and staging's build jobs fetch
the whole history; CI's stay shallow, and their site isn't published.

Example: a batch merged on 19 December rewords how a volley reads in the Comprehensive Rulebook. That book's footer
says "Rules last changed 19 Dec 2026"; the Introductory Rules, untouched, keep their own earlier date.
