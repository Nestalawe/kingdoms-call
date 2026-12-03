# Claude's turns: the tools and the skills

The tools that let Claude (or a person) read and play a realm's turn in a seeded, made-up game, outside the site: the
bots' improvement machinery's "Claude's turns" part (BOT-C1 to C8, in
[its requirements](../explorations/the-bots-improvement-machinery-its-intent-its-outcome-and-its-requirements.md)).
Each tool gets a section here as it is built. Built today: a realm's turn shown, an orders file checked and played,
and a played game recorded and replayed.

**What every tool here keeps to.** It sees only what the realm sees (R-043): its output folder holds the realm's
report, its view, the orders its form offers, a digest and the orders the realm itself gave, never the saved game, which stays in the tool's memory. It
plays only the balance matrix's seeded games, with made-up names, and reads no database, no Supabase and no network
(BOT-C6; a static test reads its files for it). It runs only by hand, on a maintainer's or a session's machine: no CI
job runs it.

## A realm's turn: its report, its view and the orders its form offers

```
npm run build        # once: the order form is booted from site/
npm run claude-turn -- --game bots-05 --realm 2 --turn 9 --out /tmp/a-turn
```

It plays the balance matrix's game `bots-05` from its seed in the engine's vm (no page), as the matrix's second half
plays it (`tools/balance/every-realm.ts`), up to turn 8, and writes what realm 2 reads to give its orders for turn 9:

| File | What it holds |
|---|---|
| `sheet.md` | The digest, 15 KB at most: read it first. The realm's treasury, its heroes (where, health, skills, armies), its land, the realms it knows, each hero's orders with how many targets each offers, a bot realm's own orders, then the last turn's lines as far as the room goes. Each section has its room and keeps its lines whole; one cut short ends with how many it left out and the file that holds them ("… 9 more heroes in offered.json") |
| `report.json` | The report the realm reads, as its slot holds it (50 to 400 KB a turn) |
| `view.json` | What the realm may see of the world: `playerView`'s output (`src/views/what-each-realm-may-see-of-the-world.ts`), from which the report is built. BOT-V1 decides what a bot reads; until it does, this is the view |
| `offered.json` | Each hero's orders by name, with their targets, as the player portal's form offers them in his first phase |
| `bot.json` | A bot realm only: the orders it gave on turn 9 (as the turn's statistics keep them) and the bots' record of their choices (B-17b) |

- `--game` takes any id of the matrix (`bots-00` to `bots-47`, `scripted-00` to `scripted-11`; set A's seeds, then
  set B's); `--seed N` plays the same set-up with other dice. The turn is 2 or later (the first turn's report is made
  with the world, by no turn). In a scripted game realm 0 plays the matrix's scripted orders and the rest are bots.
- **The orders and their targets come from the form itself** (no copy of it): the names from the form's own function
  (`theOrdersTheFormOffersAHero`), the targets from the player portal booted in jsdom on a stand-in client that holds
  only this game and this realm. Each order is chosen in the hero's first phase as a player chooses it and its target
  field read: a list (`"a list"`), the Recruit Armies boxes (`"boxes"`), a field the player types in (`"typed"`), or no
  target (`"none"`). A later phase's targets hang on where the earlier phases take the hero, so only the first phase
  is read here.
- **How the view is caught:** in the vm, `playerView` is stood in by a wrapper that keeps each realm's view as the
  report's builder asks for it; nothing in the engine changes, and the report and view come from the same turn.
- **Its time here:** 1 to 2 s to replay a game to its turn; the form 1.4 to 4.2 s, growing with the realm's heroes;
  3 to 6 s in all (5.3 s for a realm of 18 heroes). A run on `bots-05`, realm 2, turn 9 wrote `report.json` 127 KB, `view.json` 107 KB, `offered.json`
  50 KB, `bot.json` 12 KB and `sheet.md` 15 KB; a quiet turn's sheet is shorter (`scripted-05`, realm 0, turn 12: 4 KB).
- **Its code** is in `tools/claudes-turns/`: the replay (`a-realms-turn-replayed-from-its-seed-in-the-engines-vm.ts`),
  the booted form (`the-orders-the-booted-form-offers-a-realms-heroes.ts`), the sheet
  (`the-sheet-a-person-or-claude-reads-first-of-a-realms-turn.ts`) and the command (`claude-turn.ts`). Each part has its
  test at the lowest level that can hold it ([the list of tests](../../tests/every-test-its-level-and-what-it-checks.md),
  "claudes-turn"); the replay's is a case in `tests/unit/engine-purity.test.ts`, which already plays a game in the vm:
  a bot realm's report hashes as the matrix's every-realm baseline holds it.

## An orders file: checked as the form would check it, then played

```
npm run claude-turn -- --game scripted-05 --realm 0 --turn 5 --orders /tmp/orders.json --out /tmp/turn-6
```

The same command, given the orders a realm chose for turn 5, checks them, plays turn 5 and writes what the realm
reads for turn 6. Only the realm a person plays takes an orders file: realm 0 of a scripted game (`scripted-00` to
`scripted-11`). The other realms are bots, and play as the bots do.

**The orders file** is JSON: what the realm chose in the form (the shape `WhatTheRealmChose`, in
`src/schemas/what-a-realm-chooses-in-the-orders-form-and-the-parts-of-the-saved-state-the-form-reads.ts`), plus each
hero's name beside his id, as the writer read it in the report:

```json
{ "names": { "1": "Brannoc the Grey" },
  "orders": { "1": [{ "action": "Move", "target": "prov:4" }, { "action": "Explore", "target": "" }, null, null, null] },
  "plans": {}, "heirPoints": {}, "discoveryChoices": {}, "diplomacy": {} }
```

Each phase holds an order by its name in the form, with the value of its target field (as `offered.json` lists them),
or `null` for a phase left at "— Choose —". The file is parsed strictly: a misspelt field stops the tool.

**What is refused**, each with its reason in the game's words (`refused.json`, and on the screen):

- a hero who is not one of the realm's, or who has fallen: all his orders, his plan and an heir's points;
- a hero whose name in the file is not his name in the report: the same. In a game that has drifted from the one the
  orders were written for, hero 7 can be another man, and his orders are not played on him;
- one phase's order that is not in the hero's order list in that phase, or whose target the form does not offer
  there. The form judges it (the booted player portal, as for `offered.json`: no copy of its rules), phase by phase,
  each order given as a player gives it after the phases before it, so a target is judged from where the earlier
  orders take the hero. A Recruit Armies target names its units joined by commas, as the form sends the boxes
  ticked: one free box a unit. That phase alone is refused, and reads "— Choose —": the turn plays it as Defend. An
  order in a phase the form locks (before a hero hired this turn may act) is refused the same way;
- an order the form would take but the tool can't yet send as the form would (KD-599): a Search Feature, a Search
  Lair after a Move in an earlier phase (the form sends the province the Move takes him to), and the orders of a hero
  hired, raised or charmed this turn (`hired_…`, `resurrect_…`, `charm_…`).

Everything else is played. The tool builds the orders the player portal would send from the choices left
(`theOrdersThePlayerPortalSends`, the copy of the form the matrix's scripted realm uses, held to the portal by its page
test), checks them against the shape a realm's orders must have (`OrdersARealmSubmitsSchema`), and sends them through
the realm's slot row as the matrix sends its scripted orders. The turn's own checks of a realm's orders still run
after.

**What it writes:** turn 6's `report.json`, `view.json`, `offered.json` and `sheet.md`, as above, and beside them
`refused.json` (each refusal: the hero, the phase or none, the order, and why) and `sent.json` (the orders the turn
played, as the portal would have sent them: for every order the check lets through, the copy sends what the portal
does).

- **Not checked here:** the declarations, the research picks, the plans' fields and an heir's points are sent as the
  file gives them; the turn checks them as it checks any realm's (`src/engine/turn/set-up-the-turns-start-repairs-and-the-merge-of-the-realms-orders.ts`).
  A target the player types in (a rite's words, an army to pick up) is taken as typed, as the form takes it.
- **Its time here:** about 3 s in all for `scripted-05`, turn 5: the replay under 1 s, the form and the turn under 2 s.
  An orders file of three heroes, one of them sent to a province that isn't on his list, played with the one refusal:
  `Move "prov:99999" is not a choice the form offers Zorath the Black in Late Summer`.
- **Its code:** the check is `an-orders-file-checked-as-the-player-portals-form-would.ts`; the form's verdicts are the
  booted form's `judge`; the turn is played by the replay's `aReplayedGame(...).playTheTurn(choices)`. Its test is a
  page test on a staged report, one planted fault of each kind
  (`tests/page/claudes-orders-file-refused-where-the-booted-form-would-refuse-it-the-rest-kept.test.ts`).

## A played game: recorded turn by turn, and replayed exactly

```
npm run claude-turn -- --game scripted-05 --realm 0 --turn 5 --record /tmp/game.json --out /tmp/turn-5
npm run claude-turn -- --game scripted-05 --realm 0 --turn 5 --orders /tmp/orders.json --record /tmp/game.json --out /tmp/turn-6
npm run claude-turn -- --replay /tmp/game.json
```

`--record <file>` keeps the game of the realm a person plays (realm 0 of a scripted game) in one file, from turn 1 to
the last turn played. Without `--orders` (the first line) it holds turns 1 to 4, the matrix's scripted orders; with
`--orders` (the second line) turn 5 joins them, played on the orders file. A file that is there already must hold
turns 1 to T - 1 of the same game, seed and realm: the replay sends its orders for those turns, and turn T is added.
So a game is played a turn at a time, each command one turn further on.

**What a recording holds** (JSON, one line a turn, so a diff shows the turns that changed):

- the game's id in the matrix, its seed, the realm, and the engine's commit it was made on (said too when `src/` had
  edits not committed);
- for each turn: the orders the turn played, as the player portal sends them (`sent`); the choices they were built
  from, an orders file with each hero's name beside his id (`chose`); and one line saying why (`reason`: the orders
  file's own `reason` field, or, for a turn the matrix's scripted realm gave, which heroes it ordered and whom it
  hunts);
- the saved game's hash after the last turn (`savedGameHash`: its play and its words apart, as the balance matrix
  hashes a save). The saved game itself is never written (R-043).

**`--replay <file>`** makes the game again from its seed, sends the recorded orders for each turn as they were sent,
lets the bots play as they do, and says whether it ends on the recorded hash (on the same engine it does, with nobody
choosing). A recorded hero whose name is not his name in the replayed game is reported as a misfit: in a game that has
drifted, his id may be another man's. `--update` rewrites the hash, unless there is a misfit: then the recording no
longer fits the game, and a new hash would hide it.

- **The committed recording**
  (`tests/fixtures/the-games-claudes-tools-recorded-turn-by-turn/scripted-05-six-turns-of-the-scripted-realm-a-stand-in.json`,
  about 12 KB, outside `tests/balance/`, so a new recording alone plays no balance matrix) is six turns of `scripted-05`, the scripted realm's orders, a stand-in until a game Claude plays by hand
  (B-17am) replaces it. A case in `tests/unit/engine-purity.test.ts` replays it to its hash, and checks that with turn
  3's orders taken out the replay ends on another hash, so the replay is sending the recorded orders, not the
  scripted ones; that a hero renamed in it is reported as a misfit; and that it is written out again byte for byte. It was made on a Mac; CI replays it on Linux, so the replay is the same on two machines.
- **The hash moves with play.** An engine change that changes any seeded game changes the replay's end too, as it
  changes the matrix's baselines: `npm run balance:update` rewrites it with them (after the baselines, it runs
  `npm run claude-turn:update`, `--replay` on the committed recording with `--update`), and the PR commits it. The
  orders are never rewritten.
- **Its time here:** under a second to replay the six turns; a few seconds for a command that records and boots the
  form.
- **Its code:** the recording and its replay are
  `a-played-game-recorded-turn-by-turn-and-replayed-exactly.ts`; the turns it keeps come from the replay's
  `aReplayedGame`, which takes a recording's turns as its fourth argument.
