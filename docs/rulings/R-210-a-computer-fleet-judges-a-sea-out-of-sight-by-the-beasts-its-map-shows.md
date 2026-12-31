# R-210: A computer fleet judges a sea out of sight by the beasts its map shows

- **Decided:** 2026-12-06, a maintainer
- **Status:** Confirmed
- **Source:** Question 203 (2026-12-06, #1020): how does a computer fleet judge whether a sea it can't see now is guarded, when it sails through? Answer: option 3, by the sea its map shows, now or as last seen; the maintainer's answer of 6 December.
- **Enforced by:** [`a-computer-realm-weighs-a-rival-host-it-sees-by-the-band-its-report-names`](../../tests/unit/a-computer-realm-weighs-a-rival-host-it-sees-by-the-band-its-report-names.test.ts)

When a computer realm's fleet or flying column plans its way across the sea, it judges an unheld sea it can't see
now by what its own map shows of that sea, as it is now or as it was last seen. A sea the map shows as open water has
no guards and can be crossed; a sea whose map shows beasts living in it (the race badge a player sees on the hex) is
guarded, and isn't crossed. This keeps the bots within [R-043](R-043-bots-know-what-a-player-knows.md): they
read nothing a player in their seat couldn't read off the same map. Example: a made-up computer realm, Duskmarch,
last saw the Gull Narrows three turns ago as open water; its fleet still sails through. The Brine Deep beside it
shows sea serpents on its map, so the fleet goes round it.

**Note:** Built by #1034: the bots read the sea's race as the realm's map shows it, the badge the player's map draws. Where no turn kept the world for the bots (only in tests that stage a world themselves: every real turn keeps it), they read the guards as they stand. A fleet that picks open water as its target reads it the same way: unguarded unless it sees or remembers a host there, and with steps left it sails on into the open seas beside it (`botSeaStrike`).
