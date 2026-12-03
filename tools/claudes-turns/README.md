# Claude's tools

Tools that let a person, or Claude, play a bot realm's turn the way a player would. They show a realm's turn as that realm sees it (its report, its view and the orders its form offers), check an orders file as the player portal's form would and play it, and record a played game turn by turn and replay it exactly. For example, they can show the Elven realm in seat 3 its report of turn 5, take its orders, and play turn 6. They read no database and no network, and never show the saved game.

## Its commands

- `npm run claude-turn -- --game <id> --realm N --turn T --out <folder>` shows one turn (with `--orders <file>`, plays it).
- `npm run claude-turn -- --replay <recording>` replays a recorded game.
- `npm run claude-turn:update` replays the committed recording and rewrites the fingerprint it ends on. `npm run balance:update` runs it, since the fingerprint moves with play.

## What it uses, and what uses it

- It uses: [`the-seeded-games-their-setup-and-their-figures/`](../the-seeded-games-their-setup-and-their-figures/README.md).
- Used by: [`the-league/`](../the-league/README.md), whose outside seats play recorded and scripted realms.

## How to use it

[Claude's turns: the tools and the skills](../../docs/architecture/claudes-turns-the-tools-and-the-skills.md).
