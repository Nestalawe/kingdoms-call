# R-379: The Wild Hunt binds from the site's own wild province, or one beside it the player names

- **Decided:** 2026-12-14, a maintainer
- **Status:** Confirmed
- **Source:** Question 322 (B-09j's plan, 14 December 2026): which "nearby wild province" does the Wild Hunt bind from? Answer: option 1, the site's own province if wild, or a wild province next to it; the player names it, and the order form lists them.
- **Enforced by:** [`the-wild-hunt-binds-at-a-usable-ritual-site-from-a-wild-province-beside-it`](../../tests/unit/the-wild-hunt-binds-at-a-usable-ritual-site-from-a-wild-province-beside-it.test.ts)

The Wild Hunt binds the beasts of a wild province: one whose folk raise Creatures or Monsters. It may be the site's
own province, or any province next to it. The order form lists each one with its beast and price, and the player picks
one. An order that names none binds from the first: the site's own if it is wild. A province not next to the site
gives nothing, and nothing is spent; nor does blighted land ([R-550](R-550-no-beast-is-bound-from-blighted-wild-land.md)). The beasts take that province's people.

Example: Huntsman Odo at the Circle of the Old Gods in the Grey Ring, a plains province, may bind two Great Bears
from Elder Howe or two Cave Trolls from Cragmaw, both beside it.

**Note:** A wild province may hold no ritual site of its own ([R-501](R-501-ritual-sites-go-in-a-fifth-of-the-land-spread-out-and-never-side-by-side.md)); its beasts are still bound from a site next to it.

In the maintainer's words: "Go with all your recommendations".
