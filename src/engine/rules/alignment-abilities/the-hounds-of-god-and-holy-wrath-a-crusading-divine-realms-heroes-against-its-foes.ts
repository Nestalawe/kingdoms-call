// The Hounds of God and Holy wrath (the alignment abilities' family): while a Divine realm crusades against a
// realm it is at war with, every hero serving it (R-299) is likelier to catch a hero of that realm he chases or Encounters
// ("aHerosStanding: a realm's alignment gives its hero more chance to catch his quarry", R-540), and fights a hero of that realm
// in holy wrath ("aHerosStanding: a realm's alignment fills its hero with holy wrath against his foe", R-301, R-302). The
// runners
// (the-registry-of-alignment-abilities.ts) are handed the alignment of the realm the hero serves, and whether that realm
// crusades against the other's. Their rows (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts) hold
// their numbers. No effect draws a die.
import {
  ALIGNMENT_ABILITIES,
  type AlignmentAbilitySlug,
} from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import type { TheStagesOfEachHookPoint } from '../the-registry-of-content-effects.ts';

/** "aHerosStanding: a realm's alignment gives its hero more chance to catch his quarry": the Hounds of God, against a quarry of
 *  a realm his realm crusades against. */
export const THE_CHANCE_MORE_A_REALMS_ALIGNMENT_GIVES_ITS_HERO_TO_CATCH_HIS_QUARRY = {
  'hounds-of-god': (facts) =>
    facts.isTheQuarrysRealmOneHisRealmCrusadesAgainst
      ? ALIGNMENT_ABILITIES['hounds-of-god'].theNumbers.theChanceMoreToCatch.value
      : 0,
} satisfies Partial<
  Record<
    AlignmentAbilitySlug,
    TheStagesOfEachHookPoint['aHerosStanding']["a realm's alignment gives its hero more chance to catch his quarry"]
  >
>;

const HOLY_WRATH = ALIGNMENT_ABILITIES['holy-wrath'].theNumbers;

/** "aHerosStanding: a realm's alignment fills its hero with holy wrath against his foe": Holy wrath, against a foe of a
 *  realm his realm crusades against. */
export const A_REALMS_ALIGNMENT_FILLS_ITS_HERO_WITH_HOLY_WRATH_AGAINST_HIS_FOE = {
  'holy-wrath': (facts) =>
    facts.isTheFoesRealmOneHisRealmCrusadesAgainst
      ? {
          theMeleeLevelsMore: HOLY_WRATH.theMeleeLevelsHigher.value,
          theShareOfHarmMore: HOLY_WRATH.theShareOfHarmMore.value,
          theFactorOfHisBlows: (100 + HOLY_WRATH.theShareOfHarmMore.value) / 100,
        }
      : null,
} satisfies Partial<
  Record<
    AlignmentAbilitySlug,
    TheStagesOfEachHookPoint['aHerosStanding']["a realm's alignment fills its hero with holy wrath against his foe"]
  >
>;
