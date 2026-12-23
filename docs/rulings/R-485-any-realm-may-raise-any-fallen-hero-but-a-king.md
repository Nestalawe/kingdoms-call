# R-485: Any realm may raise any fallen hero but a king

- **Decided:** 2026-12-21, a maintainer
- **Status:** Confirmed
- **Source:** Question 414 (PR #1117's plan, 21 December 2026): which realm "killed" a hero? Answer: option 1, the realm whose hero struck the killing blow or cast the killing spell; a lair's guardian or a neutral guard makes no realm responsible. Question 417 (PR #1117's plan, 21 December 2026): may another realm raise a fallen king? Answer: option 1, no.
- **Enforced by:** [`cast-spell-order-called-directly`](../../tests/unit/cast-spell-order-called-directly.test.ts), [`cast-spell-order-in-a-whole-turn`](../../tests/scenario/cast-spell-order-in-a-whole-turn.test.ts), [`a-realm-whose-hero-slew-a-hero-pays-him-double-once-it-raises-him`](../../tests/unit/a-realm-whose-hero-slew-a-hero-pays-him-double-once-it-raises-him.test.ts), [`the-player-pages-titles-card-reckoning-and-spell-targets-on-the-values-handed-them`](../../tests/unit/the-player-pages-titles-card-reckoning-and-spell-targets-on-the-values-handed-them.test.ts)

Resurrect raises any fallen hero whose body lies in the caster's province, whichever realms he served: the caster's own
fallen, a wanderer, or another realm's hero, a foe's too. He rises to serve the caster's realm. Kings are unchanged: a
realm may raise only its own most recently fallen monarch, from his body at home ([R-076](R-076-monarch-grave.md)),
and no other king. A soul an Undead realm holds bound still can't be raised
([R-345](R-345-a-bound-soul-blocks-divine-grace-and-every-realms-raising-of-the-dead.md)), and one raising of a body a
turn still holds.

The realm that slew a hero is the realm whose hero struck the killing blow or cast the killing spell, as
[R-344](R-344-a-divine-heros-soul-is-taken-when-an-undead-realms-hero-slays-him-by-his-own-blow-or-spell.md) reads it: a duel, a challenge,
a chase, an ambush, an assassination or a spell. A lair's guardian or a neutral guard makes no realm his slayer. What
the slayer's realm pays him is [R-486](R-486-a-realm-that-slew-a-hero-pays-him-double-while-he-serves-it.md).

It supersedes [R-028](R-028-resurrect-own-and-unsworn.md).

Example: Captain Vesk of Grimholt kills Sir Aldo of Esterhold in a challenge at Varn's Ford. Brother Kell of Grimholt,
standing over the body, casts Resurrect, and Sir Aldo rises to serve Grimholt.

In the maintainer's words: "Go as recommended"
