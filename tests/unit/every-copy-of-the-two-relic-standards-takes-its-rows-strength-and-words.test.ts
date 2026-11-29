// Every copy of the two relic standards already in a running game takes its content row's strength and words at the
// turn's start (R-148): an older Standard of the Nine Legions, whose words and effect say +5, gives +6 and says so; an
// older Battle Standard, whose words and effect say +2, gives +4 and says so. Each older copy is staged as the build of
// 11 September 2026 (e2a47f26, the last before the relics' own entries) dealt it: the effect, desc and lore of its
// entry then (the entry ALL_MAGIC_ITEMS_P's source still holds, which the load-time pass drops), and tier 4, which that
// build's pass gave every relic.
//
// Level 1 (unit): migrateItemTiers, the save's upgrade pass that re-stamps the items by name at the head of every turn
// (src/engine/saves/upgrade-a-saved-game-and-check-it.ts), called on a staged state holding an older copy of each
// standard in a hero's items and in a lair's hoard (today's save has no vault); then armStr, the strength both kinds of
// battle read for each company a commander leads, on the re-stamped copy. Not lower: the pass is the re-stamp, and
// armStr is the battle's figure. Not a staged battle: armStr draws no die, and a battle would add only dice around the
// same figure (as R-148's own case says). That the pass runs before the turn's orders is pinned by R-191's whole-turn
// case (lib/item-and-army-order-cases.ts). No dice.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { migrateItemTiers } from '../../src/engine/items/equipment.ts';
import { ALL_MAGIC_ITEMS_P } from '../../src/content/kingdoms-call-data.ts';
import { armStr } from '../../src/engine/battle/terrain-and-unit-strength.ts';
import type { ArmyInABattle, HeroInABattle } from '../../src/engine/army-tables.ts';
import type { TurnContext } from '../../src/engine/turn/context.ts';

/** An older copy of a relic standard, as the build of 11 September 2026 dealt it. */
interface AnOlderStandard {
  readonly name: string;
  readonly desc: string;
  readonly lore: string;
  readonly effect: { readonly stat: string; readonly bonus: number };
  readonly tier: number;
}
const THE_OLDER_STANDARDS: readonly { readonly copy: AnOlderStandard; readonly itsRowGives: number }[] = [
  {
    copy: {
      name: 'Standard of the Nine Legions',
      desc: 'The war-banner under which the Empire was won. All armies you lead: strength +5 each.',
      lore: 'The war-banner under which the Empire was won. A LEGENDARY relic: every army you lead fights at +5 strength.',
      effect: { stat: 'armyBonus', bonus: 5 },
      tier: 4,
    },
    itsRowGives: 6,
  },
  {
    copy: {
      name: 'Battle Standard',
      desc: 'All armies led: strength +2 each',
      lore: 'The banner of a forgotten legion, under which no soldier ever broke. A LEGENDARY relic: every army you lead fights at +2 strength.',
      effect: { stat: 'armyBonus', bonus: 2 },
      tier: 4,
    },
    itsRowGives: 4,
  },
];

/** The item's row in play. */
function theRow(name: string) {
  const row = ALL_MAGIC_ITEMS_P.find((it) => it.name === name);
  if (!row) throw new Error(`${name} is not in play`);
  return row;
}

/** A company of Average Men-at-Arms of no race (so no kinship). */
const aCompany = (): ArmyInABattle => ({
  type: 'Men-at-Arms',
  quality: 'Average',
  race: '',
  unitName: 'the Test Shields',
});
/** A hero of no realm, an Elf (no unit here is of his race), wearing the items given. */
const aHeroWearing = (items: readonly object[]): HeroInABattle =>
  ({
    id: 1,
    name: 'Testhero',
    player: null,
    race: 'Elven',
    alignment: 'Neutral',
    skills: {},
    items: items.map((item) => ({ ...item, id: 1, equipped: true })),
  }) as unknown as HeroInABattle;
const turn = { G: { players: [], characters: [] } } as unknown as TurnContext;
/** What the items given add to a company of Men-at-Arms their wearer leads. */
const theStrengthAdded = (items: readonly object[]) =>
  armStr(turn, aCompany(), aHeroWearing(items), 'Neutral', null, undefined) -
  armStr(turn, aCompany(), aHeroWearing([]), 'Neutral', null, undefined);

for (const { copy: theOlderCopy, itsRowGives } of THE_OLDER_STANDARDS) {
  describe(`an older ${theOlderCopy.name}`, () => {
    const row = theRow(theOlderCopy.name);
    test(`its row in play gives +${String(itsRowGives)} and differs from the older copy (the case has something to re-stamp)`, () => {
      expect([row.effect, row.tier]).toEqual([{ stat: 'armyBonus', bonus: itsRowGives }, 4]);
      expect([row.desc, row.lore]).not.toEqual([theOlderCopy.desc, theOlderCopy.lore]);
      expect(theStrengthAdded([structuredClone(theOlderCopy)])).toBe(theOlderCopy.effect.bonus);
    });
    for (const where of ["a hero's items", "a lair's hoard"] as const) {
      test(`in ${where}: the turn's start gives it the row's effect, desc and lore`, () => {
        const copy = structuredClone(theOlderCopy);
        const state =
          where === "a hero's items"
            ? { characters: [{ items: [copy] }] }
            : { world: { provinces: [{ features: [{ hoardItems: [copy] }] }] } };
        migrateItemTiers(state);
        expect(
          { effect: copy.effect, desc: copy.desc, lore: copy.lore, tier: copy.tier },
          `${theOlderCopy.name} in ${where}`,
        ).toEqual({ effect: row.effect, desc: row.desc, lore: row.lore, tier: 4 });
      });
    }
    test(`re-stamped, every army its bearer leads fights +${String(itsRowGives)}, not +${String(theOlderCopy.effect.bonus)}`, () => {
      const copy = structuredClone(theOlderCopy);
      migrateItemTiers({ characters: [{ items: [copy] }] });
      expect(theStrengthAdded([copy]), theOlderCopy.name).toBe(itsRowGives);
    });
  });
}
