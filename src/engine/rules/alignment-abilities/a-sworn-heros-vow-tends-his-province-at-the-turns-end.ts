// A sworn hero's vow tends his province at the turn's end (B-09b, the alignment abilities' family): the Vow of Mercy's
// boon, at the stage "turnEnd: a sworn hero's vow tends his province at the turn's end". After the phases (after Mass
// Healing), for each living hero who holds a vow, the runner (the-registry-of-alignment-abilities.ts) is handed the
// alignment of the realm he serves (R-260: the boon is a Good realm's) and asks the effect of each ability it holds,
// handed his vow. The effect reads its numbers from its row (src/content/alignment-abilities-their-keys-names-numbers-
// and-words.ts); the turn heals the friendly heroes there (his realm's and its allies', R-266), lifts the province's
// Terror and plague, and writes the lines. No effect draws a die.
import {
  ALIGNMENT_ABILITIES,
  type AlignmentAbilitySlug,
} from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import type { TheStagesOfEachHookPoint } from '../the-registry-of-content-effects.ts';

const THE_VOW_OF_MERCY = ALIGNMENT_ABILITIES['the-vow-of-mercy'];

/** "turnEnd: a sworn hero's vow tends his province at the turn's end": the Vow of Mercy's boon, for the hero who holds
 *  it: its row's share of a friend's full HP, and the Terror and the plague lifted; nothing for any other vow. */
export const A_SWORN_HEROS_VOW_TENDS_HIS_PROVINCE_AT_THE_TURNS_END = {
  'the-vow-of-mercy': (theVow) =>
    theVow === THE_VOW_OF_MERCY.theVowItIsTheBoonAndBondOf
      ? {
          theShareOfHisFullHpItHeals: THE_VOW_OF_MERCY.theNumbers.theShareOfHisFullHpItHeals.value,
          itLiftsTheTerrorAndThePlague: true,
        }
      : null,
} satisfies Partial<
  Record<
    AlignmentAbilitySlug,
    TheStagesOfEachHookPoint['turnEnd']["a sworn hero's vow tends his province at the turn's end"]
  >
>;
