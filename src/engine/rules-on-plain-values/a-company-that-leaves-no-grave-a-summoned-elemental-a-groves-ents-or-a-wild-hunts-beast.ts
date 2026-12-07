// ── A company that leaves no grave: a summoned elemental, an Awakened Grove's Ents or a Wild Hunt's beast (R-254) ──
// The engine's rules of a hero, an army, an item, a level or a number, never the world, live in this folder
// (src/engine/rules-on-plain-values/): its files import only src/content and each other. When one of these companies
// dies it returns where it came from: it leaves no grave (recordBattleGraves), so nothing raises it from one (Skeletal
// Armies, Death's Dominion, Raise Wraiths, Harvest the Field), and the Iron Throne of Skulls raises it neither
// (ironThroneRaise); the battle's line says where it went (the fate's `itReturnsWhenceItCame`). Each is told by the
// marks it is made with, never by `_temporary` alone: that mark means "for the turn", whatever the company.

/** The race a summoned elemental is made as (workElementalSummon). */
export const THE_RACE_A_SUMMONED_ELEMENTAL_IS_MADE_AS = 'Elemental';
/** The type an Awakened Grove's Ents are made as (Awaken Grove); a recruited Forest Ents company is of it too, but
 *  never marked for the turn. */
export const THE_TYPE_AN_AWAKENED_GROVE_IS_MADE_AS = 'Forest Ents';

/** Where a company that leaves no grave returns: an elemental to its plane, a Grove's Ents to the forest, a Wild Hunt's
 *  beast to the wild. */
export type WhereACompanyThatLeavesNoGraveReturns = 'its plane' | 'the forest' | 'the wild';

/** A company as the test reads it: its type, its race, and the marks it is summoned or bound with. */
export interface ACompanyAsTheGravelessTestReadsIt {
  readonly type?: string | null | undefined;
  readonly race?: string | null | undefined;
  /** Summoned for the turn (an elemental, a Grove). */
  readonly _temporary?: boolean | undefined;
  /** The last turn a Wild Hunt's beast serves (set only on one). */
  readonly _wildHuntUntilTurn?: number | null | undefined;
}

/** Where a company that dies returns, leaving no grave; null for a company that leaves one. */
export function whereACompanyThatLeavesNoGraveReturns(
  company: ACompanyAsTheGravelessTestReadsIt,
): WhereACompanyThatLeavesNoGraveReturns | null {
  if (company._wildHuntUntilTurn != null) return 'the wild';
  if (company._temporary !== true) return null;
  if (company.race === THE_RACE_A_SUMMONED_ELEMENTAL_IS_MADE_AS) return 'its plane';
  if (company.type === THE_TYPE_AN_AWAKENED_GROVE_IS_MADE_AS) return 'the forest';
  return null;
}
