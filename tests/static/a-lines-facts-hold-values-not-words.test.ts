// A line's facts hold values, not words: every fact literal in src/engine/ whose kind an area of the list below
// declares holds plain values only (a number, a flag, an id or a slug, a name as the world or the content holds it, a
// copy of a list or a record), never words the engine composed (a clause, a plural, a mark, a join, a number formatted
// for reading). The views write every word (src/views/prose/). And no facts module imports the world's types
// (src/schemas/): a fact never holds a part of the world. The areas: personal combat; the battles; the sea lift's lines
// in a battle, a hero's death and the wanderer's escape; five order families (Encounter and Defend, the order dispatch,
// the item orders, Research and Practice, Recruit and Hire); three more (the army orders, the realm works, the war
// masteries); two more (espionage, explore and search); the Cast Spell order; the move order; a chase and a hero's
// experience and hit points; the title intelligence, and the boards of the titles in their effects' files; the Defend
// watch, a stranding at sea and the war-spoils; the lines before the first phase, the new turn, a phase's stages and
// intents, the intrusion warnings, a Defend watch met in battle and a silent hero's season; the season's close (the
// lines after the phases, diplomacy's and victory's, and Early Winter's); and the other folders (what a spy learns,
// relations and captures, the Plague and the Bless ward, a rallied garrison and Wraith's Touch, a bot's concession, the
// Spy stealth's line). A facts module's kinds include the kinds of the records its facts hold (why a unit stands or
// faces as it does, whom it faced, each modifier of the ladder; why a practice's chance is what it is, where companies
// muster, why a company was not raised; why a hand-over at sea is refused, where a Wild Calling tore beasts from; what
// a thief was caught at; why a charmed mind may turn on its enchanter, a company a Telekinetic Storm strikes; the
// troops that rally to a defender), so a record's literal is read too, and a record's `kind` that a facts module
// declares is the record's name, not words.
//
// The rule, by syntax tree: a field holds words when its value is, or holds, a string or a template with text in it,
// reached as the value (through a conditional's two branches, +, ||, ??, &&, a template's placeholders, String(), an
// array or an object), through a call to a word helper (its name ends in Line, Words, Word, Label, Clause, Narrative,
// Note, Names, Tag, Verb, Plural, Text, Roll or Icon; or describeArmy, pcSkillLabel, pcWardWord, pcPerkWord,
// monsterCatLabel, fmtRoll, hpGainLine, _pct, forceLabel, realmTag, unitRef, ownedUnitName, aAn (a word's article), n0
// (a number rounded for reading); or join, or toFixed), through a table of words written in the same file, or through a
// variable of the same file, by the declaration its name resolves to in its own scope (the compiler's binder, on that
// file alone) and a later assignment (= or +=), or through a call of a function the same file declares, by what it
// returns. A string that is a call's argument or a comparison's operand is not the value's words.
//
// What it lets through, by kind and field (NOT_WORDS): no label, and the slugs and names a string literal gives (a
// strike's class, its channel, a guardian's grade as the content names it, a school's name as the content names it, a
// unit's quality, the line an ability places a unit in, the order's action, a company raised's quality, type and name,
// the class of lair Discover Lost Ruin names, the way a hero slain outside a battle fell, `how`, an heir's name as the
// engine names him, `heirName`, and the others NOT_WORDS lists, each with why). It can't see words handed in through a
// function's parameter, so those are typed as values: a daze's `what` and a lingering harm's source are records
// (TheSourceOfADaze, TheSourceOfALingeringHarm); a unit's fate's verb is a flag (`inTheRout`, `hardenedByVictory`), a
// force's header's verb its values (HowAForceComesOnInItsHeader) and a battle's severity its band's slug
// (TheSeverityOfABattle), so the compiler refuses words there from a typed caller (the two battle files that call them
// are untyped); how a hero carries the items he gained is a record (TheItemsAHeroGained: settleTheItemsAHeroGained,
// src/engine/items/equipment.ts); a battle between heroes' side, in the kinds only that battle writes, is a record
// (ASideOfABattle: the commander's name and whether he fell); so is a hero's side in a battle against a province's
// defenders, and the defenders are a record too (TheDefendersOfAProvince: their guard, or the province or the realm
// with no guard to lead them), in both battles' kinds and in the battle-magic lines a spell's resolver gives the kind
// of; so are a stalled battle's hosts and defenders, a hero's newly gathered host, and a beaten guard and his victor in
// his surviving units' lines; the owner rollUnitFates and battleFacedClauses are handed is a record
// (TheOwnerOfABattlesUnits), and so are a unit's reference in its fate's line and the enemy unit it faced
// (AUnitAsALineNamesIt), and a disbanding unit's owner; the force a battle's header names is a record
// (TheForceABattlesHeaderNames: a hero and the realm he serves, a guard, a realm's garrison at a province, a province's
// own defenders); the side the battle's report lines take is a record (ASideAsABattlesReportLinesNameIt), and so is the
// side the lines before the volleys take (the same record), the pursuit lines' and the sea lift's (ASideOfABattle), and
// the hulls' hold's claimant (a realm's name or that record).
//
// Red on its base by design (each area's base: the fields of its facts that held words, or its facts modules, which the
// base lacks), as the static tests of the content's rows are: the one exception to refactor-only's rule that new tests
// pass before and after (a maintainer's decision of 25 October 2026). Level 0 (static): the files' syntax trees;
// nothing runs.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line): A line's facts hold
// values, not words: every fact literal in `src/engine/` of a kind an area of its list declares (AREAS: personal
// combat; a battle; the strength ladder and the grid, whose records' kinds the facts module declares too; the sea
// lift's lines in a battle, a hero's death, the wanderer's escape; the Encounter and Defend orders, the order dispatch,
// the item orders, the Research and Practice orders, the Recruit and Hire orders; the army orders, the realm works
// orders, the war mastery orders; the espionage orders, the explore and search orders; the Cast Spell order; the move
// order; a chase, a hero's experience and hit points; the title intelligence (each board's kinds in its effects' file);
// the Defend watch, a stranding at sea, the war-spoils; the lines before the first phase, the new turn, a phase's
// stages and intents, the intrusion warnings, a Defend watch met in battle, a silent hero's season; the lines after the
// phases, diplomacy's and victory's, Early Winter's; what a spy learns, relations and captures, the Plague and the
// Bless ward, a rallied garrison and Wraith's Touch, a bot's concession, the Spy stealth's line) holds no field whose
// value is, or holds, words: a string or a template with text reached as the value (through a conditional's branches,
// `+`, `||`, `??`, `&&`, a placeholder, `String()`, an array or a record), a word helper's call (by its name, `aAn` and
// `n0` among them, or `join` and `toFixed`), a table of words of the same file, or a variable of the same file by its
// declaration or a later assignment (`=`, `+=`); a call's argument or a comparison's operand isn't the value's words.
// It lets through, by kind and field, no label, and the slugs and names NOT_WORDS lists (`strikeClass`, `channel`,
// `tier`, `schoolLabel`, a unit's `quality`, the line an ability places a unit in, `itsLine`; the order's `action`, a
// slug; a company raised's `quality`, `unitType` and `unitName` as the world or the content holds them, Call to Arms',
// an Evil conquest's enslaved folk's `unitType` too; the class of lair Discover Lost Ruin names, `lairClass`; a
// skeletal company's `quality`, `unitType` and `unitName` as the world holds them, Skeletal Armies', and the Wraiths'
// `unitName`, Raise Wraiths'; the way a hero slain outside a battle fell, `how`, each of reportHeroFall's callers'; an
// heir's name as the engine names him, `heirName`; and the others it lists); a record's `kind` that a facts module
// declares is the record's name, not words (where the companies muster; why a hand-over at sea is refused, where a Wild
// Calling tore beasts from; what a thief was caught at; why a charmed mind may turn on its enchanter, a company a
// Telekinetic Storm strikes; the troops that rally to a defender), and its literal is read as a kind of its module. And
// no facts module imports `src/schemas/`. Its own planted file: 16 ways of handing words (and a spread) refused (a
// record of a kind no facts module declares among them), 10 values let through (a record of a declared kind). Red on
// each area's base by design, the one exception to `refactor-only`'s rule (a maintainer's decision of 25 October 2026).
// It can't see words handed in through a parameter. Level 0: syntax trees; nothing runs. TypeScript, in `static/`
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { expect, test } from 'vitest';
import { ROOT } from '../../tools/building-the-site/build.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

/** Each area whose facts hold no words, by its facts module, from the row that made it so. */
const AREAS: readonly (readonly [area: string, factsModule: string, row: string])[] = [
  ['personal combat', 'src/engine/personal-combat/the-facts-a-personal-combats-lines-record.ts', 'P1-12d2'],
  ['a battle', 'src/engine/battle/the-facts-a-battles-lines-record.ts', 'P1-12d3'],
  ["the sea lift's lines in a battle", 'src/engine/units/the-facts-the-sea-lifts-battle-lines-record.ts', 'P1-12d5'],
  ["a hero's death", 'src/engine/heroes/the-facts-a-heros-death-lines-record.ts', 'P1-12d5'],
  ["the wanderer's escape", 'src/engine/the-facts-the-wanderers-escape-line-records.ts', 'P1-12d5'],
  [
    'the Encounter and Defend orders',
    'src/engine/orders/the-facts-the-encounter-and-defend-orders-lines-record.ts',
    'P1-12d6',
  ],
  ['the order dispatch', 'src/engine/orders/the-facts-the-order-dispatchs-lines-record.ts', 'P1-12d6'],
  ['the item orders', 'src/engine/orders/the-facts-the-item-orders-lines-record.ts', 'P1-12d6'],
  [
    'the research and practice orders',
    'src/engine/orders/the-facts-the-research-and-practice-orders-lines-record.ts',
    'P1-12d6',
  ],
  ['the recruit and hire orders', 'src/engine/orders/the-facts-the-recruit-and-hire-orders-lines-record.ts', 'P1-12d6'],
  ['the army orders', 'src/engine/orders/the-facts-the-army-orders-lines-record.ts', 'P1-12d7'],
  ['the realm works orders', 'src/engine/orders/the-facts-the-realm-works-orders-lines-record.ts', 'P1-12d7'],
  ['the war mastery orders', 'src/engine/orders/the-facts-the-war-mastery-orders-lines-record.ts', 'P1-12d7'],
  ['the espionage orders', 'src/engine/orders/the-facts-the-espionage-orders-lines-record.ts', 'P1-12d8'],
  [
    'the explore and search orders',
    'src/engine/orders/the-facts-the-explore-and-search-orders-lines-record.ts',
    'P1-12d8',
  ],
  ['the Cast Spell order', 'src/engine/orders/the-facts-the-cast-spell-orders-lines-record.ts', 'P1-12d9'],
  ['the move order', 'src/engine/orders/the-facts-the-move-orders-lines-record.ts', 'P1-12d10'],
  ['a chase', 'src/engine/heroes/the-facts-a-chases-lines-record.ts', 'P1-12d12'],
  ["a hero's experience and hit points", 'src/engine/heroes/the-facts-a-heros-experience-lines-record.ts', 'P1-12d12'],
  ['the title intelligence', 'src/engine/titles/the-facts-the-title-intelligence-lines-record.ts', 'P1-12d13'],
  [
    'the boards of the titles that read each rival realm',
    'src/engine/rules/the-imperial-titles/the-boards-of-the-titles-that-read-each-rival-realm-and-the-facts-their-lines-record.ts',
    'B-06o',
  ],
  [
    "the boards of the titles that read each realm's heroes and lore, the fallen and the spies",
    'src/engine/rules/the-imperial-titles/the-boards-of-the-titles-that-read-each-realms-heroes-lore-the-fallen-and-the-spies-and-the-facts-their-lines-record.ts',
    'B-06p',
  ],
  ['the Defend watch', 'src/engine/units/the-facts-the-defend-watchs-lines-record.ts', 'P1-12d14'],
  ['a stranding at sea', 'src/engine/units/the-facts-a-stranding-at-seas-lines-record.ts', 'P1-12d14'],
  ['the war-spoils', 'src/engine/units/the-facts-the-war-spoils-line-records.ts', 'P1-12d14'],
  [
    'the lines before the first phase',
    'src/engine/turn/the-facts-the-lines-before-the-first-phase-record.ts',
    'P1-12d15',
  ],
  ['the new turn', 'src/engine/turn/the-facts-the-new-turns-lines-record.ts', 'P1-12d15'],
  ["a phase's stages and intents", 'src/engine/turn/the-facts-a-phases-lines-record.ts', 'P1-12d15'],
  ['the intrusion warnings', 'src/engine/turn/the-facts-the-intrusion-warnings-lines-record.ts', 'P1-12d15'],
  [
    'a Defend watch met in battle',
    'src/engine/turn/the-facts-a-defend-watch-met-in-battle-lines-record.ts',
    'P1-12d15',
  ],
  ["a silent hero's season", 'src/engine/turn/the-facts-a-silent-heros-season-line-records.ts', 'P1-12d15'],
  ['the lines after the phases', 'src/engine/turn/the-facts-the-lines-after-the-phases-record.ts', 'P1-12d16'],
  ["diplomacy's and victory's lines", 'src/engine/turn/the-facts-diplomacy-and-victorys-lines-record.ts', 'P1-12d16'],
  ["Early Winter's lines", 'src/engine/turn/the-facts-early-winters-lines-record.ts', 'P1-12d16'],
  ['what a spy learns', 'src/engine/espionage/the-facts-what-a-spy-learns-lines-record.ts', 'P1-12d17'],
  ['relations and captures', 'src/engine/realms/the-facts-relations-and-captures-lines-record.ts', 'P1-12d17'],
  ['the Plague and the Bless ward', 'src/engine/magic/the-facts-plague-and-bless-ward-lines-record.ts', 'P1-12d17'],
  [
    "a rallied garrison and Wraith's Touch",
    'src/engine/world/the-facts-rallied-garrisons-and-wraiths-touch-lines-record.ts',
    'P1-12d17',
  ],
  ["a bot's concession", 'src/engine/bots/the-facts-a-bots-concession-line-records.ts', 'P1-12d17'],
  ["the Spy stealth's line", 'src/engine/turn/the-facts-the-spy-stealth-line-records.ts', 'P1-12d17'],
];

/** Every facts module (none may import the world's types). */
const FACTS_MODULES: readonly string[] = [
  'src/engine/battle/the-facts-a-battles-lines-record.ts',
  'src/engine/personal-combat/the-facts-a-personal-combats-lines-record.ts',
  'src/engine/units/the-facts-the-sea-lifts-battle-lines-record.ts',
  'src/engine/heroes/the-facts-a-heros-death-lines-record.ts',
  'src/engine/the-facts-the-wanderers-escape-line-records.ts',
  'src/engine/orders/the-facts-the-encounter-and-defend-orders-lines-record.ts',
  'src/engine/orders/the-facts-the-order-dispatchs-lines-record.ts',
  'src/engine/orders/the-facts-the-item-orders-lines-record.ts',
  'src/engine/orders/the-facts-the-research-and-practice-orders-lines-record.ts',
  'src/engine/orders/the-facts-the-recruit-and-hire-orders-lines-record.ts',
  'src/engine/orders/the-facts-the-army-orders-lines-record.ts',
  'src/engine/orders/the-facts-the-realm-works-orders-lines-record.ts',
  'src/engine/orders/the-facts-the-war-mastery-orders-lines-record.ts',
  'src/engine/orders/the-facts-the-espionage-orders-lines-record.ts',
  'src/engine/orders/the-facts-the-explore-and-search-orders-lines-record.ts',
  'src/engine/orders/the-facts-the-cast-spell-orders-lines-record.ts',
  'src/engine/orders/the-facts-the-move-orders-lines-record.ts',
  'src/engine/heroes/the-facts-a-chases-lines-record.ts',
  'src/engine/heroes/the-facts-a-heros-experience-lines-record.ts',
  'src/engine/titles/the-facts-the-title-intelligence-lines-record.ts',
  'src/engine/rules/the-imperial-titles/the-boards-of-the-titles-that-read-each-rival-realm-and-the-facts-their-lines-record.ts',
  'src/engine/rules/the-imperial-titles/the-boards-of-the-titles-that-read-each-realms-heroes-lore-the-fallen-and-the-spies-and-the-facts-their-lines-record.ts',
  'src/engine/units/the-facts-the-defend-watchs-lines-record.ts',
  'src/engine/units/the-facts-a-stranding-at-seas-lines-record.ts',
  'src/engine/units/the-facts-the-war-spoils-line-records.ts',
  'src/engine/turn/the-facts-the-lines-before-the-first-phase-record.ts',
  'src/engine/turn/the-facts-the-new-turns-lines-record.ts',
  'src/engine/turn/the-facts-a-phases-lines-record.ts',
  'src/engine/turn/the-facts-the-intrusion-warnings-lines-record.ts',
  'src/engine/turn/the-facts-a-defend-watch-met-in-battle-lines-record.ts',
  'src/engine/turn/the-facts-a-silent-heros-season-line-records.ts',
  'src/engine/turn/the-facts-the-lines-after-the-phases-record.ts',
  'src/engine/turn/the-facts-diplomacy-and-victorys-lines-record.ts',
  'src/engine/turn/the-facts-early-winters-lines-record.ts',
  'src/engine/espionage/the-facts-what-a-spy-learns-lines-record.ts',
  'src/engine/realms/the-facts-relations-and-captures-lines-record.ts',
  'src/engine/magic/the-facts-plague-and-bless-ward-lines-record.ts',
  'src/engine/world/the-facts-rallied-garrisons-and-wraiths-touch-lines-record.ts',
  'src/engine/bots/the-facts-a-bots-concession-line-records.ts',
  'src/engine/turn/the-facts-the-spy-stealth-line-records.ts',
  'src/engine/turn/the-facts-a-conceded-realms-leaving-lines-record.ts',
];

/** Not words, though a string literal gives them, by field, with the kinds that hold it. */
const NOT_WORDS: Readonly<Record<string, readonly string[]>> = {
  // the order's action as the order names it ('disband_army', 'rampage', …): a slug the prose reads
  action: [
    'a charmed hero will not carry out an order of his captor',
    'a hero who joined the realm this turn has no mastery to give yet',
    'a hero has already used a mastery this turn',
  ],
  // the class of the killing strike, 'melee', 'ranged' or 'power': a slug the prose reads
  strikeClass: [
    'as the foe readies a power for the killing stroke a fighter begs',
    'the foe lets a power die unspent',
    'the foe knows nothing of mercy',
    'the foe laughs at the plea',
    'the foe is deaf to the plea',
    'there is no pity in the foe',
  ],
  // a strike's channel, 'melee', 'archery' or 'spell' (PC_CHANNEL): a slug the prose reads
  channel: [
    'the first harm to reach the target is drunk by their armour',
    "the target's shield takes the blow square on",
    "the target's mithril armour turns aside some of the harm",
    "the hunter finds the target's weakness",
    "the target reads the beast's every move",
    "the target's armour turns aside some of the harm",
    'the target turns aside all they can but the harm still lands',
  ],
  // a guardian's grade as the content names it ('Weak' when it has none)
  tier: ['a fighter slips past the guardian and seizes the prize', "a fighter's theft is noticed"],
  // a magic school's name as the content names it (SKILL_LABELS), else its slug: 'elemental' for a spell with none
  schoolLabel: ['the defender casts a spell before the battle'],
  // the quality a unit fights at, as the world names it ('Average' when it has none): armStr's trace; and the quality of a
  // company raised, as the world holds it (the grave's, or a tier up: Skeletal Armies)
  quality: ['it fights at another quality', 'a skeletal company rises from the graves'],
  // the type of a company raised, as the content names it (the grave's: Skeletal Armies; the province's first army
  // type, else Shieldwall Levies, as the garrison then holds it: an Evil conquest's enslaved folk)
  unitType: [
    'a skeletal company rises from the graves',
    'an Evil conqueror presses the beaten folk into the garrison in chains',
  ],
  // the name of a company raised, as the world holds it (Skeletal Armies', and Raise Wraiths' "Wraiths (…)")
  unitName: [
    'a skeletal company rises from the graves',
    'the dead are bound into Wraiths',
    'onlookers see the dead bound into Wraiths',
  ],
  // the line an ability places a unit in, 'front' or 'second': a slug the prose reads (battleRegrid)
  itsLine: ['its ability gives it its place'],
  // the class of lair Discover Lost Ruin names, as the order names it ('Weak', 'Moderate', 'Powerful', 'Legendary',
  // 'Ritual', 'Barrow'; 'Weak' when it names none): a slug the prose reads
  lairClass: ['a hero finds no site of a class left to lay bare', 'a hero lays bare the sites of a class'],
  // the way a hero slain outside a battle fell, one for each caller of reportHeroFall ('in the duel', "a thief's end",
  // …): a slug the prose reads
  how: ['a hero is slain outside a battle'],
  // an heir's name, as the engine names him and the world then holds it (nextHeroName): a name, not the line's words
  heirName: ['an heir is crowned'],
  // a realm as the Hierophant's and the Spymaster's lines record it (theRealmIfHeHasMetIt, a helper the rule reads
  // through): a record, or the slug 'a realm the holder has not met' (ARealmTheHolderHasNotMet, R-046) the prose reads
  realm: ["the Hierophant's holder hears what a fallen hero knew"],
  agentsRealm: ["the Spymaster's holder learns of an act of espionage against his lands"],
  // a battle's outcome by sense: which battle ('between two hosts', …), the winner's role ('the attacker',
  // 'the defender'), which contest for a province ('a host gathered in the province', …), what becomes of the province
  // ('seized', 'still held', …) and by whom it is still held ('its guard', …): slugs the prose reads
  battle: ['a battle is decided'],
  winnersRole: ['a battle is decided'],
  contest: ['a contest for a province is decided'],
  whatBecomesOfTheProvince: ['a battle is decided', 'a contest for a province is decided'],
  heldBy: ['a contest for a province is decided'],
  // a unit's fate by sense: what becomes of the unit ('dies', 'rises a tier', 'has had enough and disbands',
  // …), the fate the rule registry returns among them: a slug the prose reads
  fate: ["a unit's fate in the battle", "a beaten guard's surviving unit's fate"],
  // the record a fact for the turn's statistics holds (not a line: no prose reads it), whose slugs a string
  // literal gives: a battle's kind ('pvp', 'guard', 'garrison', 'neutral'), how a hero died ('character', 'neutral',
  // 'other'), a lair fight's tactics when the plan has none (['ME'])
  record: [
    'a battle fought, for the statistics',
    "a hero's death, for the statistics",
    'a lair fought, for the statistics',
  ],
};

const WORD_HELPER =
  /(Line|Lines|Words|Word|Label|Clause|Clauses|Narrative|Note|Names|Tag|Verb|Plural|Text|Roll|Icon)$|^(describeArmy|pcSkillLabel|pcWardWord|pcPerkWord|monsterCatLabel|fmtRoll|hpGainLine|_pct|forceLabel|realmTag|unitRef|ownedUnitName|aAn|n0)$/;
/** String methods whose result holds the words of the string they are called on. */
const ON_ITS_STRING = new Set(['toLowerCase', 'toUpperCase', 'trim', 'slice', 'replace', 'padStart', 'padEnd']);
/** Calls that write words of what they are given. */
const WRITE_WORDS = new Set(['join', 'toFixed', 'concat', 'repeat']);

/** Each file's binder, from a program of that file alone (nothing it imports is read): it resolves a name to the
 *  declaration of its own scope, as the compiler does, so a parameter or a local is never read as a declaration of the
 *  same name elsewhere in the file. Built once a file, for every field of every area. */
const THE_CHECKER_OF_EACH_FILE = new WeakMap<ts.SourceFile, ts.TypeChecker>();
function theCheckerOf(sf: ts.SourceFile): ts.TypeChecker {
  let checker = THE_CHECKER_OF_EACH_FILE.get(sf);
  if (checker) return checker;
  const host: ts.CompilerHost = {
    getSourceFile: () => sf,
    getDefaultLibFileName: () => 'lib.d.ts',
    writeFile: () => undefined,
    getCurrentDirectory: () => '',
    getCanonicalFileName: (f) => f,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => '\n',
    fileExists: () => true,
    readFile: () => undefined,
  };
  checker = ts.createProgram([sf.fileName], { noLib: true, noResolve: true, types: [] }, host).getTypeChecker();
  THE_CHECKER_OF_EACH_FILE.set(sf, checker);
  return checker;
}

/** The symbol a name stands for in its scope (a shorthand field's name: the variable it copies). */
function theSymbolOf(sf: ts.SourceFile, name: ts.Identifier): ts.Symbol | undefined {
  const checker = theCheckerOf(sf);
  return ts.isShorthandPropertyAssignment(name.parent) && name.parent.name === name
    ? checker.getShorthandAssignmentValueSymbol(name.parent)
    : checker.getSymbolAtLocation(name);
}

/** Every assignment (= or +=) in a file, by the symbol it assigns to, in the file's order: read once a file. */
const THE_ASSIGNMENTS_OF_EACH_FILE = new WeakMap<ts.SourceFile, Map<ts.Symbol, ts.BinaryExpression[]>>();
function theAssignmentsOf(sf: ts.SourceFile): Map<ts.Symbol, ts.BinaryExpression[]> {
  let assignments = THE_ASSIGNMENTS_OF_EACH_FILE.get(sf);
  if (assignments) return assignments;
  const found = new Map<ts.Symbol, ts.BinaryExpression[]>();
  const visit = (node: ts.Node): void => {
    if (
      ts.isBinaryExpression(node) &&
      ts.isIdentifier(node.left) &&
      (node.operatorToken.kind === ts.SyntaxKind.EqualsToken ||
        node.operatorToken.kind === ts.SyntaxKind.PlusEqualsToken)
    ) {
      const symbol = theSymbolOf(sf, node.left);
      if (symbol) found.set(symbol, [...(found.get(symbol) ?? []), node]);
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  assignments = found;
  THE_ASSIGNMENTS_OF_EACH_FILE.set(sf, assignments);
  return assignments;
}

/** Every expression a variable is given before a place in a file: the declaration its name resolves to in its scope
 *  (a parameter's is unseen), if it gives one, and every assignment (= or +=) to it after that declaration and before
 *  the place (`let chance;` then `chance = …`: its assignments only). */
function whatAVariableIsGiven(sf: ts.SourceFile, symbol: ts.Symbol, before: number): ts.Expression[] {
  const declaration = symbol.valueDeclaration;
  if (!declaration || !ts.isVariableDeclaration(declaration)) return [];
  const from = declaration.getStart(sf);
  return [
    ...(declaration.initializer ? [declaration.initializer] : []),
    ...(theAssignmentsOf(sf).get(symbol) ?? [])
      .filter((a) => a.getStart(sf) < before && a.getStart(sf) > from)
      .map((a) => a.right),
  ];
}

/** What a function the file declares returns: an arrow function's body, or each return of a function declaration or
 *  expression (not those of a function inside it). None for a function the file imports. */
function whatAFunctionReturns(symbol: ts.Symbol): ts.Expression[] {
  const declaration = symbol.valueDeclaration;
  const fn =
    declaration && ts.isFunctionDeclaration(declaration)
      ? declaration
      : declaration &&
          ts.isVariableDeclaration(declaration) &&
          declaration.initializer &&
          (ts.isArrowFunction(declaration.initializer) || ts.isFunctionExpression(declaration.initializer))
        ? declaration.initializer
        : undefined;
  if (!fn?.body) return [];
  if (!ts.isBlock(fn.body)) return [fn.body];
  const found: ts.Expression[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isReturnStatement(node) && node.expression) found.push(node.expression);
    if (!ts.isFunctionLike(node)) ts.forEachChild(node, visit);
  };
  ts.forEachChild(fn.body, visit);
  return found;
}

/** Every kind the facts modules declare: a record's kind among them is the record's name, not words (its literal is
 *  read as a kind of its module: where the companies muster, say). */
let THE_KINDS_THE_FACTS_MODULES_DECLARE: ReadonlySet<string> | undefined;
function isTheKindOfADeclaredRecord(sf: ts.SourceFile, p: ts.ObjectLiteralElementLike): boolean {
  THE_KINDS_THE_FACTS_MODULES_DECLARE ??= new Set(FACTS_MODULES.flatMap((file) => [...kindsDeclaredIn(file)]));
  return (
    ts.isPropertyAssignment(p) &&
    p.name.getText(sf) === 'kind' &&
    ts.isStringLiteralLike(p.initializer) &&
    THE_KINDS_THE_FACTS_MODULES_DECLARE.has(p.initializer.text)
  );
}

/** Why a value holds words (null: it holds none). */
function whyItHoldsWords(
  sf: ts.SourceFile,
  value: ts.Expression,
  place: number,
  seen: ReadonlySet<ts.Symbol>,
): string | null {
  const inner = (e: ts.Expression): string | null => whyItHoldsWords(sf, e, place, seen);
  const first = (es: readonly ts.Expression[]): string | null => {
    for (const e of es) {
      const why = inner(e);
      if (why) return why;
    }
    return null;
  };
  if (ts.isStringLiteral(value) || ts.isNoSubstitutionTemplateLiteral(value))
    return value.text ? `the words ${JSON.stringify(value.text)}` : null;
  if (ts.isTemplateExpression(value)) {
    const text = value.head.text + value.templateSpans.map((s) => s.literal.text).join('');
    return text
      ? `a template with the words ${JSON.stringify(text)}`
      : first(value.templateSpans.map((s) => s.expression));
  }
  if (
    ts.isParenthesizedExpression(value) ||
    ts.isAsExpression(value) ||
    ts.isNonNullExpression(value) ||
    ts.isSatisfiesExpression(value)
  )
    return inner(value.expression);
  if (ts.isConditionalExpression(value)) return first([value.whenTrue, value.whenFalse]);
  if (ts.isBinaryExpression(value)) {
    const operator = value.operatorToken.kind;
    return operator === ts.SyntaxKind.PlusToken ||
      operator === ts.SyntaxKind.BarBarToken ||
      operator === ts.SyntaxKind.QuestionQuestionToken ||
      operator === ts.SyntaxKind.AmpersandAmpersandToken
      ? first([value.left, value.right])
      : null;
  }
  if (ts.isArrayLiteralExpression(value)) return first(value.elements);
  if (ts.isObjectLiteralExpression(value))
    return first(
      value.properties.flatMap((p) =>
        isTheKindOfADeclaredRecord(sf, p)
          ? []
          : ts.isPropertyAssignment(p)
            ? [p.initializer]
            : ts.isShorthandPropertyAssignment(p)
              ? [p.name]
              : [],
      ),
    );
  if (ts.isElementAccessExpression(value) || ts.isPropertyAccessExpression(value)) {
    let table: ts.Expression = value.expression;
    while (ts.isParenthesizedExpression(table)) table = table.expression;
    const symbol = ts.isIdentifier(table) ? theSymbolOf(sf, table) : undefined;
    if (symbol && !seen.has(symbol)) {
      const given = whatAVariableIsGiven(sf, symbol, place);
      table = given.length === 1 && given[0] ? given[0] : table;
    }
    return ts.isObjectLiteralExpression(table) || ts.isArrayLiteralExpression(table)
      ? inner(table) && `a table of words (${value.expression.getText(sf)})`
      : null;
  }
  if (ts.isCallExpression(value)) {
    const callee = value.expression;
    const name = ts.isPropertyAccessExpression(callee) ? callee.name.text : ts.isIdentifier(callee) ? callee.text : '';
    if (name === 'String' && value.arguments[0]) return inner(value.arguments[0]);
    if (WRITE_WORDS.has(name) && ts.isPropertyAccessExpression(callee)) return `words written by ${name}`;
    if (ON_ITS_STRING.has(name) && ts.isPropertyAccessExpression(callee)) return inner(callee.expression);
    if (WORD_HELPER.test(name)) return `the word helper ${name}`;
    const helper = ts.isIdentifier(callee) ? theSymbolOf(sf, callee) : undefined;
    if (!helper || seen.has(helper)) return null;
    const inside = new Set([...seen, helper]);
    for (const returned of whatAFunctionReturns(helper)) {
      const why = whyItHoldsWords(sf, returned, returned.getStart(sf), inside);
      if (why) return `${name}(), returning ${why}`;
    }
    return null;
  }
  const symbol = ts.isIdentifier(value) ? theSymbolOf(sf, value) : undefined;
  if (ts.isIdentifier(value) && symbol && !seen.has(symbol)) {
    const inside = new Set([...seen, symbol]);
    for (const given of whatAVariableIsGiven(sf, symbol, place)) {
      const why = whyItHoldsWords(sf, given, given.getStart(sf), inside);
      if (why) return `${value.text}, given ${why}`;
    }
  }
  return null;
}

/** The kinds a facts module declares (each `kind: '…'` of its types). */
function kindsDeclaredIn(file: string): Set<string> {
  const sf = ts.createSourceFile(file, fs.readFileSync(path.join(ROOT, file), 'utf8'), ts.ScriptTarget.Latest, true);
  const kinds = new Set<string>();
  const visit = (node: ts.Node): void => {
    if (
      ts.isPropertySignature(node) &&
      node.name.getText(sf) === 'kind' &&
      node.type &&
      ts.isLiteralTypeNode(node.type) &&
      ts.isStringLiteral(node.type.literal)
    )
      kinds.add(node.type.literal.text);
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return kinds;
}

/** Every field of a fact literal of the kinds given that holds words, in a file's text: "line kind field: why". */
/** Each file's syntax tree, parsed once for every area (by its path and its text). */
const THE_TREE_OF_EACH_FILE = new Map<string, ts.SourceFile>();
function theTreeOf(file: string, text: string): ts.SourceFile {
  const key = `${file}\0${text}`;
  let sf = THE_TREE_OF_EACH_FILE.get(key);
  if (!sf) THE_TREE_OF_EACH_FILE.set(key, (sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true)));
  return sf;
}

/** An object literal with a `kind` written as a string: a line's facts, when its kind is one a facts' module declares. */
interface AnObjectWithAKind {
  readonly node: ts.ObjectLiteralExpression;
  readonly kindField: ts.PropertyAssignment;
  readonly kind: string;
}
/** Every object with a kind in a file's tree, in the order written: walked for once, for all the areas' cases. */
const THE_OBJECTS_WITH_A_KIND = new WeakMap<ts.SourceFile, readonly AnObjectWithAKind[]>();
function everyObjectWithAKind(sf: ts.SourceFile): readonly AnObjectWithAKind[] {
  const kept = THE_OBJECTS_WITH_A_KIND.get(sf);
  if (kept) return kept;
  const found: AnObjectWithAKind[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isObjectLiteralExpression(node)) {
      const kindField = node.properties.find(
        (p): p is ts.PropertyAssignment =>
          ts.isPropertyAssignment(p) && p.name.getText(sf) === 'kind' && ts.isStringLiteralLike(p.initializer),
      );
      if (kindField && ts.isStringLiteralLike(kindField.initializer))
        found.push({ node, kindField, kind: kindField.initializer.text });
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  THE_OBJECTS_WITH_A_KIND.set(sf, found);
  return found;
}

function fieldsHoldingWords(file: string, text: string, kinds: ReadonlySet<string>): string[] {
  const sf = theTreeOf(file, text);
  const found: string[] = [];
  for (const { node, kindField, kind } of everyObjectWithAKind(sf)) {
    if (!kinds.has(kind)) continue;
    for (const field of node.properties) {
      if (field === kindField) continue;
      const name =
        ts.isPropertyAssignment(field) || ts.isShorthandPropertyAssignment(field) ? field.name.getText(sf) : '';
      const value = ts.isPropertyAssignment(field)
        ? field.initializer
        : ts.isShorthandPropertyAssignment(field)
          ? field.name
          : null;
      const why = value ? whyItHoldsWords(sf, value, node.getStart(sf), new Set()) : 'a spread: its fields unseen';
      if (why && !NOT_WORDS[name]?.includes(kind)) {
        const line = sf.getLineAndCharacterOfPosition(field.getStart(sf)).line + 1;
        found.push(`${String(line)} ${kind} ${name}: ${why}`);
      }
    }
  }
  return found;
}

/** Every .ts file under a folder of the repository, by its path from the root. */
function filesUnder(folder: string): string[] {
  return fs
    .readdirSync(path.join(ROOT, folder), { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.ts'))
    .map((f) => path.join(folder, f))
    .sort();
}

/** Every file of src/engine/ with its text, read once for all the areas' cases. */
let theEnginesFilesRead: readonly (readonly [file: string, text: string])[] | undefined;
const theEnginesFiles = () =>
  (theEnginesFilesRead ??= filesUnder('src/engine').map(
    (file) => [file, fs.readFileSync(path.join(ROOT, file), 'utf8')] as const,
  ));

test.for(AREAS)(
  "%s's facts hold values, not words (%s, %s)",
  timeLimitForTheWork({ everyFileReads: 1 }),
  ([, factsModule]) => {
    const kinds = kindsDeclaredIn(factsModule);
    expect(kinds.size, `the kinds ${factsModule} declares`).toBeGreaterThan(0);
    const found = theEnginesFiles().flatMap(([file, text]) =>
      fieldsHoldingWords(file, text, kinds).map((f) => `${file}:${f}`),
    );
    expect(found).toEqual([]);
  },
);

test.for(FACTS_MODULES)('%s imports none of the world’s types (src/schemas/)', (file) => {
  const sf = ts.createSourceFile(file, fs.readFileSync(path.join(ROOT, file), 'utf8'), ts.ScriptTarget.Latest, true);
  const imports = sf.statements
    .filter(ts.isImportDeclaration)
    .map((i) => (ts.isStringLiteral(i.moduleSpecifier) ? i.moduleSpecifier.text : ''));
  expect(imports.filter((from) => from.includes('schemas/'))).toEqual([]);
});

// The rule finds what it should: each way a field can hold words, planted in one file, and none of the values.
test('the rule refuses every way of handing words, and lets every value through', () => {
  const kinds = new Set(['a planted line']);
  const planted = `
    const table = { Weak: 'a dangerous' };
    const clause = 'a clause';
    let built = '';
    built += \` and \${n} more\`;
    const count = pcHitSkill(foe, 'melee'), roll = d100(), copy = aListAsTheLineTellsIt(names);
    narrate(narrative, {
      kind: 'a planted line',
      words: 'a word',
      plural: n !== 1 ? 's' : '',
      mark: roll <= chance ? ' ✓' : ' ✗',
      template: \`\${n}%\`,
      onlyInAPlaceholder: \`\${clause}\`,
      joined: names.join(', '),
      formatted: pct.toFixed(0),
      helper: fmtRoll(chance, roll),
      icon: pcWardIcon(target),
      fallback: what || 'the daze',
      lowered: clause.toLowerCase(),
      fromATable: table[power],
      throughAVariable: clause,
      builtUp: built,
      inARecord: { odds: \` (\${mercy}%)\` },
      ...spread,
      aNumber: count,
      aRoll: roll,
      aName: target.name,
      aFlag: target.kind === 'monster',
      aCopy: copy,
      aRecord: { mercy, shown },
      anArgument: theNamesAsTheLineTellsThem(spells.slice(0, 4)),
      aKey: aFightersWardAsTheLineTellsIt(target, 'schoolWard'),
      aSlug: PC_CHANNEL[kind],
      aRecordOfADeclaredKind: { kind: 'a hero practises alone', level: n },
      aRecordOfNoDeclaredKind: { kind: 'words no facts module declares', level: n },
    });
    narrate(narrative, { kind: 'another area', words: 'its words' });`;
  expect(fieldsHoldingWords('planted.ts', planted, kinds).map((f) => f.split(':')[0]?.split(' ').pop())).toEqual([
    'words',
    'plural',
    'mark',
    'template',
    'onlyInAPlaceholder',
    'joined',
    'formatted',
    'helper',
    'icon',
    'fallback',
    'lowered',
    'fromATable',
    'throughAVariable',
    'builtUp',
    'inARecord',
    '',
    'aRecordOfNoDeclaredKind',
  ]);
});

// A name is the declaration it resolves to in its own scope, not the last one of that name above it in the file (B-31's
// sweep): a parameter named like another function's words is a value to the rule, and words declared in an outer scope
// are words though another function declares the same name, with a value, nearer the fact.
test('the rule reads a name in its own scope', () => {
  const kinds = new Set(['a planted line']);
  const planted = `
    const tone = 'a loud word';
    function settle() {
      const why = 'the words of a reason';
      narrate(narrative, { kind: 'a planted line', aLocal: why });
    }
    function strand(why) {
      const tone = 0;
      narrate(narrative, { kind: 'a planted line', aParameter: why, aLocalNamedLikeAnOuterOne: tone });
    }
    narrate(narrative, { kind: 'a planted line', theOuterOne: tone });`;
  expect(fieldsHoldingWords('planted.ts', planted, kinds).map((f) => f.split(':')[0]?.split(' ').pop())).toEqual([
    'aLocal',
    'theOuterOne',
  ]);
});

// A variable declared with no value is read by its later assignments (B-31's sweep): `let chance;`, then `chance = …`.
test('the rule reads what a variable declared with no value is given later', () => {
  const kinds = new Set(['a planted line']);
  const planted = `
    let theChance, theOdds;
    theChance = \`\${n}%\`;
    theOdds = n;
    narrate(narrative, { kind: 'a planted line', givenWordsLater: theChance, givenAValueLater: theOdds });`;
  expect(fieldsHoldingWords('planted.ts', planted, kinds).map((f) => f.split(':')[0]?.split(' ').pop())).toEqual([
    'givenWordsLater',
  ]);
});

// A call of a function the same file declares is what it returns (B-31's sweep): an arrow function's body, or each
// return of a function declaration or expression (not the returns of a function inside it).
test('the rule reads what a local function returns', () => {
  const kinds = new Set(['a planted line']);
  const planted = `
    const provinceNameOf = (id) => provs[id]?.name || 'unknown';
    const idOf = (p) => p.id;
    function theOdds(n) {
      const inner = () => 'not its return';
      if (n > 1) return n;
      return \`\${n}%\`;
    }
    const theSide = function (s) {
      return s.realmId;
    };
    narrate(narrative, {
      kind: 'a planted line',
      anArrowsWords: provinceNameOf(id),
      anArrowsValue: idOf(p),
      aDeclarationsWords: theOdds(n),
      anExpressionsValue: theSide(s),
    });`;
  expect(fieldsHoldingWords('planted.ts', planted, kinds).map((f) => f.split(':')[0]?.split(' ').pop())).toEqual([
    'anArrowsWords',
    'aDeclarationsWords',
  ]);
});
