// A hero's skill as his realm's alignment raises it (the alignment abilities' family): the abilities that make a
// hero count a skill levels higher ("aHerosStanding: a realm's alignment raises the level a hero's skill counts at").
// Each reads its numbers from its row (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts); the
// runner (the-registry-of-alignment-abilities.ts) is handed the alignment of the realm the hero serves (R-260) and adds
// the levels of those it holds. The levels add as an item's bonus does, within the skill's ceiling, and never to his
// trained level (R-261: no mastery perk or order comes of them). A vow's boon (Swear a Vow) acts for the hero
// who holds the vow its row names, in the situation it names. No effect draws a die.
import {
  ALIGNMENT_ABILITIES,
  type AlignmentAbilitySlug,
} from '../../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import type { TheStagesOfEachHookPoint } from '../the-registry-of-content-effects.ts';
import { theLevelsTheDruidicAlignmentSkillAdds } from '../../rules-on-plain-values/beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts';

const GOOD_ALIGNMENT_SKILL = ALIGNMENT_ABILITIES['good-alignment-skill'];
const DIVINE_ALIGNMENT_SKILL = ALIGNMENT_ABILITIES['divine-alignment-skill'];
const UNDEAD_ALIGNMENT_SKILL = ALIGNMENT_ABILITIES['undead-alignment-skill'];
const DRUIDIC_ALIGNMENT_SKILL = ALIGNMENT_ABILITIES['druidic-alignment-skill'];
const PAGAN_ALIGNMENT_SKILL = ALIGNMENT_ABILITIES['pagan-alignment-skill'];
const NEUTRAL_ALIGNMENT_SKILL = ALIGNMENT_ABILITIES['neutral-alignment-skill'];
const GUILDS = ALIGNMENT_ABILITIES.guilds;
const BARROWS_STRENGTHEN_THE_NECROMANCERS = ALIGNMENT_ABILITIES['barrows-strengthen-the-necromancers'];
const FELLOWSHIP_OF_THE_TABLE = ALIGNMENT_ABILITIES['fellowship-of-the-table'];
const THE_VOW_OF_THE_QUEST = ALIGNMENT_ABILITIES['the-vow-of-the-quest'];
const THE_VOW_OF_THE_CHAMPION = ALIGNMENT_ABILITIES['the-vow-of-the-champion'];
const THE_VOW_OF_THE_LORE = ALIGNMENT_ABILITIES['the-vow-of-the-lore'];
/** Whether a vow's row raises the skill read, for the hero who holds its vow. */
const aVowsBoonRaises = (
  theRow: { readonly theVowItIsTheBoonAndBondOf: string; readonly theSkillsItRaises: readonly string[] },
  facts: { readonly theSkill: string; readonly theVowHeHolds: string | null },
): boolean =>
  facts.theVowHeHolds === theRow.theVowItIsTheBoonAndBondOf && theRow.theSkillsItRaises.includes(facts.theSkill);

/** "aHerosStanding: a realm's alignment raises the level a hero's skill counts at": Good's alignment skill, its row's
 *  levels to its skill (Tactical) once he has its least trained level, in any situation; Divine's (R-280) the
 *  same to White Magic; Undead's (R-330) to Necromancy, and its barrows a level each (R-335); Druidic's
 *  (R-356) to Druid, by the rule the masteries' Druid shares (theLevelsTheDruidicAlignmentSkillAdds); Pagan's
 *  (R-385) to Explorer, as Undead's; Neutral's to Sage, the same, and its Guilds (R-399) to Spy
 *  and Thief; nothing otherwise. */
export const A_REALMS_ALIGNMENT_RAISES_THE_LEVEL_A_HEROS_SKILL_COUNTS_AT = {
  'good-alignment-skill': (facts) =>
    facts.theSkill === GOOD_ALIGNMENT_SKILL.theSkillItRaises &&
    facts.theTrainedLevel >= GOOD_ALIGNMENT_SKILL.theNumbers.theLeastTrainedLevel.value
      ? GOOD_ALIGNMENT_SKILL.theNumbers.theLevelsHigher.value
      : 0,
  'divine-alignment-skill': (facts) =>
    facts.theSkill === DIVINE_ALIGNMENT_SKILL.theSkillItRaises &&
    facts.theTrainedLevel >= DIVINE_ALIGNMENT_SKILL.theNumbers.theLeastTrainedLevel.value
      ? DIVINE_ALIGNMENT_SKILL.theNumbers.theLevelsHigher.value
      : 0,
  'undead-alignment-skill': (facts) =>
    facts.theSkill === UNDEAD_ALIGNMENT_SKILL.theSkillItRaises &&
    facts.theTrainedLevel >= UNDEAD_ALIGNMENT_SKILL.theNumbers.theLeastTrainedLevel.value
      ? UNDEAD_ALIGNMENT_SKILL.theNumbers.theLevelsHigher.value
      : 0,
  'druidic-alignment-skill': (facts) =>
    facts.theSkill === DRUIDIC_ALIGNMENT_SKILL.theSkillItRaises
      ? theLevelsTheDruidicAlignmentSkillAdds(facts.theTrainedLevel)
      : 0,
  'pagan-alignment-skill': (facts) =>
    facts.theSkill === PAGAN_ALIGNMENT_SKILL.theSkillItRaises &&
    facts.theTrainedLevel >= PAGAN_ALIGNMENT_SKILL.theNumbers.theLeastTrainedLevel.value
      ? PAGAN_ALIGNMENT_SKILL.theNumbers.theLevelsHigher.value
      : 0,
  'neutral-alignment-skill': (facts) =>
    facts.theSkill === NEUTRAL_ALIGNMENT_SKILL.theSkillItRaises &&
    facts.theTrainedLevel >= NEUTRAL_ALIGNMENT_SKILL.theNumbers.theLeastTrainedLevel.value
      ? NEUTRAL_ALIGNMENT_SKILL.theNumbers.theLevelsHigher.value
      : 0,
  // Guilds (R-399): its row's levels to Spy and to Thief, as Neutral's alignment skill to Sage
  guilds: (facts) =>
    GUILDS.theSkillsItRaises.some((theSkill) => theSkill === facts.theSkill) &&
    facts.theTrainedLevel >= GUILDS.theNumbers.theLeastTrainedLevel.value
      ? GUILDS.theNumbers.theLevelsHigher.value
      : 0,
  // barrows strengthen the necromancers (R-335): its row's levels for each barrow his realm holds
  'barrows-strengthen-the-necromancers': (facts) =>
    facts.theSkill === BARROWS_STRENGTHEN_THE_NECROMANCERS.theSkillItRaises &&
    facts.theTrainedLevel >= BARROWS_STRENGTHEN_THE_NECROMANCERS.theNumbers.theLeastTrainedLevel.value
      ? facts.theBarrowsHisRealmHolds * BARROWS_STRENGTHEN_THE_NECROMANCERS.theNumbers.theLevelsABarrowAdds.value
      : 0,
  // Fellowship of the Table: in a battle, its row's levels to his Tactical for each companion who has trained it
  // to the row's least level (R-267, R-268); against a lair's guardians, its row's share of the Melee his best companion
  // counts anywhere, rounded up (R-270)
  'fellowship-of-the-table': (facts) => {
    if (facts.theSituation === 'in a battle' && facts.theSkill === FELLOWSHIP_OF_THE_TABLE.theSkillItRaises)
      return (
        facts.theTrainedLevelsOfHisCompanions.filter(
          (level) => level >= FELLOWSHIP_OF_THE_TABLE.theNumbers.theLeastTacticalOfACompanion.value,
        ).length * FELLOWSHIP_OF_THE_TABLE.theNumbers.theLevelsEachCompanionAdds.value
      );
    if (
      facts.theSituation === "against a lair's guardians" &&
      facts.theSkill === FELLOWSHIP_OF_THE_TABLE.theSkillItRaisesAgainstALairsGuardians
    )
      return Math.ceil(
        Math.max(0, ...facts.theEffectiveLevelsOfHisCompanions) *
          FELLOWSHIP_OF_THE_TABLE.theNumbers.theShareOfHisBestCompanionsMeleeHeAdds.value,
      );
    return 0;
  },
  // the Vow of the Quest's boon: its row's levels to his Melee and Archery against a lair's guardians
  'the-vow-of-the-quest': (facts) =>
    facts.theSituation === "against a lair's guardians" && aVowsBoonRaises(THE_VOW_OF_THE_QUEST, facts)
      ? THE_VOW_OF_THE_QUEST.theNumbers.theLevelsHigher.value
      : 0,
  // the Vow of the Champion's boon: its row's levels to his Melee and Archery in personal combat with another hero
  // outside a battle's duel
  'the-vow-of-the-champion': (facts) =>
    facts.theSituation === "in personal combat outside a battle's duel" &&
    aVowsBoonRaises(THE_VOW_OF_THE_CHAMPION, facts)
      ? THE_VOW_OF_THE_CHAMPION.theNumbers.theLevelsHigher.value
      : 0,
  // the Vow of the Lore's boon: its row's levels to each school of magic he has a level in, and to his Sage once he has
  // one, in any situation
  'the-vow-of-the-lore': (facts) =>
    facts.theTrainedLevel >= 1 && aVowsBoonRaises(THE_VOW_OF_THE_LORE, facts)
      ? THE_VOW_OF_THE_LORE.theNumbers.theLevelsHigher.value
      : 0,
} satisfies Partial<
  Record<
    AlignmentAbilitySlug,
    TheStagesOfEachHookPoint['aHerosStanding']["a realm's alignment raises the level a hero's skill counts at"]
  >
>;

/** The name a hero's skill breakdown gives the levels each ability adds (R-526): a creed's alignment skill by its
 *  alignment ("Undead alignment"), its barrows by how many the realm holds ("Barrows held (2)"), and each other rule
 *  by its own name, so a reader sees which rule each level comes from. One name for each effect above, and no other:
 *  an effect with no name here fails to compile. */
export const THE_NAME_A_SKILL_BREAKDOWN_GIVES_THE_LEVELS_EACH_ABILITY_ADDS = {
  'good-alignment-skill': () => `${GOOD_ALIGNMENT_SKILL.alignment} alignment`,
  'divine-alignment-skill': () => `${DIVINE_ALIGNMENT_SKILL.alignment} alignment`,
  'undead-alignment-skill': () => `${UNDEAD_ALIGNMENT_SKILL.alignment} alignment`,
  'druidic-alignment-skill': () => `${DRUIDIC_ALIGNMENT_SKILL.alignment} alignment`,
  'pagan-alignment-skill': () => `${PAGAN_ALIGNMENT_SKILL.alignment} alignment`,
  'neutral-alignment-skill': () => `${NEUTRAL_ALIGNMENT_SKILL.alignment} alignment`,
  guilds: () => 'Guilds',
  'barrows-strengthen-the-necromancers': (facts) => `Barrows held (${String(facts.theBarrowsHisRealmHolds)})`,
  'fellowship-of-the-table': () => 'Fellowship of the Table',
  'the-vow-of-the-quest': () => 'Vow of the Quest',
  'the-vow-of-the-champion': () => 'Vow of the Champion',
  'the-vow-of-the-lore': () => 'Vow of the Lore',
} satisfies Record<
  keyof typeof A_REALMS_ALIGNMENT_RAISES_THE_LEVEL_A_HEROS_SKILL_COUNTS_AT,
  (facts: { readonly theBarrowsHisRealmHolds: number }) => string
>;

/** "aHerosStanding: a realm's alignment multiplies the chance a hero's skill rises": Guilds (R-399), its row's
 *  factor for a rise in Spy or Thief, in the field and by Practice; none (1) for any other skill. */
export const A_REALMS_ALIGNMENT_MULTIPLIES_THE_CHANCE_A_HEROS_SKILL_RISES = {
  guilds: (facts) =>
    GUILDS.theSkillsItRaises.some((theSkill) => theSkill === facts.theSkill)
      ? GUILDS.theNumbers.theFactorOfARise.value
      : 1,
} satisfies Partial<
  Record<
    AlignmentAbilitySlug,
    TheStagesOfEachHookPoint['aHerosStanding']["a realm's alignment multiplies the chance a hero's skill rises"]
  >
>;
