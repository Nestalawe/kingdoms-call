# R-279: A Good realm's hosts fight harder in a just war

- **Decided:** 2026-12-10, a maintainer
- **Status:** Confirmed
- **Source:** Building B-09c, 10 December 2026, question 228: how does a Good realm's just war work? Answer: option 1, as recommended: a Good realm's hosts fight at ×1.25 against a realm that declared war on the Good realm or its ally, while that war lasts.
- **Enforced by:** [`a-good-realms-host-fights-harder-in-a-just-war-against-the-realm-that-declared-it`](../../tests/unit/a-good-realms-host-fights-harder-in-a-just-war-against-the-realm-that-declared-it.test.ts), [`the-balance-matrix-counts-each-alignment-abilitys-use-by-its-key`](../../tests/unit/the-balance-matrix-counts-each-alignment-abilitys-use-by-its-key.test.ts)

A host of a Good realm fights at ×1.25 against a realm that declared war on the Good realm or on one of its allies,
while that war lasts. It counts attacking and defending, in the battle between two hosts, and when the Good host
attacks that realm's garrison. It multiplies with the battle's other factors (R-258). The Good realm's ally doesn't gain
it. If both realms declared the war in the same turn, both count as declaring it, and an Evil or Undead realm's war
without warning counts too. An Evil or Undead crown that breaks an alliance straight into war (R-044) declares that
war. The save keeps the realms that declared each war (version 3), from the turn it begins until it ends; a war of a
game saved before the rule has no declarer, so it gives no just war. Example: King Bram declares war on Queen Isolde's
Good realm; her hosts fight his at ×1.25 until the war ends, and so they do if he declares war on her ally instead.

In the maintainer's words: "Go, as recommended"
