# R-244: A computer realm takes a Reckoning claimant's crown as empty only on word of its king's fall and no heir seen

- **Decided:** 2026-12-08, a maintainer
- **Status:** Confirmed
- **Source:** A fork found finishing BOT-V1 (8 December 2026, #1042): a computer realm joins the field against a rival's
  Reckoning claim only while the claimant still has a living king, but its report lists no realm's kings, so how does
  it judge that? Answer: option 1, the claimant has a king unless the computer realm has word that a king of that realm
  fell and has not seen a living king of it since.
- **Enforced by:** [`the-bots-diplomacy-concession-and-reckoning-call-read-the-world-as-the-last-turn-ended`](../../tests/unit/the-bots-diplomacy-concession-and-reckoning-call-read-the-world-as-the-last-turn-ended.test.ts)

When a rival holds a Reckoning claim, a computer realm denies it (war on the claimant, a Treat to everyone else) only if
the claimant still wears a crown as far as the computer realm knows. Its report shows the heroes it sees and the dead
it has word of, never a list of a realm's kings, so it reasons as a player would: a crown stays filled until word comes
that a king of that realm has fallen; after that word, it is filled again only once the realm sees a living king of
that realm. This keeps the bots within [R-043](R-043-bots-know-what-a-player-knows.md). Example: the made-up realm of
Thornwild holds a claim, and its king falls in a duel the computer realm Ostmark reads of. Thornwild crowns an heir in
its own capital, where Ostmark has no eyes, so Ostmark stops pressing the coalition against Thornwild; the turn an
Ostmark scout sees the new king, it presses again.

**Note:** Built by #1042: the bots' diplomacy (`bots/bot-diplomacy-treats-and-wars-by-alignment-the-grudge-and-a-reckoning-claim.ts`)
reads the dead its realm knows of and the heroes its view shows, through its input.
