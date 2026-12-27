import { theAlignmentARealmReadsAs } from '../rules-on-plain-values/the-alignment-a-realm-reads-as-its-own-or-the-one-a-realm-of-none-reads-as.ts';
import { theTacticalADefendingHostsCommanderCountsByNight } from './a-battle-fought-by-night.ts';
import { KC_A_COMMANDERS_TACTICAL_AND_NAVAL_IN_A_BATTLE } from '../../content/kingdoms-call-data.ts';
import { battleFrontWidth, battleLineTotal } from './lines.ts';
import { tacMulted } from '../units/movement.ts';
import {
  FLYING_TYPES,
  SEA_TYPES,
} from '../rules-on-plain-values/units-that-fly-sail-or-can-be-carried-through-the-air.ts';
import { syncMaxHp } from '../heroes/skills-and-hp.ts';
import { _KC_LOOT_GAINED } from '../personal-combat/helpers.ts';
import { doARealmsDiscoveriesWeightTheLinesBehindTheFront } from '../rules/the-registry-of-discovery-effects.ts';
import { charMinor } from '../titles/title-holders-and-battle-merit.ts';
import { theLevelsAHerosTitlesAddToHisTacticalInABattle } from '../rules/the-registry-of-the-minor-titles-perks.ts';
import { effStat, hasAHeroGoneToGroundAfterFleeing } from '../heroes/effective-skills-and-hidden-heroes.ts';
import {
  armStr,
  provIsCoastal,
  theBonusACommandersTacticalGivesHisHost,
  theLevelACommanderFightsWithOnceACurseHasTakenEffect,
} from './terrain-and-unit-strength.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import type { ArmyInABattle, HeroInABattle } from '../army-tables.ts';
import type { Character, Item, Province } from '../../schemas/saved-game-state.ts';
import type { TurnContext } from '../turn/context.ts';
import type { NarrativeLine } from '../turn/events-and-their-audiences.ts';
import { normaliseEquipment } from '../rules-on-plain-values/the-items-a-hero-wears-each-slots-room-and-what-an-equip-items-order-puts-on.ts';

/** A hero as realCharOf finds his live self: a battle's copy, or the real record (his id guarded as if missing). */
interface AHeroAsHisLiveSelfIsFound {
  readonly id?: Character['id'] | string | null | undefined;
}

// ── THE BEST COMMANDER ────
// Which of a realm's heroes leads a pooled host (commandScore, pickBattleCommander), the hand-over of command and its
// line, and a host's total strength (armyTotalStr). Each takes the turn's context first (src/engine/turn/context.ts),
// but commandHandoverLine, which reads none.
// ── BEST COMMANDER TAKES THE FIELD ────
// When two or more of a realm's characters pool their armies into ONE battle — an attacker joined
// by unified contingents, or a defender reinforced by everyone standing in the province — the
// combined host is led by whichever of them gets the MOST out of it, not by whoever happened to
// give the order or happened to sit earliest in G.characters. Strict best score wins: the
// veterans recognise the better general and fall in behind him.
//
// commandScore is the engine's own arithmetic, not a proxy: every pooled unit is run through
// armStr under that candidate (so Druid shortfall, same-race leading, alignment and item army
// bonuses, terrain and the sea penalty all count), then multiplied by that candidate's Tactical
// on land units and Naval on hulls exactly as the battle will, then folded through the terrain
// battle lines
// (sd09 Flanking Doctrine included). Curses, Psychic Blast negation and the Strategist minor title
// are honoured because they are read the same way the battle reads them.
export function commandScore(
  turnContext: TurnContext,
  cand: HeroInABattle | null | undefined,
  pooled: readonly (ArmyInABattle | null | undefined)[] | null | undefined,
  prov: Province | null | undefined,
  isAttacker: boolean | null | undefined,
) {
  const { G } = turnContext;
  if (!cand || !pooled?.length) return 0;
  const align = theAlignmentARealmReadsAs(cand.player != null ? (G.players[cand.player]?.alignment ?? '') : '');
  const terrain = (prov?.terrain ?? '') || 'plain';
  const hisTactical =
    effStat(turnContext, cand, 'tactical', 'in a battle') +
    theLevelsAHerosTitlesAddToHisTacticalInABattle((title) => charMinor(turnContext, cand, title));
  // defending against a Night Attack, a commander's Tactical counts half (R-314)
  const tact = theLevelACommanderFightsWithOnceACurseHasTakenEffect(
    cand,
    'tactical',
    cand._tacticalNegated
      ? 0
      : isAttacker === true
        ? hisTactical
        : theTacticalADefendingHostsCommanderCountsByNight(turnContext, cand, prov, hisTactical),
  );
  const tacB = terrain === 'sea' ? 1 : tacMulted(theBonusACommandersTacticalGivesHisHost(tact, true), cand);
  const nav = theLevelACommanderFightsWithOnceACurseHasTakenEffect(cand, 'naval', effStat(turnContext, cand, 'naval'));
  const navB =
    1 + nav * KC_A_COMMANDERS_TACTICAL_AND_NAVAL_IN_A_BATTLE.theRiseEachLevelOfNavalGivesHisFleetsAndSeaBeasts;
  const _coast = provIsCoastal(G, prov);
  const rows = pooled
    .filter((a): a is ArmyInABattle => Boolean(a))
    .map((a) => {
      // armStr throws nothing of its own: a fault inside it reaches the caller, not a quiet base strength
      const base = armStr(turnContext, a, cand, align, terrain, {
        force: pooled,
        enemyForce: [],
        isAttacker: !!isAttacker,
        coastal: _coast,
      });
      const fly = FLYING_TYPES.has(a.type),
        sea = SEA_TYPES.has(a.type);
      return { a, base: base * (sea ? navB : tacB), fly, sea }; // flyers take Tactical (2026-09-23c); `a` so the grid can place by type
    });
  return battleLineTotal(
    rows,
    battleFrontWidth(terrain),
    cand.player != null && doARealmsDiscoveriesWeightTheLinesBehindTheFront(G.players[cand.player]),
    { terrain, tac: tact },
  );
}
// Choose the leader of a pooled force. `deflt` is whoever would have led before (the mover, or
// the standing defender); `joiners` are the characters whose troops are folding in. Returns the
// winner plus the rest, and whether command actually changed hands (for the narrative line).
export function pickBattleCommander(
  turnContext: TurnContext,
  deflt: HeroInABattle | null | undefined,
  joiners: readonly (HeroInABattle | null | undefined)[] | null | undefined,
  pooled: readonly (ArmyInABattle | null | undefined)[] | null | undefined,
  prov: Province | null | undefined,
  isAttacker: boolean | null | undefined,
) {
  const cands = [deflt, ...(joiners ?? [])].filter(
    (x): x is HeroInABattle => Boolean(x && asItsGuardReadsIt(x.alive) !== false), // a copy may hold none
  );
  if (cands.length <= 1) return { leader: deflt, others: (joiners ?? []).slice(), changed: false };
  // a hero gone to ground after fleeing a fight this turn (R-533) commands no host: any other takes it before him
  const hides = (x: HeroInABattle | null | undefined) => hasAHeroGoneToGroundAfterFleeing(turnContext, x);
  let best = deflt,
    bestS = hides(deflt) ? -Infinity : commandScore(turnContext, deflt, pooled, prov, isAttacker);
  cands.forEach((x) => {
    if (x === deflt || hides(x)) return;
    const sc = commandScore(turnContext, x, pooled, prov, isAttacker);
    if (sc > bestS) {
      bestS = sc;
      best = x;
    }
  });
  return { leader: best, others: cands.filter((x) => x !== best), changed: best !== deflt };
}
// Battles run on shallow copies; this returns the LIVE character behind one (or the object itself
// if it is already the real thing, as in the resumed-battle and hunt paths). The one function for it: the flee
// spoils (duelFleeItemDrop) and the pre-battle duel (preBattleDuel) ask it too. A hero handed in comes back a hero;
// none comes back none.
export function realCharOf<AHero extends AHeroAsHisLiveSelfIsFound>(
  turnContext: TurnContext,
  x: AHero,
): AHero | Character;
export function realCharOf<AHero extends AHeroAsHisLiveSelfIsFound>(
  turnContext: TurnContext,
  x: AHero | null | undefined,
): AHero | Character | null | undefined;
export function realCharOf<AHero extends AHeroAsHisLiveSelfIsFound>(
  turnContext: TurnContext,
  x: AHero | null | undefined,
): AHero | Character | null | undefined {
  const { G } = turnContext;
  if (!x || x.id == null) return x;
  // the world's heroes, read as the guard reads them (a gap among them)
  const theHeroes: readonly (Character | null | undefined)[] = asItsGuardReadsIt(G.characters) ?? [];
  return theHeroes.find((y) => y && y.id === x.id) ?? x;
}
// Move a real character to a province, keeping both provinces' character lists straight. Used
// when a pooled host falls back together after a lost battle.
export function relocateChar(
  turnContext: TurnContext,
  ch: Character | null | undefined,
  provId: number | null | undefined,
) {
  const { G } = turnContext;
  if (!ch || provId == null || ch.location === provId) return;
  const from = G.world.provinces[ch.location],
    to = G.world.provinces[provId];
  if (from && Array.isArray(from.characters)) from.characters = from.characters.filter((id) => id !== ch.id);
  if (to) {
    to.characters = asItsGuardReadsIt(to.characters) ?? [];
    if (!to.characters.includes(ch.id)) to.characters.push(ch.id);
    ch.location = to.id;
    ch.locationName = to.name;
  }
}
// Battles are fought on shallow COPIES of the commander ({...leader, armies:[pooled]}). Write it
// all back onto the real character. `armies` and `location` are excluded: the pooled army list is
// split back to its owners by the caller, and the fall-back is applied to the whole party by
// relocateChar.
export function syncLeaderCopy(
  turnContext: TurnContext,
  real: HeroInABattle | null | undefined,
  copy: HeroInABattle | null | undefined,
) {
  const { G } = turnContext;
  if (!real || !copy || real === copy) return;
  Object.keys(copy).forEach((k) => {
    if (k === 'armies' || k === 'location' || k === 'locationName' || k === '_reinforcedBy') return;
    // 2026-09-17 belt-and-braces: hpEarned only ever RISES. A copy made before the fight carries
    // a stale snapshot, so a blind write-back could roll a hardening won during the fight back
    // off the real character. Take the larger of the two and the rollback becomes impossible,
    // whatever future code path forgets to mirror it.
    if (k === 'hpEarned') {
      real.hpEarned = Math.max((real.hpEarned ?? 0) || 0, (copy.hpEarned ?? 0) || 0);
      return;
    }
    // 2026-09-23c: the copy's item list is authoritative (items spent in the fight) EXCEPT for loot
    // handed to the real character during the fight (handleHeroDeath), which the copy may not hold.
    if (k === 'items') {
      const _cp = Array.isArray(copy.items) ? copy.items : [];
      // his items, read as the guard reads them (a gap among them)
      const hisItems: readonly (Item | null | undefined)[] = Array.isArray(real.items) ? real.items : [];
      const _loot = hisItems.filter((it): it is Item => Boolean(it && _KC_LOOT_GAINED.has(it) && !_cp.includes(it)));
      real.items = _loot.length ? _cp.concat(_loot) : _cp;
      normaliseEquipment(real); // his items changed: put in order
      return;
    }
    const theCopysValue: unknown = Reflect.get(copy, k);
    Object.assign(real, { [k]: theCopysValue }); // as `real[k] = copy[k]` writes it, by any key
  });
  syncMaxHp(real, G.players); // keep maxHp in step with whatever the write-back landed on
}
// The line the Chronicle prints when command changes hands.
export function commandHandoverLine(
  leader: { readonly name: string },
  deflt: { readonly name: string },
  provName: string,
): Extract<NarrativeLine, { kind: 'the most seasoned captain takes command of the combined host' }> {
  return {
    kind: 'the most seasoned captain takes command of the combined host',
    leaderName: leader.name,
    provName,
    previousCommanderName: deflt.name,
  };
}

export function armyTotalStr(turnContext: TurnContext, ch: HeroInABattle, prov: Province) {
  const { G } = turnContext;
  return (asItsGuardReadsIt(ch.armies) ?? []).reduce(
    (s, a) =>
      s +
      armStr(
        turnContext,
        a,
        ch,
        (ch.player === null ? undefined : G.players[ch.player])?.alignment,
        prov.terrain,
        undefined,
      ),
    0,
  );
}
