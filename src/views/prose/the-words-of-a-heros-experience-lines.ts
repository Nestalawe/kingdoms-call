// ── THE WORDS OF A HERO'S EXPERIENCE LINES (plan P1-12d12: P1-12's Decisions of 2026-10-29, Decision 3) ──
// The views write the words of each fact a hero's experience and hit points lines record (src/engine/heroes/the-facts-
// a-heros-experience-lines-record.ts), in the same words the engine wrote before (heroes/experience-skill-rises-and-
// earned-hp.ts): a skill's label from SKILL_LABELS (else its slug), a mastery's unlock as the content words it
// (MASTERY_UNLOCKS), the skill in play by theWordsOfASkillInPlay and a hit-point rise by hpGainLine (the-words-of-a-unit-a-
// list-of-items-a-hit-point-rise-and-a-mastery-order.ts), on the values alone. A kind with no words here is a compile error (the `never` below).
import type { TheFactOfAHerosExperienceLine } from '../../engine/heroes/the-facts-a-heros-experience-lines-record.ts';
import type { ACauseOfAHerosMaximumHp } from '../../engine/heroes/skills-and-hp.ts';
import { KC_SKILL_LABELS as SKILL_LABELS } from '../../content/kingdoms-call-data.ts';
import { MASTERY_UNLOCKS } from '../../content/kingdoms-call-data.ts';
import { theWordsOfASkillInPlay } from './the-words-of-a-roll-a-host-and-a-skill-shown.ts';
import {
  hpGainLine,
  theNameWithItsArticle,
} from './the-words-of-a-unit-a-list-of-items-a-hit-point-rise-and-a-mastery-order.ts';
import { dispFloor } from '../../engine/rules-on-plain-values/a-number-shown-to-a-player-rounded-down.ts';
import { theWordsInATableFor } from './the-words-of-the-order-dispatchs-lines.ts';
import { THE_NAME_OF_EACH_VOW } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';

/** What each mastery level of each skill grants, as the content words it, by the skill's slug. */
const THE_UNLOCKS_OF_EACH_SKILL: Readonly<Record<string, Readonly<Record<number, string>> | undefined>> =
  MASTERY_UNLOCKS;

/** A skill's label ("White Magic"), else its slug. */
function theSkillsLabel(skill: string): string {
  return theWordsInATableFor(SKILL_LABELS, skill) ?? skill;
}

/** Where and against whom a rise was earned: " in single combat with Gorm before the Battle for Highmoor", " in the
 *  fighting at Highmoor", or nothing. */
function whereItWasEarned(duelWith: string | null, provinceName: string | null): string {
  if (duelWith !== null)
    return ` in single combat with ${duelWith}${provinceName !== null ? ` before the Battle for ${provinceName}` : ''}`;
  return provinceName !== null ? ` in the fighting at ${provinceName}` : '';
}

/** A cause of a hero's maximum HP changing, as a line names it (R-249): a discovery by its name ("Barkskin"), an item
 *  as the one he holds ("the Amulet of Fortitude"). */
function aCauseNamed(cause: ACauseOfAHerosMaximumHp): string {
  return cause.kind === 'item' ? theNameWithItsArticle(cause.name) : cause.name;
}
/** The causes of a hero's maximum HP changing, listed: "Barkskin", "Barkskin and the Amulet of Fortitude", "A, B and
 *  C". */
function theCausesOfAMaximumHpListed(causes: readonly ACauseOfAHerosMaximumHp[]): string {
  return theNamesListed(causes.map(aCauseNamed));
}
/** Names listed as a sentence does: "A", "A and B", "A, B and C" ('' for none). */
export function theNamesListed(names: readonly string[]): string {
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1) ?? ''}` : (names[0] ?? '');
}
/** "hardens" for one cause, "harden" for several. */
function hardens(causes: readonly ACauseOfAHerosMaximumHp[]): string {
  return causes.length > 1 ? 'harden' : 'hardens';
}
/** Words at the head of a sentence: the first letter a capital ("The Amulet of Fortitude"). */
function atTheHeadOfASentence(words: string): string {
  return words.charAt(0).toUpperCase() + words.slice(1);
}
/** A skill's rise or a practice's maximum HP, in brackets: " (Max HP +3 → 18.)", or with what brings it, " (Barkskin:
 *  Max HP +3 → 18.)"; nothing when it brings none. */
export function theMaximumHpARiseBrings(rise: number, maxHp: number, from: readonly ACauseOfAHerosMaximumHp[]): string {
  if (!(rise > 0)) return '';
  const cause = from.length > 0 ? atTheHeadOfASentence(theCausesOfAMaximumHpListed(from)) + ': ' : '';
  return ` (${cause}Max HP +${String(rise)} → ${String(maxHp)}.)`;
}

/** The words of one fact of a hero's experience and hit points lines. */
export function theWordsOfAHerosExperienceLine(fact: TheFactOfAHerosExperienceLine): string {
  switch (fact.kind) {
    case 'a wandering hero learns from the fighting':
      return `📜 ${fact.heroName.replace(/\s*\(wandering\)/i, '')} learns from the fighting — ${theSkillsLabel(fact.skill)} rises to ${String(fact.level)}.`;
    case "a hero's skill rises through experience":
      return `📈 ${fact.heroName}'s ${theSkillsLabel(fact.skill)} rises to level ${String(fact.level)} through hard-won experience${whereItWasEarned(fact.duelWith, fact.provinceName)}${theWordsOfASkillInPlay(fact.skillInPlay)}.${theMaximumHpARiseBrings(fact.maxHpRise, fact.maxHp, fact.maxHpFrom)}`;
    case 'a hero attains mastery of a skill': {
      const unlock = THE_UNLOCKS_OF_EACH_SKILL[fact.skill]?.[fact.level];
      return `🎉 ${fact.heroName} attains mastery of ${theSkillsLabel(fact.skill)} — level ${String(fact.level)}!${unlock ? ' ' + unlock : ''}`;
    }
    case "a sworn hero's bond holds back a skill's rise":
      return `📜 ${fact.heroName} is bound by the ${THE_NAME_OF_EACH_VOW[fact.vow]}: his ${theSkillsLabel(fact.skill)} does not rise, though he had earned it.`;
    case "a hero's growing renown raises his wage":
      return `💰 ${fact.heroName}'s ${theSkillsLabel(fact.skill)} ${String(fact.level)} raises their wage to ${String(fact.wageAfter)}g/turn (was ${String(fact.wageBefore)}g/turn).`;
    case 'a hero is hardened after a fight':
      return hpGainLine({ name: fact.heroName }, fact.rise);
    case "a hero's maximum hit points rise as the phase ends": {
      const gained = fact.gained ?? [];
      const lost = fact.lost ?? [];
      const rises = `maximum HP rises by ${String(fact.by)} to ${String(fact.maxHp)} (current HP ${String(dispFloor(fact.hp))})`;
      if (gained.length === 0) return `💪 ${fact.heroName}'s ${rises}.`;
      const without = lost.length > 0 ? `, without ${theCausesOfAMaximumHpListed(lost)},` : '';
      return `💪 ${atTheHeadOfASentence(theCausesOfAMaximumHpListed(gained))} ${hardens(gained)} ${fact.heroName}${without}: his ${rises}.`;
    }
    case "a hero's maximum hit points fall as the phase ends": {
      const gained = fact.gained ?? [];
      const lost = fact.lost ?? [];
      const falls = `${fact.heroName}'s maximum HP falls by ${String(fact.by)} to ${String(fact.maxHp)}`;
      if (lost.length === 0) return falls + '.';
      const though = gained.length > 0 ? `, though ${theCausesOfAMaximumHpListed(gained)} ${hardens(gained)} him` : '';
      return `Without ${theCausesOfAMaximumHpListed(lost)}${though}, ${falls}.`;
    }
    default: {
      const aKindWithNoWords: never = fact;
      throw new Error(`a hero's experience lines have no words for ${JSON.stringify(aKindWithNoWords)}`);
    }
  }
}
