# R-526: A hero's skill breakdown names each rule of his realm's alignment that raises it

- **Decided:** 2026-12-26, a maintainer
- **Status:** Confirmed
- **Source:** The batch "Blight, Terror and the heroes" (26 December 2026), item 8: Necromancy gained from barrows should be labelled as barrows, not as "Undead alignment". Answer: yes, and split every creed's lumped bonus the same way.
- **Enforced by:** [`a-heros-skill-breakdown-names-each-rule-of-his-realms-alignment-that-raises-it-on-its-own-line`](../../tests/unit/a-heros-skill-breakdown-names-each-rule-of-his-realms-alignment-that-raises-it-on-its-own-line.test.ts)

The report shows where each level of a hero's skill comes from. Every rule of his realm's alignment that raises the
skill has its own entry there, named for the rule:

- a creed's alignment skill by its alignment: "Undead alignment", "Good alignment";
- an Undead realm's barrows ([R-335](R-335-each-barrow-an-undead-realm-holds-raises-its-necromancers-a-level-up-to-nine.md))
  by how many it holds: "Barrows held (2)";
- Neutral's Guilds as "Guilds"; Good's Fellowship of the Table and its vows by their names ("Vow of the Lore").

The line a cast writes about what his realm's alignment added counts all of them and names each: "+3 from Undead
alignment and Barrows held (2)". No level changes: only the names do.

Example: Mother Sable of Grimholt (Undead) has trained Necromancy 1, and Grimholt holds two barrows. Her Necromancy
reads 4: "+1 Undead alignment" and "+2 Barrows held (2)". Before, it read "+3 Undead alignment".
