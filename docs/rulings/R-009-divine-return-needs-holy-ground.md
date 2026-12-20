# R-009: A fallen Divine character returns only on holy ground

- **Decided:** 2026-09-20, a maintainer
- **Status:** Confirmed
- **Source:** DEV_LOG current-state summary ("DIVINE RETURN NEEDS HOLY GROUND (v2026.09.20-0153, [a maintainer])")
- **Enforced by:** [`new-turn-war-academy-to-the-final-reconcile-called-directly`](../../tests/unit/new-turn-war-academy-to-the-final-reconcile-called-directly.test.ts), [`new-turn-war-academy-to-the-final-reconcile-in-a-whole-turn`](../../tests/scenario/new-turn-war-academy-to-the-final-reconcile-in-a-whole-turn.test.ts)

A fallen Divine character is restored only at the nearest consecrated province the realm still owns, and the return uses up that consecration. With no consecrated province, the return is lost (an ordinary Resurrect can still reach the body). A Divine king whose realm holds no consecrated ground stays dead and his heir is crowned (a maintainer's ruling).

**Note:** Since B-09d any hero of a Divine realm may consecrate, beside the capital or holy ground ([R-283](R-283-holy-ground-grows-from-the-founding-capital-only-while-the-realm-holds-it.md)); the return still spends the province's consecration. Since B-09e the fallen rise at the start of the next turn
(no longer a full turn later), still spending the holy ground they rise on
([R-296](R-296-divine-graces-return-still-spends-the-holy-ground-the-hero-rises-on.md)).

**Note:** B-09h item 8: the return has two exceptions. A character slain on blighted land never returns by it (B-09h's
plan); one whose soul an Undead realm's hero took waits until that realm's king falls
([R-344](R-344-a-divine-heros-soul-is-taken-when-an-undead-realms-hero-slays-him-by-his-own-blow-or-spell.md) to
[R-348](R-348-a-divine-king-whose-soul-is-bound-is-succeeded-and-freed-returns-as-a-hero.md)),
[`the-soul-is-taken-a-divine-hero-an-undead-hero-slays-waits-bound-until-the-undead-king-falls`](../../tests/unit/the-soul-is-taken-a-divine-hero-an-undead-hero-slays-waits-bound-until-the-undead-king-falls.test.ts).

**Note:** Batch C (2026-12-21): a hero who isn't king now rises at the start of the second turn after his fall,
missing a whole turn; the king still rises at the start of the next turn
([R-491](R-491-a-divine-hero-returns-at-the-start-of-the-second-turn-after-his-fall-and-a-divine-king-at-the-next.md)). The report foresees each return ([R-493](R-493-the-realms-report-tells-when-each-fallen-divine-hero-returns-and-where-he-most-likely-rises.md)).
