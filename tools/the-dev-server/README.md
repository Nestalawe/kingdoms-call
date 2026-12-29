# The dev server

Serves the pages with Vite's dev server while you work, against your local database only. It refuses to start until `public/dev/kc-config.js` names a local database, so it can never reach the live one.

## Its command

- `npm run dev` (and `npm run dev -- config`, which writes `public/dev/kc-config.js` for the local database).

## What it uses, and what uses it

- It uses: [`building-the-site/`](../building-the-site/README.md) (the same options as the build) and [`starting-a-program/`](../starting-a-program/README.md) (the Supabase CLI, for `config`).
- Used by: no tool.

## How to use it

[The build: `src/` becomes `site/`](../../docs/architecture/the-build-from-src-to-site.md).
