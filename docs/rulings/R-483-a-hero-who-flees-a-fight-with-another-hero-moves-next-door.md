# R-483: A hero who flees a fight with another hero moves next door

- **Decided:** 2026-12-21, a maintainer
- **Status:** Confirmed
- **Source:** Questions 409, 410, 411 and 413: a hero who flees a fight with another hero should move to a random adjacent province, one his realm controls if there is one; which fights, do his companies go, which neighbour, and what of his later orders? Answer: option 1 to each.
- **Enforced by:** [`a-hero-who-flees-a-fight-with-another-hero-runs-to-a-neighbouring-province`](../../tests/unit/a-hero-who-flees-a-fight-with-another-hero-runs-to-a-neighbouring-province.test.ts)

A hero who breaks away from a fight with another hero outside an army battle moves at once to a neighbouring
province. The fights are the Encounter and the chase, an ambush laid from Defend, a caught thief's brawl and a Charm
turned to blows. In the duel before an army battle he stays to lead his host, as before.

- **His companies go with him**, as a beaten host retreats.
- **Where to:** a province his own realm holds, chosen at random; if none, an ally's, at random; if none, any land he
  can enter, at random; if none, he stays. A hero of no realm takes any land neighbour he can enter. He never runs onto
  flooded ground ([R-084](R-084-retreats-onto-dry-ground.md)) or the sea, and, leading companies, never across a
  neutral realm's border or where a neutral realm's host stands. A hero at sea stays.
- **The die** picks from the neighbours in map order.
- **His later orders this turn** run from where he now stands: a Move re-routes as a pushed-back host's does. The
  flight costs no movement.
- **Who is told:** his own realm reads where he went. His foe's realm reads only that he broke away.

Example: Sir Aldric, caught by a hunter in Marrow Fen, breaks away. His realm holds none of Marrow Fen's neighbours
and his ally holds Highmoor, so he rides to Highmoor with his 30 riders. He had ordered a march to the coast next
phase; he marches from Highmoor instead.

A hero who begs for his life and is spared moves the same way: [R-484](R-484-a-spared-hero-moves-next-door-first-then-goes-home.md).

In the maintainer's words: "if a hero flees a combat with another hero, they should move to a random adjacent
province, one that their realm controls if there is one"

**Note:** His later orders this turn no longer run from where he now stands: he goes to ground, and they are
lost ([R-533](R-533-a-hero-who-flees-a-fight-with-another-hero-goes-to-ground-for-the-rest-of-the-turn.md)). The rest of this ruling stands.
