# R-533: A hero who flees a fight with another hero goes to ground for the rest of the turn

- **Decided:** 2026-12-26, a maintainer
- **Status:** Confirmed
- **Source:** The batch "Blight, Terror and the heroes" (26 December 2026), item 20: a hero who flees an encounter can be encountered again in the same turn. Answer: he moves next door, hides, does nothing in the rest of the turn's phases and cannot be encountered again that turn; hidden from every order aimed at a hero, even from the Hounds of God; his host can still be attacked by an army, he does not command it and takes no duel; his own order in that phase is lost too; he hides even with nowhere to run.
- **Enforced by:** [`a-hero-who-fled-a-fight-goes-to-ground-for-the-rest-of-the-turn`](../../tests/unit/a-hero-who-fled-a-fight-goes-to-ground-for-the-rest-of-the-turn.test.ts)

A hero who breaks away from a fight with another hero outside an army battle moves next door
([R-483](R-483-a-hero-who-flees-a-fight-with-another-hero-moves-next-door.md)) and then goes to ground until the
turn ends. He hides even when he finds no road out and stays where he fought.

- **His own orders are lost:** his order in the phase he fled in, if it has not resolved yet, and every later one
  this turn. His chase ends and he keeps no watch from Defend.
- **No order aimed at a hero finds him:** Encounter, a chase under way, an ambush laid from Defend, Challenge,
  Sniper's Mark, Spy, Steal, Assassinate and any hostile spell. Each is refused as it is when its mark is not there,
  and a spell refused this way costs no casting slot. The Hounds of God do not find him either
  ([R-542](R-542-a-crusading-divine-realms-heroes-have-10-points-more-to-catch-their-quarry-and-fight-at-melee-plus-1-in-holy-wrath.md)).
- **His host can still be attacked** by an army. He does not command it: another hero of his realm in the battle
  takes the command, whatever their skills; if there is none, a captain leads and the host fights with none of his
  skills, as a host whose commander fell does. He answers no duel before the battle and calls none, and no one is
  shamed.
- **He can still die** when his host is beaten, as any hero with a beaten host can.
- The next turn he acts as usual.

Example: Sir Aldric, caught by a hunter in Marrow Fen in phase 2, breaks away to Highmoor with his 30 riders. A second
hunter ordered to Encounter him in phase 3 finds no quarry. Aldric's march to the coast in phase 4 is lost. An enemy
column that marches into Highmoor in phase 5 fights his riders under their captain, without Aldric's Tactical.

**Builder's readings** (not in the answer; a maintainer may change them):

1. A hero who begs for his life and is spared
   ([R-484](R-484-a-spared-hero-moves-next-door-first-then-goes-home.md)) goes to ground in the same way until he goes
   home at the turn's end.
2. He is hidden from orders, not from sight: a realm that could see him before still sees him on its map and in its
   report.
3. Orders of his own realm aimed at him (a healing spell, a gift of gold or an item) still reach him.
4. The duel before an army battle is unchanged: its runner stays to lead his host and does not go to ground.

**Note:** a maintainer confirmed the four readings on 28 December 2026.
