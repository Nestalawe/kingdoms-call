# R-060: Province events are seen only by those who can see the province

- **Decided:** 2026-09-27, a maintainer
- **Status:** Confirmed
- **Source:** Recorded in PR #84 (P0-12), from before the game moved to this repository.
- **Enforced by:** [`every-realms-report-in-whole-bot-games-passes-the-leak-check`](../../tests/simulation/every-realms-report-in-whole-bot-games-passes-the-leak-check.test.ts)

A public event in a province reaches a realm only if it owns the province, has a character there at that phase, or has spied it. Having once passed through is not enough. A realm's own business (Call to Arms, Resurrect, a regent stepping down, Phantasmal Armies, Phantom Host) is never public. (Call to Arms is no more since B-09b: [R-263](R-263-muster-rolls-is-retired-with-call-to-arms.md).)
