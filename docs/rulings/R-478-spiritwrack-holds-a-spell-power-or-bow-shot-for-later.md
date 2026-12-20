# R-478: Spiritwrack holds a spell, power or bow shot for later

- **Decided:** 2026-12-21, a maintainer
- **Status:** Confirmed
- **Source:** Question 402: what does "paused" mean in a fight? Answer: 1, his plan stands still while he is bound. Question 403: which actions are paused? Answer: 1, spells, guardian powers and bow shots. Question 404: do the Scroll of Silence, the Scroll of the Stilled Tongue and the Bell of Quiet Hours pause too? Answer: 1, no, only Spiritwrack pauses.
- **Enforced by:** [`spiritwrack-holds-a-spell-for-later`](../../tests/unit/spiritwrack-holds-a-spell-for-later.test.ts), [`every-round-acts`](../../tests/unit/every-round-acts.test.ts), [`the-spell-texts-say-what-personal-combat-does`](../../tests/static/the-spell-texts-say-what-personal-combat-does.test.ts)

In a personal combat, a hero or guardian bound by Spiritwrack keeps his spells, powers and bow shots for later. While
he is bound, his plan stands still. Each bound turn he makes a plain attack at half strength, closing in first if he
must, and the step of his plan he reached for (a spell, a guardian's power or a bow shot) is not used up. Once free he
takes that very step, and the rest of his plan follows in order. A guardian's once-a-fight heal at the end of his plan
waits the same way. If the step he reaches while bound is anything else (a plain attack, a flight), he takes it as he
would. A spell that waits still rolls its chance to cast when he takes it, and counts toward the fight's limits then.
If the fight ends first, what waits is never used.

The parting shot and the snap shot are no steps of a plan: a bound archer looses neither, and nothing waits.

The Scroll of Silence, the Scroll of the Stilled Tongue and the Bell of Quiet Hours keep the rule as it was: a spell,
power or bow shot reached for while one binds the foe is lost, and he attacks instead.

This extends R-113 (Spiritwrack's rounds and the guardians' chance to tear free, which stand). It replaces the rule
that a spell, power or bow shot reached for under Spiritwrack becomes an ordinary attack and is gone (batch 2026-10-14
item 1, which had no ruling of its own).

Example: Morwen plans Fireball, Attack, Lightning, and is bound for 2 rounds. She attacks at half strength in rounds 1
and 2, casts Fireball in round 3, attacks in round 4 and casts Lightning in round 5. A guardian silenced by the Bell
of Quiet Hours loses his power; wracked by a mage, he keeps it for later.

In the maintainer's words: "If a hero or guardian is affected by spiritwrack, any spells or abilities that they would
have normally tried to cast or use during the duration of the spell should be 'paused' and used after the duration of
the spell. In this way, they do not lose the ability to use them."
