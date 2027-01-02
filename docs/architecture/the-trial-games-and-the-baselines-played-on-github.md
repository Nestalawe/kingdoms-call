# The trial games and the baselines, played on GitHub

`.github/workflows/trial-games.yml` plays [the balance matrix](the-balance-matrix.md) on GitHub's computers, started by
hand on a branch, so that a session trying a change doesn't hold a maintainer's computer for it. For example, a batch that
makes computer kings more careful can have both sets' 120 games played there while another session uses the laptop.

It is for the matrix's games and its baselines only:
[the league](the-league-two-bot-versions-played-seat-for-seat-and-how-to-run-it.md) is played on a maintainer's computer.
It replaces no check: `npm test` and the browser specs run on the computer before
every push, and CI judges the baselines a pull request commits.

## How to run it

1. Push the branch, with [the checks every push needs](../../CLAUDE.md#commands).
2. Start it: `gh workflow run trial-games.yml --ref <branch>` (`-f sets=A` or `-f sets=B` for one set). A session
   starts it without asking a maintainer each time (a maintainer's answer of 2 January 2027).
3. Wait for it in the background: `gh run watch <run> --exit-status`.
4. Read the run's summary: each set against the committed baseline, as `npm run balance` prints it.
5. Take what it hands back (kept 14 days):
   - `gh run download <run> -n games -D <folder>`: each set's games in full (`A.json`, `B.json`), and every realm's
     reports beside them, to compare with another run (`--against`).
   - `gh run download <run> -n baselines -D tests`: the baselines and Claude's recorded game, each file in its place,
     as `npm run balance:update` writes them. Look at `git diff`, then commit them with the change.

A game that differs from the baseline doesn't fail the run: a trial expects it. A game that failed, a leak, a scripted
case or an ability no game meets, or a required scenario missed does, and then it hands back no baselines.

## Why what it makes can be committed

The games' dice come from their seeds and their time from the matrix's clock, so a game is the same on Linux and on
Windows, to the byte. A baseline made on either is the same file.

## What it may do

Its jobs can only read, hold no secret and commit nothing
(`tests/static/the-trial-games-on-github-start-by-hand-and-can-only-read.test.ts`). Every game is a seeded, made-up world.
It shares GitHub's computers with the pull requests' checks, six at a time for both sets, so start it for a change worth
120 games, not after every edit.
