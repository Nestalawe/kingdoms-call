// Fellowship of the Table: a hero struck down carried off the field (B-09c1, R-269): "fate: a realm's alignment carries
// a hero struck down off the field", Good's row. A hero of the realm struck down in a fight with another hero, a
// companion beside him (R-268), keeps the row's hit points and loses the row's count of his magic items to the hero who
// struck him down. Its numbers are its row's (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts); the
// runner (the-registry-of-alignment-abilities.ts) asks it of his realm's alignment, and handleHeroDeath takes it on the
// world, after Battlefield Surgery's roll fails. It draws no die.
import {
  ALIGNMENT_ABILITIES,
  type AlignmentAbilitySlug,
} from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import type { TheStagesOfEachHookPoint } from '../the-registry-of-content-effects.ts';

const THE_ROW = ALIGNMENT_ABILITIES['fellowship-of-the-table'];

/** "fate: a realm's alignment carries a hero struck down off the field": Fellowship of the Table. */
export const A_REALMS_ALIGNMENT_CARRIES_A_HERO_STRUCK_DOWN_OFF_THE_FIELD = {
  'fellowship-of-the-table': (facts) =>
    facts.inAFightWithAnotherHero && facts.theCompanionsBesideHim > 0
      ? {
          theHitPointsHeKeeps: THE_ROW.theNumbers.theHitPointsHeIsCarriedOffWith.value,
          theItemsHeLoses: THE_ROW.theNumbers.theItemsHeLoses.value,
        }
      : null,
} satisfies Partial<
  Record<
    AlignmentAbilitySlug,
    TheStagesOfEachHookPoint['fate']["a realm's alignment carries a hero struck down off the field"]
  >
>;
