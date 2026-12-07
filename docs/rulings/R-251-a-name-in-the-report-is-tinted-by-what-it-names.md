# R-251: A name in the report is tinted by what it names

- **Decided:** 2026-12-07, a maintainer
- **Status:** Confirmed
- **Source:** The batch of 7 December 2026, item 7: names that are spelled alike (a guardian inside a unit's name, a sea named after a beast) are tinted the wrong colour; should the tinting be mended where it matches words, or should each line record what each name is? Answer: option 2, each line records what each name is; the maintainer's answer of 7 December.
- **Enforced by:** [`each-line-records-what-each-name-in-it-is-and-whose`](../../tests/unit/each-line-records-what-each-name-in-it-is-and-whose.test.ts), [`the-player-portals-join-form-and-chronicle-on-the-values-handed-them`](../../tests/page/the-player-portals-join-form-and-chronicle-on-the-values-handed-them.test.ts)

Each line of a report records what each name in it is (a hero, a company or unit, a guardian, a realm, a province)
and whose it is, and the chronicle tints the name from that record, never by matching its spelling against other
names. A unit takes the colour of the realm that leads it; a guardian its grade's colour; a name inside another name
is never tinted again. Reports saved before this is built keep today's matching. Example: Fernholt's "Wyvern Riders"
read in Fernholt's colour, even beside a known Acid Wyvern's lair; "Kraken Deep" reads as a sea, not a Legendary
guardian.
