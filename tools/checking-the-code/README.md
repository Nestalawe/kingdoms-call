# Checking the code

The quick check before an agent finishes. On what the branch changes, it runs the type check, ESLint and Prettier, the import rules over `src/`, the ratchet, and then the tests those changes touch. The Claude Code hooks run it after each edit and before a session stops.

## Its command

- `npm run check`.

## What it uses, and what uses it

- It uses: [`starting-a-program/`](../starting-a-program/README.md) and [`the-ratchet/`](../the-ratchet/README.md).
- Used by: [`hooks/`](../hooks/README.md).

## How to use it

[The toolchain, the checks and the harness](../../docs/architecture/the-toolchain-the-checks-and-the-harness.md).
