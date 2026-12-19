# Building the site

Turns the site's source in `src/` into the published site in `site/`, with Vite. Every test opens the built site, so this is the first thing `npm test` does. It is also a library: the dev server, the balance matrix's games and the proof tools build the site through it.

## Its command

- `npm run build` builds `site/` from `src/`. `KC_BUILD_COMMIT`, `KC_BUILD_TIME` and `KC_RULES_CHANGED` override the commit, its time and the rulebooks' date ([Versions](../../docs/architecture/the-database-and-what-it-holds.md#versions)).

## What it uses, and what uses it

- It uses: no other tool.
- Used by: [`the-dev-server/`](../the-dev-server/README.md), [`the-seeded-games-their-setup-and-their-figures/`](../the-seeded-games-their-setup-and-their-figures/README.md) and [`proof/`](../proof/README.md).

## How to use it

[The build: `src/` becomes `site/`](../../docs/architecture/the-build-from-src-to-site.md).
