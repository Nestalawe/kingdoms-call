// The Victor's Choice a hero takes, and the creed whose heroes make one (B-09b): the setting a hero's plan holds read as
// one of the three (THE_VICTORS_CHOICES), or the choice a hero with none set takes (R-265), and whether a realm's
// alignment holds the Victor's Choice (its row's). They read the row and the list in src/content, not the registry's
// runner, since the player portal shares this file (src/shared/: the order form's field) and it may import only
// src/content. The turn asks the same through the registry's runner ("fate: a realm's alignment gives its victor his
// choice after a battle"), and the merge keeps a setting sent only where it is one of the three.
import {
  ALIGNMENT_ABILITIES,
  THE_VICTORS_CHOICES,
  THE_VICTORS_CHOICE_A_HERO_WITH_NONE_SET_TAKES,
  type AVictorsChoice,
} from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';

/** Whether a value is one of the Victor's Choice's settings. */
export function isAVictorsChoice(theSetting: unknown): theSetting is AVictorsChoice {
  return THE_VICTORS_CHOICES.some((c) => c === theSetting);
}

/** The choice a hero takes from the setting his plan holds: the setting, where it is one of the three, else Parole
 *  (R-265: none set, or one the game doesn't offer). */
export function theVictorsChoiceAHeroTakes(theSetting: unknown): AVictorsChoice {
  return isAVictorsChoice(theSetting) ? theSetting : THE_VICTORS_CHOICE_A_HERO_WITH_NONE_SET_TAKES;
}

/** Whether the heroes of a realm of the alignment make the Victor's Choice (the order form's field; the bots). */
export const doesAnAlignmentMakeAVictorsChoice = (theAlignment: unknown): boolean =>
  ALIGNMENT_ABILITIES['the-victors-choice'].alignment === theAlignment;
