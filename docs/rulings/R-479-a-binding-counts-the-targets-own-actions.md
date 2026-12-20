# R-479: A binding counts the target's own actions

- **Decided:** 2026-12-21, a maintainer
- **Status:** Confirmed
- **Source:** Question 405: a one-round Spiritwrack on a faster foe does nothing: fix it here? Answer: 1, fix it here: the binding counts the target's own actions, so a one-round wrack always stops his next action.
- **Enforced by:** [`spiritwrack-holds-a-spell-for-later`](../../tests/unit/spiritwrack-holds-a-spell-for-later.test.ts), [`the-hit-and-round-lines-no-matrix-game-reaches-keep-their-values`](../../tests/unit/the-hit-and-round-lines-no-matrix-game-reaches-keep-their-values.test.ts), [`the-spell-texts-say-what-personal-combat-does`](../../tests/static/the-spell-texts-say-what-personal-combat-does.test.ts)

Spiritwrack's rounds count the target's own actions, not the starts of the fight's rounds. Each action he takes while
bound spends one round of the binding and one of his halved melee, so a 1-round wrack always takes his next action,
however fast he is. A turn lost to a stun is no action of his, so it spends nothing. A Powerful or Legendary guardian
rolls to tear free after each bound action that leaves him still bound, so before each bound action after the first
(R-113's 25% and 40%).

The answer was about Spiritwrack, so this rule is Spiritwrack's alone. The Scroll of Silence, the Scroll of the Stilled
Tongue and the Bell of Quiet Hours still count the rounds' starts, as before.

Example: a quick wolf-guardian acts before the mage in round 1, then the mage wracks him for 1 round. Before, the
binding ended as round 2 began and the wolf howled at once. Now the wolf's next action, in round 2, is a bite at half
strength, and his howl waits until round 3 (R-478).

In the maintainer's words: "Go as recommended"
