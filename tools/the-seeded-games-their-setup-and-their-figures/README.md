# The seeded games: their setup and their figures

A library, not a command. It holds what the balance matrix, Claude's tools and the league share: the list of seeded games and their seats, the scripted realm and the orders it sends as the player portal would, the fingerprint (hash) of a saved game, the worker processes that play games side by side, and the figures read from a game (wins, land held, each alignment ability's use) with the statistics that compare two runs. For example, the game `scripted-05` is defined here once, and the matrix, the league and Claude's tools all play the same game from it.

## Its command

- None: it is a library.

## What it uses, and what uses it

- It uses: [`building-the-site/`](../building-the-site/README.md) (the matrix builds the site before it plays) and [`starting-a-program/`](../starting-a-program/README.md) (npm, for a base branch's packages).
- Used by: [`balance/`](../balance/README.md), [`claudes-turns/`](../claudes-turns/README.md), [`the-league/`](../the-league/README.md), [`the-tuning-tool/`](../the-tuning-tool/README.md) and [`proof/`](../proof/README.md).

## How to use it

[The balance matrix](../../docs/architecture/the-balance-matrix.md).
