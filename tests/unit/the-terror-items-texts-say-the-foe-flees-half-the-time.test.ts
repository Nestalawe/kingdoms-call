// The terror items' texts say what the fight does (R-154): the Scroll of Terror and the Wailing Horn each say, in its
// desc and its lore, "half the time the foe flees; if not, or if it never flees (a guardian), it fights on shaken", and
// the penalty to hit the shaken foe takes. The chance is read from the items' registry's runner of "a combat item is
// used" (A_COMBAT_ITEM_IS_USED, which reads the effect's row), the penalty from the same runner on each item, and both
// are checked against the fight itself: a hero foe flees on a die below the chance and holds, shaken by the item's
// penalty, on one at it; a guardian holds, shaken, on any die. Before P1-23aa neither text said how often the foe flees
// (question 26: "a living foe must steel their nerve or flee"). A copy already in a running game takes its row's words
// at the turn's start (the path R-153 built, its list of effects now naming the terror items'): each name these items
// were ever dealt under (the two rows and the Scroll's other name, the Dread-Script) carried the terror effect of today
// in every build from 7 September 2026, so each copy is a true copy.
//
// Level 1 (unit): the runner and the rows on plain values; personal combat's use of the item on a staged foe, the dice
// pinned (pc.pinned); then migrateItemTiers, the save's upgrade pass that re-stamps the items by name at the head of
// every turn (src/engine/saves/upgrade-a-saved-game-and-check-it.ts), on a staged state holding old copies (each as it
// was dealt) in a hero's items and a lair's hoard. Not lower: the runner, the fight, the rows and the pass are the rule,
// the texts and the re-stamp.
import { describe, expect, test } from 'vitest';
import { clone, personalCombatEngine } from '../lib/personal-combat.ts';
import type { NarrativeLine } from '../../src/engine/turn/events-and-their-audiences.ts';
import type { AFighterInAPersonalCombat } from '../../src/engine/personal-combat/helpers.ts';
import type { TurnContext } from '../../src/engine/turn/context.ts';

const pc = await personalCombatEngine();
/** The turn's context the engine made for this world (the test library's type names only the fields it reads). */
const tc = pc.turnContext as unknown as TurnContext;
const { pcUseCombatItem } = await import('../../src/engine/personal-combat/tactics-combat-items-and-actions.ts');
const { pcMonsterCombatant } = await import('../../src/engine/personal-combat/speed-encounter-plans-and-combatants.ts');
const { ALL_MAGIC_ITEMS_P } = await import('../../src/content/kingdoms-call-data.ts');
const { A_COMBAT_ITEM_IS_USED } =
  await import('../../src/engine/rules/magic-items/the-combat-items-a-steal-and-a-blow-in-a-personal-combat.ts');
const { theEffectsAnItemCarries } =
  await import('../../src/engine/rules-on-plain-values/the-effects-a-held-item-carries.ts');
const { migrateItemTiers } = await import('../../src/engine/items/equipment.ts');

type AFight = Parameters<typeof pcUseCombatItem>[5];

/** The items in play that may send the foe fleeing. */
const THE_TERROR_ITEMS = ALL_MAGIC_ITEMS_P.filter((item) =>
  theEffectsAnItemCarries(item).includes('combat-item-terrifies'),
);

/** An item's row in play. */
function theRow(name: string) {
  const row = ALL_MAGIC_ITEMS_P.find((it) => it.name === name);
  if (!row) throw new Error(`${name} is not in play`);
  return row;
}

/** What the item does when used, by the registry's runner: the chance the foe flees and the penalty if he holds. */
function whatItDoes(name: string) {
  const row = theRow(name);
  const does = A_COMBAT_ITEM_IS_USED['combat-item-terrifies']({ effect: row.effect, desc: row.desc });
  return { theChance: does.theChanceTheFoeFlees, thePenalty: does.thePenaltyIfHeHolds };
}

/** A share as the texts write it. */
const IN_WORDS: Readonly<Record<number, string>> = { 0.5: 'half' };

describe('the terror items in play', () => {
  test('are the Scroll of Terror and the Wailing Horn, shaking a foe who holds by 15 and 20', () => {
    expect(THE_TERROR_ITEMS.map((it) => [it.name, whatItDoes(it.name).thePenalty])).toEqual([
      ['Scroll of Terror', 15],
      ['Wailing Horn', 20],
    ]);
  });
});

describe("each terror item's texts say how often the foe flees, and the shaken foe's penalty", () => {
  test.for(THE_TERROR_ITEMS.map((item) => item.name))('%s', (name) => {
    const { theChance, thePenalty } = whatItDoes(name);
    const share = IN_WORDS[theChance] ?? String(theChance);
    for (const [which, text] of [
      ['desc', theRow(name).desc],
      ['lore', theRow(name).lore],
    ] as const) {
      expect(text, `${name}'s ${which}`).toContain(
        `${share} the time the foe flees; if not, or if it never flees (a guardian), it fights on shaken`,
      );
      expect(text, `${name}'s ${which}`).toContain(`-${String(thePenalty)}% to hit`);
    }
  });
});

/** A foe who may flee (as every hero: pcCharCombatant sets neverFlees false) or a guardian (who never flees), 20 HP
 *  and Melee 2. */
function aFoe(who: 'a hero' | 'a guardian'): AFighterInAPersonalCombat {
  const guardian = pcMonsterCombatant({ name: 'Made-up Mole', hp: 20, melee: 2 });
  return (who === 'a hero' ? { ...guardian, neverFlees: false } : guardian);
}

/** The item used on the foe, the die pinned at `r`: whether he fled, and his penalty to hit. */
function used(name: string, who: 'a hero' | 'a guardian', r: number) {
  const foe = aFoe(who);
  const fight: AFight = { range: 'melee', fledBy: null, stoleBy: null, parley: false, feature: null };
  const narrative: NarrativeLine[] = [];
  pc.pinned(r, () => {
    pcUseCombatItem(tc, aFoe('a hero'), foe, clone(theRow(name)), narrative, fight);
  });
  return { fled: fight.fledBy === foe, shaken: foe.status.hitPenalty };
}

describe('the fight does what the texts say', () => {
  test.for(THE_TERROR_ITEMS.map((item) => item.name))('%s', (name) => {
    const { theChance, thePenalty } = whatItDoes(name);
    expect(used(name, 'a hero', theChance - 0.01), 'a hero foe, on a die below the chance').toEqual({
      fled: true,
      shaken: 0,
    });
    expect(used(name, 'a hero', theChance), 'a hero foe, on a die at the chance').toEqual({
      fled: false,
      shaken: thePenalty,
    });
    expect(used(name, 'a guardian', 0), 'a guardian, on the lowest die').toEqual({ fled: false, shaken: thePenalty });
  });
});

/** The Scroll's and the Horn's texts as dealt before P1-23aa (from 11 September 2026; the Scroll from 7 September with
 *  no lore until 10 September). */
const SCROLL_DESC =
  'Combat use: a living foe must steel their nerve or flee; the fearless are shaken (-15% to hit) instead.';
const SCROLL_LORE =
  'A nameless dread pours off the page. Used once per personal combat: a living foe must steel their nerve or flee; the fearless are merely shaken, at -15% to hit.';
const SCROLL_EFFECT = { stat: 'combatUse', use: 'terror', hitPen: 15, bonus: 0 };
const THE_OLD_COPIES: readonly {
  name: string;
  row: string;
  desc: string;
  lore?: string;
  effect: object;
  tier: number;
}[] = [
  {
    name: 'Scroll of Terror',
    row: 'Scroll of Terror',
    desc: SCROLL_DESC,
    lore: SCROLL_LORE,
    effect: SCROLL_EFFECT,
    tier: 2,
  },
  {
    name: 'Wailing Horn',
    row: 'Wailing Horn',
    desc: 'Combat use: a living foe must hold their nerve or flee; the fearless fight on shaken (-20% to hit).',
    lore: 'One long note that sounds like something losing. The foe flees, or fights on at -20% to hit.',
    effect: { stat: 'combatUse', use: 'terror', hitPen: 20, bonus: 0 },
    tier: 2,
  },
  // as build 44eafbe0 (7 September 2026) dealt it: no lore yet, its tier as the content then had it
  { name: 'Scroll of Terror', row: 'Scroll of Terror', desc: SCROLL_DESC, effect: SCROLL_EFFECT, tier: 1 },
  // the Scroll's other name (_ITEM_ALT_BASE), as build c027ac70 (10 September 2026) dealt it
  {
    name: 'Dread-Script',
    row: 'Scroll of Terror',
    desc: SCROLL_DESC,
    lore: SCROLL_LORE,
    effect: SCROLL_EFFECT,
    tier: 1,
  },
];

/** A state holding one copy, in a hero's items or a lair's hoard. */
function aStateHolding(copy: { name: string }, where: "a hero's items" | "a lair's hoard") {
  return where === "a hero's items"
    ? { characters: [{ items: [copy] }] }
    : { world: { provinces: [{ features: [{ hoardItems: [copy] }] }] } };
}

describe('an old copy of each terror item', () => {
  test.for(THE_OLD_COPIES.map((old, i) => [i, old.name] as const))(
    '%i, %s: its row in play differs from the old copy in its words only (the case has something to re-stamp)',
    ([i]) => {
      const old = THE_OLD_COPIES[i];
      const row = theRow(old?.row ?? '');
      expect([row.desc, row.lore]).not.toEqual([old?.desc, old?.lore]);
      expect(row.effect).toEqual(old?.effect);
    },
  );
  for (const where of ["a hero's items", "a lair's hoard"] as const) {
    test.for(THE_OLD_COPIES.map((old, i) => [i, old.name] as const))(
      `%i, %s, in ${where}: the turn's start gives it its row's effect, desc, lore and tier`,
      ([i]) => {
        const copy = structuredClone(THE_OLD_COPIES[i]);
        if (!copy) throw new Error(`no old copy ${String(i)}`);
        const row = theRow(copy.row);
        migrateItemTiers(aStateHolding(copy, where));
        expect({ effect: copy.effect, desc: copy.desc, lore: copy.lore, tier: copy.tier }).toEqual({
          effect: row.effect,
          desc: row.desc,
          lore: row.lore,
          tier: row.tier,
        });
      },
    );
  }
});
