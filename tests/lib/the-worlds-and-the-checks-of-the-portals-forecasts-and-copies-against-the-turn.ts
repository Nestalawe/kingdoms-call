// The values, the staged worlds and the checks of the player portal's copies and of its order form's forecasts, each
// against the engine or the turn (#174).
// Three tests read them: tests/unit/the-order-forms-forecasts-agree-with-the-turn.test.ts (the order form's forecasts,
// its treasury ledger, its Practice Skill note and its order list, imported from their files with no vm: below, "The
// forecasts, imported"), tests/unit/the-rules-the-shared-door-hands-the-portal-answer-alike-on-the-report-and-the-state.test.ts
// (the projection cases) and tests/unit/the-player-portals-copies-agree-with-the-engine.test.ts (the copies it imports
// from their page files and hands the checks).
//
// Two ways of checking:
//   projection  the engine's function on the report's value against it on the state's value the report made it from:
//               the report hands the portal what the engine reads (the 11 rules the portal takes through src/shared/
//               whose value the report makes from the state).
//   truth       a copy or a forecast on the report's value, the engine's function or the turn on the state's: whether
//               the portal tells the player what the turn will do; where it is known to disagree (a forecast limit
//               the rulings accept, R-128 and R-134), the difference is pinned exactly.
// The engine's functions and the forecasts are imported directly, with no vm.
//
// The values: the balance matrix's game scripted-05 played with the engine's modules imported directly,
// its scripted realm's report after every turn and the state it was built from; and a staged world in the engine's
// shape handed through the report's own projection (buildTurnReport): every catalogue item, held by a hero of every
// race and alignment; every unit type at every quality, with the flags the engine and the report use; columns made of
// every kind of unit, led by heroes with and without the naval mastery that doubles a hull. The checks read the
// realm's own heroes, their units and their items: the values the report makes from the state. For the Druid rule, six
// more staged worlds (druidWorlds), for the Explore order three more (exploreWorld: a realm with no discovery that adds
// to exploring, one with The Compass and one with Star Charts) and for the march-in share one more (marchWorld: the
// forecast's exploreMoveGainBefore against the Move order), and for the march's forecasts one more with no guards
// (marchingWorld: predictedLocation and exploreMoveGainBefore against processOrder) and every province of a staged map
// (the hex tables), and for what a hero holds one more (holdingWorld: predictedItems, projectedLedArmies and
// projectedGarrison against the turn's phases), and for the orders one more under each creed (aWorldForTheOrders:
// actionsFor and the creed orders' fields against processOrder), and for gold and practice its worlds again
// (computeOrderLedgerP, orderChanceNote and practiceCompanionSkill against the turn's phases and Early Winter's wages),
// each sized so the whole test runs in a few seconds. For the order form's Cast Spell checks and the army card's kin
// (at the end): a report staged for the target field, a world of five casters and one of the kin (kinWorld).
import {
  ALL_MAGIC_ITEMS_P,
  KC_ALIGNMENTS,
  KC_CARRIER_BERTHS,
  KC_DRUID_LEVELS,
  KC_HEX_DIRS,
  KC_HUMANOID_RACES,
  KC_ITEM_RACE_ALIAS,
  KC_MAGIC_SCHOOLS,
  KC_PHASE_NAMES,
  KC_QUALITY_TIERS,
  KC_UNIT_CLASS,
  KC_UNIT_TYPE,
  LEGENDARY_ITEMS_P,
  SAGE_DISCOVERIES_P,
  SPELL_DEFS_P,
} from '../../src/content/kingdoms-call-data.ts';
import { SKILL_LABELS, type ArmyInABattle, type HeroInABattle } from '../../src/engine/army-tables.ts';
import { getSeaCapability, setMovePool } from '../../src/engine/units/movement-pools.ts';
import { seaLiftOfAColumn } from '../../src/engine/rules-on-plain-values/ships-and-flyers-that-carry-a-column-across-the-sea.ts';
import { perkTier } from '../../src/engine/titles/perks.ts';
import {
  isLegendaryItem,
  itemRaceOf,
  itemSlot,
  itemUsableBy,
} from '../../src/engine/rules-on-plain-values/items-slots-races-and-who-may-use-them.ts';
import { MITHRIL_ARMOUR } from '../../src/engine/heroes/fame-and-consecration.ts';
import { effSkillOf, theAlignmentOfTheRealmAHeroServes } from '../../src/engine/heroes/skills-and-hp.ts';
import {
  skillFameLabelM,
  topSkillOf,
} from '../../src/engine/rules-on-plain-values/skills-in-order-and-a-heros-fame-in-words.ts';
import { unitBaseStrength, unitTypeOf } from '../../src/engine/rules-on-plain-values/unit-types-and-base-strength.ts';
import {
  getFlyCapability,
  isAirCarriable,
} from '../../src/engine/rules-on-plain-values/units-that-fly-sail-or-can-be-carried-through-the-air.ts';
import {
  countsAgainstBeastCommand,
  unitAsItsRealmSeesIt,
} from '../../src/engine/rules-on-plain-values/beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts';
import { aBloodOfferingMayTakeTheCompany } from '../../src/engine/rules-on-plain-values/the-company-a-call-to-arms-musters-a-blood-offerings-companies-and-a-consecrations-checks.ts';
import { beastCommandCount, druIdPenaltyMult } from '../../src/engine/world/tables.ts';
import { armStr, druidMasteryGain } from '../../src/engine/battle/terrain-and-unit-strength.ts';
import { resolveCastSpellOrder } from '../../src/engine/orders/cast-spell-order-white-psychic-illusory-elemental-and-necromancy-spells.ts';
import { theMarkOfThisSpellMustStandInTheProvince } from '../../src/engine/rules/the-registry-of-spell-effects.ts';
import { dragonTamed } from '../../src/engine/discoveries.ts';
import { resolveExploreOrder } from '../../src/engine/orders/explore-and-search-orders-maps-lairs-rites-and-rumours.ts';
import { resolveMoveOrder } from '../../src/engine/orders/move-order-marches-voyages-and-battles-on-arrival.ts';
import { getNeighborsP, neighborInDir } from '../../src/engine/world/map-helpers.ts';
import { processOrder } from '../../src/engine/orders/order-dispatch-the-checks-before-a-hero-order-and-the-switch.ts';
import { buildPhaseIntents } from '../../src/engine/turn/phase-intents-and-dependency-ordering.ts';
import {
  normaliseAction,
  PHASE_ACTION_MAP,
} from '../../src/engine/rules-on-plain-values/the-kind-of-order-each-name-of-an-order-reads-as.ts';
import {
  endPhaseSkillRisesFallenCommandersAndProvinceMemory,
  pinAndReactToPhaseIntents,
  resolvePhaseOrdersInTwoTiersAroundTheDefendStep,
  startPhaseHealingSnapshotsAndStalledBattles,
} from '../../src/engine/turn/phase-stages-start-intents-and-reactions-orders-in-two-tiers-and-end.ts';
import { anItemIsTheMithrilSuit } from '../../src/engine/rules/the-registry-of-magic-item-effects.ts';
import { createTurnContext, type TheGamesSlotRow, type TurnContext } from '../../src/engine/turn/context.ts';
import { warWithoutWarningTitlesHeldSafeStartAndStaleOrderLinesGmRemovalsAndMessages } from '../../src/engine/turn/before-the-first-phase-war-without-warning-research-choices-messages-move-pools-and-default-defend.ts';
import { relKeyOf } from '../../src/engine/rules-on-plain-values/how-two-realms-stand-the-key-of-the-pair-and-the-state-its-entry-holds.ts';
import { earlyWinterCharmsFadeTaxesWagesRaidersMusterAndGarrisonDrill } from '../../src/engine/turn/early-winter-charms-fade-taxes-wages-raiders-muster-and-garrison-drill.ts';
import { THE_ALIGNMENT_ORDERS } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { computeMinorTitles, computeStandings } from '../../src/engine/titles/reckoning.ts';
import { TITLES_PUBLIC_FROM_TURN } from '../../src/engine/titles/perks.ts';
import { generateNewGame } from '../../src/engine/world/generate.ts';
import { resolveTurn } from '../../src/engine/run-turn.ts';
import { buildReports } from '../../src/views/every-realms-report-and-the-lines-each-realm-reads.ts';
import { kcRng } from '../../src/engine/rng.ts';
import { buildTurnReport } from '../../src/views/turn-report.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import type { GameState, Province } from '../../src/schemas/saved-game-state.ts';
import {
  theColumnAHeroMarchesWithInAPhase,
  whatAGarrisonHoldsAsAPhaseBegins,
  whatAHeroCarriesAsAPhaseBegins,
  whatAHeroLeadsAsAPhaseBegins,
  whereAHeroStandsAfterTheOrdersBefore,
} from '../../src/ui/player/the-order-forms-forecast-where-a-hero-stands-what-he-carries-and-leads.ts';
import {
  ACTIONS,
  theNoteUnderAnOrderThatQuotesItsChance,
  theOrdersTheFormOffersAHero,
  theTreasuryLedgerOnTheseOrders,
} from '../../src/ui/player/the-order-forms-ledger-practice-note-order-list-and-magic-levels-on-the-orders-handed-them.ts';
import { L79_ORDERS } from '../../src/ui/player/l79-orders.ts';
import type { TheOrdersTheFormHolds } from '../../src/ui/player/the-orders-the-form-holds-handed-to-its-forecasts.ts';
import {
  MAP_SIZES,
  MAX_TURNS,
  SCRIPTED_REALM,
} from '../../tools/the-seeded-games-their-setup-and-their-figures/matrix.ts';
import { GAME, SETUPS, slotRowsJson } from './matrix-game.ts';
import { asTheTestsReadTheContext } from './the-fields-resolve-turn-adds-to-the-turns-context.ts';

/** A value as the JSON of a save or a report holds it. */
export type Obj = Record<string, unknown>;
export const isObj = (x: unknown): x is Obj => typeof x === 'object' && x !== null && !Array.isArray(x);
export const objects = (x: unknown): Obj[] => (Array.isArray(x) ? x.filter(isObj) : []);
export const copyOf = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const SCHOOLS: readonly string[] = KC_MAGIC_SCHOOLS;

/** The functions the checks call: the portal's copies, and those made of a copy's statements. */
export const COPY_FUNCTIONS = [
  'effMagicLvl',
  'exploreGainOn',
  'exploreMoveGainOn',
  'exploreMarchesInOn',
  'exploreQueuedOn',
  'theMoveNoteOn',
  'predictedLocationOn',
  'lastMoveDirOn',
  'theMoveFieldsDirectionsOn',
  'predictedItemsOn',
  'projectedLedArmiesOn',
  'projectedGarrisonOn',
  'thePickUpFieldsGarrisonOn',
  'actionsForOn',
  'theOrderListsNames',
  'theMasteryOrdersOfTheList',
  'theMoveNotesColumnOn',
  'theTargetFieldOn',
  'theLedgerOn',
  'thePracticeNoteOn',
  'thePracticeCompanionOn',
  'armyCardDruidLines',
  'armyCardSeaNote',
  'armyCardUnitStrength',
  'armyCardUpkeep',
] as const;
export type CopyName = (typeof COPY_FUNCTIONS)[number];
export type Copies = Record<CopyName, (...args: unknown[]) => unknown>;

/** The order form's Cast Spell tables, as it declares them (each the call of the engine folder's
 *  function that makes it; these are the answers): every school's spells, each spell's school and the
 *  mastery spells' levels (order-chances.ts, at top level), the action spells and those offered a hero of unseen levels
 *  (buildTargetField), the combat spells by school an Encounter plan offers (the Encounter's plan), and the spells
 *  aimed at a province or at a hero (spellSecondaryHtml). A Set as its list, in its order. */
export interface TheOrderFormsSpellTables {
  readonly SPELLS_BY_SCHOOL: Record<string, string[]>;
  readonly SPELL_TO_SCHOOL: Record<string, string>;
  readonly SPELL_REQ_LEVEL: Record<string, number>;
  readonly PHASE_SPELLS: string[];
  readonly _hsPhase: string[];
  readonly ENCOUNTER_VALID: Record<string, string[]>;
  readonly NEEDS_PROV: string[];
  readonly NEEDS_CHAR: string[];
}
/** A spell the form offers a caster in a phase, as its Cast Spell field builds it: whether its school's casting limit
 *  is reached, and its label. */
export interface ASpellTheFormOffers {
  readonly spell: string;
  readonly atLimit: boolean;
  readonly label: string;
}
export interface TheOrderFormsSpells {
  readonly tables: TheOrderFormsSpellTables;
  /** The spells the Cast Spell field offers the hero `c` (as his realm's `report` holds him) in phase `ph`, the form's
   *  fields (`po-action-<id>-<phase>`, `po-target-<id>-<phase>`) holding `fields`: order-targets.ts's
   *  theSpellsTheCastSpellFieldOffersAHeroInAPhase, which buildTargetField calls. */
  readonly castSpellRows: (report: Obj, c: Obj, ph: number, fields: Record<string, string>) => ASpellTheFormOffers[];
  /** The target field spellSecondaryHtml builds for the spell, the caster `c` in phase 0 of `report`'s orders, with no
   *  target chosen: its markup. */
  readonly targetField: (report: Obj, c: Obj, spell: string) => string;
}

// ── The forecasts, imported ────

/** The checks' names for the order form's forecasts, its ledger, its note and its order list: those a test asks of the
 *  files that hold them, imported with no vm (each file reads the report and the orders handed it). */
export type TheForecasts = Pick<
  Copies,
  | 'predictedLocationOn'
  | 'predictedItemsOn'
  | 'projectedLedArmiesOn'
  | 'projectedGarrisonOn'
  | 'thePickUpFieldsGarrisonOn'
  | 'actionsForOn'
  | 'theOrderListsNames'
  | 'theMasteryOrdersOfTheList'
  | 'theMoveNotesColumnOn'
  | 'theLedgerOn'
  | 'thePracticeNoteOn'
>;

/** The orders staged for a check (by hero, then by phase, each { action, target, extra }), as the page's
 *  theOrdersTheFormHolds snapshots its fields: for each hero of `report`, each phase's action, target and extra (none
 *  read as '') where an order is staged, and a Recruit's boxes (its ticks, and its "Muster to" as the target holds it:
 *  to:self unless it names another); the declarations of war the form holds, by realm (none: {}). */
function theOrdersAsTheFormHoldsThem(report: unknown, staged: unknown, declarations?: unknown): TheOrdersTheFormHolds {
  const byHero: TheOrdersTheFormHolds['byHero'] = {};
  const stagedByHero = isObj(staged) ? staged : {};
  const characters = isObj(report) ? report['characters'] : null;
  (Array.isArray(characters) ? characters : []).forEach((o: unknown) => {
    const id = String(isObj(o) && 'id' in o ? o['id'] : undefined);
    const hisOrders = stagedByHero[id];
    const phases: TheOrdersTheFormHolds['byHero'][string] = [];
    for (let ph = 0; ph < KC_PHASE_NAMES.length; ph++) {
      const order: unknown = Array.isArray(hisOrders) ? hisOrders[ph] : undefined;
      if (!isObj(order)) {
        phases.push({});
        continue;
      }
      const theOrder: TheOrdersTheFormHolds['byHero'][string][number] = {
        action: order['action'],
        target: order['target'],
        // (an extra the page's field holds none of reads as '': the first truthy, else '')
        extra: [order['extra']].find(Boolean) ?? '',
      };
      if (order['action'] === 'Recruit Armies') {
        const target = order['target'];
        const tokens = (typeof target === 'string' ? target : '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);
        theOrder.recruit = {
          musterTo: tokens.find((t) => t.startsWith('to:')) ?? 'to:self',
          ticked: tokens.filter((t) => !t.startsWith('to:')),
        };
      }
      phases.push(theOrder);
    }
    byHero[id] = phases;
  });
  // (none held: {}, as the page's diploChoices starts)
  const held = [declarations].find(Boolean) ?? {};
  return { byHero, declarations: typeof held === 'object' ? held : null };
}

/** The order form's forecasts, its ledger, its Practice Skill note and its order list, imported from their files and
 *  asked on the report and the orders staged, under the checks' names (as the page's side of the forecasts asks them:
 *  src/ui/player/the-orders-the-form-holds-handed-to-its-forecasts.ts). */
export function theForecastsImported(): TheForecasts {
  const theOrders = theOrdersAsTheFormHoldsThem;
  const forTheHero = (c: unknown, staged: unknown) => theOrdersAsTheFormHoldsThem({ characters: [c] }, staged);
  return {
    // where the hero will stand once his orders of the phases before `upTo` are carried out (its id, or null)
    predictedLocationOn: (report, orders, heroId, upTo, declarations) => {
      const at: unknown = whereAHeroStandsAfterTheOrdersBefore(
        ...([report, theOrders(report, orders, declarations), heroId, upTo] as unknown as Parameters<
          typeof whereAHeroStandsAfterTheOrdersBefore
        >),
      );
      return isObj(at) ? at['id'] : null;
    },
    // what he will carry, each item by its name, and whether he wears it, in the order of his pack
    predictedItemsOn: (report, orders, heroId, upTo) => {
      const items: unknown = whatAHeroCarriesAsAPhaseBegins(
        ...([report, theOrders(report, orders), heroId, upTo] as unknown as Parameters<
          typeof whatAHeroCarriesAsAPhaseBegins
        >),
      );
      return objects(items).map(anItemInAPack);
    },
    projectedLedArmiesOn: (report, orders, heroId, upTo) => {
      const led: unknown = whatAHeroLeadsAsAPhaseBegins(
        ...([report, theOrders(report, orders), heroId, upTo] as unknown as Parameters<
          typeof whatAHeroLeadsAsAPhaseBegins
        >),
      );
      return led;
    },
    projectedGarrisonOn: (report, orders, provId, upTo) => {
      const held: unknown = whatAGarrisonHoldsAsAPhaseBegins(
        ...([report, theOrders(report, orders), provId, upTo, undefined, undefined] as unknown as Parameters<
          typeof whatAGarrisonHoldsAsAPhaseBegins
        >),
      );
      return held;
    },
    // the Pick Up field's garrison: as the phase begins, with what his comrades leave in it that phase
    thePickUpFieldsGarrisonOn: (report, orders, provId, ph, heroId) => {
      const held: unknown = whatAGarrisonHoldsAsAPhaseBegins(
        ...([report, theOrders(report, orders), provId, ph, true, heroId] as unknown as Parameters<
          typeof whatAGarrisonHoldsAsAPhaseBegins
        >),
      );
      return held;
    },
    actionsForOn: (report, c) => {
      const offered: unknown = theOrdersTheFormOffersAHero(
        ...([report, c] as unknown as Parameters<typeof theOrdersTheFormOffersAHero>),
      );
      return offered;
    },
    theOrderListsNames: () => ACTIONS.slice(),
    theMasteryOrdersOfTheList: () =>
      Object.entries(L79_ORDERS).map(([name, o]) => ({ name, skill: o.skill, level: o.lvl })),
    // the companies the Move note counts in his column marching in the phase `ph`, each by its name
    theMoveNotesColumnOn: (report, orders, heroId, ph) => {
      const host: unknown = theColumnAHeroMarchesWithInAPhase(
        ...([report, theOrders(report, orders), heroId, ph] as unknown as Parameters<
          typeof theColumnAHeroMarchesWithInAPhase
        >),
      );
      return objects(isObj(host) ? host['armies'] : null).map((a) => String(a['unitName']));
    },
    // the treasury ledger's two sums
    theLedgerOn: (report, orders) => {
      const ledger: unknown = theTreasuryLedgerOnTheseOrders(
        ...([report, theOrders(report, orders)] as unknown as Parameters<typeof theTreasuryLedgerOnTheseOrders>),
      );
      return isObj(ledger) ? { spend: ledger['spend'], 'new wages': ledger['newWages'] } : null;
    },
    // the note under his Practice Skill order of the phase `ph`: its markup
    thePracticeNoteOn: (report, orders, c, ph) =>
      String(
        theNoteUnderAnOrderThatQuotesItsChance(
          ...([report, forTheHero(c, orders), c, 'Practice Skill', ph] as unknown as Parameters<
            typeof theNoteUnderAnOrderThatQuotesItsChance
          >),
        ),
      ),
  };
}

// ── The values ────

/** A value the report hands the portal, and the value in the state the report made it from (null: none here). */
export interface Projected {
  readonly report: Obj;
  readonly state: Obj | null;
}
export interface Samples {
  /** Every unit of the realm's heroes in the reports, with the state's unit. */
  readonly armies: Projected[];
  /** Every item of the realm's heroes in the reports, with the state's item and both its holders. */
  readonly items: (Projected & { readonly holder: Projected | null })[];
  /** Every one of the realm's heroes in the reports, with the state's hero. */
  readonly heroes: Projected[];
  /** How many reports the values come from: the game's, and the staged world's. */
  readonly reports: number;
}
/** The values of the copies that read the realm, the report's shape or the world. */
export interface WorldSamples {
  /** A hero of the realm and a unit he might lead: each of his own units in the game's reports; and in the worlds
   *  staged for the Druid rule, every staged hero with every staged unit. */
  readonly druid: DruidCase[];
  /** A hero of the realm and a province he might explore: his own in the game's reports; one of every land terrain in
   *  the world staged for exploring. */
  readonly explore: ExploreCase[];
}
/** The world a case comes from: the report the portal is handed, and the state it was made from. */
export interface World {
  readonly state: Obj;
  readonly report: Obj;
}
export interface DruidCase {
  readonly world: World;
  readonly hero: Projected & { readonly state: Obj };
  readonly unit: Projected & { readonly state: Obj };
}
export interface ExploreCase {
  readonly world: World;
  readonly hero: Projected & { readonly state: Obj };
  /** The province the engine explores (its terrain is the forecast's). */
  readonly province: Obj;
}

/** Each turn of the matrix's game scripted-05, played with the engine's modules imported directly: the state after
 *  the turn (as saved) and the scripted realm's report, built from it. */
export function scripted05(): { state: Obj; report: Obj }[] {
  kcRng.seed(GAME.seed);
  const g = generateNewGame(
    copyOf(SETUPS) as Parameters<typeof generateNewGame>[0],
    copyOf(MAP_SIZES[GAME.realms]) as Parameters<typeof generateNewGame>[1],
    0,
    { seaPct: GAME.seaPct },
  ) as Obj;
  g['turnMode'] = { mode: 'manual', time: '20:00', everyDays: 1, nextDeadlineAt: null, turnRanAt: null };
  g['botDifficulty'] = 'hard';
  g['botDiplomacy'] = GAME.diplomacy;
  let state = JSON.stringify(g);
  const turns: { state: Obj; report: Obj }[] = [];
  for (let turn = 1; turn <= MAX_TURNS; turn++) {
    if ((JSON.parse(state) as Obj)['gameOver']) break;
    const result = resolveTurn(
      state,
      JSON.parse(slotRowsJson(state, turn)) as TheGamesSlotRow[],
      turn,
      Math.floor(kcRng() * 2 ** 32) || 1,
    ) as {
      state: string;
      spyStealthAndInvisibilityStampedForTheReports: () => void;
      whatTheReportsRead: () => Parameters<typeof buildReports>[0];
    };
    result.spyStealthAndInvisibilityStampedForTheReports();
    const { reports } = buildReports(result.whatTheReportsRead());
    const ours = reports.find((r) => r.gp.player_index === SCRIPTED_REALM);
    if (!ours) throw new Error(`turn ${String(turn)}: no report for the scripted realm`);
    state = result.state;
    turns.push({ state: JSON.parse(state) as Obj, report: ours.report });
  }
  return turns;
}

/** The catalogue as the engine holds it once loaded (it re-tiers the data file's lists in place, and adds the
 *  alternates): every lair item, every legendary relic, and Mithril Armour. */
/** An item in a hero's pack, as both sides are read: its name, and "(worn)" when he wears it. */
export const anItemInAPack = (it: Obj): string => `${String(it['name'])}${it['equipped'] === true ? ' (worn)' : ''}`;
const catalogue = (): Obj[] => [...objects(ALL_MAGIC_ITEMS_P), ...objects(LEGENDARY_ITEMS_P), copyOf(MITHRIL_ARMOUR)];

/** One type of each kind of unit a column can hold, for the staged columns. */
function oneOfEachKind(): string[] {
  const classes: Record<string, string[]> = KC_UNIT_CLASS;
  const kinds = ['flying', 'aerial', 'carrier', 'sea', 'cavalry', 'lightFoot', 'creature', 'monster'];
  const chosen: string[] = [];
  for (const kind of kinds) {
    const t = (classes[kind] ?? []).find((x) => !chosen.includes(x));
    if (t) chosen.push(t);
  }
  const berths = Object.keys(KC_CARRIER_BERTHS).find((t) => !chosen.includes(t));
  if (berths) chosen.push(berths); // a carrier with more than one berth
  const classed = new Set(kinds.flatMap((k) => classes[k] ?? []));
  const foot = Object.keys(KC_UNIT_TYPE).find((t) => !classed.has(t));
  if (foot) chosen.push(foot); // heavy foot: in none of those classes
  return chosen;
}

/** Every column of 1 to 3 units of those kinds (each kind as often as the size allows). No unit in it is a phantom: a
 *  spectral double joins a column only for a battle (engine/world/map-helpers.ts) and is gone before the turn is saved,
 *  so no report is made from one. */
function stagedColumns(): Obj[][] {
  const kinds = oneOfEachKind();
  const columns: Obj[][] = [];
  const grow = (from: number, column: string[]) => {
    if (column.length)
      columns.push(column.map((type, i) => ({ type, quality: 'Average', unitName: `${type} ${String(i)}` })));
    if (column.length === 3) return;
    for (let k = from; k < kinds.length; k++) grow(k, [...column, kinds[k] ?? '']);
  };
  grow(0, []);
  return columns;
}

/** A world in the engine's shape, staged, and realm 0's report on it: the values the game doesn't reach. */
export function stagedWorld(): { state: Obj; report: Obj } {
  kcRng.seed(7);
  const setups = [0, 1, 2].map((i) => ({
    id: i,
    gamePlayerId: 'gp' + String(i),
    isBot: i > 0,
    name: 'Realm' + String(i),
    kingName: 'King' + String(i),
    kingdomName: 'Realm' + String(i),
    race: ['Human', 'Elven', 'Orcish'][i],
    alignment: ['Good', 'Druidic', 'Evil'][i],
    temper: 'Brave',
    skills: { melee: 1 },
  }));
  const g = generateNewGame(
    setups as Parameters<typeof generateNewGame>[0],
    copyOf(MAP_SIZES[3]) as Parameters<typeof generateNewGame>[1],
    0,
    { seaPct: 20 },
  ) as Obj;
  const characters = objects(g['characters']);
  const king = characters.find((c) => c['player'] === 0 && c['isKing']);
  if (!king) throw new Error('the staged world has no king for realm 0');
  // Three provinces of the world: the king's, and two others. Each group of staged heroes stands in its own, so the
  // Crown of Command's aura (it lifts every skill of the bearer's realm's heroes in his province) reaches only the
  // heroes staged for it, and the report doesn't look through the catalogue's items for every hero it shows.
  const land = objects(isObj(g['world']) ? g['world']['provinces'] : [])
    .filter((p) => p['terrain'] !== 'sea' && p['id'] !== king['location'])
    .map((p) => p['id']);
  const [elsewhere, third] = land;
  if (elsewhere === undefined || third === undefined) throw new Error('the staged world has too few land provinces');
  let id = 10_000;
  const hero = (fields: Obj): Obj => {
    const h = {
      ...copyOf(king),
      isKing: false,
      items: [],
      armies: [],
      skills: { melee: 1 },
      ...fields,
      id: id++,
      name: `Staged ${String(id)}`,
    };
    characters.push(h);
    return h;
  };
  let itemId = 50_000;
  const item = (it: Obj): Obj => ({ ...copyOf(it), id: itemId++ });
  // The king holds the whole catalogue, and every unit type at every quality, plain and with each flag the engine and
  // the report read (no phantom: see stagedColumns).
  king['items'] = catalogue().map(item);
  const flags: Obj[] = [{}, { _isSkeletal: true }, { _temporary: true }, { _wildHuntUntilTurn: 3 }];
  king['armies'] = Object.keys(KC_UNIT_TYPE).flatMap((type) =>
    KC_QUALITY_TIERS.flatMap((quality) => flags.map((f) => ({ type, quality, unitName: type, ...f }))),
  );
  // A hero of every race and alignment holds every item bound to a race or an alignment, and each race-bound item as
  // an older save holds it, tagged with an old name of the race ('Elf', 'Dwarves', …: the data file's
  // KC_ITEM_RACE_ALIAS, which both read).
  const aliases: Record<string, string> = KC_ITEM_RACE_ALIAS;
  const bound = catalogue().filter((it) => {
    if (it['race']) return it['race'];
    return it['alignment'];
  });
  const oldNames = Object.entries(aliases).flatMap(([old, race]) =>
    bound.filter((it) => it['race'] === race).map((it) => ({ ...it, race: old })),
  );
  bound.push(...oldNames);
  for (const race of ['Human', 'Elven', 'Dwarven', 'Orcish'])
    for (const alignment of KC_ALIGNMENTS) hero({ race, alignment, items: bound.map(item) });
  // A hero leads each staged column, without and with the naval mastery that doubles a hull (Naval 8), elsewhere; and
  // each column with a fleet in it under a hero one level short of it (Naval 7), where the hulls count.
  const carriers: readonly string[] = KC_UNIT_CLASS.carrier;
  for (const armies of stagedColumns()) {
    const navals = armies.some((a) => carriers.includes(String(a['type']))) ? [0, 7, 8] : [0, 8];
    for (const naval of navals) hero({ location: elsewhere, armies: copyOf(armies), skills: { melee: 1, naval } });
  }
  // In a third province, a hero wearing the Crown of Command beside a hero of every magic school at level 2: the
  // aura the report's effective levels count, and effMagicLvl with them (R-120).
  const crown = catalogue().find((it) => isObj(it['effect']) && it['effect']['stat'] === 'aura');
  if (!crown) throw new Error('the catalogue has no item with an aura');
  hero({ location: third, items: [item(crown)] });
  hero({ location: third, skills: Object.fromEntries(SCHOOLS.map((school) => [school, 2])) });
  // Elsewhere, a hero of realm 0 (a Good realm) sworn to the Lore, of every magic school at level 2: each counts a level
  // higher, the levels the report's effective levels name his realm's rules'.
  hero({ location: elsewhere, skills: Object.fromEntries(SCHOOLS.map((school) => [school, 2])), vow: 'lore' });
  g['characters'] = characters;
  const state = copyOf(g);
  // (a staged world, made with the fields the report reads: a saved state's type by assertion, as the view's unit cases)
  const report: Obj = buildTurnReport(playerView(g as unknown as GameState, 0));
  return { state, report };
}

/** A new world of three realms (realm 0's king a Human of a Good realm), with a way to stage heroes of realm 0 in it
 *  as copies of its king, and its land provinces other than the king's. */
function aWorldToStageIn(): { g: Obj; king: Obj; land: Obj[]; hero: (fields: Obj) => Obj } {
  kcRng.seed(7);
  const setups = [0, 1, 2].map((i) => ({
    id: i,
    gamePlayerId: 'gp' + String(i),
    isBot: i > 0,
    name: 'Realm' + String(i),
    kingName: 'King' + String(i),
    kingdomName: 'Realm' + String(i),
    race: ['Human', 'Elven', 'Orcish'][i],
    alignment: ['Good', 'Druidic', 'Evil'][i],
    temper: 'Brave',
    skills: { melee: 1 },
  }));
  const g = generateNewGame(
    setups as Parameters<typeof generateNewGame>[0],
    copyOf(MAP_SIZES[3]) as Parameters<typeof generateNewGame>[1],
    0,
    { seaPct: 20 },
  ) as Obj;
  const characters = objects(g['characters']);
  const king = characters.find((c) => c['player'] === 0 && c['isKing']);
  if (!king) throw new Error('the staged world has no king for realm 0');
  const land = objects(isObj(g['world']) ? g['world']['provinces'] : []).filter(
    (p) => p['terrain'] !== 'sea' && p['id'] !== king['location'],
  );
  let id = 20_000;
  const hero = (fields: Obj): Obj => {
    const h: Obj = { ...copyOf(king), isKing: false, items: [], armies: [], skills: {}, ...fields, id };
    h['name'] = `Staged ${String(id++)}`;
    characters.push(h);
    return h;
  };
  g['characters'] = characters;
  return { g, king, land, hero };
}
/** The world `g` as saved, and realm 0's report on it. */
function savedAndReported(g: Obj): World {
  const state = copyOf(g);
  // (a staged world, made with the fields the report reads: a saved state's type by assertion, as stagedWorld's)
  const report: Obj = buildTurnReport(playerView(copyOf(g) as unknown as GameState, 0));
  return { state, report };
}

/** One unit type for each Druid level a unit can need (0: none) and each class the Druid rule reads: neither
 *  creature nor monster, creature, monster, and either of them a winged beast Dragon Taming tames. */
export function oneUnitTypePerDruidLevelAndClass(): string[] {
  const classes: Record<string, readonly string[]> = KC_UNIT_CLASS;
  const has = (cls: string, t: string) => (classes[cls] ?? []).includes(t);
  const classOf = (t: string) =>
    `${has('creature', t) ? 'creature' : has('monster', t) ? 'monster' : 'neither'}${has('tamedFlyer', t) ? ' tamed' : ''}`;
  const levels: Record<string, readonly string[]> = KC_DRUID_LEVELS;
  const inTheTable = new Set(Object.values(levels).flat());
  const byLevel: [string, readonly string[]][] = [
    ['0', Object.keys(KC_UNIT_TYPE).filter((t) => !inTheTable.has(t))],
    ...Object.entries(levels),
  ];
  const chosen = new Map<string, string>();
  for (const [level, types] of byLevel)
    for (const t of types) if (!chosen.has(`${level} ${classOf(t)}`)) chosen.set(`${level} ${classOf(t)}`, t);
  return [...chosen.values()];
}

/** The worlds staged for the Druid rule: realm 0 Good, Druidic or Evil, without and with Dragon Taming (sd40). In
 *  each, realm 0's king leads one unit of each type oneUnitTypePerDruidLevelAndClass gives, of his own race (Human)
 *  and of none, alive and skeletal; and a hero of every race, alignment and Druid level 0 to 5 stands in a province
 *  beside one wearing the Crown of Command (its aura lifts every skill of his realm's heroes there: the report's
 *  effective Druid counts it) and in another, away from it. */
export function druidWorlds(): World[] {
  const { g, king, land, hero } = aWorldToStageIn();
  const [besideTheCrown, away] = land;
  if (!besideTheCrown || !away) throw new Error('the staged world has too few land provinces');
  king['armies'] = oneUnitTypePerDruidLevelAndClass().flatMap((type) =>
    [{ race: 'Human' }, {}].flatMap((race) =>
      [{}, { _isSkeletal: true }].map((flag) => ({ type, quality: 'Average', unitName: type, ...race, ...flag })),
    ),
  );
  const crown = catalogue().find((it) => isObj(it['effect']) && it['effect']['stat'] === 'aura');
  if (!crown) throw new Error('the catalogue has no item with an aura');
  // (worn, as a saved game holds it once the turn has put it on: so reading his items changes nothing)
  hero({ location: besideTheCrown['id'], items: [{ ...copyOf(crown), id: 60_000, equipped: true }], skills: {} });
  for (const race of KC_HUMANOID_RACES)
    for (const alignment of KC_ALIGNMENTS)
      for (let druid = 0; druid <= 5; druid++)
        for (const where of [besideTheCrown, away]) hero({ race, alignment, location: where['id'], skills: { druid } });
  const sd40 = objects(SAGE_DISCOVERIES_P).find((d) => d['id'] === 'sd40');
  if (!sd40) throw new Error('the data file has no Dragon Taming (sd40)');
  const realm = objects(g['players'])[0];
  if (!realm) throw new Error('the staged world has no realm 0');
  return ['Good', 'Druidic', 'Evil'].flatMap((alignment) =>
    [false, true].map((tamed) => {
      realm['alignment'] = alignment;
      realm['discoveries'] = tamed ? [copyOf(sd40)] : [];
      return savedAndReported(g);
    }),
  );
}

/** The world staged for exploring: titles public (turn 10), realm 0 holding the discoveries named (none, or
 *  one that adds to exploring on every ground or on some: the forecast reads their factor from the report), and
 *  a hero of each Explorer level 0 to 5, the Loremaster (the best at Sage; Explorer 2) and the Trailblazer (the best at
 *  Explorer: 9), each standing in a province of every land terrain in turn (the forecast reads the terrain; the
 *  engine's order explores the province it is handed). */
export function exploreWorld(discoveries: readonly string[] = []): { world: World; provinces: Obj[] } {
  const { g, land, hero } = aWorldToStageIn();
  g['turn'] = 10;
  const realm = objects(g['players'])[0];
  const held = objects(SAGE_DISCOVERIES_P).filter((d) => discoveries.includes(String(d['id'])));
  if (held.length !== discoveries.length) throw new Error(`the data file lacks one of ${discoveries.join(', ')}`);
  if (realm) realm['discoveries'] = held.map(copyOf);
  for (let explorer = 0; explorer <= 5; explorer++) hero({ skills: { explorer } });
  hero({ skills: { explorer: 2, sage: 9 } });
  hero({ skills: { explorer: 9 } });
  const provinces = [...new Map(land.map((p) => [p['terrain'], p])).values()];
  return { world: savedAndReported(g), provinces };
}

/** `fn`, with the engine's echo of the GM's log to console.log (engine/turn/context.ts) quiet. */
function quietly<T>(fn: () => T): T {
  const was = console.log;
  console.log = () => undefined;
  try {
    return fn();
  } finally {
    console.log = was;
  }
}

let theGame: World[] | null = null;
/** scripted-05's turns (played once in a process: the game takes about a second). A test may play it in a hook of its
 *  own, before samples() and worldSamples() read it, so that each hook has Vitest's limit for itself. */
export const theGamePlayed = (): World[] => (theGame ??= quietly(scripted05));

let made: Samples | null = null;
/** The values the checks are made on (made once in a process). */
export function samples(): Samples {
  if (made) return made;
  const pairs = [...theGamePlayed(), quietly(stagedWorld)];
  const armies: Projected[] = [];
  const items: (Projected & { holder: Projected | null })[] = [];
  const heroes: Projected[] = [];
  for (const { state, report } of pairs) {
    const stateHeroes = new Map(objects(state['characters']).map((c) => [c['id'], c]));
    const own = objects(report['characters']);
    for (const c of own) {
      const sc = stateHeroes.get(c['id']) ?? null;
      const holder = { report: c, state: sc };
      heroes.push(holder);
      objects(c['armies']).forEach((a, i) => {
        armies.push({ report: a, state: sc ? (objects(sc['armies'])[i] ?? null) : null });
      });
      objects(c['items']).forEach((it, i) => {
        items.push({ report: it, state: sc ? (objects(sc['items'])[i] ?? null) : null, holder });
      });
    }
  }
  made = { armies, items, heroes, reports: pairs.length };
  deepFreeze(made);
  return made;
}

let madeOfTheWorld: WorldSamples | null = null;
/** The values of the copies that read the realm, the report's shape or the world (made once in a process, apart from
 *  samples(): a test builds each in its own hook, each well inside Vitest's limit for one). */
export function worldSamples(): WorldSamples {
  if (madeOfTheWorld) return madeOfTheWorld;
  const druid: DruidCase[] = [];
  const explore: ExploreCase[] = [];
  const provinceOf = (state: Obj, id: unknown) =>
    objects(isObj(state['world']) ? state['world']['provinces'] : []).find((p) => p['id'] === id) ?? null;
  // the game's: each hero of the realm with each unit he leads, and the province he stands in
  for (const world of theGamePlayed())
    for (const hero of ownHeroes(world)) {
      objects(hero.report['armies']).forEach((a, i) => {
        const unit = objects(hero.state['armies'])[i];
        if (unit) druid.push({ world, hero, unit: { report: a, state: unit } });
      });
      const province = provinceOf(world.state, hero.state['location']);
      if (province) explore.push({ world, hero, province });
    }
  // the staged worlds': every staged hero (not the king) with every unit the king leads; every staged explorer in a
  // province of every land terrain
  for (const world of quietly(druidWorlds)) {
    const heroes = ownHeroes(world);
    const king = heroes.find((h) => h.report['isKing']);
    if (!king) throw new Error('a Druid world has no king in its report');
    const units = objects(king.report['armies']).map((a, i) => ({
      report: a,
      state: objects(king.state['armies'])[i],
    }));
    for (const hero of heroes.filter((h) => !h.report['isKing']))
      for (const unit of units)
        if (unit.state) druid.push({ world, hero, unit: { report: unit.report, state: unit.state } });
  }
  // (and with The Compass, which adds to exploring on every ground, and Star Charts, on some)
  for (const discoveries of [[], ['sd24'], ['sd68']]) {
    const { world, provinces } = quietly(() => exploreWorld(discoveries));
    for (const hero of ownHeroes(world).filter((h) => !h.report['isKing']))
      for (const province of provinces) explore.push({ world, hero, province });
  }
  madeOfTheWorld = { druid, explore };
  deepFreeze(madeOfTheWorld);
  return madeOfTheWorld;
}
/** The realm's own heroes in a world's report, each with the state's hero (those the state holds). */
function ownHeroes(world: World): (Projected & { state: Obj })[] {
  const inTheState = new Map(objects(world.state['characters']).map((c) => [c['id'], c]));
  return objects(world.report['characters']).flatMap((c) => {
    const state = inTheState.get(c['id']);
    return state ? [{ report: c, state }] : [];
  });
}

// ── Comparing answers ────

/** The same answer: undefined, NaN and -0 told apart, a Set as its members. */
export function sameAnswer(a: unknown, b: unknown): boolean {
  return canonical(a) === canonical(b);
}
function canonical(x: unknown): string {
  return JSON.stringify(x, (_k, v: unknown) =>
    v === undefined
      ? '(undefined)'
      : typeof v === 'number' && !Number.isFinite(v)
        ? `(${String(v)})`
        : Object.is(v, -0)
          ? '(-0)'
          : v instanceof Set
            ? [...(v as Set<unknown>)]
            : v,
  );
}
/** `x` and everything it holds, frozen: a function handed it can read it, and a write to it throws (the engine's
 *  modules are strict). Frozen once: what is frozen already is left as it is. */
export function deepFreeze<T>(x: T): T {
  if (typeof x !== 'object' || x === null || Object.isFrozen(x)) return x;
  Object.freeze(x);
  for (const v of Object.values(x)) deepFreeze(v);
  return x;
}
/** What a strict function's write to a frozen object throws (V8's words: assign, add, delete, define). */
const WRITE_TO_FROZEN = /read[- ]only|not extensible|Cannot (add|assign|delete|define|redefine)/i;
/** The engine's function on `args`, frozen, and whether it tried to change them (a write to one throws). */
function engineOn(fn: (...args: never[]) => unknown, args: unknown[]): { answer: unknown; changed: boolean } {
  for (const a of args) deepFreeze(a);
  try {
    return { answer: (fn as (...a: unknown[]) => unknown)(...args), changed: false };
  } catch (e) {
    if (e instanceof TypeError && WRITE_TO_FROZEN.test(e.message))
      return { answer: '(wrote to its input)', changed: true };
    throw e;
  }
}
const withState = <T extends { state: Obj | null }>(list: T[]) =>
  list.filter((x): x is T & { state: Obj } => x.state !== null);

// ── The projections ────

/** One value compared: the engine's answer on the report's value and on the state's value it was made from, and
 *  whether the engine's function tried to change either (the values are frozen, so a write throws: the answer is then
 *  "(wrote to its input)"). */
export interface ProjectionComparison {
  readonly on: unknown;
  readonly fromTheReport: unknown;
  readonly fromTheState: unknown;
  readonly engineChangedItsInput: boolean;
}
const project = (
  on: unknown,
  fromTheReport: { answer: unknown; changed: boolean },
  fromTheState: { answer: unknown; changed: boolean },
): ProjectionComparison => ({
  on,
  fromTheReport: fromTheReport.answer,
  fromTheState: fromTheState.answer,
  engineChangedItsInput: fromTheReport.changed || fromTheState.changed,
});

/** A rule the portal now calls the engine's function for, whose value the report makes from the state. */
export interface Projection {
  /** The engine's function, which the portal calls in place of a copy of its own. */
  readonly engine: string;
  readonly retiredCopy: string;
  /** What it is handed. */
  readonly on: string;
  /** The engine's function on the report's value and on the state's. */
  readonly cases: (s: Samples) => ProjectionComparison[];
}

/** The text heroFameTextP builds when the hero carries no top skill of his own, from the engine's top skill and fame
 *  label. */
const engineFameText = (hero: unknown): { answer: unknown; changed: boolean } => {
  const top = engineOn(topSkillOf, [hero]);
  const ts = top.answer as { skill: string; level: number } | null;
  const labels = SKILL_LABELS as unknown as Record<string, string>;
  return {
    answer: ts ? `${skillFameLabelM(ts.level)} ${labels[ts.skill] ?? ts.skill}` : 'no notable skills',
    changed: top.changed,
  };
};

/** The 9 rules (of the 16 the portal takes from the engine) whose value the report makes from the state, and the beast
 *  command: projection cases, as the portal calls the engine's function. */
export const PROJECTIONS: Projection[] = [
  {
    engine: 'unitTypeOf',
    retiredCopy: 'unitTypeOfP',
    on: "every unit of the realm's heroes",
    cases: (s) =>
      withState(s.armies).map((a) =>
        project(a.report, engineOn(unitTypeOf, [a.report['type']]), engineOn(unitTypeOf, [a.state['type']])),
      ),
  },
  {
    engine: 'unitBaseStrength',
    retiredCopy: 'unitBaseStrengthP',
    on: "every unit of the realm's heroes",
    cases: (s) =>
      withState(s.armies).map((a) =>
        project(a.report, engineOn(unitBaseStrength, [a.report]), engineOn(unitBaseStrength, [a.state])),
      ),
  },
  {
    engine: 'isLegendaryItem',
    retiredCopy: 'isLegendaryItemP',
    on: "every item of the realm's heroes",
    cases: (s) =>
      withState(s.items).map((i) =>
        project(i.report, engineOn(isLegendaryItem, [i.report]), engineOn(isLegendaryItem, [i.state])),
      ),
  },
  {
    engine: 'itemSlot',
    retiredCopy: 'itemSlotP',
    on: "every item of the realm's heroes",
    cases: (s) =>
      withState(s.items).map((i) => project(i.report, engineOn(itemSlot, [i.report]), engineOn(itemSlot, [i.state]))),
  },
  {
    engine: 'itemRaceOf',
    retiredCopy: 'itemRaceOfP',
    on: "every item of the realm's heroes",
    cases: (s) =>
      withState(s.items).map((i) =>
        project(i.report, engineOn(itemRaceOf, [i.report]), engineOn(itemRaceOf, [i.state])),
      ),
  },
  {
    engine: 'itemUsableBy',
    retiredCopy: 'itemUsableByP',
    on: "every item of the realm's heroes, and the hero who holds it",
    cases: (s) =>
      withState(s.items).flatMap((i) =>
        i.holder?.state
          ? [
              project(
                [i.report, i.holder.report],
                engineOn(itemUsableBy, [i.report, i.holder.report]),
                engineOn(itemUsableBy, [i.state, i.holder.state]),
              ),
            ]
          : [],
      ),
  },
  {
    engine: 'topSkillOf (with skillFameLabelM)',
    retiredCopy: "heroFameTextP's top skill",
    on: "every one of the realm's heroes",
    cases: (s) => withState(s.heroes).map((h) => project(h.report, engineFameText(h.report), engineFameText(h.state))),
  },
  {
    engine: 'isAirCarriable',
    retiredCopy: 'poAirCarriable',
    on: "every unit of the realm's heroes",
    cases: (s) =>
      withState(s.armies).map((a) =>
        project(a.report, engineOn(isAirCarriable, [a.report]), engineOn(isAirCarriable, [a.state])),
      ),
  },
  {
    engine: 'getFlyCapability',
    retiredCopy: 'poFlyCapability',
    on: "every column the realm's heroes lead",
    cases: (s) =>
      withState(s.heroes).map((h) =>
        project(
          h.report['armies'],
          engineOn(getFlyCapability, [h.report['armies']]),
          engineOn(getFlyCapability, [h.state['armies']]),
        ),
      ),
  },
  {
    // The report's unit carries the names its realm sees it by (skeletal, temporary, wildHunt); the engine's,
    // _isSkeletal and the rest: beastCommandCount hands its unit through unitAsItsRealmSeesIt.
    engine: 'countsAgainstBeastCommand',
    retiredCopy: 'beastCommandCountP',
    on: "every unit of the realm's heroes (the report's flags; on the state's unit, as beastCommandCount asks it)",
    cases: (s) =>
      withState(s.armies).map((a) =>
        project(a.report, engineOn(countsAgainstBeastCommand, [a.report]), engineOn(beastCommandCount, [a.state])),
      ),
  },
  {
    // The Move notice (poSeaAnalysis) counts a column through seaLiftOfAColumn, whose figures it explains
    // itself by: the lift on the report's column under the report's hero against it on the state's, the leader's naval
    // mastery worked out as getSeaCapability works it out, and on the state's side getSeaCapability's own answer.
    engine: 'seaLiftOfAColumn (getSeaCapability its wrapper)',
    retiredCopy: "poSeaAnalysis's own lift",
    on: "every column the realm's heroes lead, under its leader",
    cases: (s) =>
      withState(s.heroes).map((h) =>
        project(
          [h.report['armies'], skillOf(h.report, 'naval')],
          engineOn(theSeaLiftOf, [h.report['armies'], h.report]),
          engineOn(
            (armies: unknown, hero: Obj) => ({
              ...theSeaLiftOf(armies, hero),
              answer: getSeaCapability(...([armies, hero] as unknown as Parameters<typeof getSeaCapability>)),
            }),
            [h.state['armies'], h.state],
          ),
        ),
      ),
  },
];
const hasAType = (a: Obj): a is Obj & { type: string } => typeof a['type'] === 'string';
/** A column's sea lift (seaLiftOfAColumn) under its leader, with his naval mastery as getSeaCapability works it out;
 *  the units left ashore by their type and name. */
function theSeaLiftOf(armies: unknown, hero: Obj) {
  const lift = seaLiftOfAColumn(objects(armies).filter(hasAType), perkTier(hero, 'naval') >= 3);
  return { ...lift, unitsLeftAshore: lift.unitsLeftAshore.map((a) => [a.type, a['unitName']]) };
}

// ── The copies that stay ────

/** One value compared: what the copy answers, what the engine answers, and whether the engine's function tried to
 *  change its input (a read that writes). The values are frozen, so a write throws:
 *  the answer is then "(wrote to its input)". */
export interface Comparison {
  readonly on: unknown;
  readonly copy: unknown;
  readonly engine: unknown;
  readonly engineChangedItsInput: boolean;
}
const compare = (on: unknown, copy: unknown, engine: { answer: unknown; changed: boolean }): Comparison => ({
  on,
  copy,
  engine: engine.answer,
  engineChangedItsInput: engine.changed,
});

/** A copy whose truth is checked (poSeaAnalysis's cap is a projection case): effMagicLvl, the level of a magic school
 *  the order form offers spells by, against the effective level the report sends (skillEff: the engine's
 *  skillBonusBreakdown, the level the turn casts at), for every school of every hero of the realm; with the aura the
 *  report says it counts. */
export function effMagicLvlAgainstTheReport(
  c: Copies,
  s: Samples,
): { hero: unknown; school: string; copy: unknown; report: number; aura: number; rules: number }[] {
  return s.heroes.flatMap((h) =>
    SCHOOLS.map((school) => {
      const eff = isObj(h.report['skillEff']) ? h.report['skillEff'][school] : undefined;
      const n = (x: unknown) => (typeof x === 'number' ? x : 0);
      return {
        hero: h.report['name'],
        school,
        copy: c.effMagicLvl(h.report, school),
        report: isObj(eff) ? n(eff['total']) : 0,
        aura: isObj(eff) ? n(eff['aura']) : 0,
        rules: isObj(eff) ? n(eff['rules']) : 0,
      };
    }),
  );
}

// ── The copies that read the realm, the report's shape or the world ────
// Truth parity, each a copy on the report's value against the engine's function on the state's: what the portal
// tells the player against what the turn does. They agree by R-120 and R-125; where two are known to disagree, the
// difference is pinned exactly: the check fails the day either side changes alone, which is when the fix rewrites it.

/** What a case is about, short enough for a line. */
const aboutTheUnit = (world: World, hero: Projected & { state: Obj }, unit: Projected) => ({
  unit: [unit.report['type'], unit.report['race'], unit.report['skeletal'] ? 'skeletal' : 'alive'],
  hero: [
    hero.report['race'],
    hero.report['alignment'],
    (isObj(hero.report['skills']) ? hero.report['skills'] : {})['druid'],
  ],
  realm: [realmOf(world, hero.state)['alignment'], objects(world.report['discoveries']).map((d) => d['id'])],
});
const realmOf = (world: World, hero: Obj): Obj => objects(world.state['players'])[Number(hero['player'])] ?? {};
/** The aura of a Crown of Command in the report's effective level of a hero's skill (0: none). */
export const auraIn = (reportHero: Obj, skill: string): number => {
  const e = isObj(reportHero['skillEff']) ? reportHero['skillEff'][skill] : undefined;
  return isObj(e) && typeof e['aura'] === 'number' ? e['aura'] : 0;
};
/** The hero with his trained level of `skill` set to `level`. */
const skillOf = (hero: Obj, skill: string): number => {
  const v = isObj(hero['skills']) ? hero['skills'][skill] : 0;
  return typeof v === 'number' ? v : 0;
};

/** The battle's Druid multiplier on a unit's strength (druIdPenaltyMult, as the battle calls it: the realm's
 *  alignment, whether its Dragon Taming tames the unit, and the state's heroes, beside whom his Druid is read). */
const battleDruidMultiplier = (world: World) => (hero: Obj, unit: Obj) =>
  // (the state's heroes are listed once a world, not once a case: a staged world holds hundreds, and has some 15,000
  // cases)
  // the staged world's state, hero, unit and realm's alignment, given the types the battle hands them, by assertion as
  // the staged worlds give the saved state's (dragonTamed reads the hero's realm, the unit's type and the realm's
  // discoveries; druIdPenaltyMult the unit's type and race, and takes the hero's and the state's heroes' fields as
  // they are)
  druIdPenaltyMult(
    hero,
    unit as ArmyInABattle,
    realmOf(world, hero)['alignment'] as string | undefined,
    dragonTamed({ G: world.state } as unknown as TurnContext, hero as HeroInABattle, unit as ArmyInABattle),
    theHeroesOfTheState(world),
  );
const theHeroesOfEachState = new WeakMap<Obj, Obj[]>();
/** The heroes of a world's state (`objects` of its characters), listed once and kept. */
const theHeroesOfTheState = (world: World): Obj[] => {
  const kept = theHeroesOfEachState.get(world.state);
  if (kept) return kept;
  const heroes = objects(world.state['characters']);
  theHeroesOfEachState.set(world.state, heroes);
  return heroes;
};

/** One Druid case compared, and the Crown's aura in the report's effective Druid of the hero. */
export interface DruidComparison extends Comparison {
  readonly aura: number;
}
/** The engine's answer `fn` on the state's hero and unit, with the aura beside him. */
function druidCase(on: unknown, copy: unknown, hero: Obj, unit: Obj, aura: number, fn: (h: Obj, u: Obj) => unknown) {
  return { ...compare(on, copy, engineOn(fn, [hero, unit])), aura };
}

/** The army card's Druid shortfall line, read by its statements: the strength it shows a unit of 1,000 after a
 *  shortfall, against the battle's (druIdPenaltyMult, rounded down as armStr and the card round it: R-122). */
export function armyCardShortfallAgainstTheBattle(c: Copies, w: WorldSamples): DruidComparison[] {
  return w.druid.map(({ world, hero, unit }) => {
    const card = c.armyCardDruidLines(unit.report, hero.report, world.report);
    const multiplier = battleDruidMultiplier(world);
    return druidCase(
      aboutTheUnit(world, hero, unit),
      isObj(card) ? card['strengthOfAThousand'] : card,
      hero.state,
      unit.state,
      auraIn(hero.report, 'druid'),
      (h, u) => Math.floor(1000 * multiplier(h, u)),
    );
  });
}
/** What each Druid case is about and its Crown's aura, with no card read and no engine asked: what the cases reach. */
export function whatTheDruidCasesAreAbout(w: WorldSamples): { on: ReturnType<typeof aboutTheUnit>; aura: number }[] {
  return w.druid.map(({ world, hero, unit }) => ({
    on: aboutTheUnit(world, hero, unit),
    aura: auraIn(hero.report, 'druid'),
  }));
}
/** The army card's Druid mastery line, read by its statements: its bonus in percent, against the turn's
 *  (druidMasteryGain). */
export function armyCardMasteryAgainstTheTurn(c: Copies, w: WorldSamples): Comparison[] {
  return w.druid.map(({ world, hero, unit }) => {
    const card = c.armyCardDruidLines(unit.report, hero.report, world.report);
    const alignment = realmOf(world, hero.state)['alignment'];
    return compare(
      aboutTheUnit(world, hero, unit),
      isObj(card) ? card['mastery'] : card,
      engineOn(
        (h: HeroInABattle, u: ArmyInABattle, a: string | null | undefined) => {
          // (the turn's context holds only the state the report was made from: the context's type by assertion, as
          // stagedWorld's state; druidMasteryGain reads only its state)
          const turn = { G: world.state } as unknown as TurnContext;
          const gain: unknown = druidMasteryGain(turn, h, u, a);
          return isObj(gain) && typeof gain['gain'] === 'number' ? Math.round(gain['gain'] * 100) : gain;
        },
        [hero.state, unit.state, alignment],
      ),
    );
  });
}

/** The gain the engine's Explore order makes for the hero in the province, on a copy of the state as the next turn
 *  starts: the title holders worked out from it as the turn does before its first phase. */
function exploreOrderGain(state: Obj, heroId: unknown, provinceId: unknown): number {
  const G = copyOf(state);
  G['_titleHolders'] = {};
  G['_minorHolders'] = {};
  const turn = typeof G['turn'] === 'number' ? G['turn'] : 1;
  // (the titles' perks are live from the turn the titles go public: TITLE_PERKS_ENABLED is on)
  if (turn >= TITLES_PUBLIC_FROM_TURN) {
    const standings: unknown = computeStandings(G);
    G['_titleHolders'] = (isObj(standings) ? standings['titles'] : null) ?? {};
    G['_minorHolders'] = computeMinorTitles(G);
  }
  const c = objects(G['characters']).find((x) => x['id'] === heroId);
  const prov = objects(isObj(G['world']) ? G['world']['provinces'] : []).find((p) => p['id'] === provinceId);
  if (!c || !prov) throw new Error('the explore case has no hero or no province');
  prov['exploredBy'] = {};
  prov['explored'] = 0;
  const tc = asTheTestsReadTheContext(createTurnContext(G, [], turn));
  tc._currentPhase = 0;
  tc._logCtx = { charId: c['id'], phase: 0 };
  kcRng.seed(1);
  quietly(() => {
    // (the staged world's hero and his province, given the types the order takes, by assertion as the staged worlds
    // give the saved state's: the turn's context is made by the engine's own createTurnContext)
    resolveExploreOrder(tc as unknown as TurnContext, c as never, prov as never);
  });
  const by = prov['exploredBy'];
  const gain = isObj(by) ? by[String(c['player'])] : undefined;
  return typeof gain === 'number' ? gain : 0;
}
/** One Explore case compared, and whether the hero holds the Loremaster (in the report: the forecast reads it). */
export interface ExploreComparison extends Comparison {
  readonly loremaster: boolean;
}
/** The Explore order's forecast (exploreGainFor: the percentage of the province the order form says the order maps),
 *  against what the engine's order maps. */
export function exploreForecastAgainstTheOrder(c: Copies, w: WorldSamples): ExploreComparison[] {
  return w.explore.map(({ world, hero, province }) => ({
    ...compare(
      [
        hero.report['name'],
        province['terrain'],
        (isObj(hero.report['skills']) ? hero.report['skills'] : {})['explorer'],
      ],
      c.exploreGainOn(world.report, hero.report, province['terrain']),
      { answer: exploreOrderGain(world.state, hero.state['id'], province['id']), changed: false },
    ),
    loremaster: objects(hero.report['titlesHeld']).some((t) => String(t['name']).includes('Loremaster')),
  }));
}

/** What a staged marcher holds of a Traveller's Cloak. */
export type TheCloakHeHolds = 'none' | 'worn' | 'carried';
/** The world staged for a march: beside realm 0's capital, in a land province, a hero of realm 0 of Explorer
 *  0 and of 3 with no Traveller's Cloak, one wearing it, and one carrying it in his pack while he wears a Shadowcloak (a
 *  slot holds one item, and the turn puts an only cloak on, so a carried one is a spare). Each marches into the
 *  capital, where he meets no foe. */
export function marchWorld(): {
  world: World;
  marchers: { id: unknown; cloak: TheCloakHeHolds }[];
  to: unknown;
} {
  const { g, king, hero } = aWorldToStageIn();
  const map = isObj(g['world']) ? g['world'] : {};
  const provinces = objects(map['provinces']);
  const capital = provinces.find((p) => p['id'] === king['location']);
  const row = capital?.['row'];
  const col = capital?.['col'];
  if (typeof row !== 'number' || typeof col !== 'number') throw new Error('the staged world has no capital on its map');
  const beside = getNeighborsP({ row, col }, Number(map['cols']), Number(map['rows']), provinces).find(
    (p) => p['terrain'] !== 'sea',
  );
  if (!beside) throw new Error("the staged world's capital has no land beside it");
  const named = (name: string) => {
    const it = catalogue().find((x) => x['name'] === name);
    if (!it) throw new Error(`the catalogue has no ${name}`);
    return it;
  };
  let itemId = 61_000;
  // (as a saved game holds them once the turn has put them on: so reading his items changes nothing)
  const held = (name: string, equipped: boolean): Obj => ({ ...copyOf(named(name)), id: itemId++, equipped });
  const items: Record<TheCloakHeHolds, () => Obj[]> = {
    none: () => [],
    worn: () => [held("Traveller's Cloak", true)],
    carried: () => [held('Shadowcloak', true), held("Traveller's Cloak", false)],
  };
  const marchers = [0, 3].flatMap((explorer) =>
    (['none', 'worn', 'carried'] as const).map((cloak) => ({
      id: hero({ location: beside['id'], skills: { explorer }, items: items[cloak]() })['id'],
      cloak,
    })),
  );
  return { world: savedAndReported(g), marchers, to: king['location'] };
}
/** The share of the province `to` the engine's Move order maps as the hero marches into it, in the first phase of the
 *  next turn, on a copy of the state (the province unmapped by his realm). */
function theShareAMarchInMaps(state: Obj, heroId: unknown, to: unknown): number {
  const G = copyOf(state);
  const turn = typeof G['turn'] === 'number' ? G['turn'] : 1;
  const c = objects(G['characters']).find((x) => x['id'] === heroId);
  const provinces = objects(isObj(G['world']) ? G['world']['provinces'] : []);
  const from = provinces.find((p) => p['id'] === c?.['location']);
  const into = provinces.find((p) => p['id'] === to);
  const realm = objects(G['players'])[Number(c?.['player'])];
  if (!c || !from || !into || !realm) throw new Error('the march case has no hero, province or realm');
  into['exploredBy'] = {};
  into['explored'] = 0;
  const tc = asTheTestsReadTheContext(createTurnContext(G, [], turn));
  tc._currentPhase = 0;
  tc._logCtx = { charId: c['id'], phase: 0 };
  kcRng.seed(1);
  quietly(() => {
    // (the staged world's hero, his province and his realm, handed to the typed Move order as they are)
    resolveMoveOrder(
      ...([tc, c, 0, false, `prov:${String(to)}`, from, realm] as unknown as Parameters<typeof resolveMoveOrder>),
    );
  });
  if (c['location'] !== to) throw new Error(`the staged march of ${String(c['name'])} did not arrive`);
  const by = into['exploredBy'];
  const gain = isObj(by) ? by[String(c['player'])] : undefined;
  return typeof gain === 'number' ? gain : 0;
}
/** One march compared, and what the marcher holds of a Traveller's Cloak. */
export interface MarchComparison extends Comparison {
  readonly cloak: TheCloakHeHolds;
}
/** The share of a province the Explore forecast counts a march into it as mapping first (exploreMoveGainBefore), against
 *  what the engine's Move order maps, on the world staged for a march. */
export function marchInGainAgainstTheMoveOrder(c: Copies): MarchComparison[] {
  const { world, marchers, to } = quietly(marchWorld);
  const inTheReport = new Map(objects(world.report['characters']).map((h) => [h['id'], h]));
  return marchers.map(({ id, cloak }) => {
    const hero = inTheReport.get(id);
    if (!hero) throw new Error('a staged marcher is not in the report');
    return {
      ...compare(
        [hero['name'], cloak, (isObj(hero['skills']) ? hero['skills'] : {})['explorer']],
        c.exploreMoveGainOn(
          world.report,
          { [String(id)]: [{ action: 'Move', target: `prov:${String(to)}` }] },
          hero,
          1,
          to,
        ),
        { answer: theShareAMarchInMaps(world.state, id, to), changed: false },
      ),
      cloak,
    };
  });
}

// ── The march ────
// The parity cases on movement: where the order form says a hero will stand after
// his Moves and Forced Marches (predictedLocation, which every later phase's form reads), the Move field's directions,
// the direction a fresh Move opens on (lastMoveDirOf), and the share of a province marching in maps
// (exploreMoveGainBefore). Each runs as the portal's own code, on the orders staged in its fields. Where the forecast
// disagrees with the turn (a forecast limit, R-128: ground the report leaves unknown, a report older than the field a
// part reads, a hero who joins this turn), the difference is pinned exactly: each case says which kind it is.

/** The compass words of the Move field (its DIRECTIONS), by the direction each names. */
const THE_MOVE_FIELDS_WORDS: Record<string, string> = {
  'North West': 'NW',
  'North East': 'NE',
  West: 'W',
  East: 'E',
  'South West': 'SW',
  'South East': 'SE',
};
/** Each option of the Move field, as [the direction its words name, its value]. */
function theMoveFieldsOptions(options: unknown): [string, string][] {
  return (Array.isArray(options) ? options : []).map((html) => {
    const option = /value="([^"]*)"[^>]*>([^<(]*)/.exec(String(html));
    const words = (option?.[2] ?? '').trim();
    return [THE_MOVE_FIELDS_WORDS[words] ?? `(words the check doesn't know: ${words})`, option?.[1] ?? '(no value)'];
  });
}
/** Which of the portal's three hex tables a case reads. */
export type TheHexTable = 'predictedLocation' | 'the Move field' | 'the Move field’s icy wastes' | 'lastMoveDirOf';
/** One hex step compared, and the table the portal read it from. */
export interface HexStepComparison extends Comparison {
  readonly table: TheHexTable;
}
/** The portal's three hex tables, each run as the page runs it (each calls the engine's hex step, so these
 *  are projection cases: what the portal makes of it), against the engine's step to a neighbour
 *  (neighborInDir, which the Move order takes for a compass step, and getNeighborsP, by which it reads a province next
 *  door), from every province of the staged world's map, each row's parity and the map's edges and its wrap with
 *  them: predictedLocation after a Move in each direction (off the map's top or bottom he stays), the Move field's
 *  directions (each the province one step that way, which the turn reads as next door; none off the map), and the
 *  direction a fresh Move opens on after a Move one step each way. */
export function thePortalsHexTablesAgainstTheEngine(c: Copies): HexStepComparison[] {
  const { g } = aWorldToStageIn();
  const world = quietly(() => savedAndReported(g));
  const map = isObj(world.state['world']) ? world.state['world'] : {};
  const [cols, rows] = [Number(map['cols']), Number(map['rows'])];
  const provinces = objects(map['provinces']);
  const tc = createTurnContext(copyOf(world.state), [], Number(world.state['turn']) || 1);
  // (the staged world's province, given the type the engine's step takes, by assertion as the saved state's)
  const step = (from: Obj, dir: string) =>
    neighborInDir(tc as unknown as TurnContext, from as unknown as Province, dir);
  const heroId = 'the marcher';
  return provinces.flatMap((from): HexStepComparison[] => {
    const report = { ...world.report, characters: [{ id: heroId, name: 'The Marcher', locationId: from['id'] }] };
    const on = (dir: string) => [from['id'], from['row'], from['col'], dir];
    const moves = (target: string) => ({ [heroId]: [{ action: 'Move', target }] });
    const afterAMove = KC_HEX_DIRS.map((dir) => ({
      table: 'predictedLocation' as const,
      ...compare(on(dir), c.predictedLocationOn(report, moves(`dir:${dir}`), heroId, 1), {
        answer: step(from, dir)?.id ?? from['id'],
        changed: false,
      }),
    }));
    // the provinces the turn's Move reads as next door (a prov:<id> of another is a far one: a step toward it)
    const nextDoor = getNeighborsP({ row: Number(from['row']), col: Number(from['col']) }, cols, rows, provinces).map(
      (p) => p['id'],
    );
    const theFieldAsMade = c.theMoveFieldsDirectionsOn(report, {}, { id: heroId }, 0);
    const fieldMade = isObj(theFieldAsMade) ? theFieldAsMade : {};
    // the note under the field says the icy wastes bar a way north (NW or NE off the map) or south (SW or SE)
    const theWastes = {
      table: 'the Move field’s icy wastes' as const,
      ...compare(on('every direction'), [fieldMade['blockedNorth'], fieldMade['blockedSouth']], {
        answer: [
          KC_HEX_DIRS.slice(0, 2).some((dir) => !step(from, dir)),
          KC_HEX_DIRS.slice(4).some((dir) => !step(from, dir)),
        ],
        changed: false,
      }),
    };
    const theField = {
      table: 'the Move field' as const,
      ...compare(on('every direction'), theMoveFieldsOptions(fieldMade['options']), {
        answer: KC_HEX_DIRS.flatMap((dir) => {
          const to = step(from, dir);
          return to && nextDoor.includes(to.id) ? [[dir, `prov:${String(to.id)}`]] : [];
        }),
        changed: false,
      }),
    };
    const opensOn = KC_HEX_DIRS.flatMap((dir) => {
      const to = step(from, dir);
      if (!to) return [];
      return [
        {
          table: 'lastMoveDirOf' as const,
          ...compare(
            [from['id'], from['row'], from['col'], `prov:${String(to.id)}`],
            c.lastMoveDirOn(report, moves(`prov:${String(to.id)}`), heroId, 1),
            { answer: dir, changed: false },
          ),
        },
      ];
    });
    return [...afterAMove, theField, theWastes, ...opensOn];
  });
}

/** The kinds of staged march: those the forecast and the turn agree on (a Forced March by direction and a Move by a
 *  province's bare number, by R-128: both read their target by the turn's whatAMarchsOrderNames; one naming no
 *  province leaves him where he is; a march the turn refuses leaves him where he is too: a column with
 *  ships over land, one with too little lift to put to sea, one at a neutral realm's border, his realm's war declared
 *  this turn standing only for an Evil realm, and the marches each refusal lets through; a march past his
 *  pace stops him where his pools run out: the pools the report gives, each step spending the one the turn's rule
 *  names, a voyage the sea pool and a march over land the land pool; a far province is one step toward
 *  it, the first of a shortest route the column may take on the report's map, of a route as short over safe ground
 *  that one's, the step the turn may refuse as any other). */
export const THE_MARCHES_THE_FORECAST_GETS_RIGHT = [
  'a compass step',
  'a province next door',
  'a Forced March next door',
  'a march into his own province',
  "a Forced March's compass step",
  'a Move to a province next door by its bare number',
  'a Move naming no province on the map',
  'ships over land',
  'too little lift to put to sea',
  "a neutral realm's border",
  "a lone hero at a neutral realm's border",
  "a column where a neutral realm's host stands",
  "a lone hero where a neutral realm's host stands",
  "a realm's border his own is at war with",
  "a neutral realm's border, war declared this turn by a Good realm",
  "a neutral realm's border, war declared this turn by an Evil realm",
  "a neutral realm's border, war declared this turn by an Evil realm that hasn't met it",
  'ships putting to sea',
  'a fleet putting in on a coast',
  'past his pace',
  'past his pace at sea',
  'a voyage past his pace on land',
  'a march the turn refuses, then two steps on his pace of 2',
  'a far province',
  'a far Forced March',
  'a far province, leading ships',
  "a far province round a neutral realm's province",
  'a far province round the province of a realm not yet met',
  'a far province no route reaches',
  'a far coast, ships alone',
  // (R-446: the first step of the road a column leading ships with foot aboard takes toward a far coast is at sea)
  'a far coast, ships with foot aboard',
  'a far sea, with too little lift',
  'past his pace, then a far province',
  // (R-128: his pace follows the companies he leads, from phase to phase, as the turn's does)
  'a season after leaving his companies in the garrison, three steps on his own pace',
  'a season after raising ships, foot put to sea',
  'a season after raising foot, past their pace',
  'a Night Attack, then a step on from where it takes him',
] as const;
/** The kinds of staged march the turn refuses: the hero stays where he is, and a Search Lair the form sends
 *  after it names the province he stands in. */
export const THE_MARCHES_THE_TURN_REFUSES = [
  'ships over land',
  'too little lift to put to sea',
  "a neutral realm's border",
  "a column where a neutral realm's host stands",
  "a neutral realm's border, war declared this turn by a Good realm",
  "a neutral realm's border, war declared this turn by an Evil realm that hasn't met it",
] as const;
/** The kinds of staged march the turn lets begin and stops part way, where his pace runs out: the hero stands
 *  in the province of the last step his pools pay for. */
export const THE_MARCHES_STOPPED_BY_HIS_PACE = [
  'past his pace',
  'past his pace at sea',
  'past his pace, then a far province',
  'a season after raising foot, past their pace',
] as const;
/** The kinds of staged march to a far province the turn takes one step toward: the hero stands in a
 *  province next door both to where he set out and to the one his orders name. */
export const THE_MARCHES_ONE_STEP_TOWARD_A_FAR_PROVINCE = [
  'a far province',
  'a far Forced March',
  "a far province round a neutral realm's province",
  'a far province round the province of a realm not yet met',
] as const;
/** The kinds of staged march a Search Lair is staged after: each the turn refuses, one his pace stops on land, and one
 *  step toward a far province. */
export const THE_MARCHES_A_SEARCH_LAIR_FOLLOWS = [
  ...THE_MARCHES_THE_TURN_REFUSES,
  'past his pace',
  'a far province',
  "a far province round a neutral realm's province",
] as const;
export type AKindOfMarch = (typeof THE_MARCHES_THE_FORECAST_GETS_RIGHT)[number];
/** An order of a phase, as the page's fields hold it and the turn reads it. */
interface AnOrder {
  readonly action:
    | 'Move'
    | 'Forced March'
    | 'Night Attack'
    | 'Leave/Transfer Army'
    | 'Disband Army'
    | 'Recruit Armies'
    | 'Equip Items'
    | 'Explore'
    | 'Rest';
  readonly target: string;
}
/** What a staged march changes of realm 0 toward realm 1, whose province is next door: its creed, the two
 *  realms at war as the turn begins, a war it declares this turn (as the form holds it, and the turn's merge hands it
 *  on once the Safe Start is over), and whether realm 0 has met realm 1 (it has, unless `unmet`: the form offers no
 *  declaration then, and the turn takes none). */
export interface WhatAStagedMarchChangesOfTheRealm {
  readonly alignment?: string;
  readonly atWar?: boolean;
  readonly declaresWar?: boolean;
  readonly unmet?: boolean;
  /** A province realm 1 holds besides (one next door to the start, on the shortest route toward a far one). */
  readonly theNeutralRealmHolds?: unknown;
  /** A province realm 0's own list holds besides (so its report shows the ground beside it). */
  readonly itsRealmListsAlso?: unknown;
  /** A province made nobody's where a host of realm 1 stands, a lone scout of realm 0 beside it (R-250). */
  readonly aNeutralRealmsHostStandsIn?: unknown;
}
/** A staged march: its kind, the hero who marches (realm 0's), his orders by phase, where he sets out and where his
 *  orders name; and what it changes of his realm, if anything. */
export interface AStagedMarch {
  readonly kind: AKindOfMarch;
  readonly heroId: unknown;
  readonly orders: readonly AnOrder[];
  readonly from: unknown;
  readonly named: unknown;
  /** Where his pace stops him (a march past it): the province of the last step his pools pay for. */
  readonly stopsAt?: unknown;
  readonly realm?: WhatAStagedMarchChangesOfTheRealm;
}
/** The kinds of staged march into a province whose share the march maps is read, each one the forecast and the turn
 *  agree on: a cloak (R-128) of another name (the share the report gives of his worn
 *  items) and the coast Naval 6 charts beside a sea sailed into, and an Explorer trained past 5 (both count 5); and
 *  March 6's share (R-169) on the companies he leads as he marches in, after his earlier orders. */
export const THE_MARCHES_IN_THE_FORECAST_GETS_RIGHT = [
  'a Travelworn Drape worn',
  'March 6, leading two companies',
  'March 6, leading three companies and disbanding one before he marches in',
  'March 0, leading two companies',
  'March 5, leading two companies',
  'Explorer 7 trained',
  "a spare Traveller's Cloak put on a season before he marches in",
  "a Traveller's Cloak taken off a season before he marches in",
  'a sea sailed into at Naval 6, leading a fleet',
  'the coast beside the sea he sails into, charted at Naval 6',
  'a land province not beside the sea he sails into, at Naval 6',
  'the sea he sets out from, beside the sea he sails into at Naval 6',
  'the coast beside the sea he flies into at Naval 6, leading Eagle Riders and no ships',
  'the coast beside the sea he sails into at Naval 6, leading ships he recruited a season before',
] as const;
export type TheMarchInKind = (typeof THE_MARCHES_IN_THE_FORECAST_GETS_RIGHT)[number];
/** A staged march into a province: its kind, the hero (realm 0's), his orders by phase and the province whose share is
 *  read. */
export interface AStagedMarchIn {
  readonly kind: TheMarchInKind;
  readonly heroId: unknown;
  readonly orders: readonly AnOrder[];
  readonly mapped: unknown;
  /** What it changes of his realm (the coast in its list, so its report shows the sea beside it). */
  readonly realm?: WhatAStagedMarchChangesOfTheRealm;
}
/** A staged march in by the realm's heroes (R-446): its kind, the province whose share is read, the phase of the Explore
 *  order whose note reads it, and each hero's orders by phase (realm 0's heroes). */
export interface AStagedMarchInOfTheRealm {
  readonly kind: string;
  readonly mapped: unknown;
  readonly ph: number;
  readonly heroes: readonly { readonly heroId: unknown; readonly orders: readonly AnOrder[] }[];
}
/** The world staged for marching: every land province no realm holds made realm 0's, its guards and neutral
 *  heroes gone (so no march meets a battle), and one province next door to the start made realm 1's (neutral: no
 *  treaty). From one land province with the sea beside it and a road of three land provinces out of it (the second two
 *  steps away), heroes of realm 0 each march one kind: alone, or leading Men-at-Arms (a pace of 2), or Men-at-Arms and
 *  Orcish Longships (a pace of 3 at sea), or a Galleon Fleet (3 at sea). */
export function marchingWorld(): {
  world: World;
  marches: AStagedMarch[];
  marchesIn: AStagedMarchIn[];
  marchesInOfTheRealm: AStagedMarchInOfTheRealm[];
} {
  const { g, hero } = aWorldToStageIn();
  const map = isObj(g['world']) ? g['world'] : {};
  const [cols, rows] = [Number(map['cols']), Number(map['rows'])];
  const provinces = objects(map['provinces']);
  const isLand = (p: Obj) => p['terrain'] !== 'sea';
  for (const p of provinces.filter(isLand)) {
    p['owner'] ??= 0;
    p['npcArmies'] = [];
    p['neutralDefenders'] = [];
  }
  // (in place: the staged heroes join this list)
  const heroes: unknown[] = Array.isArray(g['characters']) ? g['characters'] : [];
  for (let i = heroes.length - 1; i >= 0; i--) {
    const h = heroes[i];
    if (!isObj(h) || h['player'] == null) heroes.splice(i, 1);
  }
  const alive = new Set(objects(heroes).map((h) => h['id']));
  for (const p of provinces)
    p['characters'] = (Array.isArray(p['characters']) ? p['characters'] : []).filter((id) => alive.has(id));
  const nextTo = (p: Obj) => getNeighborsP({ row: Number(p['row']), col: Number(p['col']) }, cols, rows, provinces);
  const ours = (p: Obj) => isLand(p) && p['owner'] === 0;
  // the start, its sea, its road (two steps, then a third) and the province next door the neutral realm is given
  const staged = provinces.filter(ours).flatMap((start) => {
    const beside = nextTo(start);
    const sea = beside.find((p) => !isLand(p));
    // the sea beyond it, and a coast beside that
    const open = sea ? nextTo(sea).find((p) => !isLand(p)) : undefined;
    const coast = open ? nextTo(open).find(isLand) : undefined;
    return beside.filter(ours).flatMap((first) =>
      nextTo(first)
        .filter((second) => ours(second) && second !== start && !beside.includes(second))
        .flatMap((second) => {
          const third = nextTo(second).find((p) => ours(p) && p !== first && p !== start);
          const border = beside.find((p) => ours(p) && p !== first && p !== second && p !== third);
          return sea && open && coast && third && border
            ? [{ start, sea, open, coast, first, second, third, border }]
            : [];
        }),
    );
  })[0];
  if (!staged) throw new Error('the staged world has no province to march from with the sea and a road beside it');
  const { start, sea, open, coast, first, second, third, border } = staged;
  border['owner'] = 1;
  // (A far province is one step toward it. The step a column of Men-at-Arms takes toward a province two steps
  // away: the first province next door in the compass directions' order on a shortest route over its own ground)
  const beside = nextTo(start);
  const theStepToward = (far: Obj) => {
    const step = beside.find((p) => ours(p) && nextTo(p).includes(far));
    if (!step) throw new Error('the staged world has no step over its own ground toward a far province');
    return step;
  };
  // (a far province round a neutral realm's province: one two steps away whose first route in that order runs through a
  // province next door the neutral realm is given (on that march alone), and a route as short over realm 0's own ground)
  const round = provinces.filter(ours).flatMap((far) => {
    if (far === start || beside.includes(far)) return [];
    const [held, ...others] = beside.filter((p) => isLand(p) && nextTo(p).includes(far));
    const safe = others.find(ours);
    return held && safe ? [{ far, held, safe }] : [];
  })[0];
  // (a far province no route reaches from the sea for a fleet: one of realm 0's, not on the coast of that sea)
  const inland = provinces.find((p) => ours(p) && !nextTo(sea).includes(p));
  if (!round || !inland) throw new Error('the staged world has no far province to march round or none inland');
  // (R-174: a coast of realm 0's two steps off the sea, beside the open sea and not beside his own; a fleet alone lands
  // on it as on a coast next door, so its first step is the first sea next door in the compass directions' order that
  // the coast is beside)
  const farShore = nextTo(open).find((p) => ours(p) && p !== start && !nextTo(sea).includes(p));
  const theSeaBesideTheShore = farShore
    ? nextTo(sea).find((p) => !isLand(p) && nextTo(p).includes(farShore))
    : undefined;
  if (!farShore || !theSeaBesideTheShore) throw new Error('the staged world has no coast two steps off the sea');
  // (the start in realm 0's own list of provinces, so its report shows the provinces beside it as its border, with their
  // owners: the march forecast reads the neutral realm's border there)
  const ourRealm = objects(g['players'])[0];
  if (!ourRealm) throw new Error('the staged world has no realm 0');
  const ourProvinces: unknown[] = Array.isArray(ourRealm['provinces']) ? ourRealm['provinces'] : [];
  if (!ourProvinces.includes(start['id'])) ourRealm['provinces'] = [...ourProvinces, start['id']];
  // (a far sea, with the coast beside it in realm 0's own list on that march alone, so its report shows the ground;
  // ground the report shows as unknown is read as land, a forecast limit, R-128)
  const farSea = provinces.find((p) => !isLand(p) && !beside.includes(p) && nextTo(p).some(ours));
  const farCoast = farSea ? nextTo(farSea).find(ours) : undefined;
  if (!farSea || !farCoast) throw new Error('the staged world has no far sea with a coast of realm 0');
  const tc = createTurnContext(g, [], Number(g['turn']) || 1);
  // (the staged world's province, given the type the engine's step takes, by assertion as the saved state's)
  const compass = KC_HEX_DIRS.find(
    (dir) => neighborInDir(tc as unknown as TurnContext, start as unknown as Province, dir) === first,
  );
  if (!compass) throw new Error("the staged world's road has no compass step");
  const men = () => [{ type: 'Men-at-Arms', quality: 'Average', unitName: 'Men-at-Arms 0' }];
  const withShips = () => [...men(), { type: 'Orcish Longships', quality: 'Average', unitName: 'Orcish Longships 0' }];
  const fleet = () => [{ type: 'Galleon Fleet', quality: 'Average', unitName: 'Galleon Fleet 0' }];
  const id = (p: Obj) => String(p['id']);
  const move = (target: string): AnOrder => ({ action: 'Move', target });
  const forced = (target: string): AnOrder => ({ action: 'Forced March', target });
  const kinds: [AKindOfMarch, AnOrder[], Obj, Obj[], WhatAStagedMarchChangesOfTheRealm?][] = [
    ['a compass step', [move(`dir:${compass}`)], first, []],
    ['a province next door', [move(`prov:${id(first)}`)], first, men()],
    ['a Forced March next door', [forced(id(first))], first, men()],
    ['a march into his own province', [move(`prov:${id(start)}`)], start, men()],
    ["a Forced March's compass step", [forced(`dir:${compass}`)], first, men()],
    ['a Move to a province next door by its bare number', [move(id(first))], first, men()],
    ['a Move naming no province on the map', [move('prov:9999')], start, men()],
    ['ships over land', [move(`prov:${id(first)}`)], first, withShips()],
    ['too little lift to put to sea', [move(`prov:${id(sea)}`)], sea, men()],
    ["a neutral realm's border", [move(`prov:${id(border)}`)], border, men()],
    ["a lone hero at a neutral realm's border", [move(`prov:${id(border)}`)], border, []],
    [
      "a column where a neutral realm's host stands",
      [move(`prov:${id(border)}`)],
      border,
      men(),
      { aNeutralRealmsHostStandsIn: border['id'] },
    ],
    [
      "a lone hero where a neutral realm's host stands",
      [move(`prov:${id(border)}`)],
      border,
      [],
      { aNeutralRealmsHostStandsIn: border['id'] },
    ],
    ["a realm's border his own is at war with", [move(`prov:${id(border)}`)], border, men(), { atWar: true }],
    [
      "a neutral realm's border, war declared this turn by a Good realm",
      [move(`prov:${id(border)}`)],
      border,
      men(),
      { declaresWar: true },
    ],
    [
      "a neutral realm's border, war declared this turn by an Evil realm",
      [move(`prov:${id(border)}`)],
      border,
      men(),
      { alignment: 'Evil', declaresWar: true },
    ],
    [
      "a neutral realm's border, war declared this turn by an Evil realm that hasn't met it",
      [move(`prov:${id(border)}`)],
      border,
      men(),
      { alignment: 'Evil', declaresWar: true, unmet: true },
    ],
    ['ships putting to sea', [move(`prov:${id(sea)}`)], sea, withShips()],
    ['a fleet putting in on a coast', [move(`prov:${id(start)}`)], start, fleet()],
    ['past his pace', [move(`prov:${id(first)}`), move(`prov:${id(second)}`), move(`prov:${id(third)}`)], third, men()],
    // (a fleet at sea, four steps between two seas: its pace of 3 pays for three)
    ['past his pace at sea', [open, sea, open, sea].map((p) => move(`prov:${id(p)}`)), sea, fleet()],
    // (three steps at sea, past his pace of 2 on land: a voyage spends the sea pool, his 3)
    ['a voyage past his pace on land', [sea, open, sea].map((p) => move(`prov:${id(p)}`)), sea, withShips()],
    // (turned back at the border, which spends nothing of his pace of 2: then two steps)
    [
      'a march the turn refuses, then two steps on his pace of 2',
      [border, first, second].map((p) => move(`prov:${id(p)}`)),
      second,
      men(),
    ],
    ['a far province', [move(`prov:${id(second)}`)], second, men()],
    ['a far Forced March', [forced(id(second))], second, men()],
    ['a far province, leading ships', [move(`prov:${id(second)}`)], second, withShips()],
    [
      "a far province round a neutral realm's province",
      [move(`prov:${id(round.far)}`)],
      round.far,
      men(),
      { theNeutralRealmHolds: round.held['id'] },
    ],
    [
      'a far province round the province of a realm not yet met',
      [move(`prov:${id(round.far)}`)],
      round.far,
      men(),
      { theNeutralRealmHolds: round.held['id'], unmet: true },
    ],
    // (a fleet at sea: it may not enter land but from the sea next door, so no route reaches an inland province)
    ['a far province no route reaches', [move(`prov:${id(inland)}`)], inland, fleet()],
    // (a fleet at sea, ordered to a coast two steps off: it sails to the sea beside it, R-174; the coast in realm 0's
    // own list on that march alone, so its report shows the ground on the way)
    [
      'a far coast, ships alone',
      [move(`prov:${id(farShore)}`)],
      farShore,
      fleet(),
      { itsRealmListsAlso: farShore['id'] },
    ],
    // (Men-at-Arms aboard Orcish Longships, ordered from the start to the same coast: the first step of the road is the
    // sea beside the start, R-446)
    [
      'a far coast, ships with foot aboard',
      [move(`prov:${id(farShore)}`)],
      farShore,
      withShips(),
      { itsRealmListsAlso: farShore['id'] },
    ],
    // (Men-at-Arms, with no hull to lift them, may not enter the sea: no route reaches one)
    [
      'a far sea, with too little lift',
      [move(`prov:${id(farSea)}`)],
      farSea,
      men(),
      { itsRealmListsAlso: farCoast['id'] },
    ],
    // (two steps on his pace of 2, then a far province: the step toward it is past his pace)
    ['past his pace, then a far province', [first, second, start].map((p) => move(`prov:${id(p)}`)), start, men()],
    // (Men-at-Arms hold him to a pace of 2; alone he rides 5)
    [
      'a season after leaving his companies in the garrison, three steps on his own pace',
      [{ action: 'Leave/Transfer Army', target: 'all' }, ...[first, second, third].map((p) => move(`prov:${id(p)}`))],
      third,
      men(),
    ],
    // (Men-at-Arms alone have no pace at sea; the ships give them one, and berths)
    [
      'a season after raising ships, foot put to sea',
      [{ action: 'Recruit Armies', target: 'Orcish Longships|1' }, move(`prov:${id(sea)}`)],
      sea,
      men(),
    ],
    // (alone he rides 5; the Men-at-Arms he raises march 2)
    [
      'a season after raising foot, past their pace',
      [
        { action: 'Recruit Armies', target: 'Men-at-Arms|1' },
        ...[first, second, third].map((p) => move(`prov:${id(p)}`)),
      ],
      third,
      [],
    ],
    [
      'a Night Attack, then a step on from where it takes him',
      [{ action: 'Night Attack', target: `prov:${id(first)}` }, move(`prov:${id(second)}`)],
      second,
      men(),
      { alignment: 'Evil' },
    ],
  ];
  // (where each sets out: the start, but for a fleet at sea)
  const atSea: readonly AKindOfMarch[] = [
    'a fleet putting in on a coast',
    'past his pace at sea',
    'a far province no route reaches',
    'a far coast, ships alone',
  ];
  const setsOutFrom = (kind: AKindOfMarch) => (atSea.includes(kind) ? sea : start);
  // (where his pace stops a march past it: the second step's province on land, the third's at sea; and
  // where one step toward a far province takes him, or leaves him where no route reaches it)
  const stopsAt: Partial<Record<AKindOfMarch, Obj>> = {
    'past his pace': second,
    'past his pace at sea': open,
    'past his pace, then a far province': second,
    'a season after raising foot, past their pace': second,
    'a far province': theStepToward(second),
    'a far Forced March': theStepToward(second),
    "a far province round a neutral realm's province": round.safe,
    'a far province round the province of a realm not yet met': round.safe,
    'a far sea, with too little lift': start,
    'a far province no route reaches': sea,
    'a far coast, ships alone': theSeaBesideTheShore,
    // (the sea beside the start: the first step of the road, at sea, R-446)
    'a far coast, ships with foot aboard': sea,
    // (a column leading ships may not step from land to land: no route of the sea reaches the province two steps away)
    'a far province, leading ships': start,
  };
  const marches = kinds.map(([kind, orders, named, armies, realm]) => ({
    kind,
    ...(realm ? { realm } : {}),
    ...(stopsAt[kind] ? { stopsAt: stopsAt[kind]['id'] } : {}),
    // (March 7 for a Forced March, which the turn refuses below it; March 0 else, so a column of Men-at-Arms keeps
    // their pace of 2)
    heroId: hero({
      location: setsOutFrom(kind)['id'],
      skills: { march: orders.some((o) => o.action === 'Forced March') ? 7 : 0 },
      armies,
      // (only a king strikes by night)
      isKing: orders.some((o) => o.action === 'Night Attack'),
    })['id'],
    orders,
    from: setsOutFrom(kind)['id'],
    named: named['id'],
  }));
  const wearing = (name: string, equipped: boolean, itemId: number) => {
    const it = catalogue().find((x) => x['name'] === name);
    if (!it) throw new Error(`the catalogue has no ${name}`);
    // (as a saved game holds it once the turn has put it on, or kept it in his pack)
    return [{ ...copyOf(it), id: itemId, equipped }];
  };
  const worn = (name: string) => wearing(name, true, 62_000);
  const into = (p: Obj) => [move(`prov:${id(p)}`)];
  const marchesIn: [TheMarchInKind, Obj, Obj, AnOrder[]?][] = [
    ['a Travelworn Drape worn', { items: worn('Travelworn Drape') }, first],
    ['March 6, leading two companies', { skills: { march: 6 }, armies: [...men(), ...men()] }, first],
    // (R-169: a company disbanded in the first phase, the march in the second; the turn counts the two he still leads)
    [
      'March 6, leading three companies and disbanding one before he marches in',
      { skills: { march: 6 }, armies: [...men(), ...men(), ...men()] },
      first,
      [{ action: 'Disband Army', target: 'Men-at-Arms' }, ...into(first)],
    ],
    ['March 0, leading two companies', { armies: [...men(), ...men()] }, first],
    ['March 5, leading two companies', { skills: { march: 5 }, armies: [...men(), ...men()] }, first],
    ['Explorer 7 trained', { skills: { explorer: 7 } }, first],
    // (R-446: the items he wears as he marches, after an Equip Items order of the season before: a spare Traveller's
    // Cloak put on in place of a Shadowcloak, and one taken off for it; a slot left empty is filled again, so taking
    // a cloak off needs another to wear)
    [
      "a spare Traveller's Cloak put on a season before he marches in",
      { items: [...wearing('Shadowcloak', true, 62_001), ...wearing("Traveller's Cloak", false, 62_002)] },
      first,
      [{ action: 'Equip Items', target: "Traveller's Cloak" }, ...into(first)],
    ],
    [
      "a Traveller's Cloak taken off a season before he marches in",
      { items: [...wearing("Traveller's Cloak", true, 62_003), ...wearing('Shadowcloak', false, 62_004)] },
      first,
      [{ action: 'Equip Items', target: 'Shadowcloak' }, ...into(first)],
    ],
    [
      'a sea sailed into at Naval 6, leading a fleet',
      { location: sea['id'], skills: { naval: 6 }, armies: fleet() },
      open,
    ],
  ];
  const sailed: AStagedMarchIn[] = marchesIn.map(([kind, fields, to, orders]) => ({
    kind,
    heroId: hero({ location: start['id'], ...fields })['id'],
    orders: orders ?? into(to),
    mapped: to['id'],
  }));
  // the coast beside the sea he sails into (Naval 6's charting): the province the share is read of, not the one entered;
  // the coast in his realm's list, so its report shows the sea's ground (the unknown tier's is null)
  const charting = sailed.find((x) => x.kind === 'a sea sailed into at Naval 6, leading a fleet');
  if (!charting) throw new Error('the staged world has no sailor');
  const everyMarchIn: AStagedMarchIn[] = [
    ...sailed,
    {
      ...charting,
      kind: 'the coast beside the sea he sails into, charted at Naval 6',
      mapped: coast['id'],
      realm: { itsRealmListsAlso: coast['id'] },
    },
    // (and of the provinces the voyage charts none: a land province not beside the sea, the sea he set out from)
    {
      ...charting,
      kind: 'a land province not beside the sea he sails into, at Naval 6',
      mapped: start['id'],
      realm: { itsRealmListsAlso: coast['id'] },
    },
    {
      ...charting,
      kind: 'the sea he sets out from, beside the sea he sails into at Naval 6',
      mapped: sea['id'],
      realm: { itsRealmListsAlso: coast['id'] },
    },
    // (a column with no ships charts none: the Eagle Riders carry him over the sea)
    {
      kind: 'the coast beside the sea he flies into at Naval 6, leading Eagle Riders and no ships',
      heroId: hero({
        location: sea['id'],
        skills: { naval: 6 },
        armies: [{ type: 'Eagle Riders', quality: 'Average', unitName: 'Eagle Riders 0' }],
      })['id'],
      orders: into(open),
      mapped: coast['id'],
      realm: { itsRealmListsAlso: coast['id'] },
    },
    // (R-169: the ships he leads as he sails, not as the turn begins: a Naval 6 hero standing alone on the coast
    // recruits Orcish Longships in the first season and sails into the sea beside it in the second, charting the
    // coast he set out from)
    {
      kind: 'the coast beside the sea he sails into at Naval 6, leading ships he recruited a season before',
      heroId: hero({ location: start['id'], skills: { naval: 6 } })['id'],
      orders: [{ action: 'Recruit Armies', target: 'Orcish Longships|1' }, ...into(sea)],
      mapped: start['id'],
    },
  ];
  // (R-446: the realm's other heroes marching in count in an Explore's note too, each by his own Explorer: in the first
  // season an Explorer 0 hero and an Explorer 3 comrade march into the province next door, and the first explores it
  // in the second, when a third marches in, after him: the turn has the orders that stay put act before the marches)
  const marchesInOfTheRealm: AStagedMarchInOfTheRealm[] = [
    {
      kind: "two heroes marching in the season before an Explore, a third in the Explore's season",
      mapped: first['id'],
      ph: 1,
      heroes: [
        { heroId: hero({ location: start['id'] })['id'], orders: [...into(first), { action: 'Explore', target: '' }] },
        { heroId: hero({ location: start['id'], skills: { explorer: 3 } })['id'], orders: into(first) },
        { heroId: hero({ location: start['id'] })['id'], orders: [{ action: 'Rest', target: '' }, ...into(first)] },
      ],
    },
  ];
  // (the start raises Orcish Longships and Men-at-Arms, for the heroes who recruit them)
  const theTypesItRaises: unknown[] = Array.isArray(start['armyTypes']) ? start['armyTypes'] : [];
  start['armyTypes'] = [...new Set([...theTypesItRaises, 'Orcish Longships', 'Men-at-Arms'])];
  return { world: quietly(() => savedAndReported(g)), marches, marchesIn: everyMarchIn, marchesInOfTheRealm };
}
/** Where the turn leaves the hero `heroId` after `orders`, one a phase (processOrder, as the phase loop calls it), on a
 *  copy of the state (or on the state itself, `inPlace`): the id of his province. */
function whereTheTurnLeavesHim(
  state: Obj,
  heroId: unknown,
  orders: readonly AnOrder[],
  {
    inPlace = false,
    declarations = {},
  }: { inPlace?: boolean; declarations?: Record<number, Record<string, string>> } = {},
): unknown {
  return whatTheTurnDoesWithHim(state, heroId, orders, { inPlace, declarations }).location;
}
/** Where the turn leaves the hero `heroId` after `orders` (as whereTheTurnLeavesHim), and every fact its lines record:
 *  the realms' declarations of war this turn (by realm, then by the realm it is toward) taken first, as the turn's step
 *  before the first phase takes them (an Evil or Undead realm's war stands from that phase). */
function whatTheTurnDoesWithHim(
  state: Obj,
  heroId: unknown,
  orders: readonly { readonly action: string; readonly target: string; readonly prov?: unknown }[],
  {
    inPlace = false,
    declarations = {},
  }: { inPlace?: boolean; declarations?: Record<number, Record<string, string>> } = {},
): { location: unknown; facts: string[] } {
  const G = inPlace ? state : copyOf(state);
  const c = objects(G['characters']).find((h) => h['id'] === heroId);
  if (!c) throw new Error('the staged march has no hero');
  const tc = createTurnContext(G, [], Number(G['turn']) || 1);
  tc.diploDeclarations = declarations;
  kcRng.seed(1);
  quietly(() => {
    warWithoutWarningTitlesHeldSafeStartAndStaleOrderLinesGmRemovalsAndMessages(tc as unknown as TurnContext);
    orders.forEach((order, ph) => {
      tc._currentPhase = ph;
      // (the staged world's context, hero and order, given the types the dispatch takes, by assertion as above)
      processOrder(tc as unknown as TurnContext, c as never, { ...order } as never, ph);
    });
  });
  const facts = objects(tc.turnLog).map((line) => {
    const fact = line['fact'];
    return isObj(fact) ? String(fact['kind']) : '';
  });
  return { location: c['location'], facts };
}
/** The world `world` with realm 0 changed toward realm 1 as `realm` says: its creed, the two at war, and
 *  realm 0 having met realm 1 (unless `unmet`); a province realm 1 holds besides and one realm 0's own
 *  list holds besides. The report is made again from the state changed. */
function theWorldWithTheRealmChanged(world: World, realm: WhatAStagedMarchChangesOfTheRealm): World {
  const g = copyOf(world.state);
  const realms = objects(g['players']);
  const ours = realms[0];
  if (!ours) throw new Error('the staged world has no realm 0');
  ours['_encountered'] = realm.unmet ? [] : [1];
  if (realm.alignment) ours['alignment'] = realm.alignment;
  if (realm.itsRealmListsAlso !== undefined) {
    const listed: unknown[] = Array.isArray(ours['provinces']) ? ours['provinces'] : [];
    ours['provinces'] = [...listed, realm.itsRealmListsAlso];
  }
  if (realm.theNeutralRealmHolds !== undefined) {
    const held = objects(isObj(g['world']) ? g['world']['provinces'] : []).find(
      (p) => p['id'] === realm.theNeutralRealmHolds,
    );
    if (!held) throw new Error('the staged world has no province for the neutral realm to hold');
    held['owner'] = 1;
  }
  if (realm.aNeutralRealmsHostStandsIn !== undefined) {
    // (R-250: the province made nobody's, a host of realm 1's standing in it, and a lone scout of realm 0's beside it,
    // so realm 0's report shows the host there: R-110)
    const there = objects(isObj(g['world']) ? g['world']['provinces'] : []).find(
      (p) => p['id'] === realm.aNeutralRealmsHostStandsIn,
    );
    const template = objects(g['characters']).find((h) => h['player'] === 0);
    if (!there || !template) throw new Error('the staged world has no province for the neutral host to stand in');
    there['owner'] = null;
    realms.forEach((r) => {
      r['provinces'] = (Array.isArray(r['provinces']) ? r['provinces'] : []).filter((x) => x !== there['id']);
    });
    const characters: unknown[] = Array.isArray(g['characters']) ? g['characters'] : [];
    // (each one's id its place in the list, as the view finds a province's heroes by it)
    const stand = (player: number, armies: Obj[]) => {
      const newId = characters.length;
      const h: Obj = { ...copyOf(template), isKing: false, items: [], skills: {}, player, armies, id: newId };
      h['name'] = `Staged ${String(newId)}`;
      h['location'] = there['id'];
      characters.push(h);
      const listed: unknown[] = Array.isArray(there['characters']) ? there['characters'] : [];
      there['characters'] = [...listed, newId];
    };
    stand(1, [
      { type: 'Men-at-Arms', quality: 'Average', unitName: 'Men-at-Arms 1' },
      { type: 'Men-at-Arms', quality: 'Average', unitName: 'Men-at-Arms 2' },
    ]);
    stand(0, []);
  }
  if (realm.atWar) g['relations'] = { ...(isObj(g['relations']) ? g['relations'] : {}), [relKeyOf(0, 1)]: 'enemy' };
  return quietly(() => savedAndReported(g));
}
/** The share of the province `mapped` realm 0 has mapped once the turn has carried out the phases before `ph` of each
 *  hero's orders, the heroes one after another in each phase, on a copy of the state where his realm had mapped none of
 *  it (the marches of a phase each add their share, whichever goes first). */
function theShareTheTurnMapsByTheRealmsHeroes(
  state: Obj,
  heroes: AStagedMarchInOfTheRealm['heroes'],
  ph: number,
  mapped: unknown,
): number {
  const G = copyOf(state);
  const p = objects(isObj(G['world']) ? G['world']['provinces'] : []).find((x) => x['id'] === mapped);
  if (!p) throw new Error('the staged march has no province to map');
  p['exploredBy'] = {};
  p['explored'] = 0;
  const tc = createTurnContext(G, [], Number(G['turn']) || 1);
  tc.diploDeclarations = {};
  kcRng.seed(1);
  quietly(() => {
    warWithoutWarningTitlesHeldSafeStartAndStaleOrderLinesGmRemovalsAndMessages(tc as unknown as TurnContext);
    for (let phase = 0; phase < ph; phase++) {
      tc._currentPhase = phase;
      for (const { heroId, orders } of heroes) {
        const c = objects(G['characters']).find((h) => h['id'] === heroId);
        const order = orders[phase];
        if (!c) throw new Error('the staged march has no hero');
        // (the staged world's context, hero and order, given the types the dispatch takes, by assertion as above)
        if (order) processOrder(tc as unknown as TurnContext, c as never, { ...order } as never, phase);
      }
    }
  });
  const by = p['exploredBy'];
  const share = isObj(by) ? by['0'] : undefined;
  return typeof share === 'number' ? share : 0;
}
/** The Move note on the staged marches of a column leading ships with foot aboard toward a far province (R-446): what
 *  it tells (a voyage, a refusal, or its words), and what the turn does (puts him out to sea, leaves him where he set
 *  out, or the ground it takes him to). A coast the sea reaches, and a province inland no sea route reaches. */
export function theMoveNoteOnAFarProvinceWithShipsAboardAgainstTheTurn(
  c: Copies,
): { kind: AKindOfMarch; note: string; turn: string }[] {
  const { world, marches } = marchingWorld();
  const kinds: readonly AKindOfMarch[] = ['a far coast, ships with foot aboard', 'a far province, leading ships'];
  return marches
    .filter((m) => kinds.includes(m.kind))
    .map((m) => {
      const on = m.realm ? theWorldWithTheRealmChanged(world, m.realm) : world;
      const words = String(c.theMoveNoteOn(on.report, { [String(m.heroId)]: m.orders }, m.heroId, 0));
      const note = words.includes('Voyage to a far coast')
        ? 'a voyage'
        : words.includes('will be refused')
          ? 'refused'
          : words;
      const at = whereTheTurnLeavesHim(on.state, m.heroId, m.orders);
      const there = objects(isObj(on.state['world']) ? on.state['world']['provinces'] : []).find((x) => x['id'] === at);
      const turn = at === m.from ? 'refused' : there?.['terrain'] === 'sea' ? 'a voyage' : String(there?.['terrain']);
      return { kind: m.kind, note, turn };
    });
}
/** The share of a province the Explore note counts the realm's heroes as mapping marching in before it
 *  (exploreMarchesInBefore), against what the turn maps in the phases before it (R-446). */
export function theMarchesInOfTheRealmsHeroesAgainstTheTurn(c: Copies): (Comparison & { readonly kind: string })[] {
  const { world, marchesInOfTheRealm } = marchingWorld();
  return marchesInOfTheRealm.map(({ kind, mapped, ph, heroes }) => ({
    ...compare(
      [kind, mapped, ph],
      c.exploreMarchesInOn(
        world.report,
        Object.fromEntries(heroes.map((h) => [String(h.heroId), h.orders])),
        ph,
        mapped,
      ),
      { answer: theShareTheTurnMapsByTheRealmsHeroes(world.state, heroes, ph, mapped), changed: false },
    ),
    kind,
  }));
}
/** The share of the province `mapped` realm 0 has mapped once the turn has carried out the hero's `orders` (as
 *  whereTheTurnLeavesHim), on a copy of the state where his realm had mapped none of it. */
function theShareTheTurnMaps(state: Obj, heroId: unknown, orders: readonly AnOrder[], mapped: unknown): number {
  const G = copyOf(state);
  const p = objects(isObj(G['world']) ? G['world']['provinces'] : []).find((x) => x['id'] === mapped);
  if (!p) throw new Error('the staged march has no province to map');
  p['exploredBy'] = {};
  p['explored'] = 0;
  whereTheTurnLeavesHim(G, heroId, orders, { inPlace: true });
  const by = p['exploredBy'];
  const share = isObj(by) ? by['0'] : undefined;
  return typeof share === 'number' ? share : 0;
}
/** One staged march into a province compared: the share of it the Explore forecast counts the march as mapping
 *  (exploreMoveGainBefore), and the share the turn maps; with its kind. */
export interface MarchInForecastComparison extends Comparison {
  readonly kind: TheMarchInKind;
}
/** The share of a province the Explore forecast counts each staged march as mapping, against what the turn maps. */
export function theMarchInForecastAgainstTheTurn(c: Copies): MarchInForecastComparison[] {
  const { world, marchesIn } = marchingWorld();
  return marchesIn.map(({ kind, heroId, orders, mapped, realm }) => {
    const on = realm ? theWorldWithTheRealmChanged(world, realm) : world;
    const hero = objects(on.report['characters']).find((h) => h['id'] === heroId);
    return {
      ...compare(
        [kind, orders, mapped],
        c.exploreMoveGainOn(on.report, { [String(heroId)]: orders }, hero, orders.length, mapped),
        { answer: theShareTheTurnMaps(on.state, heroId, orders, mapped), changed: false },
      ),
      kind,
    };
  });
}
/** The world staged for two Explores beyond the realm's land (R-446): from a province of realm 0's, one next door and a
 *  plain beyond it, both nobody's and empty (no guards, no heroes), the plain next to no province realm 0 holds or has
 *  set foot in, so its report holds no order data for it; realm 0 remembers the plain, so its map shows the ground. An
 *  Explorer 0 hero of realm 0 stands in the first, ordered to march there in two seasons and explore it in the next
 *  two. */
function twoExploresBeyondTheRealmsLand(): {
  world: World;
  heroId: unknown;
  orders: readonly AnOrder[];
  plain: unknown;
} {
  const { g, hero } = aWorldToStageIn();
  const map = isObj(g['world']) ? g['world'] : {};
  const [cols, rows] = [Number(map['cols']), Number(map['rows'])];
  const provinces = objects(map['provinces']);
  const isLand = (p: Obj) => p['terrain'] !== 'sea';
  const nextTo = (p: Obj) => getNeighborsP({ row: Number(p['row']), col: Number(p['col']) }, cols, rows, provinces);
  const ours = (p: Obj) => p['owner'] === 0;
  // (a realm's hero standing there; a hero of no realm is taken off below)
  const someoneStandsIn = (p: Obj) =>
    objects(g['characters']).some((h) => h['location'] === p['id'] && h['player'] != null && h['alive'] !== false);
  // (from a province of realm 0's, the first in the map's order with such a road out of it)
  const chain = provinces.filter(ours).flatMap((start) =>
    nextTo(start)
      .filter((a) => isLand(a) && !ours(a) && !someoneStandsIn(a))
      .flatMap((a) =>
        nextTo(a)
          .filter((b) => isLand(b) && !ours(b) && !someoneStandsIn(b) && !nextTo(b).some(ours))
          .map((b) => ({ start, a, b })),
      ),
  )[0];
  if (!chain) throw new Error('the staged world has no plain two marches beyond the realm');
  const { start, a, b } = chain;
  for (const p of [a, b]) {
    p['owner'] = null;
    p['npcArmies'] = [];
    p['neutralDefenders'] = [];
    p['characters'] = [];
    for (const h of objects(g['characters'])) if (h['location'] === p['id']) h['alive'] = false;
  }
  // (realm 0 has set foot in none of the provinces beside the plain, nor in it)
  for (const p of [b, ...nextTo(b)])
    p['visitedBy'] = (Array.isArray(p['visitedBy']) ? p['visitedBy'] : []).filter((r) => r !== 0);
  b['terrain'] = 'plain';
  b['exploredBy'] = {};
  b['explored'] = 0;
  const realm = objects(g['players'])[0];
  if (!realm) throw new Error('the staged world has no realm 0');
  realm['_provMemory'] = {
    [String(b['id'])]: {
      turn: Number(g['turn']) || 1,
      phase: 0,
      name: b['name'],
      terrain: 'plain',
      race: null,
      tax: 1,
      armyTypes: [],
      features: [],
      owner: null,
      ownerName: null,
      ownerColor: null,
      isHomeCapitalOfOwner: false,
    },
  };
  const heroId = hero({ location: start['id'] })['id'];
  const explore: AnOrder = { action: 'Explore', target: '' };
  const orders: AnOrder[] = [
    { action: 'Move', target: `prov:${String(a['id'])}` },
    { action: 'Move', target: `prov:${String(b['id'])}` },
    explore,
    explore,
  ];
  return { world: quietly(() => savedAndReported(g)), heroId, orders, plain: b['id'] };
}
/** The share the Explore note counts an earlier Explore of his as mapping (exploreQueuedBefore), on the second of two
 *  Explores in a plain beyond the realm's land (twoExploresBeyondTheRealmsLand), against what the turn's first Explore
 *  maps there; with whether the report holds order data for the plain and what ground its map shows (R-446). */
export function anEarlierExploreOnGroundTheOrderDataDoesNotHold(c: Copies): {
  forecast: unknown;
  turn: number;
  theOrderDataHoldsIt: boolean;
  theMapShows: unknown;
} {
  const { world, heroId, orders, plain } = twoExploresBeyondTheRealmsLand();
  const mapped = (upTo: number) => theShareTheTurnMaps(world.state, heroId, orders.slice(0, upTo), plain);
  const orderData = world.report['provinceOrderData'];
  const worldMeta = world.report['worldMeta'];
  return {
    forecast: c.exploreQueuedOn(world.report, { [String(heroId)]: orders }, heroId, 3, plain),
    turn: mapped(3) - mapped(2),
    theOrderDataHoldsIt: isObj(orderData) && String(plain) in orderData,
    theMapShows: objects(isObj(worldMeta) ? worldMeta['provinces'] : []).find((x) => x['id'] === plain)?.['terrain'],
  };
}
/** The share of the coast the Explore forecast counts the Naval 6 voyage beside it as charting, and the share the turn
 *  charts, on the staged report where the sea he sails into is of the unknown tier (its ground null: a forecast limit,
 *  R-128: the form can't tell it is a sea). */
export function theCoastBesideASeaTheReportShowsNoGroundOf(c: Copies): { forecast: unknown; turn: unknown } {
  const { world, marchesIn } = marchingWorld();
  const m = marchesIn.find((x) => x.kind === 'the coast beside the sea he sails into, charted at Naval 6');
  if (!m) throw new Error('the staged world has no voyage beside a coast');
  const hero = objects(world.report['characters']).find((h) => h['id'] === m.heroId);
  return {
    forecast: c.exploreMoveGainOn(world.report, { [String(m.heroId)]: m.orders }, hero, m.orders.length, m.mapped),
    turn: theShareTheTurnMaps(world.state, m.heroId, m.orders, m.mapped),
  };
}
/** The share of the province the Explore forecast counts the march of the hero wearing a Travelworn Drape as mapping,
 *  on the staged report and on a copy of it whose card of his gives no share of his worn items (a report older than
 *  the field; by R-446 the forecast reads his items, not the field); with the share of a march with no
 *  cloak. */
export function theMarchInShareOfAHeroWhoseCardGivesNoShareOfHisWornItems(c: Copies): {
  given: unknown;
  notGiven: unknown;
  noCloak: unknown;
} {
  const { world, marchesIn } = marchingWorld();
  const drape = marchesIn.find((m) => m.kind === 'a Travelworn Drape worn');
  const plain = marchesIn.find((m) => m.kind === 'March 0, leading two companies');
  if (!drape || !plain) throw new Error('the staged world has no march in with a Drape');
  const ask = (report: Obj, m: AStagedMarchIn) =>
    c.exploreMoveGainOn(
      report,
      { [String(m.heroId)]: m.orders },
      objects(report['characters']).find((h) => h['id'] === m.heroId),
      m.orders.length,
      m.mapped,
    );
  const older = copyOf(world.report);
  const hero = objects(older['characters']).find((h) => h['id'] === drape.heroId);
  if (!hero) throw new Error('the staged report has no hero wearing a Drape');
  delete hero['theShareHisWornItemsAddToAMarchIn'];
  return { given: ask(world.report, drape), notGiven: ask(older, drape), noCloak: ask(world.report, plain) };
}
/** The share the Explore forecast counts a hero marching in as mapping, on the staged march in of "March 0,
 *  leading two companies", his card's Explorer trained at 1 and counting at 3 (an item's +2, as the card's skillEff
 *  gives it): the turn grants 5% a level of his Explorer as it counts. */
export function theMarchInShareOfAHeroWhoseExplorerCountsAboveHisTrainedLevel(c: Copies): unknown {
  const { world, marchesIn } = marchingWorld();
  const plain = marchesIn.find((m) => m.kind === 'March 0, leading two companies');
  if (!plain) throw new Error('the staged world has no plain march in');
  const report = copyOf(world.report);
  const hero = objects(report['characters']).find((h) => h['id'] === plain.heroId);
  if (!hero) throw new Error('the staged report has no hero of the plain march in');
  hero['skills'] = { ...(isObj(hero['skills']) ? hero['skills'] : {}), explorer: 1 };
  hero['skillEff'] = { ...(isObj(hero['skillEff']) ? hero['skillEff'] : {}), explorer: { total: 3 } };
  return c.exploreMoveGainOn(report, { [String(plain.heroId)]: plain.orders }, hero, plain.orders.length, plain.mapped);
}
/** One staged march compared: the province the forecast says he stands in after his orders, and the one the turn
 *  leaves him in; with its kind, where he set out and the province his orders name. */
export interface MarchForecastComparison extends Comparison {
  readonly kind: AKindOfMarch;
  readonly from: unknown;
  readonly named: unknown;
  /** Where his pace stops him (a march past it). */
  readonly stopsAt?: unknown;
  /** The provinces next door both to where he set out and to the one his orders name (a step toward it). */
  readonly nextDoorToBoth: unknown[];
}
/** Where the order form says each staged hero will stand after his orders (predictedLocation, which every later
 *  phase's form reads), against where the turn leaves him. */
export function theMarchForecastAgainstTheTurn(c: TheForecasts): MarchForecastComparison[] {
  const { world, marches } = marchingWorld();
  const map = isObj(world.state['world']) ? world.state['world'] : {};
  const provinces = objects(map['provinces']);
  const nextTo = (id: unknown): unknown[] => {
    const p = provinces.find((x) => x['id'] === id);
    if (!p) return [];
    const at = { row: Number(p['row']), col: Number(p['col']) };
    return getNeighborsP(at, Number(map['cols']), Number(map['rows']), provinces).map((x) => x['id']);
  };
  return marches.map(({ kind, heroId, orders, from, named, stopsAt, realm }) => {
    const on = realm ? theWorldWithTheRealmChanged(world, realm) : world;
    const declarations = realm?.declaresWar ? { 0: { 1: 'enemy' } } : {};
    return {
      ...compare(
        [kind, orders],
        c.predictedLocationOn(on.report, { [String(heroId)]: orders }, heroId, orders.length, declarations[0]),
        { answer: whereTheTurnLeavesHim(on.state, heroId, orders, { declarations }), changed: false },
      ),
      kind,
      from,
      named,
      ...(stopsAt === undefined ? {} : { stopsAt }),
      nextDoorToBoth: nextTo(from).filter((id) => nextTo(named).includes(id)),
    };
  });
}
/** Where the order form says one staged hero will stand as his orders, his realm's declarations and the report change
 *  between one ask and the next (the forecast keeps each answer while what it was worked out from stands): a
 *  province next door, then a neutral realm's border, then that border with an Evil realm's war declared, without it,
 *  on the first report again, and on a report where the two realms are at war. With where his orders name. */
export function theMarchForecastAsWhatItReadsChanges(c: TheForecasts): {
  answers: unknown[];
  start: unknown;
  first: unknown;
  border: unknown;
} {
  const { world, marches } = marchingWorld();
  const march = marches.find((m) => m.kind === "a neutral realm's border");
  const nextDoor = marches.find((m) => m.kind === 'a province next door');
  if (!march || !nextDoor) throw new Error('no staged march to the border');
  const evil = theWorldWithTheRealmChanged(world, { alignment: 'Evil' });
  const atWar = theWorldWithTheRealmChanged(world, { atWar: true });
  const ask = (report: Obj, orders: readonly AnOrder[], declarations?: Record<string, string>) =>
    c.predictedLocationOn(report, { [String(march.heroId)]: orders }, march.heroId, orders.length, declarations);
  return {
    answers: [
      ask(world.report, nextDoor.orders),
      ask(world.report, march.orders),
      ask(evil.report, march.orders, { 1: 'enemy' }),
      ask(evil.report, march.orders),
      ask(world.report, march.orders),
      ask(atWar.report, march.orders),
    ],
    start: march.from,
    first: nextDoor.named,
    border: march.named,
  };
}
/** Where the order form says the hero ordered past his pace (on land) will stand, on the report changed as the form
 *  holds a hero who joins this turn (hired, charmed or raised: in a phase of this turn, his pace the page's) and as a
 *  report that shows no pace of his (a forecast limit, R-128: neither gives the turn's pools, so neither
 *  stops him); with the province his orders name and the one his pace stops him in. */
export function theMarchPastHisPaceOfAHeroTheReportShowsNoPaceOf(c: TheForecasts): {
  joined: unknown;
  noPace: unknown;
  named: unknown;
  stopsAt: unknown;
} {
  const { world, marches } = marchingWorld();
  const march = marches.find((m) => m.kind === 'past his pace');
  if (!march) throw new Error('no staged march past his pace');
  const ask = (change: (hero: Obj) => void) => {
    const report = copyOf(world.report);
    const hero = objects(report['characters']).find((h) => h['id'] === march.heroId);
    if (!hero) throw new Error('the staged report has no hero marching past his pace');
    change(hero);
    return c.predictedLocationOn(report, { [String(march.heroId)]: march.orders }, march.heroId, march.orders.length);
  };
  return {
    joined: ask((hero) => {
      hero['hiredInPhase'] = 0;
    }),
    noPace: ask((hero) => {
      delete hero['effectiveSpeed'];
      delete hero['effectiveSeaSpeed'];
    }),
    named: march.named,
    stopsAt: march.stopsAt,
  };
}
/** One staged march the turn refuses, with a Search Lair after it (or one his pace stops):
 *  the province the Search Lair the form sends names (doSubmitOrders sends predictedLocation's), where the turn leaves
 *  the hero, and whether the turn sends him to rest because he never reached the lair's province. */
export interface ASearchLairAfterARefusedMarch {
  readonly kind: (typeof THE_MARCHES_A_SEARCH_LAIR_FOLLOWS)[number];
  readonly sent: unknown;
  readonly heStands: unknown;
  readonly heNeverReachesTheLair: boolean;
}
/** Each staged march the turn refuses, followed by a Search Lair, as the form sends it and as the turn carries it out. */
export function aSearchLairAfterEachMarchTheTurnRefuses(c: TheForecasts): ASearchLairAfterARefusedMarch[] {
  const { world, marches } = marchingWorld();
  return THE_MARCHES_A_SEARCH_LAIR_FOLLOWS.map((kind) => {
    const march = marches.find((m) => m.kind === kind);
    if (!march) throw new Error(`no staged march of the kind ${kind}`);
    const { heroId, orders, realm } = march;
    const on = realm ? theWorldWithTheRealmChanged(world, realm) : world;
    const declarations = realm?.declaresWar ? { 0: { 1: 'enemy' } } : {};
    const sent = c.predictedLocationOn(on.report, { [String(heroId)]: orders }, heroId, orders.length, declarations[0]);
    const search = { action: 'Search Lair', target: '', prov: sent };
    const turn = whatTheTurnDoesWithHim(on.state, heroId, [...orders, search], { declarations });
    return {
      kind,
      sent,
      heStands: turn.location,
      heNeverReachesTheLair: turn.facts.includes('a hero never reaches the lair he set out for and rests instead'),
    };
  });
}
// ── What a hero holds ────
// The parity cases on what a hero will carry and lead: the items in his pack
// (predictedItems, which every later phase's Send Item, Equip Items and Use Item fields read), the companies he leads
// (projectedLedArmies, which the Leave/Transfer, Disband and Blood Offering fields and the Move note read) and those a
// province holds unled (projectedGarrison, which the Pick Up field reads), with the units a Recruit musters
// (_projRecruitUnits) and where each musters (the turn's rule). Each runs as the portal's own code,
// on the orders staged in its fields; the turn's side is its phases, played one at a time as its loop plays them. They
// agree on every staged holding (R-129).

/** The kinds of staged holding: those the forecast and the turn agree on (a beast recruited, handed
 *  over or taken up past a leader's beast command, a band of garrison troops hired, companies taken up from the
 *  garrison last first, and risen dead handed to a comrade of a realm that is not Undead; an item handed
 *  to a comrade who marches in that phase, at once, and the items of a phase handed over in the turn's order of its
 *  heroes; a chain of company hand-overs in one phase, the comrade handing on what he was handed; and the
 *  Philosopher's Stone used, which the turn destroys once it finds a company of the realm to raise: R-129). */
export const THE_HOLDINGS_THE_FORECAST_GETS_RIGHT = [
  'items handed to a comrade beside him',
  'an item sent by courier to a comrade elsewhere',
  'an item handed over, then passed on',
  'a mercenary band and a company of the province recruited',
  'a garrison company recruited',
  'companies recruited into the garrison',
  "companies recruited under a comrade's banner",
  'a company handed to a comrade beside him',
  'a company left in the garrison, then taken up by a comrade next season',
  'a company taken up as a comrade leaves it, in the same phase',
  'a company disbanded',
  // (R-129: a Mithril suit sent with "all" stays on its wearer, as the turn keeps it)
  'Mithril Armour sent with "all"',
  // (R-129: each phase's items handed over in the turn's order of its heroes, a comrade marching in first)
  'an item handed to a comrade marching in',
  'an item handed to a comrade marching in by a Forced March', // (a Move in every way: R-429)
  'a chain of hand-overs in one phase',
  'items handed to one comrade by two heroes, the quicker first',
  'an item handed to a comrade beside him who marches away that season',
  // (R-129: the Stone's rule, on plain values, that it finds a company of the realm to raise)
  "the Philosopher's Stone used",
  // (R-129: each phase's companies handed over in the turn's order of its heroes)
  'a chain of company hand-overs in one phase',
  // (R-129: the companies a Recruit, a hand-over and a Pick Up move, by the turn's own rules)
  'a beast recruited past his beast command',
  'a band of garrison troops hired',
  'companies taken up from the garrison by their places',
  'the whole garrison taken up',
  'risen dead handed to a comrade',
  'a beast handed to a comrade at his beast command',
  'a beast taken up past his beast command',
  // (the forecasts' replay, each red on a fault planted in it)
  'an item handed over by its name',
  'every company left in the garrison',
  'a company left in the garrison by its type',
  'every company handed to a comrade beside him',
  // (each red on a fault planted in the rules' inputs)
  'two beasts recruited by a Druid 1 hero, the second past his beast command',
  'a band of beasts and a band hired with the garrison named, in a province of another realm',
  'a beast recruited by a Druid 1 hero leading a beast of the Wild Hunt and a summoned one',
  'a beast recruited under the banner of a comrade at his beast command',
  // (R-129: a beast command's room counted on the column as he acts, after the heroes before him)
  'beasts handed to a Druid 1 comrade by two heroes, the second past his beast command',
  'a beast handed to a Druid 1 comrade who recruits a beast that season',
  // (R-446: the garrison's step in the turn's order, from each column as its hero acts)
  'a company handed to a comrade who leaves every company in the garrison that season',
  // (what each wears once an item changes hands, as the turn settles it)
  'a worn item handed to a comrade who wears one of its slot',
  // (the turn hands companies only to a comrade who stands beside the giver as he acts, and whose vow lets him lead)
  'a company handed to a comrade who marched away the season before',
  'a company handed to a comrade marching in that season',
  'a company handed to a comrade sworn to the Vow of Mercy',
] as const;
export type AKindOfHolding = (typeof THE_HOLDINGS_THE_FORECAST_GETS_RIGHT)[number];
/** An order of a phase, as the page's fields hold it and the turn reads it: its action, its target and its extra (a
 *  recipient or a comrade; none, the empty field). */
interface AnOrderOfWhatAHeroHolds {
  readonly action:
    | 'Send Item'
    | 'Use Item'
    | 'Move'
    | 'Forced March'
    | 'Recruit Armies'
    | 'Leave/Transfer Army'
    | 'Pick Up Army'
    | 'Disband Army'
    | 'Rest';
  readonly target: string;
  readonly extra?: string;
}
/** What a staged holding reads: for each of its heroes (by his part in the case) his items or his companies, and the
 *  garrison of its province. */
export type WhatTheyHold = Record<string, string[]>;
/** A staged holding: its kind, whether it reads items or companies, its heroes by their part (realm 0's), their
 *  orders by hero then phase, and the province whose garrison it reads (or none). */
export interface AStagedHolding {
  readonly kind: AKindOfHolding;
  readonly reads: 'items' | 'companies';
  readonly heroes: Record<string, unknown>;
  readonly orders: Record<string, readonly AnOrderOfWhatAHeroHolds[]>;
  readonly province: unknown;
}
/** A company, as both sides are read: its type and quality, and "(risen)" when it is marked as risen dead (the turn's
 *  `_isSkeletal`; the report's and the form's `skeletal`). */
function aCompany(a: unknown): string {
  const u = isObj(a) ? a : {};
  return `${String(u['type'])} (${String(u['quality'])})${u['_isSkeletal'] || u['skeletal'] ? ' (risen)' : ''}`;
}
/** The world staged for what a hero holds: as marchingWorld's (every land province no realm holds realm 0's,
 *  its guards and neutral heroes gone), realm 0 rich enough for any Recruit, and each case on its own province (two
 *  next door for the comrade marching in), its heroes copies of realm 0's king (a Human of a Good realm, Druid 0)
 *  standing there. */
export function holdingWorld(): { world: World; holdings: AStagedHolding[] } {
  const { g, king } = aWorldToStageIn();
  const map = isObj(g['world']) ? g['world'] : {};
  const [cols, rows] = [Number(map['cols']), Number(map['rows'])];
  const provinces = objects(map['provinces']);
  const isLand = (p: Obj) => p['terrain'] !== 'sea';
  for (const p of provinces.filter(isLand)) {
    p['owner'] ??= 0;
    p['npcArmies'] = [];
    p['neutralDefenders'] = [];
  }
  // (in place: the staged heroes join this list, each at the place his id names, as the army orders read a comrade by
  // it; so the heroes no realm holds keep their places, gone from the map as marchingWorld's are: no case meets one)
  const characters: unknown[] = Array.isArray(g['characters']) ? g['characters'] : [];
  if (objects(characters).some((h, i) => h['id'] !== i))
    throw new Error("the staged world's heroes are not in id order");
  const realmless = new Set(
    objects(characters)
      .filter((h) => h['player'] == null)
      .map((h) => h['id']),
  );
  for (const h of objects(characters)) if (realmless.has(h['id'])) h['alive'] = false;
  for (const p of provinces)
    p['characters'] = (Array.isArray(p['characters']) ? p['characters'] : []).filter((id) => !realmless.has(id));
  const realm = objects(g['players'])[0];
  if (!realm) throw new Error('the staged world has no realm 0');
  realm['gold'] = 1000;
  realm['provinces'] = provinces.filter((p) => isLand(p) && p['owner'] === 0).map((p) => p['id']);
  const free = provinces.filter((p) => isLand(p) && p['owner'] === 0 && p['id'] !== king['location']);
  const take = (p: Obj) => {
    free.splice(free.indexOf(p), 1);
    p['garrisonArmies'] = [];
    return p;
  };
  const aProvince = () => {
    const p = free[0];
    if (!p) throw new Error('the staged world has too few provinces for the holdings');
    return take(p);
  };
  // the province he hands an item over in, and the one next door his comrade marches in from
  const nextTo = (p: Obj) => getNeighborsP({ row: Number(p['row']), col: Number(p['col']) }, cols, rows, provinces);
  const pair = free.flatMap((p) =>
    nextTo(p)
      .filter((q) => free.includes(q) && q !== p)
      .map((q) => [p, q]),
  )[0];
  if (!pair) throw new Error('the staged world has no two free provinces next door');
  const [meeting, nextDoor] = [take(pair[0] ?? {}), take(pair[1] ?? {})];
  const items = catalogue().filter((it) => !anItemIsTheMithrilSuit(it) && it['name'] !== "Philosopher's Stone");
  let itemId = 63_000;
  const anItem = (it: Obj | undefined) => {
    if (!it) throw new Error('the catalogue has too few items');
    return { ...copyOf(it), id: itemId++ };
  };
  const [first, second, third, fourth] = [anItem(items[0]), anItem(items[1]), anItem(items[2]), anItem(items[3])];
  // the Philosopher's Stone as a lair deals it
  const stone = anItem(catalogue().find((it) => it['name'] === "Philosopher's Stone"));
  const mithril = anItem(catalogue().find(anItemIsTheMithrilSuit));
  const classes: Record<string, readonly string[]> = KC_UNIT_CLASS;
  const [beast, otherBeast] = [classes['creature']?.[0], classes['creature']?.[1]];
  const garrisonType = 'Human Garrison';
  if (!beast || !otherBeast || !(classes['garrison'] ?? []).includes(garrisonType))
    throw new Error('the unit classes have no creature or no Human Garrison');
  let unitN = 0;
  const unit = (type: string, quality = 'Average', fields: Obj = {}): Obj => ({
    type,
    quality,
    race: 'Human',
    unitName: `${type} ${String(unitN++)}`,
    ...fields,
  });
  // the province's companies a Recruit may raise, and a band roaming it
  const offering = (p: Obj, ...types: string[]) => {
    p['armyTypes'] = types;
    return p;
  };
  const band = (p: Obj, type: string, quality: string) => {
    const m = { ...unit(type, quality), id: `merc_staged_${String(unitN)}`, location: p['id'], isSea: false };
    g['mercenaries'] = [...objects(g['mercenaries']), m];
    return m.id;
  };
  // a hero of realm 0 standing in the province: a copy of its king, his id his place in the list
  const at = (p: Obj, fields: Obj = {}): number => {
    const id = characters.length;
    const h: Obj = { ...copyOf(king), isKing: false, items: [], armies: [], skills: {}, ...fields, id };
    h['name'] = `Staged ${String(id)}`;
    h['location'] = p['id'];
    characters.push(h);
    p['characters'] = [...(Array.isArray(p['characters']) ? (p['characters'] as unknown[]) : []), id];
    return id;
  };
  const id = (x: unknown) => String(x);
  const send = (target: string, to: unknown): AnOrderOfWhatAHeroHolds => ({
    action: 'Send Item',
    target,
    extra: id(to),
  });
  const recruit = (...ticks: string[]): AnOrderOfWhatAHeroHolds => ({
    action: 'Recruit Armies',
    target: ticks.join(','),
  });
  const leave = (target: string, to = ''): AnOrderOfWhatAHeroHolds => ({
    action: 'Leave/Transfer Army',
    target,
    extra: to,
  });
  const pickUp = (target: string): AnOrderOfWhatAHeroHolds => ({ action: 'Pick Up Army', target });
  const rest: AnOrderOfWhatAHeroHolds = { action: 'Rest', target: '' };
  const holdings: AStagedHolding[] = [];
  const stage = (
    kind: AKindOfHolding,
    reads: AStagedHolding['reads'],
    province: Obj | null,
    heroes: Record<string, unknown>,
    orders: Record<string, readonly AnOrderOfWhatAHeroHolds[]>,
  ) => holdings.push({ kind, reads, heroes, orders, province: province ? province['id'] : null });
  {
    const p = aProvince();
    const [giver, comrade] = [at(p, { items: [first, second, third] }), at(p)];
    stage(
      'items handed to a comrade beside him',
      'items',
      null,
      { giver, comrade },
      { [id(giver)]: [send('0,2', comrade)] },
    );
  }
  {
    const [p, q] = [aProvince(), aProvince()];
    const [giver, comrade] = [at(p, { items: [anItem(items[0])] }), at(q)];
    stage(
      'an item sent by courier to a comrade elsewhere',
      'items',
      null,
      { giver, comrade },
      {
        [id(giver)]: [send('0', comrade)],
      },
    );
  }
  {
    const p = aProvince();
    const [giver, comrade, third_] = [
      at(p, { items: [anItem(items[0])] }),
      at(p, { items: [anItem(items[1])] }),
      at(p),
    ];
    stage(
      'an item handed over, then passed on',
      'items',
      null,
      { giver, comrade, 'the third': third_ },
      {
        [id(giver)]: [send('0', comrade)],
        [id(comrade)]: [rest, send('1', third_)],
      },
    );
  }
  {
    const p = offering(aProvince(), 'Shieldwall Levies');
    const merc = band(p, 'Men-at-Arms', 'Veteran');
    const recruiter = at(p);
    stage(
      'a mercenary band and a company of the province recruited',
      'companies',
      p,
      { recruiter },
      {
        [id(recruiter)]: [recruit('Shieldwall Levies|1', `merc:${merc}`)],
      },
    );
  }
  {
    const p = offering(aProvince(), garrisonType, 'Shieldwall Levies');
    const recruiter = at(p);
    stage(
      'a garrison company recruited',
      'companies',
      p,
      { recruiter },
      {
        [id(recruiter)]: [recruit(`${garrisonType}|1`, 'Shieldwall Levies|1')],
      },
    );
  }
  {
    const p = offering(aProvince(), 'Shieldwall Levies');
    const recruiter = at(p);
    stage(
      'companies recruited into the garrison',
      'companies',
      p,
      { recruiter },
      {
        [id(recruiter)]: [recruit('Shieldwall Levies|1', 'to:garrison')],
      },
    );
  }
  {
    const p = offering(aProvince(), 'Shieldwall Levies');
    const [recruiter, comrade] = [at(p), at(p)];
    stage(
      "companies recruited under a comrade's banner",
      'companies',
      p,
      { recruiter, comrade },
      {
        [id(recruiter)]: [recruit('Shieldwall Levies|1', `to:${id(comrade)}`)],
      },
    );
  }
  {
    const p = aProvince();
    const handed = unit('Men-at-Arms');
    const [giver, comrade] = [
      at(p, { armies: [unit('Shieldwall Levies'), handed] }),
      at(p, { armies: [unit('Longbowmen')] }),
    ];
    stage(
      'a company handed to a comrade beside him',
      'companies',
      p,
      { giver, comrade },
      {
        [id(giver)]: [leave(String(handed['unitName']), id(comrade))],
      },
    );
  }
  {
    const p = aProvince();
    p['garrisonArmies'] = [unit('Longbowmen')];
    const left = unit('Men-at-Arms');
    const [leader, comrade] = [at(p, { armies: [unit('Shieldwall Levies'), left] }), at(p)];
    stage(
      'a company left in the garrison, then taken up by a comrade next season',
      'companies',
      p,
      { leader, comrade },
      {
        [id(leader)]: [leave(String(left['unitName']))],
        [id(comrade)]: [rest, pickUp('g:1')],
      },
    );
  }
  {
    const p = aProvince();
    const left = unit('Men-at-Arms');
    // (the one who takes it up is the earlier hero: the turn's wait alone puts the one who leaves it first)
    const taker = at(p);
    const leaver = at(p, { armies: [left] });
    stage(
      'a company taken up as a comrade leaves it, in the same phase',
      'companies',
      p,
      { leaver, taker },
      {
        [id(leaver)]: [leave(String(left['unitName']))],
        [id(taker)]: [pickUp('g:0')],
      },
    );
  }
  {
    const p = aProvince();
    const gone = unit('Men-at-Arms');
    const leader = at(p, { armies: [gone, unit('Shieldwall Levies')] });
    stage(
      'a company disbanded',
      'companies',
      p,
      { leader },
      {
        [id(leader)]: [{ action: 'Disband Army', target: String(gone['unitName']) }],
      },
    );
  }
  {
    const p = aProvince();
    const [giver, comrade] = [at(p, { items: [mithril, anItem(items[0])] }), at(p)];
    stage('Mithril Armour sent with "all"', 'items', null, { giver, comrade }, { [id(giver)]: [send('all', comrade)] });
  }
  // (R-129: the turn's order of the heroes)
  {
    const [giver, comrade] = [at(meeting, { items: [fourth] }), at(nextDoor)];
    stage(
      'an item handed to a comrade marching in',
      'items',
      null,
      { giver, comrade },
      {
        [id(giver)]: [send('0', comrade)],
        [id(comrade)]: [{ action: 'Move', target: `prov:${id(meeting['id'])}` }],
      },
    );
  }
  {
    const giver = at(meeting, { items: [anItem(items[4])] });
    const comrade = at(nextDoor, { skills: { march: 7 } });
    stage(
      'an item handed to a comrade marching in by a Forced March',
      'items',
      null,
      { giver, comrade },
      {
        [id(giver)]: [send('0', comrade)],
        [id(comrade)]: [{ action: 'Forced March', target: `prov:${id(meeting['id'])}` }],
      },
    );
  }
  {
    // the first to hand over is the later hero (the form takes them in the report's order, by their ids)
    const p = aProvince();
    const [between, last] = [at(p, { items: [anItem(items[1])] }), at(p)];
    const firstToHand = at(p, { items: [anItem(items[0])] });
    stage(
      'a chain of hand-overs in one phase',
      'items',
      null,
      { 'the first to hand over': firstToHand, between, last },
      {
        [id(firstToHand)]: [send('all', between)],
        [id(between)]: [send('all', last)],
      },
    );
  }
  {
    // the quicker is the later hero (March counts three times in a hero's initiative): the turn takes him first
    const p = aProvince();
    const slower = at(p, { items: [anItem(items[0])] });
    const quicker = at(p, { items: [anItem(items[1])], skills: { march: 2 } });
    const comrade = at(p);
    stage(
      'items handed to one comrade by two heroes, the quicker first',
      'items',
      null,
      { slower, quicker, comrade },
      {
        [id(slower)]: [send('0', comrade)],
        [id(quicker)]: [send('0', comrade)],
      },
    );
  }
  {
    // he hands it over before his comrade sets out (an order that stays put acts before a march)
    const [giver, comrade] = [at(meeting, { items: [anItem(items[2])] }), at(meeting)];
    stage(
      'an item handed to a comrade beside him who marches away that season',
      'items',
      null,
      { giver, comrade },
      {
        [id(giver)]: [send('0', comrade)],
        [id(comrade)]: [{ action: 'Move', target: `prov:${id(nextDoor['id'])}` }],
      },
    );
  }
  // (R-129: the Stone used, destroyed as it finds a company of the realm to raise)
  {
    // (a company of the realm for it to raise a tier, so it is spent)
    const p = aProvince();
    const bearer = at(p, { items: [stone], armies: [unit('Men-at-Arms')] });
    stage(
      "the Philosopher's Stone used",
      'items',
      null,
      { bearer },
      {
        [id(bearer)]: [{ action: 'Use Item', target: id(stone.id) }],
      },
    );
  }
  // (the companies' chain, which the forecast follows, staged here so the cases after it keep their
  // provinces and heroes)
  {
    // the first to hand over is the later hero, as in the items' chain
    const p = aProvince();
    const last = at(p);
    const between = at(p, { armies: [unit('Yeoman Longbows')] });
    const firstToHand = at(p, { armies: [unit('Men-at-Arms')] });
    stage(
      'a chain of company hand-overs in one phase',
      'companies',
      null,
      { 'the first to hand over': firstToHand, between, last },
      {
        [id(firstToHand)]: [leave('all', id(between))],
        [id(between)]: [leave('all', id(last))],
      },
    );
  }
  {
    const p = offering(aProvince(), beast);
    const recruiter = at(p);
    stage(
      'a beast recruited past his beast command',
      'companies',
      p,
      { recruiter },
      {
        [id(recruiter)]: [recruit(`${beast}|1`)],
      },
    );
  }
  {
    const p = aProvince();
    const merc = band(p, garrisonType, 'Veteran');
    const recruiter = at(p);
    stage(
      'a band of garrison troops hired',
      'companies',
      p,
      { recruiter },
      {
        [id(recruiter)]: [recruit(`merc:${merc}`)],
      },
    );
  }
  {
    const p = aProvince();
    p['garrisonArmies'] = [unit('Men-at-Arms'), unit('Shieldwall Levies')];
    const taker = at(p);
    stage(
      'companies taken up from the garrison by their places',
      'companies',
      p,
      { taker },
      {
        [id(taker)]: [pickUp('g:0,g:1')],
      },
    );
  }
  {
    const p = aProvince();
    p['garrisonArmies'] = [unit('Men-at-Arms'), unit('Shieldwall Levies')];
    const taker = at(p);
    stage('the whole garrison taken up', 'companies', p, { taker }, { [id(taker)]: [pickUp('all')] });
  }
  {
    const p = aProvince();
    const risen = unit('Men-at-Arms', 'Average', { _isSkeletal: true });
    const [giver, comrade] = [at(p, { armies: [risen] }), at(p)];
    stage(
      'risen dead handed to a comrade',
      'companies',
      p,
      { giver, comrade },
      {
        [id(giver)]: [leave(String(risen['unitName']), id(comrade))],
      },
    );
  }
  {
    const p = aProvince();
    const wild = unit(beast);
    const [giver, comrade] = [at(p, { armies: [wild] }), at(p)];
    stage(
      'a beast handed to a comrade at his beast command',
      'companies',
      p,
      { giver, comrade },
      {
        [id(giver)]: [leave(String(wild['unitName']), id(comrade))],
      },
    );
  }
  {
    const p = aProvince();
    p['garrisonArmies'] = [unit(beast)];
    const taker = at(p);
    stage('a beast taken up past his beast command', 'companies', p, { taker }, { [id(taker)]: [pickUp('g:0')] });
  }
  {
    const p = aProvince();
    const [giver, comrade] = [at(p, { items: [anItem(items[0]), anItem(items[1])] }), at(p)];
    stage(
      'an item handed over by its name',
      'items',
      null,
      { giver, comrade },
      { [id(giver)]: [send(String(items[1]?.['name']), comrade)] },
    );
  }
  {
    const p = aProvince();
    p['garrisonArmies'] = [unit('Longbowmen')];
    const leader = at(p, { armies: [unit('Shieldwall Levies'), unit('Men-at-Arms')] });
    stage('every company left in the garrison', 'companies', p, { leader }, { [id(leader)]: [leave('all')] });
  }
  {
    // (the leader's column and the garrison read: the turn takes the company from him by its type or its name)
    const p = aProvince();
    const leader = at(p, { armies: [unit('Shieldwall Levies'), unit('Men-at-Arms')] });
    stage(
      'a company left in the garrison by its type',
      'companies',
      p,
      { leader },
      { [id(leader)]: [leave('Men-at-Arms')] },
    );
  }
  {
    const p = aProvince();
    const [giver, comrade] = [
      at(p, { armies: [unit('Shieldwall Levies'), unit('Men-at-Arms')] }),
      at(p, { armies: [unit('Longbowmen')] }),
    ];
    stage(
      'every company handed to a comrade beside him',
      'companies',
      p,
      { giver, comrade },
      { [id(giver)]: [leave('all', id(comrade))] },
    );
  }
  // (the rules' inputs, each red on a fault planted in it)
  {
    const p = offering(aProvince(), beast, otherBeast);
    const recruiter = at(p, { skills: { druid: 1 } });
    stage(
      'two beasts recruited by a Druid 1 hero, the second past his beast command',
      'companies',
      p,
      { recruiter },
      { [id(recruiter)]: [recruit(`${beast}|1`, `${otherBeast}|1`)] },
    );
  }
  {
    // (a province of another realm: no garrison is his to muster into, and a full column hires no beasts there)
    const p = provinces.find((x) => isLand(x) && x['owner'] != null && x['owner'] !== 0);
    if (!p) throw new Error('the staged world has no province of another realm');
    p['garrisonArmies'] = [];
    const [beasts, men] = [band(p, beast, 'Average'), band(p, 'Men-at-Arms', 'Veteran')];
    const recruiter = at(p);
    stage(
      'a band of beasts and a band hired with the garrison named, in a province of another realm',
      'companies',
      p,
      { recruiter },
      { [id(recruiter)]: [recruit(`merc:${beasts}`, `merc:${men}`, 'to:garrison')] },
    );
  }
  {
    const p = offering(aProvince(), beast);
    const bound = [
      unit(otherBeast, 'Veteran', { _wildHuntUntilTurn: Number(g['turn']) + 1 }),
      unit(otherBeast, 'Average', { _temporary: true }),
    ];
    const recruiter = at(p, { skills: { druid: 1 }, armies: bound });
    stage(
      'a beast recruited by a Druid 1 hero leading a beast of the Wild Hunt and a summoned one',
      'companies',
      p,
      { recruiter },
      { [id(recruiter)]: [recruit(`${beast}|1`)] },
    );
  }
  {
    const p = offering(aProvince(), beast);
    const [recruiter, comrade] = [at(p), at(p)];
    stage(
      'a beast recruited under the banner of a comrade at his beast command',
      'companies',
      p,
      { recruiter, comrade },
      { [id(recruiter)]: [recruit(`${beast}|1`, `to:${id(comrade)}`)] },
    );
  }
  // (the room his beast command leaves as he acts, the heroes before him having handed him a beast)
  {
    const p = aProvince();
    const [first, second] = [at(p, { armies: [unit(beast)] }), at(p, { armies: [unit(otherBeast)] })];
    const comrade = at(p, { skills: { druid: 1 } });
    stage(
      'beasts handed to a Druid 1 comrade by two heroes, the second past his beast command',
      'companies',
      null,
      { first, second, comrade },
      {
        [id(first)]: [leave('all', id(comrade))],
        [id(second)]: [leave('all', id(comrade))],
      },
    );
  }
  {
    // (the giver hands over first: a hero handing to a comrade beside him acts before that comrade; his beast command
    // then full, the beast he recruits musters into the garrison, which is read too: R-446)
    const p = offering(aProvince(), otherBeast);
    const giver = at(p, { armies: [unit(beast)] });
    const comrade = at(p, { skills: { druid: 1 } });
    stage(
      'a beast handed to a Druid 1 comrade who recruits a beast that season',
      'companies',
      p,
      { giver, comrade },
      {
        [id(giver)]: [leave('all', id(comrade))],
        [id(comrade)]: [recruit(`${otherBeast}|1`)],
      },
    );
  }
  // (R-446: the giver hands over first, a hero handing to a comrade beside him acting before that comrade, who then
  // leaves every company he leads in the garrison, the one handed him too)
  {
    const p = aProvince();
    const giver = at(p, { armies: [unit('Men-at-Arms')] });
    const comrade = at(p, { armies: [unit('Yeoman Longbows')] });
    stage(
      'a company handed to a comrade who leaves every company in the garrison that season',
      'companies',
      p,
      { giver, comrade },
      {
        [id(giver)]: [leave('all', id(comrade))],
        [id(comrade)]: [leave('all')],
      },
    );
  }
  // (the comrade keeps his own on, the item handed him goes in his pack; the giver puts on the other he holds)
  {
    const p = aProvince();
    const oneOfASlotOfOne = (it: Obj) => {
      const slot = itemSlot(it as never);
      return slot === 'cloak' && itemUsableBy(it as never, king);
    };
    const cloaks = items.filter(oneOfASlotOfOne);
    const giver = at(p, {
      items: [
        { ...anItem(cloaks[0]), equipped: true },
        { ...anItem(cloaks[1]), equipped: false },
      ],
    });
    const comrade = at(p, { items: [{ ...anItem(cloaks[2]), equipped: true }] });
    stage(
      'a worn item handed to a comrade who wears one of its slot',
      'items',
      null,
      { giver, comrade },
      { [id(giver)]: [send('0', comrade)] },
    );
  }
  // (the comrade the hand-over names, no longer or not yet beside the giver)
  {
    const giver = at(meeting, { armies: [unit('Men-at-Arms')] });
    const comrade = at(meeting, { armies: [unit('Yeoman Longbows')] });
    stage(
      'a company handed to a comrade who marched away the season before',
      'companies',
      null,
      { giver, comrade },
      {
        [id(giver)]: [rest, leave('all', id(comrade))],
        [id(comrade)]: [{ action: 'Move', target: `prov:${id(nextDoor['id'])}` }],
      },
    );
  }
  {
    const giver = at(meeting, { armies: [unit('Men-at-Arms')] });
    const comrade = at(nextDoor, { armies: [unit('Yeoman Longbows')] });
    stage(
      'a company handed to a comrade marching in that season',
      'companies',
      null,
      { giver, comrade },
      {
        [id(giver)]: [leave('all', id(comrade))],
        [id(comrade)]: [{ action: 'Move', target: `prov:${id(meeting['id'])}` }],
      },
    );
  }
  {
    const p = aProvince();
    const [giver, comrade] = [at(p, { armies: [unit('Men-at-Arms')] }), at(p, { vow: 'mercy' })];
    stage(
      'a company handed to a comrade sworn to the Vow of Mercy',
      'companies',
      null,
      { giver, comrade },
      { [id(giver)]: [leave('all', id(comrade))] },
    );
  }
  return { world: quietly(() => savedAndReported(g)), holdings };
}
/** The share of a province realm 0 has mapped once the turn has played the heroes' orders (theTurnPlaysThePhases), from
 *  none of it. */
function theShareTheTurnsPhasesMap(
  state: Obj,
  orders: Readonly<Record<string, readonly AnOrderInItsFields[]>>,
  mapped: unknown,
): { share: number; facts: Obj[] } {
  const from = copyOf(state);
  const inIt = (G: Obj) => objects(isObj(G['world']) ? G['world']['provinces'] : []).find((x) => x['id'] === mapped);
  Object.assign(inIt(from) ?? {}, { exploredBy: {}, explored: 0 });
  const { G, facts } = theTurnPlaysThePhases(from, orders);
  const by = inIt(G)?.['exploredBy'];
  const share = isObj(by) ? by['0'] : undefined;
  return { share: typeof share === 'number' ? share : 0, facts };
}
/** Two heroes of realm 0, of Explorer 4 and 1, exploring one province of its own in the same season: for each, what his
 *  Explore note counts as mapped before him, and what the turn has mapped as he acts (the quicker acts first). */
export function twoExploresOfOneSeasonAgainstTheTurn(c: Copies): { note: unknown; turn: number }[] {
  const { g, land, hero } = aWorldToStageIn();
  const p = land.find((x) => x['owner'] === 0) ?? land[0];
  if (!p) throw new Error('the staged world has no land for two Explores');
  Object.assign(p, { owner: 0, npcArmies: [], neutralDefenders: [], features: [], exploredBy: {}, explored: 0 });
  const heroes = [4, 1].map((explorer) => hero({ location: p['id'], skills: { explorer } }));
  p['characters'] = heroes.map((h) => h['id']);
  const { state, report } = quietly(() => savedAndReported(g));
  const explore = [{ action: 'Explore', target: '' }];
  const of = (list: readonly Obj[]) => Object.fromEntries(list.map((h) => [String(h['id']), explore]));
  const alone = (h: Obj) => theShareTheTurnsPhasesMap(state, of([h]), p['id']).share;
  // the order they act in, from the lines the turn writes of the two
  const { facts } = theShareTheTurnsPhasesMap(state, of(heroes), p['id']);
  const acted = [...new Set(facts.map((f) => f['heroName']))].filter((n) => heroes.some((h) => h['name'] === n));
  return heroes.map((h) => ({
    note: c.exploreQueuedOn(report, of(heroes), h['id'], 0, p['id']),
    turn: heroes
      .filter((o) => acted.indexOf(o['name']) < acted.indexOf(h['name']))
      .reduce((sum, o) => sum + alone(o), 0),
  }));
}
/** A Traveller's Cloak handed to a comrade beside the giver in the season the comrade marches out (the giver acts
 *  first): the share of the province he marches into the form counts his march as mapping, and the share the turn maps. */
export function aCloakHandedOverInTheSeasonHeMarchesAgainstTheTurn(c: Copies): { form: unknown; turn: number } {
  const { g, hero } = aWorldToStageIn();
  const map = isObj(g['world']) ? g['world'] : {};
  const provinces = objects(map['provinces']);
  const isLand = (p: Obj) => p['terrain'] !== 'sea';
  const [from, to] =
    provinces.filter(isLand).flatMap((p) =>
      getNeighborsP(
        { row: Number(p['row']), col: Number(p['col']) },
        Number(map['cols']),
        Number(map['rows']),
        provinces,
      )
        .map((q) => provinces.find((x) => x['id'] === q['id']) ?? {})
        .filter((q) => 'id' in q && isLand(q))
        .map((q) => [p, q] as const),
    )[0] ?? [];
  if (!from || !to) throw new Error('the staged world has no two land provinces next door');
  for (const p of [from, to]) Object.assign(p, { owner: 0, npcArmies: [], neutralDefenders: [], features: [] });
  const cloak = catalogue().find((it) => it['name'] === "Traveller's Cloak");
  if (!cloak) throw new Error("the catalogue has no Traveller's Cloak");
  const giver = hero({ location: from['id'], items: [{ ...copyOf(cloak), id: 64_000, equipped: true }] });
  const marcher = hero({ location: from['id'] });
  from['characters'] = [giver['id'], marcher['id']];
  const { state, report } = quietly(() => savedAndReported(g));
  const orders = {
    [String(giver['id'])]: [{ action: 'Send Item', target: '0', extra: String(marcher['id']) }],
    [String(marcher['id'])]: [{ action: 'Move', target: `prov:${String(to['id'])}` }],
  };
  const hisCard = objects(report['characters']).find((h) => h['id'] === marcher['id']);
  return {
    form: c.exploreMoveGainOn(report, orders, hisCard, 1, to['id']),
    turn: theShareTheTurnsPhasesMap(state, orders, to['id']).share,
  };
}
/** What the heroes of `holding` and its province's garrison hold in the state `G`: each item's name and whether it is
 *  worn, or each company. */
function whatTheyHoldIn(G: Obj, holding: AStagedHolding): WhatTheyHold {
  const heroes = new Map(objects(G['characters']).map((h) => [h['id'], h]));
  const out: WhatTheyHold = {};
  for (const [part, heroId] of Object.entries(holding.heroes)) {
    const h = heroes.get(heroId) ?? {};
    out[part] = holding.reads === 'items' ? objects(h['items']).map(anItemInAPack) : objects(h['armies']).map(aCompany);
  }
  if (holding.province != null) {
    const p = objects(isObj(G['world']) ? G['world']['provinces'] : []).find((x) => x['id'] === holding.province);
    out['the garrison'] = objects(p?.['garrisonArmies']).map(aCompany);
  }
  return out;
}
/** The phases a holding's orders fill. */
const phasesOf = (holding: AStagedHolding) => Math.max(...Object.values(holding.orders).map((list) => list.length));
/** An order of a hero, by phase, as the page's fields hold it (its extra: none, the empty field). */
interface AnOrderInItsFields {
  readonly action: string;
  readonly target: string;
  readonly extra?: string;
}
/** The state once the turn has played the phases of the orders (each hero's, by phase), one a phase, as its loop
 *  plays them (the four stages of each: its start, the heroes' intents and the reactions to them, their orders in two
 *  tiers around the Defend step, its end), on a copy of the state: its heroes' move pools set as the turn sets them
 *  first; and the facts of the lines it writes. */
function theTurnPlaysThePhases(
  state: Obj,
  orders: Readonly<Record<string, readonly AnOrderInItsFields[]>>,
): { G: Obj; facts: Obj[] } {
  const G = copyOf(state);
  G['turnOrders'] = Object.fromEntries(
    Object.entries(orders).map(([heroId, list]) => [
      heroId,
      list.map((o) => ({ action: o.action, target: o.target, extra: o.extra ?? '', desc: o.action })),
    ]),
  );
  const tc = asTheTestsReadTheContext(createTurnContext(G, [], Number(G['turn']) || 1));
  kcRng.seed(1);
  const phases = Math.max(0, ...Object.values(orders).map((list) => list.length));
  quietly(() => {
    for (const c of objects(G['characters']).filter((h) => h['player'] != null && h['alive']))
      setMovePool(tc as unknown as TurnContext, c as never);
    for (let ph = 0; ph < phases; ph++) {
      tc._currentPhase = ph;
      const startedAt = Object.fromEntries(
        objects(G['characters']).map((h) => [String(h['id']), h['location']]),
      ) as Parameters<typeof endPhaseSkillRisesFallenCommandersAndProvinceMemory>[2];
      const theStagesContext = tc as unknown as TurnContext;
      startPhaseHealingSnapshotsAndStalledBattles(theStagesContext, ph);
      const intents = buildPhaseIntents(theStagesContext, ph);
      pinAndReactToPhaseIntents(theStagesContext, ph, intents);
      resolvePhaseOrdersInTwoTiersAroundTheDefendStep(theStagesContext, ph, intents);
      endPhaseSkillRisesFallenCommandersAndProvinceMemory(theStagesContext, ph, startedAt);
    }
  });
  return { G, facts: tc.turnLog.map((l) => (isObj(l['fact']) ? l['fact'] : {})) };
}
/** The state once the turn has played the phases of the holding's orders (theTurnPlaysThePhases). */
function theTurnPlaysTheHolding(state: Obj, holding: AStagedHolding): Obj {
  return theTurnPlaysThePhases(state, holding.orders).G;
}
/** One staged holding compared: what the forecast says its heroes and its garrison hold once its orders are carried
 *  out, and what the turn leaves them; with its kind and what they held before. */
export interface HoldingComparison extends Comparison {
  readonly kind: AKindOfHolding;
  readonly before: WhatTheyHold;
}
/** What the order form says each staged holding's heroes and garrison will hold after their orders (predictedItems,
 *  projectedLedArmies, projectedGarrison, as the phase after them begins), against what the turn leaves them. */
export function whatAHeroHoldsAgainstTheTurn(c: TheForecasts): HoldingComparison[] {
  const { world, holdings } = holdingWorld();
  return holdings.map((holding) => {
    const upTo = phasesOf(holding);
    const forecast: WhatTheyHold = {};
    for (const [part, heroId] of Object.entries(holding.heroes)) {
      const held =
        holding.reads === 'items'
          ? c.predictedItemsOn(world.report, holding.orders, heroId, upTo)
          : c.projectedLedArmiesOn(world.report, holding.orders, heroId, upTo);
      forecast[part] = (Array.isArray(held) ? held : []).map((x) =>
        holding.reads === 'items' ? String(x) : aCompany(x),
      );
    }
    if (holding.province != null) {
      const held = c.projectedGarrisonOn(world.report, holding.orders, holding.province, upTo);
      forecast['the garrison'] = (Array.isArray(held) ? held : []).map(aCompany);
    }
    return {
      ...compare([holding.kind, holding.orders], forecast, {
        answer: whatTheyHoldIn(theTurnPlaysTheHolding(world.state, holding), holding),
        changed: false,
      }),
      kind: holding.kind,
      before: whatTheyHoldIn(world.state, holding),
    };
  });
}
/** The companies the Pick Up field offers the hero who takes up a company as a comrade leaves it, in the same phase
 *  (projectedGarrison with the leaves of its own phase), and those the turn gives him. */
export function thePickUpFieldAsAComradeLeavesAgainstTheTurn(c: TheForecasts): { field: string[]; turn: string[] } {
  const { world, holdings } = holdingWorld();
  const holding = holdings.find((h) => h.kind === 'a company taken up as a comrade leaves it, in the same phase');
  if (!holding) throw new Error('no staged holding of a company taken up as a comrade leaves it');
  const field = c.thePickUpFieldsGarrisonOn(world.report, holding.orders, holding.province, 0, holding.heroes['taker']);
  return {
    field: (Array.isArray(field) ? field : []).map(aCompany),
    turn: whatTheyHoldIn(theTurnPlaysTheHolding(world.state, holding), holding)['taker'] ?? [],
  };
}
/** The companies the Move note counts in the column of a comrade handed or mustered companies in the phase he would
 *  march (projectedMoveHost's gains of the same phase: R-129), by their names, and those the turn gives him;
 *  on the staged holdings of a comrade a hand-over or a Recruit names. */
export function theMoveNoteOfAComradeHandedCompaniesAgainstTheTurn(
  c: TheForecasts,
): { kind: AKindOfHolding; note: string[]; turn: string[] }[] {
  const { world, holdings } = holdingWorld();
  return holdings
    .filter((h) =>
      (
        [
          'risen dead handed to a comrade',
          'a beast handed to a comrade at his beast command',
          "companies recruited under a comrade's banner",
          'a beast recruited under the banner of a comrade at his beast command',
          'a chain of company hand-overs in one phase',
        ] as readonly string[]
      ).includes(h.kind),
    )
    .map((holding) => {
      // (the comrade handed or mustered companies; in a chain of hand-overs, the last, handed what was handed on)
      const heroId = holding.heroes['comrade'] ?? holding.heroes['last'];
      const note = c.theMoveNotesColumnOn(world.report, holding.orders, heroId, 0);
      const G = theTurnPlaysTheHolding(world.state, holding);
      const comrade = objects(G['characters']).find((h) => h['id'] === heroId);
      return {
        kind: holding.kind,
        note: (Array.isArray(note) ? note : []).map(String),
        turn: objects(comrade?.['armies']).map((a) => String(a['unitName'])),
      };
    });
}
/** The Send Item field of the hero who sends "all" with a Mithril suit in his pack (R-129): each item it
 *  lists, by its place in his pack, and the items it lets him tick; and the items the turn hands over (what his comrade
 *  holds once the turn has played the order). */
export function theSendItemFieldWithAMithrilSuitAgainstTheTurn(c: Copies): {
  listed: string[];
  ticked: string[];
  turn: string[];
} {
  const { world, holdings } = holdingWorld();
  const holding = holdings.find((h) => h.kind === 'Mithril Armour sent with "all"');
  if (!holding) throw new Error('no staged holding of a Mithril suit sent with "all"');
  const card = objects(world.report['characters']).find((h) => h['id'] === holding.heroes['giver']);
  if (!card) throw new Error("the staged report has no giver's card");
  const theName = (it: Obj) => String(it['name']);
  const pack = objects(card['items']).map(theName);
  const [order] = holding.orders[String(holding.heroes['giver'])] ?? [];
  if (!order) throw new Error("the staged holding has no giver's order");
  const handed = objects(theTurnPlaysTheHolding(world.state, holding)['characters']).find(
    (h) => h['id'] === holding.heroes['comrade'],
  );
  const field = String(c.theTargetFieldOn(world.report, holding.orders, card, 0, order));
  // each item's box: its value is its place in his pack ("all" is the box above them), a box he can't tick disabled
  const boxes = [...field.matchAll(/<input type="checkbox" value="(\d+)"([^>]*)>/g)].map((m) => ({
    item: pack[Number(m[1])] ?? `(no item ${String(m[1])})`,
    disabled: /\bdisabled\b/.test(m[2] ?? ''),
  }));
  return {
    listed: boxes.map((b) => b.item),
    ticked: boxes.filter((b) => !b.disabled).map((b) => b.item),
    turn: objects(handed?.['items']).map(theName),
  };
}
/** The Send Item field of the staged giver of a Mithril suit, his order's items ticked as `target` writes them
 *  ('' for none, '0' for the suit by its place, 'all'): whether the suit's box is disabled, and whether it is ticked. */
export function theSendItemFieldsMithrilBoxOn(c: Copies, target: string): { disabled: boolean; checked: boolean } {
  const { world, holdings } = holdingWorld();
  const holding = holdings.find((h) => h.kind === 'Mithril Armour sent with "all"');
  if (!holding) throw new Error('no staged holding of a Mithril suit sent with "all"');
  const card = objects(world.report['characters']).find((h) => h['id'] === holding.heroes['giver']);
  if (!card) throw new Error("the staged report has no giver's card");
  const place = objects(card['items']).findIndex((it) => it['name'] === 'Mithril Armour');
  const [order] = holding.orders[String(holding.heroes['giver'])] ?? [];
  if (!order || place < 0) throw new Error("the staged holding has no giver's order or suit");
  const field = String(c.theTargetFieldOn(world.report, holding.orders, card, 0, { ...order, target }));
  const box = [...field.matchAll(/<input type="checkbox" value="(\d+)"([^>]*)>/g)].find((m) => Number(m[1]) === place);
  if (!box) throw new Error("the Send Item field lists no box for the suit's place");
  return { disabled: /\bdisabled\b/.test(box[2] ?? ''), checked: /\bchecked\b/.test(box[2] ?? '') };
}
/** What the army card's sea note tells the player, in the engine's words (getSeaCapability's answers): 'all' (every
 *  unit sails or flies on its own), 'sea' (the column can put to sea: its hulls carry it, or its flyers lift it and
 *  the card shows no note), 'land' (it needs more fleet units). */
function seaNoteVerdict(note: unknown): string {
  const words = String(note);
  if (words === '') return 'sea';
  if (words.includes('every unit sails or flies on its own')) return 'all';
  if (words.includes('can put to sea')) return 'sea';
  if (words.includes('more fleet unit')) return 'land';
  return `(a note the check doesn't know: ${words})`;
}
/** One sea case compared, and the hero's trained Naval (at 8 or more, his mastery doubles a hull). */
export interface SeaNoteComparison extends Comparison {
  readonly naval: number;
}
/** The army card's sea-transport note, read by its statements, against getSeaCapability, on every column of the
 *  realm's heroes. */
export function armyCardSeaNoteAgainstTheEngine(c: Copies, s: Samples): SeaNoteComparison[] {
  return withState(s.heroes)
    .filter((h) => objects(h.report['armies']).length > 0)
    .map((h) => {
      const armies = objects(h.state['armies']);
      return {
        ...compare(
          [objects(h.report['armies']).map((a) => a['type']), skillOf(h.state, 'naval')],
          seaNoteVerdict(c.armyCardSeaNote(h.report['armies'], h.report)),
          engineOn(getSeaCapability, [armies, h.state]),
        ),
        naval: skillOf(h.state, 'naval'),
      };
    });
}
/** Staged columns of humanoid flyers beside too few hulls (R-135), which no matrix game leads: the
 *  card's verdict for each, at a trained Naval of 0 and of 8, against getSeaCapability's on the same column and hero. */
const THE_STAGED_SEA_COLUMNS: Readonly<Record<string, readonly string[]>> = {
  'Eagle Riders, a Galleon Fleet and four Men-at-Arms': [
    'Eagle Riders',
    'Galleon Fleet',
    ...Array<string>(4).fill('Men-at-Arms'),
  ],
  'Eagle Riders, a Galleon Fleet and two Knights': [
    'Eagle Riders',
    'Galleon Fleet',
    'Household Knights',
    'Household Knights',
  ],
  'Eagle Riders, a Galleon Fleet, a Knight and three levies': [
    'Eagle Riders',
    'Galleon Fleet',
    'Household Knights',
    ...Array<string>(3).fill('Shieldwall Levies'),
  ],
  'a Galleon Fleet and two levies': ['Galleon Fleet', 'Shieldwall Levies', 'Shieldwall Levies'],
  'a Galleon Fleet and four levies': ['Galleon Fleet', ...Array<string>(4).fill('Shieldwall Levies')],
  'two Eagle Riders, a Galleon Fleet and five levies': [
    'Eagle Riders',
    'Eagle Riders',
    'Galleon Fleet',
    ...Array<string>(5).fill('Shieldwall Levies'),
  ],
};
/** A staged hero of trained Naval `naval` leading `column` (no sea pace, so the card shows no airborne note). */
export function aStagedHeroLeading(column: readonly string[], naval: number): Record<string, unknown> {
  const armies = column.map((type) => ({ type, quality: 'Average' }));
  return { skills: { naval }, armies, effectiveSeaSpeed: 0 };
}
/** The army card's sea note on each staged column, at Naval 0 and 8, against getSeaCapability. */
export function armyCardSeaNoteOnStagedColumns(c: Copies): SeaNoteComparison[] {
  return Object.entries(THE_STAGED_SEA_COLUMNS).flatMap(([name, column]) =>
    [0, 8].map((naval) => {
      const hero = aStagedHeroLeading(column, naval);
      return {
        ...compare(
          [name, naval],
          seaNoteVerdict(c.armyCardSeaNote(hero['armies'], hero)),
          engineOn(getSeaCapability, [structuredClone(hero['armies']), structuredClone(hero)]),
        ),
        naval,
      };
    }),
  );
}

// ── The army card's upkeep (R-135) ────
/** The columns the army card's upkeep cases stage, each led by a hero of realm 0 in a world of its own: beasts under a
 *  Druid 6 leader or a Druidic Wonder (half wages, as Early Winter charges them), those whose wage no Druid halves,
 *  Shield of the Realm's half, and the Host-Leader's cut after Supply Depots' (R-446: the report's wage of each company). */
export const THE_ARMY_CARDS_UPKEEP_COLUMNS = [
  'two Thunderbirds under a Druid 6 hero',
  'two Thunderbirds under a Druid 5 hero',
  'two Thunderbirds under a Druid 5 hero of a realm whose Druidic Wonder stands',
  'a Unicorn Herd under a Druid 6 hero',
  'two Men-at-Arms under a Druid 6 hero',
  'skeletal Thunderbirds under a Druid 6 hero',
  'summoned Thunderbirds under a Druid 6 hero',
  'Thunderbirds of the Wild Hunt under a Druid 6 hero',
  'two Men-at-Arms under a hero of a Good realm in a province it holds',
  'two Thunderbirds under a Druid 6 hero of a Good realm in a province it holds',
  'two Men-at-Arms under a hero of a Good realm in a province another realm holds',
  'a skeleton and Men-at-Arms under the Host-Leader of a realm with Supply Depots',
] as const;
export type AnUpkeepColumn = (typeof THE_ARMY_CARDS_UPKEEP_COLUMNS)[number];
/** One staged column compared: the card's upkeep, and what the column adds to the wages Early Winter charges. */
export interface AnUpkeepComparison extends Comparison {
  readonly column: AnUpkeepColumn;
}
/** The army card's upkeep (armyCardUpkeep, on the hero as realm 0's report shows him) against the turn: the wages Early
 *  Winter charges realm 0 with the hero leading the column, less those with him leading none. */
export function theArmyCardsUpkeepAgainstTheTurn(c: Copies): AnUpkeepComparison[] {
  const { g, land, at } = aWorldForTheOrders();
  const p = land[0];
  if (!p) throw new Error('the staged world has no land for the upkeep cases');
  let unitN = 0;
  const unit = (type: string, fields: Obj = {}): Obj => ({
    type,
    quality: 'Average',
    race: 'Human',
    unitName: `Upkeep Company ${String(unitN++)}`,
    ...fields,
  });
  const twoBirds = () => [unit('Thunderbirds'), unit('Thunderbirds')];
  const wonder = (G: Obj) => {
    const r = realmZeroIn(G);
    r['alignment'] = 'Druidic';
    r['discoveries'] = [{ id: 'gd' }];
    delete r['gdProvinceId'];
  };
  // Shield of the Realm: a Good realm's companies on its own ground pay half, the Druid's half before it; a
  // province another realm holds, for the column abroad. The other columns are staged in a Neutral realm, whose creed
  // cuts no wage (the staged world's realm 0 is Good), so each shows its own rule alone.
  const good = (G: Obj) => {
    realmZeroIn(G)['alignment'] = 'Good';
  };
  const neutral = (G: Obj) => {
    realmZeroIn(G)['alignment'] = 'Neutral';
  };
  const abroad = objects(isObj(g['world']) ? g['world']['provinces'] : []).find(
    (q) => q['terrain'] !== 'sea' && q['owner'] != null && q['owner'] !== 0,
  );
  if (!abroad) throw new Error('the staged world has no province another realm holds');
  // The Host-Leader (R-172) with Supply Depots (sd55): the titles public, the hero the only one of the world leading
  // companies (so he holds the title: the most companies led) and no garrison drawing on the depots' room before his
  // column; the title's holder worked out once he leads them, as the turn does before its first phase
  const theHostLeaderWithSupplyDepots = (G: Obj) => {
    neutral(G);
    G['turn'] = Math.max(Number(G['turn']) || 1, TITLES_PUBLIC_FROM_TURN);
    realmZeroIn(G)['discoveries'] = [aDiscovery('sd55')];
    for (const h of objects(G['characters'])) h['armies'] = [];
    for (const q of objects(isObj(G['world']) ? G['world']['provinces'] : [])) q['garrisonArmies'] = [];
  };
  const staged: Record<
    AnUpkeepColumn,
    { druid: number; armies: Obj[]; edit?: (G: Obj) => void; at?: Obj; titles?: boolean }
  > = {
    'two Thunderbirds under a Druid 6 hero': { druid: 6, armies: twoBirds() },
    'two Thunderbirds under a Druid 5 hero': { druid: 5, armies: twoBirds() },
    'two Thunderbirds under a Druid 5 hero of a realm whose Druidic Wonder stands': {
      druid: 5,
      armies: twoBirds(),
      edit: wonder,
    },
    'a Unicorn Herd under a Druid 6 hero': { druid: 6, armies: [unit('Unicorn Herd')] },
    'two Men-at-Arms under a Druid 6 hero': { druid: 6, armies: [unit('Men-at-Arms'), unit('Men-at-Arms')] },
    'skeletal Thunderbirds under a Druid 6 hero': { druid: 6, armies: [unit('Thunderbirds', { _isSkeletal: true })] },
    'summoned Thunderbirds under a Druid 6 hero': { druid: 6, armies: [unit('Thunderbirds', { _temporary: true })] },
    'Thunderbirds of the Wild Hunt under a Druid 6 hero': {
      druid: 6,
      armies: [unit('Thunderbirds', { _wildHuntUntilTurn: 3 })],
    },
    'two Men-at-Arms under a hero of a Good realm in a province it holds': {
      druid: 0,
      armies: [unit('Men-at-Arms'), unit('Men-at-Arms')],
      edit: good,
    },
    'two Thunderbirds under a Druid 6 hero of a Good realm in a province it holds': {
      druid: 6,
      armies: twoBirds(),
      edit: good,
    },
    'two Men-at-Arms under a hero of a Good realm in a province another realm holds': {
      druid: 0,
      armies: [unit('Men-at-Arms'), unit('Men-at-Arms')],
      edit: good,
      at: abroad,
    },
    'a skeleton and Men-at-Arms under the Host-Leader of a realm with Supply Depots': {
      druid: 0,
      armies: [unit('Men-at-Arms', { _isSkeletal: true }), unit('Men-at-Arms')],
      edit: theHostLeaderWithSupplyDepots,
      titles: true,
    },
  };
  return THE_ARMY_CARDS_UPKEEP_COLUMNS.map((column) => {
    const s = staged[column];
    const hero = at(s.at ?? p, { skills: { druid: s.druid } });
    const leading = (armies: Obj[]) => (G: Obj) => {
      (s.edit ?? neutral)(G);
      heroIn(G, hero)['armies'] = copyOf(armies);
      if (s.titles) G['_minorHolders'] = computeMinorTitles(G);
    };
    const world = editedAndReported(g, leading(s.armies));
    const withNone = editedAndReported(g, leading([]));
    const shown = objects(world.report['characters']).find((h) => h['id'] === hero['id']);
    if (!shown) throw new Error(`realm 0's report shows no hero ${String(hero['id'])}`);
    if (s.titles && !objects(shown['minorHeld']).some((t) => t['key'] === 'hostleader'))
      throw new Error('the staged hero does not hold the Host-Leader (staging)');
    const turn = theWagesEarlyWinterCharges(world.state) - theWagesEarlyWinterCharges(withNone.state);
    return {
      ...compare(column, c.armyCardUpkeep(shown['armies'], shown, world.report), { answer: turn, changed: false }),
      column,
    };
  });
}

// ── The army card's strength (R-135) ────
/** The columns the army card's strength cases stage, each led by a hero of realm 0 in a world of its own: a lift or a
 *  step armStr takes before the ground and the foe (Druid 8, Necromancy 6, his items, the realm's discoveries), and a
 *  Druid shortfall with none of them. */
export const THE_ARMY_CARDS_STRENGTH_COLUMNS = [
  'Thunderbirds under a Druid 8 hero',
  'Thunderbirds under a Druid 3 hero',
  'skeletal Men-at-Arms under a Necromancy 6 hero',
  'Free Lances under a hero with a Golden Spur and a Battle Standard',
  'Men-at-Arms under a hero of a realm with War Drums',
  'Men-at-Arms under a hero of a Divine realm with the Chalice of Dawn',
  "Free Lances under the king of a realm whose discovery lifts its king's cavalry",
] as const;
export type AStrengthColumn = (typeof THE_ARMY_CARDS_STRENGTH_COLUMNS)[number];
/** One unit of a staged column compared: the card's "str" figure, and armStr's with no ground and no battle. */
export interface AStrengthComparison extends Comparison {
  readonly column: AStrengthColumn;
}
/** The army card's strength of each unit (armyCardUnitStrength, on the hero as realm 0's report shows him) against the
 *  turn's (armStr, on the ground of no terrain, with nothing of the battle around it). */
export function theArmyCardsStrengthAgainstTheTurn(c: Copies): AStrengthComparison[] {
  const { g, king, land, at } = aWorldForTheOrders();
  const p = land[0];
  if (!p) throw new Error('the staged world has no land for the strength cases');
  let unitN = 0;
  const unit = (type: string, fields: Obj = {}): Obj => ({
    type,
    quality: 'Average',
    race: 'Human',
    unitName: `Strength Company ${String(unitN++)}`,
    ...fields,
  });
  // (a beast is of no race: its kin can't lift it)
  const beast = (type: string): Obj => {
    const b = unit(type);
    delete b['race'];
    return b;
  };
  const item = (name: string): Obj => {
    const it = catalogue().find((x) => x['name'] === name);
    if (!it) throw new Error(`the items have no ${name}`);
    return { ...copyOf(it), equipped: true };
  };
  const staged: Record<
    AStrengthColumn,
    { skills: Obj; armies: Obj[]; items?: Obj[]; edit?: (G: Obj) => void; theKing?: true }
  > = {
    'Thunderbirds under a Druid 8 hero': { skills: { druid: 8 }, armies: [beast('Thunderbirds')] },
    'Thunderbirds under a Druid 3 hero': { skills: { druid: 3 }, armies: [beast('Thunderbirds')] },
    'skeletal Men-at-Arms under a Necromancy 6 hero': {
      skills: { necromancy: 6 },
      armies: [unit('Men-at-Arms', { _isSkeletal: true })],
    },
    'Free Lances under a hero with a Golden Spur and a Battle Standard': {
      skills: {},
      armies: [unit('Free Lances'), unit('Men-at-Arms')],
      items: [item('Golden Spur'), item('Battle Standard')],
    },
    'Men-at-Arms under a hero of a realm with War Drums': {
      skills: {},
      armies: [unit('Men-at-Arms')],
      edit: (G) => {
        const r = realmZeroIn(G);
        r['discoveries'] = [...objects(r['discoveries']), aDiscovery('sd02')];
      },
    },
    'Men-at-Arms under a hero of a Divine realm with the Chalice of Dawn': {
      skills: {},
      armies: [unit('Men-at-Arms')],
      items: [item('Chalice of Dawn')],
      edit: (G) => {
        realmZeroIn(G)['alignment'] = 'Divine';
      },
    },
    "Free Lances under the king of a realm whose discovery lifts its king's cavalry": {
      skills: {},
      armies: [unit('Free Lances')],
      theKing: true,
      edit: (G) => {
        const r = realmZeroIn(G);
        r['discoveries'] = [...objects(r['discoveries']), aDiscovery('rh10')];
      },
    },
  };
  return THE_ARMY_CARDS_STRENGTH_COLUMNS.flatMap((column) => {
    const s = staged[column];
    const hero = s.theKing ? king : at(p, { skills: s.skills, items: s.items ?? [] });
    const world = editedAndReported(g, (G) => {
      s.edit?.(G);
      heroIn(G, hero)['armies'] = copyOf(s.armies);
    });
    const G = copyOf(world.state);
    G['_titleHolders'] = {};
    G['_minorHolders'] = {};
    const tc = createTurnContext(G, [], Number(G['turn']) || 1);
    const h = heroIn(G, hero);
    const alignment = String(realmZeroIn(G)['alignment']);
    // (the staged world's hero and unit, given the types armStr takes, by assertion as armyCardKinAgainstTheBattle's;
    // each on a copy of the hero, whose items armStr's activeItems tidies)
    const battle = (x: Obj, u: Obj) => ({
      answer: armStr(
        tc as unknown as TurnContext,
        u as ArmyInABattle,
        copyOf(x) as HeroInABattle,
        alignment,
        null,
        null,
      ),
      changed: false,
    });
    const shown = objects(world.report['characters']).find((x) => x['id'] === hero['id']);
    if (!shown) throw new Error(`realm 0's report shows no hero ${String(hero['id'])}`);
    const states = objects(h['armies']);
    return objects(shown['armies']).map((u, i) => ({
      ...compare([column, u['type']], c.armyCardUnitStrength(u, shown, world.report), battle(h, states[i] ?? {})),
      column,
    }));
  });
}

// ── The order form's Cast Spell tables and checks, and the army card's kin and feud ────
// The truth, as above: the form's copy on what the realm's report holds, against the content's spells (SPELL_DEFS_P)
// or the engine's function on the state. The Warlock's extra cast agrees by R-123, the army card's kin and feud by
// R-122, a Grand Cathedral's free Bless Province by R-124.

/** A spell as the content's table (SPELL_DEFS_P) writes what the order form reads of it. */
interface ASpellAsTheFormReadsIt {
  readonly school: string;
  readonly target?: string;
  readonly encounter?: boolean;
  readonly phase?: boolean;
  readonly reqLevel?: number;
}
const THE_SPELLS: [string, ASpellAsTheFormReadsIt][] = Object.entries(
  SPELL_DEFS_P as Record<string, ASpellAsTheFormReadsIt>,
);
/** The spells the content's table writes as `keep` says, in its order. */
const spellsThat = (keep: (d: ASpellAsTheFormReadsIt) => boolean | undefined) =>
  THE_SPELLS.filter(([, d]) => keep(d)).map(([name]) => name);
/** The spells named, by school, each school in the order its first spell comes, its spells in the table's order. */
function bySchool(names: readonly string[]): Record<string, string[]> {
  const schools: Record<string, string[]> = {};
  for (const name of names) {
    const school = THE_SPELLS.find(([n]) => n === name)?.[1].school ?? '(no school)';
    (schools[school] ??= []).push(name);
  }
  return schools;
}

/** How a table is compared: in its order (a list the form shows in its order), as a map (each key's value, whatever the
 *  keys' order), as a set (the form only asks whether a spell is in it), or by school as sets (each school in its order,
 *  its spells whatever their order). */
type HowATableIsCompared = 'in order' | 'as a map' | 'as a set' | 'by school, as sets';
const HOW_EACH_TABLE_IS_COMPARED: Record<keyof TheOrderFormsSpellTables, HowATableIsCompared> = {
  SPELLS_BY_SCHOOL: 'in order',
  SPELL_TO_SCHOOL: 'as a map',
  SPELL_REQ_LEVEL: 'as a map',
  PHASE_SPELLS: 'in order',
  _hsPhase: 'in order',
  ENCOUNTER_VALID: 'by school, as sets',
  NEEDS_PROV: 'as a set',
  NEEDS_CHAR: 'as a set',
};
/** A table as it is compared (`how`): the keys of a map sorted, a set's spells sorted, each school's spells sorted. */
function asCompared(how: HowATableIsCompared, table: unknown): unknown {
  const sorted = (x: unknown) => (Array.isArray(x) ? x.map(String).sort() : x);
  if (how === 'in order' || !isObj(table)) return how === 'as a set' ? sorted(table) : table;
  if (how === 'as a map') return Object.fromEntries(Object.entries(table).sort(([a], [b]) => (a < b ? -1 : 1)));
  return Object.fromEntries(Object.entries(table).map(([school, spells]) => [school, sorted(spells)]));
}
/** The tables the content's spells (SPELL_DEFS_P) make of the order form's eight: every spell by school, each spell's
 *  school, the mastery spells' levels, the action spells, those offered a hero of unseen levels (an action spell with
 *  no mastery level), the combat spells by school, and the action spells aimed at a province and at a hero. */
export function theContentsSpellTables(): TheOrderFormsSpellTables {
  const everySpellBySchool = bySchool(spellsThat(() => true));
  return {
    SPELLS_BY_SCHOOL: everySpellBySchool,
    SPELL_TO_SCHOOL: Object.fromEntries(
      Object.entries(everySpellBySchool).flatMap(([school, spells]) => spells.map((name) => [name, school])),
    ),
    SPELL_REQ_LEVEL: Object.fromEntries(THE_SPELLS.flatMap(([name, d]) => (d.reqLevel ? [[name, d.reqLevel]] : []))),
    PHASE_SPELLS: spellsThat((d) => d.phase),
    _hsPhase: spellsThat((d) => d.phase && !d.reqLevel),
    ENCOUNTER_VALID: bySchool(spellsThat((d) => d.encounter)),
    NEEDS_PROV: spellsThat((d) => d.phase && d.target === 'province'),
    NEEDS_CHAR: spellsThat((d) => d.phase && d.target === 'character'),
  };
}
/** Each of the order form's eight Cast Spell tables, against the table the content's spells make of it, each compared
 *  as HOW_EACH_TABLE_IS_COMPARED says. */
export function theFormsSpellTablesAgainstTheContent(form: TheOrderFormsSpells): Comparison[] {
  const content = theContentsSpellTables();
  return Object.entries(HOW_EACH_TABLE_IS_COMPARED).map(([name, how]) => {
    const table = name as keyof TheOrderFormsSpellTables;
    return compare(`${table} (${how})`, asCompared(how, form.tables[table]), {
      answer: asCompared(how, content[table]),
      changed: false,
    });
  });
}

/** Where a spell's target field looks for the hero it is aimed at: in the caster's province only, anywhere, or at no
 *  hero (a spell aimed at a province, or at none). */
export type WhereTheFormLooks = "the caster's province" | 'anywhere' | 'no hero';
/** The report staged for the target field: realm 0's caster in province 100 with a hero of his realm there and one in
 *  province 200; and in each of the two provinces, a lone hero of realm 1, one of realm 1 leading armies, a lone
 *  wanderer, and the body of a fallen hero of realm 0 (every one of them seen, and every one a mark some spell may
 *  take). */
function aReportToAimSpellsIn(): {
  report: Obj;
  caster: Obj;
  whereEachStands: Map<string, number>;
  nameOfEach: Map<string, string>;
} {
  const HERE = 100;
  const caster: Obj = { id: 1, name: 'Ysolde Fen', player: 0, locationId: HERE, alive: true, skills: {} };
  const own: Obj[] = [caster];
  const others: Obj[] = [];
  const bodies: Obj[] = [];
  let id = 2;
  for (const where of [HERE, 200]) {
    const at = { locationId: where, locationName: `Province ${String(where)}`, alive: true };
    own.push({ ...at, id: id++, name: `Ally ${String(where)}`, player: 0, skills: {} });
    others.push({ ...at, id: id++, name: `Lone ${String(where)}`, player: 1, armies: 0, isKing: false });
    others.push({ ...at, id: id++, name: `Leader ${String(where)}`, player: 1, armies: 3, leadsArmies: true });
    others.push({ ...at, id: id++, name: `Wanderer ${String(where)}`, player: null, isWandering: true, armies: 0 });
    bodies.push({ id: id++, name: `Fallen ${String(where)}`, locationId: where, raisable: true, wasOwnHero: true });
  }
  const report: Obj = {
    characters: own,
    visibleChars: others,
    everSeenChars: others,
    knownDeadHeroes: bodies,
    allKingdoms: [
      { index: 0, name: 'Realm0' },
      { index: 1, name: 'Realm1' },
    ],
  };
  const whereEachStands = new Map(
    [...own, ...others, ...bodies].map((x) => [String(x['id']), Number(x['locationId'])]),
  );
  const nameOfEach = new Map([...own, ...others, ...bodies].map((x) => [String(x['id']), String(x['name'])]));
  return { report: deepFreeze(report), caster, whereEachStands, nameOfEach };
}
/** For each spell aimed at a hero (the content's), the heroes and bodies its target field offers on the staged report,
 *  by their names, in the field's order (the caster himself among them where the field offers him). The
 *  field's lists that look in the caster's province ask the engine's mark check, so this pins what they offer. */
export function theHeroesEachSpellAimedAtAHeroOffers(form: TheOrderFormsSpells): Record<string, string[]> {
  const { report, caster, nameOfEach } = aReportToAimSpellsIn();
  return Object.fromEntries(
    theContentsSpellTables().NEEDS_CHAR.map((spell) => [
      spell,
      [...form.targetField(report, caster, spell).matchAll(/<option value="([^"]*)"/g)].flatMap((m) => {
        const name = nameOfEach.get(m[1] ?? '');
        return name === undefined ? [] : [name];
      }),
    ]),
  );
}
/** One spell's target field: where the form looks for its mark, against whether the engine's Cast Spell order holds
 *  that its mark must stand in the caster's province (the spells' registry's "a spell's mark must stand in the
 *  province", the check the order makes before the cast roll). */
export interface WhereTheMarkStandsComparison extends Comparison {
  readonly where: WhereTheFormLooks;
  /** The heroes the field offers but the caster himself, by their ids. */
  readonly othersOffered: string[];
}
/** For every spell of the content's table, the form's target field on the staged report (the heroes it offers, by the
 *  province each stands in) against the engine's check that its mark must stand in the caster's province. */
export function theFormsTargetsAgainstTheMarkCheck(form: TheOrderFormsSpells): WhereTheMarkStandsComparison[] {
  const { report, caster, whereEachStands } = aReportToAimSpellsIn();
  const here = caster['locationId'];
  return THE_SPELLS.map(([spell]) => {
    const offered = [...form.targetField(report, caster, spell).matchAll(/<option value="([^"]*)"/g)]
      .map((m) => m[1] ?? '')
      .filter((v) => whereEachStands.has(v));
    const where: WhereTheFormLooks = !offered.length
      ? 'no hero'
      : offered.every((v) => whereEachStands.get(v) === here)
        ? "the caster's province"
        : 'anywhere';
    return {
      ...compare(spell, where === "the caster's province", {
        answer: theMarkOfThisSpellMustStandInTheProvince(spell),
        changed: false,
      }),
      where,
      othersOffered: offered.filter((v) => v !== String(caster['id'])),
    };
  });
}

/** One cast compared: whether the form greys the spell out at its school's casting limit, and whether the engine's
 *  Cast Spell order blocks it there; with the engine's answer for the same cast in a realm without the Grand Cathedral
 *  (by the same hero, with or without the Warlock's title), and with neither. */
export interface CastingLimitComparison extends Comparison {
  readonly cathedral: boolean;
  readonly warlock: boolean;
  readonly engineWithoutTheWonder: unknown;
  readonly engineWithNeither: unknown;
  /** The engine's answer with neither, on the casts as the two rules leave them: under a Grand Cathedral a Bless
   *  Province is never blocked and an earlier one is not counted; for the Warlock, in his best school, one earlier cast
   *  of it is not counted (his limit one higher). */
  readonly engineAsTheTwoRulesSay: unknown;
}
/** The spells each cast and earlier cast is made of: a White spell, the White spell a Grand Cathedral frees, and a
 *  Psychic spell. */
const SPELLS_CAST = ['Holy Symbol', 'Bless Province', 'Oratory'] as const;
/** A spell's school, as the content's table writes it. */
const schoolOf = (spell: string) => THE_SPELLS.find(([n]) => n === spell)?.[1].school ?? '(no school)';
/** Every list of earlier casts of SPELLS_CAST, from none to three (the phases before the cast's). */
function earlierCasts(): string[][] {
  const lists: string[][] = [[]];
  for (let n = 1; n <= 3; n++)
    for (const list of lists.filter((l) => l.length === n - 1)) for (const s of SPELLS_CAST) lists.push([...list, s]);
  return lists;
}
/** Whether the engine's Cast Spell order (resolveCastSpellOrder, called as processOrder calls it) blocks the cast at
 *  its school's casting limit: the hero `c` (a copy, so a cast that lands and teaches him changes no other case) casts
 *  `spell` in the phase after `earlier`, his realm's orders for those phases. */
function theOrderBlocks(G: Obj, c: Obj, earlier: readonly string[], spell: string): boolean {
  const extraOf = (s: string) =>
    s === 'Bless Province' ? String(c['location']) : s === 'Oratory' ? String(c['id']) : '';
  const order = (s: string): Obj => ({ action: 'Cast Spell', target: s, extra: extraOf(s) });
  const ph = earlier.length;
  const cast = order(spell);
  G['turnOrders'] = { [String(c['id'])]: [...earlier.map(order), cast] };
  const tc = asTheTestsReadTheContext(createTurnContext(G, [], Number(G['turn']) || 1));
  tc._currentPhase = ph;
  tc._logCtx = { charId: c['id'], phase: ph };
  const prov = objects(isObj(G['world']) ? G['world']['provinces'] : []).find((p) => p['id'] === c['location']);
  const realm = objects(G['players'])[Number(c['player'])];
  quietly(() => {
    // (the staged world's hero, his order, his province and his realm, given the types the order takes, by assertion
    // as the staged worlds give the saved state's: the turn's context is made by the engine's own createTurnContext)
    resolveCastSpellOrder(
      tc as unknown as TurnContext,
      copyOf(c) as never,
      cast as never,
      ph,
      spell,
      extraOf(spell),
      prov as never,
      realm as never,
      null,
    );
  });
  return tc.turnLog.some((l) => isObj(l['fact']) && l['fact']['kind'] === "a school's casting limit blocks a spell");
}
/** The Warlock's minor title in a staged world at the turn the titles go public, where one hero of realm 0 has trained
 *  a magic school highest: the title as the report writes it in his `minorHeld` (what the order form reads), the hero
 *  the report names holding it, the hero the turn counts as its holder (computeMinorTitles, as the turn works out
 *  `_minorHolders` before its first phase), and the mage (his id). */
export function theWarlocksTitle(): {
  asTheReportWritesIt: Obj;
  theHeroesTheReportNames: unknown[];
  theHeroTheTurnCounts: unknown;
  theMage: unknown;
} {
  const { g, hero } = aWorldToStageIn();
  g['turn'] = TITLES_PUBLIC_FROM_TURN;
  const mage = hero({ skills: { elemental: 9, white: 2 } });
  const { state, report } = quietly(() => savedAndReported(g));
  const held = (h: Obj) => objects(h['minorHeld']).filter((t) => t['key'] === 'warlock');
  const named = objects(report['characters']).filter((h) => held(h).length > 0);
  const asTheReportWritesIt = named.flatMap(held)[0];
  if (!asTheReportWritesIt) throw new Error('the staged report names no Warlock');
  const holders: unknown = computeMinorTitles(state);
  const warlock = isObj(holders) ? holders['warlock'] : null;
  return {
    asTheReportWritesIt: deepFreeze(asTheReportWritesIt),
    theHeroesTheReportNames: named.map((h) => h['id']),
    theHeroTheTurnCounts: isObj(warlock) ? warlock['charId'] : null,
    theMage: mage['id'],
  };
}
/** The form's casting count against the engine's: a hero of realm 0 (a Divine realm) of White Magic 1 to 5 and Psychic
 *  1 casts each of SPELLS_CAST after every list of earlier casts, in a realm with and without a Grand Cathedral (the
 *  form handed its realm's report as the engine builds it from each world), and holding the Warlock's title or not (the
 *  report's hero with the title as the report writes it, theWarlocksTitle; the state's `_minorHolders` naming him, as
 *  the turn sets it before its first phase). The form greys a spell out at its school's limit (its rows' `atLimit`);
 *  the engine blocks it ("a school's casting limit blocks a spell"). */
export function castingLimitAgainstTheOrder(form: TheOrderFormsSpells): CastingLimitComparison[] {
  const warlocksTitle = theWarlocksTitle().asTheReportWritesIt;
  const { g, king, hero } = aWorldToStageIn();
  const realm = objects(g['players'])[0];
  if (!realm) throw new Error('the staged world has no realm 0');
  realm['alignment'] = 'Divine';
  realm['gdProvinceId'] = null; // a Wonder raised before Wonders were sited: always on (gdActiveFor)
  const casters = [1, 2, 3, 4, 5].map((white) => hero({ location: king['location'], skills: { white, psychic: 1 } }));
  const world = quietly(() => savedAndReported(g));
  // realm 0's report with its Wonder raised (the Grand Design discovered), as the engine builds it from that world
  const discoveries = realm['discoveries'];
  realm['discoveries'] = [{ id: 'gd' }];
  const reportWithTheWonder = quietly(() => savedAndReported(g)).report;
  realm['discoveries'] = discoveries;
  const G = copyOf(world.state);
  const realmInG = objects(G['players'])[0] ?? {};
  const out: CastingLimitComparison[] = [];
  for (const caster of casters) {
    // (as saved, before any cast: a cast that lands may teach the hero in the state, which no later case may see)
    const saved = objects(world.state['characters']).find((x) => x['id'] === caster['id']);
    const reported = objects(world.report['characters']).find((x) => x['id'] === caster['id']);
    if (!saved || !reported) throw new Error('a staged caster is missing from the state or the report');
    const c = deepFreeze(copyOf(saved));
    const asReported = (warlock: boolean): Obj => ({ ...reported, minorHeld: warlock ? [warlocksTitle] : [] });
    for (const earlier of earlierCasts()) {
      const fields: Record<string, string> = {};
      earlier.forEach((s, ph) => {
        fields[`po-action-${String(c['id'])}-${String(ph)}`] = 'Cast Spell';
        fields[`po-target-${String(c['id'])}-${String(ph)}`] = s;
      });
      const rowsOf = (cathedral: boolean, warlock: boolean) =>
        form.castSpellRows(cathedral ? reportWithTheWonder : world.report, asReported(warlock), earlier.length, fields);
      const rows = [false, true].map((cathedral) => [false, true].map((warlock) => rowsOf(cathedral, warlock)));
      for (const spell of SPELLS_CAST) {
        const blocks = (cathedral: boolean, warlock: boolean) => {
          realmInG['discoveries'] = cathedral ? [{ id: 'gd' }] : [];
          G['_minorHolders'] = warlock ? { warlock: { charId: c['id'] } } : {};
          return theOrderBlocks(G, c, earlier, spell);
        };
        const engineWithNeither = blocks(false, false);
        const asTheTwoRulesSay = (cathedral: boolean, warlock: boolean) => {
          if (cathedral && spell === 'Bless Province') return false;
          const counted = cathedral ? earlier.filter((s) => s !== 'Bless Province') : [...earlier];
          const school = schoolOf(spell);
          const at = counted.findIndex((s) => schoolOf(s) === school);
          if (warlock && skillOf(c, school) === Math.max(...SCHOOLS.map((s) => skillOf(c, s))) && at >= 0)
            counted.splice(at, 1);
          realmInG['discoveries'] = [];
          G['_minorHolders'] = {};
          return theOrderBlocks(G, c, counted, spell);
        };
        for (const cathedral of [false, true])
          for (const warlock of [false, true]) {
            const row = rows[cathedral ? 1 : 0]?.[warlock ? 1 : 0]?.find((r) => r.spell === spell);
            const engineWithoutTheWonder = warlock ? blocks(false, true) : engineWithNeither;
            out.push({
              ...compare({ white: skillOf(c, 'white'), earlier, spell }, row ? row.atLimit : '(not offered)', {
                answer: cathedral ? blocks(cathedral, warlock) : engineWithoutTheWonder,
                changed: false,
              }),
              cathedral,
              warlock,
              engineWithoutTheWonder,
              engineWithNeither,
              engineAsTheTwoRulesSay: asTheTwoRulesSay(cathedral, warlock),
            });
          }
      }
    }
  }
  return out;
}

/** The order form's level of a magic school (effMagicLvl) and its third cast of one school, on heroes no matrix game
 *  holds (R-135): a Psychic 2 hero with two Dreamstones, a hero trained to White 7, and one with a
 *  Chalice of Dawn too, each of realm 0 by its king. The form handed its realm's report as the engine builds it; the
 *  engine's side, the level the turn casts at (effSkillOf, which effStat asks) and its Cast Spell order (a third
 *  Oratory, the Dreamstones' hero's). */
export function effMagicLvlOnStagedHeroes(c: Copies, form: TheOrderFormsSpells): Comparison[] {
  const { g, king, hero } = aWorldToStageIn();
  const named = (name: string): Obj => {
    const it = catalogue().find((x) => x['name'] === name);
    if (!it) throw new Error(`the catalogue has no ${name}`);
    return it;
  };
  const staged: { readonly name: string; readonly school: string; readonly skills: Obj; readonly items: Obj[] }[] = [
    {
      name: 'Psychic 2, two Dreamstones',
      school: 'psychic',
      skills: { psychic: 2 },
      items: [named('Dreamstone'), named('Dreamstone')],
    },
    { name: 'White 7', school: 'white', skills: { white: 7 }, items: [] },
    { name: 'White 7, a Chalice of Dawn', school: 'white', skills: { white: 7 }, items: [named('Chalice of Dawn')] },
  ];
  const heroes = staged.map((s) =>
    hero({ location: king['location'], skills: s.skills, items: s.items.map((it, n) => ({ ...it, id: 60_000 + n })) }),
  );
  const world = quietly(() => savedAndReported(g));
  const saved = (h: Obj) => objects(world.state['characters']).find((x) => x['id'] === h['id']) ?? {};
  const reported = (h: Obj) => objects(world.report['characters']).find((x) => x['id'] === h['id']) ?? {};
  const chars = objects(world.state['characters']);
  // the realms as the alignment of the one a hero serves is read (R-260)
  const realms = objects(world.state['players']).map((p) => ({
    alignment: typeof p['alignment'] === 'string' ? p['alignment'] : undefined,
  }));
  const out: Comparison[] = staged.map(({ name, school }, i) => {
    const h = heroes[i] ?? {};
    return compare([name, school], c.effMagicLvl(reported(h), school), {
      answer: effSkillOf(saved(h), school, chars, theAlignmentOfTheRealmAHeroServes(realms, saved(h))),
      changed: false,
    });
  });
  // the Dreamstones' hero's third Psychic cast: the form greys it out at his school's limit, the turn blocks it there
  const dreamer = heroes[0] ?? {};
  const fields: Record<string, string> = {};
  for (const ph of [0, 1]) {
    fields[`po-action-${String(dreamer['id'])}-${String(ph)}`] = 'Cast Spell';
    fields[`po-target-${String(dreamer['id'])}-${String(ph)}`] = 'Oratory';
  }
  const row = form.castSpellRows(world.report, reported(dreamer), 2, fields).find((r) => r.spell === 'Oratory');
  out.push(
    compare(['Psychic 2, two Dreamstones', 'a third Oratory'], row ? row.atLimit : '(not offered)', {
      answer: theOrderBlocks(
        copyOf(world.state),
        deepFreeze(copyOf(saved(dreamer))),
        ['Oratory', 'Oratory'],
        'Oratory',
      ),
      changed: false,
    }),
  );
  return out;
}

/** One unit's strength on the army card compared with the battle's, and what the battle makes of the Druid its leader
 *  falls short of: its multiplier (1: none short). */
export interface KinComparison extends Comparison {
  readonly druidMultiplier: number;
}
/** The world staged for the kin and feud: realm 0 (a Good realm whose king is a Human) with a hero of every humanoid
 *  race, of Druid 0 and 1, away from the king; the king leads a unit of every type a race can raise (neither a creature
 *  nor a monster, nor an elemental) at every quality, of every race and of none. */
export function kinWorld(): World {
  const { g, king, land, hero } = aWorldToStageIn();
  const [away] = land;
  if (!away) throw new Error('the staged world has too few land provinces');
  const classes: Record<string, readonly string[]> = KC_UNIT_CLASS;
  const has = (cls: string, t: string) => (classes[cls] ?? []).includes(t);
  const raised = Object.keys(KC_UNIT_TYPE).filter(
    (t) => !has('creature', t) && !has('monster', t) && Object.keys(classes).some((cls) => has(cls, t)),
  );
  king['armies'] = raised.flatMap((type) =>
    KC_QUALITY_TIERS.flatMap((quality) =>
      [...KC_HUMANOID_RACES, null].map((race) => ({ type, quality, unitName: type, ...(race ? { race } : {}) })),
    ),
  );
  for (const race of KC_HUMANOID_RACES)
    for (const druid of [0, 1]) hero({ race, alignment: 'Good', location: away['id'], skills: { druid } });
  return quietly(() => savedAndReported(g));
}
/** The army card's strength of each unit the king leads, under each staged hero (armyCardUnitStrength, read by its
 *  statements), against the battle's (armStr, on the ground of no terrain, with nothing of the battle around it). */
export function armyCardKinAgainstTheBattle(c: Copies, world: World): KinComparison[] {
  const G = copyOf(world.state);
  G['_titleHolders'] = {};
  G['_minorHolders'] = {};
  const tc = createTurnContext(G, [], Number(G['turn']) || 1);
  deepFreeze(G);
  const heroes = ownHeroes({ state: G, report: world.report });
  const king = heroes.find((h) => h.report['isKing']);
  if (!king) throw new Error('the kin world has no king in its report');
  const alignment = realmOf({ state: G, report: world.report }, king.state)['alignment'];
  const multiplier = battleDruidMultiplier({ state: G, report: world.report });
  // (the staged world's hero and unit, given the types armStr takes, by assertion as battleDruidMultiplier's)
  const battle = (h: Obj, u: Obj) =>
    armStr(tc as unknown as TurnContext, u as ArmyInABattle, h as HeroInABattle, String(alignment), null, null);
  const units = objects(king.report['armies']).map((a, i) => ({ report: a, state: objects(king.state['armies'])[i] }));
  return heroes
    .filter((h) => !h.report['isKing'])
    .flatMap((h) =>
      units.flatMap((u) => {
        if (!u.state) return [];
        return [
          {
            ...compare(
              [
                u.report['type'],
                u.report['quality'],
                u.report['race'] ?? null,
                h.report['race'],
                skillOf(h.state, 'druid'),
              ],
              c.armyCardUnitStrength(u.report, h.report, world.report),
              engineOn(battle, [h.state, u.state]),
            ),
            druidMultiplier: multiplier(h.state, u.state),
          },
        ];
      }),
    );
}

// ── The orders ────
// The parity cases on the orders a hero's form offers him: the order list (actionsFor) against the turn's own checks of
// each order (processOrder and the order's function), each name the list holds against the order the turn reads it as
// (normaliseAction), and the creed orders' target fields (buildTargetField) against their rows and what the turn does.
// Each runs as the portal's own code, on a report the engine builds; the turn's side is processOrder on a copy of the
// state the report was built from. The form follows the turn (R-130 to R-133): no difference is pinned.

/** The turn's refusals the order list restates, each by its line's kind: a creed's order outside its creed, a king's
 *  order by another hero, Steal with no Thief, Research with no Sage, a king releasing himself, a second Grand Design,
 *  and what a hero held by a charm or new to the realm will not do; and every mastery's ("a hero lacks the …
 *  mastery …", aMasteryIsLacking). Any other refusal (an order with no target, a province not his) is the order's
 *  own, which the list doesn't restate. */
export const THE_TURNS_REFUSALS_THE_ORDER_LIST_RESTATES: readonly string[] = [
  'the gods answer a consecration only from a Divine crown',
  'only a Neutral crown keeps brokers',
  'a hero who does not keep the old faith cannot perform rites',
  'a hero whose realm keeps no vows cannot swear one',
  'a hero who has sworn a vow swears no other',
  "only a Good crown lends the king's arm",
  'only a Divine crown proclaims a crusade',
  'only a Divine crown ends a crusade',
  'only an Evil realm spreads dread',
  'only an Evil crown strikes by night',
  'only an Undead crown binds the bones',
  'only an Undead realm blights the land',
  'only a Druidic crown walks the hidden paths',
  'only a Druidic realm grows the wild',
  'only a Pagan crown calls the mist',
  'only a Neutral crown lays an embargo',
  'only a Neutral realm makes a trade pact',

  "only the king commands the realm's brokers",
  'only the king lends his arm',
  'only the king proclaims a crusade',
  'only the king ends a crusade',
  'only the king leads a Night Attack',
  'only the king binds the bones',
  'only the king walks the hidden paths',
  'only the king calls the mist',
  'only the king lays an embargo',
  'a hero with no Thief skill cannot steal',
  'a hero without Sage learning cannot research',
  'a king cannot release himself from his own service',
  'the realm has already completed its Grand Design',
  'a charmed hero will not carry out an order of his captor',
  'a hero who joined the realm this turn has no mastery to give yet',
  'a hero held by a charm this season cannot be released',
  'a charmed hero will not spend what he carries',
  'a charmed hero will part with nothing',
];
const aMasteryIsLacking = (kind: string) => /^a hero lacks the \w+ mastery /.test(kind);
/** The facts of the lines the turn writes as `heroId` gives the order `action` (with its target and extra: none, the
 *  empty field) in the first phase, as processOrder carries it out, on a copy of `state` (his move pool set as the turn
 *  sets it first); and the state it leaves. */
function theTurnPlaysTheOrder(
  state: Obj,
  heroId: unknown,
  action: string,
  target = '',
  extra = '',
): { facts: Obj[]; G: Obj } {
  const G = copyOf(state);
  const c = objects(G['characters']).find((h) => h['id'] === heroId);
  if (!c) throw new Error(`the staged state has no hero ${String(heroId)}`);
  G['turnOrders'] = { [String(heroId)]: [{ action, target, extra, desc: action }] };
  const tc = asTheTestsReadTheContext(createTurnContext(G, [], Number(G['turn']) || 1));
  kcRng.seed(1);
  tc._currentPhase = 0;
  quietly(() => {
    setMovePool(tc as unknown as TurnContext, c as never);
    // (the staged world's hero and his order, given the types processOrder takes, by assertion as theOrderBlocks's)
    processOrder(tc as unknown as TurnContext, c as never, { action, target, extra, desc: action }, 0);
  });
  return { facts: tc.turnLog.map((l) => (isObj(l['fact']) ? l['fact'] : {})), G };
}
/** The refusal the order list restates that the turn gives `heroId` for the order `action`, or none (null). */
function theRestatedRefusal(state: Obj, heroId: unknown, action: string): string | null {
  const kinds = theTurnPlaysTheOrder(state, heroId, action).facts.map((f) => String(f['kind']));
  return kinds.find((k) => THE_TURNS_REFUSALS_THE_ORDER_LIST_RESTATES.includes(k) || aMasteryIsLacking(k)) ?? null;
}

/** Each hero's skill at 9: a hero no mastery gate can refuse. */
const EVERY_SKILL_AT_NINE: Obj = Object.fromEntries(Object.keys(SKILL_LABELS).map((k) => [k, 9]));
/** A new world staged for the orders: aWorldToStageIn's, the heroes no realm holds gone, every land province no realm
 *  holds realm 0's (its guards gone) at a tax below 10 but the capital's, realm 0 rich enough for any order; with a
 *  way to stage a hero of realm 0 in a province (a copy of its king, his id his place in the list: the army orders
 *  read a comrade by it), and the provinces next to one. */
function aWorldForTheOrders(): {
  g: Obj;
  king: Obj;
  realm: Obj;
  capital: Obj;
  land: Obj[];
  at: (p: Obj, fields?: Obj) => Obj;
  nextTo: (p: Obj) => Obj[];
} {
  const { g, king } = aWorldToStageIn();
  const map = isObj(g['world']) ? g['world'] : {};
  const [cols, rows] = [Number(map['cols']), Number(map['rows'])];
  const provinces = objects(map['provinces']);
  const characters: unknown[] = Array.isArray(g['characters']) ? g['characters'] : [];
  // (aWorldToStageIn's heroes are its realms' kings and heroes, in id order; its staged ones are none yet)
  if (objects(characters).some((h, i) => h['id'] !== i))
    throw new Error("the staged world's heroes are not in id order");
  const realmless = new Set(
    objects(characters)
      .filter((h) => h['player'] == null)
      .map((h) => h['id']),
  );
  for (const h of objects(characters)) if (realmless.has(h['id'])) h['alive'] = false;
  const capital = provinces.find((p) => p['id'] === king['location']);
  if (!capital) throw new Error("the staged world has no capital for realm 0's king");
  const land = provinces.filter((p) => p['terrain'] !== 'sea');
  for (const p of provinces) {
    p['characters'] = (Array.isArray(p['characters']) ? p['characters'] : []).filter((id) => !realmless.has(id));
    if (p['terrain'] === 'sea' || (p['owner'] != null && p['owner'] !== 0)) continue;
    p['owner'] = 0;
    p['npcArmies'] = [];
    p['neutralDefenders'] = [];
    if (p !== capital) p['tax'] = Math.min(Number(p['tax']) || 0, 9);
  }
  const realm = objects(g['players'])[0];
  if (!realm) throw new Error('the staged world has no realm 0');
  realm['gold'] = 1000;
  realm['provinces'] = land.filter((p) => p['owner'] === 0).map((p) => p['id']);
  const at = (p: Obj, fields: Obj = {}): Obj => {
    const id = characters.length;
    const h: Obj = { ...copyOf(king), isKing: false, items: [], armies: [], skills: {}, ...fields, id };
    h['name'] = `Staged ${String(id)}`;
    h['location'] = p['id'];
    characters.push(h);
    p['characters'] = [...(Array.isArray(p['characters']) ? (p['characters'] as unknown[]) : []), id];
    return h;
  };
  const nextTo = (p: Obj) => getNeighborsP({ row: Number(p['row']), col: Number(p['col']) }, cols, rows, provinces);
  g['characters'] = characters;
  return { g, king, realm, capital, land: land.filter((p) => p['owner'] === 0), at, nextTo };
}

/** What each staged case of the order list checks. */
export type AKindOfOrderListCase =
  | 'a mastery'
  | "a creed's order"
  | 'Steal'
  | 'Research'
  | 'Release Hero'
  | 'the Grand Design'
  | 'a hero under a charm, or new to the realm';
/** One order of a staged hero compared: whether the form's order list offers it, and whether the turn lets him give it
 *  (no refusal the list restates); with what the case checks, the hero, the order, and the turn's refusal (or none). */
export interface AnOrderListComparison extends Comparison {
  readonly kind: AKindOfOrderListCase;
  readonly who: string;
  readonly order: string;
  readonly refusal: string | null;
}
/** The order list's gates against the turn's, on staged heroes of realm 0 in its capital (a Good realm, but where a
 *  creed is staged): for each mastery of the form's table, a hero one level below it and one at it; the king and a
 *  hero under each of the seven creeds, for the five creeds' orders, and a Good hero sworn to a vow; Steal at Thief 0, 1 and 0 wearing an item of
 *  Thief +2; Research at Sage 0, 1 and 0 wearing an item of Sage +2; Release Hero by the king and a hero; the Grand
 *  Design by a Sage 9 hero before and after his realm has raised its Wonder; and every order of the list by a hero
 *  seized from an enemy by a charm and one hired this turn, each with the card the page makes him
 *  (src/ui/player/pre-orders.ts: no levels seen) and, in the state, every skill at 9. The form is
 *  handed the realm's report as the engine builds it from each world (its creed, its Wonder); the turn, a copy of the
 *  state it was built from. */
export function theOrderListAgainstTheTurn(c: TheForecasts): AnOrderListComparison[] {
  const { g, king, realm, capital, at } = aWorldForTheOrders();
  const listed: unknown = c.theOrderListsNames();
  const everyOrder = (Array.isArray(listed) ? listed : []).map(String);
  const table: unknown = c.theMasteryOrdersOfTheList();
  interface AStagedHero {
    readonly kind: AKindOfOrderListCase;
    readonly who: string;
    readonly hero: Obj;
    readonly orders: readonly string[];
    readonly creed?: string;
    readonly wonder?: boolean;
    /** The card the page makes him (none: his report's). */
    readonly card?: Obj;
  }
  const staged: AStagedHero[] = [];
  for (const m of objects(table)) {
    const [name, skill, level] = [String(m['name']), String(m['skill']), Number(m['level'])];
    for (const l of [level - 1, level])
      staged.push({
        kind: 'a mastery',
        who: `${skill} ${String(l)}`,
        hero: at(capital, { skills: { [skill]: l } }),
        orders: [name],
      });
  }
  const aHero = at(capital, { skills: { white: 1 } });
  for (const creed of KC_ALIGNMENTS)
    for (const [who, hero] of [
      ['the king', king],
      ['a hero', aHero],
    ] as const)
      staged.push({
        kind: "a creed's order",
        who: `${who} of a ${creed} realm`,
        hero,
        orders: [
          'Consecrate',
          'Broker',
          'Embargo',
          'Trade Pact',
          'Perform Rite',
          'Swear a Vow',
          "Lend the King's Arm",
          'Proclaim Crusade',
          'End Crusade',
          'Spread Dread',
          'Night Attack',
          'Bind the Bones',
          'Blight the Land',
          'Hidden Paths',
          'Grow the Wild',
          'Call the Mist',
        ],
        creed,
      });
  // a hero of a Good realm who has sworn a vow is offered no other
  staged.push({
    kind: "a creed's order",
    who: 'a hero sworn to the Vow of Mercy, of a Good realm',
    hero: at(capital, { skills: { white: 1 }, vow: 'mercy' }),
    orders: ['Swear a Vow'],
    creed: 'Good',
  });
  let itemId = 64_000;
  const worn = (name: string): Obj[] => {
    const it = catalogue().find((x) => x['name'] === name);
    if (!it) throw new Error(`the catalogue has no ${name}`);
    return [{ ...copyOf(it), id: itemId++, equipped: true }];
  };
  const [thief, sage] = ['Gloves of the Nightcrawler', "Sage's Crown"];
  for (const [kind, skill, order, item] of [
    ['Steal', 'thief', 'Steal', thief],
    ['Research', 'sage', 'Research', sage],
  ] as const) {
    staged.push({ kind, who: `${skill} 0`, hero: at(capital, { skills: { [skill]: 0 } }), orders: [order] });
    staged.push({ kind, who: `${skill} 1`, hero: at(capital, { skills: { [skill]: 1 } }), orders: [order] });
    staged.push({
      kind,
      who: `${skill} 0, wearing ${item}`,
      hero: at(capital, { items: worn(item) }),
      orders: [order],
    });
  }
  staged.push({ kind: 'Release Hero', who: 'the king', hero: king, orders: ['Release Hero'] });
  staged.push({ kind: 'Release Hero', who: 'a hero', hero: aHero, orders: ['Release Hero'] });
  const designer = at(capital, { skills: { sage: 9 } });
  for (const wonder of [false, true])
    staged.push({
      kind: 'the Grand Design',
      who: wonder ? 'a Sage 9 hero, his realm’s Wonder raised' : 'a Sage 9 hero',
      hero: designer,
      orders: ['Grand Design'],
      wonder,
    });
  // two of the cards the page makes a hero whose levels his realm has not seen, as it writes them
  const unseen = (fields: Obj): Obj => ({ isKing: false, skills: {}, items: [], armies: [], ...fields });
  const turn = Number(g['turn']) || 1;
  for (const [who, fields, card] of [
    [
      'seized from an enemy by a charm',
      { _charmTempControl: true, _charmOriginalPlayer: 1, _charmedTurn: turn },
      unseen({ _hiddenSkills: true, _charmEnemy: true }),
    ],
    ['hired this turn', { hiredInPhase: 0 }, unseen({ _unknownSkills: true })],
  ] as const) {
    const hero = at(capital, { skills: { ...EVERY_SKILL_AT_NINE }, ...fields });
    staged.push({
      kind: 'a hero under a charm, or new to the realm',
      who,
      hero,
      orders: everyOrder,
      card: { ...card, id: hero['id'], name: hero['name'] },
    });
  }
  // realm 0's world under each creed, and with its Wonder raised (its Grand Design discovered)
  const worlds = new Map<string, World>();
  const worldOf = (creed: string, wonder: boolean): World => {
    const key = `${creed} ${String(wonder)}`;
    const kept = worlds.get(key);
    if (kept) return kept;
    const [was, discoveries] = [realm['alignment'], realm['discoveries']];
    realm['alignment'] = creed;
    if (wonder) realm['discoveries'] = [{ id: 'gd' }];
    const world = quietly(() => savedAndReported(g));
    [realm['alignment'], realm['discoveries']] = [was, discoveries];
    worlds.set(key, world);
    return world;
  };
  return staged.flatMap((s) => {
    const world = worldOf(s.creed ?? String(realm['alignment']), s.wonder ?? false);
    const card = s.card ?? objects(world.report['characters']).find((h) => h['id'] === s.hero['id']);
    if (!card) throw new Error(`the staged report has no ${s.who}`);
    const offered: unknown = c.actionsForOn(world.report, card);
    const list = Array.isArray(offered) ? offered.map(String) : [];
    return s.orders.map((order) => {
      const refusal = theRestatedRefusal(world.state, s.hero['id'], order);
      return {
        ...compare([s.who, order], list.includes(order), { answer: refusal === null, changed: false }),
        kind: s.kind,
        who: s.who,
        order,
        refusal,
      };
    });
  });
}

/** Each name the order list may hold (ACTIONS) and the order the turn reads it as (normaliseAction, on an order with
 *  that action): its kind, or "(none: read as a Defend)" when the turn's names (PHASE_ACTION_MAP) don't hold it, as the
 *  turn then reads any order. */
export function theOrderEachNameOfTheListGives(c: TheForecasts): [string, string][] {
  const listed: unknown = c.theOrderListsNames();
  const names: Readonly<Partial<Record<string, string>>> = PHASE_ACTION_MAP;
  return (Array.isArray(listed) ? listed : [])
    .map(String)
    .map((name) => [
      name,
      names[name.toLowerCase().trim()] === undefined ? '(none: read as a Defend)' : normaliseAction({ action: name }),
    ]);
}

/** The words of a piece of markup as a reader sees them: its tags taken out (again until none is left, so no tag can
 *  be made of the pieces of two), its entities read, its spaces made one. */
function theWordsOf(markup: string): string {
  let words = markup;
  for (let was = ''; was !== words;) {
    was = words;
    words = words.replace(/<[^<>]*>/g, ' ');
  }
  const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", '#x27': "'" };
  return words
    .replace(/&(amp|lt|gt|quot|#39|#x27);/g, (_m, e: string) => entities[e] ?? '')
    .replace(/\s+/g, ' ')
    .trim();
}
/** The options of a field's select, each its value, its words and whether it is the one selected. */
function theOptionsOf(markup: string): { value: string; words: string; selected: boolean }[] {
  return [...markup.matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/g)].map((m) => ({
    value: /value="([^"]*)"/.exec(m[1] ?? '')?.[1] ?? '',
    words: theWordsOf(m[2] ?? ''),
    selected: /\bselected\b/.test(m[1] ?? ''),
  }));
}
/** The numbers of a creed's orders as its row gives them (THE_ALIGNMENT_ORDERS, src/content/alignment-abilities-…). */
const theRowsNumber = (order: keyof typeof THE_ALIGNMENT_ORDERS, n: string): unknown => {
  const numbers: Readonly<Record<string, { readonly value: unknown } | undefined>> =
    THE_ALIGNMENT_ORDERS[order].theNumbers;
  return numbers[n]?.value;
};

/** The creed orders' target fields the parity cases stage, each agreeing with the turn (Consecrate's capital,
 *  R-131 and R-132: the report's; its chain, White and price; the Wild Hunt's term with The Long Hunt, each the
 *  turn's or the report's, R-131 and R-132; R-133, a Blood Offering's rows and hint: a company the rite
 *  never takes shown and locked, and what the turn gives and raises with a side left empty or none to give). */
export const THE_CREED_FIELDS_THE_TURN_AGREES_WITH = [
  'Broker: word bought from a province',
  'the Rite of the Wild Hunt',
  'the Rite of the Wild Hunt, with The Long Hunt',
  'the Rite of the Wild Hunt, on a report older than its term',
  'the Move note after the Rite of the Wild Hunt',
  'a Blood Offering marked on two companies',
  'a Blood Offering marked the other way round',
  'a Blood Offering marked on a bound beast',
  'a Blood Offering with nothing marked',
  'a Blood Offering with a side left empty',
  'a Blood Offering by a hero leading one company it may take',
  'the Move note after a Blood Offering with a side left empty',
  'a Consecrate beside the capital',
  'a Consecrate in the capital',
  'a Consecrate in a captured seat of tax 10',
  'a Consecrate far from the capital and holy ground',
  'a Consecrate beside holy ground, at five consecrations',
  'a Consecrate on ground already holy',
  'a Consecrate by a hero of White 0',
  'a Consecrate by a hero of White 2 under a Curse of 2',
  'a Consecrate with 4g in the treasury',
  'a Consecrate beside the capital, lost',
  'a Consecrate beside holy ground, the capital lost',
  'a Consecrate in the capital, lost',
  'a Consecrate beside the capital, on a report older than its home',
  'a Consecrate in the capital, on a report older than its home',
] as const;
export type AKindOfCreedField = (typeof THE_CREED_FIELDS_THE_TURN_AGREES_WITH)[number];
/** One creed order's field compared: what the field says the order will do (read from its words and its marks), and
 *  what the turn does with it; with its kind, and the rows' numbers for what the field states (where a row has one). */
export interface ACreedFieldComparison extends Comparison {
  readonly kind: AKindOfCreedField;
  readonly rows: Obj;
}
/** What a Consecrate's field says it will do (its words: "Consecrates …" or the warning it gives), and what the turn
 *  does (its line), each in the same words: it consecrates, with the price and the count held before the order, or
 *  the rule that refuses it (not his realm's; the capital itself; holy already; beside neither the capital nor holy
 *  ground; his White too low, with the least; the treasury, with the price). */
function theFieldsConsecration(markup: string): string {
  const said = /placeholder="([^"]*)"/.exec(markup)?.[1] ?? '';
  const words = theWordsOf(said);
  const done = /^Consecrates .* for (\d+)g — holy ground \((\d+) held\)/.exec(words);
  if (done) return `it consecrates: ${String(done[2])} held, ${String(done[1])}g`;
  // (a province not his realm's yet: the field's first words are the turn's first answer, R-525)
  if (words.includes('is not yours yet')) return "not his realm's";
  if (words.includes('is your capital, where holy ground begins')) return 'the capital';
  if (words.includes('is already consecrated')) return 'holy already';
  if (words.includes('borders neither your capital nor your consecrated ground')) return 'beside neither';
  const white = /a hero must count White Magic (\d+) or more/.exec(words);
  if (white) return `his White: at least ${String(white[1])}`;
  const gold = /a consecration costs (\d+)g/.exec(words);
  if (gold) return `the treasury: ${String(gold[1])}g`;
  return `(the field says: ${words})`;
}
function theTurnsConsecration(facts: readonly Obj[]): string {
  const kinds = facts.map((f) => String(f['kind']));
  const fact = (k: string) => facts.find((f) => f['kind'] === k) ?? {};
  if (kinds.includes('a hero consecrates a province')) {
    const f = fact('a hero consecrates a province');
    return `it consecrates: ${String(Number(f['consecrated']) - 1)} held, ${String(f['cost'])}g`;
  }
  if (kinds.includes('only a province of the realm can be consecrated')) return "not his realm's";
  if (kinds.includes('the capital is where holy ground begins')) return 'the capital';
  if (kinds.includes('the province is already consecrated')) return 'holy already';
  if (kinds.includes('holy ground grows only beside the capital or holy ground')) return 'beside neither';
  if (kinds.includes('consecration flows from the White arts'))
    return `his White: at least ${String(fact('consecration flows from the White arts')['theLeast'])}`;
  if (kinds.includes('the treasury cannot pay for a consecration'))
    return `the treasury: ${String(fact('the treasury cannot pay for a consecration')['cost'])}g`;
  return `(the turn says: ${kinds.join('; ')})`;
}
/** The creed orders' fields (buildTargetField, on realm 0's report as the engine builds it from each world) against
 *  the rows and what the turn does with each order (processOrder, on a copy of the state the report was built from):
 *  each kind of THE_CREED_FIELDS_THE_TURN_AGREES_WITH, staged in a world
 *  of its own (its creed, its discoveries, where its hero stands). */
export function theCreedFieldsAgainstTheRowsAndTheTurn(c: Copies): ACreedFieldComparison[] {
  const { g, king, capital, land, at, nextTo } = aWorldForTheOrders();
  const kingId = king['id'];
  const near = (p: Obj) => new Set([p['id'], ...nextTo(p).map((q) => q['id'])]);
  const homeMarches = near(capital);
  const free = land.filter((p) => !homeMarches.has(p['id']));
  const take = () => {
    const p = free.shift();
    if (!p) throw new Error('the staged world has too few provinces for the creed fields');
    return p;
  };
  // three provinces of staged companies: one whose first company is a garrison, one whose first is not, and one of
  // Elves whose companies hold no garrison (the Broker buys word from the first; the Elves' province is staged so that
  // the provinces after it keep their places)
  const [garrisonFirst, levyFirst, noGarrison] = [take(), take(), take()];
  // (settled by Humans, the third by Elves: a seeded world's races differ after another world is made in the process,
  // as the names its first draws take do; its map and its capitals don't)
  for (const [p, types, race] of [
    [garrisonFirst, ['Human Garrison', 'Men-at-Arms'], 'Human'],
    [levyFirst, ['Free Lances', 'Human Garrison'], 'Human'],
    [noGarrison, ['Elven Bowmen'], 'Elven'],
  ] as const) {
    p['race'] = race;
    p['armyTypes'] = [...types];
  }
  // the ritual site a Pagan hero performs his rites at, woken for realm 0 (the rites need it), in a province of
  // beasts
  const stones = take();
  stones['features'] = [{ name: 'Staged Stones', index: 0, ritualSite: true, discovered: true, sacredTo: 0 }];
  stones['armyTypes'] = ['Stone Giants'];
  const hunter = at(stones);
  let unitN = 0;
  const company = (type: string, fields: Obj = {}): Obj => ({
    type,
    quality: 'Average',
    race: 'Human',
    unitName: `Staged Company ${String(unitN++)}`,
    ...fields,
  });
  const offerer = at(stones, { armies: [company('Men-at-Arms'), company('Yeoman Longbows')] });
  const turn = Number(g['turn']) || 1;
  const markedOnABeast = at(stones, {
    armies: [
      company('Men-at-Arms'),
      company('Yeoman Longbows'),
      company('Stone Giants', { quality: 'Veteran', race: 'Primal', _wildHuntUntilTurn: turn + 1 }),
    ],
  });
  // a hero whose column holds one company the rite may take, beside a bound beast: no offering
  const offeringOne = at(stones, {
    armies: [
      company('Men-at-Arms'),
      company('Stone Giants', { quality: 'Veteran', race: 'Primal', _wildHuntUntilTurn: turn + 1 }),
    ],
  });
  // the provinces a Consecrate is given in: one of the realm's away from the capital, and a captured seat of tax 10
  // the map lists before the capital; one of the realm's beside the first, holy in some cases; five more of the
  // realm's, consecrated in one case, none next to the first; and one beside the capital
  const consecrated = take();
  const besideTheCapital = nextTo(capital).find((p) => land.includes(p));
  const holyBeside = nextTo(consecrated).find((p) => land.includes(p) && p !== capital);
  const apart = near(consecrated);
  const five = free.filter((p) => !apart.has(p['id'])).slice(0, 5);
  const seat = land.find(
    (p) =>
      Number(p['id']) < Number(capital['id']) &&
      !homeMarches.has(p['id']) &&
      ![garrisonFirst, levyFirst, stones, consecrated].includes(p),
  );
  if (five.length < 5 || !seat || !besideTheCapital || !holyBeside)
    throw new Error('the staged world has too few provinces for the Consecrate cases');
  const discovery = (id: string) => {
    const d = objects(SAGE_DISCOVERIES_P).find((x) => x['id'] === id);
    if (!d) throw new Error(`the discoveries have no ${id}`);
    return copyOf(d);
  };
  /** realm 0's world under `creed`, with `edit` made to a copy of the staged one (`G`: the copy; the king's id). */
  const realmZeroOf = (G: Obj): Obj => {
    const r = objects(G['players'])[0];
    if (!r) throw new Error('the staged world has no realm 0');
    return r;
  };
  const worldOf = (creed: string, edit: (G: Obj, theKing: Obj) => void = () => undefined): World => {
    const G = copyOf(g);
    realmZeroOf(G)['alignment'] = creed;
    const theKing = objects(G['characters']).find((h) => h['id'] === kingId) ?? {};
    edit(G, theKing);
    return quietly(() => savedAndReported(G));
  };
  const provinceIn = (G: Obj, p: Obj) =>
    objects(isObj(G['world']) ? G['world']['provinces'] : []).find((q) => q['id'] === p['id']) ?? {};
  /** The king of `G` moved to the province `p`, of White `white`. */
  const theKingIn = (G: Obj, theKing: Obj, p: Obj, white: number) => {
    const from = provinceIn(G, capital);
    from['characters'] = (Array.isArray(from['characters']) ? from['characters'] : []).filter((id) => id !== kingId);
    const to = provinceIn(G, p);
    to['characters'] = [...(Array.isArray(to['characters']) ? (to['characters'] as unknown[]) : []), kingId];
    theKing['location'] = p['id'];
    theKing['skills'] = { ...(isObj(theKing['skills']) ? theKing['skills'] : {}), white };
  };
  const reportHero = (world: World, id: unknown): Obj => {
    const h = objects(world.report['characters']).find((x) => x['id'] === id);
    if (!h) throw new Error(`the staged report has no hero ${String(id)}`);
    return h;
  };
  const field_ = (world: World, id: unknown, action: string, target = '', extra = '') =>
    String(c.theTargetFieldOn(world.report, {}, reportHero(world, id), 0, { action, target, extra }));
  const out: ACreedFieldComparison[] = [];
  const push = (kind: AKindOfCreedField, copy: unknown, engine: unknown, rows: Obj = {}) =>
    out.push({ ...compare(kind, copy, { answer: engine, changed: false }), kind, rows });
  const factOf = (facts: readonly Obj[], kind: string): Obj => facts.find((f) => f['kind'] === kind) ?? {};
  const words = (markup: string, re: RegExp) => re.exec(theWordsOf(markup))?.slice(1) ?? ['(not said)'];

  // Broker: the price of word from a province, in its option and its note; what the turn takes from the treasury
  {
    const neutral = worldOf('Neutral');
    const target = `spy:${String(garrisonFirst['id'])}`;
    const markup = field_(neutral, kingId, 'Broker', target);
    const option = theOptionsOf(markup).find((o) => o.value === target);
    const [inTheOption] = /\((\d+)g — full Spy result\)/.exec(option?.words ?? '')?.slice(1) ?? ['(not offered)'];
    const [inTheNote] = words(markup, /a guaranteed Spy report on any province it holds, .* — (\d+)g/);
    const goldOf = (G: Obj) => Number(realmZeroOf(G)['gold']);
    const spent = goldOf(neutral.state) - goldOf(theTurnPlaysTheOrder(neutral.state, kingId, 'Broker', target).G);
    const row = theRowsNumber('broker', 'thePriceOfWordFromAProvince');
    push(
      'Broker: word bought from a province',
      { 'in its option': Number(inTheOption), 'in its note': Number(inTheNote) },
      { 'in its option': spent, 'in its note': spent },
      { 'in its option': row, 'in its note': row },
    );
  }
  const tiers: readonly string[] = KC_QUALITY_TIERS;
  // the Rite of the Wild Hunt: the beasts its option binds, their grade and type, their price and the turns beyond
  // this one they serve ("until end of NEXT turn": one); what the turn binds
  // (a report that names no term: the row's number)
  for (const [kind, discoveries, theReport] of [
    ['the Rite of the Wild Hunt', [], 'as built'],
    ['the Rite of the Wild Hunt, with The Long Hunt', [discovery('ap08')], 'as built'],
    ['the Rite of the Wild Hunt, on a report older than its term', [], 'without the term'],
  ] as const) {
    const pagan = worldOf('Pagan', (G) => {
      realmZeroOf(G)['discoveries'] = [...discoveries];
    });
    const kingdom = isObj(pagan.report['kingdom']) ? pagan.report['kingdom'] : {};
    const older = Object.fromEntries(
      Object.entries(kingdom).filter(([k]) => k !== 'theTurnsAWildHuntServesBeyondThisOne'),
    );
    const theField = theReport === 'as built' ? pagan : { ...pagan, report: { ...pagan.report, kingdom: older } };
    // (an option for each wild province the hunt may bind from, the site's own first: "Wild Hunt:<id>")
    const option = theOptionsOf(field_(theField, hunter['id'], 'Perform Rite', 'Wild Hunt')).find((o) =>
      o.value.startsWith('Wild Hunt'),
    );
    const said =
      /bind (\d+) (\S+) (.+?) of [^(]+ \((\d+)g — the price of one, no wages, serve until end of (.+?)\)$/.exec(
        option?.words ?? '',
      );
    const [beasts, grade, type, price, until] = said?.slice(1) ?? [];
    const played = theTurnPlaysTheOrder(pagan.state, hunter['id'], 'Perform Rite', 'Wild Hunt');
    const bound = objects(objects(played.G['characters']).find((h) => h['id'] === hunter['id'])?.['armies']).filter(
      (a) => a['_wildHuntUntilTurn'] != null,
    );
    const performed = factOf(played.facts, 'a hero performs the Rite of the Wild Hunt');
    const grades = [...new Set(bound.map((a) => String(a['quality'])))];
    push(
      kind,
      {
        beasts: Number(beasts),
        grade: grade ? grade.charAt(0) + grade.slice(1).toLowerCase() : '(not said)',
        type,
        price: Number(price),
        'turns beyond this one':
          until === 'NEXT turn'
            ? 1
            : until === 'the turn after next'
              ? 2
              : `(the field says: until end of ${String(until)})`,
      },
      {
        beasts: bound.length,
        grade: grades.length === 1 ? grades[0] : grades,
        type: bound[0]?.['type'],
        price: performed['price'],
        'turns beyond this one': Math.max(...bound.map((a) => Number(a['_wildHuntUntilTurn']))) - turn,
      },
      // (with The Long Hunt the term is the row's and the discovery's: the report's; the grade the row's)
      {
        beasts: theRowsNumber('perform-rite', 'theWildHuntsBeasts'),
        grade: theRowsNumber('perform-rite', 'theWildHuntsGrade'),
        ...(discoveries.length
          ? {}
          : { 'turns beyond this one': theRowsNumber('perform-rite', 'theWildHuntsTurnsMore') }),
      },
    );
  }
  // the Move note's column in the phase after a Rite of the Wild Hunt: the beasts it counts bound
  {
    const pagan = worldOf('Pagan');
    const column = c.theMoveNotesColumnOn(
      pagan.report,
      { [String(hunter['id'])]: [{ action: 'Perform Rite', target: 'Wild Hunt' }] },
      hunter['id'],
      1,
    );
    const counted = (Array.isArray(column) ? column : []).filter((name) =>
      String(name).endsWith('(bound by the Wild Hunt)'),
    );
    const played = theTurnPlaysTheOrder(pagan.state, hunter['id'], 'Perform Rite', 'Wild Hunt');
    const bound = objects(objects(played.G['characters']).find((h) => h['id'] === hunter['id'])?.['armies']).filter(
      (a) => a['_wildHuntUntilTurn'] != null,
    );
    push(
      'the Move note after the Rite of the Wild Hunt',
      { beasts: counted.length },
      { beasts: bound.length },
      { beasts: theRowsNumber('perform-rite', 'theWildHuntsBeasts') },
    );
  }
  // a Blood Offering: the companies it says the turn gives and raises (its hint's words, under the rows: by
  // R-133, the turn's own rule names them, a side left empty too), the companies whose rows it lets a player
  // mark (a company the rite never takes is shown and locked), and the grades it says each rises (in its option, its
  // heading and its hint); what the turn gives and raises, and the companies of the column the rite may take
  {
    const pagan = worldOf('Pagan');
    const theNames = (said: string | undefined) => (said ? said.split(', ') : []);
    for (const [kind, hero, extra] of [
      ['a Blood Offering marked on two companies', offerer, 'S:0|E:1'],
      ['a Blood Offering marked the other way round', offerer, 'S:1|E:0'],
      ['a Blood Offering marked on a bound beast', markedOnABeast, 'S:2|E:1'],
      ['a Blood Offering with nothing marked', offerer, ''],
      ['a Blood Offering with a side left empty', offerer, 'S:1|E:'],
      ['a Blood Offering by a hero leading one company it may take', offeringOne, 'S:0|E:'],
    ] as const) {
      const markup = field_(pagan, hero['id'], 'Perform Rite', 'Blood Offering', extra);
      const led = objects(reportHero(pagan, hero['id'])['armies']);
      const rows = [...markup.matchAll(/<select class="bo-sel"[^>]*data-idx="(\d+)"[^>]*>([\s\S]*?)<\/select>/g)].map(
        (m) => ({
          company: String(led[Number(m[1])]?.['unitName']),
          marks: theOptionsOf(m[2] ?? '').map((o) => o.value),
        }),
      );
      const hint = theWordsOf(/<div id="bo-hint-[^>]*>([\s\S]*?)<\/div>/.exec(markup)?.[1] ?? '');
      const says = /sacrific\w* (.+?) to empower (.+?)(?: by \+\d+ tiers)?\s*[.(]/.exec(hint);
      const none = /no offering/i.test(hint);
      const text = theWordsOf(markup);
      const grades = [
        /\(\+(\d+) tiers each\)/,
        /\(\+(\d+) quality tiers each/,
        /Empower \+(\d+)/,
        / by \+(\d+) tiers/,
      ].map((re) => Number(re.exec(text)?.[1]));
      const before = objects(objects(pagan.state['characters']).find((h) => h['id'] === hero['id'])?.['armies']);
      const after = objects(
        objects(
          theTurnPlaysTheOrder(pagan.state, hero['id'], 'Perform Rite', 'Blood Offering', extra).G['characters'],
        ).find((h) => h['id'] === hero['id'])?.['armies'],
      );
      const risen = after.filter((a) =>
        before.some((b) => b['unitName'] === a['unitName'] && b['quality'] !== a['quality']),
      );
      const rises = risen.map(
        (a) =>
          tiers.indexOf(String(a['quality'])) -
          tiers.indexOf(String(before.find((b) => b['unitName'] === a['unitName'])?.['quality'])),
      );
      const given = before
        .filter((b) => !after.some((a) => a['unitName'] === b['unitName']))
        .map((b) => String(b['unitName']));
      const raised = risen.map((a) => String(a['unitName']));
      // whether the turn did what the marks name (each side's companies, by their places in the column)
      const marked = (side: string) =>
        (new RegExp(`${side}:([0-9,]*)`).exec(extra)?.[1] ?? '')
          .split(',')
          .filter((x) => x !== '')
          .map((i) => String(before[Number(i)]?.['unitName']));
      const same = (a: readonly string[], b: readonly string[]) => a.join('|') === b.join('|');
      const row = theRowsNumber('perform-rite', 'theBloodOfferingsGrades');
      push(
        kind,
        {
          given: none ? [] : theNames(says?.[1]),
          raised: none ? [] : theNames(says?.[2]),
          'the companies it may mark': rows
            .filter((r) => r.marks.includes('S') && r.marks.includes('E'))
            .map((r) => r.company),
          ...(given.length ? { 'the grades each rises': grades } : {}),
          // (its hint's ✓: the marks are what the turn follows; else its warning, or "Nothing marked")
          'the turn follows the marks': hint.startsWith('✓'),
        },
        {
          given,
          raised,
          'the companies it may mark': before
            .filter((b) =>
              aBloodOfferingMayTakeTheCompany(
                unitAsItsRealmSeesIt({
                  type: String(b['type']),
                  _isSkeletal: b['_isSkeletal'] === true,
                  _temporary: b['_temporary'] === true,
                  _wildHuntUntilTurn: typeof b['_wildHuntUntilTurn'] === 'number' ? b['_wildHuntUntilTurn'] : null,
                }),
              ),
            )
            .map((b) => String(b['unitName'])),
          ...(given.length
            ? { 'the grades each rises': grades.map(() => (rises.length === 1 ? rises[0] : rises)) }
            : {}),
          'the turn follows the marks': given.length > 0 && same(given, marked('S')) && same(raised, marked('E')),
        },
        given.length ? { 'the grades each rises': grades.map(() => row) } : {},
      );
    }
    // the Move note's column in the phase after a Blood Offering with a side left empty: the company the turn gives
    // is gone from it (the turn ignores the marks and gives the first company it may)
    const column = c.theMoveNotesColumnOn(
      pagan.report,
      { [String(offerer['id'])]: [{ action: 'Perform Rite', target: 'Blood Offering', extra: 'S:1|E:' }] },
      offerer['id'],
      1,
    );
    const played = theTurnPlaysTheOrder(pagan.state, offerer['id'], 'Perform Rite', 'Blood Offering', 'S:1|E:');
    push(
      'the Move note after a Blood Offering with a side left empty',
      { column: (Array.isArray(column) ? column : []).map(String) },
      {
        column: objects(objects(played.G['characters']).find((h) => h['id'] === offerer['id'])?.['armies']).map((a) =>
          String(a['unitName']),
        ),
      },
    );
  }
  // Consecrate: what its field says, and what the turn does, by the king of a Divine realm (any hero of it may give
  // the order; the king is the hero staged). White 1 trained counts 2 under a Divine crown (R-280).
  const holy =
    (...ps: readonly Obj[]) =>
    (G: Obj) => {
      realmZeroOf(G)['consecratedProvIds'] = ps.map((q) => q['id']);
    };
  const unchanged = (): undefined => undefined;
  // the capital taken by realm 1: the turn's home is still the seat the realm was founded on
  const theCapitalLost = (G: Obj) => {
    provinceIn(G, capital)['owner'] = 1;
    const r = realmZeroOf(G);
    r['provinces'] = (Array.isArray(r['provinces']) ? r['provinces'] : []).filter((id) => id !== capital['id']);
  };
  for (const [kind, p, white, edit, theReport] of [
    ['a Consecrate beside the capital', besideTheCapital, 1, unchanged, 'as built'],
    ['a Consecrate in the capital', capital, 1, unchanged, 'as built'],
    [
      'a Consecrate in a captured seat of tax 10',
      seat,
      1,
      (G: Obj) => {
        const q = provinceIn(G, seat);
        q['tax'] = 10;
      },
      'as built',
    ],
    ['a Consecrate far from the capital and holy ground', consecrated, 1, unchanged, 'as built'],
    [
      'a Consecrate beside holy ground, at five consecrations',
      consecrated,
      1,
      holy(holyBeside, ...five.slice(0, 4)),
      'as built',
    ],
    ['a Consecrate on ground already holy', consecrated, 1, holy(consecrated), 'as built'],
    ['a Consecrate by a hero of White 0', besideTheCapital, 0, unchanged, 'as built'],
    [
      'a Consecrate by a hero of White 2 under a Curse of 2',
      besideTheCapital,
      2,
      (_G: Obj, theKing: Obj) => {
        theKing['_curses'] = { white: 2 };
      },
      'as built',
    ],
    [
      'a Consecrate with 4g in the treasury',
      besideTheCapital,
      1,
      (G: Obj) => {
        realmZeroOf(G)['gold'] = 4;
      },
      'as built',
    ],
    ['a Consecrate beside the capital, lost', besideTheCapital, 1, theCapitalLost, 'as built'],
    [
      'a Consecrate beside holy ground, the capital lost',
      consecrated,
      1,
      (G: Obj) => {
        theCapitalLost(G);
        holy(holyBeside)(G);
      },
      'as built',
    ],
    ['a Consecrate in the capital, lost', capital, 1, theCapitalLost, 'as built'],
    [
      'a Consecrate beside the capital, on a report older than its home',
      besideTheCapital,
      1,
      unchanged,
      'without the home',
    ],
    ['a Consecrate in the capital, on a report older than its home', capital, 1, unchanged, 'without the home'],
  ] as const) {
    const divine = worldOf('Divine', (G, theKing) => {
      theKingIn(G, theKing, p, white);
      edit(G, theKing);
    });
    // a report without that field: the field knows the capital only by its crown marker while the realm
    // holds it
    const kingdom = isObj(divine.report['kingdom']) ? divine.report['kingdom'] : {};
    const older = Object.fromEntries(Object.entries(kingdom).filter(([k]) => k !== 'homeProvinceId'));
    const theField = theReport === 'as built' ? divine : { ...divine, report: { ...divine.report, kingdom: older } };
    push(
      kind,
      theFieldsConsecration(field_(theField, kingId, 'Consecrate')),
      theTurnsConsecration(theTurnPlaysTheOrder(divine.state, kingId, 'Consecrate').facts),
    );
  }
  return out;
}

// ── Gold and practice ────
// The order form's treasury ledger (computeOrderLedgerP), the note under a Practice Skill order (orderChanceNote) and
// the comrades a hero's Practice Skill field counts as practising beside him (practiceCompanionSkill), each run as the
// page runs it on realm 0's report as the engine builds it, its fields holding the orders staged; the turn's side is its
// phases played on a copy of the state the report was built from (theTurnPlaysThePhases), and for the wages, Early
// Winter's reckoning after them. Where the ledger can't know (a forecast limit, R-134), the difference is pinned
// exactly.

/** The orders the ledger cases stage, each in a world of its own: those the ledger and the turn agree on, and the one
 *  it can't know (a forecast limit, R-134): the Host-Leader's 1g a company on a report that doesn't name him.
 *  The upkeep and hero-wage discoveries' savings are shared under their caps, as the turn shares them. */
export const THE_LEDGERS_THE_TURN_AGREES_WITH = [
  'a company of the province raised into his column',
  'two companies of one kind raised at the capital',
  'a garrison company raised',
  'a mercenary band hired',
  'a wandering hero hired',
  'a wandering hero hired by a realm with Granaries',
  'a wandering hero hired by a realm with Granaries, past its cap',
  'two wandering heroes hired by a realm with Granaries, its room left for one',
  'a wandering hero hired by a realm with Inspiring Leadership',
  'a company raised by a realm with Supply Depots, under its cap',
  'a company raised by a realm with Supply Depots, past its cap',
  'a company mustered to the garrison by a realm with Supply Depots, past its cap',
  'two companies raised at the capital by a realm with Supply Depots, its room left for one',
  'a company raised by a realm with Supply Depots, on a report older than its room',
  "a company raised into the Host-Leader's column, the report naming him (the titles public)",
  'a beast raised by a Druid 5 hero',
  'a beast raised by a Druid 6 hero',
  'a beast raised by a Druid 6 hero of a realm with Supply Depots, under its cap',
  'a company of the province raised by a Druid 6 hero',
  'a company raised by the Champion of the People, the report naming him',
  'a garrison company raised by the Host-Leader, the report naming him',
  'a beast raised by a Druid 5 hero of a realm whose Druidic Wonder stands',
  'the Rite of the Wild Hunt',
  'word bought from a province by the Broker',
  'word bought from a province, on a report that names no price',
  'a company of the province raised into his column by a Good realm',
  'a garrison company and a company of the province raised by a Good realm',
  'a mercenary band hired by a Good realm',
] as const;
export const THE_LEDGERS_THE_TURN_DISAGREES_WITH = [
  "a company raised into the Host-Leader's column, on a report that doesn't name him (the titles not yet public)",
] as const;
export type AKindOfLedger =
  (typeof THE_LEDGERS_THE_TURN_AGREES_WITH)[number] | (typeof THE_LEDGERS_THE_TURN_DISAGREES_WITH)[number];
/** One staged ledger compared: what the ledger says the orders will spend and add to the wages, and what the turn
 *  takes from the treasury in their phase and adds to the wages Early Winter charges; with its kind. */
export interface ALedgerComparison extends Comparison {
  readonly kind: AKindOfLedger;
}

/** Realm 0 of a state. */
function realmZeroIn(G: Obj): Obj {
  const r = objects(G['players'])[0];
  if (!r) throw new Error('the staged world has no realm 0');
  return r;
}
/** The hero of a state with the id the hero `x` has. */
function heroIn(G: Obj, x: Obj): Obj {
  const h = objects(G['characters']).find((c) => c['id'] === x['id']);
  if (!h) throw new Error(`the staged state has no hero ${String(x['id'])}`);
  return h;
}
/** The wages Early Winter charges realm 0 (its companies' and its heroes'), on a copy of `G`. */
function theWagesEarlyWinterCharges(G: Obj): number {
  const W = copyOf(G);
  const tc = createTurnContext(W, [], Number(W['turn']) || 1);
  kcRng.seed(1);
  quietly(() => {
    earlyWinterCharmsFadeTaxesWagesRaidersMusterAndGarrisonDrill(tc as unknown as TurnContext);
  });
  const charged = realmZeroIn(W)['_lastWages'];
  if (!isObj(charged)) throw new Error('Early Winter charged realm 0 no wages');
  return Number(charged['armyWages']) + Number(charged['heroWages']);
}
/** A staged world's copy of `g` with `edit` made to it, as saved, and realm 0's report on it. */
function editedAndReported(g: Obj, edit: (G: Obj) => void): World {
  const G = copyOf(g);
  edit(G);
  return quietly(() => savedAndReported(G));
}
/** A discovery of the content, as a realm holds it. */
function aDiscovery(id: string): Obj {
  const d = objects(SAGE_DISCOVERIES_P).find((x) => x['id'] === id);
  if (!d) throw new Error(`the discoveries have no ${id}`);
  return copyOf(d);
}

/** The treasury ledger (computeOrderLedgerP, on realm 0's report as the engine builds it from each world) against the
 *  turn: what it takes from realm 0's treasury as the orders' phase is played (the treasury after the phase played
 *  without them, less the treasury after it with them), and what they add to the wages Early Winter charges (its
 *  reckoning after the phase with them, less after it without them, each hero who served before at his wage without
 *  them: the companies and heroes they bring). Each kind of THE_LEDGERS_THE_TURN_AGREES_WITH and
 *  THE_LEDGERS_THE_TURN_DISAGREES_WITH is one hero's order, in a province of his own, in a world of its own. */
export function theLedgerAgainstTheTurn(c: TheForecasts): ALedgerComparison[] {
  const { g, king, capital, land, at } = aWorldForTheOrders();
  const free = land.filter((p) => p !== capital);
  // (settled by Humans, its garrison empty: a seeded world's races differ after another world is made in the process)
  const take = (...types: string[]): Obj => {
    const p = free.shift();
    if (!p) throw new Error('the staged world has too few provinces for the ledgers');
    p['race'] = 'Human';
    p['garrisonArmies'] = [];
    p['armyTypes'] = types;
    return p;
  };
  let unitN = 0;
  const company = (type: string): Obj => ({
    type,
    quality: 'Average',
    race: 'Human',
    unitName: `Ledger Company ${String(unitN++)}`,
  });
  const recruit = (...ticks: string[]): AnOrderInItsFields => ({ action: 'Recruit Armies', target: ticks.join(',') });
  const beast = 'Great Bears';
  if (!(KC_UNIT_CLASS as Record<string, readonly string[]>)['creature']?.includes(beast))
    throw new Error(`${beast} are no creature`);
  interface AStagedLedger {
    readonly kind: AKindOfLedger;
    readonly hero: Obj;
    readonly orders: readonly AnOrderInItsFields[];
    readonly edit?: (G: Obj) => void;
    /** a change to a copy of the report the ledger reads (an older report: the prices it names left out) */
    readonly onTheReport?: (report: Obj) => void;
  }
  const staged: AStagedLedger[] = [];
  const stage = (
    kind: AKindOfLedger,
    hero: Obj,
    orders: readonly AnOrderInItsFields[],
    edit?: (G: Obj) => void,
    onTheReport?: (report: Obj) => void,
  ) => staged.push({ kind, hero, orders, ...(edit ? { edit } : {}), ...(onTheReport ? { onTheReport } : {}) });
  stage('a company of the province raised into his column', at(take('Men-at-Arms')), [recruit('Men-at-Arms|1')]);
  // the founder's capital raises two of a kind a turn (its armyTypes staged)
  capital['armyTypes'] = ['Yeoman Longbows'];
  stage('two companies of one kind raised at the capital', at(capital), [recruit('Yeoman Longbows|2')]);
  stage('a garrison company raised', at(take('Human Garrison')), [recruit('Human Garrison|1')]);
  {
    const p = take();
    const band = { ...company('Free Lances'), id: 'merc_staged_ledger', location: p['id'], isSea: false };
    g['mercenaries'] = [...objects(g['mercenaries']), band];
    stage('a mercenary band hired', at(p), [recruit(`merc:${band.id}`)]);
  }
  // a wandering hero of the realm's creed, of some renown, in a province of his own; and the hero who hires him
  const wanderer = (p: Obj) => at(p, { player: null, alignment: 'Good', skills: { melee: 3, tactical: 2 } });
  {
    const p = take();
    const w = wanderer(p);
    stage('a wandering hero hired', at(p), [{ action: 'Hire Hero', target: String(w['id']) }]);
  }
  {
    const p = take();
    const w = wanderer(p);
    stage(
      'a wandering hero hired by a realm with Granaries',
      at(p),
      [{ action: 'Hire Hero', target: String(w['id']) }],
      (G) => {
        realmZeroIn(G)['discoveries'] = [aDiscovery('sd17')];
      },
    );
  }
  {
    // in its world, a hundred more heroes of the realm, each paid 5g: their savings fill Granaries' cap (5% of the
    // realm's base tax), so the hero hired pays his whole wage
    const p = take();
    const w = wanderer(p);
    stage(
      'a wandering hero hired by a realm with Granaries, past its cap',
      at(p),
      [{ action: 'Hire Hero', target: String(w['id']) }],
      (G) => {
        realmZeroIn(G)['discoveries'] = [aDiscovery('sd17')];
        const heroes: unknown[] = Array.isArray(G['characters']) ? G['characters'] : [];
        const one = heroIn(G, w);
        for (let i = 0; i < 100; i++)
          heroes.push({ ...copyOf(one), id: heroes.length, name: `Staged Retainer ${String(i)}`, player: 0, pay: 5 });
      },
    );
  }
  {
    // two wanderers hired in two seasons, more heroes of the realm leaving Granaries room for one gold: the first saves
    // it, the second pays his whole wage (the room read off a report on its world without them)
    const p = take();
    const [w1, w2] = [wanderer(p), wanderer(p)];
    stage(
      'two wandering heroes hired by a realm with Granaries, its room left for one',
      at(p),
      [
        { action: 'Hire Hero', target: String(w1['id']) },
        { action: 'Hire Hero', target: String(w2['id']) },
      ],
      (G) => {
        realmZeroIn(G)['discoveries'] = [aDiscovery('sd17')];
        const k = savedAndReported(copyOf(G)).report['kingdom'];
        const cuts =
          isObj(k) && Array.isArray(k['theHeroWageDiscoveriesCutsAndTheirRoom'])
            ? k['theHeroWageDiscoveriesCutsAndTheirRoom']
            : [];
        const room = Number(objects(cuts)[0]?.['theRoomLeftUnderItsCap']);
        if (!(room > 1)) throw new Error(`Granaries' room is ${String(room)}, not above 1g`);
        const heroes: unknown[] = Array.isArray(G['characters']) ? G['characters'] : [];
        const one = heroIn(G, w1);
        for (let i = 0; i < room - 1; i++)
          heroes.push({ ...copyOf(one), id: heroes.length, name: `Staged Steward ${String(i)}`, player: 0, pay: 5 });
      },
    );
  }
  {
    // a wanderer of proven skill (a wage above 3g): Inspiring Leadership pays no hero more than 3g
    const p = take();
    const w = at(p, { player: null, alignment: 'Good', skills: { melee: 9, tactical: 9, spy: 6 } });
    stage(
      'a wandering hero hired by a realm with Inspiring Leadership',
      at(p),
      [{ action: 'Hire Hero', target: String(w['id']) }],
      (G) => {
        realmZeroIn(G)['discoveries'] = [aDiscovery('sd38')];
      },
    );
  }
  const supplyDepots = (G: Obj) => {
    realmZeroIn(G)['discoveries'] = [aDiscovery('sd55')];
  };
  stage(
    'a company raised by a realm with Supply Depots, under its cap',
    at(take('Men-at-Arms')),
    [recruit('Men-at-Arms|1')],
    supplyDepots,
  );
  {
    // in its world, a hero of the realm elsewhere leading a hundred levies: their savings fill the cap (5% of the
    // realm's base tax)
    const host = at(take());
    const levies = Array.from({ length: 100 }, () => company('Shieldwall Levies'));
    stage(
      'a company raised by a realm with Supply Depots, past its cap',
      at(take('Men-at-Arms')),
      [recruit('Men-at-Arms|1')],
      (G) => {
        supplyDepots(G);
        heroIn(G, host)['armies'] = copyOf(levies);
      },
    );
    // a company mustered to the garrison draws on the cap too
    stage(
      'a company mustered to the garrison by a realm with Supply Depots, past its cap',
      at(take('Men-at-Arms')),
      [recruit('Men-at-Arms|1', 'to:garrison')],
      (G) => {
        supplyDepots(G);
        heroIn(G, host)['armies'] = copyOf(levies);
      },
    );
    // the levies leave the depots room for one gold: the first of two companies saves it, the second pays its whole
    // wage (the room read off a report on its world without them)
    const lancer = at(capital);
    stage(
      'two companies raised at the capital by a realm with Supply Depots, its room left for one',
      lancer,
      [recruit('Yeoman Longbows|2')],
      (G) => {
        supplyDepots(G);
        const k = savedAndReported(copyOf(G)).report['kingdom'];
        const cuts =
          isObj(k) && Array.isArray(k['theUpkeepDiscoveriesCutsAndTheirRoom'])
            ? k['theUpkeepDiscoveriesCutsAndTheirRoom']
            : [];
        const room = Number(objects(cuts)[0]?.['theRoomLeftUnderItsCap']);
        if (!(room > 1)) throw new Error(`the depots' room is ${String(room)}, not above 1g`);
        heroIn(G, host)['armies'] = Array.from({ length: room - 1 }, () => company('Shieldwall Levies'));
      },
    );
  }
  stage(
    'a company raised by a realm with Supply Depots, on a report older than its room',
    at(take('Men-at-Arms')),
    [recruit('Men-at-Arms|1')],
    (G) => {
      supplyDepots(G);
      // (a Neutral realm, whose creed cuts no wage: a report older than the room is older than Shield of the Realm,
      // and the staged realm 0 is Good)
      realmZeroIn(G)['alignment'] = 'Neutral';
    },
    (report) => {
      const k = report['kingdom'];
      if (isObj(k)) {
        delete k['theUpkeepDiscoveriesCutsAndTheirRoom'];
        delete k['theHalfGoldsCarriedOnItsOwnGround'];
      }
    },
  );
  {
    // (a Neutral realm, whose creed cuts no wage: a Good realm's company on its own ground pays 1g, and the Host-Leader
    // cuts no company below 1g (R-172), so his cut, and the ledger's limit, would not show)
    const hostLeader = at(take('Men-at-Arms'));
    stage(
      "a company raised into the Host-Leader's column, on a report that doesn't name him (the titles not yet public)",
      hostLeader,
      [recruit('Men-at-Arms|1')],
      (G) => {
        realmZeroIn(G)['alignment'] = 'Neutral';
        G['_minorHolders'] = { hostleader: { charId: hostLeader['id'] } };
      },
    );
  }
  {
    // the titles public (turn 5): he leads the most companies, so the report names him in his minorHeld
    const hostLeader = at(take('Men-at-Arms'));
    const host = Array.from({ length: 40 }, () => company('Shieldwall Levies'));
    stage(
      "a company raised into the Host-Leader's column, the report naming him (the titles public)",
      hostLeader,
      [recruit('Men-at-Arms|1')],
      (G) => {
        G['turn'] = Math.max(5, Number(G['turn']) || 1);
        heroIn(G, hostLeader)['armies'] = copyOf(host);
        G['_minorHolders'] = { hostleader: { charId: hostLeader['id'] } };
      },
    );
  }
  stage('a beast raised by a Druid 5 hero', at(take(beast), { skills: { druid: 5 } }), [recruit(`${beast}|1`)]);
  stage('a beast raised by a Druid 6 hero', at(take(beast), { skills: { druid: 6 } }), [recruit(`${beast}|1`)]);
  // a Wonder raised before Wonders were sited stands wherever it is (gdActiveFor): its beasts pay half wages
  // (a beast of an odd wage, 5g: halved, then the depots' 1g, as the turn takes them, 1g; the other way round, 2g)
  stage(
    'a beast raised by a Druid 6 hero of a realm with Supply Depots, under its cap',
    at(take('Unicorn Herd'), { skills: { druid: 6 } }),
    [recruit('Unicorn Herd|1')],
    supplyDepots,
  );
  stage('a company of the province raised by a Druid 6 hero', at(take('Men-at-Arms'), { skills: { druid: 6 } }), [
    recruit('Men-at-Arms|1'),
  ]);
  stage(
    'a company raised by the Champion of the People, the report naming him',
    at(take('Men-at-Arms'), { merits: 9999 }),
    [recruit('Men-at-Arms|1')],
    (G) => {
      G['turn'] = Math.max(5, Number(G['turn']) || 1);
    },
  );
  {
    // the Host-Leader named, raising a garrison company: it joins no column, so it pays its whole wage
    const hostLeader = at(take('Human Garrison'));
    const host = Array.from({ length: 40 }, () => company('Shieldwall Levies'));
    stage(
      'a garrison company raised by the Host-Leader, the report naming him',
      hostLeader,
      [recruit('Human Garrison|1')],
      (G) => {
        G['turn'] = Math.max(5, Number(G['turn']) || 1);
        heroIn(G, hostLeader)['armies'] = copyOf(host);
        G['_minorHolders'] = { hostleader: { charId: hostLeader['id'] } };
      },
    );
  }
  stage(
    'a beast raised by a Druid 5 hero of a realm whose Druidic Wonder stands',
    at(take(beast), { skills: { druid: 5 } }),
    [recruit(`${beast}|1`)],
    (G) => {
      const r = realmZeroIn(G);
      r['alignment'] = 'Druidic';
      r['discoveries'] = [{ id: 'gd' }];
      delete r['gdProvinceId'];
    },
  );
  {
    const p = take('Stone Giants');
    p['features'] = [{ name: 'Staged Stones', index: 0, ritualSite: true, discovered: true, sacredTo: 0 }];
    stage('the Rite of the Wild Hunt', at(p), [{ action: 'Perform Rite', target: 'Wild Hunt' }], (G) => {
      realmZeroIn(G)['alignment'] = 'Pagan';
    });
  }
  {
    // the Broker buys word from a province of a Neutral realm (the king gives it): its price, from the report's
    // prices, or its row's on a report that names none
    const spy = [{ action: 'Broker', target: `spy:${String(take()['id'])}` }];
    const neutral = (G: Obj) => {
      realmZeroIn(G)['alignment'] = 'Neutral';
    };
    stage('word bought from a province by the Broker', king, spy, neutral);
    stage('word bought from a province, on a report that names no price', king, spy, neutral, (report) => {
      const prices = report['orderPrices'];
      if (isObj(prices)) delete prices['brokerSpy'];
    });
  }
  // Shield of the Realm: a Good realm's new companies in a province it holds pay half, the half golds carried
  // on from its companies the report counted
  const good = (G: Obj) => {
    realmZeroIn(G)['alignment'] = 'Good';
  };
  stage(
    'a company of the province raised into his column by a Good realm',
    at(take('Men-at-Arms')),
    [recruit('Men-at-Arms|1')],
    good,
  );
  stage(
    'a garrison company and a company of the province raised by a Good realm',
    at(take('Men-at-Arms', 'Human Garrison')),
    [recruit('Men-at-Arms|1', 'Human Garrison|1')],
    good,
  );
  {
    const p = take();
    const band = { ...company('Free Lances'), id: 'merc_staged_ledger_good', location: p['id'], isSea: false };
    g['mercenaries'] = [...objects(g['mercenaries']), band];
    stage('a mercenary band hired by a Good realm', at(p), [recruit(`merc:${band.id}`)], good);
  }
  const goldOf = (G: Obj) => Number(realmZeroIn(G)['gold']);
  return staged.map((s) => {
    const world = editedAndReported(g, s.edit ?? (() => undefined));
    const orders = { [String(s.hero['id'])]: s.orders };
    const without = theTurnPlaysThePhases(world.state, {}).G;
    const withThem = theTurnPlaysThePhases(world.state, orders).G;
    // (the wage of each hero who served before, as it was without the orders: a skill he gains by them, at the dice's
    // will, raises his wage, which is no wage the orders bring)
    const served = new Map(
      objects(without['characters'])
        .filter((h) => h['player'] === 0)
        .map((h) => [h['id'], h['pay']]),
    );
    for (const h of objects(withThem['characters'])) if (served.has(h['id'])) h['pay'] = served.get(h['id']);
    const turn = {
      spend: goldOf(without) - goldOf(withThem),
      'new wages': theWagesEarlyWinterCharges(withThem) - theWagesEarlyWinterCharges(without),
    };
    const report = copyOf(world.report);
    s.onTheReport?.(report);
    return { ...compare(s.kind, c.theLedgerOn(report, orders), { answer: turn, changed: false }), kind: s.kind };
  });
}

/** The Practice Skill orders the note cases stage, each by a hero practising Melee alone in a province of his own, in a
 *  world of its own; the note and the turn agree on each (R-134): a Human of a Human realm too (the
 *  turn's quick learner, ×1.5, on the base and his realm's discoveries both) and a hero at level 5 (the turn makes no
 *  roll). */
export const THE_PRACTICE_NOTES_THE_TURN_AGREES_WITH = [
  'an Elven hero of a Human realm at Melee 0',
  'an Elven hero of a Human realm at Melee 1',
  'an Elven hero of a Human realm at Melee 2',
  'an Elven hero of a Human realm at Melee 3',
  'an Elven hero of a Human realm at Melee 4',
  'a Human hero of an Elven realm at Melee 2',
  'an Elven hero at Melee 0, his realm with Astronomical Tables',
  'an Elven hero at Melee 1, his realm with Blooded Retinues (Melee and Archery)',
  'an Elven hero at Melee 1, his realm with Tradecraft Manuals (Spy and Thief)',
  'a Human hero of a Human realm at Melee 2',
  'a Human hero of a Human realm at Melee 0, his realm with Astronomical Tables',
  'an Elven hero of a Human realm at Melee 5',
] as const;
export type AKindOfPracticeNote = (typeof THE_PRACTICE_NOTES_THE_TURN_AGREES_WITH)[number];
/** One staged Practice Skill order compared: the chance the note quotes, the level it names and whether it says he
 *  learns as a Human of a Human realm, and the chance the turn rolls against at the level it reads and whether it
 *  counts him a quick learner (none: it makes no roll); with its kind. */
export interface APracticeNoteComparison extends Comparison {
  readonly kind: AKindOfPracticeNote;
}
/** The chance a Practice Skill note quotes, the level it names ("Improvement: N% at <skill> L.") and whether it says he
 *  learns half as fast again (a Human of a Human realm); or that no roll is made at his level ("No roll is made: …, and
 *  <skill> is at L."); from its words. */
function theNotesChance(markup: string): Obj {
  const words = theWordsOf(markup);
  const said = /Improvement: (\d+)% at \S+ (\d+)\./.exec(words);
  if (said)
    return {
      chance: Number(said[1]),
      level: Number(said[2]),
      'a quick learner': words.includes('A Human of a Human realm learns half as fast again'),
    };
  const none = /No roll is made: practice raises a skill only to level 5, and \S+ is at (\d+)\./.exec(words);
  if (none) return { chance: '(no roll: drilled as far as practice can take it)', level: Number(none[1]) };
  return { '(the note says)': words };
}
const THE_PRACTICE_ROLLS = ['a hero practises a skill and improves', 'a hero practises a skill but makes no progress'];
/** The chance the turn rolls a hero's practice against, and the level it reads, from the line it writes of him. */
function theTurnsChance(facts: readonly Obj[], heroName: unknown): Obj {
  const his = facts.filter((f) => f['heroName'] === heroName);
  const rolled = his.find((f) => THE_PRACTICE_ROLLS.includes(String(f['kind'])));
  if (rolled) {
    const why = isObj(rolled['theChance']) ? rolled['theChance'] : {};
    return { chance: rolled['chance'], level: why['level'], 'a quick learner': rolled['quickLearner'] === true };
  }
  if (his.some((f) => f['kind'] === 'a skill is drilled as far as practice can take it'))
    return { chance: '(no roll: drilled as far as practice can take it)', level: 5 };
  return { '(the turn says)': his.map((f) => String(f['kind'])).join('; ') };
}

/** The Practice Skill note (orderChanceNote, on realm 0's report as the engine builds it from each world) against the
 *  chance the turn rolls (its phase played on a copy of the state): each kind of
 *  THE_PRACTICE_NOTES_THE_TURN_AGREES_WITH, its race, its realm's race and its discoveries staged. */
export function thePracticeNoteAgainstTheTurn(c: TheForecasts): APracticeNoteComparison[] {
  const { g, capital, land, at } = aWorldForTheOrders();
  const free = land.filter((p) => p !== capital);
  const take = (): Obj => {
    const p = free.shift();
    if (!p) throw new Error('the staged world has too few provinces for the practice notes');
    return p;
  };
  const realmOf =
    (race: string, discoveries: readonly string[] = []) =>
    (G: Obj) => {
      const r = realmZeroIn(G);
      r['race'] = race;
      r['discoveries'] = discoveries.map(aDiscovery);
    };
  const staged: [AKindOfPracticeNote, string, number, (G: Obj) => void][] = [
    ...[0, 1, 2, 3, 4].map((l): [AKindOfPracticeNote, string, number, (G: Obj) => void] => [
      // (each name of the list, as its level makes it)
      THE_PRACTICE_NOTES_THE_TURN_AGREES_WITH[l] ?? 'an Elven hero of a Human realm at Melee 0',
      'Elven',
      l,
      realmOf('Human'),
    ]),
    ['a Human hero of an Elven realm at Melee 2', 'Human', 2, realmOf('Elven')],
    ['an Elven hero at Melee 0, his realm with Astronomical Tables', 'Elven', 0, realmOf('Human', ['sd26'])],
    [
      'an Elven hero at Melee 1, his realm with Blooded Retinues (Melee and Archery)',
      'Elven',
      1,
      realmOf('Human', ['sd76']),
    ],
    [
      'an Elven hero at Melee 1, his realm with Tradecraft Manuals (Spy and Thief)',
      'Elven',
      1,
      realmOf('Human', ['sd61']),
    ],
    ['a Human hero of a Human realm at Melee 2', 'Human', 2, realmOf('Human')],
    [
      'a Human hero of a Human realm at Melee 0, his realm with Astronomical Tables',
      'Human',
      0,
      realmOf('Human', ['sd26']),
    ],
    ['an Elven hero of a Human realm at Melee 5', 'Elven', 5, realmOf('Human')],
  ];
  const heroes = staged.map(([, race, level]) => at(take(), { race, skills: { melee: level } }));
  return staged.map(([kind, , , edit], i) => {
    const hero = heroes[i] ?? {};
    const world = editedAndReported(g, edit);
    const card = objects(world.report['characters']).find((h) => h['id'] === hero['id']);
    if (!card) throw new Error(`the staged report has no hero for ${kind}`);
    const orders = { [String(hero['id'])]: [{ action: 'Practice Skill', target: 'melee' }] };
    const note: unknown = c.thePracticeNoteOn(world.report, orders, card, 0);
    const turn = theTurnsChance(theTurnPlaysThePhases(world.state, orders).facts, hero['name']);
    return { ...compare(kind, theNotesChance(String(note)), { answer: turn, changed: false }), kind };
  });
}

/** The comrades the co-trainer cases stage, each beside (or near) a hero practising Melee 1 in a season, in a province
 *  of his own: whether his Practice Skill field reads the comrade's Melee as the skill practised beside him, and
 *  whether the turn counts the comrade as one he practises with (a peer, a mentor or a pupil). */
export const THE_COMRADES_AT_PRACTICE = [
  'a comrade practising Melee beside him in the same season',
  'a comrade of a higher level practising Melee beside him',
  'a comrade of a lower level practising Melee beside him',
  'a comrade practising Archery beside him',
  'a comrade practising Melee beside him in another season',
  'a comrade practising Melee in the province next door',
  'a comrade who marched to him the season before',
  'a comrade who marched away the season before',
  'a fallen comrade practising Melee beside him',
  'a hero of another realm practising Melee beside him',
] as const;
export type AKindOfComradeAtPractice = (typeof THE_COMRADES_AT_PRACTICE)[number];
/** One staged comrade compared: whether the form and the turn count him as practising Melee with the hero; with its
 *  kind. */
export interface AComradeAtPracticeComparison extends Comparison {
  readonly kind: AKindOfComradeAtPractice;
}
/** Whether the turn counts the hero `comrade` as one `heroName` practises with: named among his peers, as his mentor
 *  or among his pupils, in the line it writes of his practice. */
function theTurnCountsHimBeside(facts: readonly Obj[], heroName: unknown, comrade: unknown): boolean {
  const rolled = facts.find((f) => f['heroName'] === heroName && THE_PRACTICE_ROLLS.includes(String(f['kind'])));
  if (!rolled) throw new Error(`the turn rolled no practice for ${String(heroName)}`);
  const why = isObj(rolled['theChance']) ? rolled['theChance'] : {};
  const peers: unknown[] = Array.isArray(why['peerNames']) ? why['peerNames'] : [];
  return (
    peers.includes(comrade) ||
    why['mentorName'] === comrade ||
    objects(rolled['pupils']).some((p) => p['name'] === comrade)
  );
}

/** The comrades a hero's Practice Skill field counts as practising beside him (practiceCompanionSkill, on realm 0's
 *  report as the engine builds it, its fields holding the orders staged) against the co-trainers the turn counts (its
 *  phases played on a copy of the state): each kind of THE_COMRADES_AT_PRACTICE, the hero and his comrade each in a
 *  province of their own (and the one next door). */
export function theCoTrainersAgainstTheTurn(c: Copies): AComradeAtPracticeComparison[] {
  const { g, capital, land, at, nextTo } = aWorldForTheOrders();
  const used = new Set<unknown>([capital['id']]);
  /** A province of the realm and one next door, neither used before (the heroes of another case stand there with no
   *  orders: they practise beside no one). */
  const aPair = (): [Obj, Obj] => {
    for (const p of land) {
      if (used.has(p['id'])) continue;
      const next = nextTo(p).find((q) => land.includes(q) && !used.has(q['id']));
      if (!next) continue;
      used.add(p['id']).add(next['id']);
      return [p, next];
    }
    throw new Error('the staged world has too few provinces for the co-trainers');
  };
  const practise = (skill = 'melee'): AnOrderInItsFields => ({ action: 'Practice Skill', target: skill });
  const rest: AnOrderInItsFields = { action: 'Rest', target: '' };
  const march = (to: Obj): AnOrderInItsFields => ({ action: 'Move', target: `prov:${String(to['id'])}` });
  interface AStagedComrade {
    readonly kind: AKindOfComradeAtPractice;
    readonly hero: Obj;
    readonly comrade: Obj;
    /** The season the hero practises in. */
    readonly ph: number;
    readonly orders: Record<string, readonly AnOrderInItsFields[]>;
  }
  const staged: AStagedComrade[] = [];
  const stage = (
    kind: AKindOfComradeAtPractice,
    where: (here: Obj, next: Obj) => [Obj, Obj],
    heroOrders: readonly AnOrderInItsFields[],
    comradeOrders: readonly AnOrderInItsFields[],
    comradeFields: Obj = {},
  ) => {
    const [here, next] = aPair();
    const [heroAt, comradeAt] = where(here, next);
    const hero = at(heroAt, { race: 'Elven', skills: { melee: 1, archery: 1 } });
    const comrade = at(comradeAt, { race: 'Elven', skills: { melee: 1, archery: 1 }, ...comradeFields });
    staged.push({
      kind,
      hero,
      comrade,
      ph: heroOrders.length - 1,
      orders: { [String(hero['id'])]: heroOrders, [String(comrade['id'])]: comradeOrders },
    });
  };
  const beside = (here: Obj): [Obj, Obj] => [here, here];
  const apart = (here: Obj, next: Obj): [Obj, Obj] => [here, next];
  stage('a comrade practising Melee beside him in the same season', beside, [practise()], [practise()]);
  stage('a comrade of a higher level practising Melee beside him', beside, [practise()], [practise()], {
    skills: { melee: 3 },
  });
  stage('a comrade of a lower level practising Melee beside him', beside, [practise()], [practise()], {
    skills: { melee: 0 },
  });
  stage('a comrade practising Archery beside him', beside, [practise()], [practise('archery')]);
  stage('a comrade practising Melee beside him in another season', beside, [practise()], [rest, practise()]);
  stage('a comrade practising Melee in the province next door', apart, [practise()], [practise()]);
  {
    const [here, next] = aPair();
    const hero = at(here, { race: 'Elven', skills: { melee: 1 } });
    const comrade = at(next, { race: 'Elven', skills: { melee: 1 } });
    staged.push({
      kind: 'a comrade who marched to him the season before',
      hero,
      comrade,
      ph: 1,
      orders: { [String(hero['id'])]: [rest, practise()], [String(comrade['id'])]: [march(here), practise()] },
    });
  }
  {
    const [here, next] = aPair();
    const hero = at(here, { race: 'Elven', skills: { melee: 1 } });
    const comrade = at(here, { race: 'Elven', skills: { melee: 1 } });
    staged.push({
      kind: 'a comrade who marched away the season before',
      hero,
      comrade,
      ph: 1,
      orders: { [String(hero['id'])]: [rest, practise()], [String(comrade['id'])]: [march(next), practise()] },
    });
  }
  // (fallen in the turn just played: the report still lists him, as fallen)
  stage('a fallen comrade practising Melee beside him', beside, [practise()], [practise()], {
    alive: false,
    killedThisTurn: true,
  });
  stage('a hero of another realm practising Melee beside him', beside, [practise()], [practise()], { player: 1 });
  const world = quietly(() => savedAndReported(g));
  return staged.map((s) => {
    const card = objects(world.report['characters']).find((h) => h['id'] === s.hero['id']);
    if (!card) throw new Error(`the staged report has no hero for ${s.kind}`);
    const companion: unknown = c.thePracticeCompanionOn(world.report, s.orders, card, s.ph);
    const facts = theTurnPlaysThePhases(world.state, s.orders).facts;
    return {
      ...compare(s.kind, companion === 'melee', {
        answer: theTurnCountsHimBeside(facts, s.hero['name'], s.comrade['name']),
        changed: false,
      }),
      kind: s.kind,
    };
  });
}
