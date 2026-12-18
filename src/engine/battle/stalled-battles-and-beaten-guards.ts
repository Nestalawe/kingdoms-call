import { markOrcAttackWin } from '../units/drill-and-spoils.ts';
import { theNameOfAPlayersRealm } from '../turn/log-line-helpers.ts';
import {
  areAllied,
  areEnemies,
  setProvinceOwner,
  theContestForAProvinceEndsAsItIsClaimed,
} from '../realms/relations-and-captures.ts';
import { creditBattle } from '../titles/title-holders-and-battle-merit.ts';
import { isVeiled } from '../heroes/effective-skills-and-hidden-heroes.ts';
import {
  bestRetreat,
  clearNavalHold,
  navalHeldIn,
  navalHoldLine,
  navalSplitRetreat,
  retreatOptions,
  seaTrapLine,
} from '../units/sea-lift-stranding-and-retreats.ts';
import { armyTotalStr } from './best-commander.ts';
import { emitBattle } from './battle-report-lines-and-force-markers.ts';
import { combatVsNPC } from './battles-against-province-defenders.ts';
import { combatVsChar } from './battles-between-heroes.ts';
import { erodeGuardSurvivors, resolveUnitGainInProvince } from './hosts-gained-in-a-province.ts';
import { emit } from '../turn/events-and-their-audiences.ts';
import { aHeroOfARealm, theSeasonOfThePhase } from './hosts-gained-in-a-province.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import type { ArmyInABattle, HeroInABattle, ProvinceInABattle } from '../army-tables.ts';
import type { Army, Character } from '../../schemas/saved-game-state.ts';
import type { TurnContext } from '../turn/context.ts';
import type { AFactNotForOneRealmAlone } from '../turn/events-and-their-audiences.ts';

// ── STALLED BATTLES AND A BEATEN GUARD'S SURVIVORS (plan P1-08i3: lifted out of resolveTurn) ────
// A province where a battle was left unresolved (the loser could not retreat) is fought over again at the start of
// each phase until one side is gone or breaks away (resolveStalledBattles, which resolveTurn's phase loop and
// resolveWarFronts call). A beaten guard's survivors (erodeGuardSurvivors) are in hosts-gained-in-a-province.ts. It
// takes the turn's context first (src/engine/turn/context.ts).
// ── STALLED-BATTLE RESOLVER ────
// If a battle's loser could not retreat to an adjacent province, the opposing forces stay
// co-located. At the start of the next phase they fight again — repeatedly, each phase, until one
// side is destroyed or manages to break away. Covers neutral-guard and player-vs-player battles
// alike. Provinces are flagged with _battleUnresolved by the combat code above.

/**
 * Whether a realm's host left alone on a contested province may take it: ground nobody owns, its own, or its enemy's.
 * An ally's or a neutral realm's province stays with its owner, whoever won there (R-165): the lone survivor and the
 * winner of a stalled battle both ask this.
 */
function aHostLeftAloneThereMayTakeTheProvince(
  turnContext: TurnContext,
  realm: number | null,
  prov: ProvinceInABattle,
) {
  return prov.owner == null || prov.owner === realm || areEnemies(turnContext, realm, prov.owner);
}

export function resolveStalledBattles(
  turnContext: TurnContext,
  ph: number,
  onlyProvId?: number | null,
  freshWar?: boolean,
): void {
  const { G, seaMovePoints, movePoints, SEASONS } = turnContext;
  (asItsGuardReadsIt(G.world.provinces) ?? []).forEach((prov: ProvinceInABattle | null | undefined) => {
    if (onlyProvId != null && prov?.id !== onlyProvId) return; // resolveWarFronts settles one province
    turnContext._combatSkillProv = null; // reset before each province; combatVs* re-sets it to this prov
    if (!prov?._battleUnresolved) return;
    // ILLUSORY L9 VEIL: while any armed force here is veiled, the contest is SUSPENDED — keep the
    // flag and do not resolve until the veil parts (battles trigger when the veil ends).
    if (
      (asItsGuardReadsIt(G.characters) ?? []).some(
        (ch) =>
          (ch.alive || ch._leaderlessHost) &&
          ch.location === prov.id &&
          (asItsGuardReadsIt(ch.armies) ?? []).length > 0 &&
          isVeiled(turnContext, ch),
      )
    )
      return;
    prov._battleUnresolved = false; // clear — a fresh stall this phase will set it again
    // `ch.alive||ch._leaderlessHost` — a commander killed while pinned here keeps his host for
    // the duration of the battle. Filtering on `alive` alone made that host invisible, so the
    // contest looked one-sided and the province was handed over unopposed.
    const armedHere = (asItsGuardReadsIt(G.characters) ?? []).filter(
      (ch) =>
        (ch.alive || ch._leaderlessHost) && ch.location === prov.id && (asItsGuardReadsIt(ch.armies) ?? []).length > 0,
    );
    const guard = armedHere.find((ch) => ch.player === null && ch._isNeutralGuard);
    const playerForces = armedHere.filter((ch) => ch.player !== null);
    if (playerForces.length === 0) return; // nobody left to press the fight
    // A resumed battle belongs to the character leading it, in the phase it happens — exactly
    // like a first-contact battle. resolveStalledBattles runs outside the per-character loop that
    // normally sets _logCtx, so without this every resumed battle was filed with no character and
    // no phase, which is what pushed them into the end-of-turn Realm Events block.
    // NOTE: _logCtx alone is NOT enough here. Resolving a stalled battle calls into combatVsNPC /
    // combatVsChar, which can reach processOrder (via resolveUnitGainInProvince) and that
    // CLOBBERS _logCtx — so any line logged after the fighting inherited a null context and fell
    // back into
    // end-of-turn Realm Events. Every log call in this function therefore states its charId and
    // phase EXPLICITLY (see _ctxCharId below); the _logCtx assignment only covers anything
    // nested. A leaderless host is sorted LAST for every "who leads this" decision: it holds
    // ground, it does not choose to press an attack.
    const _rankForce = (a: Character, b: Character) =>
      (a._leaderlessHost ? 1 : 0) - (b._leaderlessHost ? 1 : 0) ||
      armyTotalStr(turnContext, b, prov) - armyTotalStr(turnContext, a, prov);
    // CASE A's defenders (below): neutral defenders still holding an unowned province, led by their guard or leaderless.
    const _leaderless =
      !guard &&
      prov.owner === null &&
      prov._leaderlessDefenders &&
      (asItsGuardReadsIt(prov.neutralDefenders) ?? []).length > 0;
    const aGuardsBattle = (!!guard || !!_leaderless) && prov.owner === null;
    // R-250 (c): a guard's battle is fought on only by the realm that began it and its allies, never by the strongest
    // host present (a neutral realm's host standing there takes no part). A battle begun before the realm was recorded
    // is pressed, as before, by the strongest host.
    const theStarter = prov._battleBegunBy;
    const theForcesThatPressIt =
      aGuardsBattle && theStarter != null
        ? playerForces.filter((f) => f.player === theStarter || areAllied(turnContext, f.player, theStarter))
        : playerForces;
    if (theForcesThatPressIt.length === 0) {
      delete prov._battleBegunBy; // nobody left of the side that began it: the battle is over
      return;
    }
    const theForceThatLeads = [...theForcesThatPressIt].sort(_rankForce)[0];
    if (!theForceThatLeads) throw new TypeError("Cannot read properties of undefined (reading 'id')"); // (a force is here)
    const _ctxCharId = theForceThatLeads.id;
    turnContext._logCtx = { charId: _ctxCharId, phase: ph };
    // a commander (king or hero) who fell in an earlier-phase battle duel keeps his host on the
    // field for the rest of the battle (_leaderlessHost) — but he is DEAD. The resume/secure
    // narration must never speak of him as if he still rides; name the host that carries his
    // banner instead, matching the "stand-in captain" wording combatVsChar already uses below the
    // duel. combatVsNPC/combatVsChar handle the fine-grained battle text; this covers the
    // top-level lines resolveStalledBattles writes itself.
    // A host as a line's fact holds it (plan P1-12d24): its commander's name and whether he fell; the prose writes the
    // label (theLabelOfASide: "<name>'s leaderless host", or his name). Since P1-12d32 the sea lift's lines take it too,
    // and forceLabel, which wrote the label here, is gone (its 'the host', for no force, no line ever met: every host
    // these lines name is the attacker or the winner of a battle found here).
    const theSideOfAForce = (f: Character) => ({
      heroName: f.name,
      leaderless: (f._leaderlessHost ?? false) || asItsGuardReadsIt(f.alive) === false,
    });

    // CASE A — neutral defenders still hold an unowned province with an enemy force present. Two
    // forms: a live guard commander (fights with skills, may duel), or a LEADERLESS garrison
    // (guard slain in an earlier pre-battle duel — flagged _leaderlessDefenders) which fights on
    // without commander skills. Pressed by the side that began it (R-250 (c): theForcesThatPressIt).
    if (aGuardsBattle) {
      const attacker = [...theForcesThatPressIt].sort(_rankForce)[0];
      if (!attacker) throw new TypeError("Cannot read properties of undefined (reading 'player')"); // (a force is here)
      emit(turnContext, {
        type: 'combat',
        fact: {
          kind: "an unfinished battle against a province's defenders resumes",
          provName: prov.name,
          attackersHostName: theSideOfAForce(attacker),
          defendersName: guard
            ? { kind: 'the defenders led by their guard', guardName: guard.name.replace(' (wandering)', '') }
            : { kind: 'a leaderless garrison' },
        },
        audience: { actor: attacker.player, realms: [attacker.player], seen: 'battle' },
        hero: _ctxCharId,
        phase: ph,
        province: prov.id,
      });
      // 2026-10-08 (Toby item 6): pressing on against neutral defenders spends a movement point when
      // one is left, exactly as a carry-on battle against another realm does (below); with none
      // left it is fought anyway.
      {
        const _pool = prov.terrain === 'sea' ? seaMovePoints : movePoints;
        if ((_pool[attacker.id] ?? 0) > 0) _pool[attacker.id] = Math.max(0, (_pool[attacker.id] ?? 0) - 1);
      }
      const atkCopy: HeroInABattle = { ...attacker, armies: [...(asItsGuardReadsIt(attacker.armies) ?? [])] };
      let savedIntel: Army[] | null = null;
      if (guard) {
        savedIntel = prov.neutralDefenders;
        prov.neutralDefenders = [...(asItsGuardReadsIt(guard.armies) ?? [])];
      }
      atkCopy._resumeBattle = true; // already in the province — suppress the "moves into" line
      const battle = combatVsNPC(turnContext, atkCopy, prov, guard ?? null);
      // the resumed fight for a neutral province pays merit like the first one. Credited to the
      // REAL attacker, never `atkCopy` — TM(c) creates the accumulator on whatever object it is
      // handed, so crediting a shallow copy writes the merit somewhere nobody reads.
      creditBattle(turnContext, attacker, null, battle, prov);
      // this character has now had their one battle for the phase. Pin them (STAGE 1b) so a
      // Move/Pursue order later this phase can't march them on to START A SECOND BATTLE — even if
      // this follow-up battle RESOLVED and the province is no longer flagged _battleUnresolved.
      attacker._foughtStalledBattlePhase = ph;
      // The guard can die in THIS re-fight's pre-battle duel — from that moment their troops are
      // a leaderless garrison living on prov.neutralDefenders, not on the corpse.
      const _guardDiedNow = !!guard && !guard.alive;
      if (guard && !_guardDiedNow) {
        guard.armies = [...(asItsGuardReadsIt(prov.neutralDefenders) ?? [])];
        if (savedIntel === null) throw new TypeError('no intel saved before the re-fight'); // (saved where a guard leads)
        prov.neutralDefenders = savedIntel;
      } else if (guard) {
        guard.armies = [];
        guard._isNeutralGuard = false;
      }
      attacker.armies = (asItsGuardReadsIt(attacker.armies) ?? []).filter((a) => atkCopy.armies.includes(a));
      if (atkCopy.location !== attacker.location) {
        attacker.location = atkCopy.location;
        const np = G.world.provinces[attacker.location];
        if (np) attacker.locationName = np.name;
      }
      if (battle.won) markOrcAttackWin(attacker, G, battle); // 2026-09-27 (Toby item 8): war-spoils on the stalled-battle re-fight too
      emitBattle(turnContext, battle, prov, ph, [attacker.player], { actor: attacker.player, charId: _ctxCharId }); // item 5 (NPC/guard defender)
      const liveGuard = !!guard && !_guardDiedNow;
      if (battle.won) {
        // Erode the survivors exactly as the first battle does — flee, demote, or disband.
        const _survPool = liveGuard
          ? (asItsGuardReadsIt(guard.armies) ?? [])
          : (asItsGuardReadsIt(prov.neutralDefenders) ?? []);
        const surv = erodeGuardSurvivors(
          turnContext,
          liveGuard ? guard : null,
          prov,
          _survPool,
          (line) => {
            emit(turnContext, {
              type: 'combat',
              fact: line,
              audience: { actor: attacker.player, realms: [], seen: 'battle' },
              hero: _ctxCharId,
              phase: ph,
              province: prov.id,
            });
          },
          attacker.name,
          battle.theBeatenDefendersHeldAShieldFort,
          battle.theBeatenDefendersAsTheyFought,
        );
        if (liveGuard) guard.armies = surv;
        if (surv.length > 0) {
          prov._battleUnresolved = true;
          prov.neutralDefenders = [...surv];
          prov.npcArmies = surv.length; // keep intel display in sync with survivors
          if (!liveGuard) prov._leaderlessDefenders = true;
          emit(turnContext, {
            type: 'combat',
            fact: liveGuard
              ? {
                  kind: 'a contest for a province is decided',
                  contest: "a stalled battle against a province's defenders",
                  whatBecomesOfTheProvince: 'still held',
                  heldBy: 'its guard',
                  guardName: guard.name.replace(' (wandering)', ''),
                  provName: prov.name,
                }
              : {
                  kind: 'a contest for a province is decided',
                  contest: "a stalled battle against a province's defenders",
                  whatBecomesOfTheProvince: 'still held',
                  heldBy: 'leaderless defenders',
                  leaderlessUnitCount: surv.length,
                  provName: prov.name,
                },
            audience: { actor: attacker.player, realms: [], seen: 'battle' },
            hero: _ctxCharId,
            phase: ph,
            province: prov.id,
          });
        } else {
          if (liveGuard) {
            guard._isNeutralGuard = false;
            guard._justDefeated = true;
            if (!guard.name.includes('(wandering)')) guard.name = guard.name + ' (wandering)';
          }
          setProvinceOwner(turnContext, prov, attacker.player, attacker, ph);
          theContestForAProvinceEndsAsItIsClaimed(turnContext, prov, attacker.player); // KD-018
          prov.neutralDefenders = [];
          prov.npcArmies = 0;
          delete prov._leaderlessDefenders;
          const pl = attacker.player === null ? undefined : G.players[attacker.player];
          if (pl && aHeroOfARealm(attacker)) {
            pl.merits = (pl.merits || 0) + (prov.tax || 0);
            if (!pl.provinces.includes(prov.id)) pl.provinces.push(prov.id);
          }
          if (asItsGuardReadsIt(attacker.alive) !== false) attacker.merits = (attacker.merits || 0) + (prov.tax || 0); // 2026-09-21: no personal merit for a fallen commander
          emit(turnContext, {
            type: 'combat',
            fact: {
              kind: 'a contest for a province is decided',
              contest: "a stalled battle against a province's defenders",
              whatBecomesOfTheProvince: 'claimed',
              theHost: theSideOfAForce(attacker),
              provName: prov.name,
            },
            audience: { actor: attacker.player, realms: [], seen: 'battle' },
            hero: _ctxCharId,
            phase: ph,
            province: prov.id,
          });
        }
      } else {
        if (!liveGuard) prov._leaderlessDefenders = (asItsGuardReadsIt(prov.neutralDefenders) ?? []).length > 0;
        if ((asItsGuardReadsIt(attacker.armies) ?? []).length > 0 && attacker.location === prov.id) {
          // Attacker repelled and still here: try to retreat, else stay pinned and fight again
          const adj = retreatOptions(turnContext, attacker, prov, asItsGuardReadsIt(attacker.armies) ?? []); // 2026-09-23c: the one retreat rule (was own LAND only)
          // 2026-09-27 (Toby item 3): a pinned column with ships tries the naval split first — the
          // fleet sails for friendly water with what it can lift and the rest falls back or holds.
          const _nrLines: AFactNotForOneRealmAlone[] = [];
          const _nrRes = navalSplitRetreat(
            turnContext,
            attacker,
            prov,
            asItsGuardReadsIt(attacker.armies) ?? [],
            _nrLines,
            theSideOfAForce(attacker),
          );
          _nrLines.forEach((l) => {
            emit(turnContext, {
              type: 'combat',
              fact: l,
              audience: { actor: attacker.player, realms: [attacker.player] },
              hero: _ctxCharId,
              phase: ph,
              province: prov.id,
            });
          });
          if (_nrRes) {
            /* handled by the naval split */
          } else if (adj.length > 0) {
            const _fromS = attacker._attackedFrom === undefined ? undefined : G.world.provinces[attacker._attackedFrom];
            const dest =
              _fromS && adj.some((p2) => p2.id === _fromS.id)
                ? _fromS
                : (bestRetreat(turnContext, attacker, adj) ?? adj[0]); // with a choice, the most valuable ground wins
            if (!dest) throw new TypeError("Cannot read properties of undefined (reading 'characters')"); // (adj holds one)
            prov.characters = (asItsGuardReadsIt(prov.characters) ?? []).filter((id) => id !== attacker.id);
            dest.characters = asItsGuardReadsIt(dest.characters) ?? [];
            if (!dest.characters.includes(attacker.id)) dest.characters.push(attacker.id);
            attacker.location = dest.id;
            attacker.locationName = dest.name;
            emit(turnContext, {
              type: 'combat',
              fact: {
                kind: 'a contest for a province is decided',
                contest: "a stalled battle against a province's defenders",
                whatBecomesOfTheProvince: 'the attacker breaks off and retreats',
                theHost: theSideOfAForce(attacker),
                retreatToName: dest.name,
              },
              audience: { actor: attacker.player, realms: [attacker.player] },
              hero: _ctxCharId,
              phase: ph,
              province: dest.id,
            });
          } else {
            prov._battleUnresolved = true;
            {
              const _st = seaTrapLine(theSideOfAForce(attacker), attacker, prov, attacker.armies);
              if (_st)
                emit(turnContext, {
                  type: 'combat',
                  fact: _st,
                  audience: { actor: attacker.player, realms: [attacker.player] },
                  hero: _ctxCharId,
                  phase: ph,
                  province: prov.id,
                });
            }
            emit(turnContext, {
              type: 'combat',
              fact: {
                kind: 'the attacker is pinned in a province with no way out',
                attackersHostName: theSideOfAForce(attacker),
                provName: prov.name,
              },
              audience: { actor: attacker.player, realms: [attacker.player] },
              hero: _ctxCharId,
              phase: ph,
              province: prov.id,
            });
          }
        }
      }
      clearNavalHold(prov); // within-phase marker only — see navalHeldIn
      if (!prov._battleUnresolved) delete prov._battleBegunBy; // the battle is over (R-250 (c))
      return;
    }

    // CASE B — two or more players' forces trapped together (PvP)
    const players = [...new Set(playerForces.map((f) => f.player))];
    if (players.length >= 2) {
      const ranked = [...playerForces].sort(_rankForce);
      // AK [7.6]: the province still belongs to the defender, and only the INVADER can force the
      // next battle — so the attacker is whoever doesn't own the ground, not simply whoever is
      // strongest.
      let defender: Character | null | undefined = ranked.find((f) => f.player === prov.owner),
        attacker: Character | undefined;
      if (defender) {
        const theOwnersForce = defender;
        attacker = ranked.find(
          (f) =>
            f.player !== prov.owner &&
            f.player !== theOwnersForce.player &&
            f.player != null &&
            theOwnersForce.player != null &&
            areEnemies(turnContext, f.player, theOwnersForce.player),
        );
      }
      if (!attacker) {
        // the owner's own forces (if any) are not party to the war — the contest is between two
        // guests on the ground: the strongest force with an enemy present attacks that enemy
        defender = null;
        for (const a of ranked) {
          const d = ranked.find(
            (f) =>
              f.player !== a.player &&
              a.player != null &&
              f.player != null &&
              areEnemies(turnContext, a.player, f.player),
          );
          if (d) {
            attacker = a;
            defender = d;
            break;
          }
        }
      }
      if (!attacker) {
        // no warring pair at all — the old pairing, which lapses just below
        defender = ranked.find((f) => f.player === prov.owner);
        if (defender) {
          const theOwnersForce = defender;
          attacker = ranked.find((f) => f.player !== prov.owner && f.player !== theOwnersForce.player);
        } else {
          const theStrongest = ranked[0];
          if (!theStrongest) throw new TypeError("Cannot read properties of undefined (reading 'player')"); // (two realms here)
          attacker = theStrongest;
          defender = ranked.find((f) => f.player !== theStrongest.player);
        }
      }
      if (!attacker || !defender) return;
      // DIPLOMACY: a contested battle only persists between players still at WAR. If the two sides
      // made peace at the turn boundary (mutual Treat, Enemy→Neutral), the contest lapses and they
      // disengage rather than fighting on. (NPC contests — player==null on a side — are
      // unaffected.)
      if (
        attacker.player != null &&
        defender.player != null &&
        !areEnemies(turnContext, attacker.player, defender.player)
      ) {
        delete prov._battleUnresolved;
        emit(turnContext, {
          type: 'combat',
          fact: {
            kind: 'a contest for a province lapses as the realms are no longer at war',
            provName: prov.name,
            attackersRealmName: G.players[attacker.player]?.name,
            defendersRealmName: G.players[defender.player]?.name,
          },
          audience: { actor: attacker.player, realms: [attacker.player, defender.player], seen: 'battle' },
          hero: _ctxCharId,
          phase: ph,
          province: prov.id,
        });
        return;
      }
      // AK [7.6] once read: "If the attackers still have a movement point for each army, they
      // force another battle next phase; if not, both armies encamp." Item 4 RETIRES the encamp
      // rule outright. Any province reaching here is already flagged _battleUnresolved — a fight
      // that was joined and did NOT end. Encamping stalled it: with the attacker out of movement
      // it simply paused, and because movement pools REFILL at the top of every turn, a single
      // contest could drag across three or more turns. Now the fight grinds on EVERY phase until
      // it resolves — combatVsChar retreats a beaten side to a friendly-adjacent province
      //, and a trapped side
      // is worn down phase by phase within the turn. A movement point is still spent when one is
      // available; a zero-movement carry-on fights regardless.
      const atkSea = prov.terrain === 'sea';
      const atkPool = atkSea ? seaMovePoints : movePoints;
      if ((atkPool[attacker.id] ?? 0) > 0) atkPool[attacker.id] = Math.max(0, (atkPool[attacker.id] ?? 0) - 1);
      emit(turnContext, {
        type: 'combat',
        fact: freshWar
          ? {
              kind: "war comes to a province two realms' hosts share",
              provName: prov.name,
              attackersHostName: theSideOfAForce(attacker),
              attackersRealmTag: theNameOfAPlayersRealm(turnContext, attacker.player),
              defendersHostName: theSideOfAForce(defender),
              defendersRealmTag: theNameOfAPlayersRealm(turnContext, defender.player),
              seasonName: theSeasonOfThePhase(SEASONS, ph),
            }
          : {
              kind: 'an unfinished battle between two hosts resumes',
              provName: prov.name,
              attackersHostName: theSideOfAForce(attacker),
              defendersHostName: theSideOfAForce(defender),
            },
        audience: { actor: attacker.player, realms: [attacker.player, defender.player], seen: 'battle' },
        hero: _ctxCharId,
        phase: ph,
        province: prov.id,
      });
      const atkCopy: HeroInABattle = { ...attacker, armies: [...(asItsGuardReadsIt(attacker.armies) ?? [])] };
      const defCopy: HeroInABattle = { ...defender, armies: [...(asItsGuardReadsIt(defender.armies) ?? [])] };
      atkCopy._attackedFrom = attacker._attackedFrom;
      defCopy._attackedFrom = defender._attackedFrom;
      atkCopy._resumeBattle = true; // already in the province — suppress the "moves into" line
      if (freshWar) atkCopy._openingClash = true; // a war front's first clash is not a carry-on round
      const battle = combatVsChar(turnContext, atkCopy, defCopy, prov);
      creditBattle(turnContext, attacker, defender, battle, prov);
      // both sides have now had their battle for the phase — pin them (STAGE 1b) so neither can
      // march on to start a second battle later this phase, even if this one resolved.
      attacker._foughtStalledBattlePhase = ph;
      defender._foughtStalledBattlePhase = ph;
      attacker.armies = (asItsGuardReadsIt(attacker.armies) ?? []).filter((a) => atkCopy.armies.includes(a));
      defender.armies = (asItsGuardReadsIt(defender.armies) ?? []).filter((a) => defCopy.armies.includes(a));
      // combatVsChar moves the retreating COPY and updates prov.characters via the shared id;
      // sync the real characters' locations from the copies.
      if (atkCopy.location !== attacker.location) {
        attacker.location = atkCopy.location;
        const np = G.world.provinces[attacker.location];
        if (np) attacker.locationName = np.name;
      }
      if (defCopy.location !== defender.location) {
        defender.location = defCopy.location;
        const np = G.world.provinces[defender.location];
        if (np) defender.locationName = np.name;
      }
      emitBattle(turnContext, battle, prov, ph, [attacker.player, defender.player], {
        actor: attacker.player,
        charId: _ctxCharId,
        charIds: [attacker.id, defender.id],
      }); // item 5; 2026-09-09 item 1: both sections
      const winner = battle.won ? attacker : defender;
      const enemyStillHere = (asItsGuardReadsIt(G.characters) ?? []).some(
        (ch) =>
          ch.alive &&
          ch.location === prov.id &&
          (asItsGuardReadsIt(ch.armies) ?? []).length > 0 &&
          ch.player !== winner.player,
      );
      // 2026-09-27 (Toby): hulls the beaten side left ashore hold the ground too — the winner does
      // not take a province their ships are still sitting in (see navalHeldIn).
      const _navalBlockSB = navalHeldIn(prov, winner.player);
      if (!enemyStillHere && _navalBlockSB.length > 0) {
        prov._battleUnresolved = true;
        emit(turnContext, {
          type: 'combat',
          fact: navalHoldLine(
            turnContext,
            prov,
            _navalBlockSB,
            ((winner.player === null ? undefined : G.players[winner.player])?.name ?? '') || theSideOfAForce(winner),
          ),
          audience: { actor: winner.player, realms: [], seen: 'battle' },
          hero: _ctxCharId,
          phase: ph,
          province: prov.id,
        });
      } else if (
        !enemyStillHere &&
        prov.owner != null &&
        prov.owner !== winner.player &&
        aHostLeftAloneThereMayTakeTheProvince(turnContext, winner.player, prov) &&
        (asItsGuardReadsIt(prov.garrisonArmies) ?? []).some(
          (a: ArmyInABattle & { readonly _navalHold?: number | null }) =>
            !a._died && !a._disbanded && a._navalHold == null,
        )
      ) {
        // KD-558: an enemy realm's province whose own garrison still stands is not the winner's yet, as after a chase
        // battle (advancePursuit). It stays contested: the next phase's sweep finds him alone there, and he storms the
        // garrison as any lone host on an enemy's ground must (below).
        prov._battleUnresolved = true;
        emit(turnContext, {
          type: 'combat',
          fact: {
            kind: 'a contest for a province is decided',
            contest: 'a stalled battle between two hosts',
            whatBecomesOfTheProvince: 'still held',
            heldBy: 'its garrison',
            theHost: theSideOfAForce(winner),
            provName: prov.name,
            atSea: prov.terrain === 'sea',
          },
          audience: { actor: winner.player, realms: [], seen: 'battle' },
          hero: _ctxCharId,
          phase: ph,
          province: prov.id,
        });
      } else if (
        !enemyStillHere &&
        prov.owner !== winner.player &&
        aHostLeftAloneThereMayTakeTheProvince(turnContext, winner.player, prov)
      ) {
        G.players.forEach((p, pi) => {
          if (pi !== winner.player) {
            const i = p.provinces.indexOf(prov.id);
            if (i > -1) p.provinces.splice(i, 1);
          }
        });
        setProvinceOwner(turnContext, prov, winner.player, winner, ph);
        const wp = winner.player === null ? undefined : G.players[winner.player];
        if (wp && !wp.provinces.includes(prov.id)) wp.provinces.push(prov.id);
        emit(turnContext, {
          type: 'combat',
          fact: {
            kind: 'a contest for a province is decided',
            contest: 'a stalled battle between two hosts',
            whatBecomesOfTheProvince: 'secured by the winner',
            theHost: theSideOfAForce(winner),
            provName: prov.name,
          },
          audience: { actor: winner.player, realms: [], seen: 'battle' },
          hero: _ctxCharId,
          phase: ph,
          province: prov.id,
        });
      }
      // Safety net: the flag was cleared at the top of this function and combatVsChar only re-sets
      // it for its own stalemate cases (dug in / trapped). If two players' armed forces are STILL
      // standing in this province after the re-fight, the province is by definition still
      // contested — re-flag it so the battle resumes next phase (including phase 0 of next turn)
      // instead of the contest silently lapsing.
      const _sidesLeft = new Set(
        (asItsGuardReadsIt(G.characters) ?? [])
          .filter(
            (ch) =>
              (ch.alive || ch._leaderlessHost) &&
              ch.location === prov.id &&
              (asItsGuardReadsIt(ch.armies) ?? []).length > 0 &&
              ch.player !== null,
          )
          .map((ch) => ch.player),
      );
      if (_sidesLeft.size >= 2) prov._battleUnresolved = true;
      clearNavalHold(prov); // within-phase marker only — see navalHeldIn
      return;
    }

    // Only one player's force remains (the other broke away or was destroyed) — secure it
    const lone = playerForces[0];
    if (!lone) throw new TypeError("Cannot read properties of undefined (reading 'player')"); // (a force is here)
    // a lone survivor may only take ground from an ENEMY (or no one): an ally's or a neutral
    // realm's province is not his to seize, and an enemy's standing garrison must still be beaten
    if (!aHostLeftAloneThereMayTakeTheProvince(turnContext, lone.player, prov)) return;
    if (
      prov.owner != null &&
      prov.owner !== lone.player &&
      !guard &&
      (asItsGuardReadsIt(prov.garrisonArmies) ?? []).length > 0 &&
      lone.alive
    ) {
      resolveUnitGainInProvince(turnContext, lone, prov, ph);
      turnContext._logCtx = { charId: _ctxCharId, phase: ph };
      return;
    }
    if (prov.owner !== lone.player && !guard) {
      G.players.forEach((p, pi) => {
        if (pi !== lone.player) {
          const i = p.provinces.indexOf(prov.id);
          if (i > -1) p.provinces.splice(i, 1);
        }
      });
      setProvinceOwner(turnContext, prov, lone.player, lone, ph);
      prov.neutralDefenders = [];
      prov.npcArmies = 0;
      const lp = lone.player === null ? undefined : G.players[lone.player];
      if (lp && !lp.provinces.includes(prov.id)) lp.provinces.push(prov.id);
      emit(turnContext, {
        type: 'combat',
        fact: {
          kind: 'a contest for a province is decided',
          contest: 'a stalled battle between two hosts',
          whatBecomesOfTheProvince: 'secured unopposed',
          theHost: theSideOfAForce(lone),
          provName: prov.name,
        },
        audience: { actor: lone.player, realms: [], seen: 'battle' },
        hero: _ctxCharId,
        phase: ph,
        province: prov.id,
      });
    }
  });
}
