# R-515: Seas, and Creature and Monster land, are made with defenders and no chieftain

- **Decided:** 2026-12-26, a maintainer
- **Status:** Confirmed
- **Source:** The owner's batch of 26 December 2026, item 3: which unclaimed provinces are made with no local chieftain, are their defenders made stronger for it, what does a realm see of them, and where does Garreth start? Answers: seas and land of Creatures or Monsters have none, a people's land keeps its chieftain; the defenders are not strengthened, though they are easier to beat with no commander; nothing more is shown of them (R-477 stays as built); Garreth starts as a local chieftain in a land province like any other chieftain.
- **Enforced by:** [`seas-and-creature-and-monster-land-are-made-with-defenders-and-no-chieftain`](../../tests/unit/seas-and-creature-and-monster-land-are-made-with-defenders-and-no-chieftain.test.ts), [`routes-and-distances`](../../tests/unit/routes-and-distances.test.ts), [`a-realms-report-knows-of-defenders-with-no-commander-only-where-it-has-been`](../../tests/unit/a-realms-report-knows-of-defenders-with-no-commander-only-where-it-has-been.test.ts), [`the-order-forms-forecasts-on-the-orders-handed-them`](../../tests/unit/the-order-forms-forecasts-on-the-orders-handed-them.test.ts), [`the-rulebook-and-the-creed-texts-say-what-the-engine-does-by-the-maintainers-answers`](../../tests/static/the-rulebook-and-the-creed-texts-say-what-the-engine-does-by-the-maintainers-answers.test.ts)

When a world is made, a sea with defenders and a land province of Creatures or Monsters gets its defenders as before,
but no local chieftain to lead them. An unclaimed land province of a people (Human, Elven, Dwarven, Orcish) keeps its
chieftain. So a new world holds fewer heroes to hire, charm or fight.

- **The defenders fight.** A host that enters such a province fights its defenders, and takes the province only when
  the last of them is beaten. They fight with no commander: no duel before the battle, no Tactical, no spells. They
  are not made stronger for it.
- **A far march goes round them**, as it goes round a chieftain's host, when a route as short avoids them. The order
  form's forecast does the same for a province the realm has visited.
- **Sight stays as built** ([R-477](R-477-a-local-chieftain-leading-a-host-next-to-your-land-is-seen-with-his-hosts-rough-size.md)):
  a realm sees heroes leading hosts next to its land, never the units garrisoned in a province. So these defenders
  are not seen from the border; a realm learns of them when a hero of its own goes there, or by a Spy.
- **Garreth the Independent** is a chieftain like any other, so he starts in a land province of a people.

A running game keeps its world, and its chieftains.

Example: Grimfen, a jungle of Cave Trolls beside your capital, shows no chieftain and no host on your map. Your king
marches in with four companies and fights its three companies of Trolls; when the last falls, Grimfen is yours.

In the maintainer's words: "sea provinces and land Creature and land Monster provinces should still start with neutral
units as defenders in their garrisons, but they should not be lead by local chieftain heroes. I want less heroes
available in the game"
