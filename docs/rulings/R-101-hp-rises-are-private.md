# R-101: Only your own heroes' HP rises are shown

- **Decided:** 2026-10-12, a maintainer
- **Status:** Confirmed
- **Source:** PR #75 item 20
- **Enforced by:** [`hp-gain-private`](../../tests/unit/hp-gain-private.test.ts)

A maximum-HP rise in a shared fight report is a line only the hero's own realm reads. A neutral hero's rise is shown to nobody.

**Note:** Extended by [R-117](R-117-max-hp-rises-outside-a-fight-are-private.md) (a rise outside a fight) and [R-118](R-118-a-spy-who-stays-sees-deeds-not-news.md) (a spy who stays).
