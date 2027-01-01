// ── THE TURN'S CONTEXT ────
// What the turn's helpers share with resolveTurn (src/engine/run-turn.ts): the state
// being changed, the GM's log and its collectors, and the phase being resolved. resolveTurn makes one each turn, just
// after it parses the save, and passes it first to every lifted helper that needs it; a helper that needs none keeps
// its arguments. An object (the state, a collector) joins it by reference. A value resolveTurn changes as the turn goes
// on (_logCtx, _currentPhase, _afterPhases) is read and written as turnContext.<name> everywhere, so every reader sees
// the value as it is now. No dice and no clock: the dice are kcRng's.
//   G                         the game's state, parsed: the working copy the turn changes
//   freshPlayers              the game's slot rows, as loaded
//   expectedTurnToRun         the turn being run
//   whatTheSavesUpgradeFound  what the save's upgrade found as the turn began (none, for a test's context)
// It is whole at birth: every field of TurnContext holds its start value, the one resolveTurn gave it
// before the first phase, as tests/lib/the-fields-resolve-turn-adds-to-the-turns-context.ts writes them; the stages
// that make a field afresh each turn (the war fronts, the merge's records) make it then. The helpers keep
// resolveTurn's two-space indent.
// TurnContext, below the function, is the context's type; ALineAsEmitFilesIt, the type of a line of the log, is the
// events file's.
import type { Dispatch } from '../../schemas/orders-a-realm-submits.ts';
import type { Army, Character, GameState, Province } from '../../schemas/saved-game-state.ts';
import type {
  AFactNotForOneRealmAlone,
  ALineAsEmitFilesIt,
  EventButItsWords,
  TheFactForTheStatistics,
} from './events-and-their-audiences.ts';
import type { telOrdersFor, telRealmSnapshot } from './log-line-helpers.ts';
import type { WhatTheSavesUpgradeFound } from '../saves/upgrade-a-saved-game-and-check-it.ts';
import type { AHerosMaximumHpInItsParts } from '../heroes/skills-and-hp.ts';
import type { TheBandOfAnArmysSize } from '../../content/the-sight-rules-numbers-an-armys-size-band-spotting-an-enemy-in-an-owned-province-and-a-spys-success.ts';
import type { ALineTheOrderMergeHeld } from './the-facts-the-lines-before-the-first-phase-record.ts';
import { KC_SEASONS } from '../../content/kingdoms-call-data.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { isBotRow } from '../bots/setup.ts';

// Generic in the state it is handed: resolveTurn hands it the parsed save, and a test the part of a
// world it stages. Its return is TurnContext, its state the one handed.
export function createTurnContext<TheState>(
  G: TheState,
  freshPlayers: TheGamesSlotRow[],
  expectedTurnToRun: number,
  whatTheSavesUpgradeFound: WhatTheSavesUpgradeFound = nothingTheSavesUpgradeFound(),
): Omit<TurnContext, 'G'> & { G: TheState } {
  const turnLog: ALineAsEmitFilesIt[] = [];
  return {
    G,
    freshPlayers,
    expectedTurnToRun,
    turnLog,
    // Current character context, set by processOrder: the hero a line naming THE_HERO_WHOSE_ORDER_IS_RESOLVING is
    // filed under (when the line reaches his realm), and the phase of a line that names none
    _logCtx: { charId: null, phase: null },
    // the phase currently being resolved. _logCtx is cleared to null between characters and after
    // resolveStalledBattles, so a skill-rise earned in a phase-pipeline STAGE
    // (force-march reinforcement, defend-reaction, pursuit movement) — outside processOrder — would
    // otherwise be deferred with phase null and land under END OF TURN. This is the reliable
    // fallback.
    _currentPhase: null,
    // once the phase loop has finished, EVERY remaining line of the turn is an end-of-turn line (Mass
    // Healing, couriers, wages, de-consecration, max-HP sync …). _logCtx and _currentPhase are both
    // null by then, and a null phase was being filed under SPRING in the character sections of both
    // reports. This flag makes emit stamp phase 99 ("End of Turn") for anything emitted after the
    // pipeline, so no end-of-turn event can be reported a year early again.
    _afterPhases: false,
    // what the save's upgrade found (a retired discovery taken, a hero carried over to the earned-HP pool): the turn's
    // end tells the GM and the realms, and the save keeps none of it
    whatTheSavesUpgradeFound,
    // ── MERCENARY BAND IDS ── a band made this turn is `merc_t<turn>_<n>`, counted
    // afresh each turn: no clock and no dice, so the turn's dice don't depend on how many bands it makes.
    // The `merc_` prefix is what the hire code tests for, and an older save's `merc_<ms>_<b36>` ids can't
    // meet these. The turn is the one being run (expectedTurnToRun), not G.turn, which advances mid-turn.
    _mercIds: { n: 0 },
    // ── TELEMETRY ── the situation of every realm BEFORE anything happens this turn, and
    // the facts for the statistics the turn files in its order (battles, lair fights, captures, deaths, spells:
    // recordForTheStatistics). Written to turn_events after the save, one row per realm — see
    // writeTurnTelemetry at the end of runTurn.
    _tel: {
      pre: {},
      orders: {},
      factsInTheTurnsOrder: [],
    },
    // Which commanders fought in each battle, keyed by provinceId@phase. Every battle line carries a
    // SINGLE charId — the attacker's (via _logCtx) for a fresh fight, or the ranking live force for a
    // resumed stalled battle. This map lets that report re-file the fight under THIS player's own
    // commander who fought there.
    battleCommanders: {},
    // Every character who stood in a field battle, by id → the phase it was fought in (a maintainer's decision
    // of 8 October 2026). That is both leaders AND every armed character of either side standing on the ground,
    // so a general pooled in as a reinforcement counts too. ONE BATTLE PER PHASE reads it: a chase
    // already under way waits when its hunter has fought this phase — as the attacker OR the defender.
    fieldBattlePhase: {},
    // Each general's last battle between hosts this turn, by id: the phase it was fought in and whether his side won
    // (R-582: a march ordered "only if I won the battle before it" reads it).
    theLastBattleEachGeneralFought: {},
    // the move pools, the seasons, the recruits and the sightings: made here, once a turn; the stage before the bots plan
    // (movePoolsPerTurnTrackers…) fills the pools
    movePoints: {},
    seaMovePoints: {},
    seaMoveActive: {},
    seaCap: {},
    moveMax: {},
    seaMoveMax: {},
    SEASONS: KC_SEASONS.slice(),
    recruitedThisTurn: {},
    _intrusionAcc: new Map(),
    // while a battle (or its carry-on series) is resolving, this holds the contested province's id so
    // trySkillGain can cap a combat skill to ONE gain per province-battle-series (carry-on battles
    // span phases, so a per-phase cap alone isn't enough). Cleared at every loop boundary between
    // fights.
    _combatSkillProv: null,
    // While a pre-battle duel is fought, each duellist's id → the foe's name, so a skill rise earned in it can say so
    // (resolveDuel sets it; trySkillGain reads it; a maintainer's decision of 13 October 2026).
    _duelFoes: null,
    _battleSeq: 0, // numbers each emitted battle so the player portal can fold it (emitBattle)
    // while a duel against a LOCAL CHIEFTAIN (a neutral guard) is resolving, this holds
    // {used:false}. The FIRST skill advance of that duel closes it for every skill — melee, archery and
    // thief could each roll before, so one chieftain could train three skills at once. Unlike
    // _combatSkillProv (which is per-skill) this cap is TOTAL: one advance per duel, whatever the
    // skill.
    _chieftainDuelGain: null,
    // incidental skill-rises (those NOT tied to a battle narrative) are buffered here and flushed at
    // the END of the phase, so a line like "…Explorer rises to level 1…" reads as the consequence it
    // is — reported after the move/action that earned it, not jumping ahead of it.
    _deferredSkillLogs: [],
    // set while the Hunting Rumours odds simulation runs fights in the background — no sandbox fight
    // may ever train a real skill (see simulateLairOdds).
    _pcSimulating: false,
    // Record killed armies into province grave pool for Skeletal Armies spell Elven army units of an
    // Elven KINGDOM that would fall in battle have a terrain-based chance to slip the field and make
    // for home instead of dying. The chance is decided here, at the moment of loss; the survivor is
    // DELIVERED at the end of the turn (see flushElvenEscapes), to the king's home province — or, if
    // that has been lost, the realm's wealthiest remaining province — so the destination reflects
    // final ownership. Desert/mountain 30%, plains 45%, forest/jungle 60%.
    _elvenEscapeQueue: [],
    _companiesSentOverland: [],
    // CLAIRVOYANCE watch snapshot. targetChar._clairvoyantBy is cleared at turn-end BEFORE the
    // per-player reports are built, so record each caster's active watch here (one per player — a new
    // casting replaces the old) to survive into report generation. { playerIndex: {charId, fromPhase}
    // }.
    clairWatch: {},
    presenceByPhase: [],
    hiddenByInvisibilityByPhase: [],
    // The shell has the reports built only once the turn is saved (_turnCommitted): the Spy-stealth step and
    // whatTheReportsRead (run-turn.ts) each run once, the stealth first.
    _reports: { stealthRolled: false, built: false },
    enteredThisPhase: {},
    _distCache: new Map(),
    // The Defend step (see flushDefendStep in the phase loop): true while the phase's non-moving orders
    // are still resolving; hosts raised meanwhile where a Defend general would answer wait in the queue.
    _tier0Open: false,
    _unitGainQueue: [],
    thePhaseEachStrandedDefenderWasLastToldIn: new Map(),
    _warFrontAtStart: new Map(),
    _warFrontProvs: new Set(),
    // the provinces a new stack of Terror was laid on this turn: the new turn tells each one's holder (R-574)
    theProvincesNewTerrorWasLaidOn: new Set(),
    lightLandMoves: {},
    lightSeaMoves: {},
    // each hero's maximum HP in its parts as a line last told it (R-249): resolveTurn reads every hero's as the turn
    // begins, and the max-HP sync names what changed since (everyHerosMaximumHpInItsPartsAsTheTurnBegins); a hero
    // made during the turn has none until the sync first reads his
    _maxHpPartsLastTold: new Map(),
    // the merge's records of what each realm sent (mergeTheRealmsSubmittedOrders…), empty until it runs
    diploDeclarations: {},
    reckoningCalls: new Set(),
    ransomsToPay: new Map(),
    staleOrderWarnings: [],
    safeStartRefused: [],
    discoveryChoicePicks: {},
    playerMessages: {},
    // ── BOT DIPLOMACY (Phase 2) — turn-start snapshot ── the bot realms, by their slot rows; resolveTurn
    // snapshots each one's identified rivals (_encountered, driven by fog-of-war) as it stands at the START
    // of the turn, so a bot declares war on the same cadence a human would: it reacts to what it knew going
    // into the turn, the declaration is applied at end of turn, and war stands next turn — reusing the
    // existing human war tempo.
    _botPlayerIdx: new Set((asItsGuardReadsIt(freshPlayers) ?? []).filter(isBotRow).map((p) => p.player_index)),
    _botEncounteredAtStart: {},
  };
}

/** What the upgrade found in a save that needed nothing: the start value of a test's context. */
function nothingTheSavesUpgradeFound(): WhatTheSavesUpgradeFound {
  return {
    retiredSageDiscoveriesRemoved: 0,
    heroesCarriedOverToTheEarnedHpPool: [],
    heroesWhoseMaximumHpAGiftSetAsideCut: [],
    whereTheSaveDiffersFromThisBuildsSchema: [],
    lairsRenamed: 0,
    guardiansCut: 0,
    heroesInARealmsServiceWhoseWanderingTagWasTakenOff: 0,
  };
}

// ── THE CONTEXT'S TYPES ────
// Types only: the build erases them, so the engine's files are the same with them. They are checked against the code
// that reads them in each file. A key of a hero, a province or a realm here is a plain number (the brands are the saved
// state's, src/schemas/).

/** A slot row of the game (game_players) as the turn reads it: the realm's index; its player's account (a bot has
 *  none); the orders it sent, as JSON or parsed, in the form of src/schemas/orders-a-realm-submits.ts or
 *  the older form; its last report (a row fetched without it reads as a bot's). */
export interface TheGamesSlotRow {
  player_index: number;
  user_id?: string | null | undefined;
  orders?: unknown;
  turn_report?: unknown;
}

/** The turn's telemetry: each realm's situation and orders before anything happens (snapshots, by realm), and the
 *  facts for the statistics in the turn's order (recordForTheStatistics files them; the views build the lists
 *  ui/gm/hall-of-fame.ts writes from them: src/views/the-statistics-of-the-turn.ts). */
export interface TurnTelemetry {
  pre: Record<number, ReturnType<typeof telRealmSnapshot>>;
  orders: Record<number, ReturnType<typeof telOrdersFor>>;
  factsInTheTurnsOrder: TheFactForTheStatistics[];
}

/** A hero seen where a realm will hear of it, gathered over the phases into one warning (intrusion-warnings.ts). */
export interface IntrusionSighting {
  targetPi: number;
  /** In a province the realm owns, or one it knows. */
  branch: string;
  actingName: string;
  acName: string;
  provName: string;
  provId: number;
  phases: number[];
  /** The force's rough size in each phase it was seen (its band's key). */
  forceByPhase: Record<number, TheBandOfAnArmysSize>;
}

/** An Elven unit that slipped the field, delivered home at the end of the turn (graves.ts, flushElvenEscapes). Its
 *  unit's name is the one it fell with, or one drawn for it (armyUnitName's, which its type gives as `undefined` where
 *  a pool's draw misses). */
export interface ElvenEscape {
  player: number;
  unit: { type: string; quality: string; race: string; unitName: string | undefined; strength?: number | undefined };
}

/** The turn's context: createTurnContext makes every field, each its start value; resolveTurn and the helpers it calls
 *  change them as the turn goes on. Keyed by a hero's id, a province's or a realm's index where the comment says "by". */
export interface TurnContext {
  /** The game's state, parsed: the working copy the turn changes. */
  G: GameState;
  /** The game's slot rows, as loaded. */
  freshPlayers: TheGamesSlotRow[];
  /** The turn being run (G.turn moves on during the turn). */
  expectedTurnToRun: number;
  /** The GM's log of the turn, which emit() fills. */
  turnLog: ALineAsEmitFilesIt[];
  /** The hero whose order is resolving, and its phase (null between orders). */
  _logCtx: { charId: number | null; phase: number | null };
  /** The phase being resolved (null before and after the phases). */
  _currentPhase: number | null;
  /** The phases are over: every later line is an end-of-turn line. */
  _afterPhases: boolean;
  /** The count behind this turn's new mercenary bands' ids. */
  _mercIds: { n: number };
  _tel: TurnTelemetry;
  /** The commanders who fought each battle, by `<province>@<phase>`. */
  battleCommanders: Record<string, number[]>;
  /** The phase each hero last stood in a field battle, by hero. */
  fieldBattlePhase: Record<number, number>;
  /** Each general's last battle between hosts this turn, by hero: its phase, and whether his side won (R-582). */
  theLastBattleEachGeneralFought: Record<number, { ph: number; won: boolean }>;
  /** Each hero's land move points left this turn, by hero. */
  movePoints: Record<number, number>;
  /** Each hero's sea move points left this turn, by hero. */
  seaMovePoints: Record<number, number>;
  /** Whether each hero can move by sea this turn, by hero. */
  seaMoveActive: Record<number, boolean>;
  /** How each hero crosses the sea this turn, by hero. */
  seaCap: Record<number, string>;
  /** Each hero's land move points for the whole turn, by hero. */
  moveMax: Record<number, number>;
  /** Each hero's sea move points for the whole turn, by hero. */
  seaMoveMax: Record<number, number>;
  /** The five phases' names. */
  SEASONS: string[];
  /** The units recruited this turn, by `<province>:<unit type>`. */
  recruitedThisTurn: Record<string, number>;
  /** The sightings for the intrusion warnings, by `<realm>|<hero>|<province>|<branch>`. */
  _intrusionAcc: Map<string, IntrusionSighting>;
  /** The province whose battle series is resolving (a combat skill rises once a series). */
  _combatSkillProv: number | null;
  /** While a duel is fought: each duellist's foe's name, by duellist. */
  _duelFoes: Map<number, string> | null;
  /** The number of the last battle emitted. */
  _battleSeq: number;
  /** While a duel against a local chieftain is fought: whether it has trained a skill yet. */
  _chieftainDuelGain: { used: boolean } | null;
  /** Skill rises held back to the end of the phase: each line's words or fact (a hero's experience
   *  line's fact) and its place (afterBattleIn: the province of the battle it follows). */
  _deferredSkillLogs: [AFactNotForOneRealmAlone, EventButItsWords & { afterBattleIn?: number | undefined }][];
  /** A simulated fight is running (the odds of a lair, a bot's forecast): no skill may rise. */
  _pcSimulating: boolean;
  /** A bot duel forecast has failed this turn and been told (once a turn: a console warning). Never saved. */
  _theDuelForecastsFailureWasToldThisTurn?: boolean;
  _elvenEscapeQueue: ElvenEscape[];
  /** The companies a beaten fleet sent overland to a garrison (navalSplitRetreat), handed back to the caller of the
   *  battle: one that rallied a garrison or a leaderless host into its pooled copy takes them off those lists, as it
   *  takes off the ships left ashore. Emptied before each such battle; never saved. */
  _companiesSentOverland: Army[];
  /** Each realm's Clairvoyance watch, by realm. */
  clairWatch: Record<number, { charId: number; fromPhase: number }>;
  /** The realms with a hero in each province at the start of each phase: by phase, then a Map by province. */
  presenceByPhase: Map<number, Set<number>>[];
  /** The heroes Invisibility hides at the start of each phase (R-155, R-158): by phase, a Set of their ids. A spy who
   *  stays reads nothing a hero does in a phase he was hidden as it began. */
  hiddenByInvisibilityByPhase: Set<number>[];
  /** Whether the Spy-stealth step has run (it comes first), and whether what the reports read has been handed
   *  over (whatTheReportsRead, once a turn). */
  _reports: { stealthRolled: boolean; built: boolean };
  /** The provinces each realm's heroes entered this phase, by realm. */
  enteredThisPhase: Record<number, Set<number>>;
  /** The phase a general on Defend on drowned ground was last told he is stranded in, by his id: two answers of his
   *  watch read the water in a phase, and he is told once. */
  thePhaseEachStrandedDefenderWasLastToldIn: Map<number, number>;
  /** Distances between provinces, by `<from>:<to>`. */
  _distCache: Map<string, number>;
  /** The phase's Defend step is open: hosts raised meanwhile wait in _unitGainQueue. */
  _tier0Open: boolean;
  _unitGainQueue: { c: Character; prov: Province }[];
  /** The province each hero's host stood in on a war front when the turn began, by hero. */
  _warFrontAtStart: Map<number, number>;
  /** Those provinces. */
  _warFrontProvs: Set<number>;
  /** The provinces a new stack of Terror was laid on this turn, by any source; one Spread Dread only renewed is not
   *  among them (R-574). */
  theProvincesNewTerrorWasLaidOn: Set<number>;
  /** Land moves made while travelling light (no armies), by hero. */
  lightLandMoves: Record<number, number>;
  /** Sea moves made while travelling light, by hero. */
  lightSeaMoves: Record<number, number>;
  /** Each hero's maximum HP in its parts as a line last told it, by hero (R-249: the line names what changed). */
  _maxHpPartsLastTold: Map<number, AHerosMaximumHpInItsParts>;
  /** Each realm's declarations this turn ('treat', 'enemy', …), by realm, then by the realm it is toward. */
  diploDeclarations: Record<number, Record<string, string>>;
  /** The realms that called the Reckoning this turn. */
  reckoningCalls: Set<number>;
  /** The ransoms each realm sent with its orders this turn (Pay the Ransom: its captives' ids), by realm (Ransom, R-407). */
  ransomsToPay: Map<number, number[]>;
  /** Lines held until the turn's log is ready: stale orders refused, a realm's concession, what was set aside. */
  staleOrderWarnings: ALineTheOrderMergeHeld[];
  /** The realms whose declarations the Safe Start refused this turn. */
  safeStartRefused: number[];
  /** Each realm's research choices (the pending pair's key → the lead kept), by realm. */
  discoveryChoicePicks: Record<number, Record<string, string>>;
  /** The dispatches each realm sent, by realm. */
  playerMessages: Record<number, Dispatch[]>;
  /** The bot realms. */
  _botPlayerIdx: Set<number>;
  /** The rivals each bot realm had identified when the turn began, by realm. */
  _botEncounteredAtStart: Record<number, number[]>;
  /** What the save's upgrade found as the turn began (src/engine/saves/), told at the turn's end. */
  whatTheSavesUpgradeFound: WhatTheSavesUpgradeFound;
}
