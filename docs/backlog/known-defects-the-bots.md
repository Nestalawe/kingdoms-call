# The backlog: known defects in the bots

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-597 | **The Good computer realms win far less often than the other alignments' realms** (found 2026-12-02 by #964's full league of 2,240 games; how the bots play, or the alignment's own rules: not yet known; studied next among the bots' rows, a maintainer's answer of 18 December). In #964's league (either version of their weights), Good realms won about 8 games in 100 against the seven alignments' average of about 19: 11.0 points below it in normal games and 10.9 in hostile ones, past the competence bar's 10-point margin but not clearly (99%) beyond it, so the bar passes them. #964 tuned the two weights read by Good realms only, the Call to Arms tax threshold (`botSignaturePre`) and the Banner of Fellowship assault factor (`botTuning`), and their wins did not rise beyond the noise: the cause is elsewhere, in the rest of their plans or in what the alignment's rules give them. A league that fails them clearly on the bar may list this row there (a maintainer's answer of 3 December) | Not yet assessed | – | – | – | ⬜ | | |
