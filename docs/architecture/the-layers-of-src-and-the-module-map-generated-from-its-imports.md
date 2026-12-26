# The layers of `src/` and the module map generated from its imports

Which folder of `src/` may import which is checked by dependency-cruiser: `npm run lint:arch`, in CI's static job and
in `npm run check`, with its rules in `.dependency-cruiser.mts`, every one an error. The overview of the parts is in
[ARCHITECTURE.md](../ARCHITECTURE.md).

## The layers

- **`content/`** (the data file) imports nothing.
- **`engine/`** imports only `engine/` and `content/`; **`engine/rules-on-plain-values/`**, the rules the player portal
  shares, only itself and `content/`.
- **`engine/rules/`**, the rule registry ([the rule registry](the-rule-registry-and-the-one-source-for-shared-rules.md#the-rule-registry)),
  imports only itself, `engine/rules-on-plain-values/` and `content/`: an effect reaches the dice, the turn's state, a
  report or a hero's items only through what its stage and its runner are handed. Each family's registry and its folder
  are there (`unit-abilities/`, `magic-items/`, `spells/`, `discoveries/`, `guardian-perks/`, `alignment-abilities/`,
  `race-gifts/`, `the-economy/`, `the-imperial-titles/`, `the-minor-titles/`); the discoveries'
  unit-class tests are in `engine/rules-on-plain-values/`.
- **`views/`** imports only `views/`, `engine/` and `content/`, and no file that resolves an order, a battle or a fight,
  plays a bot or a turn step, or holds the save code, the dice or the clock (`orders/`, `battle/`, `personal-combat/`,
  `bots/`, `turn/`, `saves/`, `run-turn.ts`, `rng.ts`, `clock.ts`, `world/generate.ts`) but their facts files; the
  prose, **`views/prose/`**, only itself, the engine's facts files (`the-facts-*.ts`), `engine/rules-on-plain-values/`
  and `content/`. Both let a type-only import through. The realm's view (`playerView`, in `engine/sight/`) keeps the
  views' rule, and their lint rule on reading the turn's log. **`shared/`** only `shared/`, `views/`,
  `engine/rules-on-plain-values/` and `content/`.
- **`schemas/`** holds the world's types, the bots' weights' shape, and what a realm chooses in the orders form: any
  folder may import it with `import type` (TypeScript erases it), and none another way but the save's upgrade
  (`engine/saves/upgrade-a-saved-game-and-check-it.ts`), whose check at load parses with it.
- **`db/`** imports only `db/` and `schemas/`, and only the pages' code (`ui/`) imports `db/`. Only `db/` may import
  `@supabase/supabase-js`, and imports only its types: each page makes its client and its `Db` through `db/`.
- **A page's code** (`ui/<page>/`) imports no other page's but `ui/shared/`, which imports only itself. **Only the GM
  page imports the engine** (it runs the turn and edits the world); the player portal, the Hall of Fame, the
  Overlord page and the rulebooks' code (`rulebook/`) reach it only through `shared/` and `views/`.
- **No cycle through imports that bring code**: a cycle of `import type` only is let through. Every import resolves.

## The known findings

A finding the rules let through is listed in `.dependency-cruiser-known-violations.json`
(`--ignore-known`). The list is empty, so every import is checked. No code has an import cycle, and the
no-cycle rule keeps it so. The ratchet counts the list (`knownArchitectureViolations`), so it only shrinks, and a static
test fails while it holds a finding that no longer occurs.

- **When you fix one,** remove it in the same pull request with `npx --no-install depcruise src --baseline
  --baseline-mode shrink-only`. Never add a finding to the list.
- **A cut that leaves part of a cycle** may make dependency-cruiser report some of the findings that stay along another
  path, which shrink-only mode can't follow (dependency-cruiser reports a cycle once, along one path, and matches a
  known one by its set of files). Then rewrite the list with `npx --no-install depcruise src --baseline`, check that
  every entry it adds is a cycle among the files still in the cycle and that every import on it was there before, and
  name in the pull request any import the cut adds inside the cycle. A cut that ends a cycle needs only shrink-only mode.

## Unused code

knip finds it (`npm run knip`, `knip.ts`): files nothing imports, exports nothing reads (an export read in its own file
counts as used) and dependencies nothing uses, from the pages' real entries. The ratchet counts what it finds
(`unusedCode`), so it only falls.

**knip cannot see into the modules a test holds whole** (a stand-in with `vi.spyOn` on the module, or the module kept
under one name): it counts their every export as used, so an export nothing reads there is in no count, and only
reading the module finds it. [The list of them](../../tests/the-modules-knip-cannot-see-into.json) is kept true by
`tests/static/the-architecture-rules-refuse-planted-imports-cycles-and-unused-code.test.ts`, which plants an export in
every module of `src/`. It cannot see into the pages' entries or the generated database types either: `knip.ts`
names those.

## The module map

Generated from the imports by dependency-cruiser (one box a folder; an arrow is an import, `import type` included).
`tests/static/the-module-map-in-its-topic-file-is-generated-from-the-imports.test.ts` fails when it differs from the
code; rewrite it with `npx tsx tools/the-maps-of-the-imports/module-map.ts --write`.

<!-- The module map: generated from the imports by npx tsx tools/the-maps-of-the-imports/module-map.ts --write. Don't edit it by hand. -->

```mermaid
flowchart LR

subgraph src["src"]
  subgraph src_content["content"]
    src_content_[" "]
  end
  subgraph src_db["db"]
    src_db_[" "]
  end
  subgraph src_engine["engine"]
    src_engine_[" "]
    subgraph src_engine_rules_on_plain_values["rules-on-plain-values"]
      src_engine_rules_on_plain_values_[" "]
    end
    subgraph src_engine_rules["rules"]
      src_engine_rules_[" "]
    end
  end
  subgraph src_rulebook["rulebook"]
    src_rulebook_[" "]
  end
  subgraph src_schemas["schemas"]
    src_schemas_[" "]
  end
  subgraph src_shared["shared"]
    src_shared_[" "]
  end
  subgraph src_ui["ui"]
    subgraph src_ui_gm["gm"]
      src_ui_gm_[" "]
    end
    subgraph src_ui_leaderboard["leaderboard"]
      src_ui_leaderboard_[" "]
    end
    subgraph src_ui_overlord["overlord"]
      src_ui_overlord_[" "]
    end
    subgraph src_ui_player["player"]
      src_ui_player_[" "]
    end
    subgraph src_ui_shared["shared"]
      src_ui_shared_[" "]
    end
  end
  subgraph src_views["views"]
    src_views_[" "]
  end
end
src_engine_-->src_content_
src_engine_-->src_schemas_
src_engine_-->src_engine_rules_on_plain_values_
src_engine_-->src_engine_rules_
src_engine_rules_on_plain_values_-->src_content_
src_engine_rules_-->src_content_
src_engine_rules_-->src_engine_rules_on_plain_values_
src_rulebook_-->src_ui_shared_
src_schemas_-->src_content_
src_shared_-->src_engine_rules_on_plain_values_
src_ui_gm_-->src_db_
src_ui_gm_-->src_engine_
src_ui_gm_-->src_engine_rules_on_plain_values_
src_ui_gm_-->src_ui_shared_
src_ui_gm_-->src_content_
src_ui_gm_-->src_views_
src_ui_gm_-->src_schemas_
src_ui_leaderboard_-->src_db_
src_ui_leaderboard_-->src_ui_shared_
src_ui_overlord_-->src_db_
src_ui_overlord_-->src_ui_shared_
src_ui_player_-->src_content_
src_ui_player_-->src_ui_shared_
src_ui_player_-->src_shared_
src_ui_player_-->src_db_
src_views_-->src_engine_
src_views_-->src_engine_rules_on_plain_values_
src_views_-->src_engine_rules_
src_views_-->src_schemas_
src_views_-->src_content_
```

<!-- End of the module map. -->
