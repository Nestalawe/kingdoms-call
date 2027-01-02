# R-584: Of a computer realm's commanders, only its one lair hero may duel a wild province's chieftain

- **Decided:** 2027-01-01, a maintainer
- **Status:** Confirmed
- **Source:** Question (B-68, 1 January 2027): May a computer king or lair hero duel a wild province's chieftain where his realm's forecast favours him? Answer: option 3, the realm's one lair hero only, under the guard already set for duels.
- **Enforced by:** [`a-computer-realms-one-lair-hero-may-duel-the-chieftain-his-march-ends-on`](../../tests/unit/a-computer-realms-one-lair-hero-may-duel-the-chieftain-his-march-ends-on.test.ts), [`pre-battle-duels`](../../tests/unit/pre-battle-duels.test.ts)

A computer realm's commander fights no duel with a wild province's chieftain. He issues no challenge and refuses the
chieftain's, and his host takes the usual 20% loss of heart for a refusal. The chieftain so lives on as a wanderer
after the battle, and there are more heroes in the world to hire (a maintainer, 28 September 2026). A hero held to a
stance by a vow's bond (the Vow of the Banner) keeps that stance. Players choose for themselves.

One commander of each computer realm is the exception: its lair hero, the hero it orders who has the most hit points
at full health (of equals its king, then the lowest id). Once the realm's plans are written, he judges the duel that
the chieftain of the wild province his march ends in would bring:

1. He must lead companies, and his realm's view must show the chieftain there.
2. The realm forecasts the duel as it forecasts any other. He answers a challenge from 60% to win (a hero who is no
   king from 50%) and rides out himself from 65%, at four fifths of his hit points or more. A king duels only where
   the forecast gives him 1 chance in 10 or less of falling.
3. Enemy generals his realm sees near him are judged in the same reckoning: the worst forecast of them all decides.
4. Where he duels, his plan carries a mark (`_botDuelsAChieftain`) and the battle keeps the stance his realm chose.
   A stance of Refuse never carries the mark, and the mark is judged anew each turn.

The realm judges the chieftain by what its own view shows of him (R-043): his skills where its spies or its visits
told them. Where the view shows no details, it judges him as a fresh chieftain, as a seasoned player knows one from
play: 15 hit points, Melee 2, Archery 1. It never reads the chieftain's hidden record. The three numbers are weights of
the bots' version (`theHitPointsTheBotsAssumeOfAFreshChieftain`, `theMeleeTheBotsAssumeOfAFreshChieftain`,
`theArcheryTheBotsAssumeOfAFreshChieftain`).

Example: King Osric of a computer realm, its strongest hero, marches on the wild province of Hollowmere, where the
chieftain Brannoc leads two companies. Osric's realm has never spied on Brannoc, so it judges him as a fresh
chieftain and forecasts 8 duels in 10 won and 1 in 20 lost with the king slain. Osric rides out and challenges him.
Sir Aldous of the same realm, marching on another wild province, refuses its chieftain's challenge as before.

In the maintainer's words: "Option 3 for chieftain duels." On the fresh chieftain: "your recommendation is good for
the chieftains question".
