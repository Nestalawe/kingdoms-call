# R-378: A rite at a woken site needs a held province, and the Wild Hunt no company of a realm not its ally there

- **Decided:** 2026-12-14, a maintainer
- **Status:** Confirmed
- **Source:** Question 334 (B-09j's plan, 14 December 2026): may a rite be performed at a woken site in a province no realm holds? Answer: option 1, a rite at a woken site needs the province held by a realm; the Ley may still arrive at an unheld one, as a march would. And the maintainer's answer after the PR, 14 December 2026: the Wild Hunt works if only an ally's companies are in the province; a company of a realm neither his own nor allied still stops it.
- **Enforced by:** [`the-wild-hunt-binds-at-a-usable-ritual-site-from-a-wild-province-beside-it`](../../tests/unit/the-wild-hunt-binds-at-a-usable-ritual-site-from-a-wild-province-beside-it.test.ts), [`the-rite-of-blood-is-made-only-at-a-usable-ritual-site`](../../tests/unit/the-rite-of-blood-is-made-only-at-a-usable-ritual-site.test.ts), [`the-bots-creed-orders-hand-overs-and-bless-ask-the-alignment-abilities-rows-for-the-realms-creed`](../../tests/unit/the-bots-creed-orders-hand-overs-and-bless-ask-the-alignment-abilities-rows-for-the-realms-creed.test.ts)

The Wild Hunt and the Rite of Blood are refused at a woken site in a province **no realm holds**. Any realm may hold
it: his own, an ally's or another's. The Wild Hunt is refused too while **a company of a realm that is neither his own
nor allied with it** stands in the province: a garrison, or a host a hero of such a realm leads there. An ally's
garrison or host doesn't stop it. The Rite of the Ley may still arrive at a site in an unheld province.

Example: Brackmoor holds the Grey Ring with a garrison. While Brackmoor and Hollowmere are at peace, Huntsman Odo may
not call the Wild Hunt at its woken site; once the garrison marches out, he may. Were Brackmoor Hollowmere's ally, he
could call it with the garrison there.

In the maintainer's words: "Go with all your recommendations".
