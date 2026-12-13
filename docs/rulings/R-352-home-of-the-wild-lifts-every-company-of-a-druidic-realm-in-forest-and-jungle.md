# R-352: Home of the Wild lifts every company of a Druidic realm in forest and jungle

- **Decided:** 2026-12-14, a maintainer
- **Status:** Confirmed
- **Source:** Question 301 (B-09i's plan, 14 December 2026): whom does Home of the Wild lift, and where? Answer: (1) every company of a Druidic realm, ×1.5 in a forest or jungle province, attacking or defending, a garrison with no hero too; a Druidic hero serving another realm brings nothing.
- **Enforced by:** [`home-of-the-wild-lifts-every-company-of-a-druidic-realm-in-forest-and-jungle`](../../tests/unit/home-of-the-wild-lifts-every-company-of-a-druidic-realm-in-forest-and-jungle.test.ts), [`the-books-say-home-of-the-wild-lifts-every-company-of-a-druidic-realm`](../../tests/static/the-books-say-home-of-the-wild-lifts-every-company-of-a-druidic-realm.test.ts)

Home of the Wild is a factor of a Druidic realm's whole force, as Dominion of the Pits is of an Evil realm's: every
company, not only its Creatures, fights at ×1.5 when the battle's province is forest or jungle, whether the realm
attacks or defends, and its garrison with no hero too. It multiplies with the side's other whole-force factors
([R-258](R-258-alignment-battle-bonuses-multiply-unless-their-rule-says-otherwise.md)). It follows the realm's creed only: a hero of the Druidic
creed serving another realm brings nothing. It replaces [R-193](R-193-home-of-the-wild-follows-the-realms-creed-or-the-commanders.md).
The bots' battle estimate weighs it too.

Example: King Alder of Thornwood (Druidic) attacks Greywood, a forest, with Yeoman Longbows: his host fights at ×1.5.
In Fernholm's plains it fights at ×1. A host of Brackmoor (Good) in Greywood gains nothing, even when a Druidic
hero leads it.

In the maintainer's words: "Go with all your recommendations"
