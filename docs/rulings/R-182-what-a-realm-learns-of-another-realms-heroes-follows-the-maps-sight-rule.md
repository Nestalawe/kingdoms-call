# R-182: What a realm learns of another realm's heroes follows the map's sight rule

- **Decided:** 2026-11-15, a maintainer
- **Status:** Confirmed
- **Source:** Question 58: a realm's Clairvoyance list, the realms it has met and its warnings learn of heroes its map never showed: should they follow the map's sight rule? Answer: option 1, they follow the map's sight rule.
- **Enforced by:** [`the-warnings-of-a-lone-lurker-in-your-land-follow-the-maps-spotting-roll`](../../tests/unit/the-warnings-of-a-lone-lurker-in-your-land-follow-the-maps-spotting-roll.test.ts)

A realm learns of another realm's hero only as its map shows him ([R-110](R-110-heroes-sharing-a-province.md):
Invisibility hides him, and so does a missed spotting roll for a lone lurker). Three records follow that rule: the
heroes the realm has seen (the list its Clairvoyance offers), the realms it has met, and the warnings of heroes in its
land. Example: Wystan, under Invisibility, stands in Lady Wren's capital. Her map shows no one, so next turn her
Clairvoyance list doesn't offer him, and her realm hasn't met his. When Bresk lurks alone in her Wendmeadow, beside a
province she spied this turn, her map shows him, and she is warned of him.

**Note:** Built on 21 December 2026, in PR #1101's batch "What a realm sees". The maintainer's answers of 21 December 2026:
the warnings are worked out at each phase's end, from the realm's sight as the turn runs, and the records an older
save already holds stay. Inside the turn, that sight counts the realm's land, its heroes, the provinces it has
spied so far, its watch-fires and the sight an ally shares ([R-276](R-276-a-good-realm-and-its-ally-share-their-sight-of-a-realm-both-are-at-war-with-and-have-met.md)).
The warnings count the ancestors' watch too; the record of heroes seen never does ([R-510](R-510-the-ancestors-watch-meets-the-realms-it-shows.md)).

The question was: (a) an invisible hero, or a lurker the spotting roll missed, enters a realm's Clairvoyance list and
its record of realms met; (b) a lurker the map shows is warned of only if the spotting roll finds him. Option 1: "the
Clairvoyance record, the meeting and the warnings follow the map's sight rule", as R-110 says Invisibility hides.

In the maintainer's words: "(1)"
