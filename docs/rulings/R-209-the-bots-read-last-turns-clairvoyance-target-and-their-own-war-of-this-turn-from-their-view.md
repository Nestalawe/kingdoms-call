# R-209: The bots read last turn's Clairvoyance target and their own war of this turn from their view

- **Decided:** 2026-12-05, a maintainer
- **Status:** Confirmed
- **Source:** Question 202 (2026-12-05, #1019): should the bots stop reading last turn's Clairvoyance target, and a war their realm declared this turn, from the saved game? Answer: option 1, as built: the bots read both from their view, and the save's shape doesn't change; the maintainer's answer of 5 December, evening.
- **Enforced by:** [`the-bots-hero-checks-read-the-world-as-the-last-turn-ended`](../../tests/unit/the-bots-hero-checks-read-the-world-as-the-last-turn-ended.test.ts), [`the-bots-diplomacy-concession-and-reckoning-call-read-the-world-as-the-last-turn-ended`](../../tests/unit/the-bots-diplomacy-concession-and-reckoning-call-read-the-world-as-the-last-turn-ended.test.ts)

A computer realm learns of two things from its view of the world, never from the saved game, as
[R-043](R-043-bots-know-what-a-player-knows.md) asks: the rival hero its Clairvoyance watched last turn, seen where
its view draws him, and a war it declared without warning this turn, laid over its view when the bots read it. The
saved game keeps both records as it does today: the turn still needs the watched hero to draw him in the realm's
view, and a war the realm declared this turn was never saved. So the save's shape doesn't change for this rule.
Example: a computer realm's mage watched a made-up rival, Lord Fenwick, last turn; this turn its bots find him where
its report draws him, and nowhere else.

**Note:** Nothing changes: #1019 built it (B-17cd's reads).
