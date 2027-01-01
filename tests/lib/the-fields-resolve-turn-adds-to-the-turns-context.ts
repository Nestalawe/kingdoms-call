// The start value of each field of the turn's context, as a list the tests hold apart from the engine: the values
// unit/turn-context expects of createTurnContext (src/engine/turn/context.ts), which makes them all itself. No hero's
// line, no phase, the phases not over, and each collector empty. Only that test runs the list: every other test takes
// the context as createTurnContext makes it. The type below is how the tests' boards read a context.
//
// The list is JavaScript statements on `tc`, which read two names of the engine, handed in: KC_SEASONS (the data file)
// and isBotRow (engine/bots/setup.ts).
import vm from 'node:vm';

/** A turn's context (src/engine/turn/context.ts), as resolveTurn holds it while a turn runs. */
export interface TurnContext {
  G: Record<string, unknown>;
  freshPlayers: unknown[];
  expectedTurnToRun: number;
  turnLog: Record<string, unknown>[];
  _logCtx: { charId: unknown; phase: unknown };
  _currentPhase: number | null;
  _afterPhases: boolean;
  [name: string]: unknown;
}

/** The statements, on the context `tc`. */
const THE_FIELDS_RESOLVE_TURN_ADDS = `tc._logCtx={charId:null,phase:null}; tc._currentPhase=null; tc._afterPhases=false;
      tc.whatTheSavesUpgradeFound={retiredSageDiscoveriesRemoved:0, heroesCarriedOverToTheEarnedHpPool:[], heroesWhoseMaximumHpAGiftSetAsideCut:[], whereTheSaveDiffersFromThisBuildsSchema:[], lairsRenamed:0, guardiansCut:0, heroesInARealmsServiceWhoseWanderingTagWasTakenOff:0};
      tc._mercIds={n:0};
      tc._tel={pre:{}, orders:{}, factsInTheTurnsOrder:[]};
      tc.battleCommanders={}; tc.fieldBattlePhase={}; tc.theLastBattleEachGeneralFought={};
      tc.movePoints={}; tc.seaMovePoints={}; tc.seaMoveActive={}; tc.seaCap={}; tc.moveMax={}; tc.seaMoveMax={};
      tc.SEASONS=KC_SEASONS.slice(); tc.recruitedThisTurn={}; tc._intrusionAcc=new Map();
      tc._combatSkillProv=null; tc._duelFoes=null; tc._battleSeq=0; tc._chieftainDuelGain=null;
      tc._deferredSkillLogs=[]; tc._pcSimulating=false; tc._elvenEscapeQueue=[]; tc._companiesSentOverland=[];
      tc.clairWatch={}; tc.presenceByPhase=[]; tc.hiddenByInvisibilityByPhase=[]; tc._reports={stealthRolled:false,built:false};
      tc.enteredThisPhase={}; tc._distCache=new Map();
      tc._tier0Open=false; tc._unitGainQueue=[]; tc.thePhaseEachStrandedDefenderWasLastToldIn=new Map(); tc._warFrontAtStart=new Map(); tc._warFrontProvs=new Set(); tc.theProvincesNewTerrorWasLaidOn=new Set();
      tc.lightLandMoves={}; tc.lightSeaMoves={}; tc._maxHpPartsLastTold=new Map(); tc.diploDeclarations={}; tc.reckoningCalls=new Set();
      tc.ransomsToPay=new Map();
      tc.staleOrderWarnings=[]; tc.safeStartRefused=[]; tc.discoveryChoicePicks={}; tc.playerMessages={};
      tc._botPlayerIdx=new Set(tc.freshPlayers.filter(isBotRow).map(p=>p.player_index));
      tc._botEncounteredAtStart={};`;

/** Writes the list's values on `tc`, with the engine's KC_SEASONS and isBotRow, and returns it. */
export function addTheFieldsResolveTurnAdds(
  tc: object,
  engine: { KC_SEASONS: readonly string[]; isBotRow: (row: unknown) => boolean },
): TurnContext {
  const add = vm.runInThisContext(`(tc, KC_SEASONS, isBotRow) => { ${THE_FIELDS_RESOLVE_TURN_ADDS} }`) as (
    tc: object,
    seasons: readonly string[],
    isBotRow: (row: unknown) => boolean,
  ) => void;
  add(tc, engine.KC_SEASONS, engine.isBotRow);
  return asTheTestsReadTheContext(tc);
}

/** A context made by the engine's modules (createTurnContext), as the tests read it: the same object, nothing added,
 *  under the type above, which lets a test read and set any field by its name. */
export function asTheTestsReadTheContext(tc: object): TurnContext {
  return tc as TurnContext;
}
