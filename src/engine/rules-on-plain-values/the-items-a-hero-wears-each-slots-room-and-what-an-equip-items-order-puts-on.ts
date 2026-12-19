// The items a hero wears: each slot's room, the order they are put on in, and what an Equip Items order puts on and
// takes off, on plain values so the order form's replay can share them (R-446: the form follows the turn). Moved as
// they were from src/engine/items/equipment.ts (normaliseEquipment, which re-exports it) and the Equip Items order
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

// Puts a hero's items in order: an item he can't use comes off, and each slot holds as many as it may (those he wears
// first, then the first others he carries). It writes only a flag that changes (P1-12b2), so on a hero whose items
// are already in order it is only a read: the reports read items through it (activeItems), and building them writes
// nothing to the world.
export function normaliseEquipment<AnItem extends AnItemAsTheSlotsHoldIt>(
  c: AHeroAsHisSlotsAreRead<AnItem> | null | undefined,
): void {
  if (!c || !Array.isArray(c.items)) return;
  const caps = THE_ROOM_OF_EACH_SLOT;
  const count: Partial<Record<string, number>> = {};
  c.items.forEach((it) => {
    if (it && !itemUsableBy(it, c)) {
      if (itemSlot(it) && it.equipped !== false) it.equipped = false;
      return;
    }
    const sl = itemSlot(it);
    if (!sl) {
      if (it?.equipped !== undefined) delete it.equipped;
      return;
    }
    if (!it) return; // itemSlot gives no slot for no item, so `it` is always there
    if (it.equipped === true) {
      if ((count[sl] ?? 0) >= Number(caps[sl])) it.equipped = false;
      else count[sl] = (count[sl] ?? 0) + 1;
    }
  });
  c.items.forEach((it) => {
    if (it && !itemUsableBy(it, c)) return;
    const sl = itemSlot(it);
    if (!sl || !it || it.equipped === true) return; // itemSlot gives no slot for no item
    if ((count[sl] ?? 0) < Number(caps[sl])) {
      it.equipped = true;
      count[sl] = (count[sl] ?? 0) + 1;
    } else if (it.equipped !== false) it.equipped = false;
  });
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
