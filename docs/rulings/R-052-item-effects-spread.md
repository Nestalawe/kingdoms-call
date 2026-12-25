# R-052: Nearby lairs do not repeat an item's effect

- **Decided:** 2026-09-26, a maintainer
- **Status:** Confirmed
- **Source:** Recorded in PR #84 (P0-12), from before the game moved to this repository; PR #76 item 5 (2026-10-13)
- **Enforced by:** [`no-two-lairs-near-each-other-hold-an-item-with-the-same-effect-on-any-map-size`](../../tests/simulation/no-two-lairs-near-each-other-hold-an-item-with-the-same-effect-on-any-map-size.test.ts), [`the-gm-pages-own-lair-names-item-effects-province-units-and-neutral-armies-keep-their-rules`](../../tests/page/the-gm-pages-own-lair-names-item-effects-province-units-and-neutral-armies-keep-their-rules.test.ts)

Two items count as the same when they do the same thing, whatever their name, slot or tier. When a world is stocked, no province holds two items with the same effect, and lairs within 3 provinces of each other get different effects while the treasury has anything else to give.

**Note:** 25 December 2026: for two lairs side by side, a Weak item of another kind counts as something else to give
([R-511](R-511-lairs-side-by-side-differ-while-any-weak-item-is-left.md)).
