# R-443: War may be declared on a realm that has conceded, and nothing else

- **Decided:** 2026-12-19, a maintainer
- **Status:** Confirmed
- **Source:** A known defect's row, put to a maintainer on 19 December 2026 with the batch's plan: does the turn take a declaration aimed at a realm that is out? Answer: a realm may declare war on a conceded realm at any time, to take its land; war only.
- **Enforced by:** [`diplomacy-and-victory-called-directly`](../../tests/unit/diplomacy-and-victory-called-directly.test.ts), [`before-the-first-phase-called-directly`](../../tests/unit/before-the-first-phase-called-directly.test.ts), [`the-player-pages-map-symbols-and-move-notice-on-the-values-handed-them`](../../tests/unit/the-player-pages-map-symbols-and-move-notice-on-the-values-handed-them.test.ts)

This changes [R-061](R-061-conceded-realms.md) in one point: a conceded realm is open to a declaration of war.

- **A realm that has conceded** can be declared war on at any time, by a realm that has met it, also as an Evil or
  Undead realm's war without warning. Its land can then be taken. No peace, alliance or Treat is made with it, and it
  declares nothing itself. A concession sent this turn counts.
- **A realm that is extinguished** (its king fallen and no land left) is closed to every declaration,
  until a hero of its own takes a province ([R-558](R-558-an-extinguished-realm-whose-hero-takes-a-province-is-back-in-the-game.md)).
- **The Diplomacy card** shows a conceded realm with Declare War (Break Alliance if the two are allied) and no Treat;
  a realm already at war with it sees a note only. An extinguished realm has no controls.
- A declaration the rule refuses is dropped without a line, as other dropped declarations are.
- The computer realms still declare nothing on a realm that is out.

Example: Thornwick concedes while holding six provinces. Vellmoor, at peace with it, declares war and marches in.

In the maintainer's words: "6: b - if a realm concedes, other realms may still want to go to war with it so they can conquer it provinces", and "Yes, war only"
