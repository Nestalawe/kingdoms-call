// ── A CHARM ENDS, AND THE HERO SERVES HIS OWN LORD AGAIN ────
// A hero an enemy's Charm seized serves the charmer until Early Winter, or until the charmer's realm concedes (R-580).
// Then his own realm commands him again, his moves counted afresh under it, and the charm's marks go. Who is told, and
// what becomes of him if his own realm has left the world meanwhile, the caller settles.
import { setMovePool } from '../units/movement-pools.ts';
import type { HeroInABattle } from '../army-tables.ts';
import type { TurnContext } from '../turn/context.ts';

/** A seized hero is his own realm's again. His own realm; null when no charm holds him (nothing is done). */
export function aCharmEndsAndTheHeroServesHisOwnLordAgain(
  turnContext: TurnContext,
  hero: HeroInABattle,
): number | null {
  const back = hero._charmOriginalPlayer;
  if (!hero._charmTempControl || back == null) return null;
  if (hero.player !== back) {
    hero.player = back;
    setMovePool(turnContext, hero);
  }
  delete hero._charmTempControl;
  delete hero._charmControlFrom;
  delete hero._charmedByPlayer;
  delete hero._charmedForPhase;
  delete hero._charmOriginalPlayer;
  return back;
}
