# R-290: Evil and Undead forces are the forces of an Evil or Undead realm

- **Decided:** 2026-12-11, a maintainer
- **Status:** Confirmed
- **Source:** Question 239 (B-09d's plan, 11 December 2026): Smite the Unholy acts against "Evil forces" and "Undead forces": are they known by the creed of the realm they serve, or by the companies themselves? Answer: option 1.
- **Enforced by:** [`a-divine-realms-hosts-in-battle-smite-the-unholy-hold-holy-ground-and-crusade`](../../tests/unit/a-divine-realms-hosts-in-battle-smite-the-unholy-hold-holy-ground-and-crusade.test.ts)

Smite the Unholy reads the creed of the opposing side's realm. A Divine host or garrison fights at ×1.5 against any
force of an Evil realm and at ×1.75 against any force of an Undead realm, whatever companies it holds. A neutral guard
serves no realm, so it has no creed and is never smitten; nor are skeletal companies of a realm of another creed.
Example: Esterhold's host meets an Undead realm's living knights and fights them at ×1.75; it meets a Pagan realm's
skeletons and fights them at its usual strength.

In the maintainers' words: "Go, as recommended"
