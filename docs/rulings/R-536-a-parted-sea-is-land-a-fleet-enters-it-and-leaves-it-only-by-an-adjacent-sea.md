# R-536: A parted sea is land: a fleet enters it and leaves it only by an adjacent sea

- **Decided:** 2026-12-27, a maintainer
- **Status:** Confirmed
- **Source:** Question 448 (2026-12-27): may a fleet sail into or out of a parted sea? Answer: as on any land province, only from or into an adjacent sea province.
- **Enforced by:** [`cast-spell-order-in-a-whole-turn`](../../tests/scenario/cast-spell-order-in-a-whole-turn.test.ts), [`each-text-on-part-sea-says-a-fleet-lands-there-from-a-sea-and-sails-out-to-one`](../../tests/static/each-text-on-part-sea-says-a-fleet-lands-there-from-a-sea-and-sails-out-to-one.test.ts)

While Part Sea holds, the province is land to everyone. A fleet may land there only from an adjacent sea province, and
sail out only to one, as on any coast. A column that leads ships never steps there from land, nor from there onto land.

Example: Maelis parts Calm Channel in Early Summer. In Late Summer Admiral Corin's three galleons land there from the
sea next door, and in Autumn they sail out again to open water. Admiral Tace, whose ships lie at the port of Greyford
beside it, can't march them across: he must put to sea first.

The turn already did so; the spell's text, its hint, the rulebook and the report said that no fleet could enter or
leave, and now say this. Where a beaten army may retreat is as before
([R-084](R-084-retreats-onto-dry-ground.md)).

In the maintainer's words: "a parted sea is treated as a land province. a fleet should only be able to sail into or
out of a parted sea if they are moving from or into an adjacent sea province"
