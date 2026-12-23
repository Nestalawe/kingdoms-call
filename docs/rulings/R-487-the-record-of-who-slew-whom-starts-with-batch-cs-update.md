# R-487: The record of who slew whom starts with PR #1117's update

- **Decided:** 2026-12-21, a maintainer
- **Status:** Confirmed
- **Source:** Question 418 (PR #1117's plan, 21 December 2026): games already running have no record of who killed whom; what happens there? Answer: option 1, counting starts with the update.
- **Enforced by:** [`a-realm-whose-hero-slew-a-hero-pays-him-double-once-it-raises-him`](../../tests/unit/a-realm-whose-hero-slew-a-hero-pays-him-double-once-it-raises-him.test.ts)

A hero's death records the realm whose hero slew him from the update of 21 December 2026 on, in new games and in games
already running alike. A death before it counts for no realm, and nothing is rebuilt, so a hero raised from such a
death is never doubled ([R-486](R-486-a-realm-that-slew-a-hero-pays-him-double-while-he-serves-it.md)). Raising any
fallen hero ([R-485](R-485-any-realm-may-raise-any-fallen-hero-but-a-king.md)) applies in running games at once.

Example: Sir Aldo fell to Grimholt's Captain Vesk a month before the update. Grimholt may raise him now, and pays him
his single wage.

In the maintainer's words: "Go as recommended"
