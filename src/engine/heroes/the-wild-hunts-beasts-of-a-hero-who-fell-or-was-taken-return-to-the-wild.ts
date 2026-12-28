import { theUnitsAsTheLineNamesThem } from '../battle/the-facts-a-battles-lines-record.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import {
  emit,
  seenThereInItsProvinceElseByTheWorld,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from '../turn/events-and-their-audiences.ts';
import type { ArmyInABattle } from '../army-tables.ts';
import type { TurnContext } from '../turn/context.ts';

// ── THE WILD HUNT'S BEASTS GO BACK TO THE WILD (R-440, R-545) ────
// The beasts a Wild Hunt bound are bound to the hero who bound them. When he falls or is taken captive they return to the
// wild: neither garrisoned, nor fallen back with the host, nor made mercenaries, nor left with a host that fights on
// without him. (A spared coward's go too: abandonHostOnFlight, heroes/hero-death-and-leaderless-hosts.ts.)

/** A hero as his bound beasts leave him: his name, whose he is, where he stands, and his host (a gap read as none). */
interface AHeroAsHisBeastsLeaveHim {
  readonly name: string;
  readonly player: number | null;
  readonly location: number;
  armies?: readonly ArmyInABattle[] | null | undefined;
}

/** Whether a company is a beast the Wild Hunt bound (its mark: the last turn it serves), and no summoned one. */
export function isABeastOfTheWildHunt(a: Pick<ArmyInABattle, '_temporary' | '_wildHuntUntilTurn'>): boolean {
  return !a._temporary && a._wildHuntUntilTurn != null;
}

/** Takes the Wild Hunt's beasts out of a hero's host, with a line to his realm; the rest of the host stays as it is.
 *  Nothing happens for a host with none. */
export function theWildHuntsBeastsOfAHeroReturnToTheWild(
  turnContext: TurnContext,
  hero: AHeroAsHisBeastsLeaveHim,
  whatBefellHim: 'fallen' | 'taken captive',
): void {
  const hisHost = hero.armies ?? [];
  const theHuntsBeasts = hisHost.filter(isABeastOfTheWildHunt);
  if (theHuntsBeasts.length === 0) return;
  hero.armies = hisHost.filter((a) => !isABeastOfTheWildHunt(a));
  emit(turnContext, {
    type: 'explore',
    fact: {
      kind: "the Wild Hunt's beasts of a hero who fell or fled return to the wild",
      heroName: hero.name,
      heFled: false,
      heWasTakenCaptive: whatBefellHim === 'taken captive',
      beasts: theUnitsAsTheLineNamesThem(theHuntsBeasts),
    },
    ...seenThereInItsProvinceElseByTheWorld(
      { actor: hero.player, realms: hero.player != null ? [hero.player] : [] },
      'there',
      asItsGuardReadsIt(turnContext.G.world.provinces[hero.location])?.id,
    ),
    hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
    phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
  });
}
