// The ancestors' watch (R-384): a Pagan realm sees the province where each hero who served it when he
// died lies, and each province beside it, as if a hero of its own stood in each: the king too, however he died. The
// grave is the world's record of him (G.heroGraveyard: where he lies, the realm he served), so the watch holds while
// it does: it ends when he is raised (his grave leaves the world) or the realm falls. A king who passed beyond recall
// when a later king fell (his grave left the graveyard) is watched still, where the realm keeps that he lies
// (`_gravesOfItsKingsBeyondRecall`). The realm's view adds these provinces to those its heroes stand in (what-each-realm-may-see-of-the-world.ts), and the bots read that view.
// The realm meets the realms the watch shows (R-510): the phase's bookkeeping (updateProvinceMemory) reads these provinces.
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { getNeighborsP } from '../world/map-helpers.ts';
import type { GameState } from '../../schemas/saved-game-state.ts';

/** The provinces realm `realm`'s ancestors watch (R-384): none unless it is of the row's creed and stands; else the
 *  place of each grave of a hero who served it when he died, and of each of its kings beyond recall, and each province
 *  beside one. */
export function theProvincesTheAncestorsWatch(
  gs: Pick<GameState, 'players' | 'world' | 'heroGraveyard'>,
  realm: number,
): ReadonlySet<number> {
  const watched = new Set<number>();
  const theRealm = gs.players[realm];
  if (!theRealm || theRealm._eliminated === true) return watched;
  if (theRealm.alignment !== ALIGNMENT_ABILITIES['the-ancestors-watch'].alignment) return watched;
  const W = gs.world;
  const whereTheyLie = [
    ...(asItsGuardReadsIt(gs.heroGraveyard) ?? []).filter((g) => g.player === realm).map((g) => g.location),
    ...(theRealm._gravesOfItsKingsBeyondRecall ?? []).map((g) => g.location),
  ];
  for (const where of whereTheyLie) {
    const p = W.provinces[where];
    if (!p) continue;
    watched.add(p.id);
    for (const n of getNeighborsP(p, W.cols, W.rows, W.provinces)) watched.add(n.id);
  }
  return watched;
}
