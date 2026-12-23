# R-446: Where a copy of a rule differs from the turn, the turn is the rule

- **Decided:** 2026-11-22 or before, a maintainer
- **Status:** Confirmed
- **Source:** Answers 96 and 97 of the maintainers, recorded only as the defects of 22 November 2026 cite them (#730):
  answer 96, "the engine is the rule"; answer 97, "the engine follows the book". The
  questions' own text and the maintainer's own words are not in this repository.
- **Enforced by:** [`realm-reports`](../../tests/unit/realm-reports.test.ts), [`what-each-realm-may-see-of-the-world`](../../tests/unit/what-each-realm-may-see-of-the-world.test.ts)

When a copy of a rule (the order form, the army card, the titles card, the report's forecasts, any view a realm reads)
gives another figure than the turn, the turn is right and the copy is the defect: the copy is made to read what the turn
reads (answer 96). The rulebooks follow the turn too ([R-134](R-134-the-gold-ledger-and-the-practice-note-follow-the-turn.md)
for the ledger, [R-167](R-167-the-spy-orders-odds-are-written-as-the-turn-gives-them.md) for the Spy's odds).

The exception is answer 97's: where the turn broke a rule the books give a player in plain words, the turn was changed
to follow the book. The cases it covered are built: a hero keeps the alignment part of his wage
([R-427](R-427-a-hero-keeps-the-alignment-part-of-his-wage-however-he-joined.md)), and the Reckoning's bloc is
fixed when the claim is made ([R-444](R-444-the-reckonings-bloc-is-fixed-when-the-claim-is-made.md)). Any new difference
between the turn and the books goes to the maintainers as a question; this ruling decides only the copies.

Example: the report forecasts 0g from the Cutpurse for Lady Wren's heir, and Early Winter pays him 2g. The forecast is
wrong, and is made to read the holders the turn pays.

**Note:** 21 December 2026, in PR #1101's batch "What a realm sees": the report and a realm's view read this turn's title
holders, as the turn does. A minor title no one holds this turn gives no one its perk: last turn's Swift no longer
shows his column a province faster.

**Note:** 22 December 2026, in PR #1103's batch "the order form and the report say what the turn does", the maintainer's
answers on four copies that can't read all the turn reads:
- The report's forecast of a title's gold stands: it reads this turn's holders, and only skill points an heir has
  not yet been given can change who holds a title at the next turn's start.
- The order form's Research odds quote the report's figure. Two bonuses the report can't know are left out: a
  discovery that counts in one field only, and the boost after a failed Research earlier the same turn.
- Spy on a hero beside a province the realm never saw reads "at least" the lower figure, since the form can't tell
  whether the land is on the coast: "at least 35%".
- The Encounter field shows a charmed hero's own lord's heroes greyed, with the reason, as it shows the heroes no
  one may hunt: Sir Brannoc, charmed from the Vale, sees Lady Wren of the Vale greyed out.
