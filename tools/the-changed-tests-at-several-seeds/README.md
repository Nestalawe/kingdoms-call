# The changed tests at several seeds

The seed check. CI's other jobs run every test at one fixed seed, so a test that passes only on some worlds can merge
and fail on a later night. This runs each test a pull request adds or changes at up to 20 more seeds, before it merges.

## Its command

- `npm run test:seeds`: the tests this branch changes, committed or not. Name test files after `--` to run those.
  `--pull-request 1300` takes that pull request's seeds, `--seeds 5` only the first five.

## What it runs

- **The tests:** each unit, scenario, page and simulation test file added or changed, and each test that runs a changed
  file of cases (`tests/lib/<name>-cases.ts`, which holds the tests themselves).
- **The seeds:** worked out from the pull request's number alone. A re-run gives the same answer, and a new push can't
  trade a failing seed for a kinder one.
- **How many:** 20, or fewer when the files take long together, so the check stays within about ten minutes. When even
  one seed would take longer, it runs nothing and says so in a warning.

## What it leaves to the nightly run

- A test the pull request doesn't touch, which a changed helper in `tests/lib/` or changed game code can break at
  another seed.
- A rare failure: 20 seeds find a test that fails at 1 seed in 5 about 99 times in 100, and one that fails at 1 in 75
  about once in 4.
- The nightly run's full size (`KC_FULL=1`). The static tests, which read files and no seeded world, never run here.

## What it uses, and what uses it

- It uses: [`starting-a-program/`](../starting-a-program/README.md).
- Used by: no tool: CI's job `changed-tests-at-several-seeds`.

## How to use it

[The same answer every time](../../tests/README.md#the-same-answer-every-time).
