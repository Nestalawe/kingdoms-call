# R-547: In a chase's battle, a quarry's friends who have fought that phase stand aside

- **Decided:** 2026-12-28, a maintainer
- **Status:** Confirmed
- **Source:** A known defect's row, put to a maintainer on 28 December 2026: a chase ends in a battle, and heroes of the quarry's realm in the province have already fought a battle in that phase; is the chase held over, do they stand aside, or do they fight again? Answer: option (b), they stand aside.
- **Enforced by:** [`pursuits-and-the-catch-roll`](../../tests/unit/pursuits-and-the-catch-roll.test.ts)

When a chase ends in an army battle, a hero of the quarry's realm in the province joins the quarry only if he has fought
no army battle in that phase. One who has fought stands aside with his host: he takes no part, and the battle's end
does nothing to him. The chase goes on without him. It is still held over when the quarry himself has fought
([R-083](R-083-chase-battle-conquers.md)).

This limits who joins a chase's battle. A hero who has fought may still be attacked again in the same phase, as before.

Example: Korg runs Sir Aldric down in Marrow Fen in phase 2. Bren, of Aldric's realm, stands there with a host, but has
already fought a battle in phase 2. Aldric faces Korg without Bren.

In the maintainer's words: "Accept all - go with your recommendations for those I haven't specifically answered and also go with your recommendations on your new questions"
