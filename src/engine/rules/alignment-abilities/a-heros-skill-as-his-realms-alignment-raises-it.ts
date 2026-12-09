// A hero's skill as his realm's alignment raises it (B-09b, the alignment abilities' family): the abilities that make a
// hero count a skill levels higher ("aHerosStanding: a realm's alignment raises the level a hero's skill counts at").
// Each reads its numbers from its row (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts); the
// runner (the-registry-of-alignment-abilities.ts) is handed the alignment of the realm the hero serves (R-260) and adds
// the levels of those it holds. The levels add as an item's bonus does, within the skill's ceiling, and never to his
// trained level (R-261: no mastery perk or order comes of them). No effect draws a die.
import {
  ALIGNMENT_ABILITIES,
  type AlignmentAbilitySlug,
} from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import type { TheStagesOfEachHookPoint } from '../the-registry-of-content-effects.ts';

const GOOD_ALIGNMENT_SKILL = ALIGNMENT_ABILITIES['good-alignment-skill'];

/** "aHerosStanding: a realm's alignment raises the level a hero's skill counts at": Good's alignment skill, its row's
 *  levels to its skill (Tactical) once he has its least trained level, in any situation; nothing otherwise. */
export const A_REALMS_ALIGNMENT_RAISES_THE_LEVEL_A_HEROS_SKILL_COUNTS_AT = {
  'good-alignment-skill': (facts) =>
    facts.theSkill === GOOD_ALIGNMENT_SKILL.theSkillItRaises &&
    facts.theTrainedLevel >= GOOD_ALIGNMENT_SKILL.theNumbers.theLeastTrainedLevel.value
      ? GOOD_ALIGNMENT_SKILL.theNumbers.theLevelsHigher.value
      : 0,
} satisfies Partial<
  Record<
    AlignmentAbilitySlug,
    TheStagesOfEachHookPoint['aHerosStanding']["a realm's alignment raises the level a hero's skill counts at"]
  >
>;
