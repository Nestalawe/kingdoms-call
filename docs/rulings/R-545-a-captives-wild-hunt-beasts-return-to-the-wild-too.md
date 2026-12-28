# R-545: A captive's Wild Hunt beasts return to the wild too

- **Decided:** 2026-12-28, a maintainer
- **Status:** Confirmed
- **Source:** A known defect's row, put to a maintainer on 28 December 2026: when the hero who bound beasts by the Wild Hunt is taken captive, what becomes of them? Answer: option (a), they return to the wild at once.
- **Enforced by:** [`ransom-a-neutral-hero-takes-the-hero-he-strikes-down-captive-instead-of-slaying-him`](../../tests/unit/ransom-a-neutral-hero-takes-the-hero-he-strikes-down-captive-instead-of-slaying-him.test.ts), [`fallen-commander-host`](../../tests/unit/fallen-commander-host.test.ts), [`phase-stages-called-directly`](../../tests/unit/phase-stages-called-directly.test.ts)

When a hero who bound beasts by the Wild Hunt is taken captive, his beasts return to the wild at once, as they do when he
falls or flees ([R-440](R-440-the-wild-hunts-beasts-return-to-the-wild-when-the-hero-who-bound-them-falls-or-flees.md)).
They go home with no host, join no garrison and become no mercenary band. The rest of his host falls back as before.

A slain hero's beasts go at once too, by R-440, even where his host fights on without him in a contested province.

Example: Tamsin binds two packs of Dire Wolves and is captured in Thornwick. The wolves slip back into the wild; her
spearmen fall back to the nearest province of her realm.

In the maintainer's words: "Accept all - go with your recommendations for those I haven't specifically answered and also go with your recommendations on your new questions"
