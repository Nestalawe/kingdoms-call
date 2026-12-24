# The league

Plays two versions of the bots seat for seat, on the same deals, and reports which plays better, figure by figure, with how sure it is. For example, it can play last week's Good bots against this week's, each in every seat, and say whether the new ones win clearly more often. It also holds the competence bar, the maintainers' figures each alignment's bots must reach. It runs only by hand, never in CI.

## Its commands

- `npm run league -- --old <weights> --new <weights> --out <file>` plays the league (`--quick`, the default, or
  `--full`). Its report goes beside `--out`'s file, never over a report already kept there: it refuses before it
  plays.
- `npm run league -- --from <file> [--out <file>]` reports a league already played: the report goes beside `--out`'s
  file, or beside the league's own without `--out`, and never over a report already kept there.

## What it exits with

- `0`: the competence bar passes, or the quick league only reports it.
- `1`: the full league's new version fails the competence bar.
- `2`: refused before any game is played or read: an option it doesn't take, a weights file, seat or recording it
  won't take, a file that isn't a league's, or a report already kept where the report would go.
- `3`: it failed once it had begun: a league game failed, or a report couldn't be written.

## What it uses, and what uses it

- It uses: [`claudes-turns/`](../claudes-turns/README.md) (its outside seats) and [`the-seeded-games-their-setup-and-their-figures/`](../the-seeded-games-their-setup-and-their-figures/README.md).
- Used by: [`the-tuning-tool/`](../the-tuning-tool/README.md).

## How to use it

[The league](../../docs/architecture/the-league-two-bot-versions-played-seat-for-seat-and-how-to-run-it.md).
