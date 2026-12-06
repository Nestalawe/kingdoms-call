# The ratchet

Counts what must only go down: switched-off checks, known findings, quarantined tests, tests that load the engine in its vm, and more. It compares the counts with `tests/ratchet.json` and fails when one rises, so the code gets cleaner over time and never dirtier.

## Its command

- `npm run ratchet`.

## What it uses, and what uses it

- It uses: [`starting-a-program/`](../starting-a-program/README.md) and [`the-worlds-makings-stage-list/`](../the-worlds-makings-stage-list/README.md).
- Used by: [`checking-the-code/`](../checking-the-code/README.md).

## How to use it

[The toolchain, the checks and the harness](../../docs/architecture/the-toolchain-the-checks-and-the-harness.md).
