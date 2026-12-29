# R-075: Eliminated realms and dispatches

- **Decided:** 2026-09-29, a maintainer; details 2026-10-15
- **Status:** Confirmed
- **Source:** Decision D-02 (2026-09-29): may a realm that is out still send dispatches? Answer: no private ones until the game is over, and the GM may block its public ones too; the details, in a maintainer's answers of 2026-10-15 in PR #95.
- **Enforced by:** [`22_block_eliminated_msgs.test.sql`](../../supabase/tests/database/22_block_eliminated_msgs.test.sql) (the switch), [`a-realm-out-of-the-game-sends-dispatches-only-as-the-gms-switch-allows-until-the-game-is-over`](../../tests/page/a-realm-out-of-the-game-sends-dispatches-only-as-the-gms-switch-allows-until-the-game-is-over.test.ts) (the screens), [`a-realms-report-says-whether-it-is-out-or-has-conceded`](../../tests/unit/a-realms-report-says-whether-it-is-out-or-has-conceded.test.ts) (the report tells a realm it is extinguished)

A realm that is eliminated or has conceded sends no private dispatches until the game is over. It may still write in the public channel, unless the GM turns on "Block eliminated realms from sending dispatches" for that game.

A maintainer's answers of 2026-10-15:
- **"Eliminated" means extinguished:** the realm's king has fallen and it holds no land (the Diplomacy card's ☠ Extinguished), even if another of its heroes still lives. If that hero takes a province, the realm is back in the game and writes privately again ([R-562](R-562-an-extinguished-realm-whose-hero-takes-a-province-is-back-in-the-game.md)).
- **Reading doesn't change:** a realm that is out still reads the public channel and every private conversation it is in.
- **Once the game is over, private sending reopens both ways:** every realm may write privately to any realm it has met, whether that realm is out or not.

**Note:** Built (step P0-25: the switch in the database, #94; the screens, #95). It is enforced on screen only: P2-04 moves it into the database.

**Open:** Read as a per-game switch. Say if it was meant per player.
