# Claude's turns: the tools and the skills

The tools that let Claude (or a person) read and play a realm's turn in a seeded, made-up game, outside the site: the
bots' improvement machinery's "Claude's turns" part (BOT-C1 to C8, in
[its requirements](../explorations/the-bots-improvement-machinery-its-intent-its-outcome-and-its-requirements.md)).
Each tool gets a section here as it is built. Built today: a realm's turn shown, an orders file checked and played,
and a played game recorded and replayed.

**What every tool here keeps to.** It sees only what the realm sees (R-043): its output folder holds the realm's
report, its view, the orders its form offers, a digest and the orders the realm itself gave, never the saved game,
which stays in the tool's memory. It plays only the balance matrix's seeded games, with made-up names, and reads no
database, no Supabase and no network (BOT-C6; a static test reads its files for it). It runs only by hand, on a
maintainer's or a session's machine: no CI job runs it.

## A realm's turn: its report, its view and the orders its form offers

```
npm run build        # once: the order form is booted from site/
npm run claude-turn -- --game bots-05 --realm 2 --turn 9 --out /tmp/a-turn
```

It plays the balance matrix's game `bots-05` from its seed in the engine's vm (no page), as the matrix's second half
plays it (`tools/balance/every-realm.ts`), up to turn 8, and writes what realm 2 reads to give its orders for turn 9:

| File | What it holds |
|---|---|
| `sheet.md` | The digest, 15 KB at most: read it first. The realm's treasury, its heroes (where, health, skills, armies; a fallen one only as fallen, and where their body lies if the report says; a skeletal company marked), its land, the realms it knows, each hero's orders with how many targets each offers, a bot realm's own orders, then the last turn's lines as far as the room goes. Each section has its room and keeps its lines whole; one cut short ends with how many it left out and the file that holds them ("… 9 more heroes in offered.json") |
| `report.json` | The report the realm reads, as its slot holds it (50 to 400 KB a turn) |
| `view.json` | What the realm may see of the world: `playerView`'s output (`src/engine/sight/what-each-realm-may-see-of-the-world.ts`), from which the report is built. BOT-V1 decides what a bot reads; until it does, this is the view |
| `offered.json` | Each hero's orders by name, with their targets, as the player portal's form offers them in his first phase |
| `bot.json` | A bot realm only: the orders it gave on turn 9 (as the turn's statistics keep them) and the bots' record of their choices |

- `--game` takes any id of the matrix (`bots-00` to `bots-47`, `scripted-00` to `scripted-11`), on set A's seed (set
  B's ids are the same); `--seed N` plays the same set-up with other dice. The turn is 2 or later (the first turn's
  report is made with the world, by no turn). In a scripted game realm 0 plays the matrix's scripted orders and the
  rest are bots.
- **The orders and their targets come from the form itself** (no copy of it): the names from the form's own function
  (`theOrdersTheFormOffersAHero`), the targets from the player portal booted in jsdom on a stand-in client that holds
  only this game and this realm. Each order is chosen in the hero's first phase as a player chooses it and its target
  field read: a list (`"a list"`), tick boxes (`"boxes"`: Recruit Armies' units, Hunting Rumours' lairs, the companies
  of a pick-up or a hand-over), a list for each slot (`"slots"`: Equip Items' items, a slot that holds two there twice),
  a field the player types in (`"typed"`), or no target (`"none"`: Rest, or Pick Up Army where no garrison stands, whose
  field is read-only or disabled). Recruit Armies also lists where its companies may muster, as `musterTo`. An order
  with a second field lists its choices as `second`: who takes the companies, or, on each spell, where it may be cast. A
  later phase's targets hang on where the earlier phases take the hero, so only the first phase is read here.
- **How the view is caught:** in the vm, `playerView` is stood in by a wrapper that keeps each realm's view as the
  report's builder asks for it; nothing in the engine changes, and the report and view come from the same turn.
- **Its time here:** 1 to 2 s to replay a game to its turn; the form 1.4 to 4.2 s, growing with the realm's heroes; 3
  to 6 s in all (5.3 s for a realm of 18 heroes). A run on `bots-05`, realm 2, turn 9 wrote `report.json` 127 KB,
  `view.json` 107 KB, `offered.json` 50 KB, `bot.json` 12 KB and `sheet.md` 15 KB; a quiet turn's sheet is shorter
  (`scripted-05`, realm 0, turn 12: 4 KB).
- **Its code** is in `tools/claudes-turns/`: the replay (`a-realms-turn-replayed-from-its-seed-in-the-engines-vm.ts`),
  the booted form (`the-orders-the-booted-form-offers-a-realms-heroes.ts`), the sheet
  (`the-sheet-a-person-or-claude-reads-first-of-a-realms-turn.ts`) and the command (`claude-turn.ts`). Each part has
  its test at the lowest level that can hold it ([the list of
  tests](../../tests/every-test-its-level-and-what-it-checks.md), "claudes-turn"); the replay's is a case in
  `tests/unit/engine-purity.test.ts`, which already plays a game in the vm: a bot realm's report hashes as the matrix's
  every-realm baseline holds it.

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

Each phase holds an order by its name in the form, with the value of its target field and, as `extra`, of its second
field (as `offered.json` lists them), or `null` for a phase left at "— Choose —". The file is parsed strictly: a
misspelt field stops the tool.

**What is refused**, each with its reason in the game's words (`refused.json`, and on the screen):

- a hero who is not one of the realm's, or who has fallen: all his orders, his plan and an heir's points;
- a hero whose name in the file is not his name in the report: the same. In a game that has drifted from the one the
  orders were written for, hero 7 can be another man, and his orders are not played on him;
- one phase's order that is not in the hero's order list in that phase, or whose target or `extra` the form does not
  offer there. The form judges it (the booted player portal, as for `offered.json`: no copy of its rules), phase by
  phase, each order given as a player gives it after the phases before it, so a target is judged from where the earlier
  orders take the hero. A target of tick boxes names the boxes joined by commas, as the form sends them: one free box
  each (a unit named twice takes two). An Equip Items is refused if no free slot lists an item it names. That phase alone is refused, and reads "— Choose —": the turn plays it as
  Defend. An order in a phase the form locks (before a hero hired this turn may act) is refused the same way;
- the orders of a hero hired, raised or charmed this turn, under his card's id (`hired_<hero>_via_<hirer>_ph<phase>`,
  `resurrect_…`, `charm_…`, as the form names it), are judged the same way, once the order that makes the card is
  given; a card no order made is refused. A card's name is not checked: the report lists no such hero yet.

Everything else is played. The tool gives the choices left to the same booted form, as a player gives them (an heir's
points, the orders phase by phase, the plans, the research leads, the declarations), submits, and reads back what the
form wrote to the realm's row: so every order the form takes is sent as the form sends it (a Search Lair after a Move
names the province the march takes the hero to; a hired hero's card carries his orders). It checks them against the
shape a realm's orders must have (`OrdersARealmSubmitsSchema`) and sends them through the realm's slot row as the
matrix sends its scripted orders. The turn's own checks of a realm's orders still run after.

**What it writes:** turn 6's `report.json`, `view.json`, `offered.json` and `sheet.md`, as above, and beside them
`refused.json` (each refusal: the hero, the phase or none, the order, and why) and `sent.json` (the orders the turn
played: what the booted form sent).

- **The other choices:** the plans, an heir's points, the research leads and the declarations are given to the form as
  a player gives them. Each one the form doesn't take is in `refused.json` with its reason (its `choice` says which),
  and the rest is played as the form sent it: a tactic, its spell, a school, duel stance, Victor's Choice or Take
  captives it doesn't offer the hero, a point past an heir's limits (4 in all, 2 in one skill), a lead or a declaration
  it doesn't offer that turn (none on turn 1). The turn then checks them as it checks any realm's
  (`src/engine/turn/set-up-the-turns-start-repairs-and-the-merge-of-the-realms-orders.ts`). A target the player types
  in is taken as typed, as the form takes it; one given to an order that takes none (a Rest with a province) is
  refused.
- **Its time here:** about 3 s in all for `scripted-05`, turn 5: the replay under 1 s, the form and the turn under 2 s.
  An orders file of its two heroes, one of them sent to a province that isn't on his list, played with the one refusal:
  `Move "prov:99999" is not a choice the form offers Draven the Damned in Late Summer`.
- **Its code:** the check is `an-orders-file-checked-as-the-player-portals-form-would.ts`; the form's verdicts are the
  booted form's `judge`, and what it sends its `sends`; the turn is played by the replay's
  `aReplayedGame(...).playTheTurn(sent)`. Its tests are page tests on a staged report: one planted fault of each kind
  (`tests/page/claudes-orders-file-refused-where-the-booted-form-would-refuse-it-the-rest-kept.test.ts`), and the
  orders a copy of the form couldn't send, sent as the form sends them, and the choices the form doesn't take
  (`tests/page/claudes-turn-tool-sends-the-orders-the-booted-form-sends.test.ts`). The steps that give the form a
  realm's choices (`theChoicesGivenToTheForm`) are also the ones the matrix's copy of the form is held to the portal
  by (`tests/page/the-scripted-realm-sends-what-the-player-portal-sends.test.ts`), so every kind of choice is tested.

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
choosing). A recorded hero whose name is not his name in the replayed game is reported as a misfit (a card's name is
not looked for, as in the check): in a game that has drifted, his id may be another man's. `--update` rewrites the
hash, unless there is a misfit: then the recording no longer fits the game, and a new hash would hide it.

- **The committed recording**
  (`tests/fixtures/the-games-claudes-tools-recorded-turn-by-turn/scripted-05-realm-0-turns-2-to-7-played-by-claude-with-the-skill-that-plays-a-realm.json`,
  16 KB, outside `tests/balance/`, so a new recording alone plays no balance matrix) is seven turns of `scripted-05`'s
  realm 0: turn 1 the matrix's scripted orders, turns 2 to 7 played by Claude with [the skill that plays a
  realm](#the-skill-that-plays-a-realm), each with its reason. A case in `tests/unit/engine-purity.test.ts` replays it
  to its hash, and checks that with turn 3's orders taken out the replay ends on another hash, so the replay is sending
  the recorded orders, not the scripted ones; that a hero renamed in it is reported as a misfit; and that it is written
  out again byte for byte. It was made on Windows; CI replays it on Linux, so the replay is the same on two machines.
- **The hash moves with play.** An engine change that changes any seeded game changes the replay's end too, as it
  changes the matrix's baselines: `npm run balance:update` rewrites it with them (after the baselines, it runs
  `npm run claude-turn:update`, `--replay` on the committed recording with `--update`), and the PR commits it. The
  orders are never rewritten. When a change moves the world so far that the replay reports a misfit (a hero renamed,
  say), the hash can't be updated: the recording is played again with [the skill](#the-skill-that-plays-a-realm),
  same game, seed and turns, in the same pull request.
- **Its time here:** under a second to replay the six turns; a few seconds for a command that records and boots the
  form.
- **Its code:** the recording and its replay are
  `a-played-game-recorded-turn-by-turn-and-replayed-exactly.ts`; the turns it keeps come from the replay's
  `aReplayedGame`, which takes a recording's turns as its fourth argument.

## The skill that reviews the computer realms' turns

[The skill](../../.claude/skills/reviewing-the-computer-realms-turns/SKILL.md) (`/reviewing-the-computer-realms-turns`)
is the machinery's "find" step (BOT-C3, C6, C7, C8): a maintainer starts it in a Claude Code session, Claude reads
some computer realms' turns as a player would, and writes down the choices a person would call poor, then turns them
into proposed bot changes. Nothing calls a Claude API; the tool above shows each turn.

**1. The size first, then the limit (BOT-C7).** Before any turn is read, the session says what it will review: the
games, the realms and the turns, and the minutes at about 2 to 4 a turn (the tool takes 3 to 6 s; the reading is the
rest). Example: "`bots-11`, realm 1, turns 3 to 6: 4 turns, 8 to 16 minutes." The maintainer sets the limit, in turns
or minutes; with no limit, the review doesn't start, and it stops at the limit even with turns left.

**2. The turns, from seeded games only (BOT-C6).** A game is one of the balance matrix's, by its id (set A's seed), or
the same set-up on other dice with `--seed` (set B's are 1000 higher). The league's deals are not matrix games, so the
tool can't show them yet. The computer's realms are every realm of a `bots-NN` game, and realms 1 and up of a
`scripted-NN` game (its realm 0 plays the matrix's scripted orders, and has no `bot.json`). Good turns to sample: a
computer realm's early turns (2 to 8), when its land and army are made, and a turn just before or after a war or a lost
province. For each turn:

```
npm run claude-turn -- --game bots-11 --realm 1 --turn 4 --out <the review's folder>/bots-11-r1-t4
```

The session reads `sheet.md` first, then `report.json`, `view.json` and `offered.json` where the sheet leaves a doubt,
and the orders the computer realm gave that turn: `bot.json`'s `theOrdersItGave` (each hero's five phases, each with a
line saying why) and `theBotsRecord` (the bots' own record of their choices). It may read the rules as the player
rulebook gives them (`src/kingdoms-call-rules.html`). It never reads the saved game, the engine's code or the bots'
code while it judges: the realm's own folder is what a player would have.

**Reading `bot.json`.** Each phase's order in `theOrdersItGave.chars.<hero>.ph` holds `a` (the order's key: `move`,
`recruit`, `give_item` and the rest), `t` (its target), `x` (a second target, where the order takes one) and `d` (the
bots' line saying why). Two need a key:

- **`plans`** holds each hero's plan by his id: the tactics he uses, one a round in turn, in a personal fight (a duel, a
  lair, an ambush: the player rulebook's "Your encounter plan"; once they are spent he strikes in melee), and the
  magic he readies for an army battle. `ME` strikes in melee; `FI` fires an arrow (Archery); `FL` tries to flee; `ST`,
  `TA` and `SC` steal, talk and scout, in a lair only; `CA:<spell>` casts that spell, in a fight or before a battle;
  `CS:<school>` readies that school for a battle, where the turn casts a spell of it that has a target on the field (in
  a personal fight it is skipped, and the next tactic runs). So `CS:white, CA:Holy Symbol, FI, ME, ME` is a battle
  readied in White magic, then in a fight Holy Symbol, an arrow, and blows. The codes are the turn's own: the turn
  keeps a plan's tactics that `aTacticTheGameOffers` accepts
  (`src/engine/turn/set-up-the-turns-start-repairs-and-the-merge-of-the-realms-orders.ts`: a duel's actions,
  `COMBAT_ONLY_TACTICS`, and those only an encounter takes, `THE_ACTIONS_ONLY_AN_ENCOUNTER_TAKES`); the review needs
  only this list.
- **`give_item`** (Send Item): `t` is the places of the items in the sender's pack, counted from 0 in the order
  `view.json` lists his items, joined by commas (`all`: every item). The turn takes an item's id or name there too, but
  the bots write places. `x` is the hero who receives them, by his id. So `t "1"`, `x "6"` sends the second item in
  the pack to hero 6.

**3. Each finding (BOT-C3)** has:

- **the choice**: the realm's orders, or a thing it left undone (a hero left idle, an order that
  can't take effect), turn by turn where it repeats;
- **why it looks poor**, in game terms: "its two scholars research the same school for four turns after its last spell
  is learnt, while the realm's land stops growing";
- **the aim it hurts**, by its name in the
  [requirements](../explorations/the-bots-improvement-machinery-its-intent-its-outcome-and-its-requirements.md#what-a-better-bot-means):
  competent with every alignment, plays its alignment's flavour, human-like, or stronger;
- **how sure**: sure, likely or a hunch, with what would settle it (another seed, a later turn);
- **where**: the game, its seed, the turn and the realm, and the command that shows it again (the line above).

**4. The proposals (BOT-C8).** The findings become a short list of proposed bot changes: a change to the bots' code, or
a weights tweak (a number in the bots' weights file, as the tuning tool searches them: [the league and the tuning
tool](the-league-two-bot-versions-played-seat-for-seat-and-how-to-run-it.md)). Each says the findings it answers,
what it would change in play, and how the league would judge it: the figure that should move (a win share, an
ability's use, the land held), on which alignments, and that the competence bar must still pass. The skill stops
there. A maintainer discusses the proposals; each one accepted becomes a backlog row through the skill
`ordering-the-backlog`. The review never edits the backlog, the bots or their weights itself.

**Where the findings go:** a folder outside the repository, `~/kc-reviews-of-the-computer-realms/<date>-<game>/`
unless the maintainer names another: `findings.md` (the size, then each finding, then the proposals) beside the tool's
folder for each turn. The games are made up, so nothing in them is private, but the repository is not a scratch pad.
A session that can't write the file (a subagent, say) gives the findings as its answer, in the same order, and the
maintainer keeps them.

**Its proof:** a static case checks that every npm command the skill names is a script of `package.json`, and the links
test that every link it holds resolves ([the list of tests](../../tests/every-test-its-level-and-what-it-checks.md)).
Its real proof is an acceptance: a fresh session with only the skill and a short note reviews 6 turns of a realm whose
bot was changed in a copy of the tool, and the planted fault must be among its findings.

## The skill that plays a realm

[The skill](../../.claude/skills/playing-a-realm-from-its-view-and-recording-the-game/SKILL.md)
(`/playing-a-realm-from-its-view-and-recording-the-game`) is the machinery's "play" step (BOT-C4 to C7): a maintainer
starts it in a Claude Code session, and Claude plays one realm of a seeded game as its player would, from what that
realm sees, a turn at a time with the tools above. The game is kept as a recording, so the league can seat a realm that
no bot version plays and the bots weren't tuned against ([outside
seats](the-league-two-bot-versions-played-seat-for-seat-and-how-to-run-it.md#outside-seats-the-scripted-realm-and-recorded-realms)).
Nothing calls a Claude API.

**1. The size first, then the limit (BOT-C7).** Before the first turn, the session says what it will play: the game and
its seed, the realm, the turns, and the minutes as a range, at about 1 to 2 a turn (the tool takes about 3 s; reading
the turn and writing the orders are the rest). The first game played with the skill took 0.8 to 1.7 minutes a turn, a
realm of three heroes in `scripted-05`; a realm of many heroes takes longer. Example: "`scripted-05` (seed 1053), realm
0, turns 2 to 7: 6 turns, 6 to 12 minutes." The maintainer sets the limit, in turns or minutes; with no limit the game
doesn't start, and it stops at the limit even mid-game.

**2. The realm: realm 0 of a scripted game (BOT-C6).** Only realm 0 of `scripted-00` to `scripted-11` takes an orders
file and a recording: it is the realm a person plays, and the others are bots. The game is the matrix's, on set A's
seed, or the same set-up on other dice with `--seed`. Turn 1 is the matrix's scripted orders (its report is made with
the world, and no turn shows it), so the session plays from turn 2.

**3. Each turn, the same way.**

```
npm run claude-turn -- --game scripted-05 --realm 0 --turn 2 --record game.json --out t2
cp game.json trial.json
npm run claude-turn -- --game scripted-05 --realm 0 --turn 2 --orders o2.json --record trial.json --out t3
```

The first line runs once: the recording starts with turn 1, and `t2` holds what the realm reads for turn 2. Then, each
turn:

- **Read the turn:** `sheet.md` first, then `report.json`, `view.json` and `offered.json` where the sheet leaves a
  doubt.
- **Write the orders file** ([an orders file](#an-orders-file-checked-as-the-form-would-check-it-then-played), with a
  `reason` beside `names` at the top):

  ```json
  { "reason": "Wages outrun the tax: the king clears the lair for its gold, then takes Aelywood; Kholl scouts.",
    "names": { "0": "King0", "2": "Kholl the Pitiless" },
    "orders": {
      "0": [{ "action": "Search Lair", "target": "0" }, { "action": "Move", "target": "prov:3" },
            { "action": "Defend", "target": "" }, null, null],
      "2": [{ "action": "Move", "target": "prov:21" }, { "action": "Explore", "target": "" }, null, null, null] },
    "plans": {}, "heirPoints": {}, "discoveryChoices": {}, "diplomacy": {} }
  ```

  Every target is a string: a list's value as `offered.json` gives it (`prov:3`, a lair's number, a skill's key), the
  boxes ticked, their values joined by commas (`Forest Wardens|1,Forest Wardens|1` for two; a `musterTo` value after them
  says where recruits muster: `Forest Wardens|1,to:garrison`, else the hero leads them), the items an Equip Items puts
  on, joined the same way (every other slot is left empty; `""` keeps what the form shows), a "typed" target as the
  player types it, and `""` for an order with no target (Defend, Explore, Rest). `null` leaves a phase at "— Choose —",
  played as Defend. An order with a `second` list takes one of its values as `extra`: `{ "action": "Cast Spell",
  "target": "Bless Province", "extra": "4" }` blesses province 4; left out, or `""`, it stays as the form has it. The
  Rite of Blood's (`Perform Rite`, `Blood Offering`) marks the hero's companies, counted from 0 in his `armies`:
  `S:0,2|E:1` sacrifices the first and third and gives the second the rite's strength. `offered.json` gives each hero's
  first phase only: a later phase's targets hang on where the earlier phases leave him (a Move goes to a province next
  to that one: each province's `neighbours` in `view.json`), and the check judges each phase from there. A hero hired
  this turn takes his orders under his card's id, `hired_<hero>_via_<hirer>_ph<phase>`, from the phase after the hire.
  The `reason` is one or two sentences on why, in game terms (BOT-C4); the recording keeps it as the turn's `reason`,
  and it lives in the recording only, never in the saved game.
- **A fight plan** goes under the hero's id in `plans`, whole: its `tactics` in order, by the form's codes (`FL`, `ME`,
  `CA:Holy Symbol` to cast Holy Symbol), its pre-battle `school` (`""` for none), its `notes` (the battle cry) and its
  `duelStance` (`refuse`, `accept` or `challenge`). Two more may be left out: a Good realm's `victorsChoice` (`mercy`,
  `parole` or `tend-the-wounded`) and a Neutral realm's `takeCaptives` (`true` or `false`):

  ```json
  { "2": { "tactics": ["FL", "CA:Holy Symbol", "ME"], "school": "white", "notes": "Hold the ford!", "duelStance": "accept",
           "victorsChoice": "mercy" } }
  ```

- **Check and play it into a copy.** The check and the turn are one command, and an order the form refuses is played as
  "— Choose —", that is Defend: the turn is played and recorded all the same. So the session copies the game to
  `trial.json` and plays into the copy. When `t3/refused.json` lists a refusal, it fixes the orders file and plays again
  from a fresh copy; when it lists none, `trial.json` becomes `game.json`, and `t3` is the next turn's folder. (Without
  `--record`, an orders file plays on the matrix's scripted turns before it, not the session's: it is no check of this
  game.)

**4. What the session reads (R-043).** The realm's own turn folders, and the rules as the player rulebook gives them
(`src/kingdoms-call-rules.html`). Never the saved game (the tool keeps it in its memory), the engine's or the bots'
code, or another realm's turn. R-043's test holds a bot to its realm's view; the session is held by the skill's words,
and its acceptance checks it.

**5. The end, and what the recording is for (BOT-C5).** `npm run claude-turn -- --replay game.json` plays the game again
from its seed and says "the same end". The league seats it with `--outside "recording game.json"`: its orders go to the
form again, turn by turn, and the share the changed game no longer allows is reported beside the answer.

**Where the game goes:** a folder outside the repository, `~/kc-games-claude-played/<date>-<game>/` unless the
maintainer names another: the recording, the orders files and each turn's folder. The games are made up, so nothing in
them is private; a recording joins the repository only when a pull request adds it as a fixture, as the committed one.

**Its proof:** the static case that every npm script the skill names is in `package.json` and every option it passes is
one `claude-turn.ts` reads, and the links test that each link it holds resolves ([the list of
tests](../../tests/every-test-its-level-and-what-it-checks.md)). Its acceptance: a fresh session that has only the skill
and a short note plays 6 turns of `scripted-05`, with nothing refused, and its recording is the committed one (7.2
minutes, 0.8 to 1.7 a turn).
