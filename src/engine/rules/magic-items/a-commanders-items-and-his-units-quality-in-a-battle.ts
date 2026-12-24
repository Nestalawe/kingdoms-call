// The magic items' effect at the stage "strength: a commander's items lift a unit he leads a quality tier": the War
// Drum's chance, decided once a battle for each unit its bearer leads, with the battle's table's number; the items'
// runner (the-registry-of-magic-item-effects.ts) finds whether a commander's items carry it, and both battles' set-up
// stages ask it, handing the dice.
import { KC_THE_CHANCE_EACH_UNIT_FIGHTS_A_QUALITY_TIER_HIGHER_IN_A_BATTLE } from '../../../content/kingdoms-call-data.ts';
import type { MagicItemEffectSlug } from '../../../content/magic-item-effects-their-names-numbers-and-words.ts';
import type { TheStagesOfEachHookPoint } from '../the-registry-of-content-effects.ts';

export const A_COMMANDERS_ITEMS_LIFT_A_UNIT_A_QUALITY_TIER = {
  // War Drum of the Ancients: each unit its bearer leads fights a quality tier higher at its chance (one die a unit).
  'war-drum': (theDice) => theDice() < KC_THE_CHANCE_EACH_UNIT_FIGHTS_A_QUALITY_TIER_HIGHER_IN_A_BATTLE.underTheWarDrum,
} satisfies Partial<
  Record<
    MagicItemEffectSlug,
    TheStagesOfEachHookPoint['strength']["a commander's items lift a unit he leads a quality tier"]
  >
>;
