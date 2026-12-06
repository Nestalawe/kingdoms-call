# R-212: The Informant Network names any realm's hero but an ally's

- **Decided:** 2026-12-05, a maintainer
- **Status:** Decided, not built
- **Source:** KD-054 (asked in a session on 5 December, after #1018): the Informant Network's text says it finds an enemy's hero, and the turn takes any other realm's, allies included: which realms may it name? Answer: option 2, every realm's heroes may be named except an ally's; the maintainer's answer of 5 December.
- **Enforced by:** no test yet

Each turn the Informant Network names one hero, not a king, that the realm can't see, of any realm it isn't allied
with: a realm at war with it, a realm at peace, or one it has never met. An ally's heroes are never named. The
discovery's text says so. Example: Lady Wren's realm holds the Informant Network and is allied with Tarn. Tarn's
captain Bresk marches out of her sight; her informants never name him, but may name a hero of Duskmarch, with whom she
is at peace.

**Note:** Decided, not yet built. Left: the new turn's informants (`doARealmsDiscoveriesNameAnUnseenCaptain`'s caller)
pass over an ally's heroes; the discovery's text says "another realm's hero, not an ally's"; P1-08k5b's case that names
an allied captain changes to say he isn't named; a unit case first, and its balance report.
