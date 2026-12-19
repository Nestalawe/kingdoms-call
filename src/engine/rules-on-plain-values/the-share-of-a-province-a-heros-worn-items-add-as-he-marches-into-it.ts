// The share of a province a hero's items add as he marches into it: the effects of the items' stage "orderOutcome: a
// move's exploration" and its runner, on plain values so the order form's Explore note can share them (R-446: it reads
// the items he wears at each march). Moved as they were from rules/magic-items/a-heros-items-in-the-realms-tax-and-in-
// his-orders.ts (the effect, which the items' registry's entry names) and rules/the-registry-of-magic-item-effects.ts
// (the runner). The effects run in the order of this table's keys, the registry's order of the stage.
import type { MagicItemEffectSlug } from '../../content/magic-item-effects-their-names-numbers-and-words.ts';
import { theEffectsAnItemCarries, type AMagicItemAsTheRegistryReadsIt } from './the-effects-a-held-item-carries.ts';

/** A held copy as an effect of the stage reads it: the share of a province it explores on a move (a field of its own). */
interface AHeldCopysOwnNumbers {
  readonly exploreMove?: unknown;
}

export const A_MOVES_EXPLORATION = {
  // Traveller's Cloak: the copy's own share of the province, explored more as he moves in.
  'travellers-cloak': (theItem: AHeldCopysOwnNumbers) => Number(theItem.exploreMove) || 0,
} satisfies Partial<Record<MagicItemEffectSlug, (theItem: AHeldCopysOwnNumbers) => number>>;

/** An effect of the stage: one with a share at "orderOutcome: a move's exploration". */
type AnEffectOfAMovesExploration = keyof typeof A_MOVES_EXPLORATION;
const THE_EFFECTS_IN_THEIR_ORDER = Object.keys(A_MOVES_EXPLORATION).filter(
  (slug): slug is AnEffectOfAMovesExploration => Object.hasOwn(A_MOVES_EXPLORATION, slug),
);

/** The runner of "orderOutcome: a move's exploration" (resolveMoveOrder; each own hero's card in the report; the order
 *  form's Explore note): the share of the province the mover's items explore more, item by item in the order he holds
 *  them, each item's effects in the stage's order. Handed his active items (activeItems). */
export function theExplorationTheMoversItemsAdd(theMoversItems: readonly AMagicItemAsTheRegistryReadsIt[]): number {
  let share = 0;
  for (const item of theMoversItems) {
    const carried = theEffectsAnItemCarries(item);
    for (const slug of THE_EFFECTS_IN_THEIR_ORDER) {
      if (!carried.includes(slug)) continue;
      share += A_MOVES_EXPLORATION[slug](item);
    }
  }
  return share;
}
