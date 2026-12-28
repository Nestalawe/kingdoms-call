import type { Character } from '../../schemas/saved-game-state.ts';

// ── A HERO FIGHTS ONE PERSONAL COMBAT A PHASE (R-548) ────
// An Encounter or a chase that ends in one, a lone hero's ambush from Defend, and a Challenge: whoever began it, each of
// the two has fought his one for the phase. The duel before an army battle, a caught thief's fight and a failed Charm's
// fight are part of something else: they neither ask this mark nor leave it. The phase's start wipes it.

/** Whether a hero has fought his one personal combat of the phase. */
export function hasAHeroFoughtHisPersonalCombatThisPhase(
  hero: Pick<Character, '_foughtAPersonalCombatThisPhase'>,
): boolean {
  return hero._foughtAPersonalCombatThisPhase === true;
}

/** Marks both heroes of a personal combat as having fought their one of the phase. */
export function markBothAsHavingFoughtTheirPersonalCombatThisPhase(
  oneHero: Pick<Character, '_foughtAPersonalCombatThisPhase'>,
  theOther: Pick<Character, '_foughtAPersonalCombatThisPhase'>,
): void {
  oneHero._foughtAPersonalCombatThisPhase = true;
  theOther._foughtAPersonalCombatThisPhase = true;
}
