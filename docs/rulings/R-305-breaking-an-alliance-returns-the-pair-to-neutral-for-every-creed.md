# R-305: Breaking an alliance returns the pair to Neutral, for every creed

- **Decided:** 2026-12-11, a maintainer
- **Status:** Confirmed
- **Source:** Question 253 (B-09f's plan, 11 December 2026): does an Evil realm that breaks an alliance still go to war with its ally? Answer: no: breaking an alliance returns the two realms to Neutral, whichever realm breaks it.
- **Enforced by:** [`diplomacy-and-victory-called-directly`](../../tests/unit/diplomacy-and-victory-called-directly.test.ts), [`the-maps-relation-names-and-the-diplomacy-cards-buttons-on-each-state-word-for-word`](../../tests/unit/the-maps-relation-names-and-the-diplomacy-cards-buttons-on-each-state-word-for-word.test.ts), [`the-order-forms-forecasts-on-the-orders-handed-them`](../../tests/unit/the-order-forms-forecasts-on-the-orders-handed-them.test.ts), [`the-bots-diplomacy-concession-and-reckoning-call-read-the-world-as-the-last-turn-ended`](../../tests/unit/the-bots-diplomacy-concession-and-reckoning-call-read-the-world-as-the-last-turn-ended.test.ts)

A declaration of war on an ally breaks the alliance at the turn's end and leaves the pair Neutral, for every creed:
an Evil or Undead realm no longer goes straight to war. A second declaration, on a later turn, brings war. The
Diplomacy card's button reads "Break Alliance" for every realm. The builder's reading, confirmed: an Evil or Undead realm's war
without warning doesn't reach an ally either; its declaration on an ally only breaks the alliance, at the turn's end,
as any realm's, and the march's forecast and the computer realms read it so. Example: Grimholt declares war on its ally Esterhold; at the turn's end the two stand Neutral, and
Grimholt's war comes only with its next declaration.

In the maintainer's words: "Breaking an alliance for any realm pits the two realms back to being neutral toward each other"

The builder's reading was confirmed on 12 December 2026, in the maintainer's words: "I confirm your take on R-310 is correct and so are the other readings from your agent".

**Note:** It supersedes [R-044](R-044-breaking-an-alliance.md).
