// Every true copy of a catalogue row takes its row's words at the turn's start (R-457): the save's upgrade at the head of
// every turn finds each item by its name, and a copy whose power is its row's (a true copy) takes the row's description
// and lore, whatever its power is. Its power is never touched by this rule. A copy carrying another item's power under a
// look-alike name keeps its own words. Example: a Blade of Fury found in October with the words it was rolled with reads
// its row's words after the next turn's start.
//
// Level 1 (unit): migrateItemTiers, the re-stamp the save's upgrade runs (src/engine/saves/upgrade-a-saved-game-and-check-it.ts),
// called on a staged state holding a copy in a hero's items, a lair's hoard and a realm's vault. Not lower: the pass
// is the rule. The whole engine is loaded first, so the treasury holds the copies the load-time pass makes. No dice.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { migrateItemTiers } from '../../src/engine/items/equipment.ts';
import { ALL_MAGIC_ITEMS_P } from '../../src/content/kingdoms-call-data.ts';
import { THE_EFFECTS_EVERY_COPY_IN_PLAY_TAKES_FROM_ITS_ROW } from '../../src/content/magic-item-effects-their-names-numbers-and-words.ts';
import { theEffectsAnItemCarries } from '../../src/engine/rules-on-plain-values/the-effects-a-held-item-carries.ts';

/** The item's row in play. */
function theRow(name: string) {
  const row = ALL_MAGIC_ITEMS_P.find((it) => it.name === name);
  if (!row) throw new Error(`${name} is not in play`);
  return row;
}

/** A copy as it was rolled, with words older than its row's. */
interface ACopy {
  name: string;
  desc: string;
  lore?: string;
  effect: Record<string, unknown>;
  tier?: number;
}

const THE_PLACES = ["a hero's items", "a lair's hoard", "a realm's vault"] as const;
/** A staged state holding the copy in the place given. */
const aStateHolding = (copy: ACopy, where: (typeof THE_PLACES)[number]) =>
  where === "a hero's items"
    ? { characters: [{ items: [copy] }] }
    : where === "a lair's hoard"
      ? { world: { provinces: [{ features: [{ hoardItems: [copy] }] }] } }
      : { players: [{ vault: [copy] }] };

describe('a true copy of a row whose power is not on the re-stamp list takes its row’s words', () => {
  test('the Blade of Fury is a row whose effect the re-stamp list does not name (the case has something to show)', () => {
    const row = theRow('Blade of Fury');
    expect(
      theEffectsAnItemCarries(row).some((slug) => THE_EFFECTS_EVERY_COPY_IN_PLAY_TAKES_FROM_ITS_ROW.includes(slug)),
    ).toBe(false);
  });
  for (const where of THE_PLACES) {
    test(`a Blade of Fury with older words, in ${where}: its row's desc and lore, its power as it was`, () => {
      const row = theRow('Blade of Fury');
      const copy: ACopy = {
        name: 'Blade of Fury',
        desc: 'Melee +2 (an older text)',
        lore: 'An older story of the blade.',
        effect: { ...row.effect },
        tier: row.tier,
      };
      migrateItemTiers(aStateHolding(copy, where));
      expect({ desc: copy.desc, lore: copy.lore, effect: copy.effect }).toEqual({
        desc: row.desc,
        lore: row.lore,
        effect: row.effect,
      });
    });
  }
  test('a Blade of Fury with no lore of its own takes its row’s lore', () => {
    const row = theRow('Blade of Fury');
    const copy: ACopy = { name: 'Blade of Fury', desc: 'Melee +2', effect: { ...row.effect }, tier: row.tier };
    migrateItemTiers(aStateHolding(copy, "a hero's items"));
    expect(copy.lore).toBe(row.lore);
  });
});

describe('a copy with another item’s power under its row’s name keeps its own words and power', () => {
  test('a Blade of Fury carrying Melee +1 keeps its words', () => {
    const copy: ACopy = {
      name: 'Blade of Fury',
      desc: 'Melee +1 (its own words)',
      lore: 'Its own story.',
      effect: { stat: 'melee', bonus: 1 },
      tier: 1,
    };
    migrateItemTiers(aStateHolding(copy, "a hero's items"));
    expect({ desc: copy.desc, lore: copy.lore, effect: copy.effect }).toEqual({
      desc: 'Melee +1 (its own words)',
      lore: 'Its own story.',
      effect: { stat: 'melee', bonus: 1 },
    });
  });
});
