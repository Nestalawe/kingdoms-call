import { isAHeroHeldCaptive } from '../rules-on-plain-values/ransom-who-may-be-taken-captive-and-the-province-nearest-a-realms-home.ts';
import { COMBAT_ONLY_TACTICS } from '../army-tables.ts';
import { KC_THE_CHANCE_A_LONE_DEFENDERS_AMBUSH_LANDS } from '../../content/kingdoms-call-data.ts';
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { _escapesTheEnd, _garrethEscapeLine } from '../names.ts';
import { d100, rng } from '../dice-and-army-names.ts';
import { markProvinceCombat } from '../world/the-mark-a-personal-combat-leaves-on-its-province-this-turn.ts';
import { getNeighborsP } from '../world/map-helpers.ts';
import { theMistKeepsADefendOut } from '../sight/the-mist-a-pagan-king-calls-over-the-ritual-sites-sacred-to-his-realm.ts';
import { theNameOfAPlayersRealm } from '../turn/log-line-helpers.ts';
import {
  emit,
  emitNarrLine,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from '../turn/events-and-their-audiences.ts';
import { completeDefendWatches } from '../turn/mercenary-ids-and-battle-records.ts';
import {
  areAllied,
  areEnemies,
  doesAHostOnDefendRideOutToTheLandOf,
  setProvinceOwner,
} from '../realms/relations-and-captures.ts';
import { creditBattle } from '../titles/title-holders-and-battle-merit.ts';
import {
  effStat,
  hasAHeroGoneToGroundAfterFleeing,
  isHiddenByInvisibilityFrom,
  isHiddenChar,
  isVeiled,
} from '../heroes/effective-skills-and-hidden-heroes.ts';
import { canStepBetween } from './movement-pools.ts';
import { clearNavalHold } from './sea-lift-stranding-and-retreats.ts';
import { armyTotalStr, commandHandoverLine, pickBattleCommander, syncLeaderCopy } from '../battle/best-commander.ts';
import {
  SKILLGAIN_COMMON,
  SKILLGAIN_STD,
  awardKillXP,
  rollNavalVoyage,
  trySkillGain,
} from '../heroes/experience-skill-rises-and-earned-hp.ts';
import { emitBattle } from '../battle/battle-report-lines-and-force-markers.ts';
import { ensureEncounterPlan } from '../personal-combat/speed-encounter-plans-and-combatants.ts';
import { resolveCharVsChar } from '../personal-combat/duels-and-character-encounters.ts';
import { aHeroWhoFledAFightWithAnotherHeroRunsNextDoor } from '../heroes/a-hero-who-flees-a-fight-with-another-hero-runs-next-door.ts';
import { reportHeroFall } from '../heroes/hero-death-and-leaderless-hosts.ts';
import { combatVsChar } from '../battle/battles-between-heroes.ts';
import { isHostileInvasion, phaseInitCompare } from '../turn/phase-intents-and-dependency-ordering.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { theProvincesARealmsHostOnDefendRidesOutAcross } from '../rules/the-registry-of-alignment-abilities.ts';
import { isTheProvinceStruckByNightInThisPhase } from '../battle/a-battle-fought-by-night.ts';
import {
  hasAHeroFoughtHisPersonalCombatThisPhase,
  markBothAsHavingFoughtTheirPersonalCombatThisPhase,
} from '../heroes/a-hero-fights-one-personal-combat-a-phase.ts';
import type { AHeroAsAHostGainedHasHim } from '../battle/hosts-gained-in-a-province.ts';
import type { APhaseIntent, ThePhasesIntents } from '../turn/phase-intents-and-dependency-ordering.ts';
import type { ArmyInABattle, HeroInABattle } from '../army-tables.ts';
import type { Character, Province } from '../../schemas/saved-game-state.ts';
import type { TurnContext } from '../turn/context.ts';

/** A ride-out a general made this phase, reconciled once every order has resolved: its phase, the province he rode
 *  to and the one he rode from, and the invaders' names. */
interface ARideOut {
  readonly ph: number;
  readonly provId: number;
  readonly fromId: number;
  readonly names: readonly string[];
}
/** A hero on the watch as its passes read and mark him: a hero of a battle, his ride-out this phase (the turn's mark,
 *  which the reconciliation deletes) and a war front's mark. */
type AHeroOnTheWatch = AHeroAsAHostGainedHasHim & { _defendRideOut?: ARideOut };
/** The province an invasion marches into: isHostileInvasion holds only for a march that has one; for none, a
 *  TypeError, as reading its terrain threw. */
function theProvinceInvaded(inv: APhaseIntent): Province {
  if (!inv.dest) throw new TypeError("Cannot read properties of null (reading 'terrain')");
  return inv.dest;
}
/** The province a hero stands in, as the ambush's sort reads it for a foe it found there: for none, the TypeError
 *  reading its terrain threw. */
function theProvinceHeStandsIn(G: TurnContext['G'], hero: Pick<Character, 'location'>): Province {
  const prov = G.world.provinces[hero.location];
  if (!prov) throw new TypeError("Cannot read properties of undefined (reading 'terrain')");
  return prov;
}
/** A hero on the watch who serves a realm (`c.player != null`), as the ride-out reads him. Written here, not taken from the hosts gained, whose file reads this one. */
function aHeroOfAWatchingRealm(h: HeroInABattle): h is HeroInABattle & { readonly player: number } {
  return h.player != null;
}
/** The commander pickBattleCommander picks for the host in the watch: the heaviest foe it is handed or one of the foes
 *  beside him, so there is one; for none, a TypeError. */
function theHostsCommander(leader: HeroInABattle | null | undefined): HeroInABattle {
  if (!leader) throw new TypeError('pickBattleCommander picked no commander');
  return leader;
}
/** Whether a hero lives, read again after the calls since the test that narrowed it (a battle or a fight may slay
 *  him): the compiler keeps a test's narrowing across a call. */
function whetherHeLivesNow(hero: Pick<Character, 'alive'>): boolean {
  return hero.alive;
}
/** The columns marching on one province: the province, their strength, their heroes' names and their realms. */
interface TheThreatToAProvince {
  readonly prov: Province | null | undefined;
  str: number;
  readonly names: string[];
  readonly players: Set<number | null>;
}

// ── THE DEFEND WATCH: RIDE-OUTS, AMBUSHES AND REINFORCEMENTS ────
// What a hero on a Defend order does while he keeps watch, each phase: a general rides out to meet an enemy column
// marching into a neighbouring province of his realm, or one as far as his realm's alignment lengthens his ride-out (Shield of
// the Realm's 2: R-264) (runDefendReactions, before the marches), or a host raised or
// summoned there, as far (R-470) (defendAnswerUnitGain, the moment it appears; runDefendMaterializedReactions, after every order), and
// is told when no battle came of it (reconcileDefendRideOuts); a hero with no troops lies in wait to ambush an enemy
// who marches in (runDefendAmbush); and a column already marching to its own invaded province is hurried in ahead of
// the invader (runReinforcementArrivals). resolveTurn's phase loop calls them, and resolveUnitGainInProvince calls
// defendAnswerUnitGain. They take the turn's context first (src/engine/turn/context.ts). Each line they write is a fact
// (the-facts-the-defend-watchs-lines-record.ts), its words written in the views.
// ── DEFEND (AK [3.15]) ────
// A general ordered to Defend keeps watch for the REST OF THE TURN. He reacts to an enemy
// invasion of the province he stands in or of one within his reach (THE_PROVINCES_A_DEFEND_WATCH_REACHES;
// Defend takes no target), marching there to fight alongside the defenders. Reacting
// costs a movement point, and once his movement is spent he can no longer react.
//
// This runs as a pre-pass each phase, before any order resolves, so the reacting general is
// already standing in the province when the invader arrives and is picked up by defender-unify.

/** What a Defend watch's zone is read on: the map's provinces, each with its place, and its columns and rows (the
 *  turn's world, or a computer realm's view of it). */
interface TheMapADefendZoneIsReadOn {
  readonly world: {
    readonly provinces: readonly (
      { readonly id: number; readonly row: number; readonly col: number } | null | undefined
    )[];
    readonly cols: number;
    readonly rows: number;
  };
}

/** The provinces a watch reaches from where its general stands, of itself: next door. */
const THE_PROVINCES_A_DEFEND_WATCH_REACHES = 1;
/** The provinces a host on the Defend order of the realm rides out across: the watch's own, or what the realm's
 *  alignment lengthens it to (Shield of the Realm's 2: R-264). */
export function theProvincesAHostOnDefendRidesOutAcross(theRealm: { readonly alignment?: string } | null | undefined) {
  return theProvincesARealmsHostOnDefendRidesOutAcross(theRealm?.alignment) ?? THE_PROVINCES_A_DEFEND_WATCH_REACHES;
}

// Is province P inside this general's watch? The province he stands in and those within his reach of it: next door, or
// as far as his realm's alignment lengthens his ride-out (`theProvincesHeRidesOutAcross`, R-264).
export function inDefendZone(
  turnContext: { readonly G: TheMapADefendZoneIsReadOn },
  c: Pick<Character, '_defend'> & { readonly location: number },
  P: { readonly id: number } | null | undefined,
  theProvincesHeRidesOutAcross: number = THE_PROVINCES_A_DEFEND_WATCH_REACHES,
): boolean {
  const { G } = turnContext;
  // the watch guards the province the character stands in plus its neighbours within his reach — he
  // rides out to any incursion there. (Defend takes no target.)
  const d = c._defend;
  if (!d?.active || !P) return false;
  if (P.id === c.location) return true; // already standing on it — nothing to react to
  const here = G.world.provinces[c.location];
  if (!here) return false;
  // the rings about him, out to his reach
  const seen = new Set<number>([here.id]);
  let ring: readonly { readonly id: number; readonly row: number; readonly col: number }[] = [here];
  for (let step = 0; step < theProvincesHeRidesOutAcross && ring.length > 0; step++) {
    ring = ring.flatMap((q) =>
      getNeighborsP(q, G.world.cols, G.world.rows, G.world.provinces).filter((n) => {
        if (seen.has(n.id)) return false;
        seen.add(n.id);
        return true;
      }),
    );
    if (ring.some((n) => n.id === P.id)) return true;
  }
  return false;
}

/** The way a general on watch rides from where he stands to a province within his reach, as a march goes: each step a
 *  crossing he can make, never through a province where a host of a realm at war with his stands; the shortest, the
 *  first found in the map's order of neighbours; null for none. The provinces after his own, the last the one he rides
 *  to. */
function theWayHeRidesOut(
  turnContext: TurnContext,
  c: AHeroOnTheWatch,
  here: Province,
  P: Province,
  theProvincesHeRidesOutAcross: number,
  sc: string,
): readonly Province[] | null {
  const { G } = turnContext;
  const anEnemyHostStandsIn = (q: Province) =>
    (asItsGuardReadsIt(G.characters) ?? []).some(
      (e: Character | null | undefined) =>
        e?.alive &&
        e.player != null &&
        e.player !== c.player &&
        areEnemies(turnContext, c.player, e.player) &&
        e.location === q.id &&
        (asItsGuardReadsIt(e.armies) ?? []).length > 0,
    );
  const seen = new Set<number>([here.id]);
  let ways: (readonly Province[])[] = [[]];
  for (let step = 0; step < theProvincesHeRidesOutAcross && ways.length > 0; step++) {
    const next: (readonly Province[])[] = [];
    for (const way of ways) {
      const from = way[way.length - 1] ?? here;
      // (a province he only passes through: no host of a realm at war with his stands there)
      if (way.length > 0 && anEnemyHostStandsIn(from)) continue;
      for (const n of getNeighborsP(from, G.world.cols, G.world.rows, G.world.provinces)) {
        if (seen.has(n.id) || !canStepBetween(c, from, n, sc)) continue;
        if (n.id === P.id) return [...way, n];
        seen.add(n.id);
        next.push([...way, n]);
      }
    }
    ways = next;
  }
  return null;
}

/** The land and sea steps of a way from where he stands: a step that leaves or enters a sea province is a sea move. */
function theStepsOf(here: Province, way: readonly Province[]): { readonly land: number; readonly sea: number } {
  let land = 0;
  let sea = 0;
  way.forEach((q, i) => {
    if ((way[i - 1] ?? here).terrain === 'sea' || q.terrain === 'sea') sea++;
    else land++;
  });
  return { land, sea };
}

/** Whether a general's points cover a way from where he stands, a point of the right kind each step. */
function hisPointsCover(
  turnContext: TurnContext,
  c: { readonly id: number },
  here: Province,
  way: readonly Province[],
): boolean {
  const { land, sea } = theStepsOf(here, way);
  return (turnContext.movePoints[c.id] ?? 0) >= land && (turnContext.seaMovePoints[c.id] ?? 0) >= sea && land + sea > 0;
}

/** The provinces a general's watch covers from where he stands, ring by ring out to his reach, each ring in the map's
 *  order of neighbours: his own first, then next door, then (for a reach of 2) the provinces beyond. */
function theProvincesOfHisWatch(
  turnContext: TurnContext,
  here: Province,
  theProvincesHeRidesOutAcross: number,
): Province[] {
  const { G } = turnContext;
  const seen = new Set<number>([here.id]);
  const all: Province[] = [here];
  let ring: Province[] = [here];
  for (let step = 0; step < theProvincesHeRidesOutAcross && ring.length > 0; step++) {
    ring = ring.flatMap((q) =>
      getNeighborsP(q, G.world.cols, G.world.rows, G.world.provinces).filter((n) => {
        if (seen.has(n.id)) return false;
        seen.add(n.id);
        return true;
      }),
    );
    all.push(...ring);
  }
  return all;
}

/** Tells a general on Defend that the waters covering his ground hold him there, once a phase: the ride-out before the
 *  marches and the one after every order each find him so. */
function heIsToldOnceAPhaseHeIsStranded(
  turnContext: TurnContext,
  c: { readonly id: number; readonly name: string },
  hisRealm: number,
  here: Province,
  ph: number,
): void {
  const { thePhaseEachStrandedDefenderWasLastToldIn: lastToldIn } = turnContext;
  if (lastToldIn.get(c.id) === ph) return;
  lastToldIn.set(c.id, ph);
  emit(turnContext, {
    type: 'move',
    fact: {
      kind: 'a defender on drowned ground is stranded and cannot ride out',
      heroName: c.name,
      provinceName: here.name,
    },
    audience: { actor: hisRealm, realms: [hisRealm] },
    province: here.id,
    hero: c.id,
    phase: ph,
  });
}

export function runDefendReactions(turnContext: TurnContext, ph: number, intents: ThePhasesIntents): void {
  const { G, movePoints, seaMovePoints, seaMoveActive, seaCap } = turnContext;
  // Runs at the DEFEND STEP — after the phase's non-moving orders, before any march — so an
  // invader who was killed, stripped of his column or thrown out of his province by one of those
  // orders is no longer a threat to ride out against.
  const invasions = [...intents.values()]
    .filter((it) => isHostileInvasion(turnContext, it))
    .filter((inv) => inv.byNight !== true) // an Evil king's Night Attack: no host on Defend rides out to meet it (R-314)
    .filter((inv) => {
      const invader = asItsGuardReadsIt(inv.c);
      return invader?.alive && (asItsGuardReadsIt(invader.armies) ?? []).length > 0 && invader.location === inv.fromId;
    });
  if (!invasions.length) return;
  // Each column's strength, once, before any general rides.
  const theColumns = invasions.map((inv) => ({
    inv,
    str: armyTotalStr(turnContext, inv.c, theProvinceInvaded(inv)),
  }));
  // The threats a realm's generals answer: the columns of the realms at war with it alone, their strength grouped by
  // target province. Each realm's is worked out once.
  const theThreatsToARealm = new Map<number, ReadonlyMap<number | null, TheThreatToAProvince>>();
  const theThreatsTo = (realm: number): ReadonlyMap<number | null, TheThreatToAProvince> => {
    const known = theThreatsToARealm.get(realm);
    if (known) return known;
    const threat = new Map<number | null, TheThreatToAProvince>();
    theColumns.forEach(({ inv, str }) => {
      if (!areEnemies(turnContext, realm, inv.player)) return;
      const cur = threat.get(inv.toId) ?? { prov: inv.dest, str: 0, names: [], players: new Set<number | null>() };
      cur.str += str;
      cur.names.push(inv.c.name);
      cur.players.add(inv.player);
      threat.set(inv.toId, cur);
    });
    theThreatsToARealm.set(realm, threat);
    return threat;
  };

  (asItsGuardReadsIt(G.characters) ?? []).forEach((c: AHeroOnTheWatch) => {
    if (!c.alive || c.player == null || !c._defend?.active || isAHeroHeldCaptive(c)) return; // a captive keeps no watch (Ransom)
    if ((asItsGuardReadsIt(c.armies) ?? []).length === 0) return; // only generals react
    if (c._defendReactedPhase === ph) return; // one reaction per phase
    if ((movePoints[c.id] ?? 0) <= 0 && (seaMovePoints[c.id] ?? 0) <= 0) return; // AK: reacting costs movement (land OR sea)
    const here = G.world.provinces[c.location];
    if (!here) return;
    // a defender FLOODED into a sea province is stranded — he can only ride out to a neighbour if
    // he can move by sea (a fleet, or an all-flying force). A land host on drowned ground stays
    // put; the Defend order must not let it march out over water it cannot cross. A fleet whose sea moves are spent
    // stays too, in silence, as a host on land with no points left does.
    if (here.terrain === 'sea' && seaMoveActive[c.id] && (seaMovePoints[c.id] ?? 0) <= 0) return;
    if (here.terrain === 'sea' && !seaMoveActive[c.id]) {
      heIsToldOnceAPhaseHeIsStranded(turnContext, c, c.player, here, ph);
      return;
    }

    const threat = theThreatsTo(c.player);
    // If his OWN province is under attack he stays and holds it — splitting a single stack
    // between two fronts isn't representable, so the garrison of the spot he stands on wins.
    if (threat.has(c.location)) {
      emit(turnContext, {
        type: 'move',
        fact: {
          kind: 'a defender holds his own province with the enemy at its gate',
          heroName: c.name,
          provinceName: here.name,
        },
        audience: { actor: c.player, realms: [c.player] },
        province: here.id,
        hero: c.id,
        phase: ph,
      });
      c._defendReactedPhase = ph; // holding his own gate IS his reaction — he will not also ride out to a host raised in his watch this phase
      return;
    }

    // Candidate provinces: invaded, his realm's (or, for a Good realm, an ally's against a realm at war with his: R-277),
    // inside his reaction zone, with a way he can ride there.
    const sc = (seaCap[c.id] ?? '') || 'land';
    const reach = theProvincesAHostOnDefendRidesOutAcross(G.players[c.player]);
    const theWays = new Map<number, readonly Province[]>();
    const cands = [...threat.values()].filter((t): t is TheThreatToAProvince & { readonly prov: Province } => {
      const P = t.prov;
      if (!P || ![...t.players].every((pl) => doesAHostOnDefendRideOutToTheLandOf(turnContext, c.player, P.owner, pl)))
        return false;
      if (invasions.some((inv) => inv.toId === P.id && inv.player === c.player)) return false; // his realm's own column marches there
      if (theMistKeepsADefendOut(turnContext.G, c.player, P.id)) return false; // a rival's mist covers it (R-382)
      if (!inDefendZone(turnContext, c, P, reach)) return false;
      // AK: a fleet can't march inland; ships never cross land (item 14); a ride beyond next door (R-264) only on a way
      // no enemy host bars, and with the points for each province of it
      const way = theWayHeRidesOut(turnContext, c, here, P, reach, sc);
      if (!way) return false;
      if (way.length > 1 && !hisPointsCover(turnContext, c, here, way)) return false;
      theWays.set(P.id, way);
      return true;
    });
    const firstThreat = cands[0];
    if (firstThreat === undefined) return; // none: the list holds threats alone
    if (defendBattleLocked(turnContext, c, here)) {
      emit(turnContext, {
        type: 'move',
        fact: {
          kind: 'a defender held by an unresolved battle cannot ride out',
          heroName: c.name,
          provinceName: here.name,
          threatenedProvinceName: firstThreat.prov.name,
        },
        audience: { actor: c.player, realms: [c.player] },
        province: here.id,
        hero: c.id,
        phase: ph,
      });
      return;
    }

    // a general on Defend rides out to meet ANY incursion in his watch, however heavy — a player
    // may want to force a battle purely to slow an opponent down. He answers the heaviest threat
    // he can reach (R-512: a heavier one he can't ride to never holds him); his own strength is no gate.
    cands.sort((a, b) => b.str - a.str);
    const target = cands[0];
    if (!target) return;

    // March to the aid of the invaded province.
    const P = target.prov;
    const way = theWays.get(P.id) ?? [P];
    // Use the correct movement pool: leaving OR entering a sea province is a sea move (needs a
    // fleet); otherwise it's a land march, a point each province of the way. (The stranded guard above already blocked
    // a fleetless land host on drowned ground.)
    const { land: _landSteps, sea: _seaSteps } = theStepsOf(here, way);
    const _bySea = _seaSteps > 0;
    if (!hisPointsCover(turnContext, c, here, way)) return;
    here.characters = (asItsGuardReadsIt(here.characters) ?? []).filter((id) => id !== c.id);
    P.characters = asItsGuardReadsIt(P.characters) ?? [];
    if (!P.characters.includes(c.id)) P.characters.push(c.id);
    c.location = P.id;
    c.locationName = P.name;
    seaMovePoints[c.id] = Math.max(0, (seaMovePoints[c.id] ?? 0) - _seaSteps);
    movePoints[c.id] = Math.max(0, (movePoints[c.id] ?? 0) - _landSteps);
    c._defendReactedPhase = ph;
    c._attackedFrom = ([here, ...way][way.length - 1] ?? here).id; // he came in from the province before
    c._defendRideOut = { ph, provId: P.id, fromId: here.id, names: target.names.slice() }; // reconciled at the end of the phase
    emit(turnContext, {
      type: 'move',
      fact:
        P.owner !== c.player
          ? {
              kind: "a defender rides out to his ally's province under attack",
              heroName: c.name,
              invaderNames: [...target.names],
              provinceName: P.name,
              allyRealmName: theNameOfAPlayersRealm(turnContext, P.owner),
              theProvincesHeRides: way.length,
            }
          : way.length > 1
            ? {
                kind: 'a defender rides out across his realm under the Shield of the Realm',
                heroName: c.name,
                invaderNames: [...target.names],
                provinceName: P.name,
                theProvincesHeRides: way.length,
              }
            : {
                kind: 'a defender rides out to meet a column crossing into a province of his realm',
                heroName: c.name,
                invaderNames: [...target.names],
                provinceName: P.name,
              },
      audience: { actor: c.player, realms: [c.player], seen: 'there' },
      province: P.id,
      hero: c.id,
      phase: ph,
    }); // 2026-09-09 item 1: runs OUTSIDE any order context, so file it explicitly
    // Reacting is a march: the same skill gain a normal move would give (a sea crossing trains Naval).
    if (_bySea) rollNavalVoyage(turnContext, c, SKILLGAIN_COMMON);
    else trySkillGain(turnContext, c, 'march', SKILLGAIN_COMMON);
  });
}

// ── 2026-09-18: DEFEND RIDE-OUT RECONCILIATION ────
// A general who rode out this phase to meet an invasion is checked once every order has resolved.
// If no battle was fought in the province he rode to (the invader's march was refused — no
// movement, a blocked crossing, a border turned back — or the column slipped past, or was
// veiled), the player is told so in the general's own section, instead of a "march to meet the
// threat" line followed by silence. battleCommanders is keyed prov@phase and records both sides
// of every PvP battle, so it is the authoritative "did a battle happen here with him in it" test.
export function reconcileDefendRideOuts(turnContext: TurnContext, ph: number): void {
  const { G, battleCommanders } = turnContext;
  (asItsGuardReadsIt(G.characters) ?? []).forEach((c: AHeroOnTheWatch) => {
    const r = c._defendRideOut;
    if (!r) return;
    if (r.ph !== ph) {
      delete c._defendRideOut;
      return;
    }
    delete c._defendRideOut;
    if (!c.alive || c.player == null) return;
    // Any PvP battle in that province this phase counts — a defender there with troops fights in
    // it whether as the recorded commander or as a pooled reinforcement (only the leader's id is
    // recorded).
    const fought = (battleCommanders[`${String(r.provId)}@${String(ph)}`] ?? []).length > 0;
    if (fought) return;
    const P = G.world.provinces[r.provId];
    if (!P) return;
    const enemyHere = (asItsGuardReadsIt(G.characters) ?? []).some(
      (e: Character | null | undefined) =>
        e?.alive &&
        e.player != null &&
        e.player !== c.player &&
        areEnemies(turnContext, c.player, e.player) &&
        e.location === P.id &&
        (asItsGuardReadsIt(e.armies) ?? []).length > 0 &&
        !isVeiled(turnContext, e),
    );
    if (c.location === P.id && !enemyHere) {
      emit(turnContext, {
        type: 'move',
        fact: {
          kind: 'a defender rides out but the column never crosses the border',
          heroName: c.name,
          provinceName: P.name,
          invaderNames: [...r.names],
        },
        audience: { actor: c.player, realms: [c.player] },
        province: P.id,
        hero: c.id,
        phase: ph,
      });
    } else if (c.location === P.id && enemyHere) {
      emit(turnContext, {
        type: 'move',
        fact: {
          kind: 'a defender rides out and faces a column but no battle is joined',
          heroName: c.name,
          provinceName: P.name,
        },
        audience: { actor: c.player, realms: [c.player] },
        province: P.id,
        hero: c.id,
        phase: ph,
      });
    }
  });
}

// A general whose own province holds an unresolved battle (an armed hostile still stands there) is
// pinned exactly as a Move would be — the Defend watch is not a way out of a fight.
export function defendBattleLocked(
  turnContext: Pick<TurnContext, 'G'>,
  c: Pick<Character, 'id' | 'player'>,
  here: Pick<Province, 'id' | '_battleUnresolved'> | null | undefined,
): boolean {
  const { G } = turnContext;
  if (!here?._battleUnresolved) return false;
  return (asItsGuardReadsIt(G.characters) ?? []).some(
    (e: Character | null | undefined) =>
      !!e &&
      e.id !== c.id &&
      (e.alive || e._leaderlessHost) &&
      e.location === here.id &&
      (asItsGuardReadsIt(e.armies) ?? []).length > 0 &&
      (e.player === null || (e.player !== c.player && areEnemies(turnContext, c.player, e.player))),
  );
}

// ── DEFEND answers a host RAISED or SUMMONED in the watch — before it can take the ground ────
// Called from resolveUnitGainInProvince the moment an enemy character gains units (Skeletal
// Armies, Elemental Summon, Control Undead, Dominate, Bind Wraith, Wild Calling, mercenaries, a
// rite, …) inside a province owned by a realm they are at war with. Every general of the OWNING
// realm who is on Defend in an adjacent province, has not yet reacted this phase, has a movement
// point of the right kind and can cross the terrain marches in AT ONCE. He is then standing in
// the province when resolveUnitGainInProvince counts the defenders, so the new host must beat
// him (with the garrison at his side and the defender's edge) to take the ground. So the province
// does not fall unopposed only for the general to ride out after every order and retake it as
// the ATTACKER. runDefendMaterializedReactions remains as the end-of-phase safety net.
// Returns the generals who rode in.
export function defendAnswerUnitGain(
  turnContext: TurnContext,
  raiser: AHeroAsAHostGainedHasHim | null | undefined,
  prov: Province | null | undefined,
  ph: number,
  dryRun?: boolean,
): Character[] {
  const { G, seaCap, seaMoveActive, seaMovePoints, movePoints } = turnContext;
  const riders: Character[] = [];
  if (!raiser || prov?.owner == null || prov.owner === raiser.player) return riders;
  if (!areEnemies(turnContext, raiser.player, prov.owner)) return riders;
  if (isVeiled(turnContext, raiser)) return riders; // a veiled host cannot be found to be fought
  const theOwner = prov.owner;
  (asItsGuardReadsIt(G.characters) ?? []).forEach((d: Character | null | undefined) => {
    if (!d?.alive || d.player == null || !d._defend?.active || isAHeroHeldCaptive(d)) return;
    // his realm's province, or (for a Good realm) an ally's, against a realm at war with his (R-277)
    if (!doesAHostOnDefendRideOutToTheLandOf(turnContext, d.player, theOwner, raiser.player)) return;
    if ((asItsGuardReadsIt(d.armies) ?? []).length === 0) return; // only generals ride out
    if (d.location === prov.id || asItsGuardReadsIt(d.location) == null) return; // already here — he is a defender anyway
    if (theMistKeepsADefendOut(G, d.player, prov.id)) return; // a rival's mist covers it (R-382)
    if (d._defendReactedPhase === ph) return; // one reaction per phase
    if (d._mercyFledTurn === G.turn) return;
    if (hasAHeroGoneToGroundAfterFleeing(turnContext, d)) return; // gone to ground after fleeing a fight (R-533): he keeps no watch
    const here = G.world.provinces[d.location];
    if (!here) return;
    // within his reach: next door, or as far as his realm's alignment lengthens his ride-out (R-264, R-470)
    const reach = theProvincesAHostOnDefendRidesOutAcross(G.players[d.player]);
    if (!inDefendZone(turnContext, d, prov, reach)) return;
    if (defendBattleLocked(turnContext, d, here)) return;
    const sc = (seaCap[d.id] ?? '') || 'land';
    // as a march goes: ships never cross land (item 14), never through a province an enemy host holds (R-264)
    const way = theWayHeRidesOut(turnContext, d, here, prov, reach, sc);
    if (!way) return;
    if (here.terrain === 'sea' && !(seaMoveActive[d.id] && (seaMovePoints[d.id] ?? 0) > 0)) return; // stranded on drowned ground
    if (!hisPointsCover(turnContext, d, here, way)) return; // a point of the right kind each province of the way
    if (dryRun) {
      riders.push(d);
      return;
    } // "would he answer?" — nothing is moved or spent
    const { land: theLandSteps, sea: theSeaSteps } = theStepsOf(here, way);
    const bySea = theSeaSteps > 0;
    if (theSeaSteps > 0) seaMovePoints[d.id] = (seaMovePoints[d.id] ?? 0) - theSeaSteps;
    if (theLandSteps > 0) movePoints[d.id] = (movePoints[d.id] ?? 0) - theLandSteps;
    here.characters = (asItsGuardReadsIt(here.characters) ?? []).filter((id) => id !== d.id);
    prov.characters = asItsGuardReadsIt(prov.characters) ?? [];
    if (!prov.characters.includes(d.id)) prov.characters.push(d.id);
    d.location = prov.id;
    d.locationName = prov.name;
    d._attackedFrom = ([here, ...way][way.length - 1] ?? here).id; // he came in from the province before
    d._defendReactedPhase = ph;
    prov.visitedBy = asItsGuardReadsIt(prov.visitedBy) ?? [];
    if (!prov.visitedBy.includes(d.player)) prov.visitedBy.push(d.player);
    emit(turnContext, {
      type: 'move',
      fact: {
        kind:
          d.player === theOwner
            ? 'a defender rides in to meet a host raised in a province of his realm'
            : "a defender rides in to meet a host raised in his ally's province",
        heroName: d.name,
        raiserName: raiser.name,
        realmTag: theNameOfAPlayersRealm(turnContext, raiser.player),
        turningAWarFront: !!raiser._warFront,
        provinceName: prov.name,
      },
      audience: { actor: d.player, realms: [d.player], seen: 'there' },
      province: prov.id,
      hero: d.id,
      phase: ph,
    });
    if (bySea) rollNavalVoyage(turnContext, d, SKILLGAIN_STD);
    else trySkillGain(turnContext, d, 'march', SKILLGAIN_COMMON);
    riders.push(d);
  });
  return riders;
}

// ── DEFEND vs a force that MATERIALISES in the watch zone ────
// runDefendReactions (above) only answers MOVE invasions, resolved in the pre-phase pass. But an
// enemy force can APPEAR inside a defender's watch this phase without marching in — raised
// skeletons, a summoned elemental, Dominated-in-place troops, an Awakened grove, a Phantom Host.
// This pass runs AFTER every order in the phase has resolved (so every such force now exists) and
// lets a general on Defend ride out to give battle, exactly as if the enemy had invaded. A
// defender who already reacted this phase, or who has no move left, holds. Mirrors the both-armed
// pursuit battle so casualties, routs and conquest all resolve through the one combat path.
export function runDefendMaterializedReactions(turnContext: TurnContext, ph: number): void {
  const { G, movePoints, seaMovePoints, seaMoveActive, seaCap } = turnContext;
  (asItsGuardReadsIt(G.characters) ?? []).forEach((c: HeroInABattle) => {
    if (!c.alive || !aHeroOfAWatchingRealm(c) || !c._defend?.active || isAHeroHeldCaptive(c)) return;
    if ((asItsGuardReadsIt(c.armies) ?? []).length === 0) return; // only generals ride out
    if (c._defendReactedPhase === ph) return; // one reaction per phase
    if ((movePoints[c.id] ?? 0) <= 0 && (seaMovePoints[c.id] ?? 0) <= 0) return;
    const here = G.world.provinces[c.location];
    if (!here) return;
    // a defender flooded into a sea province cannot ride out unless he can move by sea (a fleet whose sea moves are
    // spent stays in silence, as a host on land with no points left does).
    if (here.terrain === 'sea' && seaMoveActive[c.id] && (seaMovePoints[c.id] ?? 0) <= 0) return;
    if (here.terrain === 'sea' && !seaMoveActive[c.id]) {
      heIsToldOnceAPhaseHeIsStranded(turnContext, c, c.player, here, ph);
      return;
    }
    const sc = (seaCap[c.id] ?? '') || 'land';
    if (defendBattleLocked(turnContext, c, here)) return; // pinned by an unresolved battle where he stands
    // Watch zone: the province he stands on and those within his reach of it: next door, or as far as his realm's
    // alignment lengthens his ride-out (R-264, R-470)
    const reach = theProvincesAHostOnDefendRidesOutAcross(G.players[c.player]);
    const zone = theProvincesOfHisWatch(turnContext, here, reach);
    // Find the heaviest enemy force (a character leading armies) standing anywhere in the zone that he can reach (R-512).
    let best: { P: Province; foes: Character[]; str: number; way: readonly Province[] } | null = null;
    for (const P of zone) {
      if (P._battleUnresolved) continue; // already contested — that battle series is tracked and resumes next phase
      // an Evil king's Night Attack: no host on Defend rides out to the province struck this phase (R-314)
      if (P.id !== c.location && isTheProvinceStruckByNightInThisPhase(turnContext, P, ph)) continue;
      // a general on Defend only rides out to fight in ADJACENT provinces HE CONTROLS — never
      // into a neutral province or one another player holds. (A force that materialises in the
      // very province he stands on is still met where he stands.) Item 4: …or one that was HIS
      // until an enemy force materialised in it this very phase (Skeletal Armies, Summon
      // Elemental, …) and took it unopposed — he rides out to win it back.
      const _justTaken =
        P._takenByUnitGain?.turn === G.turn && P._takenByUnitGain.ph === ph && P._takenByUnitGain.from === c.player;
      const foes = (asItsGuardReadsIt(G.characters) ?? []).filter(
        (e: Character | null | undefined): e is Character =>
          !!e?.alive &&
          e.player != null &&
          areEnemies(turnContext, c.player, e.player) &&
          e.location === P.id &&
          (asItsGuardReadsIt(e.armies) ?? []).length > 0,
      );
      // …or (for a Good realm) an ally's, where every foe is at war with the ally and his realm alike (R-277)
      const anAllysLandHeAnswers =
        P.owner !== c.player &&
        foes.every((e) => doesAHostOnDefendRideOutToTheLandOf(turnContext, c.player, P.owner, e.player));
      if (P.id !== c.location && P.owner !== c.player && !_justTaken && !anAllysLandHeAnswers) continue;
      if (P.id !== c.location && theMistKeepsADefendOut(turnContext.G, c.player, P.id)) continue; // a rival's mist (R-382)
      if (!foes.length) continue;
      // as a march goes: a fleet can't march inland, ships never cross land (item 14); a ride beyond next door (R-264,
      // R-470) only on a way no enemy host bars, and with the points for each province of it
      const way = P.id === c.location ? [] : theWayHeRidesOut(turnContext, c, here, P, reach, sc);
      if (!way) continue;
      if (way.length > 1 && !hisPointsCover(turnContext, c, here, way)) continue;
      const str = foes.reduce((s, e) => s + armyTotalStr(turnContext, e, P), 0);
      if (!best || str > best.str) best = { P, foes, str, way };
    }
    if (!best) return;
    const prov = best.P;
    const _metWhereHeStood = prov.id === c.location; // no march — the "moves into" battle line would be false
    // March to meet them where they stand in his watch (a movement point of the right kind each province of the way:
    // leaving OR entering water is a sea move).
    if (prov.id !== c.location) {
      const way = best.way;
      if (!hisPointsCover(turnContext, c, here, way)) return;
      const { land: theLandSteps, sea: theSeaSteps } = theStepsOf(here, way);
      const toSea = theSeaSteps > 0;
      if (theSeaSteps > 0) seaMovePoints[c.id] = (seaMovePoints[c.id] ?? 0) - theSeaSteps;
      if (theLandSteps > 0) movePoints[c.id] = (movePoints[c.id] ?? 0) - theLandSteps;
      here.characters = (asItsGuardReadsIt(here.characters) ?? []).filter((id) => id !== c.id);
      prov.characters = asItsGuardReadsIt(prov.characters) ?? [];
      if (!prov.characters.includes(c.id)) prov.characters.push(c.id);
      c.location = prov.id;
      c.locationName = prov.name;
      c._attackedFrom = ([here, ...way][way.length - 1] ?? here).id; // he came in from the province before
      prov.visitedBy = asItsGuardReadsIt(prov.visitedBy) ?? [];
      if (!prov.visitedBy.includes(c.player)) prov.visitedBy.push(c.player);
      emit(turnContext, {
        type: 'move',
        fact: {
          kind: 'a defender rides out to meet a host risen in his watch',
          heroName: c.name,
          provinceName: prov.name,
        },
        audience: { actor: c.player, realms: [c.player], seen: 'there' },
        province: prov.id,
        hero: c.id,
        phase: ph,
      });
      if (toSea) rollNavalVoyage(turnContext, c, SKILLGAIN_COMMON);
      else trySkillGain(turnContext, c, 'march', SKILLGAIN_COMMON);
    } else {
      emit(turnContext, {
        type: 'move',
        fact: {
          kind: 'a defender forms his line against a host taking shape where he stands',
          heroName: c.name,
          provinceName: prov.name,
        },
        audience: { actor: c.player, realms: [c.player], seen: 'there' },
        province: prov.id,
        hero: c.id,
        phase: ph,
      });
    }
    c._defendReactedPhase = ph;
    // Force the battle: c attacks the heaviest enemy force here; the rest unify behind it (as in
    // any battle / the both-armed pursuit). Fight on pooled copies, then write casualties + routs
    // back.
    const quarry = best.foes
      .slice()
      .sort((a, b) => armyTotalStr(turnContext, b, prov) - armyTotalStr(turnContext, a, prov))[0];
    if (quarry === undefined) throw new TypeError("Cannot read properties of undefined (reading 'armies')"); // the foes are never none
    const defReinf = best.foes.filter((d) => d.id !== quarry.id);
    const combinedAtk = { ...c, armies: [...(asItsGuardReadsIt(c.armies) ?? [])] };
    if (_metWhereHeStood) {
      combinedAtk._resumeBattle = true;
      combinedAtk._openingClash = true;
    } // already there: no move-in line, and not a carry-on round
    const _hPooled = [
      ...(asItsGuardReadsIt(quarry.armies) ?? []),
      ...defReinf.flatMap((d) => asItsGuardReadsIt(d.armies) ?? []),
    ];
    const _hP = pickBattleCommander(turnContext, quarry, defReinf, _hPooled, prov, false); // best defender commands
    const theLeader = theHostsCommander(_hP.leader); // quarry, or one joining him: never none
    const combinedDef = { ...theLeader, armies: _hPooled };
    // the two sides', and the province's owner's, as an ally's whose land he rode out to (R-277: it reads the battle)
    const targetsPi = [...new Set([c.player, quarry.player, prov.owner])].filter((x) => x != null);
    emit(turnContext, {
      type: 'combat',
      fact: {
        kind: 'a defender falls upon a host in his watch',
        heroName: c.name,
        quarryName: quarry.name,
        provinceName: prov.name,
      },
      audience: { actor: c.player, realms: targetsPi, seen: 'battle' },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      province: prov.id,
      heroes: [c.id, quarry.id, ...defReinf.map((d) => d.id)],
      phase: ph,
    });
    if (_hP.changed)
      emit(turnContext, {
        type: 'combat',
        fact: commandHandoverLine(theLeader, quarry, prov.name),
        audience: { actor: quarry.player, realms: targetsPi, seen: 'battle' },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: prov.id,
      });
    const battle = combatVsChar(turnContext, combinedAtk, combinedDef, prov);
    syncLeaderCopy(turnContext, theLeader, combinedDef);
    creditBattle(turnContext, c, theLeader, battle, prov);
    emitBattle(turnContext, battle, prov, ph, targetsPi, {
      actor: c.player,
      charIds: [c.id, quarry.id, ...defReinf.map((d) => d.id)],
    }); // item 5; 2026-09-09 item 1
    c.armies = (asItsGuardReadsIt(c.armies) ?? []).filter((a: ArmyInABattle) => !a._died && !a._disbanded);
    [quarry, ...defReinf].forEach((d) => {
      d.armies = (asItsGuardReadsIt(d.armies) ?? []).filter((a: ArmyInABattle) => !a._died && !a._disbanded);
    });
    if (combinedAtk.location !== c.location) {
      c.location = combinedAtk.location;
      const np = G.world.provinces[c.location];
      if (np) c.locationName = np.name;
    }
    if (combinedDef.location !== theLeader.location || combinedDef.location !== quarry.location) {
      const np = G.world.provinces[combinedDef.location];
      // (a slain commander's host never falls back, so the quarry lives here)
      quarry.location = combinedDef.location;
      if (np) quarry.locationName = np.name;
      if (np) {
        np.characters = asItsGuardReadsIt(np.characters) ?? [];
        defReinf.forEach((d) => {
          if (!d.alive) {
            return;
          } // dead reinforcements do not rout
          prov.characters = (asItsGuardReadsIt(prov.characters) ?? []).filter((id) => id !== d.id);
          if (!np.characters.includes(d.id)) np.characters.push(d.id);
          d.location = np.id;
          d.locationName = np.name;
          // forced retreat/fall-back does NOT consume move points.
        });
      }
    }
    prov._hadBattleThisTurn = true;
    // if the defender won and no armed enemy remains, the province is his again (a spell-conquest
    // is undone the same phase it was made); an ally's province he rode out to stays his ally's (R-277: he fights for
    // its owner)
    if (
      battle.won &&
      whetherHeLivesNow(c) &&
      c.location === prov.id &&
      prov.owner !== c.player &&
      !areAllied(turnContext, c.player, prov.owner) &&
      !prov._battleUnresolved
    ) {
      const _enemyLeft = (asItsGuardReadsIt(G.characters) ?? []).some(
        (e: Character | null | undefined) =>
          !!e &&
          (e.alive || e._leaderlessHost) &&
          e.location === prov.id &&
          (asItsGuardReadsIt(e.armies) ?? []).length > 0 &&
          e.player != null &&
          e.player !== c.player &&
          areEnemies(turnContext, c.player, e.player),
      );
      if (!_enemyLeft) {
        G.players.forEach((p, pi) => {
          if (pi !== c.player) {
            const i = (asItsGuardReadsIt(p.provinces) ?? []).indexOf(prov.id);
            if (i > -1) p.provinces.splice(i, 1);
          }
        });
        setProvinceOwner(turnContext, prov, c.player, c, ph);
        const wp = G.players[c.player];
        if (wp && !wp.provinces.includes(prov.id)) wp.provinces.push(prov.id);
        delete prov._takenByUnitGain;
        emit(turnContext, {
          type: 'combat',
          fact: {
            kind: 'a defender drives the interlopers out and secures the province',
            heroName: c.name,
            provinceName: prov.name,
            realmName: wp ? wp.name : null,
          },
          audience: { actor: c.player, realms: [], seen: 'battle' },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: prov.id,
        });
      }
    }
    clearNavalHold(prov); // within-phase marker only: see navalHeldIn
    turnContext._combatSkillProv = null; // this reaction's battle series is closed
  });
}

// ── LONE DEFENDER AMBUSH ────
// A character on Defend who leads NO armies cannot ride out to fight a battle (the two passes
// above require a column). Instead he lies in wait: any enemy character who MARCHES into the
// province he holds — or one immediately adjacent — may be intercepted and forced into a personal
// battle. The chance of springing the ambush scales with his Spy skill (a scout's craft), and is
// halved against a target at the head of an army (harder to catch a well-guarded commander
// alone). Runs after every order and after the armed Defend reactions, so all of this phase's
// movers are already in place.
export function runDefendAmbush(turnContext: TurnContext, ph: number): void {
  const { G } = turnContext;
  (asItsGuardReadsIt(G.characters) ?? []).forEach((c) => {
    if (!c.alive || c.player == null || !c._defend?.active || isAHeroHeldCaptive(c)) return; // a captive keeps no watch (Ransom)
    if ((asItsGuardReadsIt(c.armies) ?? []).length > 0) return; // ONLY lone characters ambush (armed ones ride out above)
    if (c._defendReactedPhase === ph) return; // one reaction per phase
    // already met this phase, or his one personal combat of the phase fought (R-548)
    if (c._encounteredThisPhase != null || hasAHeroFoughtHisPersonalCombatThisPhase(c)) return;
    const here = G.world.provinces[c.location];
    if (!here) return;
    // Watch zone: the province he stands on plus its immediate neighbours.
    const zoneIds = new Set<number>([
      here.id,
      ...getNeighborsP(here, G.world.cols, G.world.rows, G.world.provinces)
        .filter(Boolean)
        .map((p) => p.id),
    ]);
    // Candidate quarry: an ENEMY character who entered the zone THIS phase (an incursion), is not
    // cloaked, and has not already fought a personal action this phase. A wandering/neutral hero
    // (player==null) is never an "enemy character" and is left alone.
    const foes = (asItsGuardReadsIt(G.characters) ?? []).filter((e: Character | null | undefined): e is Character => {
      if (!e?.alive || e.player == null || e.id === c.id) return false;
      if (!areEnemies(turnContext, c.player, e.player)) return false;
      if (asItsGuardReadsIt(e.location) == null || !zoneIds.has(e.location)) return false;
      if (e._enteredProvThisPhase !== e.location) return false; // must have MARCHED IN this phase (a real incursion)
      if (e._encounteredThisPhase != null || hasAHeroFoughtHisPersonalCombatThisPhase(e)) return false;
      if (e._vanishTurn === G.turn) return false; // THIEF L9 Vanish: no ambush lands on a vanished quarry
      if (isAHeroHeldCaptive(e)) return false; // a captive can't be hunted (Ransom)
      if (hasAHeroGoneToGroundAfterFleeing(turnContext, e)) return false; // nor a hero gone to ground after fleeing a fight (R-533)
      if (isHiddenByInvisibilityFrom(turnContext, e, c.player)) return false; // R-119: Invisibility passes him by
      if (e.isKing && !c.isKing) return false; // a crowned head is not waylaid by a lone hero — only a king may ambush a king
      if (isHiddenChar(turnContext, e)) return false; // Cloak of Many Faces & the like leave no trail
      return true;
    });
    if (!foes.length) return;
    // Prefer the highest-value quarry: a king first, then the heaviest column, then the strongest
    // man.
    foes.sort(
      (a, b) =>
        (b.isKing ? 1 : 0) - (a.isKing ? 1 : 0) ||
        armyTotalStr(turnContext, b, theProvinceHeStandsIn(G, b)) -
          armyTotalStr(turnContext, a, theProvinceHeStandsIn(G, a)) ||
        effStat(turnContext, b, 'melee') - effStat(turnContext, a, 'melee'),
    );
    const quarry = foes[0];
    if (quarry === undefined) throw new TypeError("Cannot read properties of undefined (reading 'location')"); // the foes are never none
    const quarryProv = G.world.provinces[quarry.location];
    if (!quarryProv) return;
    // Spy-scaled ambush chance. Base 10% + 9%/Spy level (a master scout ~90%). Halved against a
    // commander leading an army — his guards make a lone strike far harder to land.
    const spy = effStat(turnContext, c, 'spy');
    let chance = Math.min(
      KC_THE_CHANCE_A_LONE_DEFENDERS_AMBUSH_LANDS.theMost,
      KC_THE_CHANCE_A_LONE_DEFENDERS_AMBUSH_LANDS.theChanceWithNoSpycraft +
        spy * KC_THE_CHANCE_A_LONE_DEFENDERS_AMBUSH_LANDS.theRiseEachLevelOfSpycraftGives,
    );
    const guarded = (asItsGuardReadsIt(quarry.armies) ?? []).length > 0;
    if (guarded)
      chance = Math.floor(
        chance / KC_THE_CHANCE_A_LONE_DEFENDERS_AMBUSH_LANDS.theNumberItIsDividedByWhenHisQuarryLeadsAnArmy,
      );
    const roll = d100();
    const targetsPi = [c.player, quarry.player].filter((x) => x != null);
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: "the odds of a lone defender's ambush",
        heroName: c.name,
        spy,
        quarryName: quarry.name,
        guarded,
        chance,
        roll,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: quarryProv.id,
    });
    if (roll > chance) {
      emit(turnContext, {
        type: 'move',
        fact: {
          kind: 'a lone defender finds no opening to strike',
          heroName: c.name,
          quarryName: quarry.name,
          provinceName: quarryProv.name,
        },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: quarryProv.id,
      });
      c._defendReactedPhase = ph; // the attempt spends his watch for this phase
      return;
    }
    // Sprung. Close on the quarry (into a neighbour if need be — a lone scout crosses freely) and
    // force the personal battle. A forced ambush overrides the "a king won't stoop to a
    // challenge" and "a commander won't break ranks" refusals of a chosen duel: he is set upon,
    // not challenged.
    if (quarry.location !== c.location) {
      here.characters = (asItsGuardReadsIt(here.characters) ?? []).filter((id) => id !== c.id);
      quarryProv.characters = asItsGuardReadsIt(quarryProv.characters) ?? [];
      if (!quarryProv.characters.includes(c.id)) quarryProv.characters.push(c.id);
      c.location = quarryProv.id;
      c.locationName = quarryProv.name;
      quarryProv.visitedBy = asItsGuardReadsIt(quarryProv.visitedBy) ?? [];
      if (!quarryProv.visitedBy.includes(c.player)) quarryProv.visitedBy.push(c.player);
    }
    const prov = quarryProv;
    const COMBAT_ONLY = COMBAT_ONLY_TACTICS;
    const filterPlan = (plan: Character['encounterPlan']) =>
      (plan?.tactics ?? ['ME']).filter(
        // split gives at least one piece: `?? ''` never holds
        // (a named spell, `CA:<spell>`, by its code, CA)
        (t) => COMBAT_ONLY.has((t.split(':')[0] ?? '').toUpperCase()),
      );
    ensureEncounterPlan(turnContext, c);
    ensureEncounterPlan(turnContext, quarry);
    const atkPlan = filterPlan(c.encounterPlan);
    if (!atkPlan.length) atkPlan.push('ME');
    const defPlan = filterPlan(quarry.encounterPlan);
    if (!defPlan.length) defPlan.push('ME');
    const _duelChars = [c.id, quarry.id];
    emit(turnContext, {
      type: 'combat',
      fact: {
        kind: 'a lone defender springs his ambush',
        heroName: c.name,
        quarryName: quarry.name,
        provinceName: prov.name,
      },
      audience: { actor: c.player, realms: targetsPi, seen: prov.owner !== null ? 'battle' : undefined },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
      heroes: _duelChars,
    });
    markProvinceCombat(prov, [c.player, quarry.player]); // purple swords: a personal combat, not a field battle
    markBothAsHavingFoughtTheirPersonalCombatThisPhase(c, quarry);
    const enc = resolveCharVsChar(turnContext, c, quarry, atkPlan, defPlan, rng, G);
    enc.narrative.forEach((line) => {
      emitNarrLine(turnContext, line, {
        type: 'combat',
        audience: { actor: c.player, realms: targetsPi },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: prov.id,
        heroes: _duelChars,
      });
    });
    c.hp = Math.max(1, enc.atkHp);
    quarry.hp = Math.max(1, enc.defHp); // (his foes are realms' heroes only: never a neutral)
    if (enc.atkKilled || enc.atkHp <= 0) {
      if (_escapesTheEnd(c)) {
        emit(turnContext, {
          type: 'combat',
          fact: _garrethEscapeLine(c),
          audience: { actor: c.player, realms: targetsPi, seen: 'battle' },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: prov.id,
          heroes: _duelChars,
        });
      } else {
        reportHeroFall(
          turnContext,
          c,
          quarry,
          {
            kind: 'a hero is slain outside a battle',
            heroName: c.name,
            how: 'in the ambush he laid',
            killerName: null,
          },
          {
            audience: { actor: c.player, realms: targetsPi, seen: 'battle' },
            hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
            phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
            province: prov.id,
            heroes: _duelChars,
          },
          { aFightBetweenTwoHeroes: true }, // a fight between two heroes (R-269)
        );
        awardKillXP(turnContext, quarry, c);
      }
    }
    if (enc.defKilled || enc.defHp <= 0) {
      if (_escapesTheEnd(quarry)) {
        emit(turnContext, {
          type: 'combat',
          fact: _garrethEscapeLine(quarry),
          audience: { actor: c.player, realms: targetsPi, seen: 'battle' },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: prov.id,
          heroes: _duelChars,
        });
      } else {
        reportHeroFall(
          turnContext,
          quarry,
          c,
          { kind: 'a hero is slain outside a battle', heroName: quarry.name, how: 'in the ambush', killerName: null },
          {
            audience: { actor: c.player, realms: targetsPi, seen: 'battle' },
            hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
            phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
            province: prov.id,
            heroes: _duelChars,
          },
          { aFightBetweenTwoHeroes: true }, // a fight between two heroes (R-269)
        );
        awardKillXP(turnContext, c, quarry);
      }
    }
    trySkillGain(turnContext, c, 'spy', SKILLGAIN_STD); // a sprung ambush hones the scout's craft
    c._encounteredThisPhase = quarry.id;
    quarry._encounteredThisPhase = c.id;
    c._defendReactedPhase = ph;
    // the one who fled, or was spared, runs next door with his companies (R-483, R-484)
    aHeroWhoFledAFightWithAnotherHeroRunsNextDoor(turnContext, enc.fledId, prov);
    if (whetherHeLivesNow(c)) completeDefendWatches(turnContext, [c.id], undefined); // item 15: the ambush was this watch's fight
    // NOTE: an ambush is a PERSONAL duel (no armies), not a field battle — it must NOT set
    // _hadBattleThisTurn. That flag drives the map's crossed-swords marker, which is for ARMY
    // battles only; a duel here was painting swords on provinces where no battle was fought.
    turnContext._combatSkillProv = null;
  });
}
// ── REINFORCEMENTS HURRIED IN ────
// A commander ordered to march his column into a province of his own realm, which an enemy marches on in the same
// phase and would reach before him by initiative. Since he was ordered there before anyone knew what the enemy would
// do, he is walked in during this pre-pass and is standing in the line when the invader arrives.
//
// NOTE: this covers defenders arriving in time. Full end-of-phase battle resolution (one battle
// per province, after every order in the phase) is NOT implemented — see DEV_LOG "flagged /
// open".
export function runReinforcementArrivals(turnContext: TurnContext, ph: number, intents: ThePhasesIntents): void {
  const { seaCap, G, seaMovePoints, movePoints } = turnContext;
  const invasions = [...intents.values()].filter((it) => isHostileInvasion(turnContext, it));
  if (!invasions.length) return;
  const cmp = phaseInitCompare(turnContext, ph);
  const invadedProvIds = new Set(invasions.map((i) => i.toId));

  [...intents.values()].forEach((it) => {
    if (!asItsGuardReadsIt(it.c) || asItsGuardReadsIt(it.c.alive) === false || isAHeroHeldCaptive(it.c)) return; // (a captive since: Ransom) 2026-09-21: `intents` is the STAGE-1 snapshot — never march a commander who has since fallen
    if (it.cancelled || it.action !== THE_HERO_ORDERS.move.key || !it.leadsArmy || !it.dest) return;
    const P = it.dest;
    if (!invadedProvIds.has(P.id)) return;
    if (P.owner !== it.player) return; // only reinforcing your OWN ground
    // Is he already going to beat the invader there under plain initiative? Then leave him be.
    const racers = invasions.filter((inv) => inv.toId === P.id && inv.player !== it.player);
    if (!racers.length) return;
    if (racers.every((inv) => cmp(it.c, inv.c) < 0)) return; // he's faster than all of them anyway
    // Terrain and movement must still allow the march.
    const sc = (seaCap[it.id] ?? '') || 'land';
    if (!canStepBetween(it.c, G.world.provinces[it.fromId], P, sc)) return; // item 14: ships never cross land
    const toSea = P.terrain === 'sea';
    const pool = toSea ? seaMovePoints : movePoints;
    if ((pool[it.id] ?? 0) <= 0) return;

    const from = G.world.provinces[it.fromId];
    pool[it.id] = Math.max(0, (pool[it.id] ?? 0) - 1);
    if (from) from.characters = (asItsGuardReadsIt(from.characters) ?? []).filter((id) => id !== it.id);
    P.characters = asItsGuardReadsIt(P.characters) ?? [];
    if (!P.characters.includes(it.id)) P.characters.push(it.id);
    it.c.location = P.id;
    it.c.locationName = P.name;
    it.c._attackedFrom = it.fromId;
    P.visitedBy = asItsGuardReadsIt(P.visitedBy) ?? [];
    const theRealmsThatVisited: (number | null)[] = P.visitedBy; // the intent's realm, as its type allows none
    if (!theRealmsThatVisited.includes(it.player)) theRealmsThatVisited.push(it.player);
    if (!toSea) trySkillGain(turnContext, it.c, 'march', SKILLGAIN_COMMON);
    else rollNavalVoyage(turnContext, it.c, SKILLGAIN_STD);
    it.cancelled = true;
    it.cancelReason = 'reinforced';
    emit(turnContext, {
      type: 'move',
      fact: { kind: 'a column is hurried in ahead of the enemy', heroName: it.c.name, provinceName: P.name },
      audience: { actor: it.player, realms: [it.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: P.id,
    });
  });
}
