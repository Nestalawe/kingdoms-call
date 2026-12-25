# The backlog: Later, B-31, the tests, the checks that can't fail, the tools and CI (part 3)

Part of the [Later](the-later-group-what-serves-a-later-outcome-or-waits.md) group of [the backlog](README.md), in the
same columns ([how to read a row](README.md#how-to-read-a-row)). The known defects B-31 gathers, assessed on 5 December
(a maintainer validated the bands). Each row is a known defect as it was recorded, checked against `main` at `133531b2`
by reading only: whoever works it checks it first, and the pull request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-314 | **Staging's try of a change is by hand** (a maintainer, 2026-10-25, agreeing P1-15's Choice 2: "I'd rather these things were automated"). Today a `staging` PR's try is a click-list a maintainer follows on the staging site (P1-15d's: open the PR's staging site, run a turn, read the GM's message). Fix: its own tooling PR (`.github/workflows/staging.yml` and a Playwright spec run against the staging site after its build, signing in with a staging-only account; Maintainer ✓, dangerous paths), so the click-list shrinks to what a person must judge. Not before P1-15d; no live data or production credential involved. Waits for the owner to give staging a staging-only account for the spec to sign in with (a maintainer's answer of 21 December). | Maintainers: each staging try is a manual click-list | Phase 1 | Medium | – | ⏸ | | B-31's sweep |
