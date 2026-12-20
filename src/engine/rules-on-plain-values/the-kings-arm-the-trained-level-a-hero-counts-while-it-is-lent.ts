// ── THE KING'S ARM: THE TRAINED LEVEL A HERO COUNTS WHILE IT IS LENT (B-09c1 item 7; R-473) ──
// Lend the King's Arm (a Good king's order: orders/alignment/lend-the-kings-arm-a-good-kings-order-to-lend-a-hero-his-
// level-in-a-skill.ts) writes the lend on both heroes: on the hero, the skill and the king's trained level in it; on the
// king, the skill. Each is stamped with the turn it was lent in, and the new turn takes both away
// (turn/new-turn-counter-…ts), so a lend lasts from its phase to the turn's end. While it lasts the hero counts his own
// level in that skill and the king's added to it, up to 9, and the king counts 0 (R-473); every other skill, and their
// trained levels as the save holds them (`skills`, which the mastery orders read), stay as they are. The hero's
// passive mastery perks read the sum too, the king's his own trained level (R-474: theLevelAHerosMasteriesCount). The skill reader
// (heroes/skills-and-hp.ts, skillBonusBreakdown) reads a hero's trained level here; items, auras and the realm's rules
// add to it as before. So does every other rule that reads a skill's level for its effect (skillLevel, titles/perks.ts,
// and theSkillsAHeroCounts below: research, a spell's level and the spells a school allows, a spy's contest, the order
// heroes act in, the discoveries); only the masteries, perks and mastery-gated orders read the save's `skills` (R-261:
// theTrainedLevelAMasteryReads and perkTier for the masteries and perks, theTrainedLevelTheSaveHolds for the mastery
// orders: titles/perks.ts).
// The engine's rules of plain values live in this folder (src/engine/rules-on-plain-values/): this one imports a type of
// content alone.
import type { KC_SKILLS } from '../../content/kingdoms-call-data.ts';

/** Each skill's level by its name: each of KC_SKILLS by its own, and any other name the save may hold. */
export type TheLevelsOfEachSkill = Partial<Record<(typeof KC_SKILLS)[number], number>> &
  Partial<Record<string, number>>;

/** The lend a hero holds: the skill, by its key (KC_SKILLS), the king's trained level in it, and the turn it was lent. */
export interface TheKingsArmAHeroHolds {
  readonly skill: string;
  readonly level: number;
  readonly turn: number;
}
/** The lend a king gave: the skill, by its key, and the turn he lent it. */
export interface TheArmAKingLent {
  readonly skill: string;
  readonly turn: number;
}

/** A hero as the King's Arm reads him: his trained levels, the lend he holds, and the one he gave. */
export interface AHeroAsTheKingsArmReadsHim {
  readonly skills?: Readonly<Partial<Record<string, number>>> | null | undefined;
  readonly _theKingsArm?: TheKingsArmAHeroHolds | null | undefined;
  readonly _theArmHeLent?: TheArmAKingLent | null | undefined;
}

/** The most a lent skill's sum reaches: 9, the most a skill is trained to (R-473). */
const THE_MOST_A_LENT_SKILL_COUNTS = 9;

/** His own trained level in a skill lent him, and the king's added to it, up to 9 (R-473). */
function hisOwnAndTheKingsLevel(hero: AHeroAsTheKingsArmReadsHim, theKingsArm: TheKingsArmAHeroHolds): number {
  return Math.min(THE_MOST_A_LENT_SKILL_COUNTS, (Number(hero.skills?.[theKingsArm.skill]) || 0) + theKingsArm.level);
}

/** Each skill's trained level the hero counts, as the save writes them but for a lend: a copy of `skills` with the
 *  lent skill at his own level and the king's, up to 9, or at 0 for the king who lent it. */
export function theSkillsAHeroCounts(hero: AHeroAsTheKingsArmReadsHim): TheLevelsOfEachSkill {
  const counted: TheLevelsOfEachSkill = { ...hero.skills };
  if (hero._theKingsArm) counted[hero._theKingsArm.skill] = hisOwnAndTheKingsLevel(hero, hero._theKingsArm);
  if (hero._theArmHeLent) counted[hero._theArmHeLent.skill] = 0;
  return counted;
}

/** The trained level the hero counts in the skill: 0 in a skill he lent as king, his own and the king's in one lent
 *  him (up to 9), else his own (none: 0). */
export function theTrainedLevelAHeroCounts(hero: AHeroAsTheKingsArmReadsHim, skill: string): number {
  if (hero._theArmHeLent?.skill === skill) return 0;
  if (hero._theKingsArm?.skill === skill) return hisOwnAndTheKingsLevel(hero, hero._theKingsArm);
  return Number(hero.skills?.[skill]) || 0;
}

/** The level a hero's passive mastery perks read in a skill (R-474): his own trained level, and the king's added in a
 *  skill lent him (up to 9). The king who lent it keeps his own: the lend takes his arm, not his mastery. A mastery
 *  order never reads this: it reads the trained level the save holds. */
export function theLevelAHerosMasteriesCount(hero: AHeroAsTheKingsArmReadsHim, skill: string): number {
  if (hero._theKingsArm?.skill === skill) return hisOwnAndTheKingsLevel(hero, hero._theKingsArm);
  return Number(hero.skills?.[skill]) || 0;
}
