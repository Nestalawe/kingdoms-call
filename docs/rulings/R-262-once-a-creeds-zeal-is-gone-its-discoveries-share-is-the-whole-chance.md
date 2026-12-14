# R-262: Once a creed's zeal is gone, its discoveries' share is the whole chance

- **Decided:** 2026-12-08, a maintainer
- **Status:** Confirmed
- **Source:** Building B-09b, 8 December 2026, question 211: once a creed's own chance of zeal is 0, does a discovery that adds to zeal still give its share? Answer: option 1, as recommended.
- **Enforced by:** [`the-rule-registry-holds-each-effect-once-in-the-order-of-its-stage`](../../tests/unit/the-rule-registry-holds-each-effect-once-in-the-order-of-its-stage.test.ts), [`the-sides-of-a-battle-between-heroes-in-the-lines-no-matrix-game-reaches`](../../tests/unit/the-sides-of-a-battle-between-heroes-in-the-lines-no-matrix-game-reaches.test.ts), [`a-neutral-realm-has-no-zeal-of-its-own`](../../tests/unit/a-neutral-realm-has-no-zeal-of-its-own.test.ts)

A Good realm's creed gives its armies no chance of zeal of its own: its chance is 0. Zeal itself stays a battle rule. A discovery that adds to zeal gives its share as the whole
chance. Example: Lady Wren's Good realm holds Righteous Fervour (+30% defending). Her garrison defending Ashford rolls
zeal 30 times in 100; her host attacking Thornmere never does.

The same holds for Divine's Sacred Oaths and Pagan's Blood Runes once those creeds' zeal goes (B-09d, B-09j). It
doesn't touch the Undead creed, which never rolls zeal, whatever its discoveries add
([R-213](R-213-an-undead-realm-never-rolls-zeal-and-war-chants-gives-it-none.md)).

In the maintainer's words: "Yes build with your recommended answers"

**Note:** Built for Divine in B-09d (item 1): the Divine creed's own chance is 0, so a Divine host with Sacred Oaths is
seized by zeal 15 times in 100, at ×1.3, and one without it never is.

Built for Evil in B-09f (item 1): the Evil creed's own chance is 0, so an Orcish Evil host with War Chants is seized
by zeal 15 times in 100 when it attacks, and an Evil host with no zeal discovery never is.

Built for Druidic in B-09i (item 1, [R-351](R-351-a-druidic-realms-creatures-need-their-druid-like-any-realms.md)): the
Druidic creed's own chance is 0, so a Druidic host is seized by zeal only as far as its discoveries add a chance.

Built for Pagan in B-09j (item 1): the Pagan creed's own chance is 0, so a Pagan host is seized by zeal only as far as
its discoveries add a chance (Blood Runes: 20 times in 100 in forest, jungle or mountain).

Built for Neutral in B-09k (item 1): the Neutral creed's own chance is 0, so an Orcish Neutral host with War Chants is
seized by zeal 15 times in 100 when it attacks, and a Neutral host with no zeal discovery never is. A realm of no creed,
and a creed no row holds, read the Neutral row, so they too roll only what their discoveries add.
