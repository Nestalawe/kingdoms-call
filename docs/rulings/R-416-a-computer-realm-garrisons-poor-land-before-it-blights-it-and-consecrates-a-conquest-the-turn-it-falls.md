# R-416: A computer realm garrisons poor land before it blights it, and consecrates a conquest the turn it falls

- **Decided:** 2026-12-17, a maintainer
- **Status:** Confirmed
- **Source:** Question 367 (B-50m and B-50n, 17 December 2026): When is newly taken land blighted or consecrated? Answer: option 2, Consecrate the same turn the land falls; Blight the next spring, after the garrison is raised.
- **Enforced by:** [`a-computer-undead-realm-blights-its-poor-land-and-raises-its-dead-at-barrows-and-battlefields`](../../tests/unit/a-computer-undead-realm-blights-its-poor-land-and-raises-its-dead-at-barrows-and-battlefields.test.ts), [`a-computer-divine-realm-crusades-only-where-it-attacks-consecrates-a-conquest-at-once-and-recruits-on-holy-ground`](../../tests/unit/a-computer-divine-realm-crusades-only-where-it-attacks-consecrates-a-conquest-at-once-and-recruits-on-holy-ground.test.ts)

Blighted land raises no living company. So a computer Undead realm raises the land's garrison first, and no hero of it
blights land before the last company any of its heroes raises there that turn. Consecrated land holds better at once, so
a hero of a computer Divine realm consecrates land in a phase after it is taken, in the same turn, when he has the White
magic and the realm can pay.

Example: Sir Aldo, of a Divine realm, takes Thornwick in his second phase and consecrates it in his third. Lady Morwen, of
an Undead realm, takes Ashmere, raises its garrison next spring and then blights it.

**Note:** a lone hero sent to blight land raises its garrison himself first ([R-569](R-569-an-undead-computer-realms-lone-heroes-go-to-its-poor-land-to-blight-it.md)).

In the maintainer's words: "Go, as recommended"
