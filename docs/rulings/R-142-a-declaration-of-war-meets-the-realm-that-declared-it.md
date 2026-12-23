# R-142: A declaration of war counts as meeting the realm that declared it

- **Decided:** 2026-10-31, a maintainer
- **Status:** Confirmed
- **Source:** Question 12: does a declaration of war count as meeting the realm that declared it, as an overture does? Answer: option 1, it does.
- **Enforced by:** [`before-the-first-phase-called-directly`](../../tests/unit/before-the-first-phase-called-directly.test.ts), [`diplomacy-and-victory-called-directly`](../../tests/unit/diplomacy-and-victory-called-directly.test.ts), [`diplomacy-and-victory-in-a-whole-turn`](../../tests/scenario/diplomacy-and-victory-in-a-whole-turn.test.ts)

A realm that is declared war on meets the realm that declared it, as an overture meets its sender
([R-078](R-078-overtures-count-as-meeting.md)). Example: Varn has met Lady Wren's realm, but she has never met Varn.
Varn declares war on her: from then on Varn is on her Diplomacy card, and she can answer with an overture of peace.

The question was: the war line named Varn, but she still hadn't met Varn. Option 1: "a declaration of war meets the
realm that declared it too, as an overture does".

In the maintainer's words: "(1)"

**Note:** Built on 21 December 2026, in PR #1101's batch "What a realm sees". A declaration meets in every form: on a realm
already at war with the declarer or allied to it, a war without warning, and a declaration on a realm that has
conceded ([R-443](R-443-war-may-be-declared-on-a-realm-that-has-conceded-and-nothing-else.md)). The maintainer's
answer of 21 December 2026: running games are mended too, so at each turn's end any two realms at war have met.
