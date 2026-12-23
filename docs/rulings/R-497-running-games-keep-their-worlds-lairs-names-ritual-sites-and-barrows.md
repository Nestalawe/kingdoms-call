# R-497: Running games keep their worlds: lairs' names, ritual sites and barrows

- **Decided:** 2026-12-21, a maintainer
- **Status:** Confirmed
- **Source:** Question 434 (PR #1120's plan, 21 December 2026): do running games change too? Answer: 1, no: running games keep their lairs' names, ritual sites and barrows; only new worlds follow the new rules.
- **Enforced by:** [`a-running-game-keeps-its-lairs-names-when-its-save-is-upgraded`](../../tests/unit/a-running-game-keeps-its-lairs-names-when-its-save-is-upgraded.test.ts)

PR #1120's rules for making a world (no lair called a Barrow, R-496; where ritual sites and barrows lie) apply only to
new worlds. A running game's save is not upgraded for them: its lairs keep their names, the old ones with "Barrow"
included, and its ritual sites and barrows stay where they are. A save from before barrows still gains them by the
rule of its day (R-331).

Example: a game begun last month keeps its "Barrow of the Black Oath"; the next new game may hold a "Crypt of the
Black Oath" instead.

In the maintainer's words: "Go as recommended"
