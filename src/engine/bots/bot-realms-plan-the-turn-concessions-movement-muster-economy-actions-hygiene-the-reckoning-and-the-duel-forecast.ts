import { COMBAT_ONLY_TACTICS } from '../army-tables.ts';
import { KC_A_DUELS_AND_A_HEROS_ENCOUNTERS_FIGURES } from '../../content/kingdoms-call-data.ts';
import { theInputsOfTheComputerRealms } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { runBotConcessions, theRealmsLairHeroJudgesTheChieftainHisMarchEndsOn } from './missions.ts';
import { theBlightsComeAfterTheCompaniesRaisedThere } from './the-blight-a-realm-lays-only-after-the-companies-raised-there.ts';
import { anUndeadRealmsHeroesPractiseNecromancyFirst } from './the-necromancy-an-undead-realms-heroes-practise-before-any-other-skill.ts';
import { theHeroesAloneAreGivenAJob } from './the-job-a-hero-alone-is-given-when-his-plan-has-phases-to-spare.ts';
import {
  theHeroesWhoLeadCompaniesHuntTheLairsWhereTheyStand,
  theRealmsLairHero,
} from './the-lairs-a-hero-who-leads-companies-hunts-where-he-stands-in-his-phases-to-spare.ts';
import { runBotMovement } from './movement.ts';
import { theChainedMarchesNameTheirProvincesAndOrderTheLastStepAgain } from './a-chained-march-names-its-provinces-and-orders-its-last-step-again-behind-a-fight.ts';
import { eachComputerRealmPlansFromItsInputInItsSeat } from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import { theLairHuntersFightPlansAreWritten } from './the-fight-plan-of-a-hero-who-searches-a-lair-this-turn-and-so-holds-no-flee.ts';
import { theKingsFightPlansAreWritten } from './the-fight-plan-of-a-king-of-some-melee-who-stands-and-fights.ts';
import {
  runBotEconomy,
  theRansomsAComputerRealmPaysAsItsViewShows,
  runBotOrderHygiene,
  theBotsRecordOpensForThePageThatAsks,
} from './economy.ts';
import { runBotActions } from './spellcraft.ts';
import { runBotPhaseOne } from './phase-one.ts';
import { botTheWorldWithTheRelationsTheRealmKnows } from './intel.ts';
import {
  aRealmAsTheViewerKnowsItsDiscoveries,
  theBotsKeepWhatTheLoremastersBoardListed,
  theBotsKeptTheLoremastersBoardThisTurn,
} from './the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { computeStandings, runBotReckoning } from '../titles/reckoning.ts';
import { TITLES_PUBLIC_FROM_TURN } from '../titles/perks.ts';
import { THE_TITLE_WHOSE_BOARD_TELLS_ITS_HOLDER_EACH_RIVALS_DISCOVERIES } from '../rules/the-imperial-titles/the-boards-of-the-titles-that-read-each-realms-heroes-lore-the-fallen-and-the-spies-and-the-facts-their-lines-record.ts';
import { seaPenalty, terrainMod } from '../battle/terrain-and-unit-strength.ts';
import { effStat } from '../heroes/effective-skills-and-hidden-heroes.ts';
import { autoEncounterPlan, pcCharCombatant } from '../personal-combat/speed-encounter-plans-and-combatants.ts';
import { resolvePersonalCombat } from '../personal-combat/resolve-personal-combat.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { aCopyMadeThroughJson } from '../rules-on-plain-values/a-copy-made-through-json-and-typed-as-its-original.ts';
import { THE_WEIGHTS_OF_THE_SEAT_IN_PLAY } from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import type { CharacterId } from '../../schemas/ids-of-provinces-heroes-and-realms.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import type { TurnContext } from '../turn/context.ts';
import {
  emit,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from '../turn/events-and-their-audiences.ts';

// ── THE BOTS' PLAN: CONCESSIONS, MOVEMENT, MUSTER, ECONOMY, ACTIONS, SPRING ORDERS, HYGIENE, THE RECKONING, AND THE
// DUEL FORECAST ─────────────────────────────────────────────────────────────
// Bot realms send no orders, so this is where their turn is decided. resolveTurn calls the plan once a turn, before
// the first phase: after the move pools, the turn's trackers and the save's sweeps, and before every hero still
// without orders is set to Defend. The passes, in this order (each a top-level function in src/engine/bots/): a bot
// with no province left concedes; movement (with the duel forecast for its hunters, and each company's strength on
// each terrain); the muster (hosts in contact take the war chest first, outmatched ones withdraw); the economy; the
// idle heroes' actions; the Spring orders; the order hygiene; the ransoms each pays; and a dominant bot king's call of the Reckoning, added
// to the realms' calls (turnContext.reckoningCalls) that victory reads after the phases.
// The duel forecast fights copies of the hunter and his quarry (ids -1 and -2) `n` times (a default count when none is given) with the
// engine's own personal combat and gives the share won and the share in which the hunter fell; while it runs no skill
// can rise (turnContext._pcSimulating). The plan hands it to the movement pass with the turn's context.
// Each takes the turn's context (src/engine/turn/context.ts) first; their lines keep resolveTurn's indent.
// Its types: the forecast takes the turn's context and two heroes of the world; its copies' ids are
// numbers no hero of the world carries.
/** Whether a number is a hero's id as the saved state's schema checks one (`CharacterIdSchema`: a finite number; the
 *  brand is a type only). */
function isAHerosIdAsTheSaveChecksIt(id: number): id is CharacterId {
  return Number.isFinite(id);
}
/** A copy's id in the forecast (−1 the hunter's, −2 his quarry's), typed as a hero's id: it throws for none. */
function aCopysId(id: number): CharacterId {
  if (!isAHerosIdAsTheSaveChecksIt(id)) throw new TypeError(`a copy's id ${String(id)} is no hero's id`);
  return id;
}
/** The turn's context as the hunter's realm knows his quarry's (R-043): the quarry's realm holding the
 *  discoveries the hunter's realm knows of it (aRealmAsTheViewerKnowsItsDiscoveries: those the Loremaster's board
 *  listed, when the hunter's realm holds it; else none). A shallow copy of the context, its world and its list of
 *  realms, made only when what the hunter's realm knows differs from what the quarry's realm holds; else the context
 *  itself. */
function theContextAsTheHuntersRealmKnowsTheQuarrysRealm(
  turnContext: TurnContext,
  hunter: Character,
  quarry: Character,
): TurnContext {
  const { G } = turnContext;
  const theirs = quarry.player;
  if (theirs == null || theirs === hunter.player) return turnContext;
  const held = G.players[theirs]?.discoveries ?? [];
  if (!held.length) return turnContext;
  // a realmless hunter knows none (the helper reads a missing viewer as "anyone's")
  const known =
    hunter.player == null ? [] : (aRealmAsTheViewerKnowsItsDiscoveries(G, theirs, hunter.player)?.discoveries ?? []);
  if (known.length === held.length) return turnContext;
  const knownIds = new Set(known.map((d) => d.id));
  const players = G.players.map((pl, i) =>
    i === theirs ? { ...pl, discoveries: held.filter((d) => knownIds.has(d.id)) } : pl,
  );
  return { ...turnContext, G: { ...G, players } };
}
/** Keeps what the Loremaster's board listed as the last turn ended (R-043), for the bots' reads this turn:
 *  its holder (none before the titles are public) and each realm his crown has met, with the discoveries it held. The
 *  board was written before the leads each realm's scholars pursued as this turn began (`a realm pursues one of the
 *  leads its scholars found last turn`), so the world it read is the world now without them: the holder is worked out
 *  from it, and no realm's list names them. Run once a turn (the first keep stands): as the bots' diplomacy call
 *  begins, after the turn's start has settled the leads and before any bot sizes up a rival; the plan asks again, for
 *  a plan run alone. Its limit: the holder is worked out from the world as it stands now, with only the leads pursued
 *  taken back (the board itself is not saved). */
export function theBotsKeepWhatTheLoremastersBoardListedAtTheTurnsEnd(
  turnContext: Pick<TurnContext, 'G'> & { readonly turnLog?: TurnContext['turnLog'] | undefined },
) {
  const { G, turnLog } = turnContext;
  if (theBotsKeptTheLoremastersBoardThisTurn(G)) return;
  const theLeadsPursuedThisTurn = new Map<number, Set<string>>();
  for (const line of turnLog ?? []) {
    const theRealmsSeat = line.actor;
    const fact: { readonly kind: string; readonly discoveryName?: unknown } = line.fact;
    if (fact.kind !== 'a realm pursues one of the leads its scholars found last turn' || theRealmsSeat == null)
      continue;
    const theirs = theLeadsPursuedThisTurn.get(theRealmsSeat) ?? new Set<string>();
    theLeadsPursuedThisTurn.set(theRealmsSeat, theirs);
    theirs.add(String(fact.discoveryName));
  }
  // (a staged world may hold no list of realms: then no board, and no realm is read)
  const players = [...(asItsGuardReadsIt(G.players) ?? [])];
  for (const [seat, names] of theLeadsPursuedThisTurn) {
    const pl = players[seat];
    if (pl) players[seat] = { ...pl, discoveries: (pl.discoveries ?? []).filter((d) => !names.has(d.name)) };
  }
  const theWorldTheBoardRead = { ...G, players };
  const thePublic = (G.turn || 1) >= TITLES_PUBLIC_FROM_TURN || !!G.gameOver;
  const theHolder = thePublic
    ? (computeStandings(theWorldTheBoardRead).titles[THE_TITLE_WHOSE_BOARD_TELLS_ITS_HOLDER_EACH_RIVALS_DISCOVERIES]
        ?.playerIndex ?? null)
    : null;
  const theDiscoveriesOfEachMetRival = new Map<number, ReadonlySet<string>>();
  if (theHolder != null)
    for (const seat of players[theHolder]?._encountered ?? []) {
      if (seat === theHolder) continue;
      theDiscoveriesOfEachMetRival.set(seat, new Set((players[seat]?.discoveries ?? []).map((d) => d.id)));
    }
  theBotsKeepWhatTheLoremastersBoardListed(G, theHolder, theDiscoveriesOfEachMetRival);
}
export function botHuntersDuelForecastFoughtOnCopiesOfBothHeroes(
  turnContext: TurnContext,
  hunter: Character,
  quarry: Character,
  n?: number,
) {
  // 2026-09-28: a forecast, not a fight — experience is muted exactly as in simulateLairOdds (the copies carry
  // ids −1/−2, so no real hero ever gained from it, but every simulated win still rolled a wasted check).
  const _prevSim = turnContext._pcSimulating;
  turnContext._pcSimulating = true;
  try {
    const theContext = theContextAsTheHuntersRealmKnowsTheQuarrysRealm(turnContext, hunter, quarry);
    let win = 0,
      felled = 0;
    const rounds =
      (n ?? 0) || THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.duel.theFightsFoughtOnCopiesToForecastADuelWhenNoCountIsAsked;
    for (let i = 0; i < rounds; i++) {
      const a = aCopyMadeThroughJson(hunter),
        b = aCopyMadeThroughJson(quarry);
      a.id = aCopysId(-1);
      b.id = aCopysId(-2);
      delete a._sgLog;
      delete b._sgLog;
      a.encounterPlan = { tactics: autoEncounterPlan(theContext, a), notes: '', _auto: true };
      if (!(b.encounterPlan && Array.isArray(b.encounterPlan.tactics) && b.encounterPlan.tactics.length > 0))
        b.encounterPlan = { tactics: autoEncounterPlan(theContext, b), notes: '', _auto: true };
      const filt = (pl: readonly string[] | undefined) =>
        (pl ?? []).filter((t) => COMBAT_ONLY_TACTICS.has((t.split(':')[0] ?? '').toUpperCase()));
      // a duel before a battle: no rule of a situation outside it counts
      const A = pcCharCombatant(theContext, a, 'any'),
        B = pcCharCombatant(theContext, b, 'any');
      A.tactics = filt(a.encounterPlan.tactics);
      B.tactics = filt(b.encounterPlan.tactics);
      if (!A.tactics.length) A.tactics = ['ME'];
      if (!B.tactics.length) B.tactics = ['ME'];
      const res = resolvePersonalCombat(theContext, A, B, {
        maxRounds: KC_A_DUELS_AND_A_HEROS_ENCOUNTERS_FIGURES.theMostRoundsADuelRuns,
      });
      if (res.winner === A) win++;
      if (res.aHp <= 0 && res.winner !== A) felled++;
    }
    return { win: win / rounds, felled: felled / rounds };
  } catch (e) {
    // no forecast: the caller skips the hunt or the challenge; the failure is told once a turn, so it leaves a trace
    if (!turnContext._theDuelForecastsFailureWasToldThisTurn) {
      turnContext._theDuelForecastsFailureWasToldThisTurn = true;
      console.warn("the bots' duel forecast failed", e);
    }
    return null;
  } finally {
    turnContext._pcSimulating = _prevSim;
  }
}

export function botRealmsPlanTheTurnConcessionsMovementMusterEconomyActionsSpringOrdersHygieneAndTheReckoning(
  turnContext: TurnContext,
) {
  const { G, _botPlayerIdx, reckoningCalls } = turnContext;
  // each computer realm's input: what it may read and write as it plans, handed to every pass
  const theInputs = theInputsOfTheComputerRealms(G, _botPlayerIdx);
  // the bots' record of their choices opens for the turn, where a page asks for it (the order hygiene closes it)
  theBotsRecordOpensForThePageThatAsks(theInputs);
  // Phase 3 (pre) — item 2: any bot realm that has lost its last province concedes before it plans
  // a turn; the world is told on the turn's log.
  runBotConcessions(theInputs, (fact) => {
    emit(turnContext, {
      type: 'system',
      fact,
      audience: { actor: null, realms: [], seen: 'world' },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      system: true,
    });
  });

  theBotsKeepWhatTheLoremastersBoardListedAtTheTurnsEnd(turnContext);
  runBotMovement(theInputs, {
    duelSim: (...a) => botHuntersDuelForecastFoughtOnCopiesOfBothHeroes(turnContext, ...a),
    terrainMult: (t, tr) => terrainMod(t, tr) * seaPenalty(t, tr),
  });
  // A KING'S FIGHT PLAN: after the march, whose roles pass clears last turn's plans the bots wrote.
  theKingsFightPlansAreWritten(theInputs, {
    melee: (c) => effStat(turnContext, c, 'melee'),
    theGamesOwnPlan: (c) => autoEncounterPlan(turnContext, c),
  });
  // Phase 3b — economy: holders (characters not moving) in owned provinces spend the treasury on
  // sustainable reinforcements (and opportunistic hires). Must run AFTER movement so movers are
  // skipped.
  runBotPhaseOne(theInputs, 'muster'); // 2026-09-29: hosts in contact claim the chest first (and outmatched war-front hosts withdraw)
  runBotEconomy(theInputs);
  // Phase 3c — character actions: any bot character still idle (didn't move or recruit) trains,
  // heals, or explores instead of sitting on Defend. Must run AFTER movement + economy.
  runBotActions(theInputs);
  // Phase 3d — PHASE-ONE PASS (2026-09-29): what must happen in Spring, before any enemy can move, goes first.
  runBotPhaseOne(theInputs, 'order');
  // A JOB FOR EACH HERO ALONE: the phases their plans still have to spare get work.
  theHeroesAloneAreGivenAJob(theInputs);
  // A GENERAL'S SPARE PHASES: the lairs of the province his march leaves him in.
  theHeroesWhoLeadCompaniesHuntTheLairsWhereTheyStand(theInputs);
  // R-585: the plans written, each realm's one lair hero judges the chieftain his march ends on
  eachComputerRealmPlansFromItsInputInItsSeat(theInputs, (input) => {
    const theLairHero = theRealmsLairHero(input);
    if (theLairHero)
      theRealmsLairHeroJudgesTheChieftainHisMarchEndsOn(input, theLairHero, (...a) =>
        botHuntersDuelForecastFoughtOnCopiesOfBothHeroes(turnContext, ...a),
      );
  });
  // A LAIR HUNTER'S FIGHT PLAN: whoever's orders search a lair this turn holds no Flee.
  theLairHuntersFightPlansAreWritten(theInputs, { theGamesOwnPlan: (c) => autoEncounterPlan(turnContext, c) });
  // A BLIGHT COMES LAST: after every company raised there this turn, by whichever pass.
  theBlightsComeAfterTheCompaniesRaisedThere(theInputs);
  // NECROMANCY FIRST: an Undead realm's heroes practise it before any other skill, whichever pass asked for the practice.
  anUndeadRealmsHeroesPractiseNecromancyFirst(theInputs);
  // Phase 3e — ORDER HYGIENE (2026-09-29): drop bot orders that cannot work (capped practice, casts past the limit,
  // dead hires, skeletons handed to the living) and refill those phases, training together where possible.
  runBotOrderHygiene(theInputs);
  // A CHAINED MARCH OUTLASTS A FIGHT: last, so every pass has read the marches as compass steps.
  eachComputerRealmPlansFromItsInputInItsSeat(theInputs, (input) => {
    theChainedMarchesNameTheirProvincesAndOrderTheLastStepAgain(input);
  });
  // Phase 3f — RANSOM (R-407): the captives each realm pays for, chosen from its view, into the turn's ransoms
  // to pay; the door carries them as a player's Pay the Ransom
  for (const [seat, input] of theInputs) {
    const theRansoms = theRansomsAComputerRealmPaysAsItsViewShows(input);
    if (theRansoms.length) turnContext.ransomsToPay.set(seat, theRansoms);
  }

  // Phase 5 — a dominant bot king Calls the Reckoning (adds itself to the calls processed below). Its allies are those
  // its realm knows (a war declared on it without warning this turn: not yet): where they differ from the
  // relations as they stand now, each realm asks on the world with its own.
  // Whether it may call it is read from its view: the Titles card's answer.
  const mayCallAsItsViewShows = (pi: number) => theInputs.get(pi)?.view().titles.eligibility.ok ?? null;
  const theWorldsAsEachKnowsIt = [...theInputs].map(([, input]) => botTheWorldWithTheRelationsTheRealmKnows(G, input));
  if (theWorldsAsEachKnowsIt.every((world) => world === G))
    runBotReckoning(G, _botPlayerIdx, reckoningCalls, mayCallAsItsViewShows);
  else
    [..._botPlayerIdx].forEach((pi, i) => {
      const itsWorld = theWorldsAsEachKnowsIt[i] ?? G;
      // a realm whose own war without warning broke an alliance this turn asks the rule on its own world; its view,
      // its own wars of the turn laid over it, no longer counts that ally
      runBotReckoning(itsWorld, new Set([pi]), reckoningCalls, mayCallAsItsViewShows);
    });
}
