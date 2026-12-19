# R-294: A player signed out mid-load, or a portal that fails to start, is told in plain words

- **Decided:** 2026-12-11, a maintainer
- **Status:** Confirmed
- **Source:** Question (11 December 2026): what does a player see when signed out while their profile loads, and when the portal fails to start for an unknown reason? Answer: plain words, then sign-in.
- **Enforced by:** [`the-player-portals-sign-in-on-the-values-handed-them`](../../tests/page/the-player-portals-sign-in-on-the-values-handed-them.test.ts), [`the-player-portals-game-lists-save-and-submit-on-the-values-handed-them`](../../tests/page/the-player-portals-game-lists-save-and-submit-on-the-values-handed-them.test.ts)

A player signed out while the portal reads their profile (for example, signed out in another tab) goes back to the
sign-in screen with "You were signed out. Please sign in again." When the portal fails to start for a reason it
can't name, the player reads "The portal couldn't load. Please refresh." Neither shows technical text such as
"Cannot read properties of undefined".

**Note:** 22 December 2026, built. Only the plain words show; the technical cause goes to the browser's console
(a maintainer's answer of 22 December).
