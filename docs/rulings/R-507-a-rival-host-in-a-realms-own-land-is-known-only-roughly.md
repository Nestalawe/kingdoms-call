# R-507: A rival host in a realm's own land is known only roughly

- **Decided:** 2026-12-24, a maintainer
- **Status:** Confirmed
- **Source:** Question 3 (B-33's plan, 24 December 2026): in a realm's own provinces, what should its data give of a rival hero's troops? Answer: 1, the rough size, for players and the computer realms alike.
- **Enforced by:** [`what-each-realm-may-see-of-the-world`](../../tests/unit/what-each-realm-may-see-of-the-world.test.ts), [`the-bots-hero-checks-read-the-world-as-the-last-turn-ended`](../../tests/unit/the-bots-hero-checks-read-the-world-as-the-last-turn-ended.test.ts), [`a-computer-realms-notes-and-later-reads-weigh-a-seen-host-by-the-band-its-report-names`](../../tests/unit/a-computer-realms-notes-and-later-reads-weigh-a-seen-host-by-the-band-its-report-names.test.ts)

The data a realm receives about its own provinces gives a rival hero's host as a rough size, as its map and screen do
([R-110](R-110-heroes-sharing-a-province.md)), never the exact number of companies. The computer realms plan on that
same rough size ([R-043](R-043-bots-know-what-a-player-knows.md)), and reckon a host at its band's middle. Anyone's host
that is not the realm's own is given this way: an ally's hero, a wanderer and a chieftain too, as the map does. The
realm's own heroes keep their exact count.

Example: Lady Wren's host enters a Northmarch province. Northmarch's screen says "a large host", and its data says so
too, not "14 companies".

In the maintainer's words: "go as recommended"
