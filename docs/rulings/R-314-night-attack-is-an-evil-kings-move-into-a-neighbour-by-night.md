# R-314: Night Attack is an Evil king's Move into a neighbour, by night

- **Decided:** 2026-12-11, a maintainer; corrected 2026-12-12
- **Status:** Confirmed
- **Source:** Question 261 (B-09f's plan, 11 December 2026): how is Night Attack given, and whose Tactical counts half? Answer: an order only an Evil king gives, once a turn, like a Move with the night's effects added; corrected on 12 December: the enemy commander's Tactical is halved, not the king's.
- **Enforced by:** [`an-evil-kings-night-attack-silences-the-defenders-volley-and-halves-their-commanders-tactical`](../../tests/unit/an-evil-kings-night-attack-silences-the-defenders-volley-and-halves-their-commanders-tactical.test.ts), [`an-evil-kings-night-attack-leaves-the-hosts-on-defend-at-home`](../../tests/scenario/an-evil-kings-night-attack-leaves-the-hosts-on-defend-at-home.test.ts)

Night Attack is a king's order of an Evil realm, free and once a turn ([R-256](R-256-each-kind-of-kings-order-is-given-once-a-turn.md)):
a Move of the king's host into one neighbouring province. The battle it opens there is fought by night: the
defenders loose no volley before it, no host on Defend rides out to the province (Good's Shield of the Realm and an
ally's defence included), and the enemy's commander (a guard, or the hero leading a host there) counts his Tactical
at half, rounded down, wherever the battle reads it. The king's own Tactical counts whole. Everything else is as a
Move: a province at peace turns him back. A province that is not next to his is refused.

The builder's readings: the night lasts the phase of the strike (a battle that carries on in a later phase is fought
by day); the half is of the level the battle counts (companions and titles in it, a Curse after it), and also counts
when the defenders' pooled host chooses its commander; his Tactical masteries stay. A lone hero's ambush is no
ride-out, and still may spring.

**Note:** a Curse cast on the commander the night falls on weighs his Tactical at half when it picks the skill it withers ([R-319](R-319-a-curse-cast-by-night-weighs-the-halved-tactical.md)).

**Note:** every host of the king's realm attacking that province in that phase fights by night, not only the king's ([R-318](R-318-every-host-of-the-evil-realm-attacking-the-province-that-phase-fights-by-night.md)).

Example: King Varg strikes Fernwick's Brackmoor by night: its archers loose nothing, no host on Defend next door
rides out, and Sir Holt, holding Brackmoor with Tactical 4, commands at Tactical 2; Varg keeps his own.

In the maintainer's words: "Night Attack is an order only an Evil king can issue, and only once per turn. It is like a
Move order, but adds the Night Attack effects to the order"; and, on 12 December: "the Evil king's Tactical is not
halved, but any enemy general they fight against with the order will have their Tactical halved for any ensuing
battle from the Night Attack order"
