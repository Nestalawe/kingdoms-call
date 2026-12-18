import { KC_UNIT_CLASS } from '../../content/kingdoms-call-data.ts';
import { UNIT_ABILITIES_THE_REGISTRY_HOLDS as ROWS } from '../../content/unit-abilities-their-names-numbers-and-words.ts';
import { kcRng } from '../rng.ts';
import { carrierBerths } from '../rules-on-plain-values/ships-and-flyers-that-carry-a-column-across-the-sea.ts';
import {
  AERIAL_TYPES,
  FLYING_TYPES,
  PRIMAL_SEA_TYPES,
  SEA_TYPES,
  isAirCarriable,
} from '../rules-on-plain-values/units-that-fly-sail-or-can-be-carried-through-the-air.ts';
import { senseGravesUnderfoot } from '../graves.ts';
import { discoverFeat, featDiscovered } from '../sight/heroes-in-sight-features-discovered-and-army-size-bands.ts';
import { activeItems } from '../items/equipment.ts';
import { theExplorationTheMoversItemsAdd } from '../rules/the-registry-of-magic-item-effects.ts';
import { markOrcAttackWin } from '../units/drill-and-spoils.ts';
import { d100 } from '../dice-and-army-names.ts';
import { getNeighborsP, neighborInDir } from '../world/map-helpers.ts';
import { whatAMarchsOrderNames } from '../rules-on-plain-values/what-a-marchs-order-names.ts';
import { theMovePoolAStepSpends } from '../rules-on-plain-values/the-move-pools-a-column-marches-and-sails-by-and-the-pool-a-step-spends.ts';
import {
  aProvinceBesideTheSeaIsACoastAVoyageCharts,
  theShareAVoyageChartsOfEachCoastBesideTheSea,
  theShareOfAProvinceAMarchIntoItMaps,
  theShareOfAProvinceMappedOnceAShareIsAdded,
} from '../rules-on-plain-values/the-share-a-march-into-a-province-maps-and-the-coast-a-voyage-charts.ts';
import {
  aColumnIsTurnedBackAtANeutralRealmsBorder,
  aColumnIsTurnedBackWhereANeutralRealmsHostStands,
  aColumnLeadingShipsMayNotStepFromLandToLand,
  aMarchsStepLandsFromTheSea,
  canEnterTerrain,
} from '../rules-on-plain-values/where-a-column-may-step-the-ground-a-neutral-realms-border-and-ships-over-land.ts';
import { TM, creditMapped, perkTier } from '../titles/perks.ts';
import { whatARealmsDiscoveriesAddToConvergingColumnsChanceToUnite } from '../rules/the-registry-of-discovery-effects.ts';
import {
  emit,
  narrateAt,
  notifyTarget,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from '../turn/events-and-their-audiences.ts';
import { noteBattleLoss } from '../turn/mercenary-ids-and-battle-records.ts';
import {
  areEnemies,
  doesAHostJoinTheDefenceOfTheProvince,
  relationBetween,
  setProvinceOwner,
  theContestForAProvinceEndsAsItIsClaimed,
  theNeutralRealmWhoseHostStandsInTheWay,
} from '../realms/relations-and-captures.ts';
import { creditBattle } from '../titles/title-holders-and-battle-merit.ts';
import { effStat, isVeiled } from '../heroes/effective-skills-and-hidden-heroes.ts';
import { clearNavalHold, navalHeldIn, navalHoldLine } from '../units/sea-lift-stranding-and-retreats.ts';
import { contingentUnifyChance, getSeaCapability, refreshMovePool, setMovePool } from '../units/movement-pools.ts';
import { commandHandoverLine, pickBattleCommander, relocateChar, syncLeaderCopy } from '../battle/best-commander.ts';
import {
  SKILLGAIN_COMMON,
  SKILLGAIN_STD,
  rollNavalVoyage,
  trySkillGain,
} from '../heroes/experience-skill-rises-and-earned-hp.ts';
import { emitBattle } from '../battle/battle-report-lines-and-force-markers.ts';
import { landingPartyFlags } from '../battle/raid-the-coast-and-landing-parties.ts';
import { combatVsNPC } from '../battle/battles-against-province-defenders.ts';
import { combatVsChar } from '../battle/battles-between-heroes.ts';
import { hisOrderIsAMove, intendedDestination } from '../turn/phase-intents-and-dependency-ordering.ts';
import { provDistance, stepTowardPreferSafe } from '../world/routes-and-distances.ts';
import { noteEntered } from '../world/province-bookkeeping-and-rallied-garrisons.ts';
import { erodeGuardSurvivors, theCommanderPicked } from '../battle/hosts-gained-in-a-province.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { theUnitsAsTheLineNamesThem } from '../battle/the-facts-a-battles-lines-record.ts';
import {
  aSiteSpottedOnTheMarchAsTheLineNamesIt,
  theSitesSpottedOnTheMarchAsTheLineNamesThem,
} from './the-facts-the-move-orders-lines-record.ts';
import { theProvinceIsHanded, theRealmIsHanded } from './recruit-and-hire-orders-companies-mercenaries-and-heroes.ts';
import { servesARealm, theOneThePickFell } from './spells/what-an-action-spell-of-the-cast-spell-order-is-handed.ts';
import type { AProvinceAsTheCastMarksIt } from './spells/what-an-action-spell-of-the-cast-spell-order-is-handed.ts';
import type {
  TheFactOfTheMoveOrdersLine,
  TheMappingOfAMarchAsTheLineTellsIt,
  TroopsThatRallyToADefender,
} from './the-facts-the-move-orders-lines-record.ts';
import type { ArmyInABattle } from '../army-tables.ts';
import type { Army, Character, GameState, Province, ProvinceFeature, Realm } from '../../schemas/saved-game-state.ts';
import type { TurnContext, TurnOrder } from '../turn/context.ts';
import type { EventButItsWords, NarrativeLine } from '../turn/events-and-their-audiences.ts';

/** A province as the Move order reads it: a province, a Flood's mark (the Cast Spell order's), and the mark a step
 *  into it sets on an Illusory Terrain cast there (an enemy has entered it: the new turn lifts the illusion). */
type AProvinceAsTheMarchReadsIt = AProvinceAsTheCastMarksIt & {
  _illusoryTerrain?: (NonNullable<Province['_illusoryTerrain']> & { _enteredByEnemy?: boolean }) | undefined;
};
/** A hero's order as the Move order marks it: the turn's order, and the hero whose battle he joined this phase (the
 *  dispatch then supersedes the order). */
type AnOrderAsTheMarchMarksIt = TurnOrder & { _unifiedWith?: number };
/** The state as the Move order reads it: its provinces as it marks them, and the heroes' orders for the turn (the
 *  saved state holds them cleared, as nulls): by hero (or none), then by phase (or none). */
type TheStateAsTheMarchReadsIt = Omit<GameState, 'world' | 'turnOrders'> & {
  world: Omit<GameState['world'], 'provinces'> & { provinces: AProvinceAsTheMarchReadsIt[] };
  turnOrders: Record<string, (AnOrderAsTheMarchMarksIt | null | undefined)[] | undefined>;
};
/** A unit as the Move order marks it in a battle on arrival: a unit in a battle, and where it rallied from (the
 *  province's garrison, or a fallen hero's leaderless host: his id), set as it rallies and deleted once the battle is
 *  over, and the realm whose hulls a naval retreat left ashore (navalHeldIn reads it; deleted at the battle's end). */
type AUnitAsTheMarchMarksIt = ArmyInABattle & {
  _fromGarrison?: boolean;
  _fromLeaderless?: number;
  _navalHold?: number | null;
};
/** What a march spots on the way in, held to be told after the line of the move itself: the fact, and the rest of
 *  its line. */
type ALineOfWhatTheMarchSpots = [
  Extract<
    TheFactOfTheMoveOrdersLine,
    {
      kind:
        | "a veiling illusion clouds a hero's search on the march"
        | 'a hero spots a site as he marches into a province'
        | 'a hero spots several sites as he marches into a province';
    }
  >,
  EventButItsWords,
];
/** A province's owner, read again after the calls since the test that narrowed it (a battle and its bookkeeping may
 *  hand the province on: setProvinceOwner), as the province keeps it: the compiler keeps a test's narrowing across a
 *  call. */
function theOwnerAsItIsNow(prov: Pick<Province, 'owner'>): Province['owner'] {
  return prov.owner;
}
/** The name of a hero who joins a side's host: pickBattleCommander hands back the heroes it was handed but the one it
 *  picks (the march hands it the contingents it found, none missing), so there is one; for none, the TypeError the
 *  read of his name threw. */
/** KD-374: whether a friend has already stepped into a province or fought a battle this phase: his own march has
 *  resolved (the mark it leaves, wiped as each phase begins), he has joined another assault, or he has fought an
 *  ordinary, a stalled or a chase battle in it. Such a friend joins no assault: that would be a second step or battle. */
function hasAlreadySteppedOrFoughtThisPhase(
  turnContext: Pick<TurnContext, 'fieldBattlePhase'>,
  friend: Pick<Character, 'id' | '_enteredProvThisPhase' | '_foughtStalledBattlePhase'>,
  ph: number,
): boolean {
  return (
    friend._enteredProvThisPhase != null ||
    friend._foughtStalledBattlePhase === ph ||
    turnContext.fieldBattlePhase[friend.id] === ph
  );
}
/** KD-374: a friend who joins an assault has marched this phase: the marks a march leaves on its hero (the province he
 *  stepped into, and the ground he came from), set before he is moved. */
function markAFriendWhoJoinsAsHavingMarched(
  friend: Pick<Character, 'location' | '_enteredProvThisPhase' | '_attackedFrom'>,
  into: Pick<Province, 'id'>,
): void {
  friend._attackedFrom = friend.location;
  friend._enteredProvThisPhase = into.id;
}
function theNameOfAHeroWhoJoins(h: { readonly name: string } | null | undefined): string {
  if (!h) throw new TypeError("Cannot read properties of undefined (reading 'name')");
  return h.name;
}

// ── THE MOVE ORDER (plan P1-08j1: the first order taken out of processOrder in resolveTurn) ────
// One hero's Move this phase, once processOrder has read the order (a Forced March is a Move here, with _fmSlip set)
// and checked he may act: where the order leads (a province's id, the portal's prov:<id>, a compass direction), the
// border of a neutral realm, the sea and the coast, the march itself and what he sees on the way in, then whatever
// holds the province: a neutral guard, an enemy hero, a garrison, nobody, or a friend. It takes the turn's context
// first (src/engine/turn/context.ts) and the values processOrder worked out before it. The body keeps
// processOrder's indent (plan P1-08's Decisions); a case-level break became a return. The Rite of the Ley (B-09j item 9,
// R-381) hands it `theLeysEnd`: the step goes there, however far, and spends no move; everything else is a march's.
export function resolveMoveOrder(
  turnContext: TurnContext,
  c: Character,
  ph: number,
  _fmSlip: boolean,
  target: string,
  prov: AProvinceAsTheMarchReadsIt | undefined,
  player: Realm | undefined,
  theLeysEnd?: AProvinceAsTheMarchReadsIt,
) {
  const { movePoints, seaMovePoints, seaCap, lightSeaMoves, lightLandMoves } = turnContext;
  const { G }: { readonly G: TheStateAsTheMarchReadsIt } = turnContext;
  // Only a hero of a realm acts in a phase (actingThisPhase passes none without one, and Release Hero frees only the
  // hero who gives it, for the phases after), so he serves one, and processOrder hands him his realm and the province
  // he stands in; for none, a TypeError.
  if (!servesARealm(c)) throw new TypeError('a hero who serves no realm marches');
  theRealmIsHanded(player);
  theProvinceIsHanded(prov);
  // Safety net: if this owned hero never had a move pool computed (both pools undefined) —
  // e.g. a hero hired in a previous turn whose start-of-turn init was somehow missed —
  // compute it now so they aren't wrongly told they have no movement left. We only do this
  // when BOTH pools are undefined (never set), never when a pool is 0 from being spent.
  if (movePoints[c.id] === undefined && seaMovePoints[c.id] === undefined) {
    setMovePool(turnContext, c);
  }
  // Reconcile the pool with the character's CURRENT army composition before checking it, so
  // any mid-turn change (a recruit or mercenary hire to this hero, a transfer/gift, a
  // disband, a spell-raised unit) is reflected here even if the handler that made the change
  // did not itself refresh. refreshMovePool preserves moves already spent and discounts
  // light-travel moves, so this is idempotent — it never refunds or double-charges — and
  // closes the whole class of "movement points wrongly zeroed after gaining armies" bugs.
  if (typeof refreshMovePool === 'function') refreshMovePool(turnContext, c);
  const mp = movePoints[c.id] ?? 0;
  const smpAvail = seaMovePoints[c.id] ?? 0;
  if (!theLeysEnd && mp <= 0 && smpAvail <= 0) {
    emit(turnContext, {
      type: 'move',
      fact: { kind: 'a hero has no movement points left this turn', heroName: c.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return;
  }
  // discovery ("…notices the Lost City!") lines are captured here and flushed at the END of
  // the move case, so the ACTION line ("moves to / claims / battle") is reported FIRST and
  // the consequence (what was noticed on arrival) follows it.
  const _discoveryLines: ALineOfWhatTheMarchSpots[] = [];
  let toProv: AProvinceAsTheMarchReadsIt | null | undefined = null;
  const named = whatAMarchsOrderNames(target);
  if (theLeysEnd) {
    toProv = theLeysEnd; // the Rite of the Ley's end (R-380), however far
  } else if (named.by === 'compass') {
    const dir = named.direction;
    toProv = neighborInDir(turnContext, prov, dir);
    if (!toProv) {
      emit(turnContext, {
        type: 'move',
        fact: { kind: 'a march to the edge of the world finds the icy wastes', heroName: c.name, direction: dir },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
      return;
    }
  } else {
    // ABSOLUTE move target (player portal, v2026.09.10+): the order names the specific
    // province chosen at order time rather than a compass direction, so a character displaced
    // earlier in the turn (a retreat after a lost battle, a Terror-Walker rout) still heads
    // for the province the player actually wanted. If that province is adjacent, march
    // straight in. If the displacement put it out of reach, take ONE step along the shortest
    // passable route toward it (terrain-aware BFS — the same stepToward the wandering-hero
    // code uses); the step is then subject to every normal movement rule below (pools,
    // borders, sea/land capability) exactly like a direct move.
    // `prov:<id>` or the bare number (a Forced March's, a bot's joint assault's) alike (rules-on-plain-values/
    // what-a-marchs-order-names.ts): a province named either way is reached one step at a time.
    const _wantId = named.provinceId;
    const _want = isNaN(_wantId) ? null : G.world.provinces[_wantId];
    if (!_want) {
      emit(turnContext, {
        type: 'move',
        fact: { kind: 'a move names no province to march to', heroName: c.name },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
      return;
    }
    if (_want.id === prov.id) {
      emit(turnContext, {
        type: 'move',
        fact: { kind: 'a hero is already in the province his move names', heroName: c.name, provinceName: _want.name },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
      return;
    }
    const _adjacent = getNeighborsP(prov, G.world.cols, G.world.rows, G.world.provinces).some((n) => n.id === _want.id);
    if (_adjacent) {
      toProv = _want;
    } else {
      seaCap[c.id] = getSeaCapability(asItsGuardReadsIt(c.armies) ?? [], c); // stepToward reads the cache — make it current
      const _step = stepTowardPreferSafe(turnContext, c, _want.id);
      if (!_step) {
        emit(turnContext, {
          type: 'move',
          fact: {
            kind: 'a displaced column finds no route to the province it meant to reach',
            heroName: c.name,
            wantedProvinceName: _want.name,
            fromProvinceName: prov.name,
          },
          audience: { actor: c.player, realms: [c.player] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        });
        return;
      }
      toProv = _step;
      emit(turnContext, {
        type: 'move',
        fact: {
          kind: 'a displaced column turns toward its province by another way',
          heroName: c.name,
          wantedProvinceName: _want.name,
          viaProvinceName: toProv.name,
        },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: toProv.id,
      });
    }
  }
  if (!asItsGuardReadsIt(toProv)) {
    emit(turnContext, {
      type: 'move',
      fact: { kind: 'a move names no province to march to', heroName: c.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return;
  }
  // NAVAL L9 Raid the Coast — a fleet-led raider launching FROM the sea INTO a coastal land
  // province plunders that province's treasury if the assault captures it (checked at the end
  // of the case).
  const _raidPriorOwner = toProv.owner;
  const _raidActive =
    c._raidCoastTurn === G.turn &&
    (asItsGuardReadsIt(c.armies) ?? []).some((a) => SEA_TYPES.has(a.type)) &&
    prov.terrain === 'sea' &&
    toProv.terrain !== 'sea';
  // ── DIPLOMACY BORDER (KC alliance system) ────
  // A character LEADING ARMIES may not cross into a province owned by a player we are merely
  // NEUTRAL with — the column is turned back at the frontier (no move, no movement spent).
  // Only an ALLIANCE (free passage) or a state of WAR (invasion) opens a foreign border to
  // armies. Unarmed characters pass freely either way (AK code of honour: no capture without
  // an army).
  if (
    toProv.owner != null &&
    aColumnIsTurnedBackAtANeutralRealmsBorder(
      c.player,
      toProv.owner,
      (asItsGuardReadsIt(c.armies) ?? []).length,
      relationBetween(turnContext, c.player, toProv.owner),
    )
  ) {
    emit(turnContext, {
      type: 'move',
      fact: {
        kind: "a column is turned back at a neutral realm's border",
        heroName: c.name,
        provinceName: toProv.name,
        realmName: player.name,
        otherRealmName: (G.players[toProv.owner]?.name ?? '') || null,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: toProv.id,
    });
    return;
  }
  // R-250: nor may he lead companies into a province where the host of a realm his own is merely neutral with stands,
  // whoever owns it (nobody, a guard's, an enemy's), unless it is his realm's ground or an ally's: turned back the same
  // way, at every step of a march or a voyage. A lone hero walks in.
  const theNeutralHostsRealm = theNeutralRealmWhoseHostStandsInTheWay(turnContext, c.player, toProv);
  if (
    theNeutralHostsRealm != null &&
    aColumnIsTurnedBackWhereANeutralRealmsHostStands(
      c.player,
      toProv.owner,
      (asItsGuardReadsIt(c.armies) ?? []).length,
      relationBetween(turnContext, c.player, toProv.owner),
      [relationBetween(turnContext, c.player, theNeutralHostsRealm)],
    )
  ) {
    emit(turnContext, {
      type: 'move',
      fact: {
        kind: "a column is turned back where a neutral realm's host stands",
        heroName: c.name,
        provinceName: toProv.name,
        realmName: player.name,
        otherRealmName: (G.players[theNeutralHostsRealm]?.name ?? '') || null,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: toProv.id,
    });
    return;
  }
  // Recompute sea capability from the LIVE force here rather than trusting the turn-start
  // cache. The cache (seaCap[c.id]) is only refreshed at a handful of points, so a force that
  // gained or lost fleets earlier this turn could be judged on a stale composition — the
  // reported symptom was a force with enough hulls being told "need 3 hulls, but the force
  // has only 4 fleet units. Move blocked." (the block read a stale 'land' capability while
  // the message counted the live hulls). Recomputing here keeps the gate and the message in
  // agreement. Cache is refreshed too.
  const sc = getSeaCapability(asItsGuardReadsIt(c.armies) ?? [], c);
  seaCap[c.id] = sc;

  // Determine which move pool to use
  const enteringSea = toProv.terrain === 'sea';
  // Coastal landing: moving from sea province to adjacent land province costs from the sea
  // pool (not land pool) since the journey is naval. Any column may land, ships alone too; a
  // far march's road lands on its target as this step does (R-174, stepTowardPreferSafe).
  const coastalLanding = aMarchsStepLandsFromTheSea(prov.terrain, toProv.terrain);
  // The pool the step spends (rules-on-plain-values/, plan P1-11e5): the sea pool to enter the sea or land from it.
  const _thePoolTheStepSpends = theMovePoolAStepSpends(prov.terrain, toProv.terrain);
  // 2026-10-08 (Toby item 6): WINNING a battle costs one more point, from the SAME pool the step
  // in was paid from — sea points for a fight at sea or a coastal landing. Every win path used
  // to take it from the land pool, so a fleet with no land points won sea battles for free.
  const _payWinPoint = () => {
    if (_thePoolTheStepSpends === 'sea') seaMovePoints[c.id] = Math.max(0, (seaMovePoints[c.id] ?? 0) - 1);
    else movePoints[c.id] = Math.max(0, (movePoints[c.id] ?? 0) - 1);
  };

  // Coastal hop REMOVED: a force containing naval units may no longer sail directly from one
  // coastal land province to an adjacent coastal land province. A naval force sitting on land
  // can only move to an ADJACENT SEA province (land→sea). To reach another coast it must sail
  // through the sea. (Mixed land+naval stacks still march overland on their land armies.)
  // NAVAL L7 Blockade: an enemy-sealed sea province cannot be crossed this turn.
  if (
    toProv._blockadeTurn === G.turn &&
    toProv._blockadeBy != null &&
    toProv._blockadeBy !== c.player &&
    areEnemies(turnContext, c.player, toProv._blockadeBy)
  ) {
    emit(turnContext, {
      type: 'move',
      fact: {
        kind: 'a column finds the waters sealed by an enemy blockade',
        heroName: c.name,
        provinceName: toProv.name,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
    return;
  }

  // (the coastal-hop path, retired, was the first branch here)
  if (theLeysEnd) {
    // the Rite of the Ley (B-09j item 9, R-381): the step along the ley spends no move point, by land or sea
  } else if (enteringSea) {
    // Check sea capability
    if (!canEnterTerrain(c, toProv.terrain, sc)) {
      // if the target is a LAND province that a Flood spell has turned to sea, that — not a
      // shortage of shipping — is why the column is turned back. Say so plainly so the player
      // understands the ground itself is underwater this turn.
      if (toProv._flood) {
        emit(turnContext, {
          type: 'move',
          fact: { kind: 'a column is turned back at a flooded province', heroName: c.name, provinceName: toProv.name },
          audience: { actor: c.player, realms: [c.player] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: prov.id,
        });
        return;
      }
      const armies = asItsGuardReadsIt(c.armies) ?? [];
      const landArmies = armies.filter((a) => !AERIAL_TYPES.has(a.type) && !SEA_TYPES.has(a.type));
      let seaBlocked: Extract<
        TheFactOfTheMoveOrdersLine,
        {
          kind:
            | 'a fleet cannot move between land provinces without crossing the sea'
            | 'a column has too little shipping to put to sea';
        }
      >;
      if (armies.length > 0 && armies.every((a) => SEA_TYPES.has(a.type))) {
        seaBlocked = {
          kind: 'a fleet cannot move between land provinces without crossing the sea',
          heroName: c.name,
          unitTypes: armies.map((a) => a.type),
        };
      } else {
        // Restate the ACTUAL capacity rule: light foot take half a hull, everything else a
        // full one, and primal sea beasts (which swim but carry nothing) provide no capacity.
        const LIGHT_MSG = new Set(KC_UNIT_CLASS.lightFoot);
        const hulls = armies.reduce((s, a) => s + carrierBerths(a), 0); // berths (a turtle's Island Back offers two)
        const capNeed = landArmies.reduce((s, a) => s + (LIGHT_MSG.has(a.type) ? 0.5 : 1), 0);
        const swimmers = armies.filter((a) => PRIMAL_SEA_TYPES.has(a.type));
        // hulls and flyers pool their lift, so the block message must account for both —
        // otherwise a player with griffons is told only about his shipping.
        const _flyLift = armies.filter((a) => FLYING_TYPES.has(a.type)).length;
        const _stuck = landArmies.filter((a) => !isAirCarriable(a));
        seaBlocked = {
          kind: 'a column has too little shipping to put to sea',
          heroName: c.name,
          landUnitTypes: landArmies.map((a) => a.type),
          hullsNeeded: capNeed,
          berths: hulls,
          flyers: _flyLift,
          unliftableUnitTypes: _stuck.map((a) => a.type),
          swimmingUnitTypes: swimmers.map((a) => a.type),
        };
      }
      emit(turnContext, {
        type: 'move',
        fact: seaBlocked,
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
      return;
    }
    // Use sea move pool
    const smp = seaMovePoints[c.id] ?? 0;
    if (smp <= 0) {
      // when the water is a FLOOD spell's doing, say so — "no sea points" alone reads as a
      // shipping problem when the real cause is that the ground is underwater this turn.
      if (toProv._flood)
        emit(turnContext, {
          type: 'move',
          fact: {
            kind: 'a column cannot enter a flooded province without sea movement',
            heroName: c.name,
            provinceName: toProv.name,
          },
          audience: { actor: c.player, realms: [c.player] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        });
      else if (prov._flood)
        emit(turnContext, {
          type: 'move',
          fact: {
            kind: 'a column is stranded by a flood with no sea movement',
            heroName: c.name,
            provinceName: prov.name,
          },
          audience: { actor: c.player, realms: [c.player] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        });
      else
        emit(turnContext, {
          type: 'move',
          fact: { kind: 'a hero has no sea movement points left this turn', heroName: c.name },
          audience: { actor: c.player, realms: [c.player] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        });
      return;
    }
    if ((asItsGuardReadsIt(c.armies) ?? []).length === 0) lightSeaMoves[c.id] = ((lightSeaMoves[c.id] ?? 0) || 0) + 1; // free-passage sea leg — don't charge a later fleet for it
    seaMovePoints[c.id] = smp - 1;
    effStat(turnContext, c, 'naval');
    emit(turnContext, {
      type: 'move',
      fact: { kind: 'a hero moves across the sea', heroName: c.name, provinceName: toProv.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: toProv.id,
    });
  } else if (coastalLanding) {
    // Moving from sea province to land: coastal landing, costs 1 sea MP
    const smp = seaMovePoints[c.id] ?? 0;
    if (smp <= 0) {
      // a land column caught by a FLOOD is "at sea" without a ship — name the flood, not a
      // shortage of sea points, as the reason it cannot walk out.
      if (prov._flood)
        emit(turnContext, {
          type: 'move',
          fact: {
            kind: 'a land column is stranded by a flood and cannot wade ashore',
            heroName: c.name,
            provinceName: prov.name,
            destinationName: toProv.name,
          },
          audience: { actor: c.player, realms: [c.player] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        });
      else
        emit(turnContext, {
          type: 'move',
          fact: { kind: 'a hero has no sea movement points left to land', heroName: c.name, provinceName: toProv.name },
          audience: { actor: c.player, realms: [c.player] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        });
      return;
    }
    // Check the target province is actually adjacent (coastal landing must be to adjacent
    // land)
    if ((asItsGuardReadsIt(c.armies) ?? []).length === 0) lightSeaMoves[c.id] = ((lightSeaMoves[c.id] ?? 0) || 0) + 1; // free-passage landing — don't charge a later fleet for it
    seaMovePoints[c.id] = smp - 1;
    // 2026-09-23e (Toby): Raid the Coast strikes only a coast ATTACKED FROM THE SEA — record
    // which province this column came ashore in, and when. Kept for the whole turn so a
    // landing battle that carries on into later phases stays a raid.
    c._seaLandingAt = { turn: G.turn, prov: toProv.id };
    // ORC — Reaver Crews: troops put ashore from longships hit the beach at a run and fight
    // at +25% in any battle this phase. (There is no coastal-landing PENALTY in the engine to
    // remove, so the ability is a bonus for landing rather than a waiver — see DEV_LOG.) The
    // landing mark asks the content row's unit (plan P1-19k, Decision 7); the +25% is the rule
    // registry's (strength: the whole force).
    if (
      (asItsGuardReadsIt(c.armies) ?? []).some((a: Army | null | undefined) => a?.type === ROWS['reaver-crews'].unit)
    ) {
      c._amphibiousAssault = true;
      emit(turnContext, {
        type: 'move',
        fact: {
          kind: "a hero's reavers drive their longships onto the shingle",
          heroName: c.name,
          provinceName: toProv.name,
        },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: toProv.id,
      });
    } else {
      emit(turnContext, {
        type: 'move',
        fact: { kind: 'a hero makes a coastal landing', heroName: c.name, provinceName: toProv.name },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: toProv.id,
      });
    }
  } else {
    // Land-to-land move: check land pool. Fleets and primal sea-beasts cannot cross land. A
    // mixed land+naval stack therefore may NOT step from one land province to another while
    // it still carries naval units — the land-side counterpart of the retired coastal hop
    // (which stopped naval forces sailing coast-to-coast). The old land branch only blocked
    // ALL-sea forces, so a hero with a fleet AND land armies slipped through and effectively
    // walked the fleet coast-to-coast. To march, the troops must first be split off from the
    // fleet (Leave/Transfer Army); to move
    // the fleet, sail to an adjacent sea province (land→sea).
    const _navalAboard = (asItsGuardReadsIt(c.armies) ?? []).filter(
      (a: Army | null | undefined) => a && SEA_TYPES.has(a.type),
    );
    if (aColumnLeadingShipsMayNotStepFromLandToLand(_navalAboard.length > 0, prov.terrain, toProv.terrain)) {
      emit(turnContext, {
        type: 'move',
        fact: {
          kind: 'a column leading naval units cannot march overland',
          heroName: c.name,
          navalUnitTypes: _navalAboard.map((a) => a.type),
        },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
      return;
    }
    if (!canEnterTerrain(c, toProv.terrain, sc)) {
      const armies = asItsGuardReadsIt(c.armies) ?? [];
      if (armies.length > 0 && armies.every((a) => SEA_TYPES.has(a.type))) {
        // Naval-only force sitting on land: its only legal move is to an adjacent SEA
        // province.
        emit(turnContext, {
          type: 'move',
          fact: {
            kind: 'a fleet on land can only sail to an adjacent sea province',
            heroName: c.name,
            unitTypes: armies.map((a) => a.type),
          },
          audience: { actor: c.player, realms: [c.player] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        });
        return;
      }
      emit(turnContext, {
        type: 'move',
        fact: {
          kind: 'a column cannot enter the terrain of a province',
          heroName: c.name,
          provinceName: toProv.name,
          terrain: toProv.terrain,
        },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
      return;
    }
    if (mp <= 0) {
      emit(turnContext, {
        type: 'move',
        fact: { kind: 'a hero has no land movement points left this turn', heroName: c.name },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
      return;
    }
    if ((asItsGuardReadsIt(c.armies) ?? []).length === 0) lightLandMoves[c.id] = ((lightLandMoves[c.id] ?? 0) || 0) + 1; // free-passage land leg — don't charge a later army for it
    movePoints[c.id] = mp - 1;
  }
  prov.characters = (asItsGuardReadsIt(prov.characters) ?? []).filter((id) => id !== c.id);
  c.location = toProv.id;
  c._attackedFrom = prov.id; // the ground they came from — where a later forced retreat this turn falls back to
  // Illusory Terrain: an enemy hero setting foot here dispels it — but not until the END of
  // this turn (the illusion holds for the rest of the turn they arrive, then lifts).
  if (toProv._illusoryTerrain && c.player !== toProv._illusoryTerrain.caster) {
    toProv._illusoryTerrain._enteredByEnemy = true;
  }
  // Skill gains from movement: March (land move leading an army) / Naval (sea move with a
  // fleet). 2026-10-14 (batch item 9): a passenger learns no Naval (rollNavalVoyage).
  if (toProv.terrain === 'sea') {
    rollNavalVoyage(turnContext, c, SKILLGAIN_STD);
  } else if ((asItsGuardReadsIt(c.armies) ?? []).length > 0) {
    trySkillGain(turnContext, c, 'march', SKILLGAIN_COMMON);
  }
  toProv.characters = asItsGuardReadsIt(toProv.characters) ?? [];
  toProv.characters.push(c.id);
  // remember which province this character MARCHED INTO this phase, so a lone defender on
  // Defend can tell an incursion (a fresh mover) from a force that was already standing
  // nearby.
  c._enteredProvThisPhase = toProv.id;
  // Remember that this player set foot here THIS PHASE, before any battle is fought. If the
  // move ends in a repulse the character will be gone by the end of the phase, but they still
  // scouted the province and its surrounds and the map must reflect that.
  noteEntered(turnContext, c.player, toProv.id);
  // a necromancer reads the ground the moment they set foot on it — every province of the
  // march, not just the one they stop in. Feeds the report's Graveyards Known.
  senseGravesUnderfoot(G, c, toProv, (pv) => {
    emit(turnContext, {
      type: 'explore',
      fact: { kind: 'a necromancer senses graves underfoot on the march', heroName: c.name, provinceName: pv.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: pv.id,
    });
  });
  toProv.visitedBy = asItsGuardReadsIt(toProv.visitedBy) ?? [];
  if (!toProv.visitedBy.includes(c.player)) toProv.visitedBy.push(c.player);
  let _moveMapping: TheMappingOfAMarchAsTheLineTellsIt; // how far this move mapped the province, for the move-in line
  {
    // Moving into a province raises this player's exploration by 10% + 5% per Explorer skill
    // level of the moving character — applied on EVERY move in, not just the first.
    toProv.exploredBy ??= {};
    const explLvlMove = effStat(turnContext, c, 'explorer');
    const explGainMove = theShareOfAProvinceAMarchIntoItMaps(
      explLvlMove,
      theExplorationTheMoversItemsAdd(activeItems(c)),
      perkTier(c, 'march') > 0,
      (asItsGuardReadsIt(c.armies) ?? []).length,
    ); // Traveller's Cloak +20% · MARCH L6 +2%/army led (Loremaster explore bonus removed \u2014 now an intel line)
    // (The old Elven "Pathfinder" forest/jungle exploration doubling is REPLACED this session by
    // the Elven escape ability — no exploration bonus now.)
    const prevExp = (toProv.exploredBy[c.player] ?? 0) || 0;
    // 2026-09-21 (Toby): the FIRST time a character sets foot in a province their realm has not
    // fully mapped, they may learn Explorer (frequent-action rate). Remembered per character.
    if (prevExp < 100) {
      c._xpFirstEntry ??= [];
      if (!c._xpFirstEntry.includes(toProv.id)) {
        c._xpFirstEntry.push(toProv.id);
        trySkillGain(turnContext, c, 'explorer', SKILLGAIN_COMMON);
      }
    }
    const mappedNow = theShareOfAProvinceMappedOnceAShareIsAdded(prevExp, explGainMove); // his realm's share mapped now, read back below as written
    toProv.exploredBy[c.player] = mappedNow;
    toProv.explored = mappedNow;
    creditMapped(c, prevExp, mappedNow); // TITLE MERIT: Cartographer
    // NAVAL L6 — charting the coast: entering a SEA province while leading naval units adds
    // +5% exploration to each LAND province adjacent to this sea province.
    const _chartsEachCoast = theShareAVoyageChartsOfEachCoastBesideTheSea(
      toProv.terrain,
      perkTier(c, 'naval') > 0,
      (asItsGuardReadsIt(c.armies) ?? []).some((a) => SEA_TYPES.has(a.type)),
    );
    if (_chartsEachCoast > 0) {
      getNeighborsP(toProv, G.world.cols, G.world.rows, G.world.provinces).forEach(
        (nb: Province | null | undefined) => {
          if (nb && aProvinceBesideTheSeaIsACoastAVoyageCharts(nb.terrain)) {
            nb.exploredBy ??= {};
            const _npe = (nb.exploredBy[c.player] ?? 0) || 0;
            const _npeNow = theShareOfAProvinceMappedOnceAShareIsAdded(_npe, _chartsEachCoast); // read back below as written
            nb.exploredBy[c.player] = _npeNow;
            nb.explored = _npeNow;
            creditMapped(c, _npe, _npeNow);
          }
        },
      );
    }
    // tell the player how far this move mapped the province, and its new total (or that it
    // was already fully explored).
    {
      const _eg = toProv.explored - prevExp,
        _en = toProv.explored;
      _moveMapping = { before: prevExp, gain: _eg, now: _en };
    }
    // Check if any features are now discoverable
    const totalF = (asItsGuardReadsIt(toProv.features) ?? []).length;
    if (totalF > 0) {
      const thresh = 100 / totalF;
      const _spotted: ProvinceFeature[] = [];
      toProv.features.forEach((f, idx) => {
        if (
          !featDiscovered(f, c.player) &&
          !(f._hidden && f._hiddenBy !== c.player) &&
          toProv.explored >= thresh * (idx + 1)
        ) {
          discoverFeat(f, c.player);
          TM(c).featuresFound += 1; // TITLE MERIT: Loremaster
          _spotted.push(f);
        }
      });
      // EXPLORER L6 — Pathfinder: on entry, automatically spot ONE random not-yet-found lair
      // (was: all of them).
      if (perkTier(c, 'explorer') > 0) {
        const _hiddenPool = toProv.features.filter(
          (f) => !featDiscovered(f, c.player) && !(f._hidden && f._hiddenBy !== c.player),
        );
        if (_hiddenPool.length > 0) {
          const _pf = theOneThePickFell(_hiddenPool[Math.floor(kcRng() * _hiddenPool.length)]);
          discoverFeat(_pf, c.player);
          TM(c).featuresFound += 1;
          _spotted.push(_pf);
        }
      }
      // Hide Lairs: a rival's illusion conceals lairs here that this explorer has not already
      // found — they sense the interference but cannot discover what lies hidden.
      if (toProv.features.some((f) => f._hidden && f._hiddenBy !== c.player && !featDiscovered(f, c.player))) {
        _discoveryLines.push([
          {
            kind: "a veiling illusion clouds a hero's search on the march",
            heroName: c.name,
            provinceName: toProv.name,
          },
          {
            audience: { actor: c.player, realms: [c.player] },
            hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
            phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
            province: toProv.id,
          },
        ]);
      }
      // Item: report a spotted-on-entry lair in the SAME style as an Explore discovery, and
      // note when a lair the character stumbles into has already been cleared (no guardian
      // remains).
      if (_spotted.length === 1) {
        const f = _spotted[0];
        if (!f) throw new TypeError('the one site spotted is none'); // the list holds one, just counted
        _discoveryLines.push([
          {
            kind: 'a hero spots a site as he marches into a province',
            heroName: c.name,
            provinceName: toProv.name,
            site: aSiteSpottedOnTheMarchAsTheLineNamesIt(f),
          },
          {
            audience: { actor: c.player, realms: [c.player] },
            hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
            phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
            province: toProv.id,
          },
        ]);
      } else if (_spotted.length > 1) {
        _discoveryLines.push([
          {
            kind: 'a hero spots several sites as he marches into a province',
            heroName: c.name,
            provinceName: toProv.name,
            sites: theSitesSpottedOnTheMarchAsTheLineNamesThem(_spotted),
          },
          {
            audience: { actor: c.player, realms: [c.player] },
            hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
            phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
            province: toProv.id,
          },
        ]);
      }
    }
  }
  // Check for neutral guard hero defending this province
  const neutralGuard = G.characters.find(
    (ng) =>
      ng.alive &&
      ng.player === null &&
      ng._isNeutralGuard &&
      ng.location === toProv.id &&
      (asItsGuardReadsIt(ng.armies) ?? []).length > 0,
  );

  if (neutralGuard && toProv.owner === null && (asItsGuardReadsIt(c.armies) ?? []).length > 0) {
    c._attackedFrom = prov.id; // track for retreat
    // R-250 (c): the realm that begins the battle against the guard is the one that fights it on, with its allies
    if (!toProv._battleUnresolved || toProv._battleBegunBy == null) toProv._battleBegunBy = c.player;
    // ── CONTINGENT UNIFY (AK 4.1.2) ── Check if other friendly characters also have a Move
    // order to this province this phase
    const phOrders = asItsGuardReadsIt(G.turnOrders) ?? {};
    const friendlyReinforcements: Character[] = [];
    G.characters.forEach((ally) => {
      if (!ally.alive || ally.id === c.id || ally.player !== c.player) return;
      if ((asItsGuardReadsIt(ally.armies) ?? []).length === 0) return;
      const allyOrder = phOrders[ally.id]?.[ph];
      // Same normalisation trap as the casting limit: the player portal saves "Move" with a
      // "prov:<id>" target, the bots save "move" with a bare id. The raw comparison matched
      // only the bots, so allied contingents of a HUMAN realm never unified.
      if (!allyOrder || !hisOrderIsAMove(turnContext, ally, allyOrder)) return;
      const allyDest = intendedDestination(turnContext, ally, allyOrder);
      if (allyDest?.id !== toProv.id) return;
      if (hasAlreadySteppedOrFoughtThisPhase(turnContext, ally, ph)) return; // KD-374: before the roll
      // Roll contingent unify chance based on March skill and distance
      const marchLvl = effStat(turnContext, c, 'march');
      // AK [4.1.2]: the unify chance depends on how far apart the two contingents started — 0
      // = both set out from the same province, 1 = adjacent, 2+ = converging from opposite
      // directions.
      const unifyDist = Math.min(2, Number(provDistance(turnContext, ally.location, prov.id)));
      // + sd04 Signal Fires (the discoveries' registry's since plan P1-19af: "movementCost: a realm's discoveries help
      // converging columns unite")
      const _discUnify = whatARealmsDiscoveriesAddToConvergingColumnsChanceToUnite(G.players[c.player]);
      const unifyChancePct = Math.min(100, contingentUnifyChance(marchLvl, unifyDist, false) + _discUnify); // sd04 Signal Fires is now a `unify` effect
      const unifyRoll = d100();
      if (unifyRoll <= unifyChancePct) {
        friendlyReinforcements.push(ally);
        emit(turnContext, {
          type: 'combat',
          fact: {
            kind: "a contingent joins a hero's assault on a guarded province",
            allyName: ally.name,
            heroName: c.name,
            provinceName: toProv.name,
            marchLevel: marchLvl,
            chance: unifyChancePct,
            roll: unifyRoll,
          },
          audience: { actor: c.player, realms: [c.player] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: toProv.id,
        });
        // Move ally into province and mark as having used their move this phase
        markAFriendWhoJoinsAsHavingMarched(ally, toProv); // KD-374
        prov.characters = (asItsGuardReadsIt(prov.characters) ?? []).filter((id) => id !== ally.id);
        toProv.characters = asItsGuardReadsIt(toProv.characters) ?? [];
        if (!toProv.characters.includes(ally.id)) toProv.characters.push(ally.id);
        ally.location = toProv.id;
        movePoints[ally.id] = Math.max(0, (movePoints[ally.id] ?? 0) - 1);
        // Prevent ally from processing their own move this phase (mark as spent)
        const theAllysId = ally.id;
        G.turnOrders[theAllysId] ??= [];
        G.turnOrders[theAllysId][ph] = { ...allyOrder, _unifiedWith: c.id }; // allyOrder: the order read there above
      } else {
        emit(turnContext, {
          type: 'combat',
          fact: {
            kind: 'a contingent cannot link up in time against a guarded province',
            allyName: ally.name,
            heroName: c.name,
            provinceName: toProv.name,
            marchLevel: marchLvl,
            chance: unifyChancePct,
            roll: unifyRoll,
          },
          audience: { actor: c.player, realms: [c.player] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        });
      }
    });

    // Build combined army list for battle
    const combinedArmies = [
      ...(asItsGuardReadsIt(c.armies) ?? []),
      ...friendlyReinforcements.flatMap((a) => asItsGuardReadsIt(a.armies) ?? []),
    ];
    // the BEST commander present leads the pooled host, not simply the mover.
    const _aPick = pickBattleCommander(turnContext, c, friendlyReinforcements, combinedArmies, toProv, true);
    const _aLead = theCommanderPicked(_aPick.leader),
      _aParty = [c, ...friendlyReinforcements];
    const battleAttacker = {
      ..._aLead,
      armies: combinedArmies,
      _reinforcedBy: _aPick.others.map(theNameOfAHeroWhoJoins),
      ...landingPartyFlags(turnContext, _aParty, toProv),
    }; // Reaver Crews (2026-09-23e) and Raid the Coast (2026-09-23f) stay with the landed troops whoever commands
    if (friendlyReinforcements.length > 0) {
      if (_aPick.changed)
        emit(turnContext, {
          type: 'combat',
          fact: commandHandoverLine(_aLead, c, toProv.name),
          audience: { actor: c.player, realms: [c.player], seen: 'battle' },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: toProv.id,
        });
      emit(turnContext, {
        type: 'combat',
        fact: {
          kind: 'a combined force goes into battle against a guarded province',
          leaderName: _aLead.name,
          units: combinedArmies.length,
          reinforcedBy: _aPick.others.map(theNameOfAHeroWhoJoins),
        },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: toProv.id,
      });
    }

    // Give province the neutral guard's armies as defenders for this battle
    const _savedNeutralDefs = toProv.neutralDefenders;
    toProv.neutralDefenders = [...(asItsGuardReadsIt(neutralGuard.armies) ?? [])];
    if (_fmSlip && kcRng() < 0.5) {
      toProv._battleUnresolved = true;
      emit(turnContext, {
        type: 'move',
        fact: {
          kind: 'a Forced March slips into a province without giving battle',
          heroName: c.name,
          provinceName: toProv.name,
        },
        audience: { actor: c.player, realms: [c.player], seen: 'there' },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: toProv.id,
      });
      return;
    } // MARCH L7 slip
    const battle = combatVsNPC(turnContext, battleAttacker, toProv, neutralGuard);
    // The guard may have been slain in the pre-battle duel — if so their surviving troops
    // fight on and remain as a LEADERLESS neutral garrison of the province, never as the dead
    // hero's personal army (and never as a player garrison).
    const _guardSlainInDuel = !neutralGuard.alive;
    // Sync hero's armies back from what survived in the battle
    neutralGuard.armies = [...(asItsGuardReadsIt(toProv.neutralDefenders) ?? [])];
    toProv.neutralDefenders = _savedNeutralDefs;
    // Split surviving combined armies back to each hero.
    // IMPORTANT: this MUST run even when there are no reinforcements. The battle is fought
    // on a shallow copy (battleAttacker) whose army array is a *copy* of c.armies, so the
    // casualties applied inside combatVsNPC (a._died / the filter on battleAttacker.armies)
    // never reach the real c.armies unless we re-sync here. Skipping this for the
    // no-reinforcement case left units that were "annihilated in the rout" still alive under
    // their leader in the next report.
    const survivingCombined = asItsGuardReadsIt(battleAttacker.armies) ?? [];
    // Simple split: each original army keeps its identity via reference
    _aParty.forEach((m) => {
      m.armies = (asItsGuardReadsIt(m.armies) ?? []).filter((a) => survivingCombined.includes(a));
    });
    // combatVsNPC applies a losing retreat to the *copy* — propagate it to the REAL
    // characters. Item 2: the whole pooled party falls back together, not just the leader's
    // copy, and the surviving state written onto the copy (HP, items spent, skill gains) is
    // synced back onto the real commander who actually led.
    syncLeaderCopy(turnContext, _aLead, battleAttacker);
    // a chieftain's guard is a real land (or sea) battle and pays Grand Marshal / Sea Lord
    // merit exactly as a war with a rival realm does. `creditBattle` picks the bucket off the
    // province's terrain, so a neutral SEA province pays the Sea Lord, and the neutral
    // commander (player==null) is never debited — only the attacker's own losses count
    // against them. Credited AFTER the copy is synced back, so the sync can never write a
    // pre-battle snapshot of `tm` over the merit just earned.
    creditBattle(turnContext, _aLead, null, battle, toProv);
    if (battleAttacker.location !== _aLead.location || battleAttacker.location !== c.location) {
      _aParty.forEach((m) => {
        if (m.location !== battleAttacker.location) relocateChar(turnContext, m, battleAttacker.location);
      });
    }
    if (battle.won) markOrcAttackWin(c, G, battle); // orc war-spoils — this attacking force won (line appended to the report)
    emitBattle(turnContext, battle, toProv, ph, [c.player], { actor: c.player }); // item 5
    // 2026-10-09 (Toby item 1): a hero pulled into this assault marched and fought, but every
    // line above is filed under the mover, so his own season was blank. Point him at it, as the
    // realm-vs-realm assault below does.
    friendlyReinforcements.forEach((r) => {
      notifyTarget(
        turnContext,
        r,
        {
          kind: "a hero marches in another hero's host against a province",
          heroName: r.name,
          commanderName: c.name,
          provinceName: toProv.name,
          fellThere: asItsGuardReadsIt(r.alive) === false,
        },
        ph,
        'combat',
      );
    });
    if (battle.won) {
      _payWinPoint();
      // ── Fate of the guard's SURVIVORS ── combatVsNPC has already applied the casualty
      // rolls — identical to a beaten player, plus the extra no-escape roll, since neutrals
      // cannot retreat. Whatever is left here LIVED. erodeGuardSurvivors then flees / demotes
      // / disbands them; the same helper runs on every contested re-fight, so a guard erodes
      // at the same rate each time he loses.
      const defSurvivors = erodeGuardSurvivors(
        turnContext,
        _guardSlainInDuel ? null : neutralGuard,
        toProv,
        asItsGuardReadsIt(neutralGuard.armies) ?? [],
        (line) => {
          emit(turnContext, {
            type: 'combat',
            fact: line,
            audience: { actor: c.player, realms: [] },
            hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
            phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
            province: toProv.id,
          });
        },
        c.name,
        battle.theBeatenDefendersHeldAShieldFort,
        battle.theBeatenDefendersAsTheyFought,
      );
      neutralGuard.armies = defSurvivors;
      if (_guardSlainInDuel) {
        // The guard is dead — the survivors are the province's leaderless garrison now.
        neutralGuard.armies = [];
        neutralGuard._isNeutralGuard = false;
        toProv.neutralDefenders = defSurvivors;
        toProv.npcArmies = defSurvivors.length;
        toProv._leaderlessDefenders = defSurvivors.length > 0;
        if (defSurvivors.length > 0) {
          toProv._battleUnresolved = true;
          emit(turnContext, {
            type: 'combat',
            fact: {
              kind: "a fallen guard's garrison refuses to yield",
              survivors: defSurvivors.length,
              provinceName: toProv.name,
            },
            audience: { actor: c.player, realms: [], seen: 'battle' },
            hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
            phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
            province: toProv.id,
          });
        }
      } else
        // If survivors remain, guard rallies — they will fight again next phase (they stay in
        // province)
        if (defSurvivors.length > 0) {
          neutralGuard._isNeutralGuard = true; // stays as guard — will trigger another battle next phase
          toProv._battleUnresolved = true; // co-located forces will fight again at the start of next phase
          emit(turnContext, {
            type: 'combat',
            fact: {
              kind: 'a beaten guard rallies his surviving units',
              guardName: neutralGuard.name,
              survivors: defSurvivors.length,
              provinceName: toProv.name,
            },
            audience: { actor: c.player, realms: [], seen: 'battle' },
            hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
            phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
            province: toProv.id,
          });
          emit(turnContext, {
            type: 'combat',
            fact: {
              kind: 'the battle for a guarded province is not over',
              provinceName: toProv.name,
              guardName: neutralGuard.name,
            },
            audience: { actor: c.player, realms: [], seen: 'battle' },
            hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
            phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
            province: toProv.id,
          });
        } else {
          neutralGuard._isNeutralGuard = false;
          neutralGuard._justDefeated = true;
          neutralGuard.name = neutralGuard.name.replace(' (wandering)', '') + ' (wandering)';
          // Immediately flee to an adjacent province — prefer non-enemy provinces
          const ngProv = G.world.provinces[neutralGuard.location];
          if (ngProv) {
            const ngNeighbors = getNeighborsP(ngProv, G.world.cols, G.world.rows, G.world.provinces).filter(
              (n) => n.terrain !== 'sea',
            );
            // Prefer province not owned by the attacker
            const safeNeighbors = ngNeighbors.filter((n) => n.owner !== c.player);
            const fleeDest = (safeNeighbors.length > 0 ? safeNeighbors : ngNeighbors)[
              Math.floor(kcRng() * (safeNeighbors.length || ngNeighbors.length))
            ];
            if (fleeDest) {
              ngProv.characters = (asItsGuardReadsIt(ngProv.characters) ?? []).filter((id) => id !== neutralGuard.id);
              fleeDest.characters = asItsGuardReadsIt(fleeDest.characters) ?? [];
              if (!fleeDest.characters.includes(neutralGuard.id)) fleeDest.characters.push(neutralGuard.id);
              neutralGuard.location = fleeDest.id;
              neutralGuard.locationName = fleeDest.name;
              emit(turnContext, {
                type: 'combat',
                fact: {
                  kind: 'a beaten guard flees to a neighbouring province',
                  guardName: neutralGuard.name,
                  destinationName: fleeDest.name,
                },
                audience: { actor: c.player, realms: [], seen: 'battle' },
                hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
                phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
                province: toProv.id,
              });
            } else {
              emit(turnContext, {
                type: 'combat',
                fact: { kind: 'a beaten guard retreats into the wilderness', guardName: neutralGuard.name },
                audience: { actor: c.player, realms: [], seen: 'battle' },
                hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
                phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
                province: toProv.id,
              });
            }
          }
        }
      // Province is claimed when all defenders are eliminated (no survivors to rally)
      if (defSurvivors.length === 0) {
        setProvinceOwner(turnContext, toProv, c.player, c, ph);
        theContestForAProvinceEndsAsItIsClaimed(turnContext, toProv, c.player); // KD-018
        toProv.neutralDefenders = [];
        player.merits += toProv.tax;
        if (asItsGuardReadsIt(c.alive) !== false) c.merits = (c.merits || 0) + toProv.tax; // 2026-09-21: a commander slain in the pre-battle duel earns no personal merit
        toProv._hadBattleThisTurn = true;
        emit(turnContext, {
          type: 'combat',
          fact: {
            kind: 'a hero claims a guarded province',
            heroName: c.name,
            heroFell: asItsGuardReadsIt(c.alive) === false,
            provinceName: toProv.name,
            realmName: player.name,
            merit: toProv.tax,
          },
          audience: { actor: c.player, realms: [], seen: 'battle' },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: toProv.id,
        });
        if (!player.provinces.includes(toProv.id)) player.provinces.push(toProv.id);
      } // end if(defSurvivors.length===0)
    } else {
      // Attacker lost — neutral guard holds (survivors already rallied above)
      toProv.neutralDefenders = [...(asItsGuardReadsIt(neutralGuard.armies) ?? [])];
      if (_guardSlainInDuel) {
        // The guard died in the duel but their troops threw the attack back regardless.
        neutralGuard.armies = [];
        neutralGuard._isNeutralGuard = false;
        toProv.npcArmies = toProv.neutralDefenders.length;
        toProv._leaderlessDefenders = toProv.neutralDefenders.length > 0;
        if (toProv._leaderlessDefenders)
          emit(turnContext, {
            type: 'combat',
            fact: { kind: "a fallen guard's garrison holds the province", provinceName: toProv.name },
            audience: { actor: c.player, realms: [], seen: 'battle' },
            hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
            phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
            province: toProv.id,
          });
      }
      toProv.characters = toProv.characters.filter((id) => id !== c.id);
      prov.characters.push(c.id);
      c.location = prov.id; // rule: never zero remaining move points — the attack move already cost its point; the rest of the turn's budget stays.
    }
  } else if (
    toProv.owner !== null &&
    toProv.owner !== c.player &&
    (asItsGuardReadsIt(c.armies) ?? []).length > 0 &&
    areEnemies(turnContext, c.player, toProv.owner)
  ) {
    // ENEMY-owned province → invasion/battle (below). ALLIED-owned falls through to the final
    // else and is treated as a peaceful entry (allies grant free passage and never fight
    // here); NEUTRAL-owned was already turned back at the border above.
    c._attackedFrom = prov.id; // track for retreat
    // the hosts standing here that fight for the province: the owner's, and (R-277) a host of a Good realm or of its
    // ally standing in the other's province, against a realm its own is at war with; the owner's own commander leads
    // the defence ahead of an ally's
    const theProvincesOwner = toProv.owner;
    const theHostsThatDefendIt = G.characters.filter(
      (d) =>
        d.alive &&
        d.location === toProv.id &&
        (asItsGuardReadsIt(d.armies) ?? []).length > 0 &&
        doesAHostJoinTheDefenceOfTheProvince(turnContext, d.player, theProvincesOwner, c.player),
    );
    const defChar = theHostsThatDefendIt.find((d) => d.player === toProv.owner) ?? theHostsThatDefendIt[0];
    if (!defChar) {
      // No living commander to rally them: any leaderless host of the owner standing here
      // folds into the garrison and fights on as a commanderless force.
      const _llHere = (asItsGuardReadsIt(G.characters) ?? []).filter(
        (dc) =>
          !dc.alive &&
          dc._leaderlessHost &&
          dc.player === toProv.owner &&
          dc.location === toProv.id &&
          (asItsGuardReadsIt(dc.armies) ?? []).length > 0,
      );
      if (_llHere.length > 0) {
        toProv.garrisonArmies = (asItsGuardReadsIt(toProv.garrisonArmies) ?? []).concat(
          _llHere.flatMap((dc) => {
            const a = asItsGuardReadsIt(dc.armies) ?? [];
            dc.armies = [];
            delete dc._leaderlessHost;
            return a;
          }),
        );
        emit(turnContext, {
          type: 'combat',
          fact: { kind: 'leaderless troops form up with the garrison', provinceName: toProv.name },
          audience: { actor: toProv.owner, realms: [toProv.owner], seen: 'battle' },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: toProv.id,
        });
      }
    }
    if (defChar) {
      // Contingent unify for PvP attacker too
      const pvpReinforcements: Character[] = [];
      G.characters.forEach((ally) => {
        if (!ally.alive || ally.id === c.id || ally.player !== c.player) return;
        if ((asItsGuardReadsIt(ally.armies) ?? []).length === 0) return;
        const allyOrder = asItsGuardReadsIt(G.turnOrders)?.[ally.id]?.[ph];
        if (!allyOrder || !hisOrderIsAMove(turnContext, ally, allyOrder)) return; // see the note on the NPC-side unify above
        {
          const _aDest = intendedDestination(turnContext, ally, allyOrder);
          if (_aDest?.id !== toProv.id) return;
        }
        if (hasAlreadySteppedOrFoughtThisPhase(turnContext, ally, ph)) return; // KD-374: before the roll
        const marchLvl = effStat(turnContext, c, 'march');
        const unifyDist = Math.min(2, Number(provDistance(turnContext, ally.location, prov.id)));
        const unifyPct = Math.min(
          100,
          contingentUnifyChance(marchLvl, unifyDist, false) +
            whatARealmsDiscoveriesAddToConvergingColumnsChanceToUnite(G.players[c.player]),
        ); // + sd04 Signal Fires (the discoveries' registry's, P1-19af)
        const roll = d100();
        if (roll <= unifyPct) {
          pvpReinforcements.push(ally);
          emit(turnContext, {
            type: 'combat',
            fact: {
              kind: "a contingent joins a hero's assault on a rival's province",
              allyName: ally.name,
              heroName: c.name,
              provinceName: toProv.name,
              chance: unifyPct,
              roll,
            },
            audience: { actor: c.player, realms: [c.player], seen: 'battle' },
            hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
            phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
            province: toProv.id,
          });
          markAFriendWhoJoinsAsHavingMarched(ally, toProv); // KD-374
          prov.characters = (asItsGuardReadsIt(prov.characters) ?? []).filter((id) => id !== ally.id);
          if (!toProv.characters.includes(ally.id)) toProv.characters.push(ally.id);
          ally.location = toProv.id;
          movePoints[ally.id] = Math.max(0, (movePoints[ally.id] ?? 0) - 1);
          const theAllysId = ally.id;
          G.turnOrders[theAllysId] ??= [];
          G.turnOrders[theAllysId][ph] = { ...allyOrder, _unifiedWith: c.id }; // allyOrder: the order read there above
        } else {
          emit(turnContext, {
            type: 'combat',
            fact: {
              kind: "a contingent misses the timing against a rival's province",
              allyName: ally.name,
              provinceName: toProv.name,
            },
            audience: { actor: c.player, realms: [c.player] },
            hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
            phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          });
        }
      });
      // Defender unify (defenders in same province always combine)
      const defReinforcements = theHostsThatDefendIt.filter((d) => d.id !== defChar.id);
      effStat(turnContext, defChar, 'naval');
      // Item (reorder): the "…moves into… a battle is initiated" line must be the FIRST line
      // of the battle block — before the defender's reinforce/rally form-up. Those lines are
      // therefore COLLECTED here (not logged inline) and spliced into battle.narrative right
      // after the move-in line, once combatVsChar has produced it. (Previously they were
      // emitted immediately, so they printed ABOVE the move-in line.)
      const _defFormupLines: Extract<
        NarrativeLine,
        {
          kind:
            | 'a defender is reinforced by the heroes beside him'
            | "a province's standing troops rally to its defender"
            | 'the most seasoned captain takes command of the combined host';
        }
      >[] = [];
      // Naval skill gives defenders unify bonus for sea battles
      if (defReinforcements.length > 0) {
        _defFormupLines.push({
          kind: 'a defender is reinforced by the heroes beside him',
          heroName: defChar.name,
          reinforcedBy: defReinforcements.map((d) => d.name),
          provinceName: toProv.name,
        });
      }
      // ── Standing troops rally to the defence ── A province's own units do not stand idle
      // while a friendly hero fights for it. Two sources join the defender's line:
      // • the unled garrison (toProv.garrisonArmies)
      // • any leaderless host here — a hero of this player who fell earlier this turn but
      // whose army fought on; his troops rally to the living commander.
      // They are pooled onto combinedDef so they share the battle line, terrain, tactics and
      // casualties. Their origin is tracked so survivors can be returned to the right place
      // (garrison vs. leaderless host) afterwards: the marks are written just before the battle (below), once it is sure
      // to be fought, so a column that slips in or comes veiled leaves none.
      const _garrisonHere: AUnitAsTheMarchMarksIt[] = [...(asItsGuardReadsIt(toProv.garrisonArmies) ?? [])];
      const _leaderlessHosts = (asItsGuardReadsIt(G.characters) ?? []).filter(
        (dc) =>
          !dc.alive &&
          dc._leaderlessHost &&
          dc.player === toProv.owner &&
          dc.location === toProv.id &&
          (asItsGuardReadsIt(dc.armies) ?? []).length > 0,
      );
      const _rallied = [..._garrisonHere, ..._leaderlessHosts.flatMap((dc) => dc.armies)];
      if (_rallied.length > 0) {
        // say how many units rally and what they are — "(1)" read as a bare number.
        const _bits: TroopsThatRallyToADefender[] = [];
        if (_garrisonHere.length > 0)
          _bits.push({ kind: "the province's garrison rallies", units: theUnitsAsTheLineNamesThem(_garrisonHere) });
        _leaderlessHosts.forEach((dc) =>
          _bits.push({
            kind: "a fallen hero's leaderless host rallies",
            heroName: dc.name,
            units: theUnitsAsTheLineNamesThem(dc.armies),
          }),
        );
        _defFormupLines.push({
          kind: "a province's standing troops rally to its defender",
          provinceName: toProv.name,
          defenderName: defChar.name,
          troops: _bits,
        });
      }
      const _atkPooled = [
        ...(asItsGuardReadsIt(c.armies) ?? []),
        ...pvpReinforcements.flatMap((a) => asItsGuardReadsIt(a.armies) ?? []),
      ];
      const _defPooled = [
        ...(asItsGuardReadsIt(defChar.armies) ?? []),
        ...defReinforcements.flatMap((d) => asItsGuardReadsIt(d.armies) ?? []),
        ..._rallied,
      ];
      // the BEST commander on each side takes the combined host. Strict best score wins; the
      // loser of the contest stands in the line as a contingent commander.
      const _aP = pickBattleCommander(turnContext, c, pvpReinforcements, _atkPooled, toProv, true);
      const _dP = pickBattleCommander(turnContext, defChar, defReinforcements, _defPooled, toProv, false);
      const _atkLead = theCommanderPicked(_aP.leader),
        _defLead = theCommanderPicked(_dP.leader);
      const _atkParty = [c, ...pvpReinforcements];
      if (_aP.changed)
        emit(turnContext, {
          type: 'combat',
          fact: commandHandoverLine(_atkLead, c, toProv.name),
          audience: { actor: c.player, realms: [c.player], seen: 'battle' },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: toProv.id,
        });
      if (_dP.changed) _defFormupLines.push(commandHandoverLine(_defLead, defChar, toProv.name));
      const combinedAtk = { ..._atkLead, armies: _atkPooled, ...landingPartyFlags(turnContext, _atkParty, toProv) }; // Reaver Crews (2026-09-23e) and Raid the Coast (2026-09-23f) stay with the landed troops whoever commands
      const combinedDef = { ..._defLead, armies: _defPooled };
      const _vDefs = [defChar, ...defReinforcements].filter(Boolean);
      if (isVeiled(turnContext, c) || (_vDefs.length > 0 && _vDefs.every((d) => isVeiled(turnContext, d)))) {
        return;
      } // ILLUSORY L9 VEIL: a veiled attacker slips in unseen; a wholly-veiled defence cannot be found — no battle, no contest flagged (it triggers when the veil parts, via the re-trigger scan).
      if (_fmSlip && kcRng() < 0.5) {
        toProv._battleUnresolved = true;
        emit(turnContext, {
          type: 'move',
          fact: {
            kind: 'a Forced March slips into a province without giving battle',
            heroName: c.name,
            provinceName: toProv.name,
          },
          audience: { actor: c.player, realms: [c.player], seen: 'there' },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: toProv.id,
        });
        return;
      } // MARCH L7 slip
      // The battle is fought: the rallied troops carry their origin into it, and its end below wipes the marks.
      _garrisonHere.forEach((a) => {
        a._fromGarrison = true;
      });
      _leaderlessHosts.forEach((dc) => {
        dc.armies.forEach((a: AUnitAsTheMarchMarksIt) => {
          a._fromLeaderless = dc.id;
        });
      });
      turnContext._companiesSentOverland = []; // what this battle's beaten fleet sends overland (navalSplitRetreat)
      const battle = combatVsChar(turnContext, combinedAtk, combinedDef, toProv);
      const theBattleAsItsGuardsReadIt = asItsGuardReadsIt(battle); // read unguarded below too
      syncLeaderCopy(turnContext, _atkLead, combinedAtk);
      syncLeaderCopy(turnContext, _defLead, combinedDef); // wounds, deaths, spent items and skill gains land on the real commanders
      creditBattle(turnContext, _atkLead, _defLead, battle, toProv);
      // the attacker's realm, the owner's and the realm of each host that defends it (R-277: an ally reads the battle)
      const targets = [...new Set([c.player, toProv.owner, defChar.player, ...defReinforcements.map((d) => d.player)])];
      // Reorder: place the collected reinforce/rally lines immediately AFTER the "…moves
      // into… a battle is initiated." line so the move that triggers the fight reads first,
      // then the defence forms up. Splice after that line if present (first-contact battle);
      // otherwise (no move-in line, e.g. a suppressed/edge case) prepend so they still lead
      // the block.
      if (_defFormupLines.length && theBattleAsItsGuardsReadIt && Array.isArray(theBattleAsItsGuardsReadIt.narrative)) {
        // The "…moves into… a battle is initiated." line: a fact (P1-12c5), found by its kind.
        const _mi = battle.narrative.findIndex(
          (l: NarrativeLine | null | undefined) =>
            l?.kind === 'the attacker moves into the province and a battle is initiated',
        );
        narrateAt(battle.narrative, _mi >= 0 ? _mi + 1 : 0, _defFormupLines);
      }
      // charIds names EVERY commander who fought — attacker + his reinforcements, defender +
      // his. Without it the DEFENDING player's copy of the battle inherited the attacker's
      // log context (a charId not in their Chronicle) and fell into Realm Events, leaving the
      // defending hero's own phase block empty. Each extra same-side commander also gets a
      // pointer line.
      const _battleChars = [
        c.id,
        ...pvpReinforcements.map((r) => r.id),
        defChar.id,
        ...defReinforcements.map((d) => d.id),
      ];
      if (theBattleAsItsGuardsReadIt?.won) markOrcAttackWin(c, G, battle); // orc war-spoils — this attacking force won (line appended to the report)
      emitBattle(turnContext, battle, toProv, ph, targets, { actor: c.player, charIds: _battleChars }); // item 5
      // 2026-09-21: these pointers are written AFTER the battle, so a same-side hero who fell in
      // its pre-battle duel must be told in the past tense, not as if he still marches.
      defReinforcements.forEach((d) => {
        notifyTarget(
          turnContext,
          d,
          {
            kind: "a hero stands in the battle line beside his realm's defender",
            heroName: d.name,
            defenderName: defChar.name,
            provinceName: toProv.name,
            fellThere: asItsGuardReadsIt(d.alive) === false,
          },
          ph,
          'combat',
        );
      });
      pvpReinforcements.forEach((r) => {
        notifyTarget(
          turnContext,
          r,
          {
            kind: "a hero marches in another hero's host against a province",
            heroName: r.name,
            commanderName: c.name,
            provinceName: toProv.name,
            fellThere: asItsGuardReadsIt(r.alive) === false,
          },
          ph,
          'combat',
        );
      });
      // combatVsChar fights on pooled COPIES (combinedAtk/combinedDef) and marks fallen units
      // with _died on the shared army objects. Write those casualties back to the real
      // characters and their reinforcements so destroyed armies are actually removed
      // (otherwise annihilated units linger on the real characters).
      [c, ...pvpReinforcements].forEach((ch) => {
        ch.armies = (asItsGuardReadsIt(ch.armies) ?? []).filter((a: ArmyInABattle) => !a._died && !a._disbanded);
      });
      [defChar, ...defReinforcements].forEach((ch) => {
        ch.armies = (asItsGuardReadsIt(ch.armies) ?? []).filter((a: ArmyInABattle) => !a._died && !a._disbanded);
      });
      // AK [3.15]: a beaten general stops Defending — every general in the beaten party, not only its commander
      if (theBattleAsItsGuardsReadIt)
        (battle.won ? [defChar, ...defReinforcements] : [c, ...pvpReinforcements]).forEach((ch) => {
          noteBattleLoss(turnContext, ch.id, undefined);
        });
      // Rallied troops: survivors of the garrison and of any leaderless host.
      // 2026-09-27 (Toby): HULLS LEFT ASHORE. If the beaten defender had ships it could not
      // take with it, navalSplitRetreat has already put them into toProv.garrisonArmies and
      // flagged the province contested. Three blocks below then behaved as if they were not
      // there — the assignment a few lines down replaced the array outright, the fall-back
      // block emptied it, and the capture check looked only for hostile CHARACTERS — so the
      // report announced hulls holding the field, then deleted them and handed the attacker
      // the province in the same breath. Hold them aside from here on.
      const _navalHeld = navalHeldIn(toProv);
      // ...and the companies a beaten fleet sent overland to a garrison elsewhere: the garrison they rallied from, a
      // leaderless host and the real heroes all still hold them, so they come off every list below with the hulls.
      const _leftElsewhere = [..._navalHeld, ...turnContext._companiesSentOverland];
      // combatVsChar fights on a POOLED COPY, and syncLeaderCopy deliberately does not write
      // `armies` back — the caller splits the pooled list to its owners, and it only strips
      // the dead. A hull the naval retreat took off the copy's list was therefore still on
      // the real commander's, so the same object ended up marching inland with him AND
      // sitting in the province garrison. Take the stranded hulls off every real party
      // member on both sides; they belong to the ground now.
      if (_leftElsewhere.length) {
        [c, ...pvpReinforcements, defChar, ...defReinforcements].forEach((ch: Character | null | undefined) => {
          if (!ch || !Array.isArray(ch.armies)) return;
          const _n = ch.armies.length;
          ch.armies = ch.armies.filter((a) => !_leftElsewhere.includes(a));
          if (ch.armies.length !== _n && typeof refreshMovePool === 'function') refreshMovePool(turnContext, ch);
        });
      }
      // KD-675: a garrison company the attackers' Control Undead turned stands in their host now: the garrison, rebuilt
      // from the list copied before the battle, takes back only the companies still on the defenders' side.
      const _garrisonTurned = _garrisonHere.filter((a) =>
        [c, ...pvpReinforcements].some((ch) => (asItsGuardReadsIt(ch.armies) ?? []).includes(a)),
      );
      const _garrisonSurv = _garrisonHere.filter(
        (a) => !a._died && !a._disbanded && !_leftElsewhere.includes(a) && !_garrisonTurned.includes(a),
      );
      [..._garrisonSurv, ..._garrisonTurned].forEach((a) => {
        delete a._fromGarrison;
      });
      // A leaderless host that has now taken casualties: strip the dead and, if it is wiped
      // out, retire the corpse's host flag so it stops being a combatant.
      _leaderlessHosts.forEach((dc) => {
        dc.armies = (asItsGuardReadsIt(dc.armies) ?? []).filter(
          (a: ArmyInABattle) => !a._died && !a._disbanded && !_leftElsewhere.includes(a),
        );
        dc.armies.forEach((a: AUnitAsTheMarchMarksIt) => {
          delete a._fromLeaderless;
        });
        if (dc.armies.length === 0) delete dc._leaderlessHost;
      });
      // The garrison's home is toProv.garrisonArmies. Whether the survivors stay or fall back
      // is decided once the battle outcome is known, just below. Hulls stranded ashore by the
      // naval retreat stay put whatever the garrison does — they cannot take to the road.
      toProv.garrisonArmies = _navalHeld.concat(_garrisonSurv);
      // combatVsChar decides the DEFENDER's fate on the pooled copy too: on a clean rout it
      // moves combinedDef to the retreat province (fixing both provinces' character lists),
      // while a trapped defence (incl. a trapped Dwarven Shield Fort) is deliberately left
      // standing where it is. The real defChar's location was never synced back from that
      // copy, leaving a retreating defender as a ghost — listed in the retreat province but
      // still claiming to be located in the province they just fled. Sync it, and take the
      // rest of the defending contingent with them: they fought as one pooled force, so they
      // rout as one rather than being abandoned as orphans in a province that is about to
      // change hands.
      if (combinedDef.location !== _defLead.location || combinedDef.location !== defChar.location) {
        const _defFellBackTo = G.world.provinces[combinedDef.location];
        if (_defFellBackTo) {
          _defFellBackTo.characters = asItsGuardReadsIt(_defFellBackTo.characters) ?? [];
          [defChar, ...defReinforcements].forEach((ch) => {
            // a commander slain in the pre-battle duel does NOT follow the rout — the corpse
            // stays in the province where the battle was fought (their grave is already
            // recorded there). Only the living fall back.
            if (!ch.alive) {
              return;
            }
            toProv.characters = (asItsGuardReadsIt(toProv.characters) ?? []).filter((id) => id !== ch.id);
            if (!_defFellBackTo.characters.includes(ch.id)) _defFellBackTo.characters.push(ch.id);
            ch.location = _defFellBackTo.id;
            ch.locationName = _defFellBackTo.name;
            // forced retreat/fall-back does NOT consume move points.
          });
          if (defReinforcements.length > 0) {
            emit(turnContext, {
              type: 'combat',
              fact: {
                kind: "a defender's allies fall back with him",
                allyNames: defReinforcements.map((d) => d.name),
                destinationName: _defFellBackTo.name,
                defenderName: defChar.name,
              },
              audience: { actor: defChar.player, realms: targets, seen: 'battle' },
              hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
              phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
              province: _defFellBackTo.id,
            });
          }
          // The rallied garrison retreats WITH the hero — it garrisons the province he falls
          // back to, since it has no commander of its own to lead it elsewhere. Any surviving
          // leaderless host does the same: its dead commander can no longer carry it.
          const _fallenBack = [
            ..._garrisonSurv,
            ..._leaderlessHosts.flatMap((dc) => {
              const a = asItsGuardReadsIt(dc.armies) ?? [];
              dc.armies = [];
              delete dc._leaderlessHost;
              return a;
            }),
          ];
          if (_fallenBack.length > 0) {
            _defFellBackTo.garrisonArmies = (asItsGuardReadsIt(_defFellBackTo.garrisonArmies) ?? []).concat(
              _fallenBack,
            );
            toProv.garrisonArmies = _navalHeld.slice(); // the stranded hulls do not march inland
            emit(turnContext, {
              type: 'combat',
              fact: {
                kind: "a province's standing troops fall back with its defender",
                provinceName: toProv.name,
                destinationName: _defFellBackTo.name,
                defenderName: defChar.name,
              },
              audience: { actor: defChar.player, realms: targets, seen: 'battle' },
              hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
              phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
              province: _defFellBackTo.id,
            });
          }
        }
      } else {
        // Defender held the ground (won, or repelled and stayed). Any surviving leaderless
        // host is done fighting for now — fold it into the garrison it fought beside, so a
        // corpse is not left owning an army into the next phase.
        const _absorb = _leaderlessHosts.flatMap((dc) => {
          const a = asItsGuardReadsIt(dc.armies) ?? [];
          dc.armies = [];
          delete dc._leaderlessHost;
          return a;
        });
        if (_absorb.length > 0)
          toProv.garrisonArmies = (asItsGuardReadsIt(toProv.garrisonArmies) ?? []).concat(_absorb);
      }
      if (battle.won) {
        // Winning the battle is not the same as taking the ground. A dug-in or trapped
        // defence
        // (a trapped Dwarven Shield Fort / nowhere to retreat) leaves enemy armies still standing here,
        // and so does a third party's force that was never part of this fight. Claiming the
        // province over the top of them would hand the attacker ownership of ground they do
        // not hold and quietly end a battle that is still going. Only take the province if
        // nobody armed and hostile is left standing in it; otherwise leave it contested so
        // resolveStalledBattles resumes the fight next phase.
        const _hostileLeft = (asItsGuardReadsIt(G.characters) ?? []).some(
          (ch) =>
            ch.alive &&
            ch.location === toProv.id &&
            (asItsGuardReadsIt(ch.armies) ?? []).length > 0 &&
            ch.player !== null &&
            ch.player !== c.player,
        );
        // …and hulls the beaten defender left ashore are an armed enemy force standing on the
        // ground too, commander or no commander (2026-09-27, Toby).
        const _navalBlock = navalHeldIn(toProv, c.player);
        _payWinPoint();
        if (_hostileLeft || _navalBlock.length > 0) {
          toProv._battleUnresolved = true;
          emit(turnContext, {
            type: 'combat',
            fact: {
              kind: "a hero carries the field but the rival's province stays contested",
              heroName: c.name,
              heroFell: asItsGuardReadsIt(c.alive) === false,
              provinceName: toProv.name,
            },
            audience: { actor: c.player, realms: targets, seen: 'battle' },
            hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
            phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
            province: toProv.id,
          });
          if (!_hostileLeft && _navalBlock.length > 0)
            emit(turnContext, {
              type: 'combat',
              fact: navalHoldLine(turnContext, toProv, _navalBlock, player.name),
              audience: { actor: c.player, realms: targets, seen: 'battle' },
              hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
              phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
              province: toProv.id,
            });
        } else {
          G.players.forEach((p, pi) => {
            if (pi !== c.player) {
              const i = p.provinces.indexOf(toProv.id);
              if (i > -1) p.provinces.splice(i, 1);
            }
          });
          setProvinceOwner(turnContext, toProv, c.player, c, ph);
          theContestForAProvinceEndsAsItIsClaimed(turnContext, toProv, c.player); // KD-018
          if (!player.provinces.includes(toProv.id)) player.provinces.push(toProv.id);
          emit(turnContext, {
            type: 'combat',
            fact: {
              kind: "a hero claims a rival's province",
              heroName: c.name,
              heroIsAlive: c.alive,
              provinceName: toProv.name,
              realmName: player.name,
            },
            audience: { actor: c.player, realms: targets, seen: 'battle' },
            hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
            phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
            province: toProv.id,
          });
        }
      } else {
        // Attacker repelled. combatVsChar fights on COPIES and decides the attacker's fate on
        // the copy: if they were TRAPPED (no friendly province to fall back to) or dug in
        // (a trapped Dwarven Shield Fort) the copy is deliberately LEFT standing in the province and
        // the province is flagged _battleUnresolved so the fight resumes next phase. Hauling
        // the REAL character back to their origin regardless would separate the two forces —
        // resolveStalledBattles would then find only one side in the contested province,
        // silently clear the flag, and the battle would never resume on its own. So follow
        // the copy's decision rather than overriding it.
        const _stoodGround = combinedAtk.location === toProv.id;
        const _fellBackTo = _stoodGround ? toProv : (G.world.provinces[combinedAtk.location] ?? prov);
        // if the attacking commander was slain in the pre-battle duel, the corpse stays where
        // they fell (toProv) — only a LIVING repelled attacker falls back. Their leaderless
        // host still retreats via the host-dispersal logic; the body does not travel with it.
        // Item 2: the whole attacking party falls back together — they fought as one pooled
        // host under one commander, so they are repelled as one, not scattered.
        _atkParty.forEach((m: Character | null | undefined) => {
          if (!m?.alive) return; // a commander slain in the duel stays where they fell
          if (!_stoodGround)
            toProv.characters = (asItsGuardReadsIt(toProv.characters) ?? []).filter((id) => id !== m.id);
          _fellBackTo.characters = asItsGuardReadsIt(_fellBackTo.characters) ?? [];
          if (!_fellBackTo.characters.includes(m.id)) _fellBackTo.characters.push(m.id);
          m.location = _fellBackTo.id;
          m.locationName = _fellBackTo.name;
        });
        // rule: never zero remaining move points on a move-in/battle — the move already cost
        // its point; the rest of the turn’s budget stays.
      }
      // ── Garrison joins the hero for the whole fight ── If this battle left the province
      // CONTESTED (a resume is pending) and the defending hero is still standing in it, the
      // rallied garrison must keep fighting alongside him — not sit benched in
      // toProv.garrisonArmies while the resume (which fights only the hero's own armies)
      // ignores it. Fold the surviving garrison (and any leaderless-host survivors already
      // absorbed into it above) into the hero's force, so they carry into every resume battle
      // here as one host. Each folded unit REMEMBERS its home province (_garrisonOf): once
      // the whole contest resolves, settleRalliedGarrisons() either RETURNS them to garrison
      // the province (if the hero held it) or lets them stay with the hero (if he lost and
      // retreated) — see that helper.
      if (
        toProv._battleUnresolved &&
        defChar.alive &&
        defChar.location === toProv.id &&
        (asItsGuardReadsIt(toProv.garrisonArmies) ?? []).length > 0
      ) {
        const _join = toProv.garrisonArmies;
        _join.forEach((a: AUnitAsTheMarchMarksIt) => {
          delete a._fromGarrison;
          delete a._fromLeaderless;
          a._garrisonOf = toProv.id;
        });
        defChar.armies = (asItsGuardReadsIt(defChar.armies) ?? []).concat(_join);
        toProv.garrisonArmies = [];
        if (typeof refreshMovePool === 'function') refreshMovePool(turnContext, defChar); // added units may change his pace
        emit(turnContext, {
          type: 'combat',
          fact: {
            kind: "a province's standing troops fall in with its defender",
            provinceName: toProv.name,
            defenderName: defChar.name,
          },
          audience: { actor: defChar.player, realms: targets, seen: 'battle' },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: toProv.id,
        });
      }
      // The stranded-hull tag has done its work for this phase: the claim decision is made and
      // the hulls are wherever they belong. From here they are ordinary units again (a pending
      // resume fights them through resolveUnitGainInProvince), so the marker never persists.
      clearNavalHold(toProv);
      _navalHeld.forEach((a: AUnitAsTheMarchMarksIt | null | undefined) => {
        if (a) delete a._navalHold;
      });
    } else {
      // ── Unled garrison ── A battle is fought exactly as it would be against any other
      // commanderless force. combatVsNPC is driven off prov.neutralDefenders, so the garrison
      // is swapped in there for the duration and the SURVIVORS ARE READ BACK OUT before the
      // array is restored.
      //
      // What this replaced was not a normal battle: it restored the saved array and threw
      // combatVsNPC's survivor list away, then on a win deleted every garrison unit and
      // claimed the province even when defenders were still standing (combatVsNPC had already
      // flagged _battleUnresolved), and on a loss never removed the garrison's own casualties
      // — dead units stayed in garrisonArmies carrying stale _died flags into the next fight.
      // It also marched the attacker home even when combatVsNPC had judged him trapped and
      // deliberately left him standing.
      const garrisonArmies = asItsGuardReadsIt(toProv.garrisonArmies) ?? [];
      if (garrisonArmies.length > 0 && (asItsGuardReadsIt(c.armies) ?? []).length > 0) {
        c._attackedFrom = prov.id; // so combatVsNPC retreats him the way he came
        const _savedDefs = toProv.neutralDefenders;
        const _savedNpcCount = toProv.npcArmies;
        toProv.neutralDefenders = [...garrisonArmies];
        // No commander: no Tactical, no duel, no battle magic on the defending side.
        if (_fmSlip && kcRng() < 0.5) {
          toProv._battleUnresolved = true;
          emit(turnContext, {
            type: 'move',
            fact: {
              kind: 'a Forced March slips into a province without giving battle',
              heroName: c.name,
              provinceName: toProv.name,
            },
            audience: { actor: c.player, realms: [c.player], seen: 'there' },
            hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
            phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
            province: toProv.id,
          });
          return;
        } // MARCH L7 slip
        const garBattle = combatVsNPC(turnContext, c, toProv, null);
        // combatVsNPC writes the survivors back to prov.neutralDefenders in BOTH branches.
        const garSurvivors = [...(asItsGuardReadsIt(toProv.neutralDefenders) ?? [])];
        toProv.neutralDefenders = _savedDefs;
        toProv.npcArmies = _savedNpcCount;
        toProv.garrisonArmies = garSurvivors;
        // breaking an enemy realm's garrison destroys THEIR units, so it earns Grand Marshal
        // / Sea Lord merit like any other land battle. No commander stands opposite, so
        // nobody is debited for the garrison's dead.
        if (theOwnerAsItIsNow(toProv) != null && toProv.owner !== c.player)
          creditBattle(turnContext, c, null, garBattle, toProv);
        toProv._hadBattleThisTurn = true;
        if (garBattle.won) markOrcAttackWin(c, G, garBattle); // orc war-spoils — this attacking force won (line appended to the report)
        emitBattle(
          turnContext,
          garBattle,
          toProv,
          ph,
          [c.player, theOwnerAsItIsNow(toProv)].filter((x) => x !== null),
          { actor: c.player },
        ); // item 5
        if (garBattle.won) {
          _payWinPoint();
          if (garSurvivors.length > 0) {
            // a beaten garrison RETREATS if it has somewhere to go — an adjacent land
            // province still held by its own crown. With no commander to lead them elsewhere
            // they fall back as a garrison, and the province falls to the attacker as its
            // defenders withdraw. Only if truly hemmed in (no friendly land neighbour) do
            // they stand and fight on, contesting the ground into the next phase.
            const _garrRetreat = getNeighborsP(toProv, G.world.cols, G.world.rows, G.world.provinces).filter(
              (p2: Province | null | undefined) => p2?.owner === toProv.owner && p2.terrain !== 'sea',
            );
            if (_garrRetreat.length > 0) {
              const _dest = _garrRetreat[0];
              if (!_dest) throw new TypeError("Cannot read properties of undefined (reading 'garrisonArmies')"); // the list holds one, just counted
              _dest.garrisonArmies = (asItsGuardReadsIt(_dest.garrisonArmies) ?? []).concat(garSurvivors);
              toProv.garrisonArmies = [];
              emit(turnContext, {
                type: 'combat',
                fact: {
                  kind: 'a broken garrison falls back to a neighbouring province',
                  provinceName: toProv.name,
                  destinationName: _dest.name,
                },
                audience: {
                  actor: c.player,
                  realms: [c.player, theOwnerAsItIsNow(toProv)].filter((x) => x !== null),
                  seen: 'battle',
                },
                hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
                phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
                province: _dest.id,
              });
              G.players.forEach((p, pi) => {
                if (pi !== c.player) {
                  const i = p.provinces.indexOf(toProv.id);
                  if (i > -1) p.provinces.splice(i, 1);
                }
              });
              setProvinceOwner(turnContext, toProv, c.player, c, ph);
              theContestForAProvinceEndsAsItIsClaimed(turnContext, toProv, c.player); // KD-018
              if (!player.provinces.includes(toProv.id)) player.provinces.push(toProv.id);
              emit(turnContext, {
                type: 'combat',
                fact: {
                  kind: 'a hero takes a province as its garrison withdraws',
                  heroName: c.name,
                  provinceName: toProv.name,
                },
                audience: { actor: c.player, realms: [], seen: 'battle' },
                hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
                phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
                province: toProv.id,
              });
            } else {
              // Beaten but not broken — the province is still held and still contested.
              toProv._battleUnresolved = true;
              emit(turnContext, {
                type: 'combat',
                fact: {
                  kind: 'a garrison is driven back but not broken',
                  provinceName: toProv.name,
                  survivors: garSurvivors.length,
                },
                audience: {
                  actor: c.player,
                  realms: [c.player, theOwnerAsItIsNow(toProv)].filter((x) => x !== null),
                  seen: 'battle',
                },
                hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
                phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
                province: toProv.id,
              });
            }
          } else {
            G.players.forEach((p, pi) => {
              if (pi !== c.player) {
                const i = p.provinces.indexOf(toProv.id);
                if (i > -1) p.provinces.splice(i, 1);
              }
            });
            setProvinceOwner(turnContext, toProv, c.player, c, ph);
            theContestForAProvinceEndsAsItIsClaimed(turnContext, toProv, c.player); // KD-018
            if (!player.provinces.includes(toProv.id)) player.provinces.push(toProv.id);
            emit(turnContext, {
              type: 'combat',
              fact: {
                kind: 'a hero breaks through the last of the garrison',
                heroName: c.name,
                provinceName: toProv.name,
              },
              audience: { actor: c.player, realms: [], seen: 'battle' },
              hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
              phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
              province: toProv.id,
            });
          }
        } else {
          // Repelled. combatVsNPC has already decided the attacker's fate on the real
          // character — it either retreated him (updating both province lists and zeroing his
          // movement) or deliberately LEFT HIM STANDING because he was trapped. Follow that
          // decision instead of overriding it, exactly as the PvP branch does.
          const _stoodGround = c.location === toProv.id;
          emit(turnContext, {
            type: 'combat',
            fact: {
              kind: "a garrison throws a hero's attack back",
              provinceName: toProv.name,
              heroName: c.name,
              heroIsTrapped: _stoodGround,
              atSea: toProv.terrain === 'sea',
            },
            audience: {
              actor: c.player,
              realms: [c.player, theOwnerAsItIsNow(toProv)].filter((x) => x !== null),
              seen: 'battle',
            },
            hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
            phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
            province: toProv.id,
          });
          if (_stoodGround) toProv._battleUnresolved = true;
          // rule: never zero remaining move points on a move-in/battle — the move already
          // cost its point; the rest of the turn’s budget stays.
        }
      } else {
        const _prevOwnerIdx = theOwnerAsItIsNow(toProv) != null && toProv.owner !== c.player ? toProv.owner : null; // capture before ownership transfers
        const _prevOwnerName = _prevOwnerIdx != null ? (G.players[_prevOwnerIdx]?.name ?? '') || null : null;
        G.players.forEach((p, pi) => {
          if (pi !== c.player) {
            const i = p.provinces.indexOf(toProv.id);
            if (i > -1) p.provinces.splice(i, 1);
          }
        });
        setProvinceOwner(turnContext, toProv, c.player, c, ph);
        theContestForAProvinceEndsAsItIsClaimed(turnContext, toProv, c.player); // KD-018
        if (!player.provinces.includes(toProv.id)) player.provinces.push(toProv.id);
        // 2026-10-08 (Toby item 6): no battle, so no second point — the step in was the cost.
        emit(turnContext, {
          type: 'move',
          fact: {
            kind: 'a hero seizes an undefended province',
            heroName: c.name,
            provinceName: toProv.name,
            previousOwnerName: _prevOwnerName,
            realmName: player.name,
          },
          audience: { actor: c.player, realms: _prevOwnerIdx != null ? [_prevOwnerIdx] : [], seen: 'there' },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: toProv.id,
        });
      }
    }
  } else {
    let _moveLineLogged = false;
    if (
      toProv.owner === null &&
      !neutralGuard &&
      toProv._leaderlessDefenders &&
      (asItsGuardReadsIt(toProv.neutralDefenders) ?? []).length > 0 &&
      (asItsGuardReadsIt(c.armies) ?? []).length > 0
    ) {
      // ── Leaderless neutral garrison ── The province's guard commander is dead (slain in a
      // pre-battle duel), but their surviving troops still hold the ground. They fight as a
      // commanderless garrison — no Tactical, no duel, no spells — but they DO fight.
      c._attackedFrom = prov.id;
      if (!toProv._battleUnresolved || toProv._battleBegunBy == null) toProv._battleBegunBy = c.player; // R-250 (c)
      if (_fmSlip && kcRng() < 0.5) {
        toProv._battleUnresolved = true;
        emit(turnContext, {
          type: 'move',
          fact: {
            kind: 'a Forced March slips into a province without giving battle',
            heroName: c.name,
            provinceName: toProv.name,
          },
          audience: { actor: c.player, realms: [c.player], seen: 'there' },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: toProv.id,
        });
        return;
      } // MARCH L7 slip
      const llBattle = combatVsNPC(turnContext, c, toProv, null);
      creditBattle(turnContext, c, null, llBattle, toProv); // a leaderless neutral guard still pays merit
      if (llBattle.won) markOrcAttackWin(c, G, llBattle); // 2026-09-27 (Toby item 8): war-spoils were credited on only three of the six attacking-win paths — a leaderless neutral garrison is still a battle won on the attack
      emitBattle(
        turnContext,
        llBattle,
        toProv,
        ph,
        [c.player, toProv.owner].filter((x) => x != null),
        { actor: c.player },
      ); // item 5
      c.armies = (asItsGuardReadsIt(c.armies) ?? []).filter((a: ArmyInABattle) => !a._died && !a._disbanded);
      toProv._hadBattleThisTurn = true;
      if (llBattle.won) {
        _payWinPoint();
        const llSurv = erodeGuardSurvivors(
          turnContext,
          null,
          toProv,
          asItsGuardReadsIt(toProv.neutralDefenders) ?? [],
          (line) => {
            emit(turnContext, {
              type: 'combat',
              fact: line,
              audience: { actor: c.player, realms: [] },
              hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
              phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
              province: toProv.id,
            });
          },
          c.name,
          llBattle.theBeatenDefendersHeldAShieldFort,
          llBattle.theBeatenDefendersAsTheyFought,
        );
        toProv.neutralDefenders = llSurv;
        toProv.npcArmies = llSurv.length;
        toProv._leaderlessDefenders = llSurv.length > 0;
        if (llSurv.length > 0) {
          toProv._battleUnresolved = true;
          emit(turnContext, {
            type: 'combat',
            fact: {
              kind: 'a leaderless garrison refuses to yield',
              provinceName: toProv.name,
              survivors: llSurv.length,
            },
            audience: { actor: c.player, realms: [], seen: 'battle' },
            hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
            phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
            province: toProv.id,
          });
        } else {
          setProvinceOwner(turnContext, toProv, c.player, c, ph);
          theContestForAProvinceEndsAsItIsClaimed(turnContext, toProv, c.player); // KD-018
          delete toProv._leaderlessDefenders;
          player.merits += toProv.tax;
          c.merits = (c.merits || 0) + toProv.tax;
          if (!player.provinces.includes(toProv.id)) player.provinces.push(toProv.id);
          emit(turnContext, {
            type: 'combat',
            fact: {
              kind: 'a hero overcomes the leaderless defenders',
              heroName: c.name,
              provinceName: toProv.name,
              realmName: player.name,
              merit: toProv.tax,
            },
            audience: { actor: c.player, realms: [], seen: 'battle' },
            hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
            phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
            province: toProv.id,
          });
        }
      } else {
        // Repelled by a garrison with no commander — back the way they came.
        toProv._leaderlessDefenders = (asItsGuardReadsIt(toProv.neutralDefenders) ?? []).length > 0;
        toProv.characters = (asItsGuardReadsIt(toProv.characters) ?? []).filter((id) => id !== c.id);
        prov.characters.push(c.id);
        c.location = prov.id;
        // rule: never zero remaining move points on a move-in/battle — the move already cost
        // its point; the rest of the turn’s budget stays.
        emit(turnContext, {
          type: 'combat',
          fact: { kind: 'a leaderless garrison throws a hero back', provinceName: toProv.name, heroName: c.name },
          audience: { actor: c.player, realms: [], seen: 'battle' },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: toProv.id,
        });
      }
      _moveLineLogged = true;
    } else if (toProv.owner === null && !neutralGuard) {
      // No active guard hero defends this province (its neutralDefenders array may still hold
      // stale intel, but the real defenders live on the guard hero — and there is none here).
      // Only armies can claim a province — a hero without troops cannot conquer
      if ((asItsGuardReadsIt(c.armies) ?? []).length > 0) {
        setProvinceOwner(turnContext, toProv, c.player, c, ph);
        theContestForAProvinceEndsAsItIsClaimed(turnContext, toProv, c.player); // KD-018
        toProv.neutralDefenders = [];
        toProv.npcArmies = 0;
        delete toProv._leaderlessDefenders; // clear any stale intel now it's ours
        if (!player.provinces.includes(toProv.id)) player.provinces.push(toProv.id);
        if (!toProv.visitedBy.includes(c.player)) toProv.visitedBy.push(c.player);
        // (Exploration for this move already applied above at move-in — no extra bump here.)
        emit(turnContext, {
          type: 'move',
          fact: {
            kind: 'a hero claims an unguarded province',
            heroName: c.name,
            provinceName: toProv.name,
            realmName: player.name,
          },
          audience: { actor: c.player, realms: [c.player], seen: 'there' },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: toProv.id,
        });
        _moveLineLogged = true;
      } else {
        emit(turnContext, {
          type: 'move',
          fact: {
            kind: 'a hero without armies ventures in to explore',
            heroName: c.name,
            provinceName: toProv.name,
            mapping: _moveMapping,
          },
          audience: { actor: c.player, realms: [c.player] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: toProv.id,
        });
        _moveLineLogged = true;
      }
    }
    // Generic "moves to" is only needed for a plain land move where nothing more descriptive
    // was logged. Sea moves ("moves across sea to…"), coastal landings, and claim/venture
    // lines already describe the move, so skip the redundant generic line in those cases.
    if (_thePoolTheStepSpends === 'land' && !_moveLineLogged) {
      emit(turnContext, {
        type: 'move',
        fact: {
          kind: 'a hero moves to a province',
          heroName: c.name,
          provinceName: toProv.name,
          mapping: _moveMapping,
        },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: toProv.id,
      });
    }
  }
  // now that the move action has been reported, emit any discovery lines after it.
  if (
    _raidActive &&
    asItsGuardReadsIt(c.alive) !== false &&
    toProv.owner === c.player &&
    _raidPriorOwner !== c.player
  ) {
    // NAVAL L9: the coastal raid took the province — plunder its treasury (2026-09-21: a raider slain in the landing plunders nothing)
    const _loot = Math.max(0, toProv.tax || 0);
    if (_loot > 0) {
      if (_raidPriorOwner != null && G.players[_raidPriorOwner])
        G.players[_raidPriorOwner].gold = Math.max(0, (G.players[_raidPriorOwner].gold || 0) - _loot);
      const _pl = G.players[c.player];
      if (_pl) _pl.gold = (_pl.gold || 0) + _loot;
      emit(turnContext, {
        type: 'move',
        fact: {
          kind: "a hero's coastal raid sacks a province",
          heroName: c.name,
          provinceName: toProv.name,
          loot: _loot,
          fromARealm: _raidPriorOwner != null,
          previousOwnerName: ((_raidPriorOwner === null ? undefined : G.players[_raidPriorOwner])?.name ?? '') || null,
        },
        audience: {
          actor: c.player,
          realms: [c.player].concat(_raidPriorOwner != null ? [_raidPriorOwner] : []),
          seen: 'there',
        },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: toProv.id,
      });
    }
  }
  // a commander slain in the battle this march led to reports nothing more this turn — the
  // "notices the Lost City" lines they earned on arrival are dropped rather than trailing
  // their own death (the exploration itself was already credited to the realm).
  if (c.alive)
    _discoveryLines.forEach(([fact, place]) => {
      emit(turnContext, { type: 'explore', fact, ...place });
    });
  return;
}
