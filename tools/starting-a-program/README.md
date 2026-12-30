# Starting a program

A library, with one command. It starts npm, npx, and a package's program from `node_modules`, the same way on Windows, macOS and Linux: as Node running the program's own JavaScript file. On Windows, `node_modules/.bin/<name>` and `npm` are files Node can't start without a shell, so the checks and the tests start them through this library instead.

It also stops a program together with every program it started, even once the program itself has ended: by its process group on macOS and Linux, and on Windows, which has none, by `taskkill` and by what Windows records as each leftover's parent ([`stopping-a-program-and-all-it-started.ts`](stopping-a-program-and-all-it-started.ts)).

And it unpacks a tar archive with whichever `tar` comes first, in the archive's own folder ([`unpacking-an-archive-with-whichever-tar-comes-first.ts`](unpacking-an-archive-with-whichever-tar-comes-first.ts)): Git Bash's `tar`, on Windows, can't be given a path such as `C:\...`.

## Its command

- `tsx tools/starting-a-program/a-program-started-with-variables-set.ts NAME=value program …` starts a package's program with variables set, on any computer; `npm run test:full` and `npm run test:quarantine` use it. Windows' own shell, which npm uses there, can't run `NAME=value program`.

## What it uses, and what uses it

- It uses: no other tool.
- Used by: [`checking-the-code/`](../checking-the-code/README.md), [`mutants/`](../mutants/README.md), [`proof/`](../proof/README.md), [`the-changed-tests-at-several-seeds/`](../the-changed-tests-at-several-seeds/README.md), [`the-dev-server/`](../the-dev-server/README.md), [`the-maps-of-the-imports/`](../the-maps-of-the-imports/README.md), [`the-ratchet/`](../the-ratchet/README.md) and [`the-seeded-games-their-setup-and-their-figures/`](../the-seeded-games-their-setup-and-their-figures/README.md).

## How to use it

Pass what `npm(args)`, `npx(args)` or `packageProgram(root, package, program, args)` returns to `execFileSync` or `spawn`, as
[`checking-the-code/check.ts`](../checking-the-code/check.ts) does; why, in
[`starting-a-program-on-any-computer.ts`](starting-a-program-on-any-computer.ts). A static test keeps the forms Windows
can't start out of the checks and the tests
([`every-program-is-started-in-a-way-windows-can-run-too.test.ts`](../../tests/static/every-program-is-started-in-a-way-windows-can-run-too.test.ts)).

To stop a program and all it started, start it with `startStoppable(command, options)` and stop it with
`stopWithAllItStarted(child, signal)`, as [`mutants/run.ts`](../mutants/run.ts) does; nothing else stops a process
group (the same static test checks it).
