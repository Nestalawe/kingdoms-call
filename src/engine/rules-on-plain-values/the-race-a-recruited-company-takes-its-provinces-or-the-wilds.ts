// ── The race a recruited company takes: its province's, or the wild's ────
// The engine's rules of a hero, an army, an item, a level or a number, never the world, live in this folder
// (src/engine/rules-on-plain-values/): its files import only src/content and each other, so the player portal can
// share them (P1-11a).
import {
  KC_SEA_BEASTS_RAISED_AS_THE_PRIMAL_RACE_WHOEVER_RAISES_THEM,
  THE_RACE_A_COMPANY_OR_PROVINCE_OF_NO_RACE_READS_AS,
  THE_RACE_OF_THE_WILD,
} from '../../content/kingdoms-call-data.ts';

// The wild sea beasts a recruit raises as the Primal race, whoever raises them (content's fact), as a Set.
const SEA_BEASTS_RAISED_AS_THE_PRIMAL_RACE_WHOEVER_RAISES_THEM: ReadonlySet<string> = new Set(
  KC_SEA_BEASTS_RAISED_AS_THE_PRIMAL_RACE_WHOEVER_RAISES_THEM,
);

/** The race a company of the type takes when it is recruited in a province of the race: the wild's for Whale Cohorts
 *  and Shark Shoals (wild sea beasts, whoever raises them), else the province's, or the race a province of none reads
 *  as. The Recruit Armies order gives it the company, and the report's recruit list reads its move by it (R-245). */
export function theRaceARecruitedCompanyTakes(theType: string, theProvincesRace: string | null | undefined): string {
  return SEA_BEASTS_RAISED_AS_THE_PRIMAL_RACE_WHOEVER_RAISES_THEM.has(theType)
    ? THE_RACE_OF_THE_WILD
    : (theProvincesRace ?? '') || THE_RACE_A_COMPANY_OR_PROVINCE_OF_NO_RACE_READS_AS;
}
