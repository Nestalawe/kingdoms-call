// The turn's re-stamp takes only a true copy of an item: a copy found by a name whose row carries an effect
// THE_EFFECTS_EVERY_COPY_IN_PLAY_TAKES_FROM_ITS_ROW names takes its row's effect and words only when its own effect is
// one that row's true copies have carried (today's, or an older one its row's table names). From 11 to 24 September 2026
// the top-up pass made its look-alike names from other items, so a copy dealt then under one of those names can carry
// another item's power; such a copy keeps its effect and words (its tier is re-stamped by name, as every item's is).
// Each copy is staged as a lair dealt it, read from the build of its day: the foreign copies from 2ab8e6f0
// (24 September 2026, the last build of that window), each true older copy from the last build that dealt its shape.
//
// Level 1 (unit): migrateItemTiers, the save's upgrade pass that re-stamps the items by name at the head of every turn
// (src/engine/saves/upgrade-a-saved-game-and-check-it.ts), called on a staged state holding each copy in a hero's items
// and in a lair's hoard (today's save has no vault). Not lower: the pass is the re-stamp. The whole engine is loaded
// first, so the treasury holds the look-alikes the top-up pass makes. No dice.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { migrateItemTiers } from '../../src/engine/items/equipment.ts';
import { ALL_MAGIC_ITEMS_P } from '../../src/content/kingdoms-call-data.ts';
import {
  THE_EFFECTS_EVERY_COPY_IN_PLAY_TAKES_FROM_ITS_ROW,
  THE_OLDER_EFFECTS_THE_TRUE_COPIES_OF_A_ROW_HAVE_CARRIED,
} from '../../src/content/magic-item-effects-their-names-numbers-and-words.ts';
import { theEffectsAnItemCarries } from '../../src/engine/rules-on-plain-values/the-effects-a-held-item-carries.ts';

/** A copy as a lair dealt it: its name, effect, words, tier and the item it was made from. */
interface ADealtCopy {
  readonly name: string;
  readonly effect: Readonly<Record<string, unknown>>;
  readonly desc: string;
  readonly lore?: string;
  readonly slot?: string;
  readonly tier?: number;
  readonly _variantOf?: string;
}

/** Copies dealt by the build of 24 September 2026 (2ab8e6f0) under a name today's re-stamp list reaches, each
 *  carrying the power of the item it was made from. */
const THE_COPIES_WITH_ANOTHER_ITEMS_POWER: readonly ADealtCopy[] = [
  {
    // a home-defence name today; made from the Cloak of the Hearth then
    name: 'Travelworn Robe',
    slot: 'cloak',
    desc: 'Cloak: recover 2 HP at the start of every combat round.',
    lore: 'Warm as a fireside however cold the field. Recover 2 HP at the start of every round.',
    effect: { stat: 'pc', pc: { ward: 'regen', amt: 2 } },
    tier: 1,
    _variantOf: 'Cloak of the Hearth',
  },
  {
    // a second-wind name today; made from the Blood-Bound Cuirass then
    name: 'Riveted Mail',
    desc: 'Armour: the first blow, arrow or spell that lands on you each fight does no damage at all.',
    lore: 'Old blood in the steel takes the first wound for its wearer. The first blow, arrow or spell that lands on the wearer in each fight does no damage at all.',
    effect: { stat: 'armour', ward: 'firstHit', bonus: 0 },
    slot: 'armour',
    tier: 1,
    _variantOf: 'Blood-Bound Cuirass',
  },
];

/** A true copy of each older shape its row's table names, as the last build that dealt that shape dealt it. */
const THE_TRUE_OLDER_COPIES: readonly ADealtCopy[] = [
  {
    // to 27 November 2026 (bc132479)
    name: 'Ring of the Unbroken Pulse',
    effect: { stat: 'pc', pc: { ward: 'secondWind', pct: 15 } },
    desc: '15% to shrug off a killing blow once per fight, standing at 1 HP.',
    lore: 'The stone flickers once, and you are still standing. Once per fight, 15% to survive a killing blow at 1 HP.',
    tier: 3,
  },
  {
    // to 27 November 2026 (bc132479)
    name: 'Great Helm of the Deathless',
    effect: { stat: 'pc', pc: { ward: 'secondWind', pct: 20 } },
    desc: '20% to shrug off a killing blow once per fight, standing at 1 HP.',
    lore: 'Its last three owners were each certain they had died in it. Once per fight, 20% to survive a killing blow at 1 HP.',
    tier: 3,
  },
  {
    // to 12 July 2026 (174fcc63): no tier and no lore of its own
    name: 'Battle Standard',
    desc: 'All armies led: strength +3 each',
    effect: { stat: 'armyBonus', bonus: 3 },
  },
  {
    // 16 July to 11 September 2026 (e2a47f26)
    name: 'Battle Standard',
    desc: 'All armies led: strength +2 each',
    lore: 'The banner of a forgotten legion, under which no soldier ever broke. A LEGENDARY relic: every army you lead fights at +2 strength.',
    effect: { stat: 'armyBonus', bonus: 2 },
    tier: 4,
  },
  {
    // 1 to 21 August 2026 (f34f8c49): no lore of its own
    name: 'Standard of the Nine Legions',
    desc: 'The war-banner under which the Empire was won. All armies you lead: strength +3 each.',
    effect: { stat: 'armyBonus', bonus: 3 },
    tier: 3,
  },
  {
    // 22 August to 11 September 2026 (e2a47f26)
    name: 'Standard of the Nine Legions',
    desc: 'The war-banner under which the Empire was won. All armies you lead: strength +5 each.',
    lore: 'The war-banner under which the Empire was won. A LEGENDARY relic: every army you lead fights at +5 strength.',
    effect: { stat: 'armyBonus', bonus: 5 },
    tier: 4,
  },
  {
    // to 11 September 2026 (b0d972a3^)
    name: "Philosopher's Stone",
    effect: { stat: 'massPromote', bonus: 1 },
    desc: 'Once per game: instantly promote all armies one quality tier',
    lore: "The alchemists' great prize: it turns raw levies into seasoned soldiers as surely as lead into gold. A LEGENDARY relic, usable once per game: instantly promote all your armies one quality tier.",
    tier: 3,
  },
];

/** The item's row in play. */
function theRow(name: string) {
  const row = ALL_MAGIC_ITEMS_P.find((it) => it.name === name);
  if (!row) throw new Error(`${name} is not in play`);
  return row;
}

const THE_PLACES = ["a hero's items", "a lair's hoard"] as const;
/** A staged state holding the copy in the place given. */
const aStateHolding = (copy: ADealtCopy, where: (typeof THE_PLACES)[number]) =>
  where === "a hero's items"
    ? { characters: [{ items: [copy] }] }
    : { world: { provinces: [{ features: [{ hoardItems: [copy] }] }] } };

describe('a copy carrying another item’s power keeps its effect and words', () => {
  test.for(THE_COPIES_WITH_ANOTHER_ITEMS_POWER.map((copy) => copy.name))(
    "%s: its name's row is on the re-stamp list, and its power is another (the case has something to leave)",
    (name) => {
      const copy = THE_COPIES_WITH_ANOTHER_ITEMS_POWER.find((c) => c.name === name);
      const row = theRow(name);
      expect(
        theEffectsAnItemCarries(row).some((slug) => THE_EFFECTS_EVERY_COPY_IN_PLAY_TAKES_FROM_ITS_ROW.includes(slug)),
        name,
      ).toBe(true);
      expect(row.effect, name).not.toEqual(copy?.effect);
    },
  );
  for (const where of THE_PLACES) {
    test.for(THE_COPIES_WITH_ANOTHER_ITEMS_POWER.map((copy) => copy.name))(
      `%s, in ${where}: the turn's start leaves its effect, desc and lore as they were, and gives it its name's tier`,
      (name) => {
        const dealt = THE_COPIES_WITH_ANOTHER_ITEMS_POWER.find((c) => c.name === name);
        const copy = structuredClone(dealt);
        if (!copy) throw new Error(`no copy of ${name}`);
        migrateItemTiers(aStateHolding(copy, where));
        expect(copy, `${name} in ${where}`).toEqual({ ...dealt, tier: theRow(name).tier });
      },
    );
  }
});

describe('a true copy of an older shape takes its row’s effect, words and tier, as before', () => {
  for (const old of THE_TRUE_OLDER_COPIES) {
    const label = `${old.name} (${JSON.stringify(old.effect)})`;
    for (const where of THE_PLACES) {
      test(`${label}, in ${where}`, () => {
        const copy = structuredClone(old);
        migrateItemTiers(aStateHolding(copy, where));
        const row = theRow(old.name);
        expect({ effect: copy.effect, desc: copy.desc, lore: copy.lore, tier: copy.tier }, label).toEqual({
          effect: row.effect,
          desc: row.desc,
          lore: row.lore,
          tier: row.tier,
        });
      });
    }
  }
});

test("each row the older shapes' table names is in play, carries an effect on the re-stamp list, and lists only shapes other than its own today", () => {
  for (const [name, shapes] of Object.entries(THE_OLDER_EFFECTS_THE_TRUE_COPIES_OF_A_ROW_HAVE_CARRIED)) {
    const row = theRow(name);
    expect(
      theEffectsAnItemCarries(row).some((slug) => THE_EFFECTS_EVERY_COPY_IN_PLAY_TAKES_FROM_ITS_ROW.includes(slug)),
      name,
    ).toBe(true);
    for (const shape of shapes ?? []) expect(shape, name).not.toEqual(row.effect);
  }
  expect(Object.keys(THE_OLDER_EFFECTS_THE_TRUE_COPIES_OF_A_ROW_HAVE_CARRIED).sort()).toEqual(
    [...new Set(THE_TRUE_OLDER_COPIES.map((copy) => copy.name))].sort(),
  );
});
