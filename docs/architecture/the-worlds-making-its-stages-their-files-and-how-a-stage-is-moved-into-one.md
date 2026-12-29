# The world's making: its stages, their files, and how a stage is moved into one

`generateNewGame` (`src/engine/world/generate.ts`) makes a new world at Turn 0 in seventeen stages, S0 to S17 with no
S12: the set-up, the capitals, each home's ring, the provinces, and so on to the naming pass. Each stage is a function in
a file of its own in `src/engine/world/the-worlds-making/`. **The stages' list**,
`the-stages-in-the-order-they-run.ts` beside them, is the one home of their order, their ids and their names in game
terms: each entry is a stage's id, what it makes, and its function, in a typed `as const` list. `generateNewGame` takes
the stages' functions from the list as it starts, each under its own name, and calls them in the list's order,
threading each stage's results to the next. The world proof's stage table
([tools/proof/the-worlds-makings-stages.ts](../../tools/proof/the-worlds-makings-stages.ts)) and the world-making
counts' list read their stages from the list's text. This file is the shape every stage takes.

## Where a stage lives

- **One file a stage**, or one file for a few short stages, named `sNN-<what it makes, in game terms>.ts`, two
  digits: `s01-the-capitals-placed-as-far-apart-as-the-map-allows.ts`. Its function has the same words in camel case
  (`theCapitalsPlacedAsFarApartAsTheMapAllows`). The name must be unique in `src/`: the world proof finds a die's stage
  by the name of the function that drew it.
- **What two or more stages read** is in
  `what-every-stage-shares-the-shapes-it-hands-on-and-its-two-checks.ts`: the shapes the stages hand on (a realm as
  the setup hands it, a cell of the grid, a terrain, a ring cell's tailoring, a province as the world makes it, a
  hero as the world makes him) and the two checks `theCardDealt` and `theOneMadeSure`. A type only one stage reads
  stays in that stage's file (`ALayoutsScore`, in S1's).
- **The wild beasts' dealer** (R-252), which several stages call, is in
  `the-wild-beasts-dealt-the-least-dealt-first.ts`: a stage that gives a province a beast deals it from the one count
  of the beasts on the map, which S0 makes and `generateNewGame` hands to each stage that reads it (never saved), and
  a stage that takes a beast off the map gives it back.
- **Two wild provinces of a kind never touch** (R-253): S3 places its wild cells so; the stages that make a
  province wild later (S9, S10) ask `two-wild-provinces-of-a-kind-never-touch.ts` before they choose a cell. Two
  cells are taken without asking (R-441), and neither ends beside one of its kind: S9 gives a home its wild neighbour
  and turns the same-kind province it would touch into a people's; S10, where nothing else qualifies, changes the kind
  of the ring's one wild province, which has none of that kind beside it.
- **The picking farthest first**, `src/engine/world/the-cells-picked-farthest-first-none-beside-another-of-its-kind.ts`,
  is the one rule that spreads a kind of place as evenly as the map allows: each pick is the cell, of those that may
  take one, farthest in steps from every one placed so far. S3's wild country pass, the ritual sites and the barrows
  each call it with their own test of a cell that may take one (R-253, R-501, R-502).
- **The ritual sites and the barrows** are passes of their own, in files beside the stages' folder, which S17 calls:
  the ritual sites first, once the homes and the wild country are final (`the-ritual-sites-placed-in-a-world-with-a-pagan-realm.ts`,
  the Pagan home's neighbour site from S9 counted first, R-227), the barrows once the lairs are stocked
  (`the-barrows-placed-in-a-world-with-an-undead-realm.ts`). Each draws no die in a world without its creed.
- **A stage's file never imports `generate.ts`**: that would be an import cycle, which `npm run lint:arch` refuses. So
  a helper of `generate.ts`'s top level that a stage calls moves to a file of its own beside the stages, and
  `generate.ts` re-exports it for its other callers (the sea share the GM picks, `normSeaPct`, which S0 reads).
- **Module state stays where it is** (`_usedHeroNames` and the other name pools in `src/engine/names.ts`).

## A stage's shape

- **It takes one typed object** of what it reads from the setup and the earlier stages, an interface beside it named
  `What<the stage>Reads` (`WhatTheCapitalsPlacementReads`). The object is unpacked in the function's parameter, so the
  body reads each value under the name `generateNewGame` gives it.
- **It returns an object of what the later stages read**, its type inferred, and `generateNewGame` unpacks it under the
  same names. A value the stage uses only itself (S1's `homeMin`) stays inside.
- **Code moved into a stage is cut and pasted**: the same statements in the same order, the same dice, the same
  writes. No statement is improved, no condition simplified and no loop restructured.
- **What the stages share is passed, never copied.** An array or object that later stages change (`provinces`, S2's
  ring tailoring `constraint`, the heroes) is handed on and changed in place: a copy would change what a
  later stage sees.
- **A function a later stage calls** (`pickLand`, `neighbourCells`, the naming functions S17 runs) is made in its
  stage and returned. A stage that calls it gets it in its input. A function that reads `cols` or `rows`
  is made after them, with the same values.
- **A value a later stage fills** stays a `let` in `generateNewGame` and is handed in, or is returned by the stage that
  fills it. Never `as` or `!`.
- **`generateNewGame` calls the stages in the list's order** and threads their results from one to the next. Each call
  names what its stage reads: the stages read and make different things, so one loop over the list would need one
  state object with every field optional, read with `!` or a cast.

## Adding a stage

1. **Its file and its function**, in the shape above.
2. **One entry in the stages' list**, at its place in the order: `{ stage: 'S<n>', inGameTerms: '…', run: <its
   function> }`, and the ids after it renumbered (they run S0, S1, … in order).
3. **Its name in the binding from the list at the start of `generateNewGame`** (as the world is made, not as
   `generate.ts` loads), at the same place, and **its call in `generateNewGame`**,
   with what it reads. The unit test
   `tests/unit/the-world-is-made-by-the-stages-its-list-holds-each-once-in-the-lists-order.test.ts` fails until the
   list, the binding and the calls agree, each stage once, in order.

The world proof's stage table and the counts' list read the new entry by themselves: neither needs an edit.

## What a row updates when it moves a stage

A row that moves code from one stage's file to another, or from `generate.ts` into a stage, updates these.

1. **The world proof** (`npm run proof:worlds -- --base <base branch>`) must show every case identical, stage by stage
   ([tools/proof/README.md](../../tools/proof/README.md#7-the-worlds-making-world-by-world)). Its stage table reads
   each stage's function from the list, and, for a base older than the stages' files, the line that opens each stage
   in `generate.ts` (its anchor).
2. **The world-making counts' list** (`THE_WORLDS_MAKINGS_FUNCTIONS_AND_TABLES` in `tools/the-ratchet/ratchet.ts`) reads the stages'
   functions from the list; a listed function or table outside it that moves keeps its entry at its new file, so no
   count falls by the move. The static test
   (`tests/static/the-code-the-worlds-making-rows-have-taken-holds-no-number-nor-list-and-every-listed-function-is-there.test.ts`)
   names the stage's new file wherever its lists name the file it left.
3. **A test that cuts or reads `generateNewGame`'s statements by name** reads them in the stage's function instead
   (`statementsBetween(<the stage's file>, <its function>, …)`), with every assertion and its seed kept. Cut code that
   uses a function from a file's top level gets it handed in (`sourceOf(<the file>, ['theOneMadeSure'])`), as it gets
   the content rows it reads. A test that reads the moved code in the GM page's code (`compactPage`) finds
   it there: the page's scripts are every file the page runs, the stages' files among them. Its line in [the list of tests](../../tests/every-test-its-level-and-what-it-checks.md)
   follows.
