# R-370: Every realm that knows a ritual site sees whether it is woken, and to whom it is sacred

- **Decided:** 2026-12-14, a maintainer
- **Status:** Confirmed
- **Source:** Question 321 (B-09j's plan, 14 December 2026): who sees that a ritual site is woken, and whose it is? Answer: option 1, every realm that knows the site.
- **Enforced by:** [`the-rite-of-awakening-wakes-a-ritual-site-sacred-to-its-realm-which-pays-it-every-turn`](../../tests/unit/the-rite-of-awakening-wakes-a-ritual-site-sacred-to-its-realm-which-pays-it-every-turn.test.ts)

A realm that knows a ritual site (it found it, or holds its province) sees on its map and province card whether the
site is woken, and the realm it is sacred to ("an unknown realm" until it has met that realm:
[R-046](R-046-unmet-realms-are-nameless.md)). A realm that doesn't know the site sees nothing of it.

Example: Brackmoor found the Blood Altar at Elder Howe. Its map reads "woken, sacred to Hollowmere's gods". Brackmoor
never found the Grey Ring's site, so it sees nothing there.

**Note:** since 2026-12-26 a realm knows a ritual site only by finding it: holding its province shows nothing ([R-532](R-532-barrows-and-ritual-sites-are-found-as-lairs-are-and-give-nothing-until-found.md)).

In the maintainer's words: "Go with all your recommendations".
