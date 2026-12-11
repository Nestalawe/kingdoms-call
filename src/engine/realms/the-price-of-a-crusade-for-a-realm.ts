import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { thePriceOfACrusade } from '../rules-on-plain-values/a-divine-realms-crusade-its-price-and-the-checks-a-proclaim-makes.ts';

/** A crusade's price for a realm (B-09d, R-287), as Proclaim Crusade and Early Winter take it, the report shows it and
 *  the bots weigh it: Proclaim Crusade's row's share of `theGoldCollected` (the gold the realm collected at its last
 *  Early Winter), rounded up. */
export function thePriceOfACrusadeForARealm(theGoldCollected: number | null | undefined): number {
  return thePriceOfACrusade(
    theGoldCollected,
    THE_ALIGNMENT_ORDERS['proclaim-crusade'].theNumbers.theShareOfTheLastCollection.value,
  );
}
