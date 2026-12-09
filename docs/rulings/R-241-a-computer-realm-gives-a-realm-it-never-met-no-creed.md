# R-241: A computer realm gives a realm it never met no creed

- **Decided:** 2026-12-07, a maintainer
- **Status:** Confirmed
- **Source:** A fork found sorting BOT-V1's last reads (7 December 2026, #1042): which creed a computer realm counts for a realm whose Diplomacy card it has never seen, when it weighs that realm's troops. Answer: option 1, no creed at all (so neither a creed's bonus nor kinship), and the card's creed once the two realms have met; the maintainer's answer of 7 December.
- **Enforced by:** [`the-bots-hero-checks-read-the-world-as-the-last-turn-ended`](../../tests/unit/the-bots-hero-checks-read-the-world-as-the-last-turn-ended.test.ts)

A computer realm knows another realm's creed only from that realm's Diplomacy card, which its report shows once the
two have met. So when it weighs a host or a garrison of a realm it has never met, it gives that realm no creed: no
Savage Fury, no Shield of the Realm and no Druidic leading of beasts count for it, exactly as for a realm of none, and
it never counts that realm as kin of its own creed. A realm it has met reads as its card shows it, and its own realm
as its own record. This keeps the bots within [R-043](R-043-bots-know-what-a-player-knows.md), as it already treats a
realm's race that no report shows. Example: the made-up Halvard realm, run by the computer, sees companies of Morrowfen
massing near its frontier, but the two crowns have never exchanged a word. Morrowfen is Pagan; Halvard still reckons
those companies with no fury at all. After their first meeting, Morrowfen's card reads "Pagan", and from then on
Halvard counts the fury.

**Note:** Built by #1042: the bots read a rival's creed through `theCreedOfARealmAsTheComputerRealmKnowsIt`
(`bots/intel.ts`), in their battle reckoning and their kinship of creed, from the realm's view, which a test that
stages a world also gets (the input makes it on the spot). Since B-09b, Good's defence bonus is Shield of the Realm's ×1.5 (Righteous
Defence's +10% before it).
