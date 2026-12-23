# R-471: A Good realm and its ally defend each other's land, at the full reach

- **Decided:** 2026-12-20, a maintainer
- **Status:** Confirmed
- **Source:** Building PR #1112's batch "Good alignment", 20 December 2026, question 390: how far does a Good host on Defend ride to a host raised or summoned in place? Answer: option 1, as recommended: as far as it rides to a march-in, in its own land and its ally's. Replaces [R-277](R-277-a-good-realm-and-its-ally-defend-each-others-land.md).
- **Enforced by:** [`a-good-host-defends-its-allys-province-riding-out-on-defend-and-joining-its-battle`](../../tests/scenario/a-good-host-defends-its-allys-province-riding-out-on-defend-and-joining-its-battle.test.ts), [`defend-watches`](../../tests/unit/defend-watches.test.ts), [`stalled-battles-unit-gain-and-war-fronts`](../../tests/unit/stalled-battles-unit-gain-and-war-fronts.test.ts), [`the-balance-matrix-counts-each-alignment-abilitys-use-by-its-key`](../../tests/unit/the-balance-matrix-counts-each-alignment-abilitys-use-by-its-key.test.ts)

A host of a Good realm on the Defend order answers an attack on a province of a realm allied with it as it answers one
on its own, when the attacker is at war with both: it rides out as far as 2 provinces away, as the march of
[R-470](R-470-a-good-host-on-defend-rides-out-up-to-two-provinces-to-a-host-marching-in-or-raised-in-place.md), to a
column marching in, and to a host raised, summoned or standing there. A host standing in a province fights in its
defence when a realm at war with both attacks it, if it is the owner's or the host of an ally where the pair includes a
Good realm: a Good host in its ally's province, or the ally's host in the Good realm's. The owner's commander leads the
defence; with no host of the owner there, the ally's host is the defender. The battle's lines go to the attacker, the
owner and each realm that fights in the defence. An ally's host on Defend never rides out to the Good realm's land
(unless its realm is Good too), and allies neither of which is Good don't fight in each other's defence. A hero hidden
by Invisibility stays unnamed in the lines the ally reads. Example: Sir Aldric of a Good realm keeps watch at Highmoor;
Lord Morvane, at war with Aldric's realm and with its ally King Bram, raises a host in Bram's Fernwick, two provinces
away. Aldric rides there and gives battle, and Bram reads the battle in his report.

In the maintainer's words: "Go as recommended"
