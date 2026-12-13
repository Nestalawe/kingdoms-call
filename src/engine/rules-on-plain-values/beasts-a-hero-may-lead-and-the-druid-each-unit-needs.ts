// ── The beasts a hero may lead, and the Druid each unit needs (plan P1-11b2) ────
// The engine's rules of a hero, an army, an item, a level or a number, never the world, live in this folder
// (src/engine/rules-on-plain-values/): its files import only src/content and each other, so the player portal can
// share them (P1-11a). These read a unit as its realm sees it (the report's names: skeletal, temporary, wildHunt) and
// the levels and alignments each side works out for itself: the engine hands its own unit through
// unitAsItsRealmSeesIt, and works out the leader's Druid from his skills and items (P1-11b, Decisions 2 and 3).
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import {
  KC_DRUID_LEVELS,
  KC_THE_STRENGTH_A_DRUID_SHORTFALL_LEAVES_A_UNIT,
  KC_UNIT_CLASS,
} from '../../content/kingdoms-call-data.ts';
import { CREATURE_ARMIES, MONSTER_ARMIES } from './units-that-fly-sail-or-can-be-carried-through-the-air.ts';
import { SKILL_MAX } from './the-level-a-heros-skill-counts-at-and-his-items-each-name-once.ts';

/** A unit as its realm sees it (the turn report's projection names): its type, and whether it is a skeleton, summoned
 *  for a while (a grove, an elemental), a Wild Hunt beast, or a spectral double (a phantom, in a battle only). */
export interface AUnitAsItsRealmSeesIt {
  readonly type: string;
  readonly skeletal?: boolean | undefined;
  readonly temporary?: boolean | undefined;
  readonly wildHunt?: boolean | undefined;
  readonly phantom?: boolean | undefined;
}
/** A unit as the engine holds it: the fields unitAsItsRealmSeesIt reads. */
export interface AUnitAsTheEngineHoldsIt {
  readonly type: string;
  readonly _isSkeletal?: boolean | undefined;
  readonly _temporary?: boolean | undefined;
  readonly _wildHuntUntilTurn?: number | null | undefined;
  readonly _phantom?: boolean | undefined;
}
/** The engine's unit in the names its realm sees it by. */
export function unitAsItsRealmSeesIt(a: AUnitAsTheEngineHoldsIt): AUnitAsItsRealmSeesIt {
  return {
    type: a.type,
    skeletal: !!a._isSkeletal,
    temporary: !!a._temporary,
    wildHunt: a._wildHuntUntilTurn != null,
    phantom: !!a._phantom,
  };
}

// ── BEAST COMMAND (2026-10-12, Toby item 24) ── A hero may lead only as many Creature and Monster units as his Druid
// level. Counted: every living beast in the column — not skeletons (the dead need no Druid), nor a summoned grove,
// Wild Hunt beasts or phantoms, which leave at the turn's end. A realm's own heroes only (a province's chieftain
// commands its own beasts). The rule bites where a beast would JOIN a column (Recruit Armies, Pick Up Army,
// Leave/Transfer to a hero, Wild Calling): a hero already over it keeps what he leads and takes on no more.
export const BEAST_CMD_TYPES = new Set([...KC_UNIT_CLASS.creature, ...KC_UNIT_CLASS.monster]);
/** Whether the unit counts against its hero's beast command: a living Creature or Monster that stays. */
export function countsAgainstBeastCommand(a: AUnitAsItsRealmSeesIt | null | undefined): boolean {
  return !!a && BEAST_CMD_TYPES.has(a.type) && !a.skeletal && !a.temporary && !a.wildHunt && !a.phantom;
}
/** The rows that let a leader of their alignment lead more beasts than his Druid: Evil's Beast-masters (B-09f, R-304)
 *  and Druidic's Beast-friend (B-09i, R-357), one rule. */
export const THE_ROWS_THAT_LET_A_LEADER_LEAD_MORE_BEASTS = [
  'the-beast-masters-of-an-evil-realm',
  'beast-friend',
] as const;
/** The row that lets a leader of his realm's alignment lead more beasts, or null for none. */
export function theRowThatLetsALeaderLeadMoreBeasts(
  hisRealmsAlignment: string | null | undefined,
): (typeof THE_ROWS_THAT_LET_A_LEADER_LEAD_MORE_BEASTS)[number] | null {
  return (
    THE_ROWS_THAT_LET_A_LEADER_LEAD_MORE_BEASTS.find(
      (slug) => ALIGNMENT_ABILITIES[slug].alignment === hisRealmsAlignment,
    ) ?? null
  );
}
/** The most beasts a leader leads (R-103): his Druid as it counts; a hero of an Evil or a Druidic realm, from Druid 1,
 *  its row's more (Beast-masters, R-304; Beast-friend, R-357); with Druid 0, none in any realm. The rows are read here,
 *  not through the registry's runner, since the player portal shares this file and it may import only src/content. */
export function theMostBeastsALeaderLeads(hisDruid: number, hisRealmsAlignment: string | null | undefined): number {
  if (!(hisDruid >= 1)) return 0;
  const theRow = theRowThatLetsALeaderLeadMoreBeasts(hisRealmsAlignment);
  return theRow === null ? hisDruid : hisDruid + ALIGNMENT_ABILITIES[theRow].theNumbers.theMoreBeastsAHeroLeads.value;
}
/** The room a leader's beast command leaves (plan P1-11e15): the most beasts he leads (theMostBeastsALeaderLeads), less
 *  the beasts he leads that count against it, never below none. A company is read as its realm sees it (`seenAs`: the engine hands
 *  unitAsItsRealmSeesIt); a gap among his companies counts for none. A hero who serves no realm has no beast command:
 *  the engine's beastCommandRoom answers Infinity for him before it asks this. */
export function theRoomALeadersBeastCommandLeaves<TheCompany>(
  theMostHeLeads: number,
  theCompaniesHeLeads: readonly TheCompany[],
  seenAs: (company: TheCompany) => AUnitAsItsRealmSeesIt | null | undefined,
): number {
  return Math.max(0, theMostHeLeads - theCompaniesHeLeads.filter((a) => countsAgainstBeastCommand(seenAs(a))).length);
}

// ── Where a recruited company musters (plan P1-11e15; moved as they were from the Recruit Armies order) ──
/** Where a company a Recruit Armies order raises or hires musters: its province's garrison, the garrison because the
 *  column it would join is full, or that column (the recruiter's, or the comrade's the order names). */
export type WhereARecruitedCompanyMusters =
  'the garrison' | 'the garrison, the column it would join being full' | 'the column';
/** The facts where a recruited company musters is read from. */
export interface ACompanyARecruitArmiesOrderMusters {
  /** The order names the garrison ("to:garrison", in a province of his realm). */
  readonly theOrderNamesTheGarrison: boolean;
  /** Its type is a garrison company's (a Human, Elven, Dwarf or Orc Garrison). */
  readonly itIsAGarrisonCompany: boolean;
  /** The province it is raised or hired in is his realm's. */
  readonly inAProvinceOfHisRealm: boolean;
  /** The company, as its realm sees it. */
  readonly theCompany: AUnitAsItsRealmSeesIt;
  /** The room the beast command of the column it would join leaves (theRoomALeadersBeastCommandLeaves). */
  readonly theRoomTheColumnsBeastCommandLeaves: number;
}
/** Where a recruited company musters. GARRISON UNITS GO STRAIGHT TO THE GARRISON (2026-09-23c, Toby): a garrison
 *  company never joins a column when recruited; it musters into the garrison of the province it was raised in, whatever
 *  "Muster to" names (a hero can still march it out with Pick Up Army). Item 24 (2026-10-12): a beast recruited into a
 *  column already holding as many beasts as its leader's Druid musters into the garrison instead, in a province of his
 *  realm (native beasts are raised only there). */
export function whereARecruitedCompanyMusters(c: ACompanyARecruitArmiesOrderMusters): WhereARecruitedCompanyMusters {
  if (c.theOrderNamesTheGarrison || (c.itIsAGarrisonCompany && c.inAProvinceOfHisRealm)) return 'the garrison';
  if (c.inAProvinceOfHisRealm && countsAgainstBeastCommand(c.theCompany) && c.theRoomTheColumnsBeastCommandLeaves <= 0)
    return 'the garrison, the column it would join being full';
  return 'the column';
}
/** Whether a mercenary band roaming a province is not hired, before its price is asked (Item 24): a band of beasts, for
 *  a column whose beast command has no room left, where there is no garrison to take it (the order names none, and the
 *  province is not his realm's). */
export function aMercenaryBandIsNotHiredIntoAFullColumn(
  c: Omit<ACompanyARecruitArmiesOrderMusters, 'itIsAGarrisonCompany'>,
): boolean {
  return (
    !c.theOrderNamesTheGarrison &&
    !c.inAProvinceOfHisRealm &&
    countsAgainstBeastCommand(c.theCompany) &&
    c.theRoomTheColumnsBeastCommandLeaves <= 0
  );
}

// DRUID ARMY LEVEL TABLE — a commander's Druid must be >= a unit's level, or it fights at −20% per
// level short. A commander leads his OWN race's units as if he had Druid 1.
// 2026-09-27 (Toby: collapse to one source): this table used to exist THREE times — here and twice
// in the player portal — and the player-portal copies had drifted (they lacked level 1, so a
// foreign-race unit under a Druid-0 commander showed no penalty while the engine applied −20%).
// The ONE copy is now KC_DRUID_LEVELS in kingdoms-call-data.ts; this builds the engine's Sets
// from it, in the same level order (getDruidLevel walks the levels ascending).
export const DRUID_ARMY_LEVELS_P = Object.fromEntries(
  Object.entries(KC_DRUID_LEVELS).map(([lvl, types]) => [lvl, new Set(types)]),
);
// Returns the Druid level required to lead a given army type
export function getDruidLevel(armyType: string): number {
  for (const [lvl, armies] of Object.entries(DRUID_ARMY_LEVELS_P)) {
    if (armies.has(armyType)) return parseInt(lvl);
  }
  return 0; // own race / unknown defaults to 0
}

// sd40 Dragon Taming: the winged beasts a realm with the discovery leads without any Druid penalty
// (Gnomish Gyrocopters are machines, not beasts, and are deliberately NOT tamed).
export const TAMED_FLYER_TYPES_D = new Set(KC_UNIT_CLASS.tamedFlyer);

/** The Druid a leader needs to lead a unit of this type at full strength: none where the unit is a winged beast his
 *  realm has tamed (`tamed`: sd40 Dragon Taming); else the unit's level in the table, in every realm and for every
 *  creed (no alignment waives it: Evil's Monsters' waiver went in B-09f, R-304, and Druidic's Creatures' in B-09i,
 *  R-351). (A skeleton needs none either: each caller leaves it out first.) */
export function druidLevelALeaderNeeds(unitType: string, tamed: boolean): number {
  if (tamed) return 0;
  return getDruidLevel(unitType);
}
// ── SAME-RACE RULE ── Every commander (king or hero) can lead troops of their OWN race as if
// they had at least Druid level 1 for that race — no Druid training is needed to command your own
// people. Leading other races or exotic creatures still requires the appropriate Druid skill.
// (Note: a unit's race is the race of the province it was raised in, so troops recruited in a
// conquered province of another race count as that race and are led cross-race unless the
// commander shares it.)
/** The Druid a leader brings to a unit: his own, or at least 1 for a unit of his own race. */
export function druidALeaderBringsToAUnit(druidLevel: number, unitOfHisOwnRace: boolean): number {
  return unitOfHisOwnRace ? Math.max(1, druidLevel) : druidLevel;
}
/** The levels of Druid a leader is short of a unit's need (0: none). */
export function druidShortfall(levelNeeded: number, levelBrought: number): number {
  return Math.max(0, levelNeeded - levelBrought);
}
/** The share of its strength a unit keeps in battle when its leader is `shortfall` levels of Druid short of its need:
 *  20% less a level, never below a tenth (the row's shares). */
export function strengthLeftByADruidShortfall(shortfall: number): number {
  if (shortfall === 0) return 1.0;

  // 20% strength penalty per level of shortfall
  return Math.max(
    KC_THE_STRENGTH_A_DRUID_SHORTFALL_LEAVES_A_UNIT.theLeastShareAUnitKeeps,
    1 - shortfall * KC_THE_STRENGTH_A_DRUID_SHORTFALL_LEAVES_A_UNIT.theShareEachLevelShortTakes,
  );
}

// BEAST MASTERY (2026-09-24, the owner; its row since B-09i, R-355): each Druid level over the need to lead a
// Creature/Monster lifts it a share (Beast mastery's row: +40% under a leader of a Druidic realm, +20% under any other),
// Druid counted to 9, the gain capped at +100%. Applied in armStr via druidMasteryGain. The row is read here, not
// through the registry, since the player portal shares this file.
/** A leader's Druid as the mastery counts it: from 0 to the row's level (9). */
export function druidLevelTheMasteryCounts(druidLevel: number): number {
  const theLevel = ALIGNMENT_ABILITIES['beast-mastery'].theNumbers.theLevelDruidIsCountedTo.value;
  return Math.max(0, Math.min(theLevel, druidLevel));
}
/** The Druid mastery's gain on a Creature or Monster unit (0 to 1: the row's share a level the leader holds over the
 *  unit's need, +40% when his realm's alignment is the row's (Druidic), +20% otherwise, to +100%), from the level the
 *  mastery counts (druidLevelTheMasteryCounts), the unit's need (0 where waived) and his realm's alignment. */
export function druidMasteryGainOver(
  levelCounted: number,
  levelNeeded: number,
  hisRealmsAlignment: string | null | undefined,
): number {
  const theRow = ALIGNMENT_ABILITIES['beast-mastery'];
  const n = theRow.theNumbers;
  const theShare =
    (hisRealmsAlignment === theRow.alignment
      ? n.theShareALevelUnderADruidicLeader.value
      : n.theShareALevelUnderAnyOtherLeader.value) / 100;
  return Math.min(n.theMostItLifts.value / 100, theShare * Math.max(0, levelCounted - levelNeeded));
}
// THE ALIGNMENT SKILL (B-09i, R-356): a Druidic realm's hero counts his Druid a level higher in every reading, to 9,
// and for Druid alone his masteries read it too (Druid 6's half price and wage, Druid 8's tier, Awaken Grove, Wild
// Calling); every other skill's masteries and every other source keep R-261. The row is read here, not through the
// registry, since the player portal shares this file; the registry's entry asks the same rule.
/** The levels a Druidic realm's alignment skill adds to a hero's Druid: its row's, once he has trained it to its least
 *  level; none below. */
export function theLevelsTheDruidicAlignmentSkillAdds(theTrainedLevel: number): number {
  const n = ALIGNMENT_ABILITIES['druidic-alignment-skill'].theNumbers;
  return theTrainedLevel >= n.theLeastTrainedLevel.value ? n.theLevelsHigher.value : 0;
}
/** The Druid a mastery reads (R-356): his trained level and, when his realm is Druidic, the levels its alignment skill
 *  adds, to 9; nothing from items, auras or any other rule. */
export function theDruidAMasteryReads(theTrainedLevel: number, hisRealmsAlignment: string | null | undefined): number {
  const theTrained = Math.max(0, theTrainedLevel || 0);
  const theCreeds =
    hisRealmsAlignment === ALIGNMENT_ABILITIES['druidic-alignment-skill'].alignment
      ? theLevelsTheDruidicAlignmentSkillAdds(theTrained)
      : 0;
  return Math.min(SKILL_MAX, theTrained + theCreeds);
}
/** Whether the Druid mastery lifts a unit of this type: a Creature or a Monster, and not a skeleton (the dead follow no
 *  Druid). The battle's druidMasteryGain and the army card ask it (plan P1-11d12). */
export function theDruidMasteryLiftsAUnitOfThisType(
  unitType: string,
  itIsSkeletal: boolean | null | undefined,
): boolean {
  return !itIsSkeletal && (CREATURE_ARMIES.has(unitType) || MONSTER_ARMIES.has(unitType));
}
