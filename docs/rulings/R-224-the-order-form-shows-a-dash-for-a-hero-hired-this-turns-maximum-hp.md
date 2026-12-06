# R-224: The order form shows a dash for the maximum HP of a hero hired this turn

- **Decided:** 2026-12-05, a maintainer
- **Status:** Decided, not built
- **Source:** KD-564 (asked in a session on 5 December, after #1018): the order form's stand-in for a hero hired this turn shows 14 as his maximum of hit points, where R-194 keeps no default: what should it show? Answer: a dash, until the turn sets his maximum; the maintainer's answer of 5 December.
- **Enforced by:** no test yet

On the order form, a hero the realm is hiring this turn has no maximum of hit points yet: the turn that hires him
sets it ([R-194](R-194-a-hero-always-has-a-maximum-of-hit-points.md)). Until then the form shows a dash where his
maximum would be, never a made-up figure. Example: Lady Wren orders the hire of Brother Ash, a made-up wandering hero;
her order form shows his maximum HP as "–", and her next report gives the figure the turn set. Today the form shows 14.

**Note:** Decided, not yet built. Left: the order form's stand-in (`src/ui/player/pre-orders.ts`) writes a dash; a
case on the values handed it, red first. A change on the order form only.
