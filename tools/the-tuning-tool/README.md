# The tuning tool

Proposes a better weights file for one alignment's bots. It draws candidate weights from a seed, plays each against the current ones in the league, and ranks them by the maintainers' aims in order. For example, it can try twenty variations of how many companies the bots keep at home while an enemy host is near (`theUnitsTheHomeProvinceGarrisonsWhileAnEnemyHostIsNear`) and propose the one the league judges best. It runs only by hand, never in CI.

## Its command

- `npm run tune -- --weights <entries> --seed N --candidates K --out <folder>`. Run without options, it prints the
  rest of its options.

## What it exits with

The league's codes ([the league](../the-league/README.md#what-it-exits-with)):

- `0`: it proposed a weights file that holds the competence bar in the full league and isn't worse there.
- `1`: its proposal fails the bar in the full league, or the full league calls it worse. Its files are written.
- `2`: refused before any league game: an option missing or wrong, or a weights file or weight it can't read.
- `3`: it failed once a league had begun: a league game failed, or a file couldn't be written.

## What it uses, and what uses it

- It uses: [`the-league/`](../the-league/README.md) and [`the-seeded-games-their-setup-and-their-figures/`](../the-seeded-games-their-setup-and-their-figures/README.md).
- Used by: no tool.

## How to use it

[The tuning tool](../../docs/architecture/the-league-two-bot-versions-played-seat-for-seat-and-how-to-run-it.md#the-tuning-tool-a-better-weights-file-proposed).
