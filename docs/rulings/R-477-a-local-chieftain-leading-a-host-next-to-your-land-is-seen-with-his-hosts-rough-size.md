# R-477: A local chieftain leading a host next to your land is seen, with his host's rough size

- **Decided:** 2026-12-21, a maintainer
- **Status:** Confirmed
- **Source:** Question 399: what does a realm see of a chieftain leading a host next to its land? Answer: option 1, his name and his host's rough size, as R-259 gives for another realm's hero. Question 400: can a chieftain's host still slip by unseen at the border, as a lone chieftain can? Answer: option 1, no: a host can't hide. Question 401: seas too? Answer: option 1, yes, every neighbouring province, land or sea.
- **Enforced by:** [`a-local-chieftain-leading-a-host-next-to-your-land-is-seen-with-his-hosts-rough-size`](../../tests/unit/a-local-chieftain-leading-a-host-next-to-your-land-is-seen-with-his-hosts-rough-size.test.ts), [`the-rulebooks-say-another-realms-hero-leading-armies-next-to-your-land-is-seen`](../../tests/static/the-rulebooks-say-another-realms-hero-leading-armies-next-to-your-land-is-seen.test.ts), [`the-player-portals-report-screen-on-the-values-handed-it`](../../tests/page/the-player-portals-report-screen-on-the-values-handed-it.test.ts)

It widens [R-259](R-259-another-realms-hero-leading-armies-next-to-your-land-is-seen-with-his-hosts-rough-size.md)
to the local chieftains. Every realm sees a local chieftain who leads companies in a province next to one it holds, on
land or at sea, as it sees another realm's hero there: on its map, in its report's Local Chieftains and in what the
computer realms read (R-043), with his name and the rough size of his host in R-259's five bands. Nothing more: no race,
creed, temper or fame, unless the realm sees him another way too (a hero of its own beside him, a Spy on the province,
the province next to one it spied), when he shows as he always has. His chance to slip by unseen (5% a Spy level, at
most 25%) doesn't hide him while he leads a host there. A chieftain with no companies isn't seen this way, nor a
wandering hero, nor the defenders of a province with no chieftain to lead them. As with R-259, this sight puts him
neither among the heroes a Clairvoyance can watch nor among those an Encounter order can name.

**Note:** since [R-521](R-521-seas-and-creature-and-monster-land-are-made-with-defenders-and-no-chieftain.md) (26
December 2026) a new world's seas and its Creature and Monster land are made with defenders and no chieftain, so
by this rule those defenders are not seen from the border (a maintainer's answer of 26 December 2026: show nothing).

Example: next to your Fernmoor you see Chieftain Oskar in Bramblevale with a large host; in a world made before
R-521, the guard of the Grey Sound shows as a small escort from your coast.

In the maintainer's words: "realms should also be able to see forces led by Local Chieftains in provinces adjacent to
provinces they control, just as they see forces led by other realms' heroes"
