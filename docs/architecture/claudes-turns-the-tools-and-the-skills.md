# Claude's turns: the tools and the skills

The tools that let Claude (or a person) read and play a realm's turn in a seeded, made-up game, outside the site: the
bots' improvement machinery's "Claude's turns" part (BOT-C1 to C8, in
[its requirements](../explorations/the-bots-improvement-machinery-its-intent-its-outcome-and-its-requirements.md)).
Each tool gets a section here as it is built. Built today: the first, which shows a realm's turn.

**What every tool here keeps to.** It sees only what the realm sees (R-043): its output folder holds the realm's
report, its view, the orders its form offers and a digest, never the saved game, which stays in the tool's memory. It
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
