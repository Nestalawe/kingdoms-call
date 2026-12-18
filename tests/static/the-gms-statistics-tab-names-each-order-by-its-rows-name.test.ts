// The GM's Statistics tab names each order by its row's name (R-447): every hero order with a name of its own (its row
// in src/content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts) has its label in
// STATS_ACTION_LABEL read from that row, `THE_HERO_ORDERS.<key>.name`, never written a second time as words; and
// each row's name is one the turn reads it by (in lower case) and one the order form offers (its ACTIONS list), so the
// GM's bar says what the player's order form says.
//
// Level 0 (static): the content's rows imported (plain data); the tab's labels and the form's list read by their
// syntax trees (tests/lib/source.ts); nothing runs. The labels' words on the tab are the unit test
// the-gms-statistics-tab-shows-and-exports-the-statistics-on-the-values-handed-it's.
import { expect, test } from 'vitest';
import { THE_HERO_ORDERS } from '../../src/content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { compactDeclaration, entriesOf } from '../lib/source.ts';

const THE_ROWS_WITH_A_NAME = Object.values(THE_HERO_ORDERS).flatMap((row) =>
  'name' in row ? [{ key: row.key, name: row.name, theNamesTheTurnReads: row.theNamesTheTurnReads }] : [],
);

test('the rows give twenty-one orders a name of their own', () => {
  expect(THE_ROWS_WITH_A_NAME.map((r) => r.key).sort()).toEqual(
    [
      'move',
      'explore',
      'search',
      'hunt_rumours',
      'recruit',
      'hire',
      'release',
      'leave_army',
      'disband_army',
      'pickup_army',
      'give_item',
      'cast_spell',
      'spy',
      'practice',
      'research',
      'defend',
      'rest',
      'encounter',
      'steal',
      'use_item',
      'equip_items',
    ].sort(),
  );
});

test("the GM's Statistics tab labels each named order by its row's name, written nowhere else (R-447)", () => {
  const labels = new Map(entriesOf('ui/gm/stats-tab.ts', 'STATS_ACTION_LABEL').map((e) => [e.key, e.value]));
  expect(THE_ROWS_WITH_A_NAME.map((r) => [r.key, labels.get(r.key)])).toEqual(
    THE_ROWS_WITH_A_NAME.map((r) => [r.key, `THE_HERO_ORDERS.${r.key}.name`]),
  );
});

test("each row's name is one the turn reads the order by, and one the order form offers", () => {
  const theFormsList = compactDeclaration(
    'ui/player/the-order-forms-ledger-practice-note-order-list-and-magic-levels-on-the-orders-handed-them.ts',
    'ACTIONS',
  );
  for (const r of THE_ROWS_WITH_A_NAME) {
    expect(r.theNamesTheTurnReads, r.key).toContain(r.name.toLowerCase());
    expect(theFormsList, r.key).toContain(`'${r.name}'`);
  }
});
