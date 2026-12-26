// ── What a province on blighted land pays: the map's popup and Your Provinces ──────────────────────────────────────
// Blighted land pays the row's tax, whatever the province paid before (R-339), and an Undead realm takes Grave Goods
// from each blighted province it holds. The map's popup and the report's Your Provinces list say so of a realm's own
// province (R-518), asking the engine's two rules (src/shared), never a figure written here. Whether a province is
// blighted is the map's word (worldMeta), which the report sends for a province the realm owns.
import {
  theGraveGoodsARealmTakes,
  theTaxOfAProvinceOnBlightedLand,
} from '../../shared/the-engines-rules-the-player-portal-shares.ts';

/** What one blighted province of a realm pays it: its tax, and its Grave Goods (none for a realm that takes none). */
export function whatABlightedProvincePaysItsRealm(theRealmsAlignment: unknown): {
  readonly theTax: number;
  readonly theGraveGoods: number;
} {
  return {
    theTax: theTaxOfAProvinceOnBlightedLand({ theTax: 0, isItBlighted: true }),
    theGraveGoods: theGraveGoodsARealmTakes(0, theRealmsAlignment, [{ id: 0, owner: 0 }], () => true).theGold,
  };
}

/** The words after the tax of a realm's own blighted province: its Grave Goods and the two together, or nothing. */
export function theGraveGoodsWordsOfABlightedProvince(theRealmsAlignment: unknown): string {
  const { theTax, theGraveGoods } = whatABlightedProvincePaysItsRealm(theRealmsAlignment);
  return theGraveGoods > 0
    ? `, and ${String(theGraveGoods)}g Grave Goods each Early Winter (${String(theTax + theGraveGoods)}g in all)`
    : '';
}
