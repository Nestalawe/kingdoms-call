// The Tribute of Fear (B-09f item 7, R-315): each Early Winter, each province a realm's Terror grips that the realm
// doesn't hold pays it the row's gold: a province another realm holds costs its holder that gold (never below 0), and
// the realm gains it even when the holder's treasury is empty; a province no realm holds gives it from nowhere. Read
// from its row (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts); the turn's Early Winter and
// the realm's report ask it. It draws no die.
import { ALIGNMENT_ABILITIES } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';

const theRow = () => ALIGNMENT_ABILITIES['tribute-of-fear'];

/** Whether a realm of this alignment takes the Tribute of Fear: it is the row's. */
export const doesARealmOfThisAlignmentTakeTheTributeOfFear = (theAlignment: unknown): boolean =>
  theAlignment === theRow().alignment;

/** A province as the tribute reads it: its id, its stacks of Terror, the realm whose Terror it is, and its holder
 *  (none: no realm holds it). */
export interface AProvinceAsTheTributeOfFearReadsIt {
  readonly id: number;
  readonly _terrorStacks?: number | null | undefined;
  readonly _terrorisedBy?: number | null | undefined;
  readonly owner?: number | null | undefined;
}

/** What a holder owes the realm: its gold, for its provinces (their ids, in the world's order: R-316 tells the holder
 *  which they are). */
export interface WhatAHolderOwesTheTributeOfFear {
  readonly theHolder: number;
  readonly theGold: number;
  readonly theProvinces: number;
  readonly theProvinceIds: readonly number[];
}

/** The tribute the realm `theRealm` takes: the gold it gains, the provinces that pay it, and what each holder owes, in
 *  the order of the holders' indices. */
export function theTributeOfFearARealmTakes(
  theRealm: number,
  theProvinces: readonly AProvinceAsTheTributeOfFearReadsIt[],
): { theGold: number; theProvincesThatPay: number; whatEachHolderOwes: WhatAHolderOwesTheTributeOfFear[] } {
  const theGoldEach = theRow().theNumbers.theGoldEachProvincePays.value;
  const thoseThatPay = theProvinces.filter(
    (pv) => (pv._terrorStacks ?? 0) > 0 && pv._terrorisedBy === theRealm && pv.owner !== theRealm,
  );
  const theHolders = [...new Set(thoseThatPay.flatMap((pv) => (pv.owner == null ? [] : [pv.owner])))].sort(
    (a, b) => a - b,
  );
  return {
    theGold: theGoldEach * thoseThatPay.length,
    theProvincesThatPay: thoseThatPay.length,
    whatEachHolderOwes: theHolders.map((theHolder) => {
      const theirs = thoseThatPay.filter((pv) => pv.owner === theHolder).map((pv) => pv.id);
      return {
        theHolder,
        theGold: theGoldEach * theirs.length,
        theProvinces: theirs.length,
        theProvinceIds: theirs,
      };
    }),
  };
}

/** The gold a holder pays of what it owes, from its treasury: never below 0. */
export const theTributeAHolderPays = (theGoldOwed: number, theTreasury: number): number =>
  Math.max(0, Math.min(theGoldOwed, theTreasury));
