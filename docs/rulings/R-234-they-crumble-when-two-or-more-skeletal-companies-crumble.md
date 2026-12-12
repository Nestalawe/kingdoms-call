# R-234: "They crumble" when two or more skeletal companies crumble

- **Decided:** 2026-12-05, a maintainer
- **Status:** Confirmed
- **Source:** A known defect found in P1-08k3 (asked in a session on 5 December, after #1018): the line about skeletal companies crumbling says "It crumbles" or "They crumble" by how many hosts lost their dead, not by how many companies: which? Answer: option 1, "They crumble" whenever two or more companies crumble; the maintainer's answer of 5 December.
- **Enforced by:** [`after-the-phases-called-directly`](../../tests/unit/after-the-phases-called-directly.test.ts), [`after-the-phases-in-a-whole-turn`](../../tests/scenario/after-the-phases-in-a-whole-turn.test.ts)

The line that tells of skeletal companies crumbling to dust says "It crumbles" for one company and "They crumble"
for two or more, counted by companies, not by the heroes and garrisons that lost them. Example: Sir Aldric, a made-up
hero with no Necromancy, leads two skeletal companies; his realm reads "… 2 skeletal units under Sir Aldric … They
crumble to dust". Today it reads "It crumbles".

**Note:** Built by B-09g.
