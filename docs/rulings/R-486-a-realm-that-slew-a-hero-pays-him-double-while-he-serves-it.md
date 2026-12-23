# R-486: A realm that slew a hero pays him double while he serves it

- **Decided:** 2026-12-21, a maintainer
- **Status:** Confirmed
- **Source:** Question 415 (PR #1117's plan, 21 December 2026): what is doubled, and for how long? Answer: option 1, his whole wage, for as long as he serves that realm. Question 416 (PR #1117's plan, 21 December 2026): a hero raised from another realm: how is his creed part set? Answer: option 1, worked out afresh for the realm that raises him, from his creed after the raising, as a hire would, the Divine–Undead ban waived; a realm's own fallen keep theirs.
- **Enforced by:** [`cast-spell-order-called-directly`](../../tests/unit/cast-spell-order-called-directly.test.ts), [`cast-spell-order-in-a-whole-turn`](../../tests/scenario/cast-spell-order-in-a-whole-turn.test.ts), [`a-realm-whose-hero-slew-a-hero-pays-him-double-once-it-raises-him`](../../tests/unit/a-realm-whose-hero-slew-a-hero-pays-him-double-once-it-raises-him.test.ts), [`what-each-realm-may-see-of-the-world`](../../tests/unit/what-each-realm-may-see-of-the-world.test.ts), [`the-player-portals-report-screen-on-the-values-handed-it`](../../tests/page/the-player-portals-report-screen-on-the-values-handed-it.test.ts), [`the-player-pages-titles-card-reckoning-and-spell-targets-on-the-values-handed-them`](../../tests/unit/the-player-pages-titles-card-reckoning-and-spell-targets-on-the-values-handed-them.test.ts)

A hero raised by Resurrect into the service of a realm whose hero ever slew him (by
[R-485](R-485-any-realm-may-raise-any-fallen-hero-but-a-king.md)'s reading) draws his whole wage twice over, his creed
part and his skill part together, for as long as he serves that realm. When his skills rise, the doubled wage rises
with them. Under an enemy's Charm for the season he still serves his own realm, and costs it double. The doubling ends
when he leaves that realm's service: released, ransomed free, or deserting unpaid. Taken on again later by hire, it
does not come back.

His creed part: a realm's own fallen keep the creed part of the wage they had
([R-427](R-427-a-hero-keeps-the-alignment-part-of-his-wage-however-he-joined.md)). A hero raised from another realm, or
one who served none, has it worked out afresh for the raising realm, from his creed as he rises, as a hire's is (2g,
and 1g more for each two steps between the realm's creed and his); the gulf between Divine and Undead is waived,
because he is raised, not hired.

Each realm learns only whether its own hero slew a fallen hero: its Fallen Heroes card and its Resurrect list say "your
realm slew him". It never learns another realm's kills.

Example: Sir Aldo, an Evil hero of Esterhold with 6 skill points, is slain by Captain Vesk of Grimholt, a Good realm.
Grimholt raises him: his creed part is 4g (a Good crown and an Evil hero, four steps apart) and his skill part 1g, so 5g,
doubled to 10g a turn. Had Westmarch raised him instead, he would cost Westmarch 5g.

In the maintainer's words: "Go as recommended"
