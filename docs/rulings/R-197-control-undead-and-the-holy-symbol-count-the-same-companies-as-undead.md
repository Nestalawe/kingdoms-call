# R-197: Control Undead and the Holy Symbol count the same companies as undead

- **Decided:** 2026-11-24, a maintainer
- **Status:** Confirmed
- **Source:** A maintainer's answer of 2026-11-24, in the scoping of Run 3 of T7 (B-06): one shared test of whether a company is undead (its race, its skeletal mark or its type), which Control Undead and the Holy Symbol both ask. Built in B-21.
- **Enforced by:** [`control-undead-and-the-holy-symbol-count-the-same-companies-as-undead`](../../tests/unit/control-undead-and-the-holy-symbol-count-the-same-companies-as-undead.test.ts), [`cast-spell-order-called-directly`](../../tests/unit/cast-spell-order-called-directly.test.ts), [`the-battle-spells-each-copy-casts-keep-their-values`](../../tests/unit/the-battle-spells-each-copy-casts-keep-their-values.test.ts)

A company is undead when any one of three things is true of it:
1. it is skeletal (risen dead: Skeletal Armies, Harvest the Field, Raise Wraiths, Death's Dominion, the Iron Throne,
   an Undead king's first company);
2. its race is the Undead race, the race every raising of the dead makes its companies of;
3. its kind names the dead (Skeleton, Bone, Wraith, Zombie, Ghoul, Lich or Undead in its name).

Control Undead and the Holy Symbol both ask this one test: in a battle between two heroes' hosts, in a hero's battle
against a province's guards, for the guards' commander's spell, when a commander's school picks which battle spell to
cast, and when Control Undead is cast on a hero to seize one of his companies. Example: the necromancer Lady Morwen
casts Control Undead at Sir Aldous's host, and the priest Brother Hale raises a Holy Symbol against the same host. A
company of the Undead race that is not marked skeletal is seized by the one and seared by the other; so is a company of
a kind called "Undead Host".

**Note:** Every undead company the seeded games meet is both skeletal and of the Undead race, and no kind of company in
the game names the dead, so there the spells count exactly the risen companies. A company with the race but not the
mark, or a kind's name but neither, is undead for both (a risen company that fled or was stranded before B-09g, now
a mercenary band, keeps its race and has lost its mark; since then such a company crumbles: R-215).

**Note (B-09g):** Harvest the Field is no more ([R-323](R-323-any-hero-with-necromancy-casts-skeletal-armies-and-it-alone-raises-the-dead.md)); the companies it raised before keep their mark and race.
