// ── THE STANDING DEAD: SKELETAL COMPANIES THAT KEEP IN A BARROW OR BLIGHTED PROVINCE (B-09h, R-341) ────
// The engine's rules of a hero, an army, an item, a level or a number, never the world, live in this folder
// (src/engine/rules-on-plain-values/): its files import only src/content and each other, so the player portal can
// share them (P1-11a). The crumbling after the phases asks it of each host and each garrison of skeletons.
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';

/** The facts the standing dead read of a skeletal company's place. */
export interface WhereTheDeadStand {
  /** The alignment of the company's realm (the host's hero's, or the garrison's holder's). */
  readonly theAlignmentOfItsRealm: string | null | undefined;
  /** Whether its realm holds the province it stands in. */
  readonly itsRealmHoldsIt: boolean;
  readonly itHoldsABarrow: boolean;
  readonly itIsBlighted: boolean;
}
/** Whether skeletal companies keep there with no necromancer (R-341): in a barrow or blighted province their realm
 *  holds, a realm of the row's alignment. */
export function doTheDeadStandThere(w: WhereTheDeadStand): boolean {
  return (
    w.theAlignmentOfItsRealm === ALIGNMENT_ABILITIES['the-standing-dead'].alignment &&
    w.itsRealmHoldsIt &&
    (w.itHoldsABarrow || w.itIsBlighted)
  );
}
