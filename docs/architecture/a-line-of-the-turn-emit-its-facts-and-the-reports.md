# A line of the turn: `emit`, its facts and the reports

How a line of the turn reaches the GM's log and each realm's report. The trap in brief: [traps.md](../traps.md#a-line-goes-through-emit).

## A line goes through `emit`

Every line of the turn enters the GM's log (`turnContext.turnLog`) through `emit(turnContext, event)`, in
`src/engine/turn/events-and-their-audiences.ts`. The event says what happened (its type, and the fact its words are
written from: below), where and when (`province`, `phase`), whom it is about (`hero`, `heroes`, `battle`), and who may
read it (`audience`: `realms` told, the `actor`, `seen` by the `'world'`, by whoever is `'there'` or by those in the
`'battle'`, and `except` the realms that never read it). A line pushed past it chooses its own audience, which is how
a line leaks to a realm that may not read it.

### The lint rule, and the helpers that move a fight's lines

The lint rule `kc/narrative-lines-go-through-emit` refuses, in all of `src/engine` and `src/views` but the events file,
any write to `turnLog`, a `log(…)` call (but `console.log` and `Math.log`) and a narrative written by hand: add a
fight's line with `narrate(narrative, line)`: a fact (below). It also refuses a line handed as words: an event or a
place with a `text` key (once it names its hero), and a string (a string literal, a template, a `+` or a choice with
one) handed to `narrate`, `emitNarrLine`, `narrateAll` or `narrateAt`, alone or in an array written there. It runs on
the untyped files too, which the compiler doesn't check. Lines already written move with `narrateAll` (a duel's
narrative into a battle's, each line as it is), `narrateAt` (lines put in before a line) and `takeBackLinesFrom` (a
blow that never landed). `emitBattle` and `emitNarrLine` write a fight's narrative out with the fight's event
(`FightLine`: the event but its words), each line in order: a fact of a kind whose audience is its hero's realm alone
to that realm alone (below), the rest to the fight's audience.

### A line for one realm alone is a kind whose audience says so

Each kind's audience is written once, beside the kind in its area's module, and its type says which
(`THE_AUDIENCE_OF_EACH_KIND_OF_A_PERSONAL_COMBATS_LINE`: a kind given another is a compile error): the fight's, its
hero's realm alone, or, for a kind filed on its own and not in a fight's narrative (a host gained in a province, a
stalled battle), its event's, the audience the event that files it names. Two kinds inside a fight are for one realm
alone: a hero's hit-point rise in a fight (`awardHpRoll`'s line) and the surgeons' word to a fallen duellist's own
realm (`preBattleDuel`); each names its `realm` (and the rise its `hero`), and `emitNarrLine` files it told to that
realm alone, with no heroes, under its hero (else the fight's). Three kinds filed on their own are his realm's alone
too ("its hero's realm alone, filed on its own"): a hero's maximum-HP rise or fall outside a fight (`syncAllMaxHp`,
R-117; its fact names the discoveries and items that caused it, R-249) and a hero hardened after a fight outside its
narrative (`awardHpRoll` with no narrative, R-118); their facts name its `realm`.

**The kind decides its audience**: `emit`'s type takes a fact of these five kinds only told to its realm (no deed, no
sight, no realm excepted; a hero of no realm's, to none). A new line the man across the field must not read is a new
kind of one of these audiences in its table, and the check "a line for one realm alone" reads them from the tables
(`THE_KINDS_WHOSE_AUDIENCE_IS_ONE_REALMS_ALONE`): every realm's report against the recorded events. A line told to a
realm with no deed is that realm's news: a spy who stays in the province reads a rival's deeds and what anyone there
could see, never that (`playerEvents`' spy feed, R-118). The spy feed and the Clairvoyance feed pass over a line by its
kind, which the words pass hands beside each stored line (`theKindOfEachStoredLine`): both a force drawn up for battle,
the Clairvoyance feed the roll lines too (`THE_KINDS_OF_A_ROLL_LINE`,
`src/views/the-kinds-of-line-the-spy-and-scrying-feeds-pass-over.ts`). A new kind whose words open with 📊 joins that
list: a static test refuses the list and the words out of step.

The engine reads a fight's line by its kind, never its words: the mercy that stays a killing blow keeps a skill rise's
words, a line for one realm alone and another area's fact, and drops the fight's own lines
(`isAPersonalCombatsLine`, `isALineForEveryoneInTheFight`); the two searches for a battle's header find a battle
between heroes' "Battle for …" line and its "… a battle is initiated." line by their kinds alone. A line overwritten in
place (a battle's heading, once the beaten side holds the field) is overwritten with a fact of another kind.

### One gate says which lines each realm reads

`src/views/the-gate-that-says-which-lines-of-the-turn-each-realm-reads-and-how-each-reaches-it.ts` gives each line
with how it reaches the realm, a type only it makes, read from its audience whatever its type: a battle's line reaches
those who fought (R-185), a line seen there whoever has eyes there (R-186). `playerEvents` takes every line from it,
and the leak check asks it; a lint rule refuses another read of the log in `src/views/`. A line keeps its whole
`audience` beside its fact until the words pass, which stores neither and hands it beside each stored line.

### A line handed to a helper is an event but its words

A helper that writes a line for its caller (`logSplit`, `reportHeroFall`, the skill rises held back in
`_deferredSkillLogs`) takes the line's place as `EventButItsWords` (the event without its type and fact:
`{ audience, province, hero, phase, … }`), and files it with `emit(turnContext, { type, fact, ...place })`.
`reportHeroFall` takes the line as a fact, as `notifyTarget` does (one kind, "a hero is slain outside a battle", the
way he fell a value, `how`, one for each of its 12 callers), and who slew a hero is a record (`TheOneWhoSlewAHero`: a
killer's name, or a lair's guardian and its province), not words. The skill rises held back (`_deferredSkillLogs`)
hold their facts (a hero's experience lines' kinds) until `writeDeferredSkillLines` files each. What `notifyTarget`
and `notifyProvinceOwner` are handed, and each half `logSplit` is handed, is a fact too, filed as `fact: line`. Build
it as the event's own fields, never as loose meta fields (`targets`, `provinceId`, `charId`, `public`). A sight
`'there'` or `'battle'` names its province, `'world'` none (R-187, R-188, by type); where it may be missing,
`seenThereInItsProvinceElseByTheWorld` says `seen: prov ? 'there' : 'world'`.

### Every event names its hero and its phase

`hero` is a hero's id (`hero: c.id`), `null` for no hero, or `THE_HERO_WHOSE_ORDER_IS_RESOLVING` (a named constant in
the events file) for the hero whose order is resolving (`turnContext._logCtx.charId`). `emit` files a line naming the
constant under that hero only when the line already reaches his realm (it is told to it, is its deed, or is seen by
the world or there; a battle's line reaches those who fought in it by being told), else under no hero. A realm reads
every line filed under one of its heroes, so a line written while Aldric's order resolves, told only to the
province's owner, would otherwise reach Aldric's realm too. A hero who serves no realm keeps his lines. `emit` throws
on an event with no `hero`; the lint rule refuses `emit`'s event, and an event's place (an object literal with an
`audience`, as handed to `logSplit`, `reportHeroFall` or the held-back skill rises), written without `hero` and without
a spread; a spread place carries its own. A line for the GM alone says `hero: null`:
`tests/scenario/a-line-for-the-gm-alone-reaches-no-realm.test.ts`. Where a hero's id may be missing, say what then
(`hero: dest ? dest.id : THE_HERO_WHOSE_ORDER_IS_RESOLVING`, or `?? THE_HERO_WHOSE_ORDER_IS_RESOLVING`). The cases:
`tests/unit/emit-writes-the-lines-log-wrote.test.ts`.

Every event names its `phase` too: a number, `THE_PHASE_THE_LINE_IS_WRITTEN_IN` (the phase of that order, else the
phase resolving, else 99 once the phases are over) or `'none'` (no phase); an expression that may be null takes
`?? THE_PHASE_THE_LINE_IS_WRITTEN_IN`. `emit` throws on an event with no `phase`, and the lint rule refuses one written
without it (the same two literals, with the same spread exemption, once it names its hero).

## A line records a fact, and the views write its words

An event carries `fact` (one kind of `LineFact`), never its words: `TurnEvent` has no `text` and `NarrativeLine` is
`LineFact` but the kinds filed on their own for one realm alone, and `emit` throws on an event handed as words (a
`text`, or a string in the fact's place), as it throws on one with no hero. An area's kinds are typed beside its code,
in a `the-facts-…-record.ts` file (every folder of `src/engine/` has them: [the turn
engine](the-turn-engine.md#a-line-records-a-fact-and-the-views-write-its-words)); one kind per sentence, one field per
value it is written with, and a kind in one area only: `theWordsOf` routes a fact by its kind to its area's words, and
a kind declared in two areas doesn't compile, where `LineFact` lists the areas. `src/views/prose/` writes their words
after the turn, one module per area (a new area adds its facts to `LineFact`'s list, its audience table to the route
in `the-words-of-each-line.ts` and its own words module), a `switch` over the kinds with a `never` default: a new kind
with no words doesn't compile there. TypeScript can't reduce the union of every kind (over a thousand): `||`, `??` or
`?:` on a `NarrativeLine` makes it try, and fails with TS2590 ("too complex to represent"); read such a value with an
`if` (as `emitBattle` reads its summary line). `forceMarker` returns its fact, and `narrate` takes it as it takes
words.

**No folder of `src/engine/` writes a line's words**: a new line is a new kind (its words in `src/views/prose/`), or a
field of one where the words are a fragment. Four fields hold words handed in from outside the engine's own text (the
turn engine lists them, at the link above).

**Words others read stay the same by construction**: the save check's line begins "[Save check] ", written by the
prose (`the-words-of-the-new-turns-lines.ts`), and the balance matrix finds it by those words in the log stored
(`THE_SAVE_CHECKS_LINE_BEGINS`, `tools/balance/a-game-fails-on-the-save-check.ts`); no game writes the line, so a unit
case keeps the two the same (`tests/unit/the-balance-matrix-fails-a-game-on-the-save-check.test.ts`); the intrusion
warnings and the Informant Network's lines open "[Intelligence] ", as the report's filter and the GM page read them;
each title intelligence line opens with its title's bracketed name, "[The Throne] ", and the player page groups the
title lines by it (`TITLE_INTEL_RE`), from the words stored, so a title's name changes there only with the page's
grouping; the game's end (the Reckoning called as the rivals concede, "🏆 THE GAME IS DECIDED — …", each realm's place
in the Legacy standings) is written by the prose (`the-words-of-diplomacy-and-victorys-lines.ts`), which the player page
reads from the log stored for its banner and standings (`_GE_HEAD_RE`, `_GE_STAND_RE`).

### A fact holds values, and a copy of the world, never a part of it

Its words are written after the turn, when the fighter, his items or the units may have changed: a field holding a
live part of the world (a hero, his item list, a status) would be read as it is then, not as it was told. So a fact
holds a number, a flag, an id or a slug, a name, or a copy made as the line is told by a named function beside the kind
(`aFightersWardAsTheLineTellsIt`, `theItemsAsTheLineNamesThem`, `aListAsTheLineTellsIt`, a battle's
`theUnitsAsTheLineNamesThem`, `theFortuneAsTheLineTellsIt`, …), and no words: a plural from its count, a mark from its
roll and its chance, a clause from the flag that chose it (named for what it says: `againstTheUnclean`,
`itsTemperBreaksItOff`, `thickHideHalvesIt`), a number as the number (the prose rounds it: `n0`, `toFixed`), a unit
ability's name from its content row (`UNIT_ABILITIES_THE_REGISTRY_HOLDS[slug].name`), all written in
`src/views/prose/`. **A die drawn for words stays in the engine, where it is drawn, and the fact holds which face**
(`aDecisiveBlow: rng(0, 1)`; a victory's verb,
`winVerbIndex: Math.floor(kcRng() * THE_NUMBER_OF_VERBS_A_VICTORY_IS_TOLD_WITH)`): the views drawing their own would
move every draw after it. The table of words is in the prose, and its length is pinned to the engine's count
(`satisfies { length: … }`), so the two can't drift apart. The static test `a-lines-facts-hold-values-not-words`
refuses a field holding words in an area its list names, but the slugs it lists (no label); a facts module's kinds
include the kinds of the records its facts hold (why a unit stands or faces as it does, a ladder's modifiers), so a
record's literal is read too.

**The engine reads no word it wrote:** a choice is made on a record's kind, never on a line's words. Words a caller
would hand in through a parameter, which the static test can't see, are records of the values they are written from,
and the prose writes the words:

- a daze's `what` and a lingering harm's source (`TheSourceOfADaze`, `TheSourceOfALingeringHarm`, beside the combat
  spells' steps in `src/engine/rules/the-registry-of-content-effects.ts`); a lingering harm's identity is its source
  (the same refreshes it);
- a unit's fate's verb is a flag (`rollUnitFates`' `inTheRout`, `hardenedByVictory`), a force's header's verb its values
  (`forceMarker`'s `HowAForceComesOnInItsHeader`: the verb by its index, drawn where the battle draws the verb, the
  province, the strength, the Tactical level), and a battle's severity its margin band's slug (`TheSeverityOfABattle`);
- an item's equip note is the record of how the hero carries each item he gained (`TheItemsAHeroGained`:
  `settleTheItemsAHeroGained`, `src/engine/items/equipment.ts`, settles the slots and returns it;
  `theWordsOfTheItemsAHeroGained` writes the note);
- a side of a battle between heroes, in the kinds only that battle writes, is `ASideOfABattle` (the commander's name and
  whether he fell before the lines joined): `theLabelOfASide` writes "Aldric" or "Aldric's leaderless host". So is a
  hero's side in a battle against a province's defenders, and the defenders are `TheDefendersOfAProvince` (their
  guard's name, or the province or the realm with no guard to lead them): `theLabelOfTheDefenders` writes "Ulric and
  their forces", "the defenders of Highmoor", "the garrison of Highmoor" or "Westmarch's garrison", in both battles'
  kinds and in the battle-magic lines whose kind a spell's resolver gives. A stalled battle's hosts and a hero's newly
  gathered host are sides too, a stalled battle's defenders and a beaten guard are defenders ("the leaderless
  garrison", "the defenders"), and a beaten guard's victor is his name (the prose writes "Aldric's host");
- a personal combat's fighter is `AFighterOfAPersonalCombat` (his name, and whether he is a guardian, "the Barrow
  Wight"), a realm's tag is the realm's name (`theRealmsTag` writes " (Westmarch)"), and a unit a battle's line names is
  `AUnitAsALineNamesIt` (its owner as a side or the defenders, its name, type and quality, and the form: `unitRef`'s,
  `ownedUnitName`'s (the prose's), or its name alone);
- a battle's outcome is two kinds, merged by sense within one audience: `a battle is decided` (the fight's: which
  battle, the sides, the winner's role and what becomes of the province, as slugs; a head line rewritten in place when
  the beaten side holds the field sets that value) and `a contest for a province is decided` (its event's: a newly
  gathered host's or a stalled battle's, each filed on its own); the prose switches on the slugs to its 22 sentences
  (`theWordsOfABattleDecided`, `theWordsOfAContestForAProvinceDecided`), and the static test lists them as slugs;
- the owner `rollUnitFates` and `battleFacedClauses` take is a side or the defenders (`TheOwnerOfABattlesUnits`), and a
  fate's line holds its unit, the enemy unit it faced and a disbanding unit's owner as records. A unit's fate is two
  kinds, merged by sense within one audience: `a unit's fate in the battle` (the fight's: the unit's record, whether
  its side won, whom it faced and its fate as a slug, which the rule registry's two fate effects return) and `a beaten
  guard's surviving unit's fate` (its event's, his disbanding units among them); the prose switches on the slugs
  (`theWordsOfAUnitsFateInTheBattle`, `theWordsOfABeatenGuardsSurvivingUnitsFate`);
- the force a battle's header names is `TheForceABattlesHeaderNames` (a hero and the realm he serves, a guard, a
  realm's garrison at a province, a province's own defenders), and `forceMarker`'s leaderless check reads a copy of the
  header's words (`theNameAForcesHeaderIsCheckedBy`) and holds the fallen commander it found;
- the battle's report lines (the ladder, kinship, the grid, the scouting and Tactics lines, the Druid shortfall) take a
  side as `ASideAsABattlesReportLinesNameIt` (a side, the defenders, or a form only they write: "Aldric's host", "the
  defenders of Highmoor" whoever leads them, "Guards"), and so do the lines before the volleys (Flak Screen, Eyes of the
  Forest), with one more form ("The defenders"); the pursuit lines take `ASideOfABattle`, and so do the sea lift's
  lines (the naval split, the sea trap); the hulls' hold names its claimant as a realm's name or a side. No helper
  takes a side's words.

The compiler refuses words there from a typed caller. Nothing in the matrix sees a fact holding a live part on a path
played the same either way: a copy that freezes each fact as it is told makes the engine's next write to it throw.

### Reading a line's words

**The engine's log holds no words for a typed line** (its `text` is `null`, its `fact` last): read a line's words from
the GM's log in words (`theTurnsLinesInWords(turnLog).gmLog`, `src/views/prose/the-words-of-each-line.ts`), never from
`resolveTurn`'s `log` or `turnContext.turnLog`. `buildReports` writes them before it picks any realm's lines and
returns them as `gmLog`, which the shell saves; every harness that plays a turn reads them
(`tests/lib/scenario-in-the-vm.ts`, `a-staged-turn-on-the-engines-modules.ts`, the turn's board's `lines()`, and the
whole-turn case libraries `before-the-first-phase-cases.ts`, `set-up-and-order-merge-cases.ts` and
`the-bots-plan-cases.ts`), and a test that reads a narrative, or a line a helper returns, writes a fact's words with
`theWordsOf` (a personal combat's: `wordsOf` or `wordsForEveryoneInTheFight`, `tests/lib/personal-combat.ts`; on the
engine's modules, its `theWordsOf`: `tests/unit/naval-retreat.test.ts`). A test that keeps a narrative's strings and
drops the rest reads nothing of a typed line: read its words. **Never read `text` loosely**: a read of the engine's log
that takes a missing `text` as empty (`e.text ?? ''`, `String(e.text)`, `e.text || ''`, `l.text === words`) passes for
nothing on a fact's line, and an assertion that a line is absent stays green whatever the engine writes; read the
words pass. A line's words are the same for every reader (the masking of unmet realms stays on them, R-046).

### A battle's tiers come from its lines' kinds, and its tally from their facts

`emitBattle` files each line with its tier still to work out (`A_TIER_WORKED_OUT_FROM_THE_WORDS_OF_THE_BATTLES_LINES`,
beside the tier tables) and, after them, the place of its losses tally (a fact with no words, filed with the fight's
event, so it keeps the fight's audience, hero and place; none when every line is for one realm alone). Each kind a
battle's lines may hold has its tier beside its audience table (`THE_TIER_OF_EACH_KIND_OF_A_BATTLES_LINE`; personal
combat's, the sea lift's, a hero's death's, the wanderer's escape's, a Defend watch met in battle's, the war-spoils';
and the move order's and Wraith's Touch's kinds a battle tells): 'k' (the short account) or 'd' (the full report only),
a casualty list's header ('d'; the casualty lists begin at the first), a line of the casualty lists ('d' once they
have begun, 'k' before), or the fortune's ('d' when a side brings no strength). A kind no table lists takes 'k'. A new
kind a battle's lines hold takes a tier in its area's table (the three big areas' tables don't compile without one).
The words pass reads them (`theTiersOfABattlesLines`) and writes the tally where the casualty lists begin, else after
the lines, else nowhere. The tally is written from the facts (`theWordsOfABattlesLossesTally`, `src/views/prose/`):
each side's units from its force (phantoms out), its name from its casualty list's header, each fate credited to the
side whose header names its owner, else the list it follows, and found on that side's force by its type or its name; a
whale cohort's breach names the side whose hull sinks. Nothing in the engine may read a line's tier, or the tally, as
the turn goes on: they aren't there yet. The cases: `tests/unit/the-views-write-each-lines-words.test.ts`,
`a-battles-losses-tally-is-written-from-the-facts-of-its-lines`.

### The GM's log in words

The GM's log in words keeps one stored shape: a line's 17 keys in a fixed order (`form: 'bare'`, 14 keys; `notFor`
last when `except` is given), no fact, and its fact's `kind` last; the balance matrix reads its chase figures by that
kind. A realm's report carries the kind on a force's row alone (`playerEvents`). The GM page's log and the player
portal's Chronicle draw a force's rows by that kind alone, and a line with none (an older turn's) as its words, whatever
they open with; a force's colour only as six hex digits, any other form in the default grey
(`src/engine/rules-on-plain-values/a-forces-row-on-a-page-its-kind-and-its-colour-of-six-hex-digits.ts`). The matrix
hashes the stored log (`writes`), and every realm's report is compared line for line (`npm run balance`).
`tests/unit/emit-writes-the-lines-log-wrote.test.ts` checks the forms.

## Views never write

Building the reports reads the world and the GM's log, and writes to neither. Every
realm's report is built from the same working copy, after the save, one realm after another: a write made while one
realm's report is built changes what the next realm's report reads, and the save never holds it, so nothing shows it
but the reports.
- A rule that changes the world belongs to the engine, before the reports: the Spy-stealth rolls and the Invisibility
  re-stamp are `spyStealthAndInvisibilityStampedForTheReports` (`src/engine/run-turn.ts`), an engine step `resolveTurn`
  hands the shell beside `whatTheReportsRead`. The shell calls it after the save and before the reports, on the turn's
  dice; `whatTheReportsRead` refuses to hand anything over before it, or twice. The reports are the views'
  (`buildReports` and `playerEvents`, `src/views/every-realms-report-and-the-lines-each-realm-reads.ts`), which
  the engine doesn't import: the shell calls them with what the turn hands over. A harness that plays a turn calls the
  three, in that order. Only perception reads the world (`playerEvents` and `playerView`); the report
  itself (`buildTurnReport`) reads only what those two give it.
- The reports draw no dice either: they are lent none, so a draw there would come from the page's dice
  and shift the next turn's seed (the frozen-world test below counts the draws).
- A per-turn mark is cleared at the next turn's start, not after the reports: the battle flags (`_hadBattleThisTurn`,
  `_combatPlayersThisTurn`) stay on the working copy, and `lastTurnsBattleAndDuelSwordsClearedFromTheMap` clears them
  as the next turn reads the save.
- A helper the report calls must not write either, even the same value back: `normaliseEquipment` writes only a flag
  that changes, so `activeItems` and every helper that reads items through it are reads at report time, when every
  hero's items are already in order.
- `tests/unit/the-reports-are-built-on-a-world-that-cannot-be-written.test.ts` plays one staged turn, its dice fixed,
  with every report built on a world and a log that refuse every write (each write noted, then thrown), on dice that
  count every draw, and compares every report with one built unguarded. A new write in a report, or in anything it calls, turns it red. `maxHpPlayers`
  (`heroes/skills-and-hp.ts`), which the turn sets for the module's callers, is not the world, and the test leaves it
  unguarded.
