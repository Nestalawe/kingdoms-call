# R-432: A Sage of level 8 raises the tax only of a province his realm holds

- **Decided:** 2026-12-18, a maintainer
- **Status:** Confirmed
- **Source:** Question 207: does a Sage of level 8 raise the tax of any province he stands in, or only of one his realm holds? Answer: option 1, only a province his realm holds, as built.
- **Enforced by:** [`research-and-practice-orders-called-directly`](../../tests/unit/research-and-practice-orders-called-directly.test.ts), [`the-rulebook-and-the-creed-texts-say-what-the-engine-does-by-the-maintainers-answers`](../../tests/static/the-rulebook-and-the-creed-texts-say-what-the-engine-does-by-the-maintainers-answers.test.ts)

A Sage of level 8 who makes a discovery raises the tax of the province he stands in by 1 (at most 10) only when his
own realm holds that province ([R-059](R-059-sage-level-8.md)). A discovery made in land another realm holds, or no
realm holds, raises nothing.

Example: Master Quill, a Sage 8 of the made-up realm of Varn, makes a discovery in a neutral valley whose tax is 4: it
stays 4. The same discovery made in Varn's own capital raises its tax by 1.

**Note:** The game does this, and the Sage's level-8 line says "if your realm holds it".

In the maintainer's words: "1: a"
