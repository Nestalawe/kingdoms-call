// ── GRAVE GOODS: AN UNDEAD REALM'S GOLD FROM THE BLIGHTED LAND IT HOLDS (B-09h item 6) ──────────────────────────────
// Each Early Winter, each blighted province (Blight the Land's mark, R-338) a realm of the row's alignment holds pays
// it the row's gold, beside the province's tax. Read from its row
// (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts); the turn's Early Winter and the realm's
// report ask it, the world's provinces or the realm's view of them. It draws no die. The engine's rules of a hero, an
// army, an item, a level or a number, never the world, live in this folder: its files import only src/content and
// each other, so the player portal can share them (P1-11a).
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';

/** A province as Grave Goods read it: its id and its holder (none: no realm holds it). */
export interface AProvinceAsGraveGoodsReadIt {
  readonly id: number;
  readonly owner?: number | null | undefined;
}

/** The blighted provinces a realm holds, counted (the dead fear nothing reads it too). */
export const theBlightedProvincesARealmHolds = (
  theRealm: number | null | undefined,
  theProvinces: readonly (AProvinceAsGraveGoodsReadIt | null | undefined)[],
  isItBlighted: (provId: number) => boolean,
): number => (theRealm == null ? 0 : theProvinces.filter((pv) => pv?.owner === theRealm && isItBlighted(pv.id)).length);

/** The Grave Goods a realm of the alignment given takes: the gold, and the blighted provinces of its that pay it (none
 *  for a realm of another creed). */
export function theGraveGoodsARealmTakes(
  theRealm: number,
  theAlignment: unknown,
  theProvinces: readonly (AProvinceAsGraveGoodsReadIt | null | undefined)[],
  isItBlighted: (provId: number) => boolean,
): { theGold: number; theProvinces: number } {
  const theRow = ALIGNMENT_ABILITIES['grave-goods'];
  if (theAlignment !== theRow.alignment) return { theGold: 0, theProvinces: 0 };
  const n = theBlightedProvincesARealmHolds(theRealm, theProvinces, isItBlighted);
  return { theGold: n * theRow.theNumbers.theGoldOfABlightedProvince.value, theProvinces: n };
}
