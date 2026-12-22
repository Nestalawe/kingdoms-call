# The mutant scorer

Measures the tests themselves. It makes small faults in `src/` on purpose, one at a time (a `<` made `<=`, a number changed), runs the tests, and reports each fault no test caught. For example, if the tax rate could be doubled and every test still passed, the scorer names that line. It runs only by hand, never in CI.

## Its command

- `npm run mutants -- <folder>` (`--only`, `--resume`, `--may-change <folder>,…`).

## What it uses, and what uses it

- It uses: [`starting-a-program/`](../starting-a-program/README.md), to start npm and to stop a stage with all it started on any computer.
- Used by: [`proof/`](../proof/README.md) (its planted faults).

## How to use it

[The toolchain, the checks and the harness](../../docs/architecture/the-toolchain-the-checks-and-the-harness.md) and [a mutation session](../../docs/ways-of-working/a-mutation-session-faults-made-on-purpose-and-the-tests-they-leave.md).
