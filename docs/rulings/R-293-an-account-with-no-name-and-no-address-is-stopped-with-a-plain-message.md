# R-293: An account with no name and no address is stopped with a plain message

- **Decided:** 2026-12-11, a maintainer
- **Status:** Confirmed
- **Source:** Question (11 December 2026): a player signs in with neither a display name nor an email address; what happens? Answer: stop with a plain message.
- **Enforced by:** [`the-player-portals-sign-in-on-the-values-handed-them`](../../tests/page/the-player-portals-sign-in-on-the-values-handed-them.test.ts)

The player portal shows a player by their display name, or by the first part of their email address. An account
with neither should be impossible. If one signs in, the portal stops there and says so in plain words: "Your account
has no name or email address: ask the GM." It never stops with a script error, and it doesn't make up a name.

**Note:** 22 December 2026, built: the sign-in screen shows the message, and sign-in stops there.

In the maintainer's words: "this should be impossible"
