// Since P1-11e43 this test keeps only the copies below "The copies, imported" (since P1-13e12 each imported from its
// page file, with no vm; the checks and the values in
// tests/lib/the-worlds-and-the-checks-of-the-portals-forecasts-and-copies-against-the-turn.ts): the order form's
// forecasts, ledger, Practice Skill note and order list are checked, imported with no vm, by
// tests/unit/the-order-forms-forecasts-agree-with-the-turn.test.ts; the 11 projection cases and the values' reach by
// tests/unit/the-rules-the-shared-door-hands-the-portal-answer-alike-on-the-report-and-the-state.test.ts; and the
// turn report's flying carry and druidNeedP's shortfall cases are dropped (each checked one call twice). The account
// below is of the checks as they were built, where each now runs.
// The player portal's copies of the engine's rules agree with the engine, and the report hands the portal what the
// engine reads (P1-11a2, P1-11a4). P1-11a4 swapped
// the 16 copies that agreed for the engine's own functions (the portal imports them through src/shared/), so their
// swap cases went with them; for the 9 whose value the report makes from the state, the truth case stays as a
// projection case: the engine's function on the report's value and on the state's, the same answer (and for the beast
// command, which P1-11b3 swapped, and the sea lift, P1-11b4's). For effMagicLvl, a copy that stays, the truth: the copy
// on the report's value, against the level the report sends. For the copies that read the realm, the report's shape or
// the world (P1-11b1: the Druid a hero needs, the army card's Druid and sea lines, the turn report's flying carry, the
// Explore forecast and its march-in share), the truth too (since P1-11b3 the Druid ones call the engine's rule with the
// portal's level of the hero's Druid; since R-120 they agree beside a Crown; since R-125 the Explore forecast, the
// march-in share and the sea note agree; since P1-11d14 the Explore forecast asks the engine's rule, with what the
// report gives it). Since P1-11c1, the order form's Cast Spell tables against
// the content's spells, its target field and its casting count against the engine's Cast Spell order, and the army
// card's kin and feud against the battle's armStr. Since P1-11d1, the march: the portal's three hex steps (the engine's
// own since P1-11d6, handed through src/shared/: projection cases) against the engine's step, where the form says a hero
// will stand after his Moves and Forced Marches against where the turn leaves him, and the share marching in maps
// against the turn's (they agree since R-128, but for the forecast limits it accepts, pinned). Since P1-11d2, what a
// hero holds: what the form says he will carry and lead, and a garrison hold, after his orders, against the turn's
// phases (they agree since R-129, the Stone used too). Since P1-11d3, the orders: the
// order list's names against the turn's, the orders it offers a hero against those the turn lets him give, and the
// creed orders' fields against their rows and the turn (they agree since R-131, R-132 and R-133). Since P1-11d4, gold
// and practice: the treasury ledger against what the turn spends and Early Winter charges, the Practice Skill note
// against the chance the turn rolls, and the comrades a hero's field counts as practising beside him against the
// turn's (they agree since R-134, but for its forecast limit, pinned: the Host-Leader on a report that doesn't name
// him). And each engine function leaves its input as it was.
// Level 1 (unit): pure functions on values, from a game played with the engine's modules imported directly and a world
// staged through the report's own projection. No page is needed, and a static test can't compare what two functions
// answer.
//
// In full, what it checks (tests/every-test-its-level-and-what-it-checks.md gives it one line):
// (Since P1-11e43 the projection cases, the march's forecast, what a hero holds, the order list, the ledger and the
// Practice Skill note are the two tests named above; the flying carry and druidNeedP's shortfall cases are dropped.)
// The player portal's copies of the engine's rules that are left, and the engine's functions it now calls in their
// place (P1-11a2, P1-11a4). The copies are imported from `src/ui/player/` (since P1-13e12), the page's globals they
// read staged; the engine's functions are imported directly, with no `vm`. The
// values: the balance matrix's game scripted-05, played with the engine's modules imported directly (its scripted
// realm's report after every turn, and the state it was built from), and a staged world handed through the report's own
// projection (`buildTurnReport`): every catalogue item (and each race-bound one under the race's old name), held by a
// hero of every race and alignment; every unit type at every quality, plain, skeletal, summoned for the turn or of the
// Wild Hunt; every column of one to three units of each kind (flyers, winged beasts, fleets, sea beasts, cavalry, light
// and heavy foot, creatures, monsters), led with and without Naval 8 (and at Naval 7, a fleet among them); a hero beside one wearing the Crown of Command.
// P1-11a4 swapped the 16 copies that agreed for the engine's functions, so their swap cases went; for the 9 whose value
// the report makes from the state (`unitTypeOf`, `unitBaseStrength`, `isLegendaryItem`, `itemSlot`, `itemRaceOf`,
// `itemUsableBy`, `topSkillOf` with `skillFameLabelM`, `isAirCarriable`, `getFlyCapability`), a projection case: the
// engine's function on the report's value and on the state's, at 0 differences; P1-11b3's tenth,
// `countsAgainstBeastCommand` for the retired `beastCommandCountP` (on the report's unit, its flags as the realm sees
// them, against `beastCommandCount` on the state's); and P1-11b4's eleventh, `seaLiftOfAColumn` for `poSeaAnalysis`'s
// own lift (on every column under its leader, the mastery worked out as `getSeaCapability` does: its answer and every
// figure the Move notice reads, and on the state's side `getSeaCapability`'s answer; until P1-11b4 a truth case of
// `poSeaAnalysis`'s cap). For a copy that stays, the truth (the copy on the report's value, against what the engine
// sends): `effMagicLvl` is the report's effective level of each magic school, the Crown of Command's aura too (R-120:
// it adds the aura the report sends), and on staged heroes (two Dreamstones, a trained White 7) the level the turn
// casts at and its third cast's limit (R-135: it asks the turn's rule with the report's items and aura). P1-11b1 added the truth of the copies that read the realm, the report's shape or the world,
// on six more staged worlds for the Druid rule (realm 0 Good, Druidic or Evil, with and without Dragon Taming; a hero
// of every race, alignment and Druid level 0 to 5, beside a Crown of Command and away from it, with one unit of each
// Druid level and class, of his race and of none, alive and skeletal) and one for exploring (a hero of each Explorer
// level, the Loremaster and the Trailblazer, in every land terrain, under three realms): `druidNeedP`'s shortfall against the battle's
// `druIdPenaltyMult`, and the army card's Druid shortfall and mastery lines (read by their statements) against it and
// `druidMasteryGain`, agree, beside a Crown too (R-120: the battle counts its aura, as the portal does; since P1-11b3
// both call the engine's Druid rule through `src/shared/`, so these check the level of the hero's Druid each side feeds
// it); the Explore
// forecast (`exploreGainFor`) is what `resolveExploreOrder` maps, the Loremaster's too (R-125), in a realm with no
// discovery that adds to exploring, with The Compass and with Star Charts (since P1-11d14 both ask the folder's
// `theShareOfAProvinceAnExploreOrderMaps`, so these check what each feeds it); its march-in share
// (`exploreMoveGainBefore`, on a staged march into the capital) is what `resolveMoveOrder` maps, for a hero with no
// Traveller's Cloak, one worn and one carried as a spare (R-125: a worn one alone); the army card's sea note is
// `getSeaCapability`'s answer, a Naval 8 hero's too (R-125), and on staged columns of flyers beside too few hulls, its
// words written out (R-135: the card asks `seaLiftOfAColumn`); its upkeep, on staged columns under a Druid 6 hero and a
// Druidic Wonder, is what Early Winter charges (R-135); its strength of a unit, on staged columns under Druid 8, Druid 3
// and Necromancy 6 heroes and with items, is armStr's with no ground and no battle (R-135), and with War Drums and under
// the king too (since P1-11z2 the card counts the unit-strength discoveries its realm's report carries). Every engine function leaves its input as it was (the values are frozen, so a write
// throws). P1-11c1 (P1-11c, before the form takes its tables and its check from the engine's side): the order
// form's eight Cast Spell tables (`order-chances.ts` run whole, the others read by their declarations) are the ones
// `SPELL_DEFS_P` makes, each as the form reads it (a list in its order, a map, a set), but an Encounter plan lists the
// combat spells of three schools in its own order (pinned); the target field (`spellSecondaryHtml`, on a staged report
// with a hero of each kind in the caster's province and in another) offers a hero in the caster's province alone for
// exactly the 11 spells of the spells' registry's "a spell's mark must stand in the province", and for Resurrect (its
// body's province, its own rule: pinned); the form's casting count (`theSpellsTheCastSpellFieldOffersAHeroInAPhase`,
// which `buildTargetField` calls, the page's fields stood in) greys a spell out exactly where `resolveCastSpellOrder`
// blocks it (White Magic 1 to 5, every list of up to three earlier casts of Holy Symbol, Bless Province and Oratory),
// the Warlock's extra cast too (R-123: both ask the one rule, the form with the title its hero's minorHeld lists, which
// the report writes on the holder the turn counts), and
// in a realm with a Grand Cathedral (R-124: both ask the one rule of a spell that costs no slot, the form with the Wonder
// its realm's report says stands, the report built by the engine from a world with and without it); the army card's strength
// of a unit (`theArmyCardsFiguresOfAColumn`'s, which `renderReportView` calls) is `armStr`'s, kin and feud with it, and a Druid shortfall in the
// battle's order (R-122: taken off the unit's base first, rounded down, then kin and feud). Since P1-11c4 the target field's six lists that look in the caster's
// province ask the engine's mark check (through `src/shared/`), so a case pins the heroes each of the 13 spells aimed
// at a hero offers on the staged report. P1-11d1 (P1-11d; since P1-11d6 the three call the engine's hex step, so
// these are projection cases: what the portal makes of it): the portal's three hex tables (`predictedLocation`, the
// Move field's directions (`theMoveFieldsDirectionsFromWhereAHeroStandsInAPhase`, which `buildTargetField` calls),
// `lastMoveDirOf`, each run as the page runs it on the orders staged in its fields) step where `neighborInDir` and
// `getNeighborsP` do, from every province of a staged map; on a staged world with no guards (`marchingWorld`), where
// `predictedLocation` says a hero will stand is where `processOrder` leaves him for a compass step, a province next
// door, a Forced March next door or by direction, a
// Move by a province's bare number (R-128) and his own province, and since P1-11e10 for a march the turn refuses (ships
// over land, too little lift for the sea, a neutral realm's border, the war declared this turn: then a Search Lair after
// it names where he stands) and those it lets through, and since P1-11e11 for a march past his pace (the report's pools,
// a step spending the one the turn's rule names: on land, at sea, a voyage past his land pace), and since P1-11e12 for
// one step toward a far province (the turn's route on the report's map, round a neutral or unmet realm's province, none
// for a fleet inland or Men-at-Arms to a far sea, a step past his pace; a Search Lair after it); and the share `exploreMoveGainBefore` counts a march
// as mapping is the turn's at March 6 and 0 leading companies, at Explorer 7 and for a sea sailed into, and since
// P1-11e13 for a Travelworn Drape (the share his card gives) and Naval 6's charting of the coast. P1-11d2 (P1-11d, before any of it is shared):
// on a staged world with no guards (`holdingWorld`, each case on its own province), what `predictedItems`,
// `projectedLedArmies` and `projectedGarrison` (with `_projRecruitUnits`) say a hero will
// carry and lead, and a garrison hold, as the season after his orders begins, is what the turn's phases leave them
// (played one at a time, its loop's four stages each): items handed over beside him, sent by courier and passed on;
// companies recruited (a band and the province's, a garrison company, into the garrison, under a comrade), handed over,
// left and taken up, taken up as a comrade leaves them, disbanded, a Mithril suit sent with "all" (it stays on him: since
// P1-11e18, R-129), a beast past a leader's beast command (recruited, handed over, taken up), a band of garrison troops
// hired, companies taken up (the turn's last first), risen dead handed to a comrade (to their graves: since P1-11e19);
// and since P1-11e20 each season's items handed over in the turn's order of its heroes (a comrade marching in first, a
// chain of hand-overs, the quicker hero first; a comrade beside him who marches away after), and since P1-11z1 a chain
// of company hand-overs in one season; and the Philosopher's Stone used, destroyed once it finds a company to raise
// (R-129).
// P1-11d3 (P1-11d, before the creed and king check and the masteries' table are shared): each of the 46 names of the
// order list (`ACTIONS`) is the order `normaliseAction` reads it as, none read as a Defend but Defend; on staged heroes of
// realm 0 (its report as the engine builds it under each creed, and with its Wonder raised), the list `actionsFor`
// offers is what `processOrder` lets him give (no refusal the list restates): each of the 20 masteries from its level
// and not one below, the five creeds' orders to their own realm and the king's to the king, Research by the trained
// Sage, Steal by the Thief the turn counts (his gloves' too: since P1-11e21, R-130), Release Hero but by the king, the
// Grand Design until it is raised, and every order of a hero seized by a charm or hired this turn (each with the card
// the page makes him); the creed
// orders' fields (`buildTargetField`, its words and its marks) say what the rows and the turn say: the
// Broker's price, the Wild Hunt's beasts, grade, price and term, the Blood
// Offering's marks and grades, where a king may consecrate (his home and his limit the report's since P1-11e25), and the
// Wild Hunt's term with The Long Hunt
// (the turn's and the report's since P1-11e26), and the Blood Offering's rows and hint (since P1-11e27, R-133: a
// company the rite never takes is locked, and the hint names what the turn gives and raises, a side left empty too).
// P1-11d4 (P1-11d, before the ledger's wages, the practice chance and the co-trainer are shared): on staged heroes
// of realm 0 (its report as the engine builds it from each world), what the treasury ledger (`computeOrderLedgerP`)
// says the orders will spend and add to the wages is what the turn takes from the treasury in their phase and adds to
// Early Winter's wages (each hero who served before at his wage without them): a company of the province, two at the
// capital, a garrison company, a mercenary band, a wandering hero, Supply Depots under its cap, a Druid 5 hero's beast,
// and since P1-11e29 (R-134) a Druid 6 hero's beast (half price and half wage), a beast under a Druidic Wonder (half
// wage) and a company under the Host-Leader where the report names him (1g less), and since P1-11e30 (R-134) the upkeep
// and hero-wage discoveries' savings shared under their caps (Supply Depots past its cap, Granaries, Inspiring
// Leadership), the Wild Hunt; pinned where it can't (a forecast limit, R-134): a company under
// the Host-Leader on a report that doesn't name him (the titles not yet public); the Practice Skill note (`orderChanceNote`)
// quotes the chance `processOrder` rolls at Melee 0 to 4, for a Human hero of another realm and with the practice
// discoveries, and since P1-11e28 (R-134) for a Human of a Human realm (the turn's x1.5, which it names) and at Melee 5
// (it says no roll is made, as the turn makes none); and the
// comrades a hero's Practice Skill field counts as practising beside him (`practiceCompanionSkill`) are the turn's
// co-trainers: of his realm, alive, in his province that season (marched there or away the season before too), at the
// same skill, of any level. Since P1-21n (each red on its mutant of the 2026-11-07 session): the march-in share of an
// Explorer counting above his trained level, the Send Item field's Mithril suit greyed however its items are ticked, the
// army card's half beast wage and Druid 8 quality read from his trained Druid, and the ledger's wage of a beast mustered
// to a comrade read from the comrade's column. Since B-31's sweep: the Recruit field's Creature and Monster tags;
// the Move field with no way into a hex the map holds no province in, and the Cast Spell rows after a Psychic practice:
// its spells offered, the Warlock's extra cast in the school it makes his best; the army card's sea note on
// half a hull and an airborne column, and its upkeep of a company with no wage given.
// Level 1: pure functions on values; no page is needed, and a static test can't compare what two functions answer.
// Planted faults: in the PRs (P1-11a2, P1-11a4, P1-11b1, P1-11b2, P1-11b3, P1-11b4, P1-11c1, P1-11c4, P1-11d1, P1-11d2,
// P1-11d3, P1-11d4, P1-11d14)
import '../lib/the-whole-engine.ts';
import { beforeAll, describe, expect, test } from 'vitest';
import {
  armyCardKinAgainstTheBattle,
  armyCardMasteryAgainstTheTurn,
  armyCardSeaNoteAgainstTheEngine,
  armyCardSeaNoteOnStagedColumns,
  theArmyCardsStrengthAgainstTheTurn,
  theArmyCardsUpkeepAgainstTheTurn,
  aStagedHeroLeading,
  armyCardShortfallAgainstTheBattle,
  whatTheDruidCasesAreAbout,
  castingLimitAgainstTheOrder,
  effMagicLvlOnStagedHeroes,
  COPY_FUNCTIONS,
  isObj,
  type Comparison,
  type Copies,
  type Obj,
  type TheOrderFormsSpells,
  effMagicLvlAgainstTheReport,
  exploreForecastAgainstTheOrder,
  kinWorld,
  marchInGainAgainstTheMoveOrder,
  oneUnitTypePerDruidLevelAndClass,
  sameAnswer,
  samples,
  type Samples,
  theContentsSpellTables,
  theFormsSpellTablesAgainstTheContent,
  theFormsTargetsAgainstTheMarkCheck,
  theGamePlayed,
  theHeroesEachSpellAimedAtAHeroOffers,
  THE_MARCHES_IN_THE_FORECAST_GETS_RIGHT,
  theSendItemFieldWithAMithrilSuitAgainstTheTurn,
  theSendItemFieldsMithrilBoxOn,
  theMarchInForecastAgainstTheTurn,
  theMarchesInOfTheRealmsHeroesAgainstTheTurn,
  anEarlierExploreOnGroundTheOrderDataDoesNotHold,
  theMoveNoteOnAFarProvinceWithShipsAboardAgainstTheTurn,
  theMarchInShareOfAHeroWhoseCardGivesNoShareOfHisWornItems,
  theMarchInShareOfAHeroWhoseExplorerCountsAboveHisTrainedLevel,
  theCoastBesideASeaTheReportShowsNoGroundOf,
  thePortalsHexTablesAgainstTheEngine,
  theCreedFieldsAgainstTheRowsAndTheTurn,
  THE_CREED_FIELDS_THE_TURN_AGREES_WITH,
  theCoTrainersAgainstTheTurn,
  THE_COMRADES_AT_PRACTICE,
  theWarlocksTitle,
  worldSamples,
  type WorldSamples,
} from '../lib/the-worlds-and-the-checks-of-the-portals-forecasts-and-copies-against-the-turn.ts';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import * as theSharedDoor from '../../src/shared/the-engines-rules-the-player-portal-shares.ts';
import { initializersOf, SRC } from '../lib/source.ts';
import * as l79Orders from '../../src/ui/player/l79-orders.ts';
import * as moveAnalysis from '../../src/ui/player/move-analysis.ts';
import * as orderChances from '../../src/ui/player/order-chances.ts';
import * as orderTargets from '../../src/ui/player/order-targets.ts';
import * as skillsAndProjections from '../../src/ui/player/skills-and-projections.ts';
import * as theLedger from '../../src/ui/player/the-order-forms-ledger-practice-note-order-list-and-magic-levels-on-the-orders-handed-them.ts';
import * as thePagesSide from '../../src/ui/player/the-orders-the-form-holds-handed-to-its-forecasts.ts';
import * as titles from '../../src/ui/player/titles.ts';
import { KC_RIVAL_RACE } from '../../src/content/kingdoms-call-data.ts';
import { unitBaseStrength } from '../../src/engine/rules-on-plain-values/unit-types-and-base-strength.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

// ── The copies, imported from their page files (src/ui/player/) ────
//
// Each copy is the page's own function, imported and called on the report and the orders handed in, with the page's
// globals it reads staged on globalThis as the page holds them: the report it shows (currentReport), the declarations
// of war its form holds (diploChoices) and a stand-in for its fields (document.getElementById), each put back after the
// call. The army card's figures are skills-and-projections.ts's two functions, which report.ts's renderReportView
// calls; the Move field's directions and the Cast Spell rows are order-targets.ts's two functions, which its
// buildTargetField calls. The four spell tables the page declares inside a function (the action spells in
// order-targets.ts, the spells aimed at a province or a hero in titles.ts's spellSecondaryHtml) are each set by a
// function src/shared/ hands it, imported here.

/** The function `name` of the module `module` (a page file's export), to call on any values. */
function aFunctionOf(module: Obj, name: string): (...args: unknown[]) => unknown {
  const found = module[name];
  if (typeof found !== 'function') throw new Error(`the player portal has no function ${name}`);
  return (...args) => {
    const answer: unknown = Reflect.apply(found, undefined, args);
    return answer;
  };
}

// ── The page's globals, staged ────

/** The globals the page's files read as they run: the report the page shows, the declarations of war its form holds
 *  (by realm) and its fields, each a property of globalThis, as items-and-heroes.ts declares the first two. */
interface ThePagesGlobals {
  readonly currentReport: unknown;
  readonly diploChoices?: unknown;
  readonly document: unknown;
}

/** `fn`'s answer with the page's globals set to `globals`, each put back as it was after (a global that wasn't there
 *  is taken away again). */
function withThePagesGlobals<T>(globals: ThePagesGlobals, fn: () => T): T {
  const names = Object.keys(globals);
  const before = names.map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const);
  Object.assign(globalThis, globals);
  try {
    return fn();
  } finally {
    for (const [name, was] of before)
      if (was) Object.defineProperty(globalThis, name, was);
      else Reflect.deleteProperty(globalThis, name);
  }
}

/** The orders staged for a check: by hero, then by phase, each { action, target } and since P1-11d1 its recipient or
 *  comrade (`extra`). */
type TheOrdersStaged = Readonly<Record<string, unknown>>;

/** The staged order of the hero `heroId` in the phase `phase`, if any. */
function theOrderStaged(orders: TheOrdersStaged, heroId: string, phase: string): Obj | null {
  const his = orders[heroId];
  const order: unknown = Array.isArray(his) ? his[Number(phase)] : undefined;
  return isObj(order) ? order : null;
}

/** A Recruit's widget (po-target-wrap-…), as the projections of what a hero holds read it: its ticks and its "Muster
 *  to", as the target updateRecruitTarget writes holds them (the ticks, then the destination unless it is the hero
 *  himself). */
function aRecruitsWidget(target: unknown) {
  const tokens = (typeof target === 'string' ? target : '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
  const ticked = tokens.filter((t) => !t.startsWith('to:'));
  const musterTo = tokens.find((t) => t.startsWith('to:')) ?? 'to:self';
  return {
    querySelector: (selector: string) => (selector === '.po-recruit-dest' ? { value: musterTo } : null),
    querySelectorAll: (selector: string) =>
      selector === 'input[type="checkbox"]:checked' ? ticked.map((value) => ({ value })) : [],
  };
}

/** The page's fields (po-action-<hero>-<phase>, po-target-…, po-extra-…, po-target-wrap-…) standing in for the orders
 *  staged: an order's extra none read as '', a Recruit's widget, and no field for a phase with no order staged. */
function theFieldsOfTheOrders(orders: TheOrdersStaged) {
  return {
    getElementById: (id: string) => {
      const wrap = /^po-target-wrap-(.+)-(\d+)$/.exec(id);
      if (wrap) {
        const order = theOrderStaged(orders, wrap[1] ?? '', wrap[2] ?? '');
        return order?.['action'] === 'Recruit Armies' ? aRecruitsWidget(order['target']) : null;
      }
      const field = /^po-(action|target|extra)-(.+)-(\d+)$/.exec(id);
      const order = field ? theOrderStaged(orders, field[2] ?? '', field[3] ?? '') : null;
      if (!field || !order) return null;
      return {
        value:
          field[1] === 'action'
            ? order['action']
            : field[1] === 'target'
              ? order['target']
              : ([order['extra']].find(Boolean) ?? ''),
      };
    },
  };
}

/** `fn`'s answer on the report `report` and the orders staged, the form holding the declarations of war
 *  `declarations` (none: {}, as the page's diploChoices starts). */
function onTheOrders<T>(report: unknown, orders: unknown, fn: () => T, declarations?: unknown): T {
  const staged: TheOrdersStaged = isObj(orders) ? orders : {};
  return withThePagesGlobals(
    {
      currentReport: report,
      diploChoices: [declarations].find(Boolean) ?? {},
      document: theFieldsOfTheOrders(staged),
    },
    fn,
  );
}
/** `fn`'s answer with no report shown and no order staged: the page's globals as it starts. */
const atRest = <T>(fn: () => T): T => onTheOrders(null, {}, fn);

/** The army card's figures of the column `arr` the hero `c` leads, on the report `report`
 *  (skills-and-projections.ts's theArmyCardsFiguresOfAColumn, which renderReportView calls): the column's, and each
 *  unit's (`units`). */
function theArmyCardsFigures(arr: unknown, c: unknown, report: unknown): Obj {
  const figures = aFunctionOf(skillsAndProjections, 'theArmyCardsFiguresOfAColumn')(arr, c, report);
  if (!isObj(figures)) throw new Error('the army card has no figures');
  return figures;
}

/** The army card's figures of the one unit `a` the hero `c` leads, on the report `report`. */
function theArmyCardsFiguresOfAUnit(a: unknown, c: unknown, report: unknown): Obj {
  const units = theArmyCardsFigures([a], c, report)['units'];
  const unit: unknown = Array.isArray(units) ? units[0] : undefined;
  if (!isObj(unit)) throw new Error('the army card has no figures for the unit');
  return unit;
}

/** What order-targets.ts's function `name` gives on `args`: its object of named values. */
function theTargetFieldsValues(name: string, ...args: unknown[]): Obj {
  const made = aFunctionOf(orderTargets, name)(...args);
  if (!isObj(made)) throw new Error(`the target field's ${name} gave no values`);
  return made;
}

// ── The copies ────

/** The player portal's copies, under the checks' names: each page function imported, called on the report and the
 *  orders handed in with the page's globals staged, and the inline copies run by their statements. */
function playerPortalCopies(): Copies {
  const call = aFunctionOf;
  const made: Record<string, (...args: unknown[]) => unknown> = {
    // the level of a magic school the form offers spells by (it feeds the engine's theLevelAHerosSkillCountsAt)
    effMagicLvl: (c, school) => atRest(() => call(theLedger, 'effMagicLvl')(c, school)),
    // exploreGainFor reads the report the page shows (its currentReport): here, the one handed in
    exploreGainOn: (report, c, terrain) =>
      onTheOrders(report, {}, () => call(orderTargets, 'exploreGainFor')(c, terrain)),
    // the share of the province `provId` the hero `c` maps marching in, in the phases before `upTo`
    exploreMoveGainOn: (report, orders, c, upTo, provId) =>
      onTheOrders(report, orders, () => call(orderTargets, 'exploreMoveGainBefore')(c, upTo, provId)),
    // the share of the province `provId` the realm's heroes map marching in before an Explore of the phase `ph` (R-446)
    exploreMarchesInOn: (report, orders, ph, provId) =>
      onTheOrders(report, orders, () => call(orderTargets, 'exploreMarchesInBefore')(ph, provId)),
    // the share of the province `provId` the realm's earlier Explore orders map before the hero `heroId`'s of the phase `ph`
    // the Move note under the hero `heroId`'s Move order of the phase `ph`
    theMoveNoteOn: (report, orders, heroId, ph) =>
      onTheOrders(report, orders, () => String(call(moveAnalysis, 'theMoveModeNoteOf')(heroId, ph))),
    exploreQueuedOn: (report, orders, heroId, ph, provId) =>
      onTheOrders(report, orders, () => call(orderTargets, 'exploreQueuedBefore')(heroId, ph, provId)),
    // where the hero `heroId` will stand once his orders of the phases before `upTo` are carried out (its id, or
    // null); since P1-11e10 with the declarations of war the form holds (by realm), if any
    predictedLocationOn: (report, orders, heroId, upTo, declarations) =>
      onTheOrders(
        report,
        orders,
        () => {
          const at = call(thePagesSide, 'predictedLocation')(heroId, upTo);
          return isObj(at) ? at['id'] : null;
        },
        declarations,
      ),
    // the compass direction a fresh Move of the phase `ph` opens on, from his Moves before it
    lastMoveDirOn: (report, orders, heroId, ph) =>
      onTheOrders(report, orders, () => call(moveAnalysis, 'lastMoveDirOf')(heroId, ph)),
    // the Move field's directions for the hero `c` in the phase `ph`, for a fresh Move (order-targets.ts's, which
    // buildTargetField calls): each option as the field writes it, its value (prov:<id>) and its words, and whether the
    // icy wastes bar a way north or south (the note under the field)
    theMoveFieldsDirectionsOn: (report, orders, c, ph) =>
      onTheOrders(report, orders, () => {
        const { dirOpts, blockedNorth, blockedSouth } = theTargetFieldsValues(
          'theMoveFieldsDirectionsFromWhereAHeroStandsInAPhase',
          c,
          ph,
          'Move',
          '',
          [report].find(Boolean) ?? {},
        );
        return { options: (Array.isArray(dirOpts) ? dirOpts : []).map(String), blockedNorth, blockedSouth };
      }),
    // what the hero `heroId` will carry once his realm's orders of the phases before `upTo` are carried out (P1-11d2):
    // each item's name, in the order of his pack
    predictedItemsOn: (report, orders, heroId, upTo) =>
      onTheOrders(report, orders, () => {
        const items = call(thePagesSide, 'predictedItems')(heroId, upTo);
        return (Array.isArray(items) ? items : []).map((it: unknown) => (isObj(it) ? it['name'] : undefined));
      }),
    // the companies the hero `heroId` will lead, and those the province `provId` will hold unled, as each phase `upTo`
    // begins (P1-11d2): each as the projection writes it
    projectedLedArmiesOn: (report, orders, heroId, upTo) =>
      onTheOrders(report, orders, () => call(thePagesSide, 'projectedLedArmies')(heroId, upTo)),
    projectedGarrisonOn: (report, orders, provId, upTo) =>
      onTheOrders(report, orders, () => call(thePagesSide, 'projectedGarrison')(provId, upTo)),
    // the companies the Pick Up field of the hero `heroId` offers in the phase `ph` (P1-11e17): the province
    // `provId`'s garrison as the phase begins, with what his comrades leave in it that phase
    thePickUpFieldsGarrisonOn: (report, orders, provId, ph, heroId) =>
      onTheOrders(report, orders, () => call(thePagesSide, 'projectedGarrison')(provId, ph, true, heroId)),
    // The order list the form offers the hero (or the card) `c` (P1-11d3): each order's name, in the list's order;
    // every name the list may hold (ACTIONS); and the mastery orders' table it reads, each order with its skill and
    // its level.
    actionsForOn: (report, c) => onTheOrders(report, {}, () => call(thePagesSide, 'actionsFor')(c)),
    theOrderListsNames: () => theLedger.ACTIONS.slice(),
    theMasteryOrdersOfTheList: () =>
      Object.entries(l79Orders.L79_ORDERS).map(([name, o]) => ({ name, skill: o.skill, level: o.lvl })),
    // The companies the Move note counts in the column of the hero `heroId` marching in the phase `ph` (P1-11d8):
    // each by its name, those the orders before it raise or bind among them.
    theMoveNotesColumnOn: (report, orders, heroId, ph) =>
      onTheOrders(report, orders, () => {
        const host = call(thePagesSide, 'projectedMoveHost')(heroId, ph);
        const armies = isObj(host) ? host['armies'] : null;
        return (Array.isArray(armies) ? armies : []).map((a: unknown) => String(isObj(a) ? a['unitName'] : a));
      }),
    // The target field of the order `saved` ({ action, target, extra }) the hero `c` gives in the phase `ph`, as the
    // form builds it, on the orders staged (P1-11d3: the creed orders' fields): its markup.
    theTargetFieldOn: (report, orders, c, ph, saved) =>
      onTheOrders(report, orders, () => String(call(orderTargets, 'buildTargetField')(c, ph, saved))),
    // What the treasury ledger says the orders staged will spend, and add to the wages (P1-11d4): its two sums.
    theLedgerOn: (report, orders) =>
      onTheOrders(report, orders, () => {
        const ledger = call(thePagesSide, 'computeOrderLedgerP')();
        return isObj(ledger) ? { spend: ledger['spend'], 'new wages': ledger['newWages'] } : null;
      }),
    // The note under the Practice Skill order of the hero `c` in the phase `ph`, its skill as staged (P1-11d4): its
    // markup.
    thePracticeNoteOn: (report, orders, c, ph) =>
      onTheOrders(report, orders, () => String(call(thePagesSide, 'orderChanceNote')(c, 'Practice Skill', ph))),
    // The skill a comrade practises beside the hero `c` in the phase `ph`, as his field reads it (P1-11d4), or ''.
    thePracticeCompanionOn: (report, orders, c, ph) =>
      onTheOrders(report, orders, () => call(orderTargets, 'practiceCompanionSkill')(c, ph)),
    // the army card's four (skills-and-projections.ts's figures, which renderReportView calls), with the page's
    // globals as it starts. Its Druid lines for one unit: the strength left of a unit of 1,000 by a Druid shortfall
    // (the card's own sum, rounded down as the battle rounds it: R-122), the Druid mastery bonus in percent, and the
    // shortfall.
    armyCardDruidLines: (a, c, report) =>
      atRest(() => {
        const unit = theArmyCardsFiguresOfAUnit(a, c, report);
        const strengthOfAThousand = Math.floor(1000 * Number(unit['theShareHisShortfallLeaves']));
        return { strengthOfAThousand, mastery: unit['mastery'], shortfall: unit['shortfall'] };
      }),
    // its sea-transport note for the column `arr` the hero `c` leads, as the words the card shows
    armyCardSeaNote: (arr, c) =>
      atRest(() => {
        const notes = call(skillsAndProjections, 'theArmyCardsAirAndSeaNotesOfAColumn')(arr, c);
        return String(isObj(notes) ? notes['_seaNote'] : undefined);
      }),
    // its strength for one unit `a` of the hero `c`, as its line shows it ("str …"): the unit's kin (its realm's
    // king's and its leader's), a rival kin's leader, a Druid shortfall and the Druid mastery, in the battle's order
    // since R-122 (P1-11c1): the shortfall off the unit's base strength first, then its kin, then the mastery
    armyCardUnitStrength: (a, c, report) => atRest(() => theArmyCardsFiguresOfAUnit(a, c, report)['bs']),
    // its upkeep for the column `arr` the hero `c` leads, as its "💰 Upkeep" figure gives it: the wage it adds for
    // each unit (P1-11e34)
    armyCardUpkeep: (arr, c, report) => atRest(() => theArmyCardsFigures(arr, c, report)['totalCost']),
  };
  for (const name of COPY_FUNCTIONS)
    if (typeof made[name] !== 'function') throw new Error(`the player portal has no function ${name}`);
  return made as Copies;
}

const THE_DOOR = 'shared/the-engines-rules-the-player-portal-shares.ts';

/** The names the page file `file` (under src/) imports from src/shared/'s door for its code. */
function theNamesItTakesFromTheDoor(file: string): ReadonlySet<string> {
  const tree = ts.createSourceFile(file, fs.readFileSync(path.join(SRC, file), 'utf8'), ts.ScriptTarget.Latest);
  const names = new Set<string>();
  for (const statement of tree.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
    const from = path.posix.normalize(path.posix.join(path.posix.dirname(file), statement.moduleSpecifier.text));
    const bindings = statement.importClause?.namedBindings;
    if (from !== THE_DOOR || statement.importClause?.phaseModifier === ts.SyntaxKind.TypeKeyword) continue;
    if (bindings && ts.isNamedImports(bindings))
      for (const element of bindings.elements) if (!element.isTypeOnly) names.add(element.name.text);
  }
  return names;
}

/** The spell table `name` the page file `file` (under src/) declares inside a function, as a list in its order: the
 *  page sets each by a bare call of a function it imports from src/shared/'s door (`theActionSpells()`), so the call
 *  is made here on the door's function. A table declared other than once, or set any other way, throws, naming it. */
function aSpellTableThePageSets(file: string, name: string): unknown[] {
  const found = initializersOf(file, name);
  const called = found.length === 1 ? /^\(?(\w+)\(\)\)?$/.exec(found[0] ?? '')?.[1] : undefined;
  const setBy: unknown =
    called && theNamesItTakesFromTheDoor(file).has(called) ? Reflect.get(theSharedDoor, called) : undefined;
  const table: unknown = typeof setBy === 'function' ? Reflect.apply(setBy, undefined, []) : undefined;
  if (!(table instanceof Set)) throw new Error(`${file}: ${name} is not set by a call of a function the door hands it`);
  return [...table];
}

/** The order form's Cast Spell tables, and its two functions that read them: order-chances.ts's three tables and
 *  move-analysis.ts's ENCOUNTER_VALID imported, the action spells (order-targets.ts's) and the spells aimed at a
 *  province or a hero (spellSecondaryHtml's) by their values; the Cast Spell rows (order-targets.ts's, which
 *  buildTargetField calls) read the page's fields (a stand-in for document.getElementById, which the form's count and
 *  getOrderTarget read), with no report shown. */
function theOrderFormsSpells(): TheOrderFormsSpells {
  const tables: unknown = JSON.parse(
    JSON.stringify({
      SPELLS_BY_SCHOOL: orderChances.SPELLS_BY_SCHOOL,
      SPELL_TO_SCHOOL: orderChances.SPELL_TO_SCHOOL,
      SPELL_REQ_LEVEL: orderChances.SPELL_REQ_LEVEL,
      PHASE_SPELLS: aSpellTableThePageSets('ui/player/order-targets.ts', 'PHASE_SPELLS'),
      _hsPhase: aSpellTableThePageSets('ui/player/order-targets.ts', '_hsPhase'),
      ENCOUNTER_VALID: moveAnalysis.ENCOUNTER_VALID,
      NEEDS_PROV: aSpellTableThePageSets('ui/player/titles.ts', 'NEEDS_PROV'),
      NEEDS_CHAR: aSpellTableThePageSets('ui/player/titles.ts', 'NEEDS_CHAR'),
    }),
  );
  // the page's fields, as the form reads them by id: here, the values handed in
  const theFieldsHeld = (fields: unknown) => ({
    getElementById: (id: string) => (isObj(fields) && id in fields ? { value: fields[id] } : null),
  });
  const made = {
    tables,
    castSpellRows: (report: unknown, c: unknown, ph: unknown, fields: unknown) =>
      withThePagesGlobals(
        { currentReport: null, document: theFieldsHeld(fields) },
        () => theTargetFieldsValues('theSpellsTheCastSpellFieldOffersAHeroInAPhase', c, ph, report)['_spellRows'],
      ),
    targetField: (report: unknown, c: unknown, spell: unknown) =>
      withThePagesGlobals({ currentReport: report, document: theFieldsHeld({}) }, () =>
        String(aFunctionOf(titles, 'spellSecondaryHtml')(report, c, 0, spell, '', spell)),
      ),
  };
  // (the form's own values: its tables as JSON, its rows and its markup)
  return made as unknown as TheOrderFormsSpells;
}

let copies: Copies;
let values: Samples;
/** `make`'s answer, made once (the P1-11b1 checks: each runs on about 90,000 Druid cases or a few hundred others). */
function lazily<T>(make: () => T): () => T {
  let kept: { value: T } | null = null;
  return () => (kept ??= { value: make() }).value;
}
// The Druid cases in two halves, each compared once by the first test that reads it: the whole list at once ran past
// one test's time limit.
const theHalvesOfTheDruidCases = [0, 1].map((half) =>
  lazily(() => {
    const middle = Math.ceil(worldValues.druid.length / 2);
    const druid = half === 0 ? worldValues.druid.slice(0, middle) : worldValues.druid.slice(middle);
    return armyCardShortfallAgainstTheBattle(copies, { ...worldValues, druid });
  }),
);
const armyCardShortfall = lazily(() => theHalvesOfTheDruidCases.flatMap((half) => half()));
const armyCardMastery = lazily(() => armyCardMasteryAgainstTheTurn(copies, worldValues));
const exploreForecast = lazily(() => exploreForecastAgainstTheOrder(copies, worldValues));
const seaNote = lazily(() => armyCardSeaNoteAgainstTheEngine(copies, values));
const stagedSeaNote = lazily(() => armyCardSeaNoteOnStagedColumns(copies));
const marchIn = lazily(() => marchInGainAgainstTheMoveOrder(copies));
const theForm = lazily(() => theOrderFormsSpells());
const castingLimit = lazily(() => castingLimitAgainstTheOrder(theForm()));
const kin = lazily(() => armyCardKinAgainstTheBattle(copies, kinWorld()));
const hexSteps = lazily(() => thePortalsHexTablesAgainstTheEngine(copies));
const marchesIn = lazily(() => theMarchInForecastAgainstTheTurn(copies));
const creedFields = lazily(() => theCreedFieldsAgainstTheRowsAndTheTurn(copies));
const coTrainers = lazily(() => theCoTrainersAgainstTheTurn(copies));
let worldValues: WorldSamples;
// The values, in one hook with a whole game's limit (the game, then the samples with the staged world, then the staged
// worlds of P1-11b1: 12.1 s together on a runner, past a hook's 10 s).
beforeAll(
  () => {
    copies = playerPortalCopies();
    theGamePlayed();
    values = samples();
    worldValues = worldSamples();
  },
  timeLimitForTheWork({ matrixGamesPlayed: 1 }).timeout,
);

/** A value in a line short enough to read (cut to 160 characters). */
const short = (x: unknown) =>
  JSON.stringify(x, (_k, v: unknown) => (v === undefined ? '(undefined)' : v)).slice(0, 160);
/** The comparisons that differ, each in a line. */
function differences(list: Comparison[]): string[] {
  return list
    .filter((c) => !sameAnswer(c.copy, c.engine))
    .map((c) => `on ${short(c.on)}: the copy ${short(c.copy)}, the engine ${short(c.engine)}`);
}
const objectsOf = (x: unknown): Record<string, unknown>[] =>
  Array.isArray(x) ? x.filter((v): v is Record<string, unknown> => typeof v === 'object' && v !== null) : [];

describe('a copy that stays (it reads the report’s shape)', () => {
  // poSeaAnalysis's cap, the other copy P1-11a2 checked the truth of here, counts through seaLiftOfAColumn since
  // P1-11b4: a projection case above.
  test("effMagicLvl is the report's effective level of each magic school, the Crown of Command's aura too (R-120)", () => {
    // The order form offers spells by effMagicLvl (a school's level, the hero's items and the aura the report says he
    // stands in); the turn casts at the report's skillEff, which counts the aura of a Crown of Command worn by a hero
    // of his realm in his province (a Curse too, but a Curse ends with the turn, so no report shows one). Since R-120
    // the two agree beside a Crown too.
    const list = effMagicLvlAgainstTheReport(copies, values);
    expect(list.filter((x) => x.aura !== 0).length).toBeGreaterThan(0);
    // the Vow of the Lore's level on each school of a hero sworn to it (B-09b, item 11): the form shows it too
    expect(list.filter((x) => x.rules !== 0).map((x) => [x.school, x.rules, x.report])).toEqual(
      ['white', 'psychic', 'illusory', 'elemental', 'necromancy'].map((school) => [school, 1, 3]),
    );
    expect(list.filter((x) => x.copy !== x.report)).toEqual([]);
  });

  test('effMagicLvl is the level the turn casts at: a trained level counts to 5, two items of one name once (R-135)', () => {
    // No matrix game trains a school past 5 or holds two of one item, so the heroes are staged. The form added every
    // item and took a trained 7 as 7: a Psychic 2 hero with two Dreamstones was offered a third Psychic cast the turn
    // refuses, and White 7 read "Lv7" where the turn counts 5. Since R-135 it asks the turn's own rule, with the items
    // and the aura the report counts.
    const list = effMagicLvlOnStagedHeroes(copies, theForm());
    expect(list.map((x) => x.engine)).toEqual([3, 5, 6, true]);
    expect(differences(list)).toEqual([]);
  });
});

describe('the copies that read the realm, the report’s shape or the world (P1-11b1)', () => {
  // Three tests, one list of values each (each list is made once, by the first test that reads it): together they
  // ran past one test's time limit. The first reads what the Druid cases are about, with no card or engine asked.
  test('the values reach every Druid level and class of unit, under each realm and hero', () => {
    const about = (x: { on: unknown }) => x.on as { unit: unknown[]; hero: unknown[]; realm: [unknown, unknown[]] };
    const need = whatTheDruidCasesAreAbout(worldValues);
    const types = new Set(need.map((x) => about(x).unit[0]));
    expect(oneUnitTypePerDruidLevelAndClass().filter((t) => !types.has(t))).toEqual([]);
    const realms = new Set(need.map((x) => JSON.stringify(about(x).realm)));
    for (const alignment of ['Good', 'Druidic', 'Evil'])
      for (const discoveries of [[], ['sd40']]) expect(realms).toContain(JSON.stringify([alignment, discoveries]));
    const heroes = new Set(need.map((x) => JSON.stringify(about(x).hero)));
    expect(heroes.size).toBeGreaterThanOrEqual(4 * 7 * 6);
    expect(need.filter((x) => x.aura > 0).length).toBeGreaterThan(1000);
  });

  test('the values reach a Loremaster and a Trailblazer', () => {
    expect(exploreForecast().filter((x) => x.loremaster).length).toBeGreaterThan(0);
    expect(
      worldValues.explore.filter((x) => objectsOf(x.hero.report['minorHeld']).some((t) => t['key'] === 'trailblazer'))
        .length,
    ).toBeGreaterThan(0);
  });

  test('the values reach a Naval 8 hero', () => {
    expect(seaNote().filter((x) => x.naval >= 8).length).toBeGreaterThan(0);
  });

  test.each([
    ['the first half of the cases', 0],
    ['the second half', 1],
  ])(
    "the army card's Druid shortfall: the strength it shows is the battle's, beside a Crown of Command too (R-120): %s",
    (_which, half) => {
      const list = theHalvesOfTheDruidCases[half]?.() ?? [];
      expect(list.length).toBeGreaterThan(0);
      expect(list.filter((x) => x.aura !== 0).length).toBeGreaterThan(0);
      expect(differences(list)).toEqual([]);
    },
  );

  test("the army card's Druid mastery bonus is the turn's (druidMasteryGain), beside a Crown of Command too", () => {
    expect(differences(armyCardMastery())).toEqual([]);
  });

  test("the Explore order's forecast is what the order maps, the Loremaster's too (R-125)", () => {
    // The turn's Explore order gives the Loremaster no more ("Loremaster explore bonus removed"); since R-125 the
    // forecast doesn't either (it added 5%: Explorer 2 in desert, 78 for 75).
    const list = exploreForecast();
    expect(list.filter((x) => x.loremaster).length).toBeGreaterThan(0);
    expect(differences(list)).toEqual([]);
  });

  test("the march-in share the Explore forecast counts is what the Move order maps, a Traveller's Cloak only when worn (R-125)", () => {
    // The Move order counts a worn item's +20% alone (activeItems); the forecast counted any Traveller's Cloak the hero
    // held, a spare in his pack too (30 for 10 at Explorer 0). Since R-125 it counts a worn one alone, by its name (a
    // cloak of another name: since R-128).
    const list = marchIn();
    for (const cloak of ['none', 'worn', 'carried']) expect(list.filter((x) => x.cloak === cloak).length).toBe(2);
    expect(differences(list)).toEqual([]);
  });

  test("the army card's sea note is getSeaCapability's answer, a Naval 8 hero's too (R-125)", () => {
    // The card halved the hulls a column needs at an effective Naval of 8, which stops at 5, so it never did: a Naval 8
    // hero read "needs 2 hulls, has 1" where the turn let the column sail. Since R-125 it reads his trained Naval, as
    // the turn's mastery does.
    const list = seaNote();
    for (const naval of [7, 8]) expect(list.filter((x) => x.naval === naval).length).toBeGreaterThan(0);
    expect(differences(list)).toEqual([]);
  });

  test("the army card's sea note pools the flyers' lift with the hulls, as the turn does (R-135)", () => {
    // No matrix game leads humanoid flyers beside too few hulls, so the columns are staged, at Naval 0 and 8. The card
    // counted the hulls alone: Eagle Riders and a Galleon Fleet with two Knights read "needs 2 hulls, has 1" where the
    // turn sails them (a hull and a flyer). Since R-135 it asks the turn's seaLiftOfAColumn, as the Move note does.
    const list = stagedSeaNote();
    expect(list).toHaveLength(12);
    for (const verdict of ['sea', 'land']) expect(list.filter((x) => x.engine === verdict).length).toBeGreaterThan(1);
    expect(differences(list)).toEqual([]);
  });

  test("the army card's upkeep is the wages the turn charges: a Druid 6 leader's beasts, or a Druidic Wonder's, pay half (R-135)", () => {
    // No matrix game has a Druid 6 hero leading beasts, so the columns are staged. The card summed each unit's whole
    // wage: two Thunderbirds under a Druid 6 hero read 8g where Early Winter charges 4g. Since R-135 it halves a beast's
    // wage as the turn does (e23's rule, with the report's Wonder flag); a skeleton, a summons and a Wild Hunt beast as
    // before. The figures are written out too: both sides ask the same halving. Since R-472 a Good realm's companies a
    // hero leads pay in full on its own ground too: Shield of the Realm halves only those stationed with no hero (the
    // other columns are staged in a Neutral realm, whose creed cuts no wage).
    const list = theArmyCardsUpkeepAgainstTheTurn(copies);
    expect(differences(list)).toEqual([]);
    expect(list.map((x) => [x.column, x.copy])).toEqual([
      ['two Thunderbirds under a Druid 6 hero', 4],
      ['two Thunderbirds under a Druid 5 hero', 8],
      ['two Thunderbirds under a Druid 5 hero of a realm whose Druidic Wonder stands', 4],
      ['a Unicorn Herd under a Druid 6 hero', 2],
      ['two Men-at-Arms under a Druid 6 hero', 6],
      ['skeletal Thunderbirds under a Druid 6 hero', 1],
      ['summoned Thunderbirds under a Druid 6 hero', 0],
      ['Thunderbirds of the Wild Hunt under a Druid 6 hero', 0],
      ['two Men-at-Arms under a hero of a Good realm in a province it holds', 6],
      ['two Thunderbirds under a Druid 6 hero of a Good realm in a province it holds', 4],
      ['two Men-at-Arms under a hero of a Good realm in a province another realm holds', 6],
      // R-446: the skeleton 1g; the Men-at-Arms 3g, less Supply Depots' 1g, less the Host-Leader's 1g, his cut the last
      ['a skeleton and Men-at-Arms under the Host-Leader of a realm with Supply Depots', 2],
    ]);
  });

  test("the army card's strength of a unit is the turn's before the ground and the foe: Druid 8, Necromancy 6, his items, the realm's discoveries (R-135)", () => {
    // No matrix game has a Druid 8 hero leading beasts, a Necromancy 6 hero leading skeletons, or a hero leading with
    // items that lift his units, so the columns are staged. The card counted the unit's base strength, a Druid shortfall,
    // its kin and the Druid mastery: Thunderbirds under a Druid 8 hero read "str 40" where the battle's armStr, with no
    // ground and no battle, gives 59. Since R-135 it asks the turn's steps in armStr's order. Since P1-11z2 it
    // counts the realm's unit-strength discoveries too, from the effects its report carries: Men-at-Arms under a hero of
    // a realm with War Drums read 17 where the turn gives 18, and Free Lances under a king with Household Knights 17
    // where it gives 20.
    const list = theArmyCardsStrengthAgainstTheTurn(copies);
    expect(differences(list)).toEqual([]);
    expect(list.map((x) => [...(x.on as string[]), x.engine])).toEqual([
      ['Thunderbirds under a Druid 8 hero', 'Thunderbirds', 59],
      ['Thunderbirds under a Druid 3 hero', 'Thunderbirds', 17],
      ['skeletal Men-at-Arms under a Necromancy 6 hero', 'Men-at-Arms', 26],
      ['Free Lances under a hero with a Golden Spur and a Battle Standard', 'Free Lances', 26],
      ['Free Lances under a hero with a Golden Spur and a Battle Standard', 'Men-at-Arms', 21],
      ['Men-at-Arms under a hero of a realm with War Drums', 'Men-at-Arms', 18],
      ['Men-at-Arms under a hero of a Divine realm with the Chalice of Dawn', 'Men-at-Arms', 20],
      ["Free Lances under the king of a realm whose discovery lifts its king's cavalry", 'Free Lances', 20],
    ]);
  });

  test("the army card's upkeep and strength read his trained Druid where the turn does: a +1 Druid item lifts neither the half wage nor the Druid 8 quality (P1-21n)", () => {
    // Early Winter halves a beast's wage under a hero of trained Druid 6, and armStr lifts a beast's quality under one
    // of trained Druid 8 (his Druid mastery reads the Druid as it counts). Two Thunderbirds (4g each) under a hero of
    // Druid 5 counting 6: 8g. Average Thunderbirds (11 × 2) under a hero of Druid 7 counting 8: his mastery's +80%, 40;
    // under a hero of trained Druid 8, lifted to Veteran (11 × 3) first, 59.
    const birds = (n: number) =>
      Array.from({ length: n }, () => ({ type: 'Thunderbirds', quality: 'Average', cost: 4 }));
    const hero = (trained: number, counting: number) => ({
      race: 'Human',
      alignment: 'Good',
      skills: { druid: trained },
      skillEff: { druid: { total: counting } },
      armies: birds(2),
    });
    const report = { kingdom: { alignment: 'Good', race: 'Human' } };
    const upkeep = (h: Record<string, unknown>) => copies.armyCardUpkeep(h['armies'], h, report);
    expect([upkeep(hero(5, 6)), upkeep(hero(6, 6))]).toEqual([8, 4]);
    const strength = (h: Record<string, unknown>) => copies.armyCardUnitStrength(birds(1)[0], h, report);
    expect([strength(hero(7, 8)), strength(hero(8, 8))]).toEqual([40, 59]);
  });

  test("the army card's sea note says what the turn's lift is, in words (R-135)", () => {
    // Both the card and the turn ask seaLiftOfAColumn, so a fault in it moves both sides of the case above: here the
    // words are written out.
    const words = (column: string[], naval: number) => {
      const hero = aStagedHeroLeading(column, naval);
      let text = String(copies.armyCardSeaNote(hero['armies'], hero));
      for (let was = ''; was !== text;) {
        was = text;
        text = text.replace(/<[^>]*>/g, '');
      }
      return text;
    };
    const knights = ['Eagle Riders', 'Galleon Fleet', 'Household Knights', 'Household Knights'];
    const levies = ['Galleon Fleet', ...Array<string>(4).fill('Shieldwall Levies')];
    expect([words(knights, 0), words(levies, 0), words(levies, 8)]).toEqual([
      ' · ⚓ Sea transport: needs 2 hulls, has 1, and the flyers carry the rest — can put to sea',
      ' · ⚓ Sea transport: needs 2 hulls, has 1 — 2 units left ashore: more fleet units or flyers to carry the whole force',
      ' · ⚓ Sea transport: needs 1 hull, has 1 — can put to sea',
    ]);
  });

  test("the army card's sea note rounds half a hull up, and says nothing of hulls for an airborne column", () => {
    // No case needed half a hull, and every staged hero's sea speed was 0, so no column was airborne. Three Shieldwall
    // Levies (half a hull each) need 2 hulls, not 1. Eagle Riders carrying Household Knights with a sea speed fly over
    // the sea: the card's air note says so, and its sea note is dropped (with no sea speed, the hulls are counted).
    const words = (hero: Record<string, unknown>) =>
      String(copies.armyCardSeaNote(hero['armies'], hero))
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    const airborne = aStagedHeroLeading(['Eagle Riders', 'Household Knights'], 0);
    expect([
      words(aStagedHeroLeading(['Galleon Fleet', ...Array<string>(3).fill('Shieldwall Levies')], 0)),
      words({ ...airborne, effectiveSeaSpeed: 1 }),
      words(airborne),
    ]).toEqual([
      '· ⚓ Sea transport: needs 2 hulls, has 1 — 1 unit left ashore: more fleet units or flyers to carry the whole force',
      '',
      '· ⚓ Sea transport: needs 1 hull, has 0, and the flyers carry the rest — can put to sea',
    ]);
  });

  test("the army card's upkeep reads a company with no wage given as 2g", () => {
    // Every staged company had its wage: here two Men-at-Arms with none under a hero of no Druid, 2g each.
    const hero = {
      race: 'Human',
      alignment: 'Neutral',
      skills: {},
      armies: [{ type: 'Men-at-Arms', quality: 'Average' }],
    };
    const report = { kingdom: { alignment: 'Neutral', race: 'Human' } };
    expect(copies.armyCardUpkeep([...hero.armies, ...hero.armies], hero, report)).toBe(4);
  });
});

describe('the order form’s Cast Spell tables and checks, and the army card’s kin and feud (P1-11c1)', () => {
  test("each of the order form's eight Cast Spell tables is the one the content's spells make of it", () => {
    // Each as the form reads it: a list it shows in its order (every spell by school, the action spells, those offered
    // a hero of unseen levels), a map (each spell's school, the mastery spells' levels), a set it asks (the spells
    // aimed at a province, at a hero), and the combat spells an Encounter plan offers, by school.
    // Since P1-11c3 the form makes each by the engine folder's function (the static test names which): this case runs
    // the form's own declarations, so a table made by another function than its own reads as a difference here.
    const list = theFormsSpellTablesAgainstTheContent(theForm());
    expect(list).toHaveLength(8);
    expect(differences(list)).toEqual([]);
  });

  test('an Encounter plan lists the combat spells of three schools in an order of its own, not the content’s', () => {
    // The plan's options come in ENCOUNTER_VALID's order (Psychic Blast, Telekinetic Storm, Charm), which is not the
    // content's (Charm first) in the Psychic, Illusory and Necromancy schools: the same spells, in another order.
    const form = theForm().tables.ENCOUNTER_VALID;
    const content = theContentsSpellTables().ENCOUNTER_VALID;
    const inAnotherOrder = Object.keys(content).filter((school) => !sameAnswer(form[school], content[school]));
    expect(inAnotherOrder).toEqual(['psychic', 'illusory', 'necromancy']);
  });

  test("the target field offers a hero in the caster's province alone for the 12 spells whose mark the engine's order says must stand there, and for Resurrect", () => {
    // On a staged report: for every spell, the heroes its target field offers, by the province each stands in, against
    // the spells' registry's "a spell's mark must stand in the province" (the check the Cast Spell order makes before
    // the cast roll). Resurrect's field offers only the bodies lying in the caster's province: its own rule (the body
    // must lie there), which its spell checks itself, not this check. Clairvoyance's offers every hero once seen.
    const list = theFormsTargetsAgainstTheMarkCheck(theForm());
    expect(differences(list.filter((x) => x.on !== 'Resurrect'))).toEqual([]);
    expect(list.filter((x) => x.engine === true)).toHaveLength(12);
    const where = (spell: string) => list.find((x) => x.on === spell)?.where;
    expect([where('Resurrect'), where('Clairvoyance')]).toEqual(["the caster's province", 'anywhere']);
    expect(list.find((x) => x.on === 'Resurrect')?.engine).toBe(false);
    // every spell aimed at a hero finds one on the staged report besides the caster himself (Oratory, Phantasmal Armies
    // and Invisibility offer him too)
    const atAHero = theContentsSpellTables().NEEDS_CHAR;
    expect(list.filter((x) => atAHero.includes(String(x.on)) && !x.othersOffered.length).map((x) => x.on)).toEqual([]);
  });

  test('each of the 14 spells aimed at a hero offers exactly these heroes on the staged report, in the caster’s province and out of it (pinned)', () => {
    // Since P1-11c4 the field's six lists that look in the caster's province ask the engine's mark check (through
    // src/shared/), so the case above compares the check with itself there: this one pins what each list offers. The
    // staged report has the caster and a hero of each kind in province 100, and one of each in province 200. A spell
    // whose row lost its flag would offer the heroes of province 200 too.
    const here = ['Lone 100', 'Leader 100', 'Wanderer 100'];
    expect(theHeroesEachSpellAimedAtAHeroOffers(theForm())).toEqual({
      Resurrect: ['Fallen 100'],
      Charm: ['Lone 100', 'Wanderer 100'],
      Oratory: ['Ysolde Fen', 'Ally 100'],
      Clairvoyance: ['Leader 100', 'Leader 200', 'Lone 100', 'Lone 200'],
      'Psychic Blast': here,
      'Telekinetic Storm': ['Leader 100'],
      'Phantasmal Armies': ['Ysolde Fen', 'Ally 100'],
      Invisibility: ['Ysolde Fen', 'Ally 100'],
      'Control Undead': here,
      Curse: here,
      'Divine Judgment': here,
      'Mass Confusion': here,
      Dominate: here,
      'Chain Lightning': here,
    });
  });

  test("the report writes the Warlock's title on the hero the turn counts as its holder, as the form reads it", () => {
    // The form reads the title in its hero's minorHeld (R-123); the turn counts the holder computeMinorTitles names as
    // it starts. On a staged world at the turn the titles go public, the one hero each names is the mage.
    const warlock = theWarlocksTitle();
    expect(warlock.theHeroesTheReportNames).toEqual([warlock.theMage]);
    expect(warlock.theHeroTheTurnCounts).toBe(warlock.theMage);
    expect(warlock.asTheReportWritesIt['key']).toBe('warlock');
  });

  test("the form's casting count is the engine's, the Warlock's extra cast (R-123) and a Grand Cathedral's free Bless Province (R-124) too", () => {
    // The form greys a spell out when its school's casts so far this turn reach the limit; the Cast Spell order blocks
    // it there. Both ask the one rule of a school's casts (R-123: the Warlock's extra cast in his best school), the form
    // with the title the report writes in its hero's minorHeld; and the one rule of a spell that costs no slot (R-124: a
    // Grand Cathedral's Bless Province is never counted nor blocked), the form with the Wonder its realm's report says
    // stands, as the engine builds the report from each world.
    const list = castingLimit();
    expect(differences(list)).toEqual([]);
    // and the engine's answer is what its two rules make of the casts
    expect(list.filter((x) => !sameAnswer(x.engine, x.engineAsTheTwoRulesSay))).toEqual([]);
    // the values reach the free Bless: a cast the Wonder lets through, with the title and without
    for (const warlock of [false, true])
      expect(
        list.filter(
          (x) => x.cathedral && x.warlock === warlock && x.engine === false && x.engineWithoutTheWonder === true,
        ).length,
      ).toBeGreaterThan(0);
    const plain = list.filter((x) => !x.cathedral);
    // the values reach the Warlock's extra cast: a cast the limit lets through for him alone
    expect(plain.filter((x) => x.warlock && x.engine === false && x.engineWithNeither === true).length).toBeGreaterThan(
      0,
    );
    // the values reach a cast the limit blocks and one it lets through, at every level of White Magic
    for (const blocked of [true, false])
      for (const white of [1, 2, 3, 4, 5])
        expect(
          plain.filter((x) => x.engine === blocked && (x.on as { white: number }).white === white).length,
        ).toBeGreaterThan(0);
  });

  // The Cast Spell rows of a hero who practises Psychic Magic in the first season, read in the second: no
  // case or tour stages a Practice before a Cast, so the hero and his fields are staged.
  const afterAPsychicPractice = (skills: Record<string, number>, warlock: boolean) =>
    theForm().castSpellRows(
      {},
      { id: 'h-1', name: 'Odric Vane', skills, minorHeld: warlock ? [{ key: 'warlock' }] : [] },
      1,
      {
        'po-action-h-1-0': 'Practice Skill',
        'po-target-h-1-0': 'psychic',
      },
    );
  const theSchoolOfARow = (row: { label: string }) => /\((\w+) Magic/.exec(row.label)?.[1];

  test('the Cast Spell field offers the spells of a school practised earlier in the turn, before the hero knows it', () => {
    // A White 2 hero practising Psychic Magic in the first season may cast Charm in the second if it lands: the field
    // lists the Psychic spells, marked as a practice that may unlock them.
    const rows = afterAPsychicPractice({ white: 2 }, false);
    const psychic = rows.filter((r) => theSchoolOfARow(r) === 'Psychic');
    expect(psychic.map((r) => r.spell)).toContain('Charm');
    expect(psychic.filter((r) => !r.label.includes('practising, may unlock'))).toEqual([]);
  });

  test("the Warlock's extra cast goes to the school his practice makes his best, by its trained level", () => {
    // White 2 and Psychic 2, the Warlock: a Psychic practice in the first season makes Psychic his best school (3), so
    // the second season's rows give Psychic his extra cast (2 and 1: 3) and White none (1). Read from the levels before
    // the practice, the two would tie and White would have it too (2).
    const theLimitsOf = (warlock: boolean) => {
      const rows = afterAPsychicPractice({ white: 2, psychic: 2 }, warlock);
      const limits = (school: string) => [
        ...new Set(rows.filter((r) => theSchoolOfARow(r) === school).map((r) => /\d+\/(\d+)/.exec(r.label)?.[1])),
      ];
      return { White: limits('White'), Psychic: limits('Psychic') };
    };
    expect([theLimitsOf(false), theLimitsOf(true)]).toEqual([
      { White: ['1'], Psychic: ['2'] },
      { White: ['1'], Psychic: ['3'] },
    ]);
  });

  test("the army card's strength of a unit is the battle's: its kin, a rival kin's leader and a Druid shortfall, in the battle's order (R-122)", () => {
    // The card's line ("str …") counts the unit's kin (its king's, its leader's: ×1.2 each) and a rival kin's leader
    // (×0.8) as the battle's armStr does, each rounded. Under a leader short of Druid, it takes the shortfall off the
    // unit's base strength first, rounded down, then its kin and feud, as the battle does (R-122).
    // Veteran Shieldwall Levies (12) of the Elves, under a Human with no Druid: 9 on both.
    const list = kin();
    const short = list.filter((x) => x.druidMultiplier < 1);
    expect(differences(list)).toEqual([]);
    const levies = list.find((x) => sameAnswer(x.on, ['Shieldwall Levies', 'Veteran', 'Elven', 'Human', 0]));
    expect([levies?.copy, levies?.engine]).toEqual([9, 9]);
    // and the battle's figure there is its own order: the shortfall floored off the unit's base strength first, then
    // its kin (×1.2 its realm's king's, a Human; ×1.2 its leader's) and a rival kin's leader (×0.8), each rounded
    const rival: Record<string, string> = KC_RIVAL_RACE;
    const floorFirst = (x: (typeof short)[number]) => {
      const [type, quality, race, leader] = x.on as [string, string, string | null, string];
      let strength = Math.floor(unitBaseStrength({ type, quality }) * x.druidMultiplier);
      if (race === 'Human') strength = Math.round(strength * 1.2);
      if (race === leader) strength = Math.round(strength * 1.2);
      if (race && rival[race] === leader) strength = Math.round(strength * 0.8);
      return strength;
    };
    expect(short.filter((x) => x.engine !== floorFirst(x))).toEqual([]);
    // the values reach each kin and feud the card and the battle count (the realm's king a Human), with a shortfall and
    // without (a leader of the unit's own race needs none)
    const kinds = new Set(
      list.map((x) => {
        const [, , race, leader] = x.on as [string, string, string | null, string];
        return JSON.stringify([
          race === 'Human',
          race === leader,
          race ? rival[race] === leader : false,
          x.druidMultiplier < 1,
        ]);
      }),
    );
    expect(kinds.size).toBe(10);
  });
});

describe('the march: where the order form says a hero will stand, and what marching in maps (P1-11d1)', () => {
  test("the portal's three hex tables step where the engine's does, from every province of the map", () => {
    // predictedLocation (where every later phase's form says he stands), the Move field (its six directions, each the
    // province one step that way, none off the map) and lastMoveDirOf (the direction a fresh Move opens on) each called
    // a table of the six steps by the parity of a row of their own until P1-11d6; they call the engine's hex step now
    // (src/shared/), so this is a projection case: each hands it the province, the map's size and the direction, and
    // reads its answer (a place, or null past the top or bottom row) as the turn does, which steps by neighborInDir and
    // reads a province next door by getNeighborsP. From every province of the staged map (8 by 7): its rows of each
    // parity, the top and bottom rows (a step off the map: the turn's "icy wastes", where he stays) and both ends of a
    // row (the map wraps east to west).
    const list = hexSteps();
    expect(differences(list)).toEqual([]);
    const of = (table: string) => list.filter((x) => x.table === table);
    expect([of('predictedLocation').length, of('the Move field').length, of('lastMoveDirOf').length]).toEqual([
      336, 56, 304,
    ]);
    // the note under the Move field: the icy wastes bar a way north from the top row, south from the bottom row, none
    // from the rows between (and a map of 7 rows has a row of each)
    const wastes = of('the Move field’s icy wastes');
    expect(wastes.length).toBe(56);
    expect(new Set(wastes.map((x) => JSON.stringify(x.engine)))).toEqual(
      new Set(['[true,false]', '[false,true]', '[false,false]']),
    );
    const on = (x: (typeof list)[number]) => x.on as [number, number, number, string];
    const stays = of('predictedLocation').filter((x) => x.engine === on(x)[0]);
    expect(new Set(stays.map((x) => on(x)[3]))).toEqual(new Set(['NW', 'NE', 'SW', 'SE']));
    const wraps = of('predictedLocation').filter(
      (x) => typeof x.engine === 'number' && Math.abs((x.engine % 8) - on(x)[2]) > 1,
    );
    expect(new Set(wraps.map((x) => on(x)[3]))).toEqual(new Set(['NW', 'NE', 'W', 'E', 'SW', 'SE']));
    for (const parity of [0, 1])
      expect(of('lastMoveDirOf').filter((x) => on(x)[1] % 2 === parity).length).toBeGreaterThan(0);
  });

  test('the share of a province the Explore forecast counts a march as mapping is what the turn maps: a Travelworn Drape, March 6, 5 and 0 leading companies, March 6 on the companies he leads as he marches in (R-169), Explorer 7, a sea sailed into and the coast Naval 6 charts beside it, and none elsewhere or with no ships (R-128)', () => {
    // The turn adds the share his worn items add (a Travelworn Drape is a Traveller's Cloak by another name: its 20%),
    // 2% for each company led at March 6 or more (its mastery; on the companies he leads as he marches in, a company
    // disbanded in an earlier phase not among them: R-169), 5% a level of his Explorer as it counts (to 5), and sailing into a sea at Naval 6
    // with ships 5% of each land province beside it (not one further off, not a sea, not with flyers alone). Since
    // P1-11e13 the forecast reads the share his card gives and charts the coast too, on the ships he leads as he sails
    // (R-169: Orcish Longships he recruited a season before).
    const list = marchesIn();
    expect(list.map((x) => x.kind)).toEqual([...THE_MARCHES_IN_THE_FORECAST_GETS_RIGHT]);
    expect(differences(list)).toEqual([]);
    expect(list.map((x) => x.engine)).toEqual([30, 14, 14, 10, 10, 35, 30, 10, 10, 5, 0, 0, 0, 5]);
  });

  test("the Explore note counts the realm's other heroes marching in the seasons before it, each by his own Explorer, and none marching in its own season (R-446)", () => {
    // Two heroes march into the province next door in the first season, at Explorer 0 and 3 (10% and 25%), and the
    // first explores it in the second, when a third marches in after him: the note counts the two, as the turn maps.
    const list = theMarchesInOfTheRealmsHeroesAgainstTheTurn(copies);
    expect(differences(list)).toEqual([]);
    expect(list.map((x) => x.engine)).toEqual([35]);
  });

  test("the Move note on a column leading ships with foot aboard toward a far province takes the turn's first step: a voyage where it is at sea, refused where no route reaches it (R-446)", () => {
    // From a province on the sea, Men-at-Arms aboard Orcish Longships, ordered to a coast two seas off: the turn puts
    // them out to sea; ordered to a province inland two steps off, it leaves them where they stand.
    expect(theMoveNoteOnAFarProvinceWithShipsAboardAgainstTheTurn(copies)).toEqual([
      { kind: 'a far province, leading ships', note: 'refused', turn: 'refused' },
      { kind: 'a far coast, ships with foot aboard', note: 'a voyage', turn: 'a voyage' },
    ]);
  });

  test("the Explore note counts an earlier Explore on ground the report's order data doesn't hold, by the ground its map shows (R-446)", () => {
    // An Explorer 0 hero marches twice to a plain beyond his realm's land (no order data: two marches from it; his
    // realm remembers it, so the map shows its ground) and explores it twice: the second's note counts the first's
    // 35%, as the turn maps, not the 15% of unknown ground.
    const { forecast, turn, theOrderDataHoldsIt, theMapShows } =
      anEarlierExploreOnGroundTheOrderDataDoesNotHold(copies);
    expect([theOrderDataHoldsIt, theMapShows]).toEqual([false, 'plain']);
    expect([forecast, turn]).toEqual([35, 35]);
  });

  test('a hero whose card gives no share of his worn items marches in with the share the items he wears add, as the turn counts it (R-446)', () => {
    // A report written before the card gave the share (P1-11e8) holds no figure for it. Until R-446 the form counted
    // none, as for a hero with no cloak (a forecast limit, R-128); it reads the items he wears at each march now (an
    // Equip Items order earlier in the turn may change them), so the card's figure is not needed.
    const { given, notGiven, noCloak } = theMarchInShareOfAHeroWhoseCardGivesNoShareOfHisWornItems(copies);
    expect([given, notGiven]).toEqual([30, 30]);
    expect(noCloak).toBe(10);
  });

  test('a hero whose Explorer counts above his trained level marches in with the share of his Explorer as it counts (P1-21n)', () => {
    // The turn grants 5% a level of his Explorer as it counts (an item's +2 too): trained at 1, counting at 3, a march
    // in maps 10% and 15%, not 10% and 5%.
    expect(theMarchInShareOfAHeroWhoseExplorerCountsAboveHisTrainedLevel(copies)).toBe(25);
  });

  test('a coast beside a sea the report shows no ground of is charted by no voyage on the form (a forecast limit, R-128; P1-11e13)', () => {
    // The report's unknown tier gives a province's ground as null, which the form can't tell from land: so a voyage
    // into such a sea charts nothing of the coast on the form, where the turn charts its 5%.
    expect(theCoastBesideASeaTheReportShowsNoGroundOf(copies)).toEqual({ forecast: 0, turn: 5 });
  });

  test('the Move field offers no way into a hex the map holds no province in', () => {
    // No staged map has a gap, so a map of 4 by 4 is staged with the hex east of the hero's left out: the field offers
    // the other five ways, each by its province, and none east.
    const provinces = Array.from({ length: 16 }, (_, id) => ({
      id,
      row: Math.floor(id / 4),
      col: id % 4,
      name: `Holding ${String(id)}`,
    })).filter((p) => p.id !== 6);
    const report = {
      worldMeta: { cols: 4, rows: 4, provinces },
      characters: [{ id: 'h-1', name: 'Odric Vane', locationId: 5 }],
    };
    const { options } = copies.theMoveFieldsDirectionsOn(report, {}, { id: 'h-1' }, 0) as { options: string[] };
    const offered = options.map((o) => /value="([^"]*)"/.exec(o)?.[1]);
    expect(offered).toHaveLength(5);
    expect(offered.filter((v) => !/^prov:\d+$/.test(String(v)) || v === 'prov:6')).toEqual([]);
  });
});

describe('what a hero holds: what the order form says he will carry and lead, and a garrison hold (P1-11d2)', () => {
  test('the Send Item field lists a Mithril suit but lets him tick only what the turn hands over (P1-11e18, R-129)', () => {
    // A granted suit is forged to its wearer: the field still lists it (the boxes' values are places in his pack, so
    // dropping it would shift every later one) but greyed, by the turn's own check (src/shared/).
    const { listed, ticked, turn } = theSendItemFieldWithAMithrilSuitAgainstTheTurn(copies);
    expect(listed).toEqual(['Mithril Armour', ...turn]);
    expect(ticked).toEqual(turn);
    expect(turn).toHaveLength(1);
  });

  test('the Send Item field greys a Mithril suit however his items are ticked: none, the suit by its place, or all (P1-21n)', () => {
    // The turn keeps a granted suit on its wearer however the order names it, so its box is never one he may tick.
    expect(['', '0', 'all'].map((target) => theSendItemFieldsMithrilBoxOn(copies, target))).toEqual([
      { disabled: true, checked: false },
      { disabled: true, checked: false },
      { disabled: true, checked: false },
    ]);
  });
});

describe('the orders: what the order form offers a hero, and what the creed orders’ fields say (P1-11d3)', () => {
  test('the creed orders’ fields say what their rows and the turn say: the Broker’s price, the Wild Hunt’s beasts and term, the Blood Offering’s marks and grades, where a hero may consecrate', () => {
    // On realm 0's report under each creed, the form's buildTargetField (its words and its marks) against the rows
    // (THE_ALIGNMENT_ORDERS, src/content/alignment-abilities-…) and processOrder on the state: word bought from a
    // province (2g), the Rite of the Wild Hunt (two Veteran Stone
    // Giants at the price of one, serving one turn beyond this; two with The Long Hunt, the report's; the row's one on
    // a report older than its term), a Blood Offering marked on two companies (the first given, the second raised two
    // grades), and since P1-11e27 (R-133) on a bound beast (its row locked), with nothing marked or a side left empty
    // (the hint: the turn gives the first company it may and raises the next; so does the Move note's column after it),
    // by a hero leading one it may take (no offering); and since B-09d a Consecrate's chain, White and price (R-281 to
    // R-283): beside the capital (it consecrates, for 5g) and in it (refused), a captured seat of tax 10 and a province
    // far from both (beside neither), beside holy ground (it consecrates, at five held), on holy ground, by a hero of
    // White 0 or of White 2 under a Curse of 2 (his White too low), with 4g in the treasury, and with the capital lost
    // (beside it: beside neither; beside holy ground: it consecrates; in it: not his realm's); a report older than its
    // home's field knows the capital by its crown marker. And the Move note, the phase after a Rite of the Wild Hunt,
    // counts as many bound beasts in the column as the rite binds (P1-11d8: the row's number).
    const list = creedFields().filter((x) =>
      (THE_CREED_FIELDS_THE_TURN_AGREES_WITH as readonly string[]).includes(x.kind),
    );
    expect(list.map((x) => x.kind)).toEqual([...THE_CREED_FIELDS_THE_TURN_AGREES_WITH]);
    expect(differences(list)).toEqual([]);
    // and each number the field states is its row's
    const fromTheRows = (x: (typeof list)[number]) =>
      Object.fromEntries(Object.keys(x.rows).map((k) => [k, (x.copy as Record<string, unknown>)[k]]));
    expect(list.map((x) => [x.kind, fromTheRows(x)])).toEqual(list.map((x) => [x.kind, x.rows]));
  });

  test('the Recruit field tags a Creature and a Monster each by its own word, and a company of soldiers by none', () => {
    // No matrix game offers a beast for recruiting, so the province is staged: Thunderbirds (a Creature), Cave Trolls (a
    // Monster) and Men-at-Arms. With the two sets swapped, the Cave Trolls read [Creature].
    const hero = { id: 'h-1', name: 'Odric Vane', player: 0, locationId: 7 };
    const report = {
      characters: [{ ...hero, locationName: 'Ashfold' }],
      provinceOrderData: {
        7: {
          name: 'Ashfold',
          canRecruit: true,
          armyTypes: ['Thunderbirds', 'Cave Trolls', 'Men-at-Arms'].map((type) => ({ type, maxPerTurn: 1, cost: 5 })),
        },
      },
    };
    const field = String(copies.theTargetFieldOn(report, {}, hero, 0, { action: 'Recruit Armies', target: '' }));
    const tagOf = (type: string) =>
      /^\[(\w+)\]$/.exec(
        (new RegExp(`1× ${type} \\([^)]*\\)(.*?)</label>`, 's').exec(field)?.[1] ?? '').replace(/<[^>]*>/g, ' ').trim(),
      )?.[1] ?? '';
    expect(['Thunderbirds', 'Cave Trolls', 'Men-at-Arms'].map(tagOf)).toEqual(['Creature', 'Monster', '']);
  });
});

describe('gold and practice: what the treasury ledger and the Practice Skill note say, and who practises together (P1-11d4)', () => {
  test('a hero’s Practice Skill field counts as practising beside him the comrades the turn trains him with: of his realm, alive, in his province that season, at the same skill, of any level', () => {
    // The form's practiceCompanionSkill (the skill a comrade practises beside him, which his field opens on) against
    // the turn's co-trainers (the peers, the mentor and the pupils its line names): a comrade beside him that season (at
    // his level, above it, below it), at another skill, in another season, next door, marched to him or away the
    // season before; a fallen comrade; a hero of another realm.
    const list = coTrainers();
    expect(list.map((x) => x.kind)).toEqual([...THE_COMRADES_AT_PRACTICE]);
    expect(differences(list)).toEqual([]);
    expect(list.filter((x) => x.copy === true).map((x) => x.kind)).toEqual([
      'a comrade practising Melee beside him in the same season',
      'a comrade of a higher level practising Melee beside him',
      'a comrade of a lower level practising Melee beside him',
      'a comrade who marched to him the season before',
    ]);
  });
});

test('each engine function leaves its input as it was (the values are frozen: a write throws)', () => {
  const changed = [...armyCardShortfall(), ...armyCardMastery(), ...seaNote(), ...stagedSeaNote(), ...kin()]
    .filter((c) => c.engineChangedItsInput)
    .map((c) => `on ${JSON.stringify(c.on).slice(0, 160)}`);
  expect(changed).toEqual([]);
});
