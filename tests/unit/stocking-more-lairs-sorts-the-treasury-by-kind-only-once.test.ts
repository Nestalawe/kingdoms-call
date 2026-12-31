// Stocking the lairs of a world sorts the treasury by kind once, however many lairs there are. It once asked the kind of
// every item in the treasury again, several times over, for each item it placed: nine tenths of the time a new world took
// to make, so tests that make whole worlds ran past their limits on a busy computer.
//
// It counts the times an item's kind is asked, never the time: the same on any computer. An item's kind is worked out by
// itemSlot, which looks each item up among the shields' base names, so the look-ups there are the times it is asked.
//
// Level 1 (unit): the stocking (ensureAllLairHoards) called on a staged map one row high, its Weak lairs five provinces
// apart, so no two are near enough to trade items, and every Legendary item already found (each is always placed, however
// few the lairs). The dice are fixed (kcRng.use), and the counts don't depend on them.
import '../lib/the-whole-engine.ts';
import { expect, test, vi } from 'vitest';
import { ALL_MAGIC_ITEMS_P, MONSTERS_P } from '../../src/content/kingdoms-call-data.ts';
import { ensureAllLairHoards } from '../../src/engine/items/lair-items.ts';
import { kcRng } from '../../src/engine/rng.ts';
import {
  _SHIELD_BASES,
  isLegendaryItem,
} from '../../src/engine/rules-on-plain-values/items-slots-races-and-who-may-use-them.ts';
import type { ProvinceFeature } from '../../src/schemas/saved-game-state.ts';

const FIVE_APART = 5;
const THE_LEGENDARIES = ALL_MAGIC_ITEMS_P.filter((it) => isLegendaryItem(it)).map((it) => it.name);
/** A lair not stocked yet, kept by the content's first Weak guardian. */
function aWeakLair(name: string): ProvinceFeature {
  const monster = MONSTERS_P.find((m) => m.power === 'Weak');
  if (!monster) throw new Error('the content holds no Weak guardian');
  return { name, monster: structuredClone(monster), cleared: false, discovered: false, treasure: 0 };
}
/** How many times an item's kind is asked while `lairs` Weak lairs, none stocked yet, are each given an item. */
function timesAKindIsAskedStocking(lairs: number): number {
  const provinces = Array.from({ length: lairs * FIVE_APART }, (_, i) => ({
    id: i,
    row: 0,
    col: i,
    tax: 1,
    features: i % FIVE_APART ? [] : [aWeakLair(`Lair ${String(i)}`)],
  }));
  const asked = vi.spyOn(_SHIELD_BASES, 'has');
  const was = kcRng.use(() => 0.5);
  try {
    ensureAllLairHoards({
      players: [],
      world: { provinces, cols: provinces.length },
      _awardedItems: [...THE_LEGENDARIES],
    });
    expect(provinces.flatMap((p) => p.features.flatMap((f) => f.hoardItems ?? []))).toHaveLength(lairs);
    return asked.mock.calls.length;
  } finally {
    kcRng.use(was);
    asked.mockRestore();
  }
}

test("stocking forty lairs asks an item's kind hardly more often than stocking one: fewer times more than the treasury has items", () => {
  const forOne = timesAKindIsAskedStocking(1);
  expect(forOne).toBeGreaterThan(0);
  expect(timesAKindIsAskedStocking(40) - forOne).toBeLessThan(ALL_MAGIC_ITEMS_P.length);
});
