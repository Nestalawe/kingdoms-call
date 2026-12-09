// Loyal hearts (B-09b, item 12; the alignment abilities' family): every hero serving a Good realm (R-260) can't be
// Charmed ("aHerosStanding: a realm's alignment shields its heroes from Charm") and stays in its service unpaid
// ("turnEnd: a realm's alignment keeps its unpaid heroes from deserting"). The runners
// (the-registry-of-alignment-abilities.ts) are handed the alignment of the realm the hero serves. Its row
// (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts) holds no number. No effect draws a die.
import type { AlignmentAbilitySlug } from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import type { TheStagesOfEachHookPoint } from '../the-registry-of-content-effects.ts';

/** "aHerosStanding: a realm's alignment shields its heroes from Charm": loyal hearts, always. */
export const A_REALMS_ALIGNMENT_SHIELDS_ITS_HEROES_FROM_CHARM = {
  'loyal-hearts': () => true,
} satisfies Partial<
  Record<
    AlignmentAbilitySlug,
    TheStagesOfEachHookPoint['aHerosStanding']["a realm's alignment shields its heroes from Charm"]
  >
>;

/** "turnEnd: a realm's alignment keeps its unpaid heroes from deserting": loyal hearts, always. */
export const A_REALMS_ALIGNMENT_KEEPS_ITS_UNPAID_HEROES_FROM_DESERTING = {
  'loyal-hearts': () => true,
} satisfies Partial<
  Record<
    AlignmentAbilitySlug,
    TheStagesOfEachHookPoint['turnEnd']["a realm's alignment keeps its unpaid heroes from deserting"]
  >
>;
