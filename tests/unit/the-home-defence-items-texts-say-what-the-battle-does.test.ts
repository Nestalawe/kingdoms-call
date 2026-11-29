// The home-defence items' texts say what the battle does (R-150): defending his realm's capital, the host their bearer
// leads holds its position a quarter stronger (×1.25), and nowhere else. Before P1-23x their texts promised a quality
// tier, or a level in every province of one's own. The items are found as the battle finds them: each item in play
// handed, alone, to the defender's commander in the battle's own runner of the defenders' fortifications
// (theDefendersFortificationsAfterTheCommandersItems, which reads the items' registry and its content row), so an item
// that gains or loses the effect, or a number changed in its row, is read here too. A copy already in a running game
// takes its row's words at the turn's start (the path R-153 built, its list of effects now naming home defence's).
//
// Level 1 (unit): the battle's runner on plain values, the items in play, then migrateItemTiers, the save's upgrade
// pass that re-stamps the items by name at the head of every turn (src/engine/saves/upgrade-a-saved-game-and-check-it.ts),
// on a staged state holding old copies (each base item as it was dealt before P1-23x: its effect, desc, lore and tier
// in play) in a hero's items and a lair's hoard. Not lower: the runner, the rows and the pass are the rule, the texts
// and the re-stamp. No dice. The battle itself, at the capital and elsewhere, is
// tests/scenario/the-battles-items-no-matrix-game-carries-keep-their-values.test.ts.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { ALL_MAGIC_ITEMS_P } from '../../src/content/kingdoms-call-data.ts';
import { migrateItemTiers } from '../../src/engine/items/equipment.ts';
import { theDefendersFortificationsAfterTheCommandersItems } from '../../src/engine/rules/the-registry-of-magic-item-effects.ts';

/** The defenders' position after one item carried by the defender's commander, at his capital or elsewhere. */
const theDefendersPositionWith = (item: (typeof ALL_MAGIC_ITEMS_P)[number], atTheCapital: boolean) =>
  theDefendersFortificationsAfterTheCommandersItems(
    { theDefendersFightAtTheirHome: atTheCapital },
    { theDefendersItems: () => [item], theAttackersItems: () => [] },
    1,
  ).theBonus;

/** The items in play that lift the defenders' position when their bearer defends his capital. */
const THE_HOME_DEFENCE_ITEMS = ALL_MAGIC_ITEMS_P.filter((item) => theDefendersPositionWith(item, true) !== 1);

/** The share the position gains, as the texts write it (×1.25 as +25%). */
const asTheTextsWriteIt = (multiplier: number) => `+${String(Number(((multiplier - 1) * 100).toFixed(6)))}%`;

describe('the battle lifts the home-defence items only at the capital', () => {
  test('the five home-defence items the ruling means are among them', () => {
    expect(
      THE_HOME_DEFENCE_ITEMS.map((item) => item.name),
      'the items in play the battle lifts at the capital',
    ).toEqual(
      expect.arrayContaining([
        'Banner of the Realm',
        'Shield of the Innocent',
        'Mantle of the Marches',
        'Band of the Home Guard',
        'Standard of the Home Levy',
      ]),
    );
  });
  test.for(THE_HOME_DEFENCE_ITEMS.map((item) => item.name))('%s: ×1.25 at the capital, ×1 elsewhere', (name) => {
    const item = THE_HOME_DEFENCE_ITEMS.find((it) => it.name === name);
    if (!item) throw new Error(`${name} is not in play`);
    expect(theDefendersPositionWith(item, true), `${name} at the capital`).toBe(1.25);
    expect(theDefendersPositionWith(item, false), `${name} elsewhere`).toBe(1);
  });
});

describe("each home-defence item's texts say what the battle does", () => {
  const texts = THE_HOME_DEFENCE_ITEMS.flatMap((item) =>
    (['desc', 'lore'] as const).map((field) => ({
      which: `${item.name}'s ${field}`,
      text: item[field],
      share: asTheTextsWriteIt(theDefendersPositionWith(item, true)),
    })),
  );
  test.for(texts)('$which', ({ which, text, share }) => {
    expect(text, `${which} states the share the battle gives`).toContain(share);
    expect(text, `${which} names the capital`).toMatch(/your realm's capital/);
    expect(text, `${which} promises nothing the battle doesn't give`).not.toMatch(
      /quality tier|level|own provinces|home province|own soil/i,
    );
  });
});

/** Each base item as a copy dealt before P1-23x carried it (its effect, desc and lore; its tier in play). */
const THE_OLD_COPIES = [
  {
    name: 'Banner of the Realm',
    desc: 'All armies led: +1 quality tier when defending home province',
    lore: 'A banner bearing the old arms of the crown; folk fight like lions beneath it on their own soil. Every army you lead fights one quality tier higher when defending your home province.',
    effect: { stat: 'homeDefBonus', bonus: 1 },
    tier: 1,
  },
  {
    name: 'Shield of the Innocent',
    desc: '[Good characters only] All armies led: +1 quality tier when defending a home province.',
    lore: 'The folk fight the harder knowing who they shield. Good characters only: every army you lead fights one quality tier higher when defending a home province; inert in any other hand.',
    alignment: 'Good',
    effect: { stat: 'homeDefBonus', bonus: 1 },
    slot: 'shield',
    tier: 1,
  },
  {
    name: 'Mantle of the Marches',
    desc: 'Armies you lead in your own provinces fight +1 level.',
    lore: 'Sewn from the border-flags of a realm that never lost a hearth. In your own provinces the armies you lead fight as if a level stronger.',
    effect: { stat: 'homeDefBonus', bonus: 1 },
    slot: 'cloak',
    tier: 1,
  },
  {
    name: 'Band of the Home Guard',
    desc: 'Armies you lead in your own provinces fight +1 level.',
    lore: 'Given to the captain who stayed when the others rode out. In your own provinces the armies you lead fight as if a level stronger.',
    effect: { stat: 'homeDefBonus', bonus: 1 },
    slot: 'ring',
    tier: 1,
  },
  {
    name: 'Standard of the Home Levy',
    desc: 'Armies you lead in your own provinces fight +1 level.',
    lore: 'Patched by a hundred hands who all had somewhere to defend. In your own provinces the armies you lead fight as if a level stronger.',
    effect: { stat: 'homeDefBonus', bonus: 1 },
    tier: 1,
  },
] as const;

/** An item's row in play. */
function theRow(name: string) {
  const row = ALL_MAGIC_ITEMS_P.find((it) => it.name === name);
  if (!row) throw new Error(`${name} is not in play`);
  return row;
}

describe('an old copy of each home-defence item', () => {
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
        const state =
          where === "a hero's items"
            ? { characters: [{ items: [copy] }] }
            : { world: { provinces: [{ features: [{ hoardItems: [copy] }] }] } };
        migrateItemTiers(state);
        expect({ effect: copy.effect, desc: copy.desc, lore: copy.lore, tier: copy.tier }, name).toEqual({
          effect: theRow(name).effect,
          desc: theRow(name).desc,
          lore: theRow(name).lore,
          tier: theRow(name).tier,
        });
      },
    );
  }
});
