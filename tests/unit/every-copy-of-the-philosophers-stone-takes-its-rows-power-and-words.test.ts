// Every Philosopher's Stone already in a running game takes its content row's power and words at the turn's start
// (R-191): a Stone dealt before 12 September 2026 carries the older power name (`massPromote`, which the items'
// registry no longer reads, so Use Item called it a passive item and the order form left it out), and one found before
// #853 the words that didn't leave the skeletal companies out.
//
// Level 1 (unit): migrateItemTiers, the save's upgrade pass that re-stamps the items by name at the head of every turn
// (src/engine/saves/upgrade-a-saved-game-and-check-it.ts), called on a staged state holding an old Stone (its power
// and its words as #847's base had them) in a hero's items and in a lair's hoard (today's save has no vault). Not
// lower: the pass is the re-stamp. No dice. That the re-stamped Stone is worked the same turn, the living raised and
// the dead left, is the whole turn's case in lib/item-and-army-order-cases.ts (scenario: the turn's start runs first).
import { describe, expect, test } from 'vitest';
import { migrateItemTiers } from '../../src/engine/items/equipment.ts';
import { ALL_MAGIC_ITEMS_P } from '../../src/content/kingdoms-call-data.ts';
import { thePowerAnItemWorksWhenUsed } from '../../src/engine/rules/the-registry-of-magic-item-effects.ts';

const STONE = "Philosopher's Stone";
/** The Stone as a lair dealt it before 12 September 2026: the older power, and the words before #853. */
const THE_OLD_STONE: {
  readonly name: string;
  readonly effect: { readonly stat: string; readonly bonus?: number };
  readonly desc: string;
  readonly lore: string;
  readonly tier: number;
} = {
  name: STONE,
  effect: { stat: 'massPromote', bonus: 1 },
  desc: 'Once per game: instantly promote all armies one quality tier',
  lore: 'Small, dull and warm, and worth more than any province. Once in the whole game, every army of your realm is promoted one experience level on the instant.',
  tier: 4,
};

/** The Stone's row in play. */
function theRow() {
  const row = ALL_MAGIC_ITEMS_P.find((it) => it.name === STONE);
  if (!row) throw new Error(`${STONE} is not in play`);
  return row;
}

describe("an old Philosopher's Stone", () => {
  const row = theRow();
  test('its row in play differs from the old copy, and the old power works nothing (the case has something to re-stamp)', () => {
    expect([row.effect, row.desc, row.lore]).not.toEqual([
      THE_OLD_STONE.effect,
      THE_OLD_STONE.desc,
      THE_OLD_STONE.lore,
    ]);
    expect(thePowerAnItemWorksWhenUsed(structuredClone(THE_OLD_STONE))).toBeNull();
  });
  for (const where of ["a hero's items", "a lair's hoard"] as const) {
    test(`in ${where}: the turn's start gives it the row's power, desc and lore, and Use Item works it`, () => {
      const copy = structuredClone(THE_OLD_STONE);
      const state =
        where === "a hero's items"
          ? { characters: [{ items: [copy] }] }
          : { world: { provinces: [{ features: [{ hoardItems: [copy] }] }] } };
      migrateItemTiers(state);
      expect({
        effect: copy.effect,
        desc: copy.desc,
        lore: copy.lore,
        power: thePowerAnItemWorksWhenUsed(copy),
      }).toEqual({
        effect: row.effect,
        desc: row.desc,
        lore: row.lore,
        power: 'every unit of the realm rises a quality tier',
      });
    });
  }
});
