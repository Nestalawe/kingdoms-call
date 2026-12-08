# The Claude Code hooks

What Claude Code runs on its own while an agent works: after each edit, the type check, lint and format on that file; before a session stops, the quick check (`npm run check` without its tests). `.claude/settings.json` names these files, so the folder keeps its name.

## Its commands

- `after-edit.ts`, run after each edit.
- `before-stop.ts`, run before a session stops.
- `input.ts` holds what Claude Code sends a hook; it is not a command.

## What it uses, and what uses it

- It uses: [`checking-the-code/`](../checking-the-code/README.md).
- Used by: no tool: Claude Code, through `.claude/settings.json`.

## How to use it

[The toolchain, the checks and the harness](../../docs/architecture/the-toolchain-the-checks-and-the-harness.md).
