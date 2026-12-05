// ── The skills in their order, and a hero's fame in words (plan P1-11a3) ────
// The engine's rules of a hero, an army, an item, a level or a number, never the world, live in this folder
// (src/engine/rules-on-plain-values/): its files import only src/content and each other, so the player portal can
// share them (P1-11a).
import { KC_SKILLS } from '../../content/kingdoms-call-data.ts';

/** A hero as topSkillOf reads him: his skills, by name. */
export interface HeroWithSkills {
  readonly skills?: Readonly<Record<string, number>> | null | undefined;
}

export const ALL_SKILLS: string[] = KC_SKILLS.slice();

// ── HERO FAME ── a wandering hero's reputation is described, never numbered: the Hire and Broker
// dropdowns quote the same words the Intelligence report uses. Module level; buildPlayerReport's
// own copies delegate here so the two can never drift apart.
/** The bands a hero's best skill is told in, from the highest: the least level each starts at, its words, and the
 *  one level a computer realm reads the band as, where its report shows only the words (B-17bx, R-043): the band's
 *  middle, as a host's size band is read (B-17bu). The highest band has no top: read a level above its least. */
const THE_LOWEST_BAND_A_HEROS_FAME_IS_TOLD_IN = { theLeastLevel: 0, words: 'renowned for', theLevelTheBotsReadItAs: 2 };
const THE_BANDS_A_HEROS_FAME_IS_TOLD_IN: readonly (typeof THE_LOWEST_BAND_A_HEROS_FAME_IS_TOLD_IN)[] = [
  { theLeastLevel: 7, words: 'has a heroic level of', theLevelTheBotsReadItAs: 8 },
  { theLeastLevel: 4, words: 'legendary for', theLevelTheBotsReadItAs: 5 },
  THE_LOWEST_BAND_A_HEROS_FAME_IS_TOLD_IN,
];
function theBandAHerosFameIsToldIn(level: number | null | undefined) {
  const l = level || 0;
  return (
    THE_BANDS_A_HEROS_FAME_IS_TOLD_IN.find((band) => l >= band.theLeastLevel) ?? THE_LOWEST_BAND_A_HEROS_FAME_IS_TOLD_IN
  );
}
export function skillFameLabelM(level: number | null | undefined): string {
  return theBandAHerosFameIsToldIn(level).words;
}
/** The one level a computer realm reads a hero's best skill as, from the band its report tells it in (B-17bx): the
 *  band's middle, never the level itself. */
export function theLevelTheBotsReadAHerosFameAs(level: number | null | undefined): number {
  return theBandAHerosFameIsToldIn(level).theLevelTheBotsReadItAs;
}
export function topSkillOf(char: HeroWithSkills | null | undefined): { skill: string; level: number } | null {
  const skills = Object.entries((char && char.skills) || {}).filter(([, v]) => v > 0);
  if (!skills.length) return null;
  const maxLevel = Math.max(...skills.map(([, v]) => v));
  const tied = skills.filter(([, v]) => v === maxLevel);
  // Deterministic tie-break by canonical skill order, so the same hero reads the same everywhere.
  tied.sort((a, b) => ALL_SKILLS.indexOf(a[0]) - ALL_SKILLS.indexOf(b[0]));
  const top = tied[0];
  if (!top) return null; // never met: the highest level is one of the skills above
  const [sk, lv] = top;
  return { skill: sk, level: lv };
}
