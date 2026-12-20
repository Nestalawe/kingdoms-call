import { isAHeroHeldCaptive } from '../rules-on-plain-values/ransom-who-may-be-taken-captive-and-the-province-nearest-a-realms-home.ts';
import { COMBAT_ONLY_TACTICS } from '../army-tables.ts';
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { _escapesTheEnd, _garrethEscapeLine } from '../names.ts';
import { d100, rng } from '../dice-and-army-names.ts';
import { dispFloor } from '../rules-on-plain-values/a-number-shown-to-a-player-rounded-down.ts';
import { markProvinceCombat } from '../world/the-mark-a-personal-combat-leaves-on-its-province-this-turn.ts';
import { theNameOfAPlayersRealm } from '../turn/log-line-helpers.ts';
import {
  emit,
  emitNarrLine,
  notifyTarget,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from '../turn/events-and-their-audiences.ts';
import { doesARealmsAlignmentLetItsHeroAlwaysCatchHisQuarry } from '../rules/the-registry-of-alignment-abilities.ts';
import {
  areEnemies,
  doesTheRealmCrusadeAgainst,
  relationBetween,
  setProvinceOwner,
  theNeutralRealmWhoseHostStandsInTheWay,
} from '../realms/relations-and-captures.ts';
import { aColumnIsTurnedBackAtANeutralRealmsBorder } from '../rules-on-plain-values/where-a-column-may-step-the-ground-a-neutral-realms-border-and-ships-over-land.ts';
import { creditBattle } from '../titles/title-holders-and-battle-merit.ts';
import {
  effStat,
  isHiddenByInvisibilityFrom,
  isHiddenChar,
  theOddsShownAsALineTellsIt,
  theStatShownAsALineTellsIt,
} from './effective-skills-and-hidden-heroes.ts';
import { clearNavalHold, navalHeldIn, navalHoldLine } from '../units/sea-lift-stranding-and-retreats.ts';
import {
  SKILLGAIN_COMMON,
  SKILLGAIN_STD,
  awardKillXP,
  rollNavalVoyage,
  trySkillGain,
} from './experience-skill-rises-and-earned-hp.ts';
import { emitBattle } from '../battle/battle-report-lines-and-force-markers.ts';
import { ensureEncounterPlan } from '../personal-combat/speed-encounter-plans-and-combatants.ts';
import { resolveCharVsChar } from '../personal-combat/duels-and-character-encounters.ts';
import { aHeroWhoFledAFightWithAnotherHeroRunsNextDoor } from './a-hero-who-flees-a-fight-with-another-hero-runs-next-door.ts';
import { reportHeroFall } from './hero-death-and-leaderless-hosts.ts';
import { combatVsChar } from '../battle/battles-between-heroes.ts';
import { normaliseAction } from '../rules-on-plain-values/the-kind-of-order-each-name-of-an-order-reads-as.ts';
import { stepToward } from '../world/routes-and-distances.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import type { ArmyInABattle } from '../army-tables.ts';
import type { Character, Province } from '../../schemas/saved-game-state.ts';
import type { TurnContext, TurnOrder } from '../turn/context.ts';

/** A unit of a province's garrison as the chase's claim reads it: the realm whose hulls a naval retreat left ashore
 *  there (the sea lift's mark), or none. */
type AGarrisonUnitAsTheClaimReadsIt = ArmyInABattle & { readonly _navalHold?: number | null };
/** Whether a hero lives, read again after the battle since the test that narrowed it (a battle may slay him): the
 *  compiler keeps a test's narrowing across a call. */
function whetherTheQuarryLivesNow(hero: Pick<Character, 'alive'>): boolean {
  return hero.alive;
}
/** Whether a province's battle is unresolved, read again after the battle since the test that narrowed it (a battle
 *  may leave it so): the compiler keeps a test's narrowing across a call. */
function whetherItsBattleIsUnresolvedNow(prov: Pick<Province, '_battleUnresolved'>): boolean | undefined {
  return prov._battleUnresolved;
}
/** The heroes' orders for the turn as the chase reads them while the turn runs (the saved state holds them cleared,
 *  as nulls): by hero (or none), then by phase (or none). */
type TheTurnsOrdersAsTheChaseReadsThem = Readonly<Partial<Record<string, readonly (TurnOrder | null | undefined)[]>>>;

// ── PURSUITS AND THE CATCH ROLL (plan P1-08i3: lifted out of resolveTurn) ────
// A hero on a Pursue or Encounter Character order chases his quarry from province to province for the rest of the
// turn (advancePursuit, called from processOrder and the phase loop), rolls to corner him once they stand together
// (pursuitCatchChance), and fights or meets him when he does; endPursuit ends the chase. An unarmed challenger
// reaching an armed quarry slips past the sentries on the ENC_BREAK_RANKS_* chance. pursuitCatchChance and
// advancePursuit take the turn's context first (src/engine/turn/context.ts); endPursuit takes none. Every line the
// chase writes is a fact (plan P1-12d12): a chase's kinds (heroes/the-facts-a-chases-lines-record.ts); the prose writes
// the words.
// Encounter Character: an UNARMED challenger reaching an ARMED quarry (see advancePursuit).
export const ENC_BREAK_RANKS_BASE = 60,
  ENC_BREAK_RANKS_PER_UNIT = 8,
  ENC_BREAK_RANKS_SPY = 5,
  ENC_BREAK_RANKS_TAC = 5,
  ENC_BREAK_RANKS_MIN = 5,
  ENC_BREAK_RANKS_MAX = 95;

// ── PURSUE (AK [3.16]) ────
// "A character can be ordered to chase after another character for the rest of the turn… he will
// keep moving from province to province until he arrives in the province occupied by the
// targeted character." Chance of running the quarry down comes from the Spy Table: doubled if
// the quarry leads an army (a column is easy to follow), divided by the distance between them,
// and automatic if the quarry belongs to the pursuer's own realm.
// the old AK Spy-table (50/100/150/200/250%) is retired. The catch roll is now a Spy CONTEST: 70%
// base (50% until 2026-10-13, Toby item 11), +5% per Spy level of the pursuer, −5% per Spy level of the quarry. (2026-09-24, Toby: the
// old doubling when the quarry leads an army is gone — leading troops no longer makes a character
// twice as easy to corner.) The roll is only ever made once the two
// stand in the same province (advancePursuit), so the old divide-by-distance was dead code.
// Clamped 5–100. A friendly quarry is always caught (a rendezvous, not a hunt), and so is one the Hounds of God hunt.
export function pursuitCatchChance(turnContext: Pick<TurnContext, 'G'>, c: Character, quarry: Character): number {
  if (quarry.player != null && quarry.player === c.player) return 100;
  if (theHoundsOfGodRunHimDown(turnContext, c, quarry)) return 100; // B-09e (R-300): the roll is still drawn
  const spy = effStat(turnContext, c, 'spy'),
    qSpy = effStat(turnContext, quarry, 'spy');
  const pct = 70 + 5 * spy - 5 * qSpy; // 2026-09-24: no ×2 for a quarry leading an army · 2026-10-13 (item 11): base 70%
  return Math.max(5, Math.min(100, dispFloor(pct)));
}

/** The Hounds of God (B-09e, R-299, R-300): whether `c`, by the alignment of the realm he serves, always catches
 *  `quarry`, a hero of a realm his realm crusades against (the catch can't fail, and the quarry's Vanish doesn't stop
 *  him; the alignment abilities' registry). */
export function theHoundsOfGodRunHimDown(
  turnContext: Pick<TurnContext, 'G'>,
  c: Pick<Character, 'player'>,
  quarry: Pick<Character, 'player'>,
): boolean {
  return doesARealmsAlignmentLetItsHeroAlwaysCatchHisQuarry(
    c.player == null ? null : turnContext.G.players[c.player]?.alignment,
    { isTheQuarrysRealmOneHisRealmCrusadesAgainst: doesTheRealmCrusadeAgainst(turnContext, c.player, quarry.player) },
  );
}

export function endPursuit(c: Pick<Character, '_pursuit'>): void {
  if (c._pursuit) c._pursuit.active = false;
}

export function advancePursuit(turnContext: TurnContext, c: Character, ph: number): void {
  const { G } = turnContext;
  const p = c._pursuit;
  const quarry = p?.active
    ? (asItsGuardReadsIt(G.characters) ?? []).find((x: Character | null | undefined) => x?.id === p.targetId)
    : undefined;
  // a quarry the Hounds of God run down after his Vanish has lost it in full for this chase's step and the fight that
  // follows: he can be slain as any other quarry (R-434). His Vanish holds again once the step is done, for the rest of
  // the turn (only that fight overrules it).
  const theTurnHeVanished = quarry?._vanishTurn;
  if (
    quarry &&
    theTurnHeVanished === G.turn &&
    quarry.player !== c.player &&
    theHoundsOfGodRunHimDown(turnContext, c, quarry)
  ) {
    delete quarry._vanishTurn;
    try {
      theChaseGoesOnAStep(turnContext, c, ph, true);
    } finally {
      quarry._vanishTurn = theTurnHeVanished;
    }
    return;
  }
  theChaseGoesOnAStep(turnContext, c, ph, false);
}

/** A step of the chase (advancePursuit): `theHoundsTookHisVanish` when the Hounds of God run down a quarry who
 *  Vanished this turn, whose Vanish advancePursuit has lifted for the step (R-434). */
function theChaseGoesOnAStep(
  turnContext: TurnContext,
  c: Character,
  ph: number,
  theHoundsTookHisVanish: boolean,
): void {
  const { G, fieldBattlePhase, seaMovePoints, movePoints } = turnContext;
  const p = c._pursuit;
  if (!p?.active) return;
  const quarry = (asItsGuardReadsIt(G.characters) ?? []).find(
    (x: Character | null | undefined) => x?.id === p.targetId,
  );
  const here = G.world.provinces[c.location];
  // R-119: a quarry whose Invisibility holds is beyond catching too, and the line names no one
  // (a quarry taken captive meanwhile can't be hunted either: Ransom, B-09l item 4)
  if (
    !quarry ||
    !quarry.alive ||
    isHiddenByInvisibilityFrom(turnContext, quarry, c.player) ||
    isAHeroHeldCaptive(quarry)
  ) {
    emit(turnContext, {
      type: 'move',
      fact: { kind: "a chaser's quarry is beyond catching", heroName: c.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: here ? here.id : null,
    });
    endPursuit(c);
    return;
  }
  // the old arms-matching rule (which ended a chase the moment one side was armed and the other
  // was not) is retired — an Encounter can now run down a quarry whoever is travelling light. How
  // the meeting resolves depends on arms at the moment of the catch (below): both leading columns
  // fight a battle; otherwise it is a personal duel, and a quarry still at the head of a column
  // refuses to break ranks for it.
  const meArmed = (asItsGuardReadsIt(c.armies) ?? []).length > 0,
    themArmed = (asItsGuardReadsIt(quarry.armies) ?? []).length > 0;
  if (isHiddenChar(turnContext, quarry) && quarry.player !== c.player) {
    emit(turnContext, {
      type: 'move',
      fact: {
        kind: 'a chaser loses the trail of a quarry who leaves no track',
        heroName: c.name,
        quarryName: quarry.name,
        provinceName: here ? here.name : null,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: here ? here.id : null,
    });
    endPursuit(c);
    return;
  }
  // THIEF L9 Vanish: a Vanished character cannot be run down NOR brought to an Encounter — the
  // chase simply ends, wherever in it we are; but not before the Hounds of God (B-09e, R-300).
  if (
    quarry._vanishTurn === G.turn &&
    quarry.player !== c.player &&
    !theHoundsOfGodRunHimDown(turnContext, c, quarry)
  ) {
    emit(turnContext, {
      type: 'move',
      fact: { kind: "a chaser's quarry vanishes into the shadows", heroName: c.name, quarryName: quarry.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: here ? here.id : null,
    });
    endPursuit(c);
    return;
  }
  // 2026-09-29 (Toby): ONE BATTLE PER PHASE applies to a chase already under way. Stage 1b only
  // cancels a Pursue/Encounter ORDER given this phase; a pursuit set in an EARLIER phase runs here
  // and bypassed that check, so a pursuer who had just fought the resumed battle for a province at
  // the top of the phase could "run his quarry to ground" and fight a second battle in the same
  // phase. An army-leading pursuer who has already fought this phase, or who is still locked in an
  // unresolved battle where he stands, holds the chase over to the next phase (it stays live).
  // 2026-10-08 (Toby item 7): …or who has fought ANY battle this phase. A chaser whose quarry turned
  // and attacked him first (the quarry acts before his hunter) had defended a province, won, and
  // then rode straight after the beaten foe into a second battle in the same phase.
  if (meArmed && (c._foughtStalledBattlePhase === ph || fieldBattlePhase[c.id] === ph || here?._battleUnresolved)) {
    emit(turnContext, {
      type: 'move',
      fact: {
        kind: 'a chaser with a battle on his hands holds the chase over',
        heroName: c.name,
        provinceName: here ? here.name : null,
        quarryName: quarry.name,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: here ? here.id : null,
    });
    return;
  }

  // Not yet co-located: close one province along a legal route.
  if (c.location !== quarry.location) {
    const usingSea = G.world.provinces[c.location]?.terrain === 'sea';
    const pool = usingSea ? seaMovePoints : movePoints;
    if ((pool[c.id] ?? 0) <= 0 && (movePoints[c.id] ?? 0) <= 0 && (seaMovePoints[c.id] ?? 0) <= 0) {
      emit(turnContext, {
        type: 'move',
        fact: { kind: "a chaser's horses can go no further this year", heroName: c.name, quarryName: quarry.name },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: here ? here.id : null,
      });
      endPursuit(c);
      return;
    }
    const step = stepToward(turnContext, c, quarry.location);
    if (!step) {
      emit(turnContext, {
        type: 'move',
        fact: { kind: 'a chaser finds no road closer to his quarry', heroName: c.name, quarryName: quarry.name },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: here ? here.id : null,
      });
      endPursuit(c);
      return;
    }
    // A chaser who leads companies is turned back as a march is, spending no move, and the chase ends: at the border of
    // a realm his own is merely neutral with, and from a province where such a realm's host stands, unless it is his
    // own realm's ground or an ally's (R-250). Alone he rides on.
    const theCompaniesHeLeads = (asItsGuardReadsIt(c.armies) ?? []).length;
    const theNeutralHostsRealm = theNeutralRealmWhoseHostStandsInTheWay(turnContext, c.player, step);
    const theRealmsName = (pi: number | null) => (pi == null ? '' : (G.players[pi]?.name ?? ''));
    if (
      step.owner != null &&
      aColumnIsTurnedBackAtANeutralRealmsBorder(
        c.player,
        step.owner,
        theCompaniesHeLeads,
        relationBetween(turnContext, c.player, step.owner),
      )
    ) {
      emit(turnContext, {
        type: 'move',
        fact: {
          kind: "a column is turned back at a neutral realm's border",
          heroName: c.name,
          provinceName: step.name,
          realmName: theRealmsName(c.player),
          otherRealmName: theRealmsName(step.owner) || null,
        },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: step.id,
      });
      endPursuit(c);
      return;
    }
    if (theNeutralHostsRealm != null && theCompaniesHeLeads > 0) {
      emit(turnContext, {
        type: 'move',
        fact: {
          kind: "a column is turned back where a neutral realm's host stands",
          heroName: c.name,
          provinceName: step.name,
          realmName: theRealmsName(c.player),
          otherRealmName: theRealmsName(theNeutralHostsRealm) || null,
        },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: step.id,
      });
      endPursuit(c);
      return;
    }
    const toSea = step.terrain === 'sea';
    if (toSea) {
      if ((seaMovePoints[c.id] ?? 0) <= 0) {
        emit(turnContext, {
          type: 'move',
          fact: {
            kind: 'a chaser has no ships left to follow his quarry to sea',
            heroName: c.name,
            quarryName: quarry.name,
          },
          audience: { actor: c.player, realms: [c.player] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: here ? here.id : null,
        });
        endPursuit(c);
        return;
      }
      seaMovePoints[c.id] = Number(seaMovePoints[c.id]) - 1;
    } else {
      if ((movePoints[c.id] ?? 0) <= 0) {
        emit(turnContext, {
          type: 'move',
          fact: { kind: "a chaser's column is spent", heroName: c.name, quarryName: quarry.name },
          audience: { actor: c.player, realms: [c.player] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: here ? here.id : null,
        });
        endPursuit(c);
        return;
      }
      movePoints[c.id] = Number(movePoints[c.id]) - 1;
    }
    if (here) here.characters = (asItsGuardReadsIt(here.characters) ?? []).filter((id) => id !== c.id);
    step.characters = asItsGuardReadsIt(step.characters) ?? [];
    if (!step.characters.includes(c.id)) step.characters.push(c.id);
    c.location = step.id;
    c.locationName = step.name;
    step.visitedBy = asItsGuardReadsIt(step.visitedBy) ?? [];
    const theRealmsThatVisited: (number | null)[] = step.visitedBy; // the chaser's realm, as his type allows none
    if (!theRealmsThatVisited.includes(c.player)) theRealmsThatVisited.push(c.player);
    if ((asItsGuardReadsIt(c.armies) ?? []).length > 0 && !toSea)
      trySkillGain(turnContext, c, 'march', SKILLGAIN_COMMON);
    if (toSea) rollNavalVoyage(turnContext, c, SKILLGAIN_COMMON); // a voyage trains Naval only for a hero leading ships (batch item 9)
    trySkillGain(turnContext, c, 'spy', SKILLGAIN_STD); // AK [3.19]: Spy/Trail/Pursue trains Spy
    if (c.location !== quarry.location) {
      emit(turnContext, {
        type: 'move',
        fact: {
          kind: "a chaser presses on hard on his quarry's trail",
          heroName: c.name,
          provinceName: step.name,
          quarryName: quarry.name,
        },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: step.id,
      });
      return; // still chasing — try again next phase
    }
    emit(turnContext, {
      type: 'move',
      fact: {
        kind: 'a chaser rides in and finds his quarry',
        heroName: c.name,
        provinceName: step.name,
        quarryName: quarry.name,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: step.id,
    });
  }

  // Co-located — try to actually run him down.
  const prov = G.world.provinces[c.location];
  // A mutual pair (each set out after the other) resolves as ONE meeting this phase, not two.
  if (c._encounteredThisPhase === quarry.id || quarry._encounteredThisPhase === c.id) {
    endPursuit(c);
    return;
  }
  const chance = pursuitCatchChance(turnContext, c, quarry);
  const roll = d100();
  emit(turnContext, {
    type: 'system',
    fact: {
      kind: 'a chaser rolls to close on his quarry',
      heroName: c.name,
      spy: effStat(turnContext, c, 'spy'),
      quarryName: quarry.name,
      quarrysSpy: theStatShownAsALineTellsIt(turnContext, c.player, quarry, 'spy', undefined),
      odds: theOddsShownAsALineTellsIt(turnContext, c.player, quarry, chance, roll),
    },
    audience: { actor: c.player, realms: [c.player] },
    hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
    phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
  });
  // the province he stands in, where his quarry stands too (a hero's location is a province: never none); for none,
  // the TypeError the first read of its name threw
  if (!prov) throw new TypeError("Cannot read properties of undefined (reading 'name')");
  if (roll > chance) {
    emit(turnContext, {
      type: 'move',
      fact: {
        kind: "a chaser's quarry slips away",
        quarryName: quarry.name,
        provinceName: prov.name,
        heroName: c.name,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
    return; // pursuit stays live into the next phase
  }
  // the Hounds of God (B-09e): the hunter is told why his quarry could not escape him
  if (theHoundsOfGodRunHimDown(turnContext, c, quarry))
    emit(turnContext, {
      type: 'move',
      fact: {
        kind: 'the Hounds of God run a quarry down',
        heroName: c.name,
        quarryName: quarry.name,
        hadHeVanished: theHoundsTookHisVanish,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });

  // Caught. Friendly quarry: a rendezvous, not a fight.
  if (quarry.player != null && quarry.player === c.player) {
    emit(turnContext, {
      type: 'move',
      fact: {
        kind: 'a chaser catches up with a quarry of his own realm and the columns join',
        heroName: c.name,
        quarryName: quarry.name,
        provinceName: prov.name,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
    endPursuit(c);
    return;
  }
  // DIPLOMACY: a quarry belonging to a player we are NOT at war with (allied or neutral) is not
  // run down — the pursuit ends in a meeting, not a battle. Only enemy (or NPC) quarry are
  // fought.
  if (quarry.player != null && !areEnemies(turnContext, c.player, quarry.player)) {
    emit(turnContext, {
      type: 'move',
      fact: {
        kind: 'a chaser overtakes a quarry whose realm is not at war with his',
        heroName: c.name,
        quarryName: quarry.name,
        provinceName: prov.name,
        quarrysRealmName: (G.players[quarry.player]?.name ?? '') || null,
        chasersRealmName: ((c.player === null ? undefined : G.players[c.player])?.name ?? '') || null,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
    endPursuit(c);
    return;
  }

  if (meArmed && themArmed) {
    // 2026-09-29: nor may the chase force a battle on a quarry who has already fought this phase,
    // or in a province whose own battle is still being fought — the pursuit carries on next phase.
    // An ordinary battle of this phase counts too (`fieldBattlePhase`), as it does for the hunter above.
    if (quarry._foughtStalledBattlePhase === ph || fieldBattlePhase[quarry.id] === ph || prov._battleUnresolved) {
      emit(turnContext, {
        type: 'move',
        fact: {
          kind: 'a chaser closes on his quarry on ground already a battlefield',
          heroName: c.name,
          quarryName: quarry.name,
          provinceName: prov.name,
        },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: prov.id,
      });
      return;
    }
    // Both lead armies: "the pursuing character will attempt to run him down and defeat him in
    // battle." Defenders in the province unify behind the quarry as in any other battle.
    const defReinf = (asItsGuardReadsIt(G.characters) ?? []).filter(
      (d) =>
        d.alive &&
        d.id !== quarry.id &&
        d.player === quarry.player &&
        d.location === prov.id &&
        (asItsGuardReadsIt(d.armies) ?? []).length > 0,
    );
    const combinedAtk = { ...c, armies: [...(asItsGuardReadsIt(c.armies) ?? [])] };
    const combinedDef = {
      ...quarry,
      armies: [
        ...(asItsGuardReadsIt(quarry.armies) ?? []),
        ...defReinf.flatMap((d) => asItsGuardReadsIt(d.armies) ?? []),
      ],
    };
    const targetsPi = [c.player, quarry.player].filter((x) => x != null);
    emit(turnContext, {
      type: 'combat',
      fact: {
        kind: 'a chaser runs his quarry to ground and forces battle',
        heroName: c.name,
        quarryName: quarry.name,
        provinceName: prov.name,
      },
      audience: { actor: c.player, realms: targetsPi, seen: 'battle' },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
      heroes: [c.id, quarry.id],
    });
    const battle = combatVsChar(turnContext, combinedAtk, combinedDef, prov);
    creditBattle(turnContext, c, quarry, battle, prov);
    c._foughtStalledBattlePhase = ph;
    quarry._foughtStalledBattlePhase = ph;
    defReinf.forEach((d) => {
      d._foughtStalledBattlePhase = ph;
    }); // their one battle for the phase
    emitBattle(turnContext, battle, prov, ph, targetsPi, { actor: c.player, charIds: [c.id, quarry.id] }); // into both combatants' sections
    // Write casualties back from the pooled copies to the real characters.
    c.armies = (asItsGuardReadsIt(c.armies) ?? []).filter((a: ArmyInABattle) => !a._died && !a._disbanded);
    [quarry, ...defReinf].forEach((d) => {
      d.armies = (asItsGuardReadsIt(d.armies) ?? []).filter((a: ArmyInABattle) => !a._died && !a._disbanded);
    });
    if (c.alive && combinedAtk.location !== c.location) {
      c.location = combinedAtk.location;
      const np = G.world.provinces[c.location];
      if (np) c.locationName = np.name;
    } // a slain pursuer stays where they fell
    if (combinedDef.location !== quarry.location) {
      const np = G.world.provinces[combinedDef.location];
      if (whetherTheQuarryLivesNow(quarry)) {
        quarry.location = combinedDef.location;
        if (np) quarry.locationName = np.name;
      } // a slain quarry stays where they fell
      // The quarry's unified defenders rout with them rather than being left behind alone.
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
    // 2026-10-08 (Toby item 7): A CHASE BATTLE WON IS GROUND TAKEN. The battle report already said the
    // hunter "seized" the province, but nothing here ever changed its owner — the hunter won and the
    // province stayed the enemy's. Now it is taken exactly as after a Move: only when nothing armed
    // and hostile is left standing in it. Survivors who held on, hulls left ashore, or the
    // province's own garrison (which did not fight in the chase) keep it contested, and the fight
    // for it resumes next phase.
    if (
      battle.won &&
      c.alive &&
      c.location === prov.id &&
      !whetherItsBattleIsUnresolvedNow(prov) &&
      prov.owner !== c.player &&
      (prov.owner == null || areEnemies(turnContext, c.player, prov.owner)) &&
      !(prov.owner == null && (asItsGuardReadsIt(prov.neutralDefenders) ?? []).length)
    ) {
      const _hostileLeft = (asItsGuardReadsIt(G.characters) ?? []).some(
        (ch: Character | null | undefined) =>
          !!ch &&
          (ch.alive || ch._leaderlessHost) &&
          ch.location === prov.id &&
          (asItsGuardReadsIt(ch.armies) ?? []).length > 0 &&
          ch.player != null &&
          ch.player !== c.player &&
          areEnemies(turnContext, c.player, ch.player),
      );
      const _hulls = navalHeldIn(prov, c.player);
      const _garrison =
        prov.owner != null &&
        (asItsGuardReadsIt(prov.garrisonArmies) ?? []).some(
          (a: AGarrisonUnitAsTheClaimReadsIt | null | undefined) =>
            !!a && !a._died && !a._disbanded && a._navalHold == null,
        );
      if (_hostileLeft || _hulls.length || _garrison) {
        prov._battleUnresolved = true;
        emit(turnContext, {
          type: 'combat',
          fact: {
            kind: 'a chaser carries the field but the province is still held',
            heroName: c.name,
            provinceName: prov.name,
            onlyItsGarrisonHolds: _garrison && !_hostileLeft && !_hulls.length,
          },
          audience: { actor: c.player, realms: targetsPi, seen: 'battle' },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: prov.id,
        });
        if (!_hostileLeft && _hulls.length)
          emit(turnContext, {
            type: 'combat',
            fact: navalHoldLine(
              turnContext,
              prov,
              _hulls,
              ((c.player === null ? undefined : G.players[c.player])?.name ?? '') || null,
            ),
            audience: { actor: c.player, realms: targetsPi, seen: 'battle' },
            hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
            phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
            province: prov.id,
          });
      } else {
        const _wp = c.player === null ? undefined : G.players[c.player];
        G.players.forEach((p, pi) => {
          if (pi !== c.player) {
            const i = (asItsGuardReadsIt(p.provinces) ?? []).indexOf(prov.id);
            if (i > -1) p.provinces.splice(i, 1);
          }
        });
        setProvinceOwner(turnContext, prov, c.player, c, ph);
        if (_wp && !_wp.provinces.includes(prov.id)) _wp.provinces.push(prov.id);
        emit(turnContext, {
          type: 'combat',
          fact: {
            kind: 'a chaser claims the province for his realm',
            heroName: c.name,
            provinceName: prov.name,
            realmName: _wp ? _wp.name : null,
          },
          audience: { actor: c.player, realms: targetsPi, seen: 'battle' },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: prov.id,
        });
      }
    }
    clearNavalHold(prov);
  } else {
    // at least one side is travelling light — this is a PERSONAL duel, not a battle
    // (only the both-armed case above becomes a battle). A King answers a challenge only if he set
    // out after the same man himself.
    //
    // BREAKING RANKS. A quarry at the head of a column used to refuse the duel outright. Now the
    // unarmed challenger must get through the pickets to the commander's tent: one roll at
    // ENC_BREAK_RANKS_BASE, less ENC_BREAK_RANKS_PER_UNIT for every unit the quarry leads (a
    // bigger camp is a better-watched camp), plus ENC_BREAK_RANKS_SPY per level of the challenger's
    // Spy (slipping the sentries), less ENC_BREAK_RANKS_TAC per level of the quarry's Tactical (a
    // well-ordered camp), clamped 5–95. Success → the ordinary duel below. Failure → the sentries
    // turn the challenger away, the chase ends (no free re-roll next phase) and the quarry's realm
    // is told who came for him. Kings are unchanged — the crown-only rules still apply after this.
    if (themArmed) {
      const _units = (asItsGuardReadsIt(quarry.armies) ?? []).filter(
        (a: ArmyInABattle | null | undefined) => !!a && !a._died && !a._disbanded && !a._phantom,
      ).length;
      const _spy = effStat(turnContext, c, 'spy'),
        _tac = effStat(turnContext, quarry, 'tactical');
      const _pct = Math.max(
        ENC_BREAK_RANKS_MIN,
        Math.min(
          ENC_BREAK_RANKS_MAX,
          ENC_BREAK_RANKS_BASE -
            ENC_BREAK_RANKS_PER_UNIT * _units +
            ENC_BREAK_RANKS_SPY * _spy -
            ENC_BREAK_RANKS_TAC * _tac,
        ),
      );
      const _roll = d100();
      emit(turnContext, {
        type: 'system',
        fact: {
          kind: "a lone challenger rolls to break the ranks of his quarry's camp",
          heroName: c.name,
          spy: _spy,
          quarryName: quarry.name,
          unitCount: _units,
          quarrysTactical: theStatShownAsALineTellsIt(turnContext, c.player, quarry, 'tactical', undefined),
          odds: theOddsShownAsALineTellsIt(turnContext, c.player, quarry, _pct, _roll),
        },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: prov.id,
      });
      if (_roll > _pct) {
        emit(turnContext, {
          type: 'system',
          fact: {
            kind: 'a lone challenger is turned away by the sentries',
            heroName: c.name,
            quarryName: quarry.name,
            provinceName: prov.name,
          },
          audience: { actor: c.player, realms: [c.player] },
          hero: c.id,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: prov.id,
        });
        notifyTarget(
          turnContext,
          quarry,
          {
            kind: "a quarry's realm learns a lone challenger came for him",
            heroName: c.name,
            realmTag: theNameOfAPlayersRealm(turnContext, c.player),
            quarryName: quarry.name,
            provinceName: prov.name,
          },
          ph,
          'system',
        );
        endPursuit(c);
        return;
      }
      emit(turnContext, {
        type: 'system',
        fact: {
          kind: 'a lone challenger slips through the picket lines',
          heroName: c.name,
          quarryName: quarry.name,
          provinceName: prov.name,
        },
        audience: { actor: c.player, realms: [c.player, quarry.player].filter((x) => x != null) },
        hero: c.id,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        heroes: [c.id, quarry.id],
        province: prov.id,
      });
    }
    // A crowned head does not answer a challenge from a commoner. It DOES answer another crown:
    // the order form already refuses a non-king who names a king, and the order-time gate above
    // (`quarry.isKing && !c.isKing`) says the same — but this catch-time gate had no `!c.isKing`
    // of its own, so a KING who ran a rival king to ground was turned away here too unless the
    // rival happened to be hunting him back that same phase. That is the "my king cannot get at
    // his king" report: the chase resolved, then silently ended in "the King rides on".
    // 2026-09-21: king-on-king now goes to the duel; only a commoner is refused.
    if (quarry.isKing && !c.isKing) {
      const turnOrders: TheTurnsOrdersAsTheChaseReadsThem = G.turnOrders;
      const _their = (turnOrders[quarry.id] ?? [])[ph];
      const _mutual =
        normaliseAction(_their) === THE_HERO_ORDERS.encounter.key && parseInt(String(_their?.target)) === c.id;
      if (!_mutual) {
        emit(turnContext, {
          type: 'system',
          fact: {
            kind: "a crowned quarry will not answer a commoner's challenge",
            heroName: c.name,
            quarryName: quarry.name,
            provinceName: prov.name,
          },
          audience: { actor: c.player, realms: [c.player, quarry.player].filter((x) => x != null) },
          hero: c.id,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          heroes: [c.id, quarry.id],
          province: prov.id,
        });
        endPursuit(c);
        return;
      }
    }
    const COMBAT_ONLY = COMBAT_ONLY_TACTICS;
    const filterPlan = (plan: Character['encounterPlan']) =>
      (plan?.tactics ?? ['ME']).filter(
        // split gives at least one piece: `?? ''` never holds
        (t) => COMBAT_ONLY.has((t.split(':')[0] ?? '').toUpperCase()) || t.toUpperCase().startsWith('CA:'),
      );
    ensureEncounterPlan(turnContext, quarry);
    const atkPlan = filterPlan(c.encounterPlan);
    if (!atkPlan.length) atkPlan.push('ME');
    const defPlan = filterPlan(quarry.encounterPlan);
    if (!defPlan.length) defPlan.push('ME');
    const targetsPi = [c.player, quarry.player].filter((x) => x != null);
    const _duelChars = [c.id, quarry.id]; // the duel belongs in BOTH duellists' report sections
    emit(turnContext, {
      type: 'combat',
      fact: {
        kind: 'a chaser finally corners his quarry',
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
    const enc = resolveCharVsChar(
      turnContext,
      c,
      quarry,
      atkPlan,
      defPlan,
      prov,
      (...a: [hero: Parameters<typeof effStat>[1], stat: string]) => effStat(turnContext, ...a),
      rng,
      G,
    );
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
    // a hero beaten to 0 HP in the duel DIES outright — the old "capitulates and survives at 1
    // HP" reprieve is gone. atkKilled/defKilled still cover the explicit-slaying path; the hp<=0
    // checks catch every other felling.
    c.hp = Math.max(1, enc.atkHp);
    if (quarry.player !== null) quarry.hp = Math.max(1, enc.defHp);
    if (enc.atkKilled || enc.atkHp <= 0) {
      if (_escapesTheEnd(c)) {
        const theChasersHp = asItsGuardReadsIt(c.hp);
        if (theChasersHp != null && theChasersHp <= 0) c.hp = 1;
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
            how: 'at the end of the chase',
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
        const theQuarrysHp = asItsGuardReadsIt(quarry.hp);
        if (theQuarrysHp != null && theQuarrysHp <= 0) quarry.hp = 1;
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
          {
            kind: 'a hero is slain outside a battle',
            heroName: quarry.name,
            how: 'run down in the chase',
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
        awardKillXP(turnContext, c, quarry);
      }
    }
    // the one who fled, or was spared, runs next door with his companies (R-483, R-484); the chase ends below
    aHeroWhoFledAFightWithAnotherHeroRunsNextDoor(turnContext, enc.fledId, prov);
  }
  // Mark the pair so a mutual Encounter (each hunting the other) can't resolve a second time this
  // phase.
  c._encounteredThisPhase = quarry.id;
  quarry._encounteredThisPhase = c.id;
  endPursuit(c);
}
