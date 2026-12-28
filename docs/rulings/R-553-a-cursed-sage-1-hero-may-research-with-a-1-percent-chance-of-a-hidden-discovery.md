# R-553: A cursed Sage 1 hero may research, with a 1% chance of a hidden discovery

- **Decided:** 2026-12-28, a maintainer
- **Status:** Confirmed
- **Source:** Two known defects' rows, put to a maintainer on 28 December 2026: a Curse leaves a Sage 1 hero counting at Sage 0; may he still research? Answer: option (a), yes, as built.
- **Enforced by:** [`research-and-practice-orders-called-directly`](../../tests/unit/research-and-practice-orders-called-directly.test.ts)

Research asks for the Sage a hero has trained, and its chance reads the Sage he counts at. So a Sage 1 hero under a Curse
may research, and his skill gives him no chance of an ordinary discovery. What his titles and his realm's discoveries
add still counts. The chance of an unlooked-for discovery in a hidden field is never below 1%, for him too.

Example: Lady Wren, Sage 1, is cursed. Her Research order is accepted, with a 0% chance of an ordinary discovery and a
1% chance of a hidden one.

In the maintainer's words: "Accept all - go with your recommendations for those I haven't specifically answered and also go with your recommendations on your new questions"
