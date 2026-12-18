# R-216: A Recruit naming only a band it can't hire raises nothing

- **Decided:** 2026-12-05, a maintainer
- **Status:** Confirmed
- **Source:** A known defect's row (asked in a session on 5 December, after #1018): a Recruit whose only choice is a mercenary band it doesn't hire (most often one the realm can't pay for, or a beast a full column can't take) raises a company of Shieldwall Levies instead: should it raise nothing, or the levy as now? Answer: nothing is raised, and the report gives the reason (the row's fork covers every band not hired); the maintainer's answer of 5 December.
- **Enforced by:** [`recruit-hire-and-realm-works-orders-called-directly`](../../tests/unit/recruit-hire-and-realm-works-orders-called-directly.test.ts)

A Recruit order whose only choice is a mercenary band that isn't hired (above all, one the realm can't pay for)
raises nothing and spends no gold. The realm's report says the band wasn't hired, and why. It never falls back to
the default company. Example: Lady Wren's realm has 2g and orders a Recruit naming only a 3g band in Fenwatch, which
she holds. Nothing is raised, she keeps her 2g, and her report says the band asks more gold than she has. Today a
company of Shieldwall Levies is raised and her treasury falls to 0g.

**Note:** Built for a band the realm can't pay for and a beast a full column can't take, the two cases that have a
reason to tell. A band that is gone (another realm hired it first) still raises the default company, by a maintainer's
answer of 19 December 2026.