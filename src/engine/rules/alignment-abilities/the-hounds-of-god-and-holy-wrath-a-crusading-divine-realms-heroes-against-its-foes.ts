// The Hounds of God and Holy wrath (B-09e; the alignment abilities' family): while a Divine realm crusades against a
// realm it is at war with, every hero serving it (R-295) always catches a hero of that realm he chases or Encounters
// ("aHerosStanding: a realm's alignment lets its hero always catch his quarry", R-296). The runners
// (the-registry-of-alignment-abilities.ts) are handed the alignment of the realm the hero serves, and whether that realm
// crusades against the other's. Their rows (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts) hold
// their numbers. No effect draws a die.
import type { AlignmentAbilitySlug } from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import type { TheStagesOfEachHookPoint } from '../the-registry-of-content-effects.ts';

/** "aHerosStanding: a realm's alignment lets its hero always catch his quarry": the Hounds of God, against a quarry of
 *  a realm his realm crusades against. */
export const A_REALMS_ALIGNMENT_LETS_ITS_HERO_ALWAYS_CATCH_HIS_QUARRY = {
  'hounds-of-god': (facts) => facts.isTheQuarrysRealmOneHisRealmCrusadesAgainst,
} satisfies Partial<
  Record<
    AlignmentAbilitySlug,
    TheStagesOfEachHookPoint['aHerosStanding']["a realm's alignment lets its hero always catch his quarry"]
  >
>;
