// ── The strength the League's mark gives a company it hired (B-09k item 6, Condottieri, R-393) ────
// The engine's rules of a hero, an army, an item, a level or a number, never the world, live in this folder
// (src/engine/rules-on-plain-values/): its files import only src/content and each other. A company a Neutral realm
// hired from a mercenary band carries the League's mark (`hiredByTheLeague`, set by the hire through the registry's
// "a realm's alignment marks a band it hires") for the rest of the game. Both battles' armStr and the bots' estimate ask
// this rule of the mark alone, whatever realm leads the company now, so it reads its numbers from Condottieri's row,
// not through the registry by the leader's alignment.
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { CREATURE_ARMIES, MONSTER_ARMIES } from './units-that-fly-sail-or-can-be-carried-through-the-air.ts';

/** A company as Condottieri read it: whether it carries the League's mark. */
export interface ACompanyAsCondottieriReadIt {
  readonly hiredByTheLeague?: boolean | undefined;
}

/** Whether a side's force holds a Creature or Monster company (a neutral guard's beasts too), as Condottieri read the
 *  foe. */
export function doesAForceHoldABeast(
  theForce: readonly ({ readonly type: string } | null | undefined)[] | null | undefined,
): boolean {
  return (theForce ?? []).some((a) => a != null && (CREATURE_ARMIES.has(a.type) || MONSTER_ARMIES.has(a.type)));
}

/** CONDOTTIERI: the factor a company fights at for the League's mark: its row's, or its row's against beasts when the
 *  foe's force holds a Creature or Monster company; none (null) for a company with no mark. Multiplied with the
 *  battle's other factors (R-258). */
export function theFactorTheLeaguesMarkGivesACompany(
  theCompany: ACompanyAsCondottieriReadIt,
  doesTheFoeFieldABeast: boolean,
): number | null {
  if (theCompany.hiredByTheLeague !== true) return null;
  const { theStrengthOfAHiredCompany, theStrengthAgainstBeasts } = ALIGNMENT_ABILITIES.condottieri.theNumbers;
  return doesTheFoeFieldABeast ? theStrengthAgainstBeasts.value : theStrengthOfAHiredCompany.value;
}
