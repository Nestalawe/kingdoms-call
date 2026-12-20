# R-481: A computer mage hides his king standing with him

- **Decided:** 2026-12-21, a maintainer
- **Status:** Confirmed
- **Source:** Question 408: should the computer realms cast Invisibility on others? Answer: option 2, yes: a computer mage hides his king, or a raider, standing with him.
- **Enforced by:** [`the-bots-plan-called-directly`](../../tests/unit/the-bots-plan-called-directly.test.ts)

Wherever a computer realm's mage would cast Invisibility (a specialist before he sets out, a hero leaving an enemy host's
reach, a raider before he walks into enemy land, a lair seeker before the lair), he casts it on his king instead when
the king stands with him as the spell is cast (no march of the mage's comes before it), and it would hide the king now:
the king leads no armies and no Invisibility hides him already this turn. A mage who leads armies, whom the spell would
not hide, still casts it for such a king. Else he casts it on himself, as before. A computer realm never names an ally's
hero.

Example: a computer realm's illusionist stands in its capital beside its king, who leads no army, as an enemy host
comes next door. He casts Invisibility on the king, not on himself.

**Open:** the answer also names "a raider" standing with the mage. The bots have no mark of a hero on a raid that
another hero's plan can read (a raider is a role a hero's own plan picks, and the raider is himself a mage), so this
half is not built; it waits for the maintainers to say which heroes count.

In the maintainer's words: "408: 2"
