# The bots: how a computer realm plans its turn, its weights, and how a change to them is judged

A **bot** is a computer realm: a realm no player leads. Its code is the folder `src/engine/bots/`. It only chooses
orders: what an order does is the rules', the same for every realm.

The first section says in plain words what a computer realm does. The rest is for whoever changes the code: [what it
may know](#what-a-computer-realm-may-know), [its turn, pass by pass](#the-turn-pass-by-pass), [its
weights](#the-weights-what-a-computer-realm-makes-of-each-kind-of-result), [how to change a
choice](#how-to-change-a-choice), [how a change is judged](#how-a-change-is-judged) and [what each file
holds](#what-each-file-holds).

## In plain words: a computer realm's turn

A computer realm is meant to know what a player in its seat would know, and no more. It gives orders through the same
checks as a player. Each turn it works in this order, and what comes first has first call on the gold and the heroes:

1. **It deals with the other realms.** It offers friendship to realms of its own alignment or the next one to it. It
   keeps faith with its allies. On any other realm it usually makes war only when it judges itself strong enough, has
   the wages in its chest, has a host that can reach, and has no other war within reach. When a realm claims the
   Reckoning, it goes to war with that realm, even an ally, unless the two allies share an alignment. It bears a
   grudge against a player's realm that declared war on it. The GM can set computer realms to be aggressive: then they
   are at war with every player's realm they meet.
2. **It gives up if it has no land left.**
3. **It marches.** It looks to its capital first. A host that lost half its companies goes home to raise more. Hosts
   that can win only together attack together. Then each host leaves a garrison, raises companies, and goes for the
   best land it can win. A hero who leads no companies keeps watch, goes with a general and casts for him, hires
   wanderers, hunts, spies, steals, or clears a lair, by what he is good at.
4. **It answers an enemy at its gates.** Gold is kept back so that a host beside an enemy can still raise companies. A
   host that is outmatched usually falls back.
5. **It spends what gold is left** on garrisons and companies, and keeps its wages within what it can pay.
6. **It finds work for idle heroes.** The wounded rest. The others cast, clear a lair, explore or practise.
7. **It checks its orders.** An order that can't work is taken out and the phase is used for something else.
8. **It pays ransoms** it can afford, and calls the Reckoning when it may.

**Each alignment also has its own choices.** Each links to the ruling that says why:

- **Divine:** proclaims a crusade only against a foe it attacks that turn
  ([R-418](../rulings/R-418-a-divine-computer-realm-crusades-only-against-a-foe-it-attacks-that-turn.md)), consecrates
  land the turn it falls where it can
  ([R-416](../rulings/R-416-a-computer-realm-garrisons-poor-land-before-it-blights-it-and-consecrates-a-conquest-the-turn-it-falls.md))
  and goes to holy ground to raise companies
  ([R-419](../rulings/R-419-a-divine-computer-realms-host-goes-up-to-two-provinces-to-recruit-on-holy-ground.md)).
- **Good:** its king swears the Vow of the Banner
  ([R-420](../rulings/R-420-a-good-computer-realms-king-swears-the-vow-of-the-banner.md)), and its lone heroes
  garrison its empty land
  ([R-421](../rulings/R-421-a-good-computer-realms-lone-heroes-garrison-its-empty-land-peoples-land-first.md)).
- **Druidic:** grows the wild only for a host with an enemy's land near
  ([R-422](../rulings/R-422-a-druidic-computer-realm-grows-the-wild-for-a-host-with-an-enemys-land-near.md)).
- **Neutral:** its lone heroes buy land before its hosts raise companies, unless an enemy host is near, and it hires
  the bands waiting at its capital. It seeks word of a rival king before it attacks him
  ([R-411](../rulings/R-411-a-neutral-computer-realm-has-word-of-a-rival-king-before-its-host-attacks-him.md)), and
  lays an Embargo only while its land is safe
  ([R-412](../rulings/R-412-a-neutral-computer-realm-lays-an-embargo-only-while-its-land-is-safe.md)),
  in the phase after the Broker's order when its king gives both.
- **Pagan:** wakes its ritual sites before it raises companies
  ([R-423](../rulings/R-423-a-pagan-computer-realm-wakes-its-ritual-sites-before-it-raises-companies.md)). A lone hero
  calls the Wild Hunt only to win land
  ([R-424](../rulings/R-424-a-computer-hero-with-no-host-calls-the-wild-hunt-only-to-win-land.md)), and the mist and
  the ley are only for a fight
  ([R-425](../rulings/R-425-a-pagan-computer-realm-calls-the-mist-and-steps-the-ley-only-for-a-fight.md)). The king
  calls the mist in his first phase, or, where his plan has no room there, in one he can spare (his watch too) before an
  attack it covers.
- **Evil:** its lone heroes with no other job lay Terror, on its enemies' land first
  ([R-426](../rulings/R-426-every-lone-hero-of-an-evil-computer-realm-lays-terror-its-enemies-land-first.md)). It goes
  to war more readily, as an Undead realm does.
- **Undead:** its hosts make for the nearest barrow they know of
  ([R-563](../rulings/R-563-an-undead-computer-realm-makes-for-the-nearest-barrow-first.md)).
  Its heroes practise Necromancy to level 3 first
  ([R-564](../rulings/R-564-an-undead-computer-realms-heroes-practise-necromancy-to-level-three-first.md)),
  cast wherever graves may lie
  ([R-565](../rulings/R-565-an-undead-computer-realms-necromancers-cast-wherever-graves-may-lie.md))
  and bring the dead they raise to the king
  ([R-566](../rulings/R-566-an-undead-computer-realms-heroes-bring-their-dead-to-the-king.md)).
  He binds the bones once he can pay for three
  ([R-568](../rulings/R-568-an-undead-computer-king-binds-the-bones-once-he-can-pay-for-three.md)).
  A second host starts at four companies, at a barrow
  ([R-567](../rulings/R-567-an-undead-computer-realms-second-host-starts-at-four-and-gathers-at-a-barrow.md)).
  Its lone heroes garrison poor land, then blight it
  ([R-569](../rulings/R-569-an-undead-computer-realms-lone-heroes-go-to-its-poor-land-to-blight-it.md)).

**An example.** Hollowmere, a Pagan computer realm, holds a ritual site that isn't woken, and has 9 gold. Huntsman Odo
leads no companies: he walks to the site and wakes it for 5 gold. Only then does King Brannoc raise companies, with
the gold left, and march on the land he can win.

## What a computer realm may know

The rule is [R-043](../rulings/R-043-bots-know-what-a-player-knows.md): what a player in its seat could know. The code
holds to it by what it hands the bots.

- **One input a realm.** `theInputAComputerRealmPlansFrom` gives a realm its view (`view()`: the world as the last
  turn ended, as its realm sees it), its own record, its own living and fallen heroes, how it stands with each realm,
  the GM's settings, the map's size, and **the door**: its own heroes' five phases, to read and to write. Every pass
  that chooses a hero's orders takes this input. Only the few files that make or feed it may name the saved game:
  `tests/static/the-bots-read-the-saved-game-only-where-a-computer-realms-input-is-made.test.ts` fails on a file that
  names it elsewhere. No gap is known; a wanderer's slip past a realm's watch is not kept for its computer realm, by
  [R-448](../rulings/R-448-a-wanderers-slip-past-a-realms-watch-is-not-kept-for-its-computer-realm.md).
- **The view is of the turn before.** The turn keeps a copy of the world before it changes anything, and the view is
  worked out from that copy. So a realm doesn't see in it what this turn's start did to others. Its own record, heroes
  and relations are read as they stand now. A test that stages a world no turn kept gets a view made on the spot.
- **Ask `intel.ts`, not the view's raw parts,** for what a rival's land, host or hero amounts to: who holds a province
  as the map shows it, how strong a seen host is by the size its report names, what skills to assume of a hero nobody
  has spied on.
- **What it remembers** has two homes. A turn's scratch (the roles, the ledger, the notes between passes) is kept in
  memory by the game's key, never saved (`botTurnCache`). What lasts is on the realm's own record and its own heroes,
  in fields that start with `_bot`, with its grudges (`botGrudges`) and the battles it fought: these are in the save,
  so a new one changes the save's schema.
- **Proof in play:**
  `tests/simulation/the-bots-plan-the-same-orders-whatever-their-realm-cannot-see-r-043-in-whole-bot-games.test.ts`
  changes what a realm can't see and expects the same orders.

## The turn, pass by pass

`resolveTurn` (`src/engine/run-turn.ts`) calls the bots before the first phase, in four places:

1. **The research each realm picks** (`botResearchPick`), as the turn settles last turn's leads.
2. **Diplomacy** (`botDiplomacyTreatsAndWarsByAlignmentTheGrudgeAndAReckoningClaim`), before a war without warning is
   put in force. It writes each realm's Treats and wars. `botWarAssess` (`war.ts`) judges a war or a peace: its own
   strength against the rival's, a prize near the border, the openings it sees, its king's temper. A player's war on
   it is written down after the phases, so the grudge holds from the next turn.
3. **The plan** (`botRealmsPlanTheTurnConcessionsMovementMusterEconomyActionsSpringOrdersHygieneAndTheReckoning`),
   below.
4. **The door** (`everyComputerRealmsOrdersThroughThePlayerPortalsDoor`): each realm's plan is sent as a player's
   orders are, and merged by the same step. An order a player couldn't give is set aside there.

**The plan's passes run in this order,** each over every realm before the next begins. A later pass fills what an
earlier one left free, so the order is the priority.

| Pass | What it does | Where |
|---|---|---|
| Concessions | A realm with no province left concedes; the passes below skip it, and it leaves the world before Spring (R-576) | `missions.ts`, `runBotConcessions` |
| The march | Every hero's main orders ([below](#inside-the-march)) | `movement.ts`, `runBotMovement` |
| The king's fight plan | No Flee for a king of some Melee (R-413) | `the-fight-plan-of-a-king-…ts` |
| The muster | A host in contact with an enemy holds, falls back or flees, helps a host locked in battle, and raises companies with gold kept for it; the unarmed get out | `phase-one.ts`, `runBotPhaseOne` at stage `'muster'` |
| The economy | Companies go home by choice where the wages would fall short; heroes standing on their own land raise garrisons and companies | `economy.ts`, `runBotEconomy` |
| The actions | Each hero not marching fills his free phases: rest, spells, drill, a lair here, exploring, practice | `spellcraft.ts`, `runBotActions` |
| Spring's orders | What must happen before an enemy can move goes in the first phase, such as a Flood that pins a host | `phase-one.ts`, `runBotPhaseOne` at stage `'order'` |
| A job for each hero alone | A hero with no companies and phases to spare: cast for a host, lay Terror, go home, practise beside a better hero | `the-job-a-hero-alone-…ts` |
| A general's lairs | A hero who leads companies gives the phases his plan ends with to the lairs where his march leaves him, else maps that land | `the-lairs-a-hero-who-leads-…ts` |
| A lair hunter's fight plan | Whoever's orders search a lair this turn holds no Flee in his plan | `the-fight-plan-of-a-hero-who-searches-…ts` |
| Blights last | No blight before the last company raised there | `the-blight-a-realm-lays-…ts` |
| Necromancy first | An Undead realm's heroes practise it to level 3 (R-564) | `the-necromancy-an-undead-realms-…ts` |
| The order check | Drops or mends an order that can't work, fills its phase again, and pairs heroes who practise in the same place | `economy.ts`, `runBotOrderHygiene` |
| A chained march outlasts a fight | A march that goes on behind a step into land not the realm's names its later steps by province, and orders the last again in a phase to spare: a fight that runs on into the next phase no longer costs it the step | `a-chained-march-names-its-provinces-…ts` |
| Ransoms | The captives it pays for, cheapest first, while the chest still holds its last wage bill | `economy.ts` |
| The Reckoning | A king who may call it, calls it | `src/engine/titles/reckoning.ts`, `runBotReckoning` |

### Inside the march

`runBotMovement` plans one realm whole, then the next. A hero whose orders are settled is **assigned**, and step 7
passes him by. Step 8 may still put an order in a phase to spare, or make a march wait a phase. Its steps:

1. **The realm's notes:** duel stances, the Victor's Choice, the land it gained lately, then its **ledger**
   (`botLedger`: the gold it may spend and the wages it may owe) and its **roles** (`botRoles`: who leads a host, the
   admiral, the flying general, who defends, the second host's commander of R-414 and R-567).
2. **What outranks a march:** word of a rival king, the host that guards bought land, the way home of a halved host.
3. **Assaults together** (`botPlanAssaults`): hosts that win only as one.
4. **Gold kept back** before a company is raised: the wages of the dead a realm will raise, the price of a crusade and
   its consecrations, the waking of ritual sites.
5. **Who goes with whom:** a companion for each general, and the specialists' roles (`botSpecialistRoles`: the
   scholar, the scout, the spy, the thief, the slayer, the mage).
6. **Lone errands first:** white mages go to raise the fallen, lone heroes buy land, one hero hires the bands at the
   capital.
7. **Each hero in turn,** the leaders first, the admiral and the flying general before the rest:
   - **Before he moves:** hire who stands here, rest a hurt king, buy land while an enemy is near, the alignment's
     signature order (`botSignaturePre`), step along the ley, a lone Hunt, change his kit, garrison, raise companies.
   - **A hero with no companies** takes the first that fits: conjure a host in undefended land, keep his post, raise
     the second host, a lair he may ask of or search (hurt, he rests first), seek a wanderer, roam for new ground, pick up a fallen commander's host, go to his port or eyrie
     (the admiral, the flying general), go with his general, hunt, raid or spy at war, challenge a rival, raid a lair,
     his specialist's work, go home or where companies are raised, his second role.
   - **A host** takes the first that fits: save the capital or land about to fall, wait for word of a king, sail or
     fly, attack the best target and chain further fights (`botScanTargets`, `botChainHops`), march to one farther
     off, hire a wanderer, consecrate, clear a lair, go to the frontier, go where companies are raised, hold and
     drill.
8. **Once every march is planned:** the Divine realm's crusade and consecrations, the Pagan realm's mist, the Good
   realm's garrisons, the Undead realm's dead, and mentors for the slayer. These go last, because each needs to know
   who attacks, or who is free.

### The two things every pass shares

- **The ledger.** Gold is spent on paper as orders are written, so two heroes never spend the same coin. Ask
  `botCanAfford` before an order that costs gold, and call `botSpend` after it. (A hero's hire asks `L.budget` and
  `whetherAPurchaseLeavesTheWagesPaid` instead: no wage ceiling holds it.)
- **The phases.** Write a hero's orders with `input.door.writeTheOrdersOf(id, orders)`, and let `botFillOrders` fill
  what is left. A Hold that only fills time is made with `aPaddingOrder`, which names its kind. Which phases may give
  way: the files of one choice ask `isToSpare` or `givesWayToHisRealmsOwnOrder`
  (`the-plans-a-realms-heroes-have-written-…ts`); the older passes each have a test of their own.

## The weights: what a computer realm makes of each kind of result

The rule says what, the bot says how much ([the decision](../decisions/README.md#the-decisions-on-how-the-work-runs)).
So a bot asks the rules' registries what a thing does, and keeps its own opinion of it as a number, a **weight**.
Content holds no bot number.

- **One file a bot version:** `THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION`, keyed by the kind of result, never by the
  effect. Each weight's name says what it weighs (`theMostTaxOfLandAnUndeadRealmBlights`). Its shape is a Zod schema,
  `src/schemas/the-weights-of-a-bot-version-each-kind-of-result-and-the-names-of-its-weights.ts`, where each name has
  its explanation. A kind with no weights, or a name misspelt, missing or more, fails to compile.
- **The kinds** run from general to local. The general ones are gold, a title, an alignment ability, a race's gift, a
  temper, a point of a host's strength, a war, a lair's guardian, a realm's tuning (how bold it is), a duel, the
  Spring pass and the skills assumed of a rival. Each later group is named for the file it serves (`specialists…`,
  `missions…`, `strategy…`, `movement…`, `war…`, `spellcraft…`, `economy…`; `springPass…` is `phase-one.ts`'s),
  `creedOrders` holds those of the alignments' own orders, and `tuningOfAnAlignment` what an ability adds to the
  tuning. The bots' named tables read them: `BOT_WAR` (`war.ts`), `BOT_LAIR_*` (`missions.ts`, `strategy.ts`),
  `BOT_TUNING` (`intel.ts`), `BOT_MAX_FIGHTS` (`specialists.ts`), `BOT_P1` (`strategy.ts`).
- **By alignment:** `THE_OVERLAY_OF_EACH_ALIGNMENT_ON_THE_BOTS_FIRST_VERSIONS_WEIGHTS`, in the same file, can give a
  realm of an alignment its own number. Every overlay is empty today, so every alignment reads the version's numbers.
  **An overlay reaches only the eight kinds** the bots read with the alignment (the list:
  `THE_KINDS_AN_ALIGNMENTS_OVERLAY_REACHES`, in the weights' schema). The schema and the seats' check refuse any other
  kind: change the version's own number.
- **Read them live.** A bot never reads the weights file itself. It reads `THE_WEIGHTS_OF_THE_SEAT_IN_PLAY` (each kind
  is a live view: `const theX = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.kind` stays live) or, where the alignment's overlay
  counts, `theWeightsOfThisKindARealmOfThisAlignmentReadsInTheSeatInPlay(kind, alignment)`. Read a name where it is
  used, never into a module-level constant: a named number is a function, a named table a function or a getter
  (`BOT_LAIR_STRONG_ITEMS`). A copy taken at load keeps the newest weights whatever the seat, and
  `tests/static/the-bots-read-their-weights-only-through-the-seat-in-play-never-a-copy-taken-at-load.test.ts` fails on
  one.
- **Seats** let two versions play in one game. Each pass that writes heroes' orders loops over the realms with
  `eachComputerRealmPlansFromItsInputInItsSeat` (one realm's call: `whileThisRealmsSeatPlays`), so each realm reads
  its seat's weights. A read outside a realm's plan, or with no seat set, reads the newest. Only the league's set-up
  sets seats, by `resolveTurn`'s seats ([a weights file a seat](the-balance-matrix.md#a-weights-file-a-seat-b-17ad2));
  a live game sets none.
- **A later version** is a weights file of its own beside this one, of the same kinds and names. A new kind gets its
  weights in every version's file.
- **The named tables that are no weight:** a lair's grades (`BOT_LAIR_GRADE`: their order) and the unread
  first entries of `BOT_LAIR_STRONG_ITEMS` and `BOT_LAIR_STRONG_SKILL` (placeholders).

What the bots ask the rules, and what they weigh, kind by kind:
[gold](the-economys-registry-its-stages-and-how-to-add-a-rule-of-the-economy.md#the-bots-worth-of-gold), [a
title](the-minor-titles-registry-its-hook-points-and-how-to-add-a-perk.md#the-bots-worth-of-a-title), [an alignment
ability](the-alignment-abilities-registry-its-stages-and-how-to-add-an-ability.md#the-bots-worth-of-an-alignment-ability),
[a race's gift](the-race-gifts-registry-its-stages-and-how-to-add-a-gift.md#the-bots-worth-of-a-races-gift), [a
temper](adding-or-changing-content-units-orders-and-discoveries.md#the-bots-worth-of-a-temper) and [a battle's
estimate](where-a-change-goes-from-an-item-in-game-terms-to-the-files.md#a-battles-or-a-fights-rule).

## How to change a choice

1. **Find why it is so.** Search [the rulings](../rulings/README.md) for "computer realm", and [the bots' known
   defects](../backlog/known-defects-the-bots.md). A choice a ruling calls deliberate needs a fresh one.
2. **See it happen.** [Claude's turns](claudes-turns-the-tools-and-the-skills.md) shows a computer realm's turn in a
   seeded game: what it could see, the orders it gave, and the record of its choices.
3. **Find the pass** that should decide, from the tables here. Ask what must be known first: an order that depends on
   who attacks comes after the march; one whose gold must not be spent on companies sets it aside before.
4. **Read facts from the input,** and ask a rule of the rules' own function. Don't name an alignment, a race or a
   spell: ask whether the realm's alignment gives the order, and take a spell by its slug (`theNameOfTheSpell`).
5. **Put each number in the weights,** under the kind it belongs to, with its line in the schema.
6. **An alignment's ability** has its entry in `THE_BOTS_VALUATION_OF_EACH_ALIGNMENT_ABILITY`: say there how it is
   chosen. The entries marked "not valued yet" are the bots' gaps.
7. **Test it** on a staged world, where the test sets everything the choice reads: the land, its holders, the gold,
   the races, what the realm has visited. For one realm with no realm's land around it, start from
   `tests/lib/a-computer-realm-of-a-creed-on-the-middle-of-a-bot-world-and-what-its-passes-order.ts`. A choice that
   depends on two passes is tested through the whole plan.

## How a change is judged

- **A changed weight:** [the league](the-league-two-bot-versions-played-seat-for-seat-and-how-to-run-it.md) plays the
  new weights file against the old, seat for seat, and says better, no different or worse. Its [tuning
  tool](the-league-two-bot-versions-played-seat-for-seat-and-how-to-run-it.md#the-tuning-tool-a-better-weights-file-proposed)
  searches for better ones.
- **Changed code:** the league can't seat it, because a version is a weights file only. [The balance
  matrix](the-balance-matrix.md) plays the same seeded games before and after, and [its
  statistics](the-balance-matrix.md#the-bots-statistics-by-alignment-and-race) show each alignment's wins, land and
  orders used. Say in the pull request what you expect before you run it.
- **A floor for every alignment:** [the competence
  bar](the-league-two-bot-versions-played-seat-for-seat-and-how-to-run-it.md#the-competence-bar).
- **By reading turns:** [the review of computer realms'
  turns](claudes-turns-the-tools-and-the-skills.md#the-skill-that-reviews-the-computer-realms-turns) finds what
  numbers hide.

What a better bot means, and why these tools exist: [the machinery's
requirements](../explorations/the-bots-improvement-machinery-its-intent-its-outcome-and-its-requirements.md).

## What each file holds

Every file of `src/engine/bots/` has a row here
(`tests/static/the-bots-guide-names-every-file-of-the-bots-code-and-none-that-is-gone.test.ts`).

**The frame: the passes, what goes in and what comes out**

| File | What it holds |
|---|---|
| `bot-realms-plan-the-turn-concessions-movement-muster-economy-actions-hygiene-the-reckoning-and-the-duel-forecast.ts` | The plan: its passes in order, and the duel forecast fought on copies of both heroes |
| `the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts` | The input, and the one place it is made |
| `the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts` | The copy of the world the view is worked out from |
| `the-key-of-a-game-the-bots-keep-their-memory-of-a-turn-by.ts` | The key the bots' memory of a turn is kept by |
| `the-computer-realms-orders-through-the-player-portals-door.ts` | Sends each realm's plan as a player's orders are sent |
| `the-bots-record-of-their-choices-per-realm-per-turn-kept-outside-the-save.ts` | The record of choices, for the tools; no choice reads it |
| `the-facts-a-bots-concession-line-records.ts` | What the line of a concession records |
| `setup.ts` | A new game's computer realms: their names, alignments, races and starting skills |

**The weights and the bots' own tables**

| File | What it holds |
|---|---|
| `the-weights-of-the-bots-first-version-what-a-unit-of-each-kind-of-result-is-worth.ts` | Every weight, and each alignment's overlay |
| `the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts` | The one way to read a weight, and the loop over the realms |
| `the-bots-valuation-of-each-alignment-ability-keyed-by-the-ability.ts` | How each alignment ability is valued today |
| `schools.ts` | The schools of magic, in the bots' tie-break order |
| `specialist-skills.ts` | The specialists' skills |
| `the-name-of-a-spell-by-its-slug.ts` | A spell's name, by its slug |
| `the-king-a-computer-mage-hides-with-invisibility.ts` | The king a mage hides with Invisibility instead of himself (R-481), and the order he gives |

**What every pass asks**

| File | What it holds |
|---|---|
| `intel.ts` | What the realm knows: the map, a province's holder and guards, a hero seen, a host's strength, a battle's estimate, the realm's tuning |
| `strategy.ts` | The roles, the ledger, garrisons and recruits, hiring, paths over land, who is near |
| `the-plans-a-realms-heroes-have-written-read-phase-by-phase.ts` | Which phases are to spare, and where a hero stands in each |

**The passes and the large helpers**

| File | What it holds |
|---|---|
| `bot-diplomacy-treats-and-wars-by-alignment-the-grudge-and-a-reckoning-claim.ts` | Treats, wars and grudges |
| `war.ts` | When a war or a peace is worth it, what a rival's land is worth, assaults together, the fleets' fights |
| `movement.ts` | The march |
| `specialists.ts` | The scholar, scout, spy, thief, slayer, mage and defender, and a host's targets and chained fights |
| `missions.ts` | The alignments' signature orders and rites, the research pick, kit, lairs, strikes by sea and air, duels, the slayer's mentors, concessions |
| `spellcraft.ts` | The spells a hero casts, raids and hunts, training, titles chased, a spy's target, the pass for idle heroes, and `botFillOrders` |
| `phase-one.ts` | The muster of hosts in contact, and Spring's orders |
| `economy.ts` | The economy pass, ransoms, and the order check |

**One choice a file**

| File | What it holds |
|---|---|
| `a-realm-with-brokers-has-word-of-a-rival-king-before-its-hosts-attack-him.ts` | Word of a rival king (Neutral, R-411) |
| `the-land-a-realm-buys-by-trade-pact-before-it-raises-companies.ts` | Land bought first (Neutral) |
| `the-land-a-rivals-host-threatens-and-the-host-that-guards-it.ts` | Which land is threatened, and the host that guards bought land |
| `the-hero-who-hires-the-bands-waiting-at-his-realms-capital.ts` | The bands at the capital (Neutral) |
| `the-way-home-of-a-host-that-lost-half-its-companies.ts` | A halved host goes home |
| `the-second-host-a-realm-raises-once-its-king-leads-six-companies.ts` | The second host (R-414, the Undead realm's R-567) |
| `the-fight-plan-of-a-king-of-some-melee-who-stands-and-fights.ts` | The king's fight plan (R-413) |
| `the-job-a-hero-alone-is-given-when-his-plan-has-phases-to-spare.ts` | Work for a hero with no companies |
| `the-lairs-a-hero-who-leads-companies-hunts-where-he-stands-in-his-phases-to-spare.ts` | A general's spare phases: the lairs where his march leaves him |
| `the-fight-plan-of-a-hero-who-searches-a-lair-this-turn-and-so-holds-no-flee.ts` | A lair hunter's fight plan, with no Flee |
| `the-holy-war-of-a-divine-realm-its-crusade-before-an-attack-its-conquests-consecrated-and-its-companies-raised-on-holy-ground.ts` | The Divine realm's crusade, consecrations and holy ground (R-416, R-418, R-419) |
| `the-empty-land-a-good-realm-sends-its-lone-heroes-to-garrison.ts` | The Good realm's garrisons (R-421) |
| `the-rites-of-a-pagan-realm-its-sites-woken-before-its-companies-a-lone-heros-hunt-and-its-mist-for-an-attack.ts` | The Pagan realm's sites, Hunt and mist (R-423 to R-425) |
| `the-terror-an-evil-realms-lone-heroes-go-to-lay-on-its-enemies-land-first.ts` | The Evil realm's Terror (R-426) |
| `the-night-attack-an-evil-king-gives-for-his-first-step-into-land-he-attacks.ts` | The Evil king's Night Attack (R-464) |
| `a-chained-march-names-its-provinces-and-orders-its-last-step-again-behind-a-fight.ts` | A chained march's later steps named by province, and its last step ordered again |
| `the-blight-a-realm-lays-only-after-the-companies-raised-there.ts` | The Undead realm's blights, after its companies (R-415, R-416) |
| `the-dead-the-necromancers-of-an-undead-realm-raise-in-their-spare-phases.ts` | The dead its necromancers raise (R-417, R-565) |
| `the-barrows-an-undead-realm-makes-for-first-and-looks-for-in-its-own-land.ts` | The Undead realm's way to its barrows (R-563) |
| `the-necromancy-an-undead-realms-heroes-practise-before-any-other-skill.ts` | Its heroes' Necromancy (R-564) |
| `the-skeletal-companies-an-undead-realms-heroes-bring-to-their-king.ts` | The dead brought to its king (R-566) |
| `the-poor-land-an-undead-realms-lone-heroes-go-to-blight.ts` | Its lone heroes' blights (R-569) |
