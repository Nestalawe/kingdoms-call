# R-588: A computer hero past the skill gate searches a Weak lair without asking a rumour first

- **Decided:** 2027-01-01, a maintainer
- **Status:** Confirmed
- **Source:** Question (B-68, 1 January 2027): May a computer hero at Melee or Archery 3 search a Weak lair with no rumour first, for about one more dead hero a game? Answer: yes.
- **Enforced by:** [`a-computer-hero-past-the-skill-gate-searches-a-weak-lair-without-asking-a-rumour-first`](../../tests/unit/a-computer-hero-past-the-skill-gate-searches-a-weak-lair-without-asking-a-rumour-first.test.ts)

A computer realm's hero asks a Hunting Rumour of a lair before he searches it, until the lair's grade is his own: he
has won two lairs of it. A rumour costs him a phase and his realm gold.

A hero at Melee 3 or Archery 3 or more (the skill gate, `theMeleeOrArcheryLevelBelowWhichAHeroIsNotSentHuntingAlone`)
has the Weak grade as his own from the start. He searches a Weak lair with no rumour, a king too. Every other rule of
his hunt stands: he rests first when hurt, and he asks a rumour of a Moderate, Powerful or Legendary lair until that
grade is his own.

The price is known and accepted. Measured alone over 120 seeded games, a game sees about one more dead hero (1.08,
among heroes of 15 to 24 hit points), 17 more games have a Moderate guardian beaten by turn 20, and the first
Legendary guardians fall (2 games by turn 30). Built with R-587 and measured together: that ruling gives the figures,
and the share of lair fights a hero dies in (8.0%, where it was 7.1%).

Example: King Osric of a computer realm, Melee 3, ends his march at Greywater with three phases to spare. His realm
knows a Weak lair there, the Den. He searches it at once and wins. Before this ruling he spent the first phase and
gold on a rumour of the Den, and did so for each Weak lair until he had won two.

In the maintainer's words, answering the numbered questions of 1 January 2027: "1:1 / 2:yes / 3:1 / 4:yes".
