// ── A DIVINE REALM'S CRUSADE: ITS PRICE AND THE CHECKS A PROCLAIM MAKES (B-09d item 8; R-286, R-287) ──
// Proclaim Crusade (a Divine king's order: orders/alignment/proclaim-crusade-and-end-crusade-a-divine-kings-orders-
// against-a-realm-at-war.ts) names a realm. Its price is a share of the gold the realm collected at its last Early
// Winter (its taxes and other income, before wages), rounded up; none collected yet, none to pay. Paid when it is
// proclaimed, and at each Early Winter after (turn/early-winter-a-divine-realms-crusades-paid-or-ended.ts). The checks,
// in their order: the realm named is another realm; the two are at war (R-286); the realm crusades against it already;
// the treasury can pay. The turn, the order form and the bots read these.
// The engine's rules of plain values live in this folder (src/engine/rules-on-plain-values/): they import nothing.

/** A crusade a realm keeps: the realm it is against, and the turn it was proclaimed in. */
export interface ACrusade {
  readonly against: number;
  readonly since: number;
}

/** A crusade's price: `theShare` percent of the gold collected at the realm's last Early Winter, rounded up (R-287). */
export function thePriceOfACrusade(theGoldCollected: number | null | undefined, theShare: number): number {
  return Math.ceil((Math.max(0, theGoldCollected ?? 0) * theShare) / 100);
}

/** Why a king may not proclaim a crusade against the realm named, or none (and the price) when he may. Each fact is
 *  asked only once the checks before it have passed. */
export function whyAKingMayNotProclaimACrusade(facts: {
  /** The realm named, or null for none (or a realm the game doesn't hold). */
  readonly theFoe: number | null;
  readonly hisRealm: number;
  readonly areTheyAtWar: () => boolean;
  readonly theCrusades: () => readonly ACrusade[];
  readonly thePrice: () => number;
  readonly theTreasury: () => number;
}):
  | { readonly refused: 'it names no other realm' }
  | { readonly refused: 'they are not at war' }
  | { readonly refused: 'the realm crusades against it already' }
  | { readonly refused: 'the treasury cannot pay'; readonly thePrice: number }
  | { readonly refused: null; readonly thePrice: number } {
  if (facts.theFoe === null || facts.theFoe === facts.hisRealm) return { refused: 'it names no other realm' };
  if (!facts.areTheyAtWar()) return { refused: 'they are not at war' };
  const theFoe = facts.theFoe;
  if (facts.theCrusades().some((x) => x.against === theFoe))
    return { refused: 'the realm crusades against it already' };
  const thePrice = facts.thePrice();
  if (facts.theTreasury() < thePrice) return { refused: 'the treasury cannot pay', thePrice };
  return { refused: null, thePrice };
}
