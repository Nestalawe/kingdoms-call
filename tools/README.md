# The tools

The tools are the programs that build, check and study the game. None of them is part of the game: players never run
them. Each tool has its own folder here, with a short README that says what it is for, its command, and where its
how-to is.

## What the tools are for

**Building the site.** [`building-the-site/`](building-the-site/README.md) turns the source in `src/` into the
published site in `site/` (`npm run build`). [`the-dev-server/`](the-dev-server/README.md) serves the pages while you
work, against your local database only (`npm run dev`). [`the-sites-pages/`](the-sites-pages/README.md) says which
files make each page. [`deploy/`](deploy/README.md) keeps the previous deploy's files, so an older page still open in a
player's browser keeps working.

**Checking the code.** [`checking-the-code/`](checking-the-code/README.md) is the quick check before an agent finishes
(`npm run check`), and [`hooks/`](hooks/README.md) runs it for Claude Code. [`the-ratchet/`](the-ratchet/README.md)
counts what must only go down, such as switched-off checks (`npm run ratchet`). [`eslint-rules/`](eslint-rules/README.md)
holds the project's own lint rules. [`the-maps-of-the-imports/`](the-maps-of-the-imports/README.md) draws the module
map of `src/` and the map of the tools below, from the code. [`starting-a-program/`](starting-a-program/README.md)
starts npm and the packages' programs so that Windows runs them too, for the checks and the tests.
[`the-changed-tests-at-several-seeds/`](the-changed-tests-at-several-seeds/README.md) runs the tests a pull request
adds or changes in several worlds, so one that rests on luck fails before it merges (`npm run test:seeds`).

**The balance gate.** [`balance/`](balance/README.md) is the balance matrix: it plays a fixed set of seeded bot games
and compares each with its baseline, so CI sees any change to play (`npm run balance`).
[`the-seeded-games-their-setup-and-their-figures/`](the-seeded-games-their-setup-and-their-figures/README.md) holds the
games and the figures read from them, which the matrix, the league and Claude's tools share.
[`github/`](github/README.md) posts the matrix's report on a pull request.

**The bots' research tools.** [`the-league/`](the-league/README.md) plays two versions of the bots seat for seat and
says which plays better (`npm run league`). [`the-tuning-tool/`](the-tuning-tool/README.md) proposes a better weights
file for the bots, judged by the league (`npm run tune`). Both run only by hand, never in CI. Which changes make CI
play the balance matrix: [its topic file](../docs/architecture/the-balance-matrix.md), "In CI".

**Claude's tools.** [`claudes-turns/`](claudes-turns/README.md) shows a realm's turn as that realm sees it, checks and
plays an orders file as the player portal would, and records and replays a game (`npm run claude-turn`).

**The refactor proofs.** [`proof/`](proof/README.md) shows what a change does where the balance matrix can't see: which
lines no game reaches, what a planted fault changes, and whether two versions write the same words.
[`mutants/`](mutants/README.md) measures the tests by planting faults in `src/` (`npm run mutants`).
[`the-worlds-makings-stage-list/`](the-worlds-makings-stage-list/README.md) reads the stages that make a new world,
for the world proof and the ratchet.

**The rest.** [`saves/`](saves/README.md) makes the saved game a test loads to prove an older save still opens.
[`a-runs-heartbeat/`](a-runs-heartbeat/README.md) says what a run no one watches needs on each heartbeat.
[`where-the-time-goes/`](where-the-time-goes/README.md) totals the hours this computer's Claude Code sessions spent on
each kind of work.

## Which tool uses which

A folder uses another when one of its files imports one of the other's. The list below is read from the imports, so it
is always true; a static test fails when it differs from the code
(`tests/static/the-tools-map-in-the-tools-readme-is-generated-from-the-imports-and-no-two-tools-use-each-other.test.ts`).
The test also checks each folder's README lists what it uses and what uses it as the map does. The map reads only
imports inside `tools/`, so the test checks too that the test helpers in `tests/lib/` import the tools one way only:
the libraries and the league, never the proof tools.

<!-- The tools map: generated from the imports by npx tsx tools/the-maps-of-the-imports/the-tools-map.ts --write. Don't edit it by hand. -->

- `a-runs-heartbeat/` uses no other tool.
- `balance/` uses `the-seeded-games-their-setup-and-their-figures/`, `the-sites-pages/`.
- `building-the-site/` uses no other tool.
- `checking-the-code/` uses `starting-a-program/`, `the-ratchet/`.
- `claudes-turns/` uses `the-seeded-games-their-setup-and-their-figures/`.
- `deploy/` uses no other tool.
- `eslint-rules/` uses no other tool.
- `github/` uses no other tool.
- `hooks/` uses `checking-the-code/`.
- `mutants/` uses `starting-a-program/`.
- `proof/` uses `balance/`, `building-the-site/`, `mutants/`, `starting-a-program/`, `the-seeded-games-their-setup-and-their-figures/`, `the-sites-pages/`, `the-worlds-makings-stage-list/`.
- `saves/` uses no other tool.
- `starting-a-program/` uses no other tool.
- `the-changed-tests-at-several-seeds/` uses `starting-a-program/`.
- `the-dev-server/` uses `building-the-site/`, `starting-a-program/`.
- `the-league/` uses `claudes-turns/`, `the-seeded-games-their-setup-and-their-figures/`.
- `the-maps-of-the-imports/` uses `starting-a-program/`.
- `the-ratchet/` uses `starting-a-program/`, `the-worlds-makings-stage-list/`.
- `the-seeded-games-their-setup-and-their-figures/` uses `building-the-site/`, `starting-a-program/`.
- `the-sites-pages/` uses no other tool.
- `the-tuning-tool/` uses `the-league/`, `the-seeded-games-their-setup-and-their-figures/`.
- `the-worlds-makings-stage-list/` uses no other tool.
- `where-the-time-goes/` uses no other tool.

<!-- End of the tools map. -->

## The one rule of direction

Every link between the tools runs one way:

- the engine (`src/`) uses no tool;
- a library uses no tool but another library (the libraries: `the-seeded-games-their-setup-and-their-figures/`,
  `the-sites-pages/`, `the-worlds-makings-stage-list/`, `starting-a-program/`, and `building-the-site/`, which also has
  a command of its own);
- a tool may use a library or another tool, but no two tools use each other, directly or through others.

So a change to a tool never needs a change to the engine. For example, the league uses Claude's tools to seat a recorded
realm, but Claude's tools never use the league, and the balance matrix uses neither. The static test above fails if two
folders come to use each other, or if a folder has no README.
