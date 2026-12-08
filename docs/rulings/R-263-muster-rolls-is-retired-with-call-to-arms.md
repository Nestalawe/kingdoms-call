# R-263: Muster Rolls is retired with Call to Arms

- **Decided:** 2026-12-08, a maintainer
- **Status:** Confirmed
- **Source:** Building B-09b, 8 December 2026, question 212: Muster Rolls (Good's discovery ag05: a Call to Arms raises an Average company 40% of the time) has nothing to act on once Call to Arms goes: what becomes of it? Answer: option 1, as recommended.
- **Enforced by:** [`muster-rolls-is-retired-no-realm-is-offered-it-and-one-holding-it-keeps-nothing`](../../tests/unit/muster-rolls-is-retired-no-realm-is-offered-it-and-one-holding-it-keeps-nothing.test.ts), [`order-dispatch-called-directly`](../../tests/unit/order-dispatch-called-directly.test.ts)

Call to Arms, the Good king's order to muster a free company, is no more. A Call to Arms still in orders sent before
the change is refused in plain words ("Call to Arms is no more."). Muster Rolls, the discovery that only made that
order's company better, is retired with it: no realm is offered it, and a realm that holds it keeps nothing in its
place. Its id, ag05, is never used again. Example: Lady Wren's realm found Muster Rolls last season; from the change on,
her list of discoveries no longer shows it, and her scholars can't find it again.

This replaces [R-173](R-173-the-call-to-arms-note-names-muster-rolls-chance.md).

In the maintainer's words: "Yes build with your recommended answers"
