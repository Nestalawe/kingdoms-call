# The league

Plays two versions of the bots seat for seat, on the same deals, and reports which plays better, figure by figure, with how sure it is. For example, it can play last week's Good bots against this week's, each in every seat, and say whether the new ones win clearly more often. It also holds the competence bar, the maintainers' figures each alignment's bots must reach. It runs only by hand, never in CI.

## Its commands

- `npm run league -- --old <weights> --new <weights> --out <file>` plays the league (`--quick`, the default, or
  `--full`).
- `npm run league -- --from <file>` reports a league already played, and writes the report beside that file.

## What it uses, and what uses it

- It uses: [`claudes-turns/`](../claudes-turns/README.md) (its outside seats) and [`the-seeded-games-their-setup-and-their-figures/`](../the-seeded-games-their-setup-and-their-figures/README.md).
- Used by: [`the-tuning-tool/`](../the-tuning-tool/README.md).

## How to use it

[The league](../../docs/architecture/the-league-two-bot-versions-played-seat-for-seat-and-how-to-run-it.md).
