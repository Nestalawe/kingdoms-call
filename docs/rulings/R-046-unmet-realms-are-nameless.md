# R-046: Realms you have not met are nameless

- **Decided:** 2026-09-24, a maintainer
- **Status:** Confirmed
- **Source:** Recorded in PR #84 (P0-12), from before the game moved to this repository.
- **Enforced by:** [`whole-all-bot-games-pay-whole-wages-and-no-realms-titles-name-a-realm-it-has-not-met`](../../tests/simulation/whole-all-bot-games-pay-whole-wages-and-no-realms-titles-name-a-realm-it-has-not-met.test.ts), [`what-each-realm-may-see-of-the-world`](../../tests/unit/what-each-realm-may-see-of-the-world.test.ts), [`realm-reports`](../../tests/unit/realm-reports.test.ts), [`titles-at-the-turns-end-called-directly`](../../tests/unit/titles-at-the-turns-end-called-directly.test.ts)

Until you meet a realm, nothing names it to you: title intelligence skips it, the Titles & Victory card shows "an unknown realm" / "an unknown champion" (scores and titles held are still shown), and broadcast lines you are not party to say "an unknown realm". Everything is revealed when the game is over. Dispatches are unaffected (a maintainer's wish).

**Note:** 21 December 2026, in PR #1101's batch "What a realm sees": the Spymaster's and the Hierophant's lines follow this
ruling too, and so do the Clairvoyance feed and the province events. The maintainer's answer of 21 December 2026:
keep the line and hide the name. Example: Wren holds the Spymaster and has never met Varn; her ledger reads "Kell of
an unknown realm spied out the province in Highmere."
