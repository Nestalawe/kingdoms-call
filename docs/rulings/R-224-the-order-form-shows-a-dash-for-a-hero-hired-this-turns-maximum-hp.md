# R-224: The order form shows a dash for the maximum HP of a hero hired this turn

- **Decided:** 2026-12-05, a maintainer
- **Status:** Confirmed
- **Source:** A question (asked in a session on 5 December, after #1018): the order form's stand-in for a hero hired this turn shows 14 as his maximum of hit points, where R-194 keeps no default: what should it show? Answer: a dash, until the turn sets his maximum; the maintainer's answer of 5 December. Asked again on 22 December whether his current hit points, also a made-up 14, take the dash too: yes, a maintainer's answer of 22 December.
- **Enforced by:** [`the-player-pages-lists-skill-row-and-army-label-on-the-values-handed-them`](../../tests/unit/the-player-pages-lists-skill-row-and-army-label-on-the-values-handed-them.test.ts)

On the order form, a hero the realm is hiring this turn has no maximum of hit points yet: the turn that hires him
sets it ([R-194](R-194-a-hero-always-has-a-maximum-of-hit-points.md)). Until then the form shows a dash for his hit points,
the current and the maximum alike ("HP: –/–"), never a made-up figure. Example: Lady Wren orders the hire of Brother Ash, a made-up wandering hero;
her order form shows his HP as "–/–", and her next report gives the figures the turn set.

**Note:** 22 December 2026, built in PR #1103's batch "the order form and the report say what the turn does": the
stand-in hero's own card shows "HP: –/–".
