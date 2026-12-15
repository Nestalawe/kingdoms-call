# R-260: A Good hero is every hero serving a Good realm

- **Decided:** 2026-12-08, a maintainer
- **Status:** Confirmed
- **Source:** Building B-09b, 8 December 2026, question 209: is a "Good hero" a hero of the Good creed, or every hero serving a Good realm? Answer: option 1, as recommended.
- **Enforced by:** [`a-hero-serving-a-good-realm-counts-his-tactical-one-level-higher`](../../tests/unit/a-hero-serving-a-good-realm-counts-his-tactical-one-level-higher.test.ts), [`the-rule-registry-holds-each-effect-once-in-the-order-of-its-stage`](../../tests/unit/the-rule-registry-holds-each-effect-once-in-the-order-of-its-stage.test.ts)

A rule for "a Good hero" reads the alignment of the realm he serves, whatever his own creed. Every Good hero rule
reads it the same way: Good's alignment skill now, and Good's later abilities (the Victor's Choice, the vows, Loyal
hearts) when they are built. A wandering hero who serves no realm is no Good hero. Example: Sir Aldric is of the
Divine creed and serves Lady Wren's Good realm. His Tactical 2 counts as 3. When he served a Neutral realm, it counted
as 2.

In the maintainer's words: "Yes build with your recommended answers"

**Note (B-09l):** the same holds for every creed: a hero who serves no realm (a wanderer, a neutral guard) counts no
creed's raise to his skills, though a realm of no creed reads as Neutral. A wanderer's Spy 2 counts 2, not Guilds' 3.
