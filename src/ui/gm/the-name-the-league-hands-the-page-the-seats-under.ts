// The name, on the GM page's window, of the seats the league's set-up hands the page (B-17ad2; tools/balance/play.ts
// sets it, src/ui/gm/turn-shell.ts reads it): each bot realm's index and the weights its seat plays, which the shell
// passes to resolveTurn, as a test hands the page its database (src/db/the-pages-database-client.ts). A live page has
// none, so its bots play the newest weights. Only the shell reads it, never the engine.

/** The name the league hands the page the seats under. */
export const THE_NAME_THE_LEAGUE_HANDS_THE_PAGE_THE_SEATS_UNDER = 'kcTheSeatsTheLeagueHandsThePage';
