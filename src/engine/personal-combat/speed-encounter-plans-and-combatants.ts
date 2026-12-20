import { NPC_SCHOOL_SPELL } from '../army-tables.ts';
import { temperOf, theRowOfATemperByItsName } from '../world/tables.ts';
import { GUARDIAN_BODY_CAP_PCT, _escapesTheEnd } from '../names.ts';
import { monsterCat } from '../rules-on-plain-values/a-guardians-kind-and-the-label-a-player-reads-it-by.ts';
import {
  doesARealmsAlignmentFillItsHeroWithHolyWrath,
  doesASwornHerosBondForbidHimSpellsInTheFight,
  isAHeroOfTheAlignmentUndeadInPersonalCombat,
} from '../rules/the-registry-of-alignment-abilities.ts';
import { doesTheRealmCrusadeAgainst } from '../realms/relations-and-captures.ts';
import type { AVow } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { activeItems, effTemper } from '../items/equipment.ts';
import { guardianPassives } from '../heroes/skills-and-hp.ts';
import {
  KC_A_FIGHTERS_HIT_POINTS_AS_HE_ENTERS_A_PERSONAL_COMBAT,
  KC_A_FIGHTERS_SPEED_IN_PERSONAL_COMBAT,
  KC_A_GUARDIANS_PLAN_IN_PERSONAL_COMBAT,
  KC_THE_CHANCE_A_FIGHTER_CHANGES_RANGE_IN_PERSONAL_COMBAT,
  KC_THE_ENCOUNTER_PLAN_OF_A_HERO_WITH_NO_ORDERS,
  KC_THE_MASTERY_PERKS_OF_MELEE_AND_ARCHERY_IN_PERSONAL_COMBAT,
  KC_THE_MOST_HP_OF_A_FIGHTER_WHOSE_RECORD_HOLDS_NONE,
} from '../../content/kingdoms-call-data.ts';
import { dedupeItemsByName } from '../rules-on-plain-values/the-level-a-heros-skill-counts-at-and-his-items-each-name-once.ts';
import { pcArmourMerge, pcArmourOf } from './helpers.ts';
import { whatAGuardiansGradesCapDoesBesideHisOwn } from '../rules/the-registry-of-guardian-perks.ts';
import {
  anItemIsACombatItem,
  theDamageAMithrilSuitTurnsAside,
  theItemsMakeTheirBearerFightInMithril,
  whatRidersSetInTheRidersAFighterWears,
} from '../rules/the-registry-of-magic-item-effects.ts';
import { rng } from '../dice-and-army-names.ts';
import { pcSkillCap, perkTier, skillLevel } from '../titles/perks.ts';
import {
  theLevelsARealmsDiscoveriesAddToAFightersSkills,
  whatARealmsDiscoveriesAddToAFightersMithril,
} from '../rules/the-registry-of-discovery-effects.ts';
import { charMinor } from '../titles/title-holders-and-battle-merit.ts';
import { theLevelsAHerosTitlesAddToHisSkillInAPersonalCombat } from '../rules/the-registry-of-the-minor-titles-perks.ts';
import type { AMinorTitlesSlug } from '../../content/the-minor-titles-their-keys-names-perks-requirements-and-how-each-holder-is-found.ts';
import {
  effStat,
  isHiddenByInvisibilityFrom,
  theLevelsAHerosCompanionsAddAsTheTurnStands,
} from '../heroes/effective-skills-and-hidden-heroes.ts';
import { theCompanionsOfAHero } from '../rules-on-plain-values/a-heros-companions-the-other-living-heroes-of-his-realm-and-its-allies-in-his-province.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import type { TurnContext } from '../turn/context.ts';
import type { TheSituationAHerosSkillIsReadIn } from '../rules/the-registry-of-content-effects.ts';
import type { NarrativeLine } from '../turn/events-and-their-audiences.ts';
import {
  theDuelStanceAVowsBondHoldsAHeroTo,
  theVowAHeroHolds,
} from '../rules-on-plain-values/the-vow-a-hero-holds-and-the-vows-still-free-among-his-realms-heroes.ts';
import type {
  AFighterInAPersonalCombat,
  AFightersStatus,
  AGuardianAsHisFighterIsBuilt,
  AGuardiansSpecial,
  AHeroAsAFightTakesHim,
  TheRidersOfAnItemOrAPerk,
} from './helpers.ts';

// Its types (plan P1-10b11): each parameter typed as wide as the body's guards (plan P1-10's Decision 2), so each guard
// stays; the fighter both builders make is AFighterInAPersonalCombat (a-fighter-in-a-personal-combat-and-the-wards-he-
// wears.ts), and a table read by any name is read through a typed local inside its function.
/** A hero as the builder guards his hit points: a hero staged without them enters at his maximum. */
interface AHeroAsHisHitPointsAreGuarded {
  readonly hp?: number | null | undefined;
}
/** A fighter as the speed and range rules read him. */
type AFighterAsHisSpeedIsRead = Pick<
  AFighterInAPersonalCombat,
  'kind' | 'speedName' | 'speedBonus' | 'archery' | 'archeryRaw' | 'ranged' | 'temper'
>;
/** The turn's context as the encounter plans read it: the state, and the bots' realms (none in a context a caller
 *  stages without them). */
type TheContextAsTheEncounterPlansReadIt = Pick<TurnContext, 'G'> & {
  readonly _botPlayerIdx?: ReadonlySet<number> | null | undefined;
};
/** An item as the riders are read from it: its name and its effect's rider. */
interface AnItemAsItsRidersAreRead {
  readonly name?: string | undefined;
  readonly effect?: { readonly pc?: TheRidersOfAnItemOrAPerk | null | undefined } | null | undefined;
}
/** An item as the fighter's builder tests its kind. */
interface AnItemAsItsKindIsTested {
  readonly effect?: { readonly stat?: string | undefined } | null | undefined;
}

// ── PERSONAL COMBAT: SPEED, ENCOUNTER PLANS AND COMBATANTS (plan P1-08e: lifted out of resolveTurn) ────
// The engine's overview, then who acts first and who can change range (speed), the plan an un-ordered character fights
// by (autoEncounterPlan, ensureEncounterPlan) and their answer to a challenge (duelStanceOf), and the two combatant
// builders: a character (pcCharCombatant) and a guardian (pcMonsterCombatant), with their passives and item riders.
// autoEncounterPlan, ensureEncounterPlan and pcCharCombatant take the turn's context first (src/engine/turn/context.ts); the rest read no
// turn state.
// ====
// UNIFIED PERSONAL COMBAT ENGINE (character-vs-character duels AND monster/feature encounters)
// ---------------------------------------------------------------------------- A "personal
// combat" is a round-based, hit-point duel between two Combatants. Each Combatant is either a
// CHARACTER (uses effStat skills + their Encounter Plan tactics) or a MONSTER (uses its own
// melee/archery/hp/spells + a simple AI). Every round each side performs the next tactic in its
// plan, resolving to-hit, damage, and any status effects. Combat spells are dispatched to
// pcCastCombatSpell(), which is where the CSV "Personal combat effect" for each spell lives.
//
// This engine is intentionally data-driven via a shared STATUS block so new spell effects can be
// added without touching the round loop:
// hp, maxHp current / maximum hit points
// stun rounds the combatant cannot act
// hitPenalty % penalty to this combatant's own to-hit (decays 5%/round)
// dodge incoming-attack difficulty multiplier vs THIS combatant
// (1 = normal, 0.5 = twice as hard to hit — Invisibility)
// meleeHalvedRounds his own turns this combatant's melee damage is halved (Spiritwrack)
// silenceRounds rounds this combatant cannot cast or use archery (a scroll or bell: the action is lost)
// wrackRounds his own turns this combatant is bound by Spiritwrack (the action waits: R-478, R-479)
// dot: [{dmg, rounds, source}] damage-over-time stacks applied at round start (Fireball etc.)
// mirrorImages decoy hits that soak incoming melee/arrows (Mirror Image)
// freeAttacksForFoe attacker gets this many un-retaliated strikes (Psychic Blast)
// fleeBonus flat % added to this combatant's flee attempts
// bestAbilityHalved flags that Curse has halved their best combat ability
// ----------------------------------------------------------------------------

// ── Speed model ────
// Numeric speed decides who acts first each round and whether a combatant can change range
// (advance to firing range, or break away from melee to fire).
// monsters: fast 3 / medium 2 / slow 1 characters: 2 + any bonus (their figures are content's row,
// KC_A_FIGHTERS_SPEED_IN_PERSONAL_COMBAT, B-06bo)
export function pcSpeedOf(cbt: AFighterAsHisSpeedIsRead | null | undefined) {
  if (!cbt) return KC_A_FIGHTERS_SPEED_IN_PERSONAL_COMBAT.theSpeedOfNoFighter;
  const speeds: Readonly<Partial<Record<string, number>>> =
    KC_A_FIGHTERS_SPEED_IN_PERSONAL_COMBAT.theSpeedOfAGuardianByHisPace;
  if (cbt.kind === 'monster')
    return (
      (speeds[(cbt.speedName ?? '') || 'medium'] ?? 0) ||
      KC_A_FIGHTERS_SPEED_IN_PERSONAL_COMBAT.theSpeedOfAGuardianOfAPaceTheTableHoldsNot
    );
  return KC_A_FIGHTERS_SPEED_IN_PERSONAL_COMBAT.theSpeedOfAHeroBeforeHisBonus + (Number(cbt.speedBonus) || 0);
}
export function pcHasRanged(cbt: AFighterAsHisSpeedIsRead | null | undefined) {
  if (!cbt) return false;
  if (cbt.kind === 'monster') return (cbt.archery || 0) > 0 || !!cbt.ranged;
  return (cbt.archery || 0) > 0;
}
export const PC_RANGES = ['spell', 'bow', 'melee'];
export function pcRangeStep(from: string, dir: number) {
  const i = Math.max(0, Math.min(2, PC_RANGES.indexOf(from) + dir));
  return PC_RANGES[i];
}
// ARCHERY FIELDCRAFT: each point of a character's raw Archery adds this much to both range checks (melee-flight-and-archery.ts
// tells the rule, beside the parting shot).
export const ARCHERY_FIELDCRAFT_PCT =
  KC_THE_CHANCE_A_FIGHTER_CHANGES_RANGE_IN_PERSONAL_COMBAT.theRiseEachLevelOfHisRawArcheryGives;
// Chance to change range. Advancing into firing range is a test of one's own speed; breaking back
// out of melee is an opposed contest — a faster foe pins you in place. Its figures are content's row
// (KC_THE_CHANCE_A_FIGHTER_CHANGES_RANGE_IN_PERSONAL_COMBAT, B-06bo).
export function pcMoveCheck(actor: AFighterAsHisSpeedIsRead, foe: AFighterAsHisSpeedIsRead, mode: string) {
  const theRow = KC_THE_CHANCE_A_FIGHTER_CHANGES_RANGE_IN_PERSONAL_COMBAT;
  const a = pcSpeedOf(actor),
    f = pcSpeedOf(foe);
  // a slow guardian is not penalised when ADVANCING to firing range (counts as medium).
  const aAdv = actor.kind === 'monster' ? Math.max(theRow.theSpeedASlowGuardianAdvancesAt, a) : a;
  let chance =
    mode === 'withdraw'
      ? theRow.theChanceToBreakAwayFromAFoeOfHisOwnSpeed +
        theRow.theChangeEachStepOfSpeedGivesABreakAway * (a - f) +
        temperOf(actor.temper).withdrawMod
      : theRow.theChanceToAdvanceAtTheSpeedNamed +
        theRow.theRiseEachStepOfSpeedGivesAnAdvance * (aAdv - theRow.theSpeedAnAdvanceIsMeasuredFrom);
  // FIELDCRAFT — a trained archer is good at KEEPING range, not only at shooting from it.
  if (actor.kind === 'character') {
    const _arc = actor.archeryRaw ?? (actor.archery || 0);
    if (_arc > 0) chance += ARCHERY_FIELDCRAFT_PCT * _arc;
  }
  return Math.max(theRow.theLeast, Math.min(theRow.theMost, chance));
}

// --- NPC encounter plans ---------------------------------------------------- Neutral guards and
// wandering heroes never receive orders, so they need a plan of their own. It is built from their
// skills — best weapon first, opening with magic since every combat starts at spell range — and
// from their Temper. Berserk and Brave commit to a fight
// (aggressive actions, no Flee anywhere), so they will ISSUE a pre-battle challenge.
// Cautious and Cowardly open with Flee, so they REFUSE a challenge rather than risk single combat
// — trading 20% of their force's strength for their commander's life.
export const NPC_SPELL_BY_SCHOOL = { ...NPC_SCHOOL_SPELL };
export function autoEncounterPlan(turnContext: Pick<TurnContext, 'G'>, ch: AHeroAsAFightTakesHim) {
  const spellOfSchool: Readonly<Partial<Record<string, string>>> = NPC_SPELL_BY_SCHOOL;
  const melee = effStat(turnContext, ch, 'melee'),
    arch = effStat(turnContext, ch, 'archery');
  // NOT a copy of KC_MAGIC_SCHOOLS/KC_SKILLS: this ORDER is the tie-break priority. Leave it hand-kept (2026-09-27).
  const schools = ['elemental', 'necromancy', 'psychic', 'white', 'illusory'];
  const bestSchool = schools.reduce(
    (b, sk) => (effStat(turnContext, ch, sk) > effStat(turnContext, ch, b) ? sk : b),
    'elemental',
  );
  const magic = effStat(turnContext, ch, bestSchool);
  const traits = temperOf(effTemper(ch)); // equipped temper item overrides
  const avoids = traits.anAutoPlanKeepsAnExit;
  // ── BATTLE-MAGIC tactics (pre-battle phase only; the personal-combat plan-filter strips CS:).
  // ── a neutral hero should put every spell they know to good use when a player attacks. List a
  // CS: entry for EVERY battle-capable school they have skill in, strongest first, so
  // pickBattleSpell casts the best USEFUL spell against whatever the enemy actually fields
  // (illusory has no battle spells, so it is skipped here — but still used in personal combat).
  const battlePlan = ['elemental', 'necromancy', 'psychic', 'white']
    .filter((s) => effStat(turnContext, ch, s) > 0)
    .sort((a, b) => effStat(turnContext, ch, b) - effStat(turnContext, ch, a))
    .map((s) => 'CS:' + s);
  // ── PERSONAL-COMBAT tactics (the 6-action budget). ──
  const plan: string[] = [];
  // A CA: spell so they also cast in a personal encounter/duel (the plan-filter keeps CA:).
  if (magic > 0) plan.push(`CA:${String(spellOfSchool[bestSchool])}`);
  // Sept 2026 (bot hunter tactics): a player-led (bot) character readies a SECOND spell — the
  // per-fight cap allows two from level 2 — from a second school they know.
  // 2026-09-27 (Toby item 2): ONE ATTEMPT PER DISTINCT SPELL. The old line pushed the SAME spell
  // a second time whenever the best school stood at 2+ ("Lightning Bolt, Lightning Bolt"), which
  // is what Toby was seeing in bot plans. A second CA: entry is now added only when it is a
  // DIFFERENT spell — the next school the hero actually knows — whatever the best school's level.
  if (ch.player != null && magic > 0) {
    const second = schools
      .filter((s) => s !== bestSchool && effStat(turnContext, ch, s) > 0)
      .sort((x, y) => effStat(turnContext, ch, y) - effStat(turnContext, ch, x))[0];
    if (second && spellOfSchool[second] && spellOfSchool[second] !== spellOfSchool[bestSchool])
      plan.push(`CA:${spellOfSchool[second]}`);
  }
  // Final guard on the spell slots (2026-09-27, Toby item 2): whatever built the list above, no
  // spell may be attempted twice in one plan. Done here, before the bow and blade actions fill
  // the budget, so a dropped duplicate frees a real action rather than leaving a short plan.
  {
    const _seen = new Set<string>();
    for (let i = plan.length - 1; i >= 0; i--) {
      const s = String(plan[i]).toUpperCase();
      if (!s.startsWith('CA:')) continue;
      if (_seen.has(s)) plan.splice(i, 1);
      else _seen.add(s);
    }
  }
  if (arch > 0) {
    // A Berserk charges regardless; everyone else works the bow while the range allows it.
    const shots = traits.anAutoPlanChargesFiringOnce
      ? 1
      : arch >= melee
        ? KC_THE_ENCOUNTER_PLAN_OF_A_HERO_WITH_NO_ORDERS.theShotsAnArcherOpensWith
        : 1;
    for (let i = 0; i < shots; i++) plan.push('FI');
  }
  while (
    plan.length <
    (avoids
      ? KC_THE_ENCOUNTER_PLAN_OF_A_HERO_WITH_NO_ORDERS.theActionsAWaryHeroFillsWithBlows
      : KC_THE_ENCOUNTER_PLAN_OF_A_HERO_WITH_NO_ORDERS.theActionsOfHisPlan)
  )
    plan.push('ME');
  // A wary NPC keeps an exit in hand — but at the END of the plan, not the start. Duel avoidance
  // is the Duel Stance's job now; putting FL first here would make them bolt from every monster
  // and character encounter on the opening action.
  if (avoids) plan.push('FL');
  // CS: entries lead (battle phase reads them first); the 6-action combat plan follows.
  return [...battlePlan, ...plan.slice(0, KC_THE_ENCOUNTER_PLAN_OF_A_HERO_WITH_NO_ORDERS.theActionsOfHisPlan)];
}
// How a commander answers the call to single combat, set per character in the player portal.
// 'challenge' — rides out and demands a duel 'accept' — will not initiate, but answers a
// challenge 'refuse' — will not duel; costs their force 20% strength if challenged (a player's
// default since 2026-10-13, Toby: a hero with no stance set no longer answers a challenge)
export const DUEL_STANCES_P = ['challenge', 'accept', 'refuse'];
/** How a commander with no orders answers single combat by the temper he fights with (his temper's row); a temper of no
 *  stance of its own, or a name no row has, accepts. */
function theDuelStanceOfAHeroWithNoOrdersByHisTemper(ch: AHeroAsAFightTakesHim) {
  // (a name like an object's own key, `constructor`, also accepts, where before B-06ai it gave NaN: no temper is named so)
  return (theRowOfATemperByItsName(effTemper(ch))?.theDuelStanceOfAHeroWithNoOrders ?? '') || 'accept';
}
export function duelStanceOf(ch: Character | null | undefined) {
  // B-09b: a vow whose bond holds him to a stance (the Vow of the Banner's Challenge) overrides any his orders set
  const theStanceHisVowHoldsHimTo = ch ? theDuelStanceAVowsBondHoldsAHeroTo(ch) : null;
  if (theStanceHisVowHoldsHimTo !== null) return theStanceHisVowHoldsHimTo;
  const v = ch?.encounterPlan?.duelStance;
  if (v !== undefined && DUEL_STANCES_P.includes(v)) return v; // no stance is in the list
  // NPC commanders have no orders, so Temper decides — across all THREE stances, not just the two
  // extremes. Berserk and Brave ride out and demand single combat; Cautious will answer a
  // challenge but won't issue one; only the Cowardly refuse outright and shame their own ranks.
  if (ch?.player === null) return theDuelStanceOfAHeroWithNoOrdersByHisTemper(ch);
  return 'refuse';
}

// Give any un-ordered character (player === null) a plan the moment one is needed.
export function ensureEncounterPlan(
  turnContext: TheContextAsTheEncounterPlansReadIt,
  ch: AHeroAsAFightTakesHim | null | undefined,
) {
  const { _botPlayerIdx } = turnContext;
  if (!ch) return null;
  const stances: readonly (string | undefined)[] = DUEL_STANCES_P; // a stance that may be missing is looked up as it is
  const t = ch.encounterPlan?.tactics;
  // Auto-plan NEUTRAL characters (NPCs) — and BOT-controlled ones with no tactics, whose realm sends no
  // auto plan through the portal's door (B-17o2). Without this a bot commander casts no battle magic and fights duels with
  // no tactics.
  const isBotCh = ch.player != null && _botPlayerIdx?.has(ch.player);
  if ((ch.player === null || isBotCh) && (!Array.isArray(t) || t.length === 0)) {
    const kept =
      ch.encounterPlan?._botStance && stances.includes(ch.encounterPlan.duelStance)
        ? ch.encounterPlan.duelStance
        : null; // Sept 2026: a bot's own stance (botSetDuelStances) is a judgement, not a temper
    ch.encounterPlan = {
      tactics: autoEncounterPlan(turnContext, ch),
      notes: '',
      _auto: true,
      duelStance: (kept ?? '') || theDuelStanceOfAHeroWithNoOrdersByHisTemper(ch),
      _botStance: !!kept,
    };
  }
  return ch.encounterPlan;
}

/** The line a sworn hero's vow writes as a personal combat begins, where it lifts his Melee or Archery in it (B-09b: a
 *  vow's boon of the situation, the alignment abilities' registry): the levels more than he counts each anywhere else,
 *  or null when his vow lifts neither (no vow, a situation of no such boon, or the skill already at its ceiling). */
export function theLineOfASwornHerosVowThatLiftsHisSkillsInAFight(
  turnContext: { readonly G: Parameters<typeof effStat>[0]['G'] },
  ch: AHeroAsAFightTakesHim,
  theSituation: TheSituationAHerosSkillIsReadIn,
): Extract<NarrativeLine, { kind: "a sworn hero's vow lifts his skills for the fight" }> | null {
  const theVow = theVowAHeroHolds(ch);
  if (theVow === null) return null;
  // the levels his companions add there are theirs, not his vow's (Fellowship of the Table, B-09c1)
  const more = (skill: string) =>
    effStat(turnContext, ch, skill, theSituation) -
    theLevelsAHerosCompanionsAddAsTheTurnStands(turnContext, ch, skill, theSituation) -
    effStat(turnContext, ch, skill, 'any');
  const theMeleeLevelsMore = more('melee'),
    theArcheryLevelsMore = more('archery');
  if (theMeleeLevelsMore <= 0 && theArcheryLevelsMore <= 0) return null;
  return {
    kind: "a sworn hero's vow lifts his skills for the fight",
    heroName: ch.name,
    theVow,
    theMeleeLevelsMore,
    theArcheryLevelsMore,
  };
}

/** The line of a hero whose companions raise his Melee in a fight's situation (B-09c1: Fellowship of the Table against a
 *  lair's guardians, R-270), or none when they raise it by nothing: the levels they add there, and the companion of
 *  the best Melee anywhere (the first of them among equals), whose Melee the rule reads, named unless Invisibility hides
 *  him from the hero's realm (an ally's hero: R-158, R-119); hidden, he counts all the same. */
export function theLineOfAHerosCompanionsWhoRaiseHisMeleeInAFight(
  turnContext: Pick<TurnContext, 'G'>,
  ch: AHeroAsAFightTakesHim,
  theSituation: TheSituationAHerosSkillIsReadIn,
): Extract<NarrativeLine, { kind: "a hero's companion fights beside him against a lair's guardians" }> | null {
  const theMeleeLevelsMore = theLevelsAHerosCompanionsAddAsTheTurnStands(turnContext, ch, 'melee', theSituation);
  if (theMeleeLevelsMore <= 0) return null;
  let theBest:
      (Parameters<typeof isHiddenByInvisibilityFrom>[1] & { readonly name?: string | null | undefined }) | null = null,
    hisMelee = -1;
  for (const o of theCompanionsOfAHero(ch, turnContext.G.characters, turnContext.G.relations)) {
    const m = effStat(turnContext, o, 'melee');
    if (m > hisMelee) {
      theBest = o;
      hisMelee = m;
    }
  }
  return {
    kind: "a hero's companion fights beside him against a lair's guardians",
    heroName: ch.name,
    companionName: isHiddenByInvisibilityFrom(turnContext, theBest, ch.player) ? null : (theBest?.name ?? ''),
    theMeleeLevelsMore,
  };
}

// --- Combatant builders -----------------------------------------------------
export function pcNewStatus(): AFightersStatus {
  return {
    stun: 0,
    hitPenalty: 0,
    dodge: 1,
    meleeHalvedRounds: 0,
    silenceRounds: 0,
    wrackRounds: 0,
    dot: [],
    mirrorImages: 0,
    freeAttacksForFoe: 0,
    fleeBonus: 0,
    fleePenalty: 0,
    reflect: 0,
    absorb: 0,
    incomingDmgBonus: 0,
    bestAbilityHalved: false,
    nextAttackFails: 0,
    hitPenaltyFixed: 0, // a to-hit penalty that lasts the whole fight (does NOT fade 5%/round)
    _pending: [],
  }; // riders waiting to take hold at the start of the next round
}
/** The vow a hero holds when its bond forbids him every spell in a fight of the situation given, or undefined. */
function theVowThatForbidsHisSpellsIn(
  ch: AHeroAsAFightTakesHim,
  theSituation: TheSituationAHerosSkillIsReadIn,
): AVow | undefined {
  const theVow = theVowAHeroHolds(ch);
  return theVow !== null && doesASwornHerosBondForbidHimSpellsInTheFight(theVow, theSituation) ? theVow : undefined;
}

/** Holy wrath (B-09e, R-299, R-301, R-302), as a personal combat opens (resolvePersonalCombat): each of two heroes whose
 *  realm's alignment fills him with wrath against the other (a hero serving a Divine realm, against a hero of a realm it
 *  crusades against) fights at the Melee he would without it, the levels higher, within 9, a hero trained past 5 too
 *  (R-433, an exception to R-261; his trained level unchanged), and his melee blows do the share more harm (pcMeleeDamage). Every fight between two heroes, the duel before a battle too. The
 *  lines that name it, in the order the fighters are handed. */
export function eachHeroTakesUpHisHolyWrath(
  turnContext: Pick<TurnContext, 'G'>,
  A: AFighterInAPersonalCombat,
  B: AFighterInAPersonalCombat,
): Extract<NarrativeLine, { kind: 'holy wrath fills a hero for the fight' }>[] {
  const lines: Extract<NarrativeLine, { kind: 'holy wrath fills a hero for the fight' }>[] = [];
  if (A.kind !== 'character' || B.kind !== 'character') return lines;
  for (const [me, foe] of [
    [A, B],
    [B, A],
  ] as const) {
    const theWrath = doesARealmsAlignmentFillItsHeroWithHolyWrath(
      me.player == null ? null : turnContext.G.players[me.player]?.alignment,
      { isTheFoesRealmOneHisRealmCrusadesAgainst: doesTheRealmCrusadeAgainst(turnContext, me.player, foe.player) },
    );
    if (theWrath === null) continue;
    // the Melee the fight reads (the higher of the sheet's and his trained level, as pcHitSkill reads it) rises by the
    // levels, within 9, a hero trained past 5 too (R-433, an exception to R-261); the sheet's rises alike (a Challenge
    // reads it); the line says how far the Melee the fight reads rose
    const theMeleeTheFightReadsBefore = Math.max(me.meleeRaw ?? 0, me.melee);
    me.melee = pcSkillCap(me.melee + theWrath.theMeleeLevelsMore);
    me.meleeRaw = pcSkillCap(theMeleeTheFightReadsBefore + theWrath.theMeleeLevelsMore);
    me.theFactorHisHolyWrathMultipliesHisBlowsBy = theWrath.theFactorOfHisBlows;
    lines.push({
      kind: 'holy wrath fills a hero for the fight',
      heroName: me.name,
      foeName: foe.name,
      theMeleeLevelsMore: me.meleeRaw - theMeleeTheFightReadsBefore,
      theShareOfHarmMore: theWrath.theShareOfHarmMore,
    });
  }
  return lines;
}

export function pcCharCombatant(
  turnContext: TurnContext,
  ch: AHeroAsAFightTakesHim,
  theSituation: TheSituationAHerosSkillIsReadIn,
) {
  ensureEncounterPlan(turnContext, ch);
  const theHeroAsHisHitPointsAreGuarded: AHeroAsHisHitPointsAreGuarded = ch;
  const maxHp = ch.maxHp || KC_THE_MOST_HP_OF_A_FIGHTER_WHOSE_RECORD_HOLDS_NONE;
  // Rage (AK §2.4): a Berserker shrugs off pain.
  const rg = temperOf(effTemper(ch)).rageHp;
  const rageHp = rg ? rng(rg[0], rg[1]) : 0;
  /** Whether he holds a minor title (the holders worked out at the turn's start). */
  const heHoldsTheTitle = (theTitle: AMinorTitlesSlug) => charMinor(turnContext, ch, theTitle);
  const cbt: AFighterInAPersonalCombat = {
    kind: 'character',
    ref: ch,
    name: ch.name,
    player: ch.player,
    // the unkillable wanderer never enters a fight at 0 HP (a stale 0 from a past escape would
    // end it before round 1).
    hp:
      ((theHeroAsHisHitPointsAreGuarded.hp ?? maxHp) <= 0 && _escapesTheEnd(ch)
        ? Math.max(
            1,
            Math.round(
              maxHp /
                KC_A_FIGHTERS_HIT_POINTS_AS_HE_ENTERS_A_PERSONAL_COMBAT.theNumberAWandererAtNoneHasHisMostHpDividedBy,
            ),
          )
        : (theHeroAsHisHitPointsAreGuarded.hp ?? maxHp)) + rageHp,
    maxHp: maxHp + rageHp,
    // LEVEL 6+ SKILL PERKS — Champion (melee) / Master Archer (archery): +1 per level past 5.
    // 2026-09-26 (Toby item 3) — THE CEILING OF 9 IS THE CEILING. effSkillOf already clamps
    // training + items + aura to SKILL_MAX, but the minor titles (Duelist, Widowmaker, Relic
    // Hunter) and sd37 Veteran Training were added AFTERWARDS and so rode straight past it: a
    // Melee 4 hero with +5 of items and two of those bonuses fought at "Melee 11 (4 +7 bonus)".
    // Every one of those figures now goes through pcSkillCap, so nothing a character carries or
    // holds can put Melee or Archery above 9 in a duel — for the hit chance OR for the damage.
    // The titles: the minor titles' registry's since B-06j (the Duelist, the Marksman, the Widowmaker, the Relic-Hunter).
    melee: pcSkillCap(
      effStat(turnContext, ch, 'melee', theSituation) +
        theLevelsAHerosTitlesAddToHisSkillInAPersonalCombat('melee', heHoldsTheTitle) +
        (ch.player != null ? theLevelsARealmsDiscoveriesAddToAFightersSkills(turnContext.G.players[ch.player]) : 0),
    ), // Veteran Training (the discoveries' registry's since plan P1-19ac)
    archery: pcSkillCap(
      effStat(turnContext, ch, 'archery', theSituation) +
        theLevelsAHerosTitlesAddToHisSkillInAPersonalCombat('archery', heHoldsTheTitle) +
        (ch.player != null ? theLevelsARealmsDiscoveriesAddToAFightersSkills(turnContext.G.players[ch.player]) : 0),
    ), // Veteran Training (the discoveries' registry's since plan P1-19ac)
    // Damage scales on the raw 1–9 level (levels 6–9 exist above the effStat cap of 5) — but an
    // item, aura or title that raises the skill now counts too, so a "+2 Melee" blade is felt in
    // the DAMAGE as well as the hit chance. Whichever is higher wins; nothing is lost either way.
    meleeRaw: pcSkillCap(
      Math.max(
        skillLevel(ch, 'melee'),
        effStat(turnContext, ch, 'melee', theSituation) +
          theLevelsAHerosTitlesAddToHisSkillInAPersonalCombat('melee', heHoldsTheTitle) +
          (ch.player != null ? theLevelsARealmsDiscoveriesAddToAFightersSkills(turnContext.G.players[ch.player]) : 0),
      ),
    ),
    archeryRaw: pcSkillCap(
      Math.max(
        skillLevel(ch, 'archery'),
        effStat(turnContext, ch, 'archery', theSituation) +
          theLevelsAHerosTitlesAddToHisSkillInAPersonalCombat('archery', heHoldsTheTitle) +
          (ch.player != null ? theLevelsARealmsDiscoveriesAddToAFightersSkills(turnContext.G.players[ch.player]) : 0),
      ),
    ),
    // the character's OWN trained level, so the narrative can say why "Archery 6" exceeds what
    // the sheet shows (items, titles, discoveries, aura, mastery perks).
    meleeBase: skillLevel(ch, 'melee'),
    archeryBase: skillLevel(ch, 'archery'),
    temper: effTemper(ch),
    alignment: ch.alignment, // an equipped temper item overrides the wearer's own
    school: {
      white: effStat(turnContext, ch, 'white', theSituation),
      psychic: effStat(turnContext, ch, 'psychic', theSituation),
      illusory: effStat(turnContext, ch, 'illusory', theSituation),
      elemental: effStat(turnContext, ch, 'elemental', theSituation),
      necromancy: effStat(turnContext, ch, 'necromancy', theSituation),
    },
    tactics: (ch.encounterPlan?.tactics ?? ['ME']).slice(),
    tacIdx: 0,
    planExhausted: false,
    neverFlees: false,
    speedBonus: 0,
    specials: [],
    mithril: theItemsMakeTheirBearerFightInMithril(activeItems(ch)), // −2 melee damage taken (the items' registry, plan P1-19q)
    mithrilDR:
      theDamageAMithrilSuitTurnsAside() +
      (ch.player != null ? whatARealmsDiscoveriesAddToAFightersMithril(turnContext.G.players[ch.player]) : 0), // the suit's 2 (the items' registry), and Mithril Craft's `extra` on top (the discoveries' registry, plan P1-19ac)
    combatItems: dedupeItemsByName(activeItems(ch)).filter((it: AnItemAsItsKindIsTested) => anItemIsACombatItem(it)), // once-per-fight potions/scrolls (the items' registry, plan P1-19s)
    arm: pcArmourOf(activeItems(ch)), // worn armour wards (see pcArmourOf / pcTakeHit)
    status: pcNewStatus(),
    castSpells: [],
    castSchool: {}, // per-combat spell limits
    // B-09b: the vow whose bond forbids him every spell in this fight (the Champion's, against another hero outside a
    // battle's duel; the alignment abilities' registry's runner, handed his vow), or none
    theVowThatForbidsHisSpells: theVowThatForbidsHisSpellsIn(ch, theSituation),
    isUndead: isAHeroOfTheAlignmentUndeadInPersonalCombat(ch.alignment), // his own alignment's row (P1-19ax2)
    // ── LEVEL 6/8 SKILL PERKS (personal combat) ──
    // Math.max(raw, effStat+minors) versions above — "+2 Melee" items never reached the damage
    // roll.)
    perkParry: perkTier(ch, 'melee') >= 1, // MELEE L6 — Parry
    perkCounter:
      perkTier(ch, 'melee') >=
      KC_THE_MASTERY_PERKS_OF_MELEE_AND_ARCHERY_IN_PERSONAL_COMBAT.theMasteryTierOfMeleeThatCounterattacks, // MELEE L8 — Counterattack
    perkImpale: perkTier(ch, 'archery') >= 1, // ARCHERY L6 — Impalement
    perkTrueshot:
      perkTier(ch, 'archery') >=
      KC_THE_MASTERY_PERKS_OF_MELEE_AND_ARCHERY_IN_PERSONAL_COMBAT.theMasteryTierOfArcheryThatTakesTrueshot, // ARCHERY L8 — Trueshot
    perkElemArmour: perkTier(ch, 'elemental') >= 1, // ELEMENTAL L6 — Elemental Armour
  };
  pcApplyItemFx(cbt, activeItems(ch)); // weapons / helms / cloaks / rings / amulets with combat riders
  return cbt;
}
// A monster's default action plan. Monsters get Fire actions only if they actually have a ranged
// attack (archery > 0, or an explicit `ranged` flag), and each of their special abilities appears
// in the plan as an MS: action — the monster equivalent of Cast. Plans run longer than a
// character's six so the creature stays unpredictable; when it runs out it simply keeps swinging,
// because monsters never flee. 2026-09-15: does this ability restore the guardian's OWN health?
// Tested with the very same patterns pcMonsterSpecial parses the heal out of, so the detector and
// the effect can never disagree — an ability this returns true for is exactly an ability that
// would heal.
// (A `drain` PASSIVE — Undying Thirst, Sanguine Feeding — is not an ability on the plan and is not
// covered here; it leeches a share of each melee blow and is unchanged.)
export function pcSpecialHealsSelf(sp: Pick<AGuardiansSpecial, 'effect'> | null | undefined) {
  const eff = sp?.effect ?? '';
  return /heals half/i.test(eff) || /(?:regains|gains)\s*\+?\d+\s*HP/i.test(eff) || /heal|regenerat/i.test(eff);
}
export function pcMonsterPlan(m: Pick<AGuardianAsHisFighterIsBuilt, 'spells' | 'archery' | 'ranged'>) {
  // A GUARDIAN DOES NOT OPEN BY HEALING. Now healing abilities are pulled out of the rotation
  // entirely and appended ONCE at the very end of the plan, so a guardian reaches for them only
  // if the fight has run long. pcMonsterSpecial enforces the once-per-combat rule as well, so two
  // different heal abilities cannot both fire.
  const all = m.spells ?? [];
  const heals = all.filter(pcSpecialHealsSelf).map((s) => 'MS:' + s.name);
  const specials = all.filter((s) => !pcSpecialHealsSelf(s)).map((s) => 'MS:' + s.name);
  const ranged = (m.archery ?? 0) > 0 || !!m.ranged;
  const room = Math.max(
    1,
    KC_A_GUARDIANS_PLAN_IN_PERSONAL_COMBAT.theActionsOfHisPlanHisHealsTheLastOfThem - heals.length,
  ); // leave the tail free for the heals
  const plan: string[] = [];
  const first = specials[0];
  if (first !== undefined) plan.push(first); // there is a first special exactly when the list isn't empty
  if (ranged) plan.push('FI');
  plan.push('ME');
  let si = 1,
    guard = 0;
  while (plan.length < room && guard++ < 40) {
    plan.push('ME');
    if (ranged && plan.length % KC_A_GUARDIANS_PLAN_IN_PERSONAL_COMBAT.theActionsBetweenHisShots === 0) plan.push('FI');
    if (specials.length && plan.length % KC_A_GUARDIANS_PLAN_IN_PERSONAL_COMBAT.theActionsBetweenHisPowers === 0) {
      const next = specials[si % specials.length];
      if (next !== undefined) plan.push(next); // si % length is a place in the list: always there
      si++;
    }
  }
  return plan.slice(0, room).concat(heals);
}
// A guardian's PERKS: each of `m.passives` = {name, fx, desc}. Ward-style fx (meleeDR, arrowDR, dodge,
// regen, thorns, spellPct, cap, lowHp, secondWind, stunImmune, dotImmune) fold into the
// combatant's `arm` table exactly like worn armour; aura / burn / drain / hitBonus / dmgBonus are
// read by the engine directly. 2026-09-11: ONE applier for every fx table — guardian passives AND
// the new items' `effect.pc` riders. Stacking: wards merge, aura/drain take the best,
// burn/hitBonus/dmgBonus add: each ward's and each rider's effect in the items' registry (plan P1-19q).
export function pcApplyFx(
  cbt: AFighterInAPersonalCombat | null | undefined,
  fx: TheRidersOfAnItemOrAPerk | null | undefined,
  name: string | null | undefined,
) {
  if (!cbt || !fx) return;
  if (fx.ward) cbt.arm = pcArmourMerge(cbt.arm, fx, name);
  // the riders it carries (each above 0), from those he wears, in the registry's order; each set where it was
  const { aura, burn, drain, hitBonus, dmgBonus } = whatRidersSetInTheRidersAFighterWears(fx, {
    aura: cbt.aura,
    burn: cbt.burn,
    drain: cbt.drain,
    hitBonus: cbt.status.hitBonus,
    dmgBonus: cbt.dmgBonus,
  });
  if (aura !== undefined) cbt.aura = aura; // foe −N% to hit for the whole fight (status.auraPenalty)
  if (burn !== undefined) cbt.burn = burn; // foe at melee range takes N each round
  if (drain !== undefined) cbt.drain = drain; // heals this fraction of melee damage dealt
  if (hitBonus !== undefined) cbt.status.hitBonus = hitBonus;
  if (dmgBonus !== undefined) cbt.dmgBonus = dmgBonus;
}
export function pcApplyMonsterPassive(cbt: AFighterInAPersonalCombat, m: AGuardianAsHisFighterIsBuilt) {
  // 2026-10-14 (batch item 7): every perk of the guardian, not just one. `passiveName` stays the
  // first (its signature perk); `_perkName` names the perk behind each effect for the narrative.
  const ps = guardianPassives(m);
  const first = ps[0];
  if (!first) return; // guardianPassives keeps no gap: a first perk exactly when there is one
  cbt.perks = ps.map((p) => ({ name: p.name, desc: p.desc ?? '' }));
  const perkName: Partial<Record<string, string>> = {};
  cbt._perkName = perkName;
  cbt.passiveName = first.name;
  cbt.passiveDesc = first.desc ?? '';
  ps.forEach((p) => {
    const fx = p.fx;
    if (!fx) return; // guardianPassives keeps only a perk with an effect
    const k = (fx.ward ?? '') || Object.keys(fx)[0];
    if (k && !perkName[k]) perkName[k] = p.name;
    pcApplyFx(cbt, fx, p.name);
  });
}
// Items a CHARACTER wears that carry a personal-combat rider (`effect.pc`) — one copy of each
// name counts.
export function pcApplyItemFx(
  cbt: AFighterInAPersonalCombat,
  items: readonly (AnItemAsItsRidersAreRead | null | undefined)[] | null | undefined,
) {
  dedupeItemsByName(items ?? []).forEach((it: AnItemAsItsRidersAreRead | null | undefined) => {
    if (it?.effect?.pc) pcApplyFx(cbt, it.effect.pc, it.name);
  });
}
export function pcMonsterCombatant(m: AGuardianAsHisFighterIsBuilt) {
  // a guardian enters EVERY fight at full health — it heals completely at the end of each combat
  // (see resolveEncounter). _hpFull is the creature's undamaged total; m.hp is only consulted
  // when _hpFull was never set (fresh table creature).
  const maxHp =
    m._hpFull ??
    ((m.hp ?? 0) || KC_A_FIGHTERS_HIT_POINTS_AS_HE_ENTERS_A_PERSONAL_COMBAT.theMostHpOfAGuardianWhoseRecordHoldsNone);
  const curHp = maxHp;
  const nm = (m.name ?? '') || 'creature';
  const undeadWords = [
    'Lich',
    'Vampi',
    'Death',
    'Bone',
    'Skeleton',
    'Wraith',
    'Ghoul',
    'Ghost',
    'Zombie',
    'Drowned',
    'Wight',
    'Mummif',
    'Banshee',
    'Dracolich',
  ];
  const cbt: AFighterInAPersonalCombat & { speedName: string } = {
    kind: 'monster',
    ref: m,
    name: nm,
    player: null,
    hp: curHp,
    maxHp,
    melee: (m.melee ?? 0) || 1,
    archery: Number(m.archery) || 0,
    ranged: !!m.ranged,
    temper: 'None',
    neverFlees: true, // guardians carry no hero-style temper (no second wind, no "(Brave)")
    school: { white: 0, psychic: 0, illusory: 0, elemental: 0, necromancy: 0 },
    specials: (m.spells ?? []).slice(),
    speedName: (m.speed ?? '') || 'medium',
    tactics: pcMonsterPlan(m),
    tacIdx: 0,
    planExhausted: false,
    pacifiable: false,
    vuln: { melee: 1, archery: 1, spell: 1 },
    status: pcNewStatus(),
    castSpells: [],
    castSchool: {},
    isUndead: monsterCat(m) === 'undead' || undeadWords.some((w) => nm.includes(w)),
    cat: monsterCat(m),
    weak: m.weak ? { ...m.weak } : null, // the flaw a player can learn and exploit
    power: (m.power ?? '') || 'Weak', // 2026-09-26: read by the Spiritwrack shrug (Powerful / Legendary guardians)
  };
  pcApplyMonsterPassive(cbt, m);
  // band-wide body cap — see GUARDIAN_BODY_CAP_PCT. Merged AFTER the creature's own passive so
  // pcArmourMerge can reconcile the two; the merge keeps the looser of the two caps, which is
  // correct here because the band figure is a floor on toughness, not a ceiling on it.
  {
    const bodyCapOfGrade: Readonly<Partial<Record<string, number>>> = GUARDIAN_BODY_CAP_PCT;
    const _bandCap = Number(bodyCapOfGrade[String(m.power)]) || 0;
    // the guardian perks' registry (plan P1-19ai): his own cap is read before the merge
    const _capped = whatAGuardiansGradesCapDoesBesideHisOwn({
      theCapOfHisGrade: _bandCap,
      theWardsHisPerksGaveHim: cbt.arm,
    });
    if (_capped) {
      cbt.arm = pcArmourMerge(cbt.arm, _capped.theWardHisGradeAdds, 'its sheer bulk');
      // the band's cap has just been merged, so there is a table
      if (_capped.whatHisOwnTighterCapKeeps) Object.assign(cbt.arm, _capped.whatHisOwnTighterCapKeeps);
    }
  } // a perk's tighter cap (Elder Titan, Kraken: 15%) is never loosened by the grade's
  return cbt;
}
