# R-492: Freed souls wait the full turn too, counted from their freeing

- **Decided:** 2026-12-21, a maintainer
- **Status:** Superseded
- **Source:** Question 421 (PR #1117's plan, 21 December 2026): freed souls: do they wait the full turn too? Answer: 1, yes: they return "as if just fallen" (R-346), two turns from the turn they are freed.
- **Enforced by:** [`the-soul-is-taken-a-divine-hero-an-undead-hero-slays-waits-bound-until-the-undead-king-falls`](../../tests/unit/the-soul-is-taken-a-divine-hero-an-undead-hero-slays-waits-bound-until-the-undead-king-falls.test.ts)

Superseded by [R-528](R-528-a-divine-hero-returns-at-the-start-of-the-next-turn-as-a-king-does-and-a-freed-soul-too.md) on 2026-12-26: a Divine hero, and a freed soul, returns at the start of the
next turn, as a king does. Its text below is the old rule.

A soul an Undead realm's hero bound goes free when that realm's king falls
([R-347](R-347-any-death-of-the-undead-king-frees-every-soul-he-bound.md)), and returns by Divine Grace as if he
had fallen in the turn he was freed: at the start of the second turn after it, missing the whole turn between, as any
Divine hero does ([R-491](R-491-a-divine-hero-returns-at-the-start-of-the-second-turn-after-his-fall-and-a-divine-king-at-the-next.md)).
He rises at the consecrated province his realm holds nearest to where his body lies, and his return spends its
consecration; he comes back at half health, without companies or items. When several wait, the longest dead goes
first. If his realm holds no consecrated ground then, the grace is lost and only Resurrect can reach him
([R-296](R-296-divine-graces-return-still-spends-the-holy-ground-the-hero-rises-on.md)).
A freed king returns as a hero of his realm, not its king
([R-348](R-348-a-divine-king-whose-soul-is-bound-is-succeeded-and-freed-returns-as-a-hero.md)), so he waits as a hero
does. This supersedes [R-346](R-346-freed-souls-return-by-divine-grace-at-the-next-turns-start-as-if-just-fallen.md),
which had him return at the next turn's start.

Example: King Morth falls in turn 20, freeing Sir Aldo's soul. Turn 21 passes without him; at the start of turn 22 he
rises at holy Ashvale, which is ordinary ground again.

In the maintainer's words: "Go as recommended"
