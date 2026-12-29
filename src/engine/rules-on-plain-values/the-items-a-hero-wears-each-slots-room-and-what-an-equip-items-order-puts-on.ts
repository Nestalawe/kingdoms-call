// The items a hero wears: each slot's room, the order they are put on in, and what an Equip Items order puts on and
// takes off, on plain values so the order form's replay can share them (R-446: the form follows the turn). The turn
// asks them in src/engine/items/equipment.ts (normaliseEquipment, which re-exports it) and the Equip Items order
// (src/engine/orders/item-orders-equip-use-and-send-magic-items.ts, which emits its line from the answer).
import { KC_ITEM_SLOT_CAP } from '../../content/kingdoms-call-data.ts';
import {
  itemSlot,
  itemUsableBy,
  type ItemOfTheseRules,
  type RaceAndAlignment,
} from './items-slots-races-and-who-may-use-them.ts';

/** An item as the slots read and write it: these rules' item, its id, and whether it is worn. */
export interface AnItemAsTheSlotsHoldIt extends ItemOfTheseRules {
  readonly id?: unknown;
  equipped?: boolean | undefined;
}
/** A hero as his slots are read: his race and alignment, and the items he carries (a gap among them, or none, in an
 *  older save). The items' list isn't `readonly`: the body tests it with `Array.isArray`. */
export interface AHeroAsHisSlotsAreRead<AnItem extends AnItemAsTheSlotsHoldIt> extends RaceAndAlignment {
  readonly items?: (AnItem | null | undefined)[] | null | undefined;
}

/** Each slot's room, read by any slot's name: a slot not in the table has none, and a count is never at or under NaN. */
const THE_ROOM_OF_EACH_SLOT: Readonly<Partial<Record<string, number>>> = KC_ITEM_SLOT_CAP;

/** Where the putting in order below reads and writes whether each item is worn: on the items themselves, or beside
 *  them. */
interface WhereTheWornFlagsAre<AnItem> {
  readonly flagOf: (it: AnItem) => boolean | undefined;
  readonly setFlag: (it: AnItem, flag: boolean | undefined) => void;
}

// Puts a hero's items in order: an item he can't use comes off, and each slot holds as many as it may (those he wears
// first, then the first others he carries). It writes only a flag that changes.
function putInOrder<AnItem extends AnItemAsTheSlotsHoldIt>(
  c: RaceAndAlignment,
  items: readonly (AnItem | null | undefined)[],
  flags: WhereTheWornFlagsAre<AnItem>,
): void {
  const caps = THE_ROOM_OF_EACH_SLOT;
  const count: Partial<Record<string, number>> = {};
  items.forEach((it) => {
    if (it && !itemUsableBy(it, c)) {
      if (itemSlot(it) && flags.flagOf(it) !== false) flags.setFlag(it, false);
      return;
    }
    const sl = itemSlot(it);
    if (!sl) {
      if (it && flags.flagOf(it) !== undefined) flags.setFlag(it, undefined);
      return;
    }
    if (!it) return; // itemSlot gives no slot for no item, so `it` is always there
    if (flags.flagOf(it) === true) {
      if ((count[sl] ?? 0) >= Number(caps[sl])) flags.setFlag(it, false);
      else count[sl] = (count[sl] ?? 0) + 1;
    }
  });
  items.forEach((it) => {
    if (it && !itemUsableBy(it, c)) return;
    const sl = itemSlot(it);
    if (!sl || !it || flags.flagOf(it) === true) return; // itemSlot gives no slot for no item
    if ((count[sl] ?? 0) < Number(caps[sl])) {
      flags.setFlag(it, true);
      count[sl] = (count[sl] ?? 0) + 1;
    } else if (flags.flagOf(it) !== false) flags.setFlag(it, false);
  });
}

// Puts a hero's items in order, on the items (their `equipped`): where his items or what he may use change (an item
// gained, lost, put on or taken off), and as a save is upgraded. On a hero whose items are already in order it writes
// nothing.
export function normaliseEquipment<AnItem extends AnItemAsTheSlotsHoldIt>(
  c: AHeroAsHisSlotsAreRead<AnItem> | null | undefined,
): void {
  if (!c || !Array.isArray(c.items)) return;
  putInOrder(c, c.items, {
    flagOf: (it) => it.equipped,
    setFlag: (it, flag) => {
      if (flag === undefined) delete it.equipped;
      else it.equipped = flag;
    },
  });
}

/** The items a hero has just gained, already in his pack, settled among those he carries: whether their last owner wore
 *  them no longer counts, so each is put on where its slot has room, and what he wore stays on. The turn asks it for every
 *  item gained (settleTheItemsAHeroGained), the order form's replay for one handed over. */
export function settleTheItemsGainedAmongThoseHeCarries<AnItem extends AnItemAsTheSlotsHoldIt>(
  c: AHeroAsHisSlotsAreRead<AnItem>,
  gained: readonly (AnItem | null | undefined)[],
): void {
  gained.forEach((it) => {
    if (it) delete it.equipped;
  });
  normaliseEquipment(c);
}

/** The items a hero uses (he may use them, and each is worn or needs no slot), as they are once his items are in order
 *  (normaliseEquipment), read without writing to them: activeItems, the one gate every effect read goes through. */
export function theItemsAHeroUsesInOrder<AnItem extends AnItemAsTheSlotsHoldIt>(
  c: RaceAndAlignment,
  items: readonly (AnItem | null | undefined)[],
): AnItem[] {
  const worn = new Map<AnItem, boolean | undefined>();
  const flagOf = (it: AnItem) => (worn.has(it) ? worn.get(it) : it.equipped);
  putInOrder(c, items, { flagOf, setFlag: (it, flag) => worn.set(it, flag) });
  return items.filter((it): it is AnItem => !!it && itemUsableBy(it, c) && (!itemSlot(it) || flagOf(it) === true));
}

/** What an Equip Items order put on and turned away: the names put on, in the order named, and those a full slot
 *  refused. */
export interface WhatAnEquipItemsOrderPutOn {
  readonly donned: readonly string[];
  readonly refused: readonly string[];
}

/** An Equip Items order's target as it is turned into words (`String(t || '')`). */
type AnEquipItemsOrdersTarget = string | number | null | undefined;

// Equip Items: the items named are worn or wielded, the rest taken off, a slot's limit kept (the first named wins); a
// slot left with room is filled again with the first item held (normaliseEquipment). The target is the comma-separated
// names (or ids) of the items to wear. It writes the flags on the hero's items handed in; a hero who carries nothing
// that can be worn or wielded is left as he was, and gets none (the order's line says so).
export function putOnTheItemsAnEquipItemsOrderNames<AnItem extends AnItemAsTheSlotsHoldIt>(
  c: AHeroAsHisSlotsAreRead<AnItem>,
  target: AnEquipItemsOrdersTarget,
): WhatAnEquipItemsOrderPutOn | null {
  const want = String((target ?? '') || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
  const slotItems = (c.items ?? []).filter((it): it is AnItem => !!it && !!itemSlot(it));
  if (slotItems.length === 0) return null;
  slotItems.forEach((it) => {
    it.equipped = false;
  });
  const cnt: Partial<Record<string, number>> = {};
  const caps = THE_ROOM_OF_EACH_SLOT;
  const donned: string[] = [];
  const refused: string[] = [];
  want.forEach((w) => {
    const it = slotItems.find((x) => String(x.id) === w || x.name === w);
    if (!it) return;
    const sl = itemSlot(it);
    if ((cnt[String(sl)] ?? 0) >= Number(caps[String(sl)])) {
      refused.push(it.name);
      return;
    }
    it.equipped = true;
    cnt[String(sl)] = (cnt[String(sl)] ?? 0) + 1;
    donned.push(it.name);
  });
  normaliseEquipment(c);
  return { donned, refused };
}
