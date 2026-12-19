// The companies the Philosopher's Stone raises a quality tier, and whether it finds one to raise: on plain values so the
// order form's replay of the orders can share them (R-129: the turn destroys a Stone used once it finds a company of the
// realm to raise, and keeps it, unspent, where it finds none). Moved as it was from resolveUseItemOrder
// (src/engine/orders/item-orders-equip-use-and-send-magic-items.ts), which raises the companies by it.
import { KC_QUALITY_UP } from '../../content/kingdoms-call-data.ts';
import { theEffectsAnItemCarries, type AMagicItemAsTheRegistryReadsIt } from './the-effects-a-held-item-carries.ts';

const THE_QUALITY_ONE_TIER_UP: Readonly<Partial<Record<string, string>>> = { ...KC_QUALITY_UP };

/** A company as the Stone reads it: its quality, and whether it is of the risen dead (the dead do not advance in
 *  experience). */
export interface ACompanyAsTheStoneReadsIt {
  readonly quality?: string | undefined;
  readonly skeletal: boolean;
}

/** The quality the Stone raises the company to: one tier up; none for a company of the risen dead, or one at the top
 *  tier already. */
export function theQualityThePhilosophersStoneRaisesACompanyTo(company: ACompanyAsTheStoneReadsIt): string | null {
  if (company.skeletal || company.quality === undefined) return null;
  const up = THE_QUALITY_ONE_TIER_UP[company.quality];
  return up && up !== company.quality ? up : null;
}

/** Whether the Stone finds a company to raise among the realm's (those its heroes lead and those its provinces hold
 *  unled): if none, it is not spent. */
export function thePhilosophersStoneFindsACompanyToRaise(companies: Iterable<ACompanyAsTheStoneReadsIt>): boolean {
  for (const company of companies) if (theQualityThePhilosophersStoneRaisesACompanyTo(company) !== null) return true;
  return false;
}

/** Whether an item is a Philosopher's Stone: it carries the Stone's effect (an item carries one power, and the items'
 *  registry runs the Stone's first of the powers an item's use works). */
export function anItemIsAPhilosophersStone(item: AMagicItemAsTheRegistryReadsIt): boolean {
  return theEffectsAnItemCarries(item).includes('philosophers-stone');
}
