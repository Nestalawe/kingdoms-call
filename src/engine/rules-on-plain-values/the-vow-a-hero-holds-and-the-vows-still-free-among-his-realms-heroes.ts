// The vow a hero holds, and the vows still free among his realm's heroes (B-09b: Swear a Vow). A hero of a Good realm
// swears one of the five vows (THE_VOWS, src/content/alignment-abilities-their-keys-names-numbers-and-words.ts) and
// keeps it until he dies; each vow is held by one living hero of the realm at a time, and a fallen hero's vow is free
// to swear again. The turn's Swear a Vow (src/engine/orders/alignment/swear-a-vow-…ts), the bots' choice and the order
// form's field (through src/shared/) read these, so the three agree on which vows are free.
// This folder's files import only src/content and each other, so the player portal can share them (P1-11a).
import {
  ALIGNMENT_ABILITIES,
  THE_VOWS,
  type AnAlignmentAbility,
  type AVow,
} from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';

/** A hero as the vows read him: whether he lives (none: he does), and the vow the save holds (none: no vow). */
export interface AHeroAsTheVowsReadHim {
  readonly alive?: boolean | null | undefined;
  readonly vow?: string | null | undefined;
}

/** The vow a hero holds: the save's, when it is one of the five, else null (no vow, or words no vow is named by). */
export function theVowAHeroHolds(hero: AHeroAsTheVowsReadHim): AVow | null {
  return THE_VOWS.find((vow) => vow === hero.vow) ?? null;
}

/** The living hero among `theHeroesOfHisRealm` who holds `vow`, or undefined for none (a fallen hero holds none). */
export function theLivingHeroWhoHoldsTheVow<H extends AHeroAsTheVowsReadHim>(
  theHeroesOfHisRealm: readonly H[],
  vow: AVow,
): H | undefined {
  return theHeroesOfHisRealm.find((h) => h.alive !== false && theVowAHeroHolds(h) === vow);
}

/** The vows no living hero among `theHeroesOfHisRealm` holds, in the books' order. */
export function theVowsStillFreeAmong(theHeroesOfHisRealm: readonly AHeroAsTheVowsReadHim[]): AVow[] {
  return THE_VOWS.filter((vow) => theLivingHeroWhoHoldsTheVow(theHeroesOfHisRealm, vow) === undefined);
}

/** The vow a hero holds whose bond forbids him to lead companies (B-09b: the Vow of Mercy), or null when he holds no
 *  vow or his vow's bond forbids him none: its row's `theBondForbidsHimToLeadCompanies`. Read by the vow, not his
 *  realm: the bond is the hero's own. The turn reads it where companies would come to him (a Recruit Armies, a Pick Up
 *  Army, a hand-over, a coward's host left on the field, the oath itself while he leads some). */
export function theVowWhoseBondForbidsAHeroToLeadCompanies(hero: AHeroAsTheVowsReadHim): AVow | null {
  const theVow = theVowAHeroHolds(hero);
  if (theVow === null) return null;
  const theRows: readonly AnAlignmentAbility[] = Object.values(ALIGNMENT_ABILITIES);
  return theRows.some(
    (row) =>
      row.howItIsUsed === 'always on' &&
      row.theVowItIsTheBoonAndBondOf === theVow &&
      row.theBondForbidsHimToLeadCompanies === true,
  )
    ? theVow
    : null;
}

/** The vow a hero holds whose bond forbids his skill `theSkill` to rise (B-09b: the Vow of the Lore, which lets none rise but
 *  his magic and Sage), or null when he holds no vow, or his vow's bond lets it rise: its row's
 *  `theBondLetsNoOtherSkillRise`, with the skills its row raises. Read by the vow, not his realm. The turn reads it where a
 *  skill would rise through experience, and the bonds' table where he would practise it. */
export function theVowWhoseBondForbidsASkillToRise(hero: AHeroAsTheVowsReadHim, theSkill: string): AVow | null {
  const theVow = theVowAHeroHolds(hero);
  if (theVow === null) return null;
  const theRows: readonly AnAlignmentAbility[] = Object.values(ALIGNMENT_ABILITIES);
  for (const row of theRows) {
    if (
      row.howItIsUsed === 'always on' &&
      row.theVowItIsTheBoonAndBondOf === theVow &&
      row.theBondLetsNoOtherSkillRise
    ) {
      const theSkillsThatMayRise: readonly string[] = row.theSkillsItRaises ?? [];
      return theSkillsThatMayRise.includes(theSkill.trim().toLowerCase()) ? null : theVow;
    }
  }
  return null;
}

/** The duel stance a hero's vow's bond holds him to, whatever his orders set (B-09b: the Vow of the Banner's Challenge),
 *  or null when he holds no vow or his vow's bond holds him to none: its row's `theDuelStanceItsBondHoldsHimTo`. The
 *  engine's duelStanceOf and the order form's duel stance read it (the form through src/shared/), so the two agree. */
export function theDuelStanceAVowsBondHoldsAHeroTo(hero: AHeroAsTheVowsReadHim): 'challenge' | 'accept' | null {
  const theVow = theVowAHeroHolds(hero);
  if (theVow === null) return null;
  const theRows: readonly AnAlignmentAbility[] = Object.values(ALIGNMENT_ABILITIES);
  for (const row of theRows) {
    if (row.howItIsUsed === 'always on' && row.theVowItIsTheBoonAndBondOf === theVow) {
      const theStance = row.theDuelStanceItsBondHoldsHimTo;
      if (theStance !== undefined) return theStance;
    }
  }
  return null;
}
