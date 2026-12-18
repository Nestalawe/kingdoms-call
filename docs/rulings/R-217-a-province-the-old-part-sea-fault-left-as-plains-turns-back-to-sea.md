# R-217: A province the old Part Sea fault left as "plains" turns back to sea

- **Decided:** 2026-12-05, a maintainer
- **Status:** Confirmed
- **Source:** A known defect's row (asked in a session on 5 December, after #1018): a running game may hold a province the old Part Sea fault left as "plains", a ground no table knows: map it to sea, to plain, or leave it? Answer: to sea, by the save's upgrade; the maintainer's answer of 5 December.
- **Enforced by:** [`a-province-the-old-part-sea-fault-left-as-plains-turns-back-to-sea-when-its-save-is-upgraded`](../../tests/unit/a-province-the-old-part-sea-fault-left-as-plains-turns-back-to-sea-when-its-save-is-upgraded.test.ts)

Before #859, a sea parted and then flooded in one turn could end the turn as "plains", a ground the game has no
rules for, where no fleet could sail again. When a game saved with such a province is next played, the save's
upgrade turns it back to sea, the ground the fault mostly struck. Example: in a made-up running game the Gull Narrows were parted and flooded in one turn in October and have
read "plains" since; on the first turn after the build, they are sea again and fleets sail them.

**Note:** Built on 19 December 2026 as the save's upgrade to version 5. Each realm's memory of the province turns back
too. Nobody is moved and no owner changes (a maintainer's answer of 19 December 2026): a host standing there stays
until it is ordered away, and a realm that took the province while it read "plains" still holds it.
