# R-531: A realm sees the Terror on the provinces it holds, and whose it is once met

- **Decided:** 2026-12-26, a maintainer
- **Status:** Confirmed
- **Source:** The batch "Blight, Terror and the heroes" (26 December 2026), item 18: does a realm see the Terror on its own provinces? Answer: yes: the map marks the province with a small skull and the number of stacks; the popup and the Your Provinces list give the stacks, whose Terror it is (only if that realm is met), and when each stack fades; the Evil realm's map also marks the provinces its Terror grips.
- **Enforced by:** [`a-realm-sees-the-terror-on-its-own-provinces-whose-only-once-met-and-when-each-stack-fades`](../../tests/unit/a-realm-sees-the-terror-on-its-own-provinces-whose-only-once-met-and-when-each-stack-fades.test.ts), [`the-player-portals-map-hero-order-and-icons-on-the-values-handed-them`](../../tests/page/the-player-portals-map-hero-order-and-icons-on-the-values-handed-them.test.ts), [`the-player-pages-map-symbols-and-move-notice-on-the-values-handed-them`](../../tests/unit/the-player-pages-map-symbols-and-move-notice-on-the-values-handed-them.test.ts), [`an-evil-realms-report-reads-the-terror-gripping-each-province`](../../tests/unit/an-evil-realms-report-reads-the-terror-gripping-each-province.test.ts)

Every realm sees the Terror on the provinces it holds. Its map marks such a province with a small skull for
each stack, in the colour of the realm whose Terror it is, red if not met ([R-551](R-551-an-evil-realm-sees-another-evil-realms-terror-only-where-it-sees-the-province-in-skulls-of-that-realms-colour.md)). The province's popup and its entry in the Your Provinces list give the share its defenders lose and the
number of stacks, but not when each stack fades, which only the realm whose Terror it is knows
([R-572](R-572-only-the-realm-whose-terror-it-is-knows-when-it-fades.md)). They name the realm whose
Terror it is only if the holder has met that realm; if not, they say it is a realm it has not met.

A realm that is not Evil sees no Terror on a province it does not hold, and no other realm sees the Terror on its
provinces. An Evil realm sees more: its own Terror everywhere, and another Evil realm's where it sees the province
([R-551](R-551-an-evil-realm-sees-another-evil-realms-terror-only-where-it-sees-the-province-in-skulls-of-that-realms-colour.md)), with the same mark.

This changes R-102 and
[R-316](R-316-the-realm-that-pays-the-tribute-of-fear-is-told-which-of-its-provinces-pay.md) (the holder learned the
provinces from the tribute's line only, and never the stacks).

**Note:** changed by [R-572](R-572-only-the-realm-whose-terror-it-is-knows-when-it-fades.md) (30 December 2026): until
then the holder was also told when each stack fades.

Example: Grimholt (Evil) wins beside Brackmoor, a province of Fernwick's, in turns 4 and 6. Fernwick has not met
Grimholt. Its map shows two red skulls on Brackmoor, and the entry reads: "Terror 20% — 2 stacks of a realm you
have not met". Once Fernwick meets Grimholt, the entry
names Grimholt. Esterhold, which holds none of that land, sees nothing of it.
