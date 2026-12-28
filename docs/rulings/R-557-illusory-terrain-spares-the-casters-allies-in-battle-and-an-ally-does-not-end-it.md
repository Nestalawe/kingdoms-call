# R-557: Illusory Terrain spares the caster's allies in battle, and an ally's hero does not end it

- **Decided:** 2026-12-28, a maintainer
- **Status:** Confirmed
- **Source:** A known defect's row, put to a maintainer on 28 December 2026: should the caster's allies be spared the battle penalty, and no longer end the spell by riding in? Answer: yes, both.
- **Enforced by:** [`illusory-terrain-spares-the-casters-allies-in-battle-and-on-the-march`](../../tests/unit/illusory-terrain-spares-the-casters-allies-in-battle-and-on-the-march.test.ts)

A host of a realm allied with the caster's fights on the illusory ground as on the true land, and a hero of such a realm
who enters does not end the spell. Every other realm's host is disoriented there, and its hero who enters ends the spell
at the end of that turn, whether it is at war with the caster or not. The allies see the true land too
([R-555](R-555-illusory-terrain-never-fools-an-ally-of-the-caster.md)).

Example: Varn casts it on Highmere. Wren, Varn's ally, rides in to help hold it: Wren's host fights at its full strength,
and the spell stays. When Korg's host marches in, it fights at −15% or worse, and the spell ends that turn.

In the maintainer's words: "the casters allies should be spared the penalty and no longer end the spell by riding in"
