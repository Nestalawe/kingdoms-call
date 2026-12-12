# R-315: The Tribute of Fear is paid by the province's holder, or from nowhere if no realm holds it

- **Decided:** 2026-12-11, a maintainer
- **Status:** Confirmed
- **Source:** Question 262 (B-09f's plan, 11 December 2026): where does the Tribute of Fear's gold come from? Answer: from the realm that holds the province; a province no realm holds pays the Evil realm from nowhere. Asked again on 12 December 2026: does the Evil realm gain the gold when the holder's treasury is empty? Answer: yes.
- **Enforced by:** [`an-evil-realm-takes-a-tribute-of-fear-from-each-province-under-its-terror`](../../tests/unit/an-evil-realm-takes-a-tribute-of-fear-from-each-province-under-its-terror.test.ts)

Each Early Winter, after every realm has collected its taxes, each province an Evil realm's Terror grips that it doesn't
hold pays it 1g. A province another realm holds costs its holder 1g, never below 0; the Evil realm gains the 1g even
when that treasury is empty. A province no realm holds gives the Evil realm 1g from nowhere. The Evil realm's report
counts next turn's tribute in its tax income.
Example: Grimholt's Terror grips two of Fernwick's provinces and one wild province. Grimholt gains 3g; Fernwick pays
2g, or 1g if it has only 1g left.

In the maintainer's words: "the player who owns the province if it is owned by a player. If the province is neutral
the Evil players just gains the gold"; and "yes the Evil realm should still get 1g even if the province owner's
treasury is empty".
