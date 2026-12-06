# R-217: A province the old Part Sea fault left as "plains" turns back to sea

- **Decided:** 2026-12-05, a maintainer
- **Status:** Decided, not built
- **Source:** KD-514 (asked in a session on 5 December, after #1018): a running game may hold a province the old Part Sea fault left as "plains", a ground no table knows: map it to sea, to plain, or leave it? Answer: to sea, by the save's upgrade; the maintainer's answer of 5 December.
- **Enforced by:** no test yet

Before #859, a sea parted and then flooded in one turn could end the turn as "plains", a ground the game has no
rules for, where no fleet could sail again. When a game saved with such a province is next played, the save's
upgrade turns it back to sea, the ground the fault mostly struck. Its owner, its neighbours and what stands in it are
unchanged. Example: in a made-up running game the Gull Narrows were parted and flooded in one turn in October and have
read "plains" since; on the first turn after the build, they are sea again and fleets sail them.

**Note:** Decided, not yet built. Left: an upgrade step (`src/engine/saves/upgrade-a-saved-game-and-check-it.ts`)
maps a "plains" province to sea, with the save's schema and version as
[the trap](../traps.md#a-change-to-the-saves-shape-needs-its-version) asks; a unit case on an old save first.
