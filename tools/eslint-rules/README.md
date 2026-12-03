# The project's own lint rules

The ESLint plugin `kc`: rules that refuse a mistake this project has made before. For example, one refuses `Math.random` in the code, so every die is rolled by the seeded dice. Each rule is one file; `index.ts` gathers them.

## Its command

- None of its own: `eslint.config.js` loads the plugin, so `npm run lint` and `npm run check` run the rules.

## What it uses, and what uses it

- It uses: no other tool.
- Used by: no tool: `eslint.config.js`.

## How to use it

[The toolchain, the checks and the harness](../../docs/architecture/the-toolchain-the-checks-and-the-harness.md).
