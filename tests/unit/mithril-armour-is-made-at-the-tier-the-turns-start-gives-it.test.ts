// A suit of Mithril Armour is made at the tier the turn's start gives it: the armour floor's, tier 2. It was made at
// tier 1, and the save's upgrade at the head of the next turn (migrateItemTiers: the suit has no row in the treasury,
// so it is lifted to its role's floor) raised it to tier 2, so a hero read "tier 1" for a turn and "tier 2" after it.
// No suit is made today (R-431 sets the races' own abilities aside, Mithril Armour among them), so the case needs no
// gift on: it asks the suit as made, and the suit after the upgrade.
//
// Level 1 (unit): the suit as made (MITHRIL_ARMOUR, which grantMithrilTo copies) and migrateItemTiers called on a
// staged state holding a copy in a hero's items. Not lower: the floor is the upgrade's. No dice.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import { MITHRIL_ARMOUR } from '../../src/engine/heroes/fame-and-consecration.ts';
import { migrateItemTiers } from '../../src/engine/items/equipment.ts';

test("a suit of Mithril Armour is made at the tier the turn's start gives it, and the upgrade leaves it there", () => {
  const suit = structuredClone(MITHRIL_ARMOUR);
  migrateItemTiers({ characters: [{ items: [suit] }] });
  expect({ made: MITHRIL_ARMOUR.tier, afterTheUpgrade: suit.tier }).toEqual({ made: 2, afterTheUpgrade: 2 });
});
