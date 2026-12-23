# R-476: A Good realm and its ally are told what binds their alliance

- **Decided:** 2026-12-20, a maintainer
- **Status:** Confirmed
- **Source:** Building PR #1112's batch "Good alignment", 20 December 2026, questions 397 and 398: when is a Good realm's ally told the alliance's benefits, and who is told what? Answers: option 1 to both, as recommended: a line the turn the alliance is sealed and a note on the Diplomacy card each turn it stands; both realms are told, and the words list the four ally bonds and the just war.
- **Enforced by:** [`diplomacy-and-victory-called-directly`](../../tests/unit/diplomacy-and-victory-called-directly.test.ts), [`the-player-portals-diplomacy-card-tells-a-good-realms-ally-what-binds-them`](../../tests/page/the-player-portals-diplomacy-card-tells-a-good-realms-ally-what-binds-them.test.ts), [`the-portals-copy-of-a-good-alliances-bonds-gives-the-turns-answer-and-words`](../../tests/unit/the-portals-copy-of-a-good-alliances-bonds-gives-the-turns-answer-and-words.test.ts)

When two realms ally and either is Good, each is told, after the line that they are allied, what binds them: they
share their sight of a realm both are at war with and have met; the Good realm's hosts on Defend ride out to the
other's provinces under attack, as far as 2 provinces away; the hosts of either fight at ×1.25 in the defence of the
other's provinces; each earns gifts of friendship each allied turn; and the Good realm's hosts fight at ×1.25 against a
realm that declared war on either. The words name whose hosts ride out and fight the just war: the other realm's, the
reader's, or each of theirs when both are Good. The numbers come from the alignments' rows. The report's Diplomacy card
shows the same words under each such ally every turn the alliance stands. No other realm is told. Example: Fernholt
allies with Highmoor, a Good realm. Fernholt reads "Your alliance with Highmoor is bound by the Good creed: … the
hosts of Highmoor on Defend ride out to your provinces under attack …", and Highmoor reads the same of Fernholt, with
its own hosts riding out.

In the maintainer's words: "Go as recommended"
