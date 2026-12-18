# R-444: The Reckoning's bloc is fixed when the claim is made

- **Decided:** 2026-12-19, a maintainer
- **Status:** Confirmed
- **Source:** The backlog's row KD-446 (with KD-439), put to a maintainer on 19 December 2026 with the batch's plan: an ally sealed during the Reckoning's grace counts toward the claim with no rise in the bar; the book says the bloc is chosen first. Does an ally who leaves and returns within the grace count again? Answer: the engine follows the book (a maintainer's earlier answer, 97); an ally who leaves does not count again (option 2).
- **Enforced by:** [`diplomacy-and-victory-called-directly`](../../tests/unit/diplomacy-and-victory-called-directly.test.ts), [`a-realms-report-says-whether-it-is-out-or-has-conceded`](../../tests/unit/a-realms-report-says-whether-it-is-out-or-has-conceded.test.ts)

When a realm claims the throne, its bloc and its bar are fixed. During the grace its share counts the claimant and
only the allies recorded with the claim that are still its allies. A realm that allies with the claimant during the
grace adds nothing. A recorded ally who leaves is struck from the bloc for good: if it allies again within the grace it
does not count. A realm's report calls the claim its own only while it counts toward it.

Example: Varn claims the throne alone and falls short of his bar. He seals an alliance with Lady Wren during the grace:
her lands add nothing, and the claim collapses.

In the maintainer's words: "7: b"
