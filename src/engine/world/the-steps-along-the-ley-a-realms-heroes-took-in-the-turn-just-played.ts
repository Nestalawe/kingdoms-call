// The steps along the ley a realm's heroes took in the turn just played (R-462), as its report told them ("a hero steps
// along the ley"), kept on the realm's own record for a computer realm to plan its next turn from: a host that stepped
// and fought no battle stays off the ley the next turn (bots/movement.ts). The Rite of the Ley's resolver notes each step
// that arrives (orders/alignment/perform-rite-…ts); the turns before the newest step's are dropped, as the battles its
// heroes led are (the-news-the-world-keeps-of-each-battle-between-two-realms.ts, B-50g).
import type { GameState } from '../../schemas/saved-game-state.ts';

/** A step along the ley a realm's hero took: the turn, the hero and the province he stepped into. */
export interface AStepAlongTheLey {
  readonly t: number;
  readonly h: number;
  readonly p: number;
}

/** The step joins those the hero's realm keeps of this turn; the turns before this one are dropped. */
export function noteTheStepAlongTheLeyAHeroTook(G: GameState, theRealm: number, theStep: AStepAlongTheLey) {
  const theRealms: readonly (GameState['players'][number] | null | undefined)[] = G.players;
  const realm = theRealms[theRealm];
  if (!realm) return;
  realm._theStepsAlongTheLeyItsHeroesTook = [
    ...(realm._theStepsAlongTheLeyItsHeroesTook ?? []).filter((x) => x.t === theStep.t),
    { ...theStep },
  ];
}

/** The steps along the ley realm `realm`'s heroes took in turn `turn`. */
export function theStepsAlongTheLeyItsHeroesTookIn(
  realm: { readonly _theStepsAlongTheLeyItsHeroesTook?: readonly AStepAlongTheLey[] | undefined } | null | undefined,
  turn: number,
): readonly AStepAlongTheLey[] {
  return (realm?._theStepsAlongTheLeyItsHeroesTook ?? []).filter((x) => x.t === turn);
}
