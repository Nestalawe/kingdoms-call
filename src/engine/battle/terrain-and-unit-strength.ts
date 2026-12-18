import {
  KC_A_COMMANDERS_MARCH_AND_NAVAL_MASTERY_ON_THE_GROUND_AND_AT_SEA,
  KC_A_COMMANDERS_TACTICAL_AND_NAVAL_IN_A_BATTLE,
  KC_A_CURSED_COMMANDERS_SKILL_IN_A_BATTLE,
  KC_A_VOLLEYS_NUMBERS_AND_A_COMMANDERS_ARCHERY_IN_A_BATTLE,
  KC_EACH_UNIT_TYPES_FACTOR_ON_EACH_GROUND,
  KC_QUALITY_UP,
  KC_THE_STRENGTH_A_UNIT_KEEPS_AFTER_THE_PRE_BATTLE_DAMAGE_AT_SEA_AND_UNDER_ILLUSORY_TERRAIN,
  KC_THE_STRENGTH_OF_A_UNIT_THE_TABLES_DONT_HOLD,
  KC_THE_WONDERS_FIGURES_IN_A_BATTLE,
} from '../../content/kingdoms-call-data.ts';
import { battleGrid } from './lines.ts';
import {
  AERIAL_TYPES,
  FLYING_TYPES,
  SEA_TYPES,
} from '../rules-on-plain-values/units-that-fly-sail-or-can-be-carried-through-the-air.ts';
import { missileCap, unitAbilityMult, whyEveryShotGlancesOff } from './strength.ts';
import {
  theDamageOfAShotAfterItsTarget,
  theSeasPenaltyIsWaivedForALandUnit,
} from '../rules/the-registry-of-content-effects.ts';
import { UNIT_BASE_STR, UNIT_Q_MULT, unitBaseStrength } from '../rules-on-plain-values/unit-types-and-base-strength.ts';
import { isAProvinceOnTheCoast } from '../rules-on-plain-values/whether-a-province-is-on-the-coast.ts';
import {
  isACompanysRaceHumanoid,
  type ARealmAsOpenRanksReadIt,
  theFactorOpenRanksGiveAHumanoidCompany,
  theStrengthAUnitsKinAndARivalKinsLeaderLeaveIt,
} from '../rules-on-plain-values/the-strength-a-units-kin-and-a-rival-kins-leader-leave-it.ts';
import {
  doesAForceHoldABeast,
  theFactorTheLeaguesMarkGivesACompany,
} from '../rules-on-plain-values/the-strength-the-leagues-mark-gives-a-company-it-hired.ts';
import {
  theStepsTheGiftsOfItsRealmsRaceMakeOnACompany,
  type ARaceGiftThatStrengthensACompany,
} from '../rules/the-registry-of-the-race-gifts.ts';
import { druIdPenaltyMult, theDruidACommanderLeadsWithInABattle } from '../world/tables.ts';
import {
  druidLevelTheMasteryCounts,
  druidMasteryGainOver,
  getDruidLevel,
  theDruidMasteryLiftsAUnitOfThisType,
} from '../rules-on-plain-values/beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts';
import { activeItems } from '../items/equipment.ts';
import {
  theSeasPenaltyIsWaivedByTheCommandersItems,
  theStrengthAfterTheCommandersItems,
} from '../rules/the-registry-of-magic-item-effects.ts';
import { getNeighborsP } from '../world/map-helpers.ts';
import { perkTier, theDruidMasteryTierOf } from '../titles/perks.ts';
import {
  theQualityACommandersDruid8AndNecromancy6LiftAUnitTo,
  type AMinorTitlesArmyPerk,
} from '../rules-on-plain-values/the-quality-a-commanders-druid-8-or-necromancy-6-lifts-a-unit-to-and-the-minor-titles-army-perks.ts';
import { theStrengthOfAUnitOnceItsCommandersMinorTitlesLiftIt } from '../rules/the-registry-of-the-minor-titles-perks.ts';
import { discUnitMult, dragonTamed, theWonderServesTheRealm } from '../discoveries.ts';
import { charMinor } from '../titles/title-holders-and-battle-merit.ts';
import { effStat } from '../heroes/effective-skills-and-hidden-heroes.ts';
import type { Army, Character, GameState, Province } from '../../schemas/saved-game-state.ts';
import type { TurnContext } from '../turn/context.ts';
import type { ArmyInABattle, HeroInABattle } from '../army-tables.ts';
import type { UnitAbilityContext } from './strength.ts';
import type { BattleGrid, BattleGridOptions } from './lines.ts';
import { theHalfOf } from './a-battle-fought-by-night.ts';
import type {
  ACommandMultiplierInTheLadder,
  AModifierOfAUnitInTheLadder,
  ASideAsABattlesReportLinesNameIt,
  AUnitsModifierInTheLadder,
  TheFactOfOneOfABattlesSentences,
  WhatLiftsAUnitsQuality,
} from './the-facts-a-battles-lines-record.ts';
/** A unit of a force as the battle code hands it. */
type ForceUnit = ArmyInABattle | null | undefined;
/** How the ladder names each minor title's army perk that lifted a unit (armStr). */
const THE_LADDERS_NAME_OF_EACH_MINOR_TITLES_ARMY_PERK = {
  'naturalist or beastmaster': { kind: "a naturalist's or beastmaster's title" },
  cavalier: { kind: "a cavalier's title" },
  ironclad: { kind: "an ironclad's title" },
} as const satisfies Record<AMinorTitlesArmyPerk, AUnitsModifierInTheLadder>;
/** The state as provIsCoastal reads it: its guard on a missing world stays. */
interface TheStateAsProvIsCoastalReadsIt {
  readonly world?: GameState['world'] | null;
}
/** What a caller tells armStr of the battle: unitAbilityMult's fields and armStr's own. */
export interface ArmStrContext extends UnitAbilityContext {
  readonly trace?: AModifierOfAUnitInTheLadder[] | null;
  readonly ownerRace?: string | null | undefined;
  readonly ownerPi?: number | null;
}
/** A command-stage multiplier as the battles hand ladderRow: why (as the ladder names it), its kind, the multiplier. */
export interface CommandMultiplier {
  reason: ACommandMultiplierInTheLadder;
  key?: string;
  m: number;
}

// ── TERRAIN, SEA AND A UNIT'S STRENGTH (plan P1-08b: lifted out of resolveTurn) ────
// What one unit is worth in a battle: the ground it fights on (terrainMod, illusory terrain, the sea penalty), arrows
// and pre-battle damage, kinship, Druid mastery and every per-unit modifier (armStr), and the rows of the strength
// ladder built from them (ladderRow, finishSide). bestCurseSkill, druidMasteryGain, armStr and ladderRow take the
// turn's context first (src/engine/turn/context.ts); the rest read no turn state.
// ── TERRAIN STRENGTH MODIFIERS ────
// Each unit type's factor on each ground is content's table (KC_EACH_UNIT_TYPES_FACTOR_ON_EACH_GROUND, B-06ax):
// TERRAIN_MODS is the same object, not a copy, so terrainMod and the tests read one table. DO NOT re-inline a copy.
export const TERRAIN_MODS = KC_EACH_UNIT_TYPES_FACTOR_ON_EACH_GROUND;

// Returns terrain modifier for a given army type in given terrain
export function terrainMod(armyType: string, terrain: string | null | undefined) {
  // flyers read their row like anyone (×1 unless listed: ×0.75 in forest and jungle since item 19, 2026-10-12)
  if (SEA_TYPES.has(armyType)) return 1.0; // fleets and sea-beasts fight at 100% on land and sea alike
  if (terrain == null) return 1.0;
  const mods: Record<string, Record<string, number> | undefined> = TERRAIN_MODS;
  const t = mods[terrain];
  if (!t) return 1.0;
  return t[armyType] ?? 1.0;
}

// ── ILLUSORY TERRAIN (per-unit) ────
// A non-caster force fighting in a province cloaked by Illusory Terrain is disoriented: every unit
// fights as though caught in the WORST possible ground for its kind, but always at LEAST a 15%
// reduction. Returns the per-unit multiplier (≤0.85). Worst is taken over the land terrains only —
// 'sea' is excluded (its land-army penalty is applied separately via seaPenalty, and it would
// otherwise wrongly floor naval/flying units). Flyers' worst ground is now the woods (×0.75, item 19,
// 2026-10-12), so the illusion takes them to ×0.75 (it was the 0.85 floor while they ignored terrain). Stacks on top of the real terrain penalty,
// exactly as the old flat 20% did.
export const ILLUSORY_TERRAIN_KEYS = ['plain', 'desert', 'forest', 'jungle', 'mountain'];
export function illusoryTerrainMult(armyType: string) {
  let worst = 1.0;
  for (const t of ILLUSORY_TERRAIN_KEYS) {
    const m = terrainMod(armyType, t);
    if (m < worst) worst = m;
  }
  return Math.min(
    KC_THE_STRENGTH_A_UNIT_KEEPS_AFTER_THE_PRE_BATTLE_DAMAGE_AT_SEA_AND_UNDER_ILLUSORY_TERRAIN.theMostUnderIllusoryTerrain,
    worst,
  );
}

// Module-level base unit strength (type × quality), independent of terrain/druid/temporary
// reductions. Used by the pre-battle missile phases to make arrow damage proportionate to the
// target and cappable. Battle-magic Curse: pick the commander's best combat-affecting skill to
// halve. Candidates are Tactical (land battles), Druid (army penalties/creature buffs) and Naval
// (sea battles).
// R-319: a commander the night falls on (`theNightHalvesHisTactical`: an Evil king's Night Attack) has his Tactical
// weighed at half, so a Curse withers it only if it is still his highest skill.
export function bestCurseSkill(turnContext: TurnContext, hero: Character, theNightHalvesHisTactical = false) {
  // Druid, Tactical and Naval are each read through the same stack (items included).
  const hisTactical = effStat(turnContext, hero, 'tactical', 'in a battle');
  const tac = theNightHalvesHisTactical ? theHalfOf(hisTactical) : hisTactical,
    dru = effStat(turnContext, hero, 'druid'),
    nav = effStat(turnContext, hero, 'naval');
  if (nav >= tac && nav >= dru && nav > 0) return 'naval';
  return tac >= dru ? 'tactical' : 'druid';
}
/** A commander's level in Tactical or Naval as the battle counts it once its magic has taken effect: halved, rounded
 *  down, when a Curse withered that skill this battle. Both battles count each commander's Tactical and Naval through
 *  it after both sides' battle spells, so a Curse cast by either side changes the battle (R-162). */
export function theLevelACommanderFightsWithOnceACurseHasTakenEffect(
  commander: { readonly _curseHalveStat?: string | null } | null | undefined,
  skill: 'tactical' | 'naval',
  level: number,
): number {
  return commander?._curseHalveStat === skill
    ? Math.floor(level / KC_A_CURSED_COMMANDERS_SKILL_IN_A_BATTLE.theNumberItIsDividedBy)
    : level;
}
/** The bonus a commander's Tactical gives his host in a battle: ×1 and a rise for each level, at most the cap (×2.0,
 *  titles included), or ×1 where Tactical doesn't apply (a battle at sea). Both battles count it here, for both
 *  sides, once the battle's magic has taken effect (R-162). */
export function theBonusACommandersTacticalGivesHisHost(level: number, whereTacticalApplies: boolean): number {
  return whereTacticalApplies
    ? Math.min(
        KC_A_COMMANDERS_TACTICAL_AND_NAVAL_IN_A_BATTLE.theMostTimesTacticalLiftsHisHost,
        1 + level * KC_A_COMMANDERS_TACTICAL_AND_NAVAL_IN_A_BATTLE.theRiseEachLevelOfTacticalGivesHisHost,
      )
    : 1;
}
// Pre-battle missile "softening" (2026-09-24, Toby: simplified). A volley's damage comes from the
// SHOOTER, not the target: 30% of the firing unit's base strength (unit strength × quality — so a
// veteran company hits harder than a green one), +10% per level of the commander's Archery,
// × the firing unit's own ability (Woodland Volley, Bombardment, Raiders' Volley), rounded, minimum 1.
// Winged riders take double and are shot first. What a TARGET can lose is capped: 40% of its own
// base strength (80% for a winged rider; Ironwood Crossbows' Punch Through lifts both to 55% / 90% — see
// missileCap). The 25% pre-battle floor below still applies on top. The figures are content's row (KC_A_VOLLEYS_NUMBERS_AND_A_COMMANDERS_ARCHERY_IN_A_BATTLE, B-06ay2).
export const MISSILE_SHOT_PCT =
    KC_A_VOLLEYS_NUMBERS_AND_A_COMMANDERS_ARCHERY_IN_A_BATTLE.theShareOfTheShootersStrengthAVolleyStrikes,
  MISSILE_ARCH_PER_LVL =
    KC_A_VOLLEYS_NUMBERS_AND_A_COMMANDERS_ARCHERY_IN_A_BATTLE.theRiseEachLevelOfTheCommandersArcheryGivesAVolley,
  MISSILE_CAP_FRACTION =
    KC_A_VOLLEYS_NUMBERS_AND_A_COMMANDERS_ARCHERY_IN_A_BATTLE.theMostShareOfItsStrengthATargetLosesToVolleys;
export function missileShotDamage(
  firer: Army | null | undefined,
  archSkill: number | null | undefined,
  dmgMult: number | null | undefined,
) {
  const fs = firer
    ? unitBaseStrength(firer)
    : KC_A_VOLLEYS_NUMBERS_AND_A_COMMANDERS_ARCHERY_IN_A_BATTLE.theStrengthOfAShooterNoUnitIsNamedFor;
  return Math.max(
    1,
    Math.round(
      fs * MISSILE_SHOT_PCT * (1 + MISSILE_ARCH_PER_LVL * Math.max(0, Number(archSkill) || 0)) * (Number(dmgMult) || 1),
    ),
  );
}
// PRE-BATTLE SOFTENING FLOOR. Archery is capped per-unit at MISSILE_CAP_FRACTION, but pre-battle
// MAGIC and primal army strikes pour into _tempStrReduction with no cap of their own, so a unit hit
// by several effects (e.g. Spiritwrack + Fireball + Choking Spores + arrows) could be softened to
// zero before the real fighting began. This floor guarantees every unit still enters the melee with
// at least this fraction of its (druid/terrain-adjusted) strength — no unit is ever softened away. Content's row
// (KC_THE_STRENGTH_A_UNIT_KEEPS_AFTER_THE_PRE_BATTLE_DAMAGE_AT_SEA_AND_UNDER_ILLUSORY_TERRAIN, B-06ay2).
export const PREBATTLE_STR_FLOOR =
  KC_THE_STRENGTH_A_UNIT_KEEPS_AFTER_THE_PRE_BATTLE_DAMAGE_AT_SEA_AND_UNDER_ILLUSORY_TERRAIN.theLeastShareAfterThePreBattleDamage;
// Subtract a unit's pre-battle damage from a strength figure, never below PREBATTLE_STR_FLOOR of it.
// Two steps, as before: this battle's damage, then any all-turn reduction.
export function applyPrebattleDamage(army: ArmyInABattle, str: number) {
  if (army._tempStrReduction) {
    const f = Math.max(1, Math.floor(str * PREBATTLE_STR_FLOOR));
    str = Math.max(f, str - army._tempStrReduction);
  } // battle-only; cleared at battle end
  if (army._turnStrReduction) {
    const f2 = Math.max(1, Math.floor(str * PREBATTLE_STR_FLOOR));
    str = Math.max(f2, str - army._turnStrReduction);
  } // persists all turn
  return str;
}
export function applyMissileHit(
  target: ArmyInABattle,
  archSkill: number | null | undefined,
  firer: Army | null | undefined,
  opts?: { dmgMult?: number | null } | null,
) {
  opts ??= {};
  // A unit immune to volleys (Armoured Hulls: plated warships; Shell Wall: the Great Turtles' shells), the rule
  // registry's "may be shot at" (plan P1-19g): every shot glances off, with the line's words.
  const why = whyEveryShotGlancesOff(target.type);
  if (why !== null) return { dmg: 0, isFly: false, capped: false, immune: true, why };
  const isFly = FLYING_TYPES.has(target.type);
  let dmg = missileShotDamage(firer, archSkill, opts.dmgMult); // the SHOOTER's strength decides the hit
  if (isFly) dmg = dmg * KC_A_VOLLEYS_NUMBERS_AND_A_COMMANDERS_ARCHERY_IN_A_BATTLE.theTimesAWingedRiderIsHit; // archers are especially good against winged riders — double damage
  // What the target does to the shot, after a flyer's double (Thick Hide: half, rounded up): the registry's stage.
  const afterTheTarget = theDamageOfAShotAfterItsTarget({ theTargetsType: target.type }, dmg);
  dmg = afterTheTarget.damage;
  const thickHide = afterTheTarget.theTargetsAbilityActed;
  // The softening limit (a shooter's ability may push it: Punch Through), in missileCap.
  const cap = missileCap(target, firer);
  const already = Number(target._archeryRed) || 0;
  dmg = Math.max(0, Math.min(dmg, cap - already));
  if (dmg > 0) {
    target._archeryRed = already + dmg;
    target._tempStrReduction = (Number(target._tempStrReduction) || 0) + dmg;
  }
  return { dmg, isFly, capped: already + dmg >= cap, thickHide };
}

// Sea penalty for non-flying land units fighting in sea provinces ×0.75 = roughly one quality tier
// lower (content's row: KC_THE_STRENGTH_A_UNIT_KEEPS_AFTER_THE_PRE_BATTLE_DAMAGE_AT_SEA_AND_UNDER_ILLUSORY_TERRAIN, B-06ay2)
export const SEA_LAND_PENALTY =
  KC_THE_STRENGTH_A_UNIT_KEEPS_AFTER_THE_PRE_BATTLE_DAMAGE_AT_SEA_AND_UNDER_ILLUSORY_TERRAIN.aLandUnitAtSea;

export function isAirborneAtSea(force: readonly ForceUnit[] | null | undefined) {
  const f = (force ?? []).filter((a): a is ArmyInABattle => Boolean(a));
  if (!f.length) return false;
  if (f.some((a) => SEA_TYPES.has(a.type))) return false;
  return f.some((a) => !FLYING_TYPES.has(a.type) && !AERIAL_TYPES.has(a.type) && !SEA_TYPES.has(a.type));
}
// the race-affinity ("kin") bonus has always been applied inside armStr, but no battle line ever
// said so, so players could not tell it was in effect. One line per side, before the force rows.
// ownerRace = race of the OWNING king (the province owner's for a leaderless garrison). theRealm = the side's realm
// (none: a province of no realm's): where it holds Open ranks (B-09k, R-387, R-388), the line names them for its humanoid companies, and
// no kinship (the kin rule gives way to them).
export function kinNarrative(
  force: readonly ForceUnit[] | null | undefined,
  leader: Character | null | undefined,
  ownerRace: string | null | undefined,
  sideName: ASideAsABattlesReportLinesNameIt,
  theRealm?: ARealmAsOpenRanksReadIt,
): TheFactOfOneOfABattlesSentences | null {
  const f = (force ?? []).filter((a): a is ArmyInABattle => Boolean(a?.race));
  if (!f.length) return null;
  const theOpenRanks = theFactorOpenRanksGiveAHumanoidCompany(theRealm);
  if (theOpenRanks !== null) {
    const humanoid = f.filter((a) => isACompanysRaceHumanoid(a.race)).length;
    return humanoid
      ? { kind: "a side's humanoid companies fight in open ranks", sideName, humanoid, multiplier: theOpenRanks }
      : null;
  }
  const lr = (leader?.race ?? '') || null;
  const both = f.filter((a) => ownerRace && a.race === ownerRace && lr && a.race === lr).length;
  const kingOnly = f.filter((a) => ownerRace && a.race === ownerRace && !(lr && a.race === lr)).length;
  const leadOnly = f.filter((a) => lr && a.race === lr && !(ownerRace && a.race === ownerRace)).length;
  if (!both && !kingOnly && !leadOnly) return null;
  return {
    kind: "a side's units fight beside their own kin",
    sideName,
    unitsOfTheKingsRaceUnderACommanderOfThatBlood: both,
    unitsOfTheKingsRace: kingOnly,
    unitsOfTheirCommandersRace: leadOnly,
  };
}
// Condottieri (B-09k item 6, R-393): one line a side whose force holds a company the League hired, before the force
// rows, naming how many and their factor against the foe's force (the ladder names it on each company).
export function condottieriNarrative(
  force: readonly ForceUnit[] | null | undefined,
  enemyForce: readonly ForceUnit[] | null | undefined,
  sideName: ASideAsABattlesReportLinesNameIt,
): TheFactOfOneOfABattlesSentences | null {
  const againstBeasts = doesAForceHoldABeast(enemyForce);
  const theFactors = (force ?? []).flatMap((a) => {
    const f = a ? theFactorTheLeaguesMarkGivesACompany(a, againstBeasts) : null;
    return f === null ? [] : [f];
  });
  const theFactor = theFactors[0];
  return theFactor === undefined
    ? null
    : {
        kind: "a side's companies hired by the League fight as condottieri",
        sideName,
        hired: theFactors.length,
        multiplier: theFactor,
        againstBeasts,
      };
}
// ownedUnitName / unitRef moved to module level beside disbandLine (2026-10-11), so rollUnitFates and the
// tests can reach them; since P1-13g they are the prose's (src/views/prose/the-words-of-a-unit-a-list-of-items-a-hit-
// point-rise-and-a-mastery-order.ts).
// a COASTAL province is a land province with at least one sea neighbour (used by Sea Giants' Tidal
// Might). Module-level so every battle path and the bot model can share it.
export function provIsCoastal(G: TheStateAsProvIsCoastalReadsIt | null | undefined, prov: Province | null | undefined) {
  if (!G?.world || !prov || prov.terrain === 'sea') return false;
  return isAProvinceOnTheCoast(
    prov.terrain,
    getNeighborsP(prov, G.world.cols, G.world.rows, G.world.provinces).map((n) => n.terrain),
  ); // on plain values, which the order form shares (R-167)
}
export function seaPenalty(armyType: string, terrain: string | null | undefined) {
  if (terrain !== 'sea') return 1.0;
  // 2026-09-23e (Toby): EVERY flyer fights normally at sea — the flying beasts (Thunderbirds,
  // Manticore Pride, Crimson Rocs, Elder Dragons: AERIAL_TYPES) included. They were caught by the
  // ×0.75 land-unit penalty because only the winged riders (FLYING_TYPES) were exempted.
  if (AERIAL_TYPES.has(armyType) || SEA_TYPES.has(armyType)) return 1.0;
  return SEA_LAND_PENALTY;
}

// DRUID MASTERY gain for one unit under one commander → {gain (0‥1), lvl, min}. runTurn scope
// (needs effStat / dragonTamed). Mirrors the player portal's "Armies leading" panel.
export function druidMasteryGain(
  turnContext: TurnContext,
  heroChar: HeroInABattle | null | undefined,
  army: ArmyInABattle | null | undefined,
  playerAlignment: string | null | undefined,
) {
  const none = { gain: 0, lvl: 0, min: 0 };
  if (!heroChar || !army || !theDruidMasteryLiftsAUnitOfThisType(army.type, army._isSkeletal)) return none;
  // his Druid as the battle counts it, as its Druid check does (R-159)
  const lvl = druidLevelTheMasteryCounts(
    theDruidACommanderLeadsWithInABattle(heroChar, turnContext.G.characters, playerAlignment),
  );
  // the need is the beast's own, in every realm (R-351), but a winged beast its realm has tamed (sd40)
  const min = dragonTamed(turnContext, heroChar, army) ? 0 : getDruidLevel(army.type);
  const gain = druidMasteryGainOver(lvl, min, playerAlignment);
  return { gain: Math.round(gain * 100) / 100, lvl, min };
}
/** The reason armStr's ladder names each race gift's step by (its words are the views'). */
const THE_REASON_EACH_RACE_GIFT_STRENGTHENS_A_COMPANY_BY = {
  'woodland-mastery': { kind: 'elven woodland mastery' },
  bulwark: { kind: 'the dwarven bulwark' },
} as const satisfies Record<ARaceGiftThatStrengthensACompany, AUnitsModifierInTheLadder>;
export function armStr(
  turnContext: TurnContext,
  army: ArmyInABattle,
  heroChar: HeroInABattle | null | undefined,
  playerAlignment: string | null | undefined,
  terrain: string | null | undefined,
  ctx: ArmStrContext | null | undefined,
  opts?: { deferDamage?: boolean } | null,
) {
  const { G } = turnContext;
  const ARMY_STR = UNIT_BASE_STR; // alias → master (was a stale 6th copy of the strength table)
  const Q_MULT = UNIT_Q_MULT; // alias → master
  // Strength-ladder trace (2026-09-23b): when the caller passes ctx.trace, every per-unit modifier
  // that fires is recorded there, by why it fired (the prose names it: plan P1-12d4). Recording only — never changes
  // the figure.
  const _tr = ctx && Array.isArray(ctx.trace) ? ctx.trace : null;
  // Oratory (Psychic): armies travelling with an inspired commander fight one quality tier
  // higher.
  const Q_UP: Record<string, string | undefined> = { ...KC_QUALITY_UP };
  let effQuality = army.quality || 'Average';
  if (heroChar?._oratoryBoost) {
    const _oN = (heroChar._oratoryBoost === true ? 1 : heroChar._oratoryBoost | 0) || 1;
    for (let _oi = 0; _oi < _oN; _oi++) effQuality = Q_UP[effQuality] ?? effQuality;
  } // PSYCHIC Oratory: +1 quality tier (+2 with Words of Awe, L6)
  // DRUID L8 and NECROMANCY L6: one rule on plain values (plan P1-11e35), which the army card can ask too (Druid 8 as a
  // mastery reads it: a Druidic realm's creed level counts, R-356)
  const _mastery = theQualityACommandersDruid8AndNecromancy6LiftAUnitTo(
    { unitType: army.type, quality: effQuality, isSkeletal: Boolean(army._isSkeletal) },
    {
      hisDruidMasteryTier: heroChar ? theDruidMasteryTierOf(heroChar, playerAlignment) : 0,
      hisNecromancyMasteryTier: heroChar ? perkTier(heroChar, 'necromancy') : 0,
    },
  );
  effQuality = _mastery.quality;
  if (army._tacUp || army._drumUp) {
    effQuality = Q_UP[effQuality] ?? effQuality;
  } // TACTICAL L6 / War Drum: fight one tier higher (rolled ONCE per battle at battle start)
  if (_tr && effQuality !== (army.quality || 'Average')) {
    const _w: WhatLiftsAUnitsQuality[] = [];
    if (heroChar?._oratoryBoost) _w.push('oratory');
    if (_mastery.liftedByDruid) _w.push('druid');
    if (_mastery.liftedByNecromancy) _w.push('necromancy');
    if (army._tacUp) _w.push('tactical');
    if (army._drumUp) _w.push('war-drum');
    _tr.push({ reason: { kind: 'it fights at another quality', quality: effQuality, liftedBy: _w } });
  }
  const baseStr =
    (ARMY_STR[army.type] ?? KC_THE_STRENGTH_OF_A_UNIT_THE_TABLES_DONT_HOLD.theBaseStrength) *
    (Q_MULT[effQuality] ?? KC_THE_STRENGTH_OF_A_UNIT_THE_TABLES_DONT_HOLD.theQualitysFactor);
  // Apply Druid penalty
  let str = baseStr;
  if (heroChar) {
    const penalty = druIdPenaltyMult(
      heroChar,
      army,
      playerAlignment,
      dragonTamed(turnContext, heroChar, army),
      G.characters,
    );
    if (penalty < 1) {
      str = Math.floor(str * penalty);
      if (_tr) _tr.push({ reason: { kind: "its commander's Druid falls short", multiplier: penalty } });
    }
  }
  // ── RACE CONTEXT (computed once for all race modifiers) ── _unitRace: the army's kin.
  // _ownerRace: the race of the OWNING PLAYER'S KING (their chosen race), from ctx.ownerRace when
  // supplied (leaderless owned garrison) else the leader's player. _leaderRace: the leading
  // character's kin. All humanoid; the equality tests never fire for Primal/skeleton/monster.
  const _unitRace = army.race || null;
  const _ownerRace = ctx?.ownerRace ?? (heroChar?.player != null ? G.players[heroChar.player]?.race : null);
  const _leaderRace = (heroChar?.race ?? '') || null;
  // ── HUMANOID RACE AFFINITY and RACIAL ANIMOSITY ── ×1.2 for the king's race, ×1.2 for the leader's (a king
  // personally leading his own-race troops → ×1.44), then ×0.8 under a commander of the RIVAL kin (Elves & Dwarves,
  // Humans & Orcs), each rounded: one rule, which the army card on the player's report asks too (plan P1-11c5). A
  // realm whose alignment holds Open ranks gives its humanoid companies their factor instead, led or in a garrison
  // (B-09k, R-387, R-388: `playerAlignment` is the leader's realm's, or the garrison's owner's).
  // the realm the company serves: its leader's (no guard of a province of no realm), or a garrison's owner's
  const _itsRealm = (heroChar ? heroChar.player != null && !heroChar._isNeutralGuard : ctx?.ownerPi != null)
    ? { alignment: playerAlignment }
    : null;
  const _kin = theStrengthAUnitsKinAndARivalKinsLeaderLeaveIt(str, _unitRace, _ownerRace, _leaderRace, _itsRealm);
  str = _kin.strength;
  if (_tr) {
    if (_kin.itsRanksAreOpen)
      _tr.push({
        reason: { kind: 'its open ranks', multiplier: theFactorOpenRanksGiveAHumanoidCompany(_itsRealm) ?? 1 },
      });
    const _k = (_kin.itsKingIsOfItsKin ? 1 : 0) + (_kin.itsLeaderIsOfItsKin ? 1 : 0);
    if (_k) _tr.push({ reason: { kind: 'its kin', bothTheKingsAndTheLeaders: _k === 2 } });
    if (_kin.aLeaderOfItsRivalKinLeadsIt) _tr.push({ reason: { kind: 'a racial animosity' } });
  }
  // CONDOTTIERI (B-09k item 6, R-393): a company the League hired, by its mark alone (whatever realm leads it now, led or
  // in a garrison), at its row's factor, more against a foe with a Creature or Monster company in it; its own rounded
  // step, multiplied with the rest (R-258)
  const _condottieri = theFactorTheLeaguesMarkGivesACompany(army, doesAForceHoldABeast(ctx?.enemyForce));
  if (_condottieri !== null) {
    str = Math.round(str * _condottieri);
    if (_tr) _tr.push({ reason: { kind: 'condottieri', multiplier: _condottieri } });
  }
  // Apply terrain modifier
  if (terrain) {
    // ELF — Sea Archers: missile troops aboard elven galleys shoot from steady decks and do not
    // suffer the usual land-unit penalty at sea (the rule registry's "a land unit at sea", below).
    let sp = seaPenalty(army.type, terrain);
    // AIRBORNE AT SEA. A force fighting in a sea province with NO naval hull or sea-beast among
    // it is there only because its flyers carried the foot soldiers. Those dangling land units
    // fight at QUARTER strength (×0.25, not the usual ×0.75 for troops aboard ships), and the
    // humanoid flyers doing the carrying fight at HALF strength (×0.5). Primal winged beasts
    // (AERIAL_TYPES) carry nothing and keep full strength. A pure-flyer force (nothing carried)
    // is unaffected. The two figures are content's row (SEA_AIRBORNE_FLYER_PENALTY and SEA_AIRBORNE_LAND_PENALTY, the
    // report's lines read the same).
    if (terrain === 'sea' && ctx && isAirborneAtSea(ctx.force)) {
      if (FLYING_TYPES.has(army.type))
        sp =
          KC_THE_STRENGTH_A_UNIT_KEEPS_AFTER_THE_PRE_BATTLE_DAMAGE_AT_SEA_AND_UNDER_ILLUSORY_TERRAIN.aHumanoidFlyerCarryingThem;
      else if (!AERIAL_TYPES.has(army.type) && !SEA_TYPES.has(army.type))
        sp =
          KC_THE_STRENGTH_A_UNIT_KEEPS_AFTER_THE_PRE_BATTLE_DAMAGE_AT_SEA_AND_UNDER_ILLUSORY_TERRAIN.aLandUnitCarriedAtSeaByFlyers;
    }
    if (
      sp < 1 &&
      terrain === 'sea' &&
      ctx &&
      theSeasPenaltyIsWaivedForALandUnit({ unitType: army.type, itsForce: ctx.force ?? [] })
    )
      sp = 1.0;
    if (
      sp < 1 &&
      terrain === 'sea' &&
      heroChar &&
      (perkTier(heroChar, 'naval') >=
        KC_A_COMMANDERS_MARCH_AND_NAVAL_MASTERY_ON_THE_GROUND_AND_AT_SEA.theMasteryTierOfNavalThatWaivesTheSeasPenaltyAndDoublesHisBerths ||
        theSeasPenaltyIsWaivedByTheCommandersItems({ unitType: army.type }, activeItems(heroChar)))
    )
      sp = 1.0; // NAVAL L8 / the commander's items (the Tide-Caller's Horn): land units led at sea take no penalty
    let _tmod = terrainMod(army.type, terrain);
    if (
      heroChar &&
      perkTier(heroChar, 'march') >=
        KC_A_COMMANDERS_MARCH_AND_NAVAL_MASTERY_ON_THE_GROUND_AND_AT_SEA.theMasteryTierOfMarchThatDoublesTheGroundsBonuses
    ) {
      _tmod =
        _tmod > 1
          ? 1 +
            (_tmod - 1) *
              KC_A_COMMANDERS_MARCH_AND_NAVAL_MASTERY_ON_THE_GROUND_AND_AT_SEA.theTimesMarchsMasteryRaisesEachBonusOfTheGround
          : Math.max(1, _tmod);
    } // MARCH L8: terrain bonuses doubled, no terrain penalties
    if (army._laNoTerrain && _tmod > 1) _tmod = 1; // MARCH L9 Lightning Advance: the ambushed side gets no terrain bonus
    let terrainMultFinal = _tmod * sp;
    // (Home-of-the-Wild forest/jungle ×1.5 for Creatures is applied ONCE, below, keyed on the
    // realm — a duplicate copy that lived here caused a ×2.25 double-dip for Druidic-aligned
    // commanders and has been removed.)
    str = Math.floor(str * terrainMultFinal);
    if (_tr && Math.abs(terrainMultFinal - 1) > 1e-9)
      _tr.push({ reason: { kind: 'the ground', terrain, multiplier: terrainMultFinal } });
  }
  // ── THE RACE GIFTS ── ELVEN WOODLAND MASTERY: Elven armies of an Elven realm fight +50% in forest and jungle —
  // their home ground. (Raised from +20% this session.) DWARVEN BULWARK: Dwarven armies of a Dwarven realm defend at
  // ×1.5 in any battle (per-unit; applies only on the defending side). Each a row of the race gifts (B-06ae), its own
  // rounded step, in the registry's order (Woodland Mastery's, then the Bulwark's).
  for (const _gift of theStepsTheGiftsOfItsRealmsRaceMakeOnACompany(_ownerRace, {
    theCompanysRace: _unitRace,
    theTerrain: terrain,
    itsSide: ctx?.isAttacker === false ? 'defending' : ctx?.isAttacker === true ? 'attacking' : null,
  })) {
    str = Math.round(str * _gift.theFactor);
    if (_tr) _tr.push({ reason: { ...THE_REASON_EACH_RACE_GIFT_STRENGTHENS_A_COMPANY_BY[_gift.theGift] } });
  }
  // GRAND DESIGN — Pagan (Standing Stones). 2026-09-14: keyed on the DEFENDING REALM, not on a
  // hero being present, so an unled garrison holding forest, jungle or mountain gets the same
  // +25% the description promises — exactly as Dwarven Bulwark already does on the line above.
  {
    const _pagPi = heroChar?.player ?? ctx?.ownerPi ?? null;
    if (
      _pagPi != null &&
      theWonderServesTheRealm(turnContext, _pagPi, 'standing-stones') &&
      ctx?.isAttacker === false &&
      (terrain === 'forest' || terrain === 'jungle' || terrain === 'mountain')
    ) {
      str = Math.round(str * KC_THE_WONDERS_FIGURES_IN_A_BATTLE.theStandingStonesOnTheDefendersForestJungleOrMountain);
      if (_tr) _tr.push({ reason: { kind: 'the standing stones' } });
    }
  }
  // race / alignment `unitStr` discoveries (per unit; owner = leader's realm, or the garrison's
  // owner).
  {
    const _dpi = heroChar?.player ?? ctx?.ownerPi ?? null;
    if (_dpi != null) {
      const _dm = discUnitMult(turnContext, _dpi, army, terrain, ctx, heroChar);
      if (_dm !== 1) {
        str = Math.round(str * _dm);
        if (_tr) _tr.push({ reason: { kind: "the realm's unit discoveries", multiplier: _dm } });
      }
    }
  }
  // EVIL TERROR (2026-09-24): a true strength MODIFIER (×(1−x)), set by weakenTheDefendersByTheTerrorThere at
  // battle start. It used to be faked as pre-battle damage; now that damage lands after every modifier it
  // would have shrunk below the advertised −10%/stack, so it is applied here as the multiplier it is.
  if (army._terrorMult != null && army._terrorMult < 1) {
    str = Math.round(str * army._terrorMult);
    if (_tr) _tr.push({ reason: { kind: 'terror', multiplier: army._terrorMult } });
  }
  // PRE-BATTLE DAMAGE (arrows, battle magic, primal strikes, flak). 2026-09-24 (Toby): in a battle
  // the ladder calls armStr with opts.deferDamage and subtracts the damage in ladderRow AFTER every
  // unit and command modifier — modifiers are fixed when the lines form (after the duel, before
  // magic and archery), and damage no longer gets multiplied by the target's Tactical, kinship,
  // terrain, items… Other callers (intel estimates, bot model) keep the old in-line subtraction.
  if (!opts?.deferDamage) {
    const _preTemp = str;
    str = applyPrebattleDamage(army, str);
    if (_tr && str !== _preTemp)
      _tr.push({ reason: { kind: 'the pre-battle volleys and spells' }, delta: str - _preTemp });
  }
  // Phantasmal Armies (Illusory): the commander's directly-led armies gain +10% per caster level.
  if (heroChar?._phantasmalBonus) {
    str = Math.round(str * (1 + heroChar._phantasmalBonus));
    if (_tr) _tr.push({ reason: { kind: 'phantasmal armies', multiplier: 1 + heroChar._phantasmalBonus } });
  }
  // Magic-item army bonuses carried by the leading commander: the rule registry's "strength: the commander's items"
  // (plan P1-19m), each effect his active items carry, in the stage's order, each step rounded as it goes.
  const _preItems = str;
  // (a caller that keeps its ts-nocheck line may hand a hero without his list: the guard on it stays)
  const heroItems: readonly unknown[] | null | undefined = heroChar?.items;
  if (heroItems?.length) {
    str = theStrengthAfterTheCommandersItems(
      {
        unitType: army.type,
        quality: army.quality,
        isSkeletal: Boolean(army._isSkeletal),
        theRealmsAlignment: playerAlignment,
      },
      activeItems(heroChar),
      str,
    );
  }
  if (_tr && str !== _preItems) _tr.push({ reason: { kind: "the commander's magic items" }, delta: str - _preItems });
  // ── UNIT ABILITIES (force composition) ──
  const abilityM = unitAbilityMult(army, ctx, terrain);
  if (abilityM !== 1) {
    str = Math.round(str * abilityM);
    if (_tr) _tr.push({ reason: { kind: "the unit's ability", unitType: army.type, multiplier: abilityM } });
  }
  // (DRUIDIC — Home of the Wild is a factor of a Druidic realm's whole force in forest and jungle since B-09i, R-352:
  // each battle's force-wide factors, not a step here.)
  // ── LIVE TITLE PERK ── Grand Marshal (land) / Sea Lord (at sea): the title-holder's armies
  // +5%.
  if (heroChar) {
    // Grand Marshal / Sea Lord combat bonuses removed — those titles are now end-of-turn intel
    // lines.
  }
  // (2026-09-23d, Toby: the Druid "creature bond" — +5% per Druid level, to 5, on every Creature /
  // Monster unit led — is RETIRED.)
  // ── DRUID MASTERY (2026-09-24, Toby) ── A Creature or Monster unit fights +20% for every level of
  // Druid its commander holds OVER the minimum needed to lead it (the DRUID_ARMY_LEVELS_P table),
  // counting Druid all the way to 9, capped at +100%. Where the requirement is WAIVED — sd40 Dragon
  // Taming's winged beasts (no creed waives it: R-304, R-351) —
  // the minimum is 0, so every level counts (still capped at +100%). A neutral guard's native
  // command is NOT a waiver: his minimum stays the table level. Psychic Blast (Druid negated) and
  // Curse (his whole Druid halved) cut it exactly as they cut the shortfall check: both read
  // theDruidACommanderLeadsWithInABattle (R-159).
  {
    const _dm = druidMasteryGain(turnContext, heroChar, army, playerAlignment);
    if (_dm.gain > 0) {
      str = Math.round(str * (1 + _dm.gain));
      if (_tr) _tr.push({ reason: { kind: "the commander's druid mastery", multiplier: 1 + _dm.gain } });
    }
  }
  // ── MINOR TITLE army perks ── Naturalist/Beastmaster: primal +5%; Cavalier: cavalry +5%;
  // Ironclad: heavy & fleet +5%.
  // (the minor titles' registry's stage "strength: the commander's minor titles", B-06k: each title's row, on plain
  // values, which the army card asks too)
  if (heroChar) {
    const _titles = theStrengthOfAUnitOnceItsCommandersMinorTitlesLiftIt(str, army.type, (title) =>
      charMinor(turnContext, heroChar, title),
    );
    str = _titles.strength;
    if (_tr)
      _titles.liftedBy.forEach((perk) => {
        _tr.push({ reason: { ...THE_LADDERS_NAME_OF_EACH_MINOR_TITLES_ARMY_PERK[perk] } });
      });
  }
  // Evil Terror: province was terrorised last turn — defending armies -10%
  // (prov is not available in armStr — terror is applied at the call site via _tempStrReduction)
  return str;
}
// One battle row for the strength ladder: `_u` = the unit's armStr (every per-unit modifier, recorded
// in `_tr`), `_cmd` = the command-stage multipliers that actually applied to it, `base` = the
// unit's FINAL per-unit strength fed to battleLineTotal. The battle sites build their rows with
// this, so the ladder and the real total are the same numbers. ctx must be a real object (a bare
// {} would switch on ctx-gated unit abilities).
// 2026-09-24 (Toby): BATTLE TIMING — every unit modifier (armStr) and command multiplier is applied
// to the UNDAMAGED unit first; only then is this battle's pre-battle damage (arrows, battle magic,
// primal strikes, flak) subtracted. `_cmdS` = the figure before damage, `_dmg` = what came off.
export function ladderRow(
  turnContext: TurnContext,
  a: ArmyInABattle,
  hero: HeroInABattle | null | undefined,
  align: string | null | undefined,
  terrain: string | null | undefined,
  ctx: ArmStrContext | null | undefined,
  cmd: readonly (CommandMultiplier | null | undefined)[] | null | undefined,
) {
  const tr: AModifierOfAUnitInTheLadder[] = [];
  const u = ctx
    ? armStr(turnContext, a, hero, align, terrain, Object.assign({}, ctx, { trace: tr }), { deferDamage: true })
    : armStr(turnContext, a, hero, align, terrain, undefined, { deferDamage: true });
  const applied = (cmd ?? []).filter((c): c is CommandMultiplier => Boolean(c && Math.abs(c.m - 1) > 1e-9));
  let s = u;
  applied.forEach((c) => {
    s *= c.m;
  });
  return { a, base: s, s, fly: FLYING_TYPES.has(a.type), _u: u, _tr: tr, _cmd: applied, _cmdS: s, _dmg: 0 };
}
// 2026-09-24 (Toby): the WHOLE-FORCE multipliers (fanaticism, discoveries, morale, the defender's
// position, home ground, orders, sanctuary, consecration) also land before any damage. Each unit's
// undamaged figure (_cmdS) is multiplied by the side's force product F, THEN this battle's pre-battle
// damage comes off (floored at 25% of that figure), THEN the battle lines weight the units. Returns
// the side's final strength; the rows keep every stage for the ladder.
// opts (2026-10-11): {terrain, tac, enemy, enemyTac, out} — the grid is built here, on the finished
// figures, and handed back through opts.out.grid for the report and the ladder.
export function finishSide(
  rows: (ReturnType<typeof ladderRow> & { _F?: number; _fPre?: number; _fPost?: number })[],
  width: number,
  flank: boolean,
  forceMods: readonly ({ m: number } | null | undefined)[] | null | undefined,
  opts?: {
    terrain?: string | null;
    tac?: number | null;
    enemy?: BattleGridOptions['enemy'];
    enemyTac?: number | null;
    out?: { grid?: BattleGrid } | null;
  } | null,
) {
  const F = (forceMods ?? []).reduce((p, x) => p * (x && isFinite(x.m) ? x.m : 1), 1);
  rows.forEach((r) => {
    const pre = r._cmdS * F,
      post = applyPrebattleDamage(r.a, pre);
    r._F = F;
    r._fPre = pre;
    r._fPost = post;
    r._dmg = pre - post;
    r.base = post;
    r.s = post;
  });
  opts ??= {};
  const g = battleGrid(rows, width, (opts.terrain ?? '') || null, {
    flank,
    tac: opts.tac,
    enemy: opts.enemy,
    enemyTac: opts.enemyTac,
  });
  if (opts.out) opts.out.grid = g;
  return g.total;
}
