# R-532: Barrows and ritual sites are found as lairs are, and give nothing until found

- **Decided:** 2026-12-26, a maintainer
- **Status:** Confirmed
- **Source:** The batch "Blight, Terror and the heroes" (26 December 2026), item 12: are barrows and ritual sites shown by holding the province? Answer: no: they are discovered like lairs, mixed in with the lairs in the order they are found; an unfound one gives nothing and cannot be woken; a realm's home site or barrow starts known; in running games a holder keeps what it already sees.
- **Enforced by:** [`a-barrow-or-ritual-site-gives-its-holder-nothing-until-found-and-holding-shows-neither`](../../tests/unit/a-barrow-or-ritual-site-gives-its-holder-nothing-until-found-and-holding-shows-neither.test.ts), [`what-each-realm-may-see-of-the-world`](../../tests/unit/what-each-realm-may-see-of-the-world.test.ts)

A barrow or a ritual site is found as a lair is: by exploring its province, or on the march. Holding the province
shows neither. A realm has found one when it discovered it, or has explored the province far enough for it to show
on its map.

Until its holder has found it:

- a barrow raises no Necromancy ([R-335](R-335-each-barrow-an-undead-realm-holds-raises-its-necromancers-a-level-up-to-nine.md)), fills no graves, keeps no standing dead
  ([R-341](R-341-the-standing-dead-keep-in-a-barrow-or-blighted-province-their-realm-holds.md)), and no fallen Undead king rises there ([R-343](R-343-the-undead-king-rises-as-divine-grace-returns-a-hero-and-no-heir-is-crowned-while-he-waits.md));
- a ritual site cannot be woken or supplanted, hosts no rite, and gives no Ground of the Old Gods
  ([R-374](R-374-ground-of-the-old-gods-the-higher-of-x1-5-and-favour-defending-a-ritual-site-province.md)). Favour counts found
  sites only ([R-372](R-372-a-pagan-realms-favour-counts-its-ritual-site-provinces-and-those-woken-for-it.md)).

An order to perform a rite at an unfound site is answered as where there is no site, so it tells nothing.

**From the start.** The ritual site beside a Pagan capital and the barrow near an Undead capital are known to that
realm when the world is made.

**The order they are found in.** In a new world each barrow and ritual site takes a place among the lairs of its
province, so it is no longer always the last thing an explorer finds. In a running game the places stay as they are:
a lair is remembered by its place.

**Running games.** When this rule goes live, each realm is given, once, every barrow and ritual site in the
provinces it holds at that moment: it keeps what it already sees. A site in land it takes later must be found.

This replaces [R-367](R-367-any-ritual-site-in-a-province-the-realm-holds-may-be-woken-found-or-not.md) (a held site could be woken, found or not) and the part of
[R-333](R-333-a-barrow-is-a-site-with-no-guardian-found-by-exploring.md) under which the holder of a province always knew its barrow.

**Builder's reading:** graves still never rot in a province with a barrow, found or not
([R-337](R-337-graves-never-rot-in-a-barrow-province-whoever-holds-it.md)): that is the land's, not a realm's gain.

Example: Hollowmere (Pagan) takes the Grey Ring, whose ritual site no realm has found. Its map shows no site there,
and Seer Wenna's Rite of Awakening is answered "finds no ritual site". She explores the Grey Ring, finds the Standing
Stones, and wakes them the turn after. Grimholt (Undead) holds Barrowmere but has not found its barrow: its
necromancers gain no level from it until Captain Vesk explores Barrowmere.

**Note:** a maintainer confirmed on 28 December 2026 the reading on graves, that the Ground of the Old Gods, the rites and supplanting all need the site found, and which sites a realm knows from the start.
