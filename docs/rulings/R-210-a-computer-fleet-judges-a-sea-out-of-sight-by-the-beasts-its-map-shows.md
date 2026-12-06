# R-210: A computer fleet judges a sea out of sight by the beasts its map shows

- **Decided:** 2026-12-06, a maintainer
- **Status:** Decided, not built
- **Source:** Question 203 (2026-12-06, #1020): how does a computer fleet judge whether a sea it can't see now is guarded, when it sails through? Answer: option 3, by the sea its map shows, now or as last seen; the maintainer's answer of 6 December.
- **Enforced by:** no test yet

When a computer realm's fleet or flying column plans its way across the sea, it judges an unheld sea it can't see
now by what its own map shows of that sea, as it is now or as it was last seen. A sea the map shows as open water has
no guards and can be crossed; a sea whose map shows beasts living in it (the race badge a player sees on the hex) is
guarded, and is never the road, though it may still be the target. A sea the realm has never seen stays a blank: it
is neither crossed nor aimed at. This keeps the bots within [R-043](R-043-bots-know-what-a-player-knows.md): they
read nothing a player in their seat couldn't read off the same map. Example: a made-up computer realm, Duskmarch,
last saw the Gull Narrows three turns ago as open water; its fleet still sails through. The Brine Deep beside it
shows sea serpents on its map, so the fleet goes round it.

**Note:** Decided, not yet built.
