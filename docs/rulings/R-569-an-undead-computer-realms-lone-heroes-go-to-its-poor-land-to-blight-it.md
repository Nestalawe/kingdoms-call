# R-569: An Undead computer realm's lone heroes go to its poor land to blight it

- **Decided:** 2026-12-30, a maintainer
- **Status:** Confirmed
- **Source:** The owner's strategy for the Undead computer realms (30 December 2026): when is poor land blighted? Answer: as soon as the realm can afford to.
- **Enforced by:** [`a-computer-undead-realms-lone-heroes-go-to-its-poor-land-to-blight-it`](../../tests/unit/a-computer-undead-realms-lone-heroes-go-to-its-poor-land-to-blight-it.test.ts), [`a-computer-undead-realm-blights-its-poor-land-and-raises-its-dead-at-barrows-and-battlefields`](../../tests/unit/a-computer-undead-realm-blights-its-poor-land-and-raises-its-dead-at-barrows-and-battlefields.test.ts)

A hero of a computer Undead realm with no companies and nothing more pressing to do goes to the nearest land his realm may
blight, up to three provinces off, and blights it. He goes on to the next while he has phases left. No two heroes go to
the same province. He does this before he looks for wanderers to hire.

The limits are as they were: only land taxed 5 or less ([R-415](R-415-an-undead-computer-realm-blights-any-land-taxed-five-or-less.md)), and only once its garrison is raised ([R-416](R-416-a-computer-realm-garrisons-poor-land-before-it-blights-it-and-consecrates-a-conquest-the-turn-it-falls.md)); he
raises it himself where there is none. The realm keeps back the gold for two blights before its hosts raise living
companies, after the wages of the dead it may raise. **Builder's reading:** that order of the gold. Such land pays the
realm more once blighted, 6g in all each winter ([R-527](R-527-the-books-say-grave-goods-is-an-extra-5g-beside-the-1-tax-so-6g-in-all.md)).

Example: Grimholt holds Varn's Ford, taxed 3, two provinces from Captain Vesk. He walks there and blights it for 3g.

In the maintainer's words: "re:blighting - they should aim to blight any poor provinces they have as soon as they can afford to"
