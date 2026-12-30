# R-576: A realm that concedes leaves the world before any hero moves, and its land is neutral again

- **Decided:** 2026-12-30, a maintainer
- **Status:** Confirmed
- **Source:** The owner's twelve updates (30 December 2026), item 8: what becomes of a realm's land when it concedes, and when? Answer: every province turns neutral, at the start of the turn, before any march; an empty one gets no defenders.
- **Enforced by:** [`a-realm-that-conceded-leaves-the-world-its-land-neutral-and-its-heroes-and-units-serving-nobody`](../../tests/unit/a-realm-that-conceded-leaves-the-world-its-land-neutral-and-its-heroes-and-units-serving-nobody.test.ts), [`a-realm-that-concedes-leaves-the-world-before-any-hero-moves`](../../tests/scenario/a-realm-that-concedes-leaves-the-world-before-any-hero-moves.test.ts), [`diplomacy-and-victory-called-directly`](../../tests/unit/diplomacy-and-victory-called-directly.test.ts), [`before-the-first-phase-called-directly`](../../tests/unit/before-the-first-phase-called-directly.test.ts)

A realm that concedes leaves the world in that turn, once every realm's orders are in and before any hero moves.

- **Its land:** every province it holds is neutral, its capital too. The units there stay as its defenders
  ([R-577](R-577-a-conceded-realms-heroes-become-chieftains-or-wanderers-and-its-units-defenders-or-mercenaries.md)). A province with no units gets none, so a neighbour can walk in that same turn.
- **Its marks:** its Terror and its holy ground there end. A Wonder there serves nobody.
- **Another realm's army already there** stays. It must beat the defenders to take the province.
  A host of a realm at war with it fights them from Spring, with no new order, or takes the province at once if there
  are none. A host of any other realm stands there in peace.
- **Its dealings:** its gold, its alliances and its crusades end. So do its wars and the crusades against it, and an Undead realm's bound souls go free, as when its king falls
  ([R-346](R-346-freed-souls-return-by-divine-grace-at-the-next-turns-start-as-if-just-fallen.md)).
- **No declaration:** a realm that is out, conceded or extinguished, is closed to every declaration, and makes none.
  This supersedes [R-443](R-443-war-may-be-declared-on-a-realm-that-has-conceded-and-nothing-else.md): its land is
  neutral, so no war is needed to take it.
- **The world is told** in one line that names no province. The realm is told what became of its own.

How such a game ends is as before ([R-061](R-061-conceded-realms.md)).

Example: Queen Maren of Thornwick concedes with this turn's orders. Before Spring, Thornwick's four provinces are neutral.
Three keep the companies garrisoned there. The fourth, Reedmere, had none, and Vellmoor's captain walks in that Spring.

**Note:** a maintainer confirmed on 30 December 2026 the readings on another realm's army already there, on its wars and the crusades
against it, on declarations, and on the souls an Undead realm bound.

In the maintainer's words: "any provinces still controlled by a realm when the player concedes should turn back into a
neutral province."
