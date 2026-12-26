# R-309: Terror lasts until something removes it

- **Decided:** 2026-12-11, a maintainer
- **Status:** Superseded
- **Source:** Question 257 (B-09f's plan, 11 December 2026): is Terror still spent by the battle it weakens? Answer: no: Terror lasts until something removes it, and it does not fade.
- **Enforced by:** [`terror-lasts-weakens-only-its-realms-attacks-and-goes-when-its-province-changes-hands`](../../tests/unit/terror-lasts-weakens-only-its-realms-attacks-and-goes-when-its-province-changes-hands.test.ts), [`the-marks-on-a-province-each-read-laid-lifted-and-faded`](../../tests/unit/the-marks-on-a-province-each-read-laid-lifted-and-faded.test.ts)

Superseded by [R-530](R-530-each-stack-of-terror-lasts-three-turns-and-a-fourth-replaces-the-oldest.md) on 2026-12-26: a battle
still does not spend Terror, but each stack now fades after three turns. Its text below is the old rule.

A battle no longer spends the Terror it weakens. It lasts until the province changes hands (R-307) or a Vow of Mercy
lifts it, and it never fades with the turns. Each stack weakens the province's defenders by 10% only when the attacker
is the Terror's own realm or its ally; any other attacker fights them at full strength. Example: Grimholt's host
attacks terrorised Brackmoor twice in one turn and is beaten back; both battles find Brackmoor's defenders weakened.

In the maintainer's words: "Yes, terror lasts until it is removed for some reason, and does not decay"
