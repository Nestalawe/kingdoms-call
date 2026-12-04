# R-206: A fight's end rolls for Melee after any success

- **Decided:** 2026-12-05, a maintainer
- **Status:** Confirmed
- **Source:** B-01e's audit of R-056 found the game and the rulebook differ from the ruling: R-056 says the first experience success ends a fighter's rolls in a fight; the fight's end still rolls Melee; which stands? Answer: the end rolls stand; the maintainer's answer of 5 December. It records a maintainer's changes of 14 October (items 11 and 12).
- **Enforced by:** [`xp-fight-win`](../../tests/unit/xp-fight-win.test.ts)

A character rises at most one skill per phase: every skill that earns a rise that phase is a candidate, and one is
drawn at random at the end of the phase. A skill may rise from experience only once a turn; Practice is outside that
rule and a Practice success takes the phase. In a fight, every landed hit or successful cast rolls for experience, and
the first success ends those rolls for that fighter in that fight; the loser rolls too. Then, at the fight's end, the
winner rolls for Melee at the standard rate and a loser who lives at the small rate, even after an earlier success
(only a second roll of the same skill is stopped). Example: Mira's first arrow at a Wyvern lands and her Archery roll
succeeds; she wins, and Melee rolls too; if it succeeds, the phase's one rise is drawn between the two.

**Note:** Nothing changes: the game already does this. It supersedes [R-056](R-056-skills-rise-from-experience.md).
