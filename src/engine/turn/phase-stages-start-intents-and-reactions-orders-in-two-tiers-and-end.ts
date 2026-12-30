import { aSeasonsPhasesWithNoOrderYet } from '../rules-on-plain-values/the-orders-a-hero-gives-in-a-season-and-the-hit-points-he-has-when-his-maximum-is-not-written.ts';
import { dispFloor } from '../rules-on-plain-values/a-number-shown-to-a-player-rounded-down.ts';
import { theShareARealmsDiscoveriesDressAFightersWoundsBy } from '../rules/the-registry-of-discovery-effects.ts';
import { noteSilentHeroes } from './log-line-helpers.ts';
import { theHerosInvisibilityHidesHimNow } from '../rules-on-plain-values/whether-a-heros-invisibility-hides-him-now.ts';
import { defendSpentThisPhase } from './mercenary-ids-and-battle-records.ts';
import { settleStrandedAtSea } from '../units/sea-lift-stranding-and-retreats.ts';
import { generateIntrusionNotifications } from './intrusion-warnings.ts';
import { spreadPlagues } from '../magic/plague-and-bless-ward.ts';
import { resolveAllPendingSkillGains } from '../heroes/experience-skill-rises-and-earned-hp.ts';
import {
  emit,
  writeDeferredSkillLines,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from './events-and-their-audiences.ts';
import { disperseDeadCharArmies } from '../heroes/hero-death-and-leaderless-hosts.ts';
import { theCaptivesSettleAtThePhasesEnd } from '../heroes/ransom-a-hero-taken-captive-and-his-host-sent-home.ts';
import { theCaptivesWhoseCaptorOrRealmFellAreFreed } from '../heroes/ransom-a-captive-paid-for-freed-or-released.ts';
import {
  applyMoveInterlocks,
  hisOrderIsAMove,
  orderPhaseActors,
  type ThePhasesIntents,
} from './phase-intents-and-dependency-ordering.ts';
import { isAMarchOrderedOnlyIfWon } from '../rules-on-plain-values/a-march-ordered-only-if-the-battle-before-it-was-won.ts';
import { normaliseAction } from '../rules-on-plain-values/the-kind-of-order-each-name-of-an-order-reads-as.ts';
import {
  anOrderActsAfterTheOrdersThatStayPut,
  anOrderActsInTheMovesTier,
} from '../rules-on-plain-values/the-order-the-heroes-act-in-a-phase-and-who-must-act-first.ts';
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { theWildHuntsBeastsOfAHeroReturnToTheWild } from '../heroes/the-wild-hunts-beasts-of-a-hero-who-fell-or-was-taken-return-to-the-wild.ts';
import type { TurnContext } from './context.ts';
import {
  reconcileProvinceCharacters,
  settleRalliedGarrisons,
  updateProvinceMemory,
} from '../world/province-bookkeeping-and-rallied-garrisons.ts';
import {
  reconcileDefendRideOuts,
  runDefendAmbush,
  runDefendMaterializedReactions,
  runDefendReactions,
  runReinforcementArrivals,
} from '../units/defend-ride-outs-ambushes-and-reinforcements.ts';
import { resolveStalledBattles } from '../battle/stalled-battles-and-beaten-guards.ts';
import { resolveUnitGainInProvince, theSeasonOfThePhase } from '../battle/hosts-gained-in-a-province.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import type { Army, Character, GameState, Province } from '../../schemas/saved-game-state.ts';
import { advancePursuit } from '../heroes/pursuits-and-the-catch-roll.ts';
import { hasAHeroGoneToGroundAfterFleeing } from '../heroes/effective-skills-and-hidden-heroes.ts';
import { flagEnemyStandoffs, resolveWarFronts } from '../battle/war-fronts-and-enemy-stand-offs.ts';
import { processOrder } from '../orders/order-dispatch-the-checks-before-a-hero-order-and-the-switch.ts';

// ── THE FOUR STAGES OF A PHASE ────────────
// resolveTurn plays the turn's five phases (seasons) in a loop. Each phase runs these four stages in order, with the
// phase's intents (buildPhaseIntents) declared between the first and the second:
//   1. the start of the phase: the season's line, Herbal Lore's dressing of last phase's wounds, who stands where and
//      every hero's skills as the phase begins, the per-phase marks cleared, the battles left unresolved fought again,
//      rallied garrisons and stranded columns settled, and the Plague spread;
//   2. intents and reactions: a column still in a battle is locked in place, a march ordered "only if I won the battle
//      before it" is called off behind a lost battle (R-582), the movement interlocks pin generals
//      whose province is invaded, a Defend given this phase is on watch from its start, and ordered reinforcements
//      arrive; every order cancelled here becomes a Defend;
//   3. the orders, in two tiers: every order that doesn't move resolves first, in initiative order; then the Defend
//      step (generals ride out, raised hosts settle); then the Moves, Encounters and chases; then the war fronts (in
//      Spring), the watches answering a host raised in them, and the ambushes;
//   4. the end of the phase: skill rises told, a standing Defend cancelled by a later Move, intrusions told, the hosts
//      of fallen commanders dispersed, and the map and each realm's view of it brought up to date.
// Each takes the turn's context first (src/engine/turn/context.ts), then the loop's values it reads: the phase, the
// intents, where every hero stood as the phase began. The bodies keep the loop's indent. Each line they write is a fact
// (the-facts-a-phases-lines-record.ts), its words written in the views.

export function startPhaseHealingSnapshotsAndStalledBattles(turnContext: TurnContext, ph: number): void {
  const { SEASONS, G, presenceByPhase, hiddenByInvisibilityByPhase, _warFrontProvs } = turnContext;
  emit(turnContext, {
    type: 'system',
    fact: { kind: 'a phase begins', seasonName: theSeasonOfThePhase(SEASONS, ph) },
    audience: {},
    hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
    phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
  });
  // sd29 Herbal Lore: a character who took wounds in the PREVIOUS phase has them dressed at the
  // start of this one, recovering the share its row writes (60%) of the damage that fight cost them
  // (rounded, never less than 1). `_hpAtPhaseStart` is the HP snapshot taken here each phase; it
  // persists in the saved state, so wounds taken in the final phase of a turn heal at the start
  // of the next. Only the wounds of that one fight are treated — it is not a standing
  // regeneration. (The share: the discoveries' registry's, "turnStart: a realm's discoveries dress
  // a fighter's wounds", asked last, as the check of its id was, or nothing.)
  (asItsGuardReadsIt(G.characters) ?? []).forEach((c) => {
    // (his HP and his snapshot read once: nothing between the test and the sums changes them. Each is asked for null
    // because null would compare as 0, and the least heal of 1 is the rule's own, though no share today rounds to 0.)
    const hpNow = asItsGuardReadsIt(c.hp);
    const hpAtStart = c._hpAtPhaseStart;
    const _herbalShare =
      c.alive && c.player != null && hpNow != null && hpAtStart != null && hpNow < hpAtStart
        ? theShareARealmsDiscoveriesDressAFightersWoundsBy(G.players[c.player])
        : null;
    if (_herbalShare !== null && hpNow != null && hpAtStart != null) {
      const _dmg = hpAtStart - hpNow;
      const _heal = Math.min(Math.max(1, Math.round(_dmg * _herbalShare)), c.maxHp - hpNow);
      if (_heal > 0) {
        c.hp = hpNow + _heal;
        // filed under the CHARACTER for THIS phase. It is the first line of the phase, before any
        // order resolves.
        emit(turnContext, {
          type: 'system',
          fact: {
            kind: "Herbal Lore dresses a hero's wounds from the previous season",
            heroName: c.name,
            damage: _dmg,
            share: dispFloor(_herbalShare * 100),
            healed: _heal,
            hp: c.hp,
            maxHp: c.maxHp,
          },
          audience: { actor: c.player, realms: [c.player] },
          hero: c.id,
          phase: ph,
          province: asItsGuardReadsIt(c.location) ?? undefined,
        });
      }
    }
    c._hpAtPhaseStart = c.alive && asItsGuardReadsIt(c.hp) != null ? c.hp : null;
  });
  // Snapshot presence at phase start (before this phase's moves/battles).
  const presentNow = new Map<number, Set<number>>();
  presenceByPhase[ph] = presentNow;
  // And the heroes Invisibility hides as the phase begins (R-155; R-158: not one who leads armies): a spy who stays
  // reads nothing such a hero does this phase. One who vanishes this phase is hidden from the next.
  const hiddenNow = new Set<number>();
  hiddenByInvisibilityByPhase[ph] = hiddenNow;
  (asItsGuardReadsIt(G.characters) ?? []).forEach((c) => {
    if (c.alive && theHerosInvisibilityHidesHimNow(c, G.turn)) hiddenNow.add(c.id);
  });
  (asItsGuardReadsIt(G.characters) ?? []).forEach((c) => {
    if (c.alive && asItsGuardReadsIt(c.location) != null && c.player != null) {
      let s = presentNow.get(c.location);
      if (!s) {
        s = new Set();
        presentNow.set(c.location, s);
      }
      s.add(c.player);
    }
  });
  // Snapshot every character's skill levels at the START of this phase, before ANY of them train.
  // Group-training comparisons (mentor / peer) read these frozen levels, so a character who
  // trains up earlier this phase can't retroactively become a mentor to a co-trainer who is
  // processed later in the same phase.
  turnContext.enteredThisPhase = {}; // provinces entered during THIS phase only
  const snapshotNow: NonNullable<GameState['_phaseSkillSnapshot']> = {};
  G._phaseSkillSnapshot = snapshotNow;
  (asItsGuardReadsIt(G.characters) ?? []).forEach((ch: Character | null | undefined) => {
    if (ch && Array.isArray(ch.armies) && ch.armies.some((a: Army | null | undefined) => a?._phantom))
      ch.armies = ch.armies.filter((a: Army | null | undefined) => !a?._phantom);
  }); // PHANTOM safety net: strip any stray fighting-copies
  (asItsGuardReadsIt(G.characters) ?? []).forEach((c) => {
    snapshotNow[c.id] = { ...c.skills };
    delete c._encounteredThisPhase;
    delete c._foughtAPersonalCombatThisPhase;
    delete c._amphibiousAssault;
    delete c._foughtStalledBattlePhase;
    delete c._enteredProvThisPhase;
  });
  // Re-fight any battles whose loser could not retreat last phase (they are still co-located).
  // ILLUSORY L9 VEIL — post-veil re-trigger: once a veil parts, a fight that was skipped while
  // the force was hidden must be joined. Flag any province where two enemy players' armed,
  // UNVEILED forces now stand together and it is not already contested; resolveStalledBattles
  // (next) resolves it.
  flagEnemyStandoffs(turnContext, ph === 0 ? _warFrontProvs : null); // a fresh war front waits for the end of Spring
  resolveStalledBattles(turnContext, ph);
  settleRalliedGarrisons(turnContext); // return rallied garrisons to their province if the contest is won, else keep them with the hero
  settleStrandedAtSea(turnContext, ph); // 2026-09-23c: a column left unshipped by a resumed sea battle (or an old save) puts its excess ashore
  turnContext._logCtx = { charId: null, phase: null }; // clear the battle-leader context set per province above
  turnContext._combatSkillProv = null; // stalled battles done — no series context until the next fight
  spreadPlagues(turnContext, ph);
}

export function pinAndReactToPhaseIntents(turnContext: TurnContext, ph: number, intents: ThePhasesIntents): void {
  const { G } = turnContext;
  // ── STAGE 1b: battle-lock pin (AK: you are stuck in a province until its battle is decided) ──
  // resolveStalledBattles(ph) has just re-fought every contested province. Any province that is
  // STILL flagged _battleUnresolved has an unresolved battle whose outcome pins the forces in it:
  // an army-leader standing there cannot march away this phase — they must see the fight through.
  // This is what stops a character who won a battle but whose foe rallied from slipping out to
  // start a fresh battle somewhere else. Only relocating orders (Move / Pursue) are cancelled;
  // other orders are left untouched.
  intents.forEach((it) => {
    if (it.cancelled) return;
    if (!anOrderActsInTheMovesTier(it.action)) return; // an Encounter chase is a relocating order (the Moves' tier)
    if (!it.leadsArmy) return;
    const here = G.world.provinces[it.fromId];
    // a character fought their one battle for the phase if EITHER their province is still
    // contested (unresolved) OR resolveStalledBattles just fought a follow-up battle for them
    // this phase (win or lose). Both must cancel a Move/Pursue so they can't march on and start a
    // SECOND battle in the same phase.
    const _stillContested = here !== undefined && Boolean(here._battleUnresolved);
    const _foughtFollowUp = it.c._foughtStalledBattlePhase === ph;
    if (!_stillContested && !_foughtFollowUp) return;
    it.cancelled = true;
    it.cancelReason = 'battleLocked';
    emit(turnContext, {
      type: 'combat',
      fact: _stillContested
        ? {
            kind: 'a march is cancelled while the hero is locked in an unresolved battle',
            heroName: it.c.name,
            provinceName: here.name,
          }
        : { kind: 'a march is cancelled because the hero has fought a battle this phase', heroName: it.c.name },
      audience: { actor: it.player, realms: [it.player] },
      province: it.fromId,
      hero: it.id,
      phase: ph,
      pinNotice: true,
    });
  });

  // ── STAGE 1c (R-582): a march ordered "only if I won the battle before it" is called off when the hero's last
  // battle this turn was lost (a battle of an earlier phase, or one fought again as this phase began). With no battle
  // before it, or a battle won, it marches. Called off before the interlocks, so a march that never sets out pins
  // nobody and no watch rides out to meet it.
  intents.forEach((it) => {
    if (it.cancelled || !it.order || !isAMarchOrderedOnlyIfWon(it.order.extra)) return;
    if (!hisOrderIsAMove(turnContext, it.c, it.order)) return;
    if (turnContext.theLastBattleEachGeneralFought[it.id]?.won !== false) return;
    it.cancelled = true;
    it.cancelReason = 'onlyIfWon';
    emit(turnContext, {
      type: 'move',
      fact: { kind: 'a march ordered only if the battle before it was won is called off', heroName: it.c.name },
      audience: { actor: it.player, realms: [it.player] },
      province: it.fromId,
      hero: it.id,
      phase: ph,
    });
  });

  // ── STAGE 2a: movement interlocks — pin generals whose province is invaded before they leave
  // ──
  applyMoveInterlocks(turnContext, ph, intents);
  intents.forEach((it) => {
    if (!it.cancelled) return;
    const pinnedsId = it.id; // (a plain name as the key: the compiler sees his orders made sure below)
    G.turnOrders[pinnedsId] ??= aSeasonsPhasesWithNoOrderYet();
    const _pinDesc =
      it.cancelReason === 'battleLocked'
        ? 'Locked in ongoing battle'
        : it.cancelReason === 'onlyIfWon'
          ? 'Defend (march called off: the battle before it was lost)'
          : 'Defend (held in place)';
    G.turnOrders[pinnedsId][ph] = { action: 'defend', target: '', extra: '', desc: _pinDesc, _pinned: true };
    it.action = THE_HERO_ORDERS.defend.key;
    it.toId = null;
    it.dest = null;
  });

  // ── STAGE 2b: Defending generals react, and ordered reinforcements arrive, before the
  // invasions that provoked them resolve ──
  // a Defend order given THIS phase is on watch from the start of the phase — the general answers
  // incursions in the same phase he is ordered to Defend, not only from the next. Pre-activate it
  // here (the 'defend' case later re-stamps the same watch; it keeps the one-reaction-per-phase
  // marker if this pre-activation already spent it). Pinned/rewritten orders, characters with no
  // order at all (which default to Defend only in name), and live pursuits are left alone.
  intents.forEach((it) => {
    if (it.cancelled || it.action !== THE_HERO_ORDERS.defend.key || !it.order || it.order._pinned) return;
    const c = asItsGuardReadsIt(it.c);
    if (!c || !c.alive || c.player == null) return;
    if (c._pursuit?.active) return;
    if (defendSpentThisPhase(turnContext, c, ph)) return; // already fought this phase (a resumed battle) — no new watch until a later Defend
    if (c._defend?.active && c._defend.setPhase === ph) return;
    const _carried = Boolean(c._defend?.active); // a watch already kept from an earlier phase simply continues
    c._defend = { centre: c.location, active: true, setPhase: ph, preActivated: true, carried: _carried };
    delete c._defendReactedPhase;
  });
  // (the Defend ride-out itself is NOT made here — see flushDefendStep below: it waits
  // until every non-moving order of the phase, including any aimed at the general, has resolved)
  runReinforcementArrivals(turnContext, ph, intents);
  intents.forEach((it) => {
    if (!it.cancelled || it.cancelReason !== 'reinforced') return;
    const reinforcersId = it.id; // (a plain name as the key: the compiler sees his orders made sure below)
    G.turnOrders[reinforcersId] ??= aSeasonsPhasesWithNoOrderYet();
    G.turnOrders[reinforcersId][ph] = {
      action: 'defend',
      target: '',
      extra: '',
      desc: 'Defend (arrived early)',
      _pinned: true,
    };
    it.action = THE_HERO_ORDERS.defend.key;
    it.toId = null;
    it.dest = null;
  });
}

export function resolvePhaseOrdersInTwoTiersAroundTheDefendStep(
  turnContext: TurnContext,
  ph: number,
  intents: ThePhasesIntents,
): void {
  const { G } = turnContext;
  // ── STAGE 3: resolve orders, in initiative order adjusted for AK's [3.0] exceptions ──
  const sorted = orderPhaseActors(turnContext, ph, intents);
  // ── THE DEFEND STEP ── sits between the two order tiers. Every non-relocating order (casting,
  // transfers, items, recruiting…) resolves first, in initiative order, with everyone still
  // standing where the phase began — so an Oratory, a handed-over column or a hostile Curse aimed
  // at a general on Defend finds him at home. THEN generals on Defend ride out to the marching
  // threats announced at the top of the phase, THEN hosts raised/summoned during the order step
  // are settled (the watching general arriving first), and only then does any Move resolve — so
  // he is still in the line before the invader arrives and before a raised host can take ground.
  // Fires once: before the first relocating or Defend-tier actor, or after the loop if none.
  turnContext._tier0Open = true;
  turnContext._unitGainQueue = [];
  const flushDefendStep = () => {
    if (!turnContext._tier0Open) return;
    turnContext._tier0Open = false;
    turnContext._combatSkillProv = null;
    turnContext._logCtx = { charId: null, phase: null };
    runDefendReactions(turnContext, ph, intents);
    const q = turnContext._unitGainQueue;
    turnContext._unitGainQueue = [];
    q.forEach(({ c: rc, prov: rp }: { readonly c: Character | null | undefined; readonly prov: Province }) => {
      if (!rc || !rc.alive || rc.location !== rp.id || (asItsGuardReadsIt(rc.armies) ?? []).length === 0) return; // the host is gone
      turnContext._combatSkillProv = null;
      turnContext._logCtx = { charId: rc.id, phase: ph };
      resolveUnitGainInProvince(turnContext, rc, rp, ph);
      turnContext._logCtx = { charId: null, phase: null };
    });
    turnContext._combatSkillProv = null;
  };
  sorted.forEach((c) => {
    if (turnContext._tier0Open) {
      const _a = normaliseAction((G.turnOrders[c.id] ?? [])[ph]);
      if (anOrderActsAfterTheOrdersThatStayPut(_a) || c._pursuit?.active) flushDefendStep(); // the Moves' tier or the Defend's
    }
    turnContext._combatSkillProv = null; // between independent actors, no battle-series context is active
    // A live pursuit suspends this character's other orders until the chase resolves.
    if (c.alive && c._pursuit?.active && c._pursuit.setPhase !== ph) {
      turnContext._logCtx = { charId: c.id, phase: ph };
      advancePursuit(turnContext, c, ph);
      turnContext._logCtx = { charId: null, phase: null };
      settleStrandedAtSea(turnContext, ph); // a chase that ended in a sea battle
      return;
    }
    // A coward who begged for mercy this turn is broken and out of action — skip all remaining
    // orders.
    if (c._mercyFledTurn === G.turn) {
      turnContext._logCtx = { charId: null, phase: null };
      return;
    }
    // A hero who fled a fight with another hero this turn has gone to ground (R-533): his order of this phase, and
    // every later one, is lost.
    if (hasAHeroGoneToGroundAfterFleeing(turnContext, c)) {
      turnContext._logCtx = { charId: null, phase: null };
      return;
    }
    const o = (G.turnOrders[c.id] ?? [])[ph];
    // 2026-09-21: processOrder returns silently for a dead character, so a hero killed in an
    // earlier phase simply stopped mid-Chronicle with no explanation for the orders his player
    // had submitted. Say it plainly instead.
    if (o && asItsGuardReadsIt(c.alive) === false) {
      if (c.killedThisTurn && !c._fallenOrderNoted) {
        c._fallenOrderNoted = true;
        emit(turnContext, {
          type: 'system',
          fact: { kind: "a fallen hero's remaining orders go unanswered", heroName: c.name },
          audience: { actor: c.player, realms: [c.player] },
          hero: c.id,
          phase: ph,
        });
      }
      turnContext._logCtx = { charId: null, phase: null };
      return;
    }
    if (o) processOrder(turnContext, c, o, ph);
    turnContext._logCtx = { charId: null, phase: null }; // reset after each character
    settleStrandedAtSea(turnContext, ph); // 2026-09-23c: hulls lost in this order's battle — put the uncarried ashore before anyone moves again
  });

  flushDefendStep(); // a phase with no relocating or Defend-tier actor still gets its Defend step
  if (ph === 0) resolveWarFronts(turnContext, ph); // hosts caught on a war front turn on the province at the end of Spring
  // every order this phase has resolved, so any enemy force RAISED or SUMMONED into a defender's
  // watch zone now exists — let generals on Defend ride out and give it battle.
  turnContext._combatSkillProv = null;
  runDefendMaterializedReactions(turnContext, ph);
  turnContext._combatSkillProv = null;
  // lone characters on Defend now spring their Spy-gated ambushes on this phase's incursions.
  runDefendAmbush(turnContext, ph);
  turnContext._combatSkillProv = null;
  reconcileDefendRideOuts(turnContext, ph); // a ride-out that met no battle is explained
}

export function endPhaseSkillRisesFallenCommandersAndProvinceMemory(
  turnContext: TurnContext,
  ph: number,
  _phaseStartLoc: Parameters<typeof noteSilentHeroes>[2],
): void {
  const { G } = turnContext;
  // all this phase's actions have resolved — now report any incidental skill-rises they earned
  // (Explorer on a move, March on a march, etc.) as the last lines of the phase, so each reads as
  // a consequence of the action that caused it rather than interrupting it.
  resolveAllPendingSkillGains(turnContext); // 2026-09-26b: settle each character's one skill rise for the phase
  if (turnContext._deferredSkillLogs.length) {
    writeDeferredSkillLines(turnContext, turnContext._deferredSkillLogs);
    turnContext._deferredSkillLogs = [];
  }

  // A Move order in a later phase cancels a standing Defend (AK [3.15]).
  (asItsGuardReadsIt(G.characters) ?? []).forEach((c) => {
    if (!c._defend?.active) return;
    const nxt = (G.turnOrders[c.id] ?? [])[ph + 1];
    if (!nxt) return;
    const a = normaliseAction(nxt);
    if (anOrderActsInTheMovesTier(a)) c._defend.active = false; // a later Encounter (the Moves' tier) cancels a standing Defend
  });

  // Generate intrusion notifications for this phase
  generateIntrusionNotifications(turnContext, ph);

  settleStrandedAtSea(turnContext, ph); // every battle, ride-out and ambush of the phase is over
  // ── Fallen-commander sweep ── A commander slain in a pre-battle duel keeps their army through
  // the battle (a junior officer leads); whatever survived is dispersed NOW that the fighting is
  // over — garrison in a friendly province, retreat to adjacent friendly land, or scatter as
  // mercenaries (always mercenaries for neutral characters). Without this sweep, armies would
  // stay attached to a corpse for the rest of the turn.
  (asItsGuardReadsIt(G.characters) ?? []).forEach((dc) => {
    if (dc.alive || (asItsGuardReadsIt(dc.armies) ?? []).length === 0) return;
    // Still contested? The host stays where it is and fights again next phase; the beasts his Wild Hunt bound do not
    // (R-545): a duel's victim kept them for that battle, as he keeps a summoned company.
    const _here = G.world.provinces[dc.location];
    if (_here?._battleUnresolved) {
      dc._leaderlessHost = true;
      theWildHuntsBeastsOfAHeroReturnToTheWild(turnContext, dc, 'fallen');
      return;
    }
    delete dc._leaderlessHost;
    disperseDeadCharArmies(turnContext, dc);
  });

  // Ransom: each captive's host left with him falls back, and he stands with his captor
  theCaptivesWhoseCaptorOrRealmFellAreFreed(turnContext); // R-405: a captor fallen this phase frees his captive
  theCaptivesSettleAtThePhasesEnd(turnContext, disperseDeadCharArmies);

  // province.characters is derived from character.location — rebuild it before anything reads it,
  // so a battle that moved someone on a copy cannot leave the map out of step.
  reconcileProvinceCharacters(turnContext);
  noteSilentHeroes(turnContext, ph, _phaseStartLoc);
  // snapshot each player's observable view of the world at the end of this phase.
  updateProvinceMemory(turnContext, ph);
  turnContext.enteredThisPhase = {}; // consumed by the snapshot above — start the next phase clean
}
