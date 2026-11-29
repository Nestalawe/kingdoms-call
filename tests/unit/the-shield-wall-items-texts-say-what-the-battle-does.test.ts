// The Shield-Wall Rune and the items like it say what the battle does (R-151): beaten by neutral guards, the whole host
// their bearer leads stands its ground; against another realm's host it retreats as any host does. Before P1-23y
// their texts said the Shieldwall Levies, or the infantry, never retreat. The items are found as the battle finds
// them: each item in play handed, alone, to the beaten commander in the battle's own runner of "fate: the beaten force
// may retreat" (theBeatenForceMayRetreatByTheCommandersItems, read only by the battle against neutral guards), so an
// item that gains or loses the effect is read here too. The battle's line says the whole host stands. A copy already in
// a running game takes its row's words at the turn's start (the path R-153 built, its list of effects now naming the
// rune's); a September Travelworn Surcoat, made then from another cloak, keeps its own (the true-copy rule, #902).
//
// Level 1 (unit): the battle's runner on plain values, the items in play, the line's words from its fact, then
// migrateItemTiers, the save's upgrade pass that re-stamps the items by name at the head of every turn
// (src/engine/saves/upgrade-a-saved-game-and-check-it.ts), on a staged state holding old copies (each as it was dealt:
// its effect, desc, lore and tier) in a hero's items and a lair's hoard. Not lower: the runner, the rows and the pass
// are the rule, the texts and the re-stamp. No dice.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { ALL_MAGIC_ITEMS_P } from '../../src/content/kingdoms-call-data.ts';
import { migrateItemTiers } from '../../src/engine/items/equipment.ts';
import { theBeatenForceMayRetreatByTheCommandersItems } from '../../src/engine/rules/the-registry-of-magic-item-effects.ts';
import { theWordsOf } from '../../src/views/prose/the-words-of-each-line.ts';

/** The items in play whose bearer's beaten host the battle against neutral guards holds on the field. */
const THE_SHIELD_WALL_ITEMS = ALL_MAGIC_ITEMS_P.filter((item) => !theBeatenForceMayRetreatByTheCommandersItems([item]));

describe('the battle holds the shield-wall items’ hosts on the field', () => {
  test('the rune, its two other names, the Cloak of the Shieldwall and its look-alike are among them', () => {
    expect(
      THE_SHIELD_WALL_ITEMS.map((item) => item.name),
      'the items in play whose beaten host the battle holds',
    ).toEqual(
      expect.arrayContaining([
        'Shield-Wall Rune',
        'Rune of the Unbroken Line',
        'Glyph of the Steadfast',
        'Cloak of the Shieldwall',
        'Travelworn Surcoat',
      ]),
    );
  });
});

describe("each shield-wall item's texts say what the battle does", () => {
  const texts = THE_SHIELD_WALL_ITEMS.flatMap((item) =>
    (['desc', 'lore'] as const).map((field) => ({ which: `${item.name}'s ${field}`, text: item[field] })),
  );
  test.for(texts)('$which', ({ which, text }) => {
    expect(text, `${which} says what the battle does`).toMatch(
      /beaten by neutral guards, the host you lead stands its ground/i,
    );
    expect(text, `${which} promises nothing the battle doesn't give`).not.toMatch(
      /shieldwall levies|infantry|the foot|never retreat|never break ranks/i,
    );
  });
  test('the lore says another realm’s host is fought as any', () => {
    for (const item of THE_SHIELD_WALL_ITEMS)
      expect(item.lore, `${item.name}'s lore`).toMatch(/against another realm's host it falls back as any host does/);
  });
});

describe("the battle's line says the whole host stands", () => {
  test('a beaten bearer’s line', () => {
    expect(
      theWordsOf({
        kind: "the attacker's shield-wall holds and the infantry stand their ground",
        cName: { heroName: 'Aldric', leaderless: false },
      }),
    ).toBe("Aldric's Shield-Wall holds — the whole host refuses to retreat and stands its ground, come what may.");
  });
});

/** Each item as a copy dealt before P1-23y carried it (its effect, desc and lore; its slot and tier in play). */
const RUNE_DESC = 'Shieldwall Levies you lead never retreat from a losing battle (stay and fight)';
const RUNE_LORE =
  'A rune of the unbroken line painted on the innermost shield. Shieldwall Levies you lead never retreat from a losing battle; they stay and fight.';
const CLOAK_DESC = 'Infantry you lead never break ranks.';
const CLOAK_LORE = 'Cut short so it never fouls a shield-arm. The foot you lead hold their line to the last.';
const THE_OLD_COPIES = [
  ...(['Shield-Wall Rune', 'Rune of the Unbroken Line', 'Glyph of the Steadfast'] as const).map((name) => ({
    name,
    desc: RUNE_DESC,
    lore: RUNE_LORE,
    effect: { stat: 'infStay', bonus: 1 },
    tier: 1,
  })),
  {
    name: 'Cloak of the Shieldwall',
    desc: CLOAK_DESC,
    lore: CLOAK_LORE,
    effect: { stat: 'infStay', bonus: 1 },
    slot: 'cloak',
    tier: 1,
  },
  // made from the Cloak of the Shieldwall from 25 September 2026
  {
    name: 'Travelworn Surcoat',
    desc: CLOAK_DESC,
    lore: CLOAK_LORE,
    effect: { stat: 'infStay', bonus: 1 },
    slot: 'cloak',
    tier: 1,
    _variantOf: 'Cloak of the Shieldwall',
  },
];

/** A Travelworn Surcoat as build b9f6c75d (11 September 2026) dealt it: made from the Cutpurse's Cloak, a thief's
 *  cloak, not a true copy of the Surcoat's row today. */
const A_SEPTEMBER_SURCOAT = {
  name: 'Travelworn Surcoat',
  slot: 'cloak',
  desc: 'Thief +1',
  lore: 'Sewn with more pockets than seams. Thief counts 1 level higher.',
  effect: { stat: 'thief', bonus: 1 },
  tier: 1,
  _variantOf: "Cutpurse's Cloak",
};

/** An item's row in play. */
function theRow(name: string) {
  const row = ALL_MAGIC_ITEMS_P.find((it) => it.name === name);
  if (!row) throw new Error(`${name} is not in play`);
  return row;
}

/** A state holding one copy, in a hero's items or a lair's hoard. */
function aStateHolding(copy: { name: string }, where: "a hero's items" | "a lair's hoard") {
  return where === "a hero's items"
    ? { characters: [{ items: [copy] }] }
    : { world: { provinces: [{ features: [{ hoardItems: [copy] }] }] } };
}

describe('an old copy of each shield-wall item', () => {
  test.for(THE_OLD_COPIES.map((old) => old.name))(
    '%s: its row in play differs from the old copy (the case has something to re-stamp)',
    (name) => {
      const old = THE_OLD_COPIES.find((copy) => copy.name === name);
      expect([theRow(name).desc, theRow(name).lore], name).not.toEqual([old?.desc, old?.lore]);
    },
  );
  for (const where of ["a hero's items", "a lair's hoard"] as const) {
    test.for(THE_OLD_COPIES.map((old) => old.name))(
      `%s, in ${where}: the turn's start gives it the row's effect, desc, lore and tier`,
      (name) => {
        const copy = structuredClone(THE_OLD_COPIES.find((old) => old.name === name));
        if (!copy) throw new Error(`no old copy of ${name}`);
        migrateItemTiers(aStateHolding(copy, where));
        expect({ effect: copy.effect, desc: copy.desc, lore: copy.lore, tier: copy.tier }, name).toEqual({
          effect: theRow(name).effect,
          desc: theRow(name).desc,
          lore: theRow(name).lore,
          tier: theRow(name).tier,
        });
      },
    );
    test(`a September Travelworn Surcoat, in ${where}: keeps the thief's cloak's effect and words, its tier by name`, () => {
      const copy = structuredClone(A_SEPTEMBER_SURCOAT);
      migrateItemTiers(aStateHolding(copy, where));
      expect({ effect: copy.effect, desc: copy.desc, lore: copy.lore, tier: copy.tier }).toEqual({
        effect: A_SEPTEMBER_SURCOAT.effect,
        desc: A_SEPTEMBER_SURCOAT.desc,
        lore: A_SEPTEMBER_SURCOAT.lore,
        tier: theRow('Travelworn Surcoat').tier,
      });
    });
  }
});
