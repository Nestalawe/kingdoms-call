# R-241: A computer realm gives a realm it never met no creed

- **Decided:** 2026-12-07, a maintainer
- **Status:** Confirmed
- **Source:** A fork found sorting BOT-V1's last reads (7 December 2026, #1042): when a computer realm reckons a battle with a host of a realm it has never met, what creed does it give that realm? Answer: option 1, none: no creed's bonus and no kinship of creed; a realm it has met, as its Diplomacy card shows; the maintainer's answer of 7 December.
- **Enforced by:** [`the-bots-hero-checks-read-the-world-as-the-last-turn-ended`](../../tests/unit/the-bots-hero-checks-read-the-world-as-the-last-turn-ended.test.ts)

A computer realm knows another realm's creed only from that realm's Diplomacy card, which its report shows once the
two have met. So when it weighs a host or a garrison of a realm it has never met, it gives that realm no creed: no
Savage Fury, no Righteous Defence and no Druidic leading of beasts count for it, exactly as for a realm of none, and
it never counts that realm as kin of its own creed. A realm it has met reads as its card shows it, and its own realm
as its own record. This keeps the bots within [R-043](R-043-bots-know-what-a-player-knows.md), as it already treats a
realm's race that no report shows. Example: a made-up computer realm, Ostmark, finds a host of the Thornwild realm,
which it has never met, on its border. Thornwild is Pagan, but Ostmark weighs the host without its fury; once the two
meet and Thornwild's card shows "Pagan", Ostmark counts it.

**Note:** Built by #1042: the bots read a rival's creed through `theCreedOfARealmAsTheComputerRealmKnowsIt`
(`bots/intel.ts`), in their battle reckoning and their kinship of creed. Where no turn kept the world (only in tests
that stage a world themselves), they read the realm's creed as it stands.
