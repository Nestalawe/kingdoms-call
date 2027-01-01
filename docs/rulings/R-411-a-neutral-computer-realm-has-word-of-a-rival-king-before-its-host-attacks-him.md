# R-411: A Neutral computer realm has word of a rival king before its host attacks him

- **Decided:** 2026-12-17, a maintainer
- **Status:** Confirmed
- **Source:** Questions 361 to 363 (B-50k, 17 December 2026): With no word of a rival king, does the host wait a turn for it? Where the Broker can't reach him, what then? And when word shows he is the stronger? Answer: option 1 for each. And, 1 January 2027: may its admiral go to spy when no other lone hero can? Answer: yes, one who leads no ships (option 1).
- **Enforced by:** [`a-neutral-computer-realm-has-word-of-a-rival-king-before-its-host-attacks-him`](../../tests/unit/a-neutral-computer-realm-has-word-of-a-rival-king-before-its-host-attacks-him.test.ts)

A Neutral computer realm attacks a king at war with it only once it has word of him: his province was spied, by its Broker
or by a hero, in the turn before. While it has none and a host of its own could reach him:

- its king buys word from that province by the Broker, before any other signature order, and the host waits on Defend;
- where the Broker can't reach (land the realm has neither visited nor explored, too little gold, or no king to give the
  order), a lone hero who can get there this turn goes to spy: the best spy, the nearest of two as good. Its admiral goes
  only if he leads no ships and no other lone hero can get there, whatever their Spy levels. The host waits;
- where no lone hero can get there either, the host attacks as any computer realm's does.

With word, the host attacks if it is strong enough. If it is not, it Defends: where it stands on its own land, else on the
nearest land of its own. A king who stands on the realm's own land is attacked without word.

Only the computer realm's choice changes, not the Broker's order or the Spy's.

Example: King Oswin of the Good realm stands at the Ford with a host. Neutral Brackmoor's king buys word from the Ford, and
Lady Wren's eight companies Defend next door. Word says Oswin leads three companies: the turn after, she attacks.

In the maintainer's words: "Go, as recommended"
