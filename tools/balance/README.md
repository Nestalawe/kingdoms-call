# The balance matrix

CI's gate on play. It plays a fixed set of seeded games between bot realms and compares each with its committed baseline, so a change that alters any game is seen. For example, a change to how a battle's dice are rolled shows up as games whose winner, turn count or land held differ from the baseline. It also plays every realm's report of each game in the engine's vm, and the named scenarios that stage what the games reach only by luck.

## Its commands

- `npm run balance` plays set A (or `-- --set B`, the noise set) and compares it with the baseline (or, with
  `-- --against FILE`, with another run of the same set written with `--out`, every game in full).
- `npm run balance:update` rewrites both baselines, in the pull request that changes play, then runs `npm run claude-turn:update` (Claude's tools rewrite their committed recording).
- On GitHub, by hand: [the trial games and the baselines](../../docs/architecture/the-trial-games-and-the-baselines-played-on-github.md).
- `npm run balance:report` writes the report CI posts on a pull request.
- `node tools/balance/engine-paths.ts` is CI's first step of the balance job: it decides whether the matrix is played (which files count: [the topic file](../../docs/architecture/the-balance-matrix.md), "In CI"). It runs in plain Node before `npm ci`, which is why this folder keeps its own `package.json`.

## What it uses, and what uses it

- It uses: [`the-seeded-games-their-setup-and-their-figures/`](../the-seeded-games-their-setup-and-their-figures/README.md) (the games, the scripted realm, the hashing and the figures) and [`the-sites-pages/`](../the-sites-pages/README.md).
- Used by: [`proof/`](../proof/README.md), whose tools read its baselines and play its games.

## How to use it

[The balance matrix](../../docs/architecture/the-balance-matrix.md). The map of which tool uses which is in [tools/README.md](../README.md#which-tool-uses-which).
