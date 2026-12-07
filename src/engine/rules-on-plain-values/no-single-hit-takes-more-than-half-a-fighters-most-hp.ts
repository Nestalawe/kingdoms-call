// No single hit takes more than half a fighter's most HP (R-248, which supersedes R-080). Every hit is held to it: a
// personal fight's blow, arrow or spell (pcTakeHit), and every hit outside one (a Challenge, a Rampage, Sniper's Mark,
// Divine Judgment, a spy's beating, a lair retreat's wound), reflected harm and thorns, a spell's recoil, death's touch,
// and each round's burn or poison. A tighter cap the target carries (a Legendary guardian's 20%, the Hit cap perk, a
// warding item) is applied first, where it is written, and then this one never bites. Every path asks this one rule; when
// it holds a hit back, the path's line says so in words with no figures, so a rival never learns the target's most HP.

/** The share of a fighter's most HP that no single hit may take. */
export const PC_HIT_CAP_FRAC = 1 / 2;

/** A hit after the cap: the harm it does, and whether the cap held it back. */
export interface AHitAfterTheHalfCap {
  readonly theHarm: number;
  readonly theCapHeldItBack: boolean;
}

/** The harm a hit of `theHarm` does to a fighter of `hisMostHp`: never more than half of it, rounded down, and never
 *  held below 1. A hit at or under the cap is untouched. */
export function aHitAfterTheHalfCap(theHarm: number, hisMostHp: number): AHitAfterTheHalfCap {
  const theCap = Math.max(1, Math.floor(hisMostHp * PC_HIT_CAP_FRAC));
  return theHarm > theCap ? { theHarm: theCap, theCapHeldItBack: true } : { theHarm, theCapHeldItBack: false };
}
