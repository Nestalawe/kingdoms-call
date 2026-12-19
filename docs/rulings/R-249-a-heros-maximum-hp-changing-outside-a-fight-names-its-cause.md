# R-249: A hero's maximum HP changing outside a fight names its cause

- **Decided:** 2026-12-07, a maintainer
- **Status:** Confirmed
- **Source:** The batch of 7 December 2026, item 5: when a hero's maximum HP rises from a discovery, an item or another source, should the line name it, and how wide should the change go? Answer: option 1, every maximum-HP line names its cause, and the rises told by no line get one; the other lines that announce a change without its cause go to the words batch; the maintainer's answer of 7 December.
- **Enforced by:** [`a-heros-maximum-hp-changing-outside-a-fight-names-its-cause`](../../tests/unit/a-heros-maximum-hp-changing-outside-a-fight-names-its-cause.test.ts), [`a-discovery-pursued-from-last-turns-two-leads-is-named-when-it-raises-a-heros-maximum-hp`](../../tests/scenario/a-discovery-pursued-from-last-turns-two-leads-is-named-when-it-raises-a-heros-maximum-hp.test.ts)

Every line that tells a hero's maximum HP rising or falling outside a fight names what caused it: the discovery (for
example Barkskin), the item gained or lost, the skill risen or practised, a new king's discoveries. The rises no line
tells today (an item picked up, the Grand Library, a new king's discoveries) are told. Who reads the line stays as
[R-117](R-117-max-hp-rises-outside-a-fight-are-private.md) and [R-179](R-179-only-your-own-realm-reads-your-heros-maximum-hp-falling-or-its-new-reckoning.md)
say. Example: "💪 Barkskin hardens Brennan the Grey: his maximum HP rises by 3 to 18 (current HP 18)."

The other lines that tell a change without its cause (a wage risen with a skill, the physick gardens' healing, a
rest's healing) name it too: [R-460](R-460-the-rest-line-names-its-causes-beyond-the-base-without-numbers.md).
