// ── The alignment orders: the names the order form writes, and who may give each (plan P1-11d7) ────
// The engine's rules of a hero, an army, an item, a level or a number, never the world, live in this folder
// (src/engine/rules-on-plain-values/): its files import only src/content and each other, so the player portal can
// share them (P1-11a). An alignment order's row (src/content/alignment-abilities-their-keys-names-numbers-and-words.ts,
// a row given as an order) says its name, its alignment and whether the king alone gives it. Two checks read them, here
// and nowhere else: a realm of the order's creed alone may give it, and a hero who isn't the king may not give one the
// king alone gives. The turn's five resolvers ask each (and refuse with their own line), and the order form's list
// (actionsFor, through src/shared/) asks both before it offers one; the form's list and its table of the orders read the
// names from here. A third check: each kind of king's order is given once a turn (R-256), asked by the king's orders'
// resolvers (orders/alignment/each-kind-of-kings-order-is-given-once-a-turn.ts), and the form's once-a-turn list reads
// the king's orders' names from here.
//
// The table is made when it is asked for, a new one each time, and this file runs nothing as it loads.
import {
  THE_ALIGNMENT_ORDERS,
  type AnAlignmentAbilityGivenAsAnOrder,
} from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';

/** The slug of an alignment order: the name of its row (`consecrate`, `harvest-the-field`). */
type TheSlugOfAnAlignmentOrder = keyof typeof THE_ALIGNMENT_ORDERS;

/** Whether a realm of the creed `creed` (none: a realm whose creed isn't known) may give the order: its row's alignment
 *  alone may. */
export function aRealmOfThisCreedMayGiveTheAlignmentOrder(
  order: Pick<AnAlignmentAbilityGivenAsAnOrder, 'alignment'>,
  // (null where the order form's report gives the realm's creed as none: compared only)
  creed: string | null | undefined,
): boolean {
  return creed === order.alignment;
}

/** Whether a hero, the king or not (`isKing`; none: not the king), may give the order: any hero may, unless its row
 *  marks it the king's alone. */
export function aHeroMayGiveTheAlignmentOrderAsKingOrNot(
  order: Pick<AnAlignmentAbilityGivenAsAnOrder, 'howItIsUsed'>,
  isKing: boolean | null | undefined,
): boolean {
  return order.howItIsUsed !== "a king's order" || (isKing ?? false);
}

/** Whether the realm's king gave an order of this kind already this turn (R-256: each kind of king's order is given
 *  once a turn; an order the turn refused for its target was given too). `theTurnEachWasLastGiven` is the realm's
 *  record, by the order's key (none: no king's order given yet); a hero's order is never limited so. */
export function aKingsOrderOfThisKindWasGivenThisTurn(
  order: Pick<AnAlignmentAbilityGivenAsAnOrder, 'howItIsUsed' | 'key'>,
  theTurnEachWasLastGiven: Readonly<Partial<Record<string, number>>> | undefined,
  turn: number,
): boolean {
  return order.howItIsUsed === "a king's order" && theTurnEachWasLastGiven?.[order.key] === turn;
}

/** The names the order form writes of the king's orders (R-256: each given once a turn), in the rows' order. */
export function theNamesTheFormWritesOfTheKingsOrders(): string[] {
  return Object.values(THE_ALIGNMENT_ORDERS)
    .filter((order: AnAlignmentAbilityGivenAsAnOrder) => order.howItIsUsed === "a king's order")
    .map((order) => order.name);
}

/** The name the order form writes for the alignment order of the slug `slug`. */
export function theNameTheFormWritesOfTheAlignmentOrder(slug: TheSlugOfAnAlignmentOrder): string {
  return THE_ALIGNMENT_ORDERS[slug].name;
}

/** The alignment orders by the name the order form writes, each its row, in the rows' order. */
export function theAlignmentOrdersByTheNameTheFormWrites(): Record<string, AnAlignmentAbilityGivenAsAnOrder> {
  return Object.fromEntries(Object.values(THE_ALIGNMENT_ORDERS).map((order) => [order.name, order]));
}
