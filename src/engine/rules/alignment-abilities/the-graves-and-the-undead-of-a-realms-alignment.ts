// The graves and the undead of a realm's alignment (plan P1-19's alignment abilities family, row P1-19ax2; the graves
// kept on Undead land went in B-09g): the abilities that lay the dead of holy ground to rest ("fate: a realm's alignment lays the dead of its holy ground to rest",
// B-09e's Last Rites) and make a hero one of the undead in personal combat ("aHerosStanding: a hero's own alignment makes him
// undead"). The runner (the-registry-of-alignment-abilities.ts) asks those the alignment holds. No effect draws a die.
import type { AlignmentAbilitySlug } from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import type { TheStagesOfEachHookPoint } from '../the-registry-of-content-effects.ts';

/** "aHerosStanding: a hero's own alignment makes him undead": an Undead hero. */
export const A_HEROS_OWN_ALIGNMENT_MAKES_HIM_UNDEAD = {
  'an-undead-hero-is-undead-in-personal-combat': () => true,
} satisfies Partial<
  Record<AlignmentAbilitySlug, TheStagesOfEachHookPoint['aHerosStanding']["a hero's own alignment makes him undead"]>
>;

/** "fate: a realm's alignment lays the dead of its holy ground to rest": the Last Rites, on the realm's consecrated
 *  ground (R-303). */
export const A_REALMS_ALIGNMENT_LAYS_THE_DEAD_OF_ITS_HOLY_GROUND_TO_REST = {
  'the-last-rites': (facts) => facts.isTheFieldItsHolyGround,
} satisfies Partial<
  Record<
    AlignmentAbilitySlug,
    TheStagesOfEachHookPoint['fate']["a realm's alignment lays the dead of its holy ground to rest"]
  >
>;
