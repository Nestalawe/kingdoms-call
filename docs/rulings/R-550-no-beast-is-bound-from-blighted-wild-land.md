# R-550: No beast is bound from blighted wild land

- **Decided:** 2026-12-28, a maintainer
- **Status:** Confirmed
- **Source:** The builder's reading in R-529, put to a maintainer on 28 December 2026: may the Rite of the Wild Hunt still bind beasts from a blighted wild province? Answer: option (b), no.
- **Enforced by:** [`the-wild-hunt-binds-at-a-usable-ritual-site-from-a-wild-province-beside-it`](../../tests/unit/the-wild-hunt-binds-at-a-usable-ritual-site-from-a-wild-province-beside-it.test.ts), [`the-bots-creed-orders-hand-overs-and-bless-ask-the-alignment-abilities-rows-for-the-realms-creed`](../../tests/unit/the-bots-creed-orders-hand-overs-and-bless-ask-the-alignment-abilities-rows-for-the-realms-creed.test.ts)

The Wild Hunt binds no beast from a blighted province. Blighted land raises no beasts for anyone, by recruiting or by the
rite. The order form does not list such a province; an order that names one, or that has only blighted land to bind
from, is refused with a line that says why, and nothing is spent.

This changes the builder's reading in
[R-529](R-529-every-land-province-can-be-blighted-the-wilds-too-and-the-sea-never.md),
and limits which provinces [R-379](R-379-the-wild-hunt-binds-from-the-sites-own-wild-province-or-one-beside-it-the-player-names.md) lists.

Example: Captain Vesk blights the Bear Woods. Huntsman Odo, at the ritual site next door, can no longer bind Great Bears
there, and may still bind Cave Trolls from Cragmaw.

In the maintainer's words: "Accept all - go with your recommendations for those I haven't specifically answered and also go with your recommendations on your new questions"
