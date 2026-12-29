// Each stat the computer realms' item roles name (BOT_ROLE_ITEM_STATS and BOT_ROLE_ITEM_PRIMARY,
// src/engine/bots/missions.ts) is one an item carries: an item of the treasury, an older copy still in a running game
// (the stat its effect's row in the items' registry names for it), or the granted Mithril Armour, which is kept out of
// the treasury. A stat no item carries matches nothing, so the realm would leave the items meant for that role with
// whoever found them (KD-899: the admiral's 'fleet', the scholar's 'practice').
// Level 0 (static): the roles' tables against the items' tables; nothing of the game runs.
import { expect, test } from 'vitest';
import '../lib/the-whole-engine.ts';
import { ALL_MAGIC_ITEMS_P, LEGENDARY_ITEMS_P } from '../../src/content/kingdoms-call-data.ts';
import { MAGIC_ITEM_EFFECTS_THE_REGISTRY_HOLDS } from '../../src/content/magic-item-effects-their-names-numbers-and-words.ts';
import { BOT_ROLE_ITEM_PRIMARY, BOT_ROLE_ITEM_STATS } from '../../src/engine/bots/missions.ts';
import { MITHRIL_ARMOUR } from '../../src/engine/heroes/fame-and-consecration.ts';

const theStatsItemsCarry = new Set<string>([
  ...[...ALL_MAGIC_ITEMS_P, ...LEGENDARY_ITEMS_P, MITHRIL_ARMOUR].flatMap(({ effect }) =>
    'stat' in effect && typeof effect.stat === 'string' ? [effect.stat] : [],
  ),
  ...Object.values(MAGIC_ITEM_EFFECTS_THE_REGISTRY_HOLDS).flatMap(({ carriedAs }) =>
    'orTheOlderCopysStat' in carriedAs ? [carriedAs.orTheOlderCopysStat] : [],
  ),
]);

test.each(Object.entries({ BOT_ROLE_ITEM_STATS, BOT_ROLE_ITEM_PRIMARY }))(
  '%s names only stats an item carries',
  (_, theRoles) => {
    const named = Object.entries<ReadonlySet<string>>(theRoles).flatMap(([role, stats]) =>
      [...stats].map((stat) => ({ role, stat })),
    );
    expect(named.length).toBeGreaterThan(20); // the tables are read whole
    expect(named.filter(({ stat }) => !theStatsItemsCarry.has(stat))).toEqual([]);
  },
);
