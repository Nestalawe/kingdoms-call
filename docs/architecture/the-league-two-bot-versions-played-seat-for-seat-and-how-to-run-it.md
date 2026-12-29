# The league: two bot versions played seat for seat, and how to run it

The league (BOT-L2, L5, L6, L7 in
[the machinery's requirements](../explorations/the-bots-improvement-machinery-its-intent-its-outcome-and-its-requirements.md))
plays two versions of the computer realms against each other on the same seeded games. Each version is a weights file:
the league asks whether a change to the bots' weights plays better or worse than the weights it replaces. It runs
locally only, never in CI (a maintainer's answer of 2 December); a bots pull request pastes its summary.

It plays no game differently: a live game hands no seats, and every realm plays the newest weights. The league seats
each bot realm on its version through the seats of [the balance matrix's set-up](the-balance-matrix.md#a-weights-file-a-seat-b-17ad2).

## A deal, and why each is played twice

A deal is a map rung (3 to 6 realms), a mode (normal or hostile computer realms), an alignment rotation (0 to 6, the
matrix's `rotate`), a race rotation, a sea share (20% or 50%, in turn) and a seed (from 3000, apart from the matrix's
sets). Each deal is played twice on its one seed: **as dealt**, the even seats play the old version and the odd seats
the new; **mirrored**, the other way round.

- Over a rung and mode's seven alignment rotations, each version plays each alignment in each seat equally often.
- With one version on both sides, the two games of a deal are the same game with the labels swapped. So a version
  against itself comes out exactly even on every figure, whatever the seeds: the league's own check that it is fair.

| Size | Deals | Games | Minutes on 14 cores |
|---|---|---|---|
| `--quick` (the default) | 4 rungs × 2 modes × 7 alignment rotations, the race rotation turning with them | 112 | 0.6 |
| `--full` | the same with every race rotation (7 × 4) a round, 5 rounds (`--rounds N` for more) | 448 a round, 2,240 | 14.5 (the machine shared with another run) |

A game stops at turn 30 if the Reckoning hasn't ended it, as in the matrix: such a game has no winner, and the summary
gives how many ended.

## How to run it

```sh
npm run league -- --old newest --new my-weights.json --quick --out /tmp/league.json
```

- `--old` and `--new` each name a version's file, or `newest` for the newest weights and overlays.
- A version's file is JSON: `{"weights": {...}, "overlays": {"Good": {...}}}`. `weights` holds every kind and every name
  of the newest weights file (`THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION`, in `src/engine/bots/`), each a number; `overlays`
  (optional) holds, under an alignment's name, the names to change in the kinds an overlay reaches (below) for realms of that alignment. A file that
  doesn't fit the newest version's schema is refused before any game is played. An older file that lacks a newer
  weight is refused too: filling one in is B-17ad3's.
- An overlay reaches only the kinds the bots read with the realm's alignment, and the turn refuses a file with any
  other: to change a kind such as `tuning` or `battleStrength`, change it in `weights`.
- `--jobs N` plays N games side by side (default: one per core). Each game is played in the engine's vm, without the
  page and without a report for every realm.

The same files and options give the same output file, byte for byte. The console prints the minutes taken, how many
games ended and how many each version won, and each version's mean on each realm's results.

## Outside seats: the scripted realm and recorded realms

A league can seat realms that no bot version plays, so a version is judged against more than copies of itself
(BOT-L8). Add `--outside` once for each:

```sh
npm run league -- --old newest --new my-weights.json --outside scripted \
  --outside "recording tests/fixtures/the-games-claudes-tools-recorded-turn-by-turn/scripted-05-realm-0-turns-2-to-7-played-by-claude-with-the-skill-that-plays-a-realm.json" --quick --out /tmp/league.json
```

A seat is named in one of three ways: a version's file (or `newest`), which only `--old` and `--new` take; `scripted`;
or `recording <file>`, a game recorded by Claude's tools ([the recording](claudes-turns-the-tools-and-the-skills.md)).

- **`scripted`:** the balance matrix's scripted realm takes realm 0 of every deal; the versions swap on the other realms
  as usual. It chooses its orders from the whole saved game, not from what its realm can see, so it is a fixed
  opponent, not a stand-in for a player. The report says this beside its answer.
- **`recording <file>`:** the league adds one deal: the recording's own game on its own seed, played as dealt and
  mirrored. The recording plays the realm it holds (realm 0 of a scripted game; any other is refused before a game is
  played). On turn 1 it sends its orders as recorded: the world comes from the seed alone, so nothing has changed yet.
  From turn 2, each recorded order goes to the player portal's form, booted once a worker on the realm's report (the
  same judging as the orders-file check). An order the changed game no longer allows is played as Defend, and counted.
  A hero who is no longer the realm's, or has fallen, gives no orders; a hero whose id now names another man Defends,
  and keeps the recorded hero's plan for a fight. After the recording's last turn, every hero of the realm Defends
  until the game ends. A game stopped there would lose its figures at turns 10 and 20 and its winner. The form adds about 1.4 seconds once a worker and about 0.5
  seconds a game; it needs `site/` built (`npm run build`).
- An outside seat holds the same realm in both games of a deal, and no figure counts its realm for either version. A
  game it wins is won by neither. With one version on both sides, the league still comes out exactly even.
- Beside the answer, the report gives each recording's share of refused orders, summed over its deal's two games: a
  recording of 18 orders plays 36 in all, and "the changed game no longer allowed 4 (11 in 100)". It also gives the
  turns it Defended past its end. A high share means the recording no
  longer fits the game: its realm mostly Defends, and it says little about the bots.

## What it writes

The output file (JSON) holds:

- `league`: the size, the rounds and the two versions as named;
- `games`: how many were played, how many ended, and how many each version won;
- `figures`: every figure, each version's `[sum, count]` over the realms it played, and `difference` (the new
  version's mean less the old's; none where either version has no realm for it);
- `eachGame`: each game's deal, side, seed, rung, mode, each realm's version, the turns played, its end and winner,
  and each version's figures.

The figures are each realm's results from [the bots' statistics](the-balance-matrix.md#the-bots-statistics-by-alignment-and-race)
(won the game, the Reckoning's score, still in the game and holding land at turns 10 and 20, each ability used
at all) and the count of each ability's use, each by alignment, by race and by alignment and mode, and over every realm
of the version (`| every realm`). A game in the vm writes no telemetry rows, so each turn's rows are built from its
saved state (`theRowsOfAStateAsTheResultsReadThem`).

## The report: better, no different or worse

Beside its file the league writes its report (BOT-L3): `league-report.md` for a pull request, and the same as
`league-report.json`, for `--out league.json`. The console prints the report's answer.

- **The figures:** for each version, alignment and mode (both modes together, normal, hostile), the win share, the
  Reckoning's score, still in the game and holding land at turns 10 and 20, and each ability's figures (used at all,
  its uses). For the results, also the seven alignments' average, a version and a mode apart: each
  alignment counts alike, however many realms it had.
- **The judgement:** the noise rule (`compareRuns` in `tools/the-seeded-games-their-setup-and-their-figures/paired.ts`), paired deal by deal: a deal's two
  games share their seed, so each deal gives each version one sum, and the resampling draws whole deals. More is
  better in every figure but the risen dead's refusal, so a change whose 99% range leaves out zero is "clearly better"
  or "worse". The refusal costs a realm the companies, so its clear change is only "more" or "fewer".
  Anything less is "within the noise"; too few cases, or under 20 deals, "too few to tell". "How sure" gives the range that leaves out zero and how often chance alone would move the figure that far, read from the same resampled deals, so
  "sure at 99%" never stands beside a chance over 1 in 100 (none of the 2,000 resampled leagues reaching zero reads
  "under 1 in 2,000", the finest it can tell).
- **The answer, first:** from the headline figures only (each alignment's win share and Reckoning's score, and their
  averages, both modes together), each held to a bar raised for the number of them not too few to tell, as the
  balance check's overall answer is: "better", "worse", "better on some figures, worse on others", or "no different".
  Then a line an alignment in game terms ("the new Good bots win 14 games in 100, the old 9: clearly better"), each
  with the share of its games no one won, then every figure in a table.

A version against itself is "no different", every figure exactly 0. One alignment's win share needs about 2,000 games
to show 5 points; the quick league shows about 9 points overall: judge a change on the full league.

## The competence bar

The report ends with the competence bar (BOT-L4, A1): the new version's bots of each alignment held to
the maintainers' figures, in normal and in hostile games apart. Every figure is judged "clearly": it fails only when
its whole 99% range, from resampling the deals, lies beyond its bar. The figures, their date and the list are in one
file, `tools/the-league/the-competence-bar-each-alignments-bots-held-to-the-maintainers-figures.ts`.

- **The win share:** an alignment fails when its bots win clearly more than 10 points below the seven alignments'
  average: the whole 99% range of the gap, from resampling the deals, lies beyond 10 points. With an average of 19 in
  100, bots that win 8 in 100 fail only if the league is that sure they would not reach 9.
- **The abilities:** each main order (each of the 16 alignment orders) used in at least half the games its alignment plays,
  but Lend the King's Arm, Grow the Wild and the Embargo in at least a tenth (a maintainer's answer of 29 December 2026:
  R-475 and R-422 make the first two rare on purpose, and an Embargo is seldom laid); each battle-time ability (Divine
  grace, savage fury, Terror) in at least a tenth; every ability, the set-up ones among them, used in some game or on the
  ability check's list. A share fails only when its whole 99% range lies below its bar: in 360 games, a main order used in about 170 passes
  (its range reaches a half), one used in about 140 fails.
- **The list that only shrinks:** a figure today's bots miss is listed with its backlog row (none today). A listed
  figure passes unless the new version is clearly worse on it than the one it replaces; one that clearly meets its bar
  (its whole 99% range at or above it) fails until it leaves the list; any other clear miss fails. An alignment's win
  share may be listed too, by mode, with its row; it leaves the list when its gap's whole range lies within the margin.
- **How sure:** the bar's tables give each figure's 99% range, and each judgement says whether the figure clearly
  misses its bar, clearly meets it, or passes with its range reaching it.
- **Who judges:** the full league judges the bar, and exits 1 when the new version fails it (every exit code: [the
  tool's README](../../tools/the-league/README.md#what-it-exits-with)); the quick league only
  reports it (its slices are too thin). `npm run league -- --from league.json` writes the report and the bar of a
  league already played, and plays no game: beside the file it reads (`league-report.md` and `.json`), or, with
  `--out again.json`, where a league played with that `--out` puts its own (`again-report.md` and `.json`). Neither a
  league played nor one read again overwrites a report already kept where its report would go: it refuses before any
  game is played or read, and says to give `--out`.

## The tuning tool: a better weights file proposed

The tuning tool (BOT-W4, A9) searches the weights a run names, from a fixed seed, and proposes the best
weights file it finds, with its league's report. It runs locally only, like the league.

```sh
npm run tune -- --weights missionsSignatureOrders.theUnitsAHostMustHoldToMakeABloodOffering,tuningOfAnAlignment.theFactorAKingsAttackMarginIsTakenByWhenARealmHoldsTheAbilityThatReturnsAFallenKingAndAHeroStandsConsecrated --alignment Evil --seed 1 --candidates 8 --out /tmp/tuned
```

- **The weights:** `--weights` takes a comma-separated list. `kind.name` is a weight of the version's own file;
  `Good:kind.name` is one in the Good realms' overlay, and only on the eight kinds an overlay reaches (the tool
  refuses any other). Each weight is searched between half and one and a half times its value today (`--spread 0.3`
  for 0.7 to 1.3; a whole weight's range is taken out to whole numbers, so 3 is searched from 1 to 5), or in the range
  written after it (`kind.name=0..2`): a weight at 0 today needs one, and a share or a chance (0.97 would be searched up
  to 1.455) should have one that stops at 1.
- **The candidates:** `--candidates K` are drawn from `--seed N`: each weight anywhere in its range, a whole number
  where today's value and the range's ends are whole, else to four decimals. The same seed draws the same candidates.
- **The judging:** each candidate plays the quick league against today's weights (`--today newest`, or a version's
  file); the best `--finalists F` (2 by default) play the full league (`--rounds N`), and the best of them is proposed.
- **The aims in order (A9: the bar first, strength last),** each from the league's report against today's weights:
  1. the competence bar: a candidate that fails it ranks below every one that holds it, whatever it wins (in the quick
     league, what the full league would fail). A listed figure that now meets its bar leaves the list: the record
     notes it, and it doesn't count against the candidate;
  2. the league's answer: a candidate with any headline figure "worse" ranks below every one with none;
  3. the win share of the alignment `--alignment A` names (the one the search aims at), else the seven alignments'
     average; then 4. still in the game at turn 20, and 5. the Reckoning's score, of the same; then the order drawn.
  The first that differs decides. The order after the bar was decided by the run on 2 December, for a maintainer to
  undo.
- **What it writes,** into `--out DIR`: `proposed-weights.json` (a version's file `npm run league` reads), its full
  league (`league.json`, which `npm run league -- --from` reports again with `--out`), the league's report with the bar
  (`league-report.md`, the search's table first, and `league-report.json`), and `the-search.json` (each candidate's
  values and standing in both leagues). The same options write the same files, byte for byte. Like the league, it exits
  1 (its files written) when the proposal fails the bar in the full league, or the full league's answer is "worse".
- **The time:** a quick league takes about 0.7 minutes and a full league about 15 on a computer with nothing else to do, so 8
  candidates and 2 finalists take about 35 minutes. A full league took 50 minutes on the Windows computer beside light
  work. The proposal is only a proposal: the full league's answer and its bar say whether
  it is better than today's bots.
- **When a proposal lands:** when the full league's answer against today's weights is "better" and the bar holds (a
  maintainer's answer of 2 December; the requirement is
  [BOT-W5](../explorations/the-bots-improvement-machinery-its-intent-its-outcome-and-its-requirements.md#bot-w-the-bots-judgement-as-weights-and-tuning)).
  The quick league orders the candidates; only the full league calls a result: its 112 games misread a win share by
  several points.

## The files and the tests

- `tools/the-league/the-league-an-old-and-a-new-bot-version-played-seat-for-seat.ts`: the deals, the seats, one game's
  loop over any engine (`playALeagueGame`), and the sums. It doesn't load the vm.
- `tools/the-league/league-run.ts` (the command) and `tools/the-league/league-worker.ts` (one game in the vm).
- `tools/the-league/the-leagues-outside-seats-the-scripted-realm-and-a-recorded-realm.ts`: the seats' names, a recorded
  turn as the changed game allows it, and the report's lines; its test is
  `tests/unit/the-leagues-outside-seats-parse-a-recorded-order-no-longer-allowed-plays-as-defend-and-its-share-is-reported.test.ts`.
- `tools/the-league/the-leagues-report-each-figure-judged-better-no-different-or-worse.ts`: the report, from the
  league's results; `compareTheMeanOfStatistics` in `paired.ts` judges the alignments' average.
- `tests/unit/the-leagues-report-judges-each-figure-clearly-better-within-the-noise-or-worse-its-answer-first.test.ts`:
  the report on made-up results with a known answer.
- `tools/the-league/the-competence-bar-each-alignments-bots-held-to-the-maintainers-figures.ts`: the bar;
  `theRangeOfAFigureLessTheMeanOfFigures` in `paired.ts` gives a gap's range.
- `tests/unit/the-competence-bar-holds-each-alignments-bots-to-the-maintainers-figures-and-its-list-only-shrinks.test.ts`:
  the bar on made-up results.
- `tests/unit/the-leagues-deals-rotate-every-seat-alignment-race-and-mode-each-played-twice-mirrored.test.ts`: the deals
  and the sums, with no game played.
- `tests/simulation/the-league-of-a-bot-version-against-itself-is-even-and-a-seat-planted-worse-is-reported-worse.test.ts`:
  whole games through the league's loop on the engine's modules, not the vm (so no test reaches the vm's loader): the
  newest weights against themselves even on every figure; a version planted clearly worse reported worse. It also
  covers the matrix's seats on the league's path.
- `tools/the-tuning-tool/the-tuning-tool-a-seeded-search-of-the-weights-judged-by-the-league-the-aims-in-order.ts`: the
  search over any way of playing a league; `tools/the-tuning-tool/tune-run.ts` the command, which plays the leagues in the vm
  (`playTheLeaguesGamesInTheVm` in `league-run.ts`).
- `tests/unit/the-tuning-tool-draws-the-same-candidates-from-one-seed-and-ranks-them-by-the-aims-in-order.test.ts`: the
  weights named, the candidates drawn and the ranking, with no game played.
- `tests/simulation/the-tuning-tool-started-twice-from-one-seed-writes-the-same-files-byte-for-byte.test.ts`: a tiny
  search (two candidates, one deal, four turns) on the engine's modules (`lib/a-league-game-played-on-the-engines-modules.ts`,
  the league's acceptance's too), started twice: the same files.
