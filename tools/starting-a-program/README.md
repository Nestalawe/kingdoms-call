# Starting a program

A library, not a command. It starts npm, and a package's program from `node_modules`, the same way on Windows, macOS and Linux: as Node running the program's own JavaScript file. On Windows, `node_modules/.bin/<name>` and `npm` are files Node can't start without a shell, so the checks and the tests start them through this library instead.

## Its command

- None: it is a library.

## What it uses, and what uses it

- It uses: no other tool.
- Used by: [`checking-the-code/`](../checking-the-code/README.md), [`proof/`](../proof/README.md), [`the-maps-of-the-imports/`](../the-maps-of-the-imports/README.md), [`the-ratchet/`](../the-ratchet/README.md) and [`the-seeded-games-their-setup-and-their-figures/`](../the-seeded-games-their-setup-and-their-figures/README.md).

## How to use it

Pass what `npm(args)` or `packageProgram(root, package, program, args)` returns to `execFileSync` or `spawn`, as
[`checking-the-code/check.ts`](../checking-the-code/check.ts) does; why, in
[`starting-a-program-on-any-computer.ts`](starting-a-program-on-any-computer.ts). A static test keeps the forms Windows
can't start out of the checks and the tests
([`every-program-is-started-in-a-way-windows-can-run-too.test.ts`](../../tests/static/every-program-is-started-in-a-way-windows-can-run-too.test.ts)).
