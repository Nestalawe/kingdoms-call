# The maps of the imports

Two maps drawn from the code, so neither can drift from it. The module map shows which folder of `src/` imports which. The tools map, in [tools/README.md](../README.md#which-tool-uses-which), shows which tool uses which. A static test fails when either map differs from the imports.

## Its commands

- `npx tsx tools/the-maps-of-the-imports/module-map.ts --write` rewrites the module map.
- `npx tsx tools/the-maps-of-the-imports/the-tools-map.ts --write` rewrites the tools map.

## What it uses, and what uses it

- It uses: [`starting-a-program/`](../starting-a-program/README.md).
- Used by: no tool: the two static tests.

## How to use it

[The layers of `src/` and the module map](../../docs/architecture/the-layers-of-src-and-the-module-map-generated-from-its-imports.md); the tools map: [tools/README.md](../README.md).
