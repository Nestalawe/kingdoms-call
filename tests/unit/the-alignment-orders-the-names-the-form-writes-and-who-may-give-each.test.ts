// The alignment orders: the names the order form writes, and who may give each (plan P1-11d7: src/engine/rules-on-
// plain-values/the-alignment-orders-the-names-the-form-writes-and-who-may-give-each.ts), called directly on the content's
// rows. A realm of the order's creed alone may give it (Consecrate Divine, the Broker Neutral,
// Perform Rite Pagan, Swear a Vow and Lend the King's Arm Good), and the king alone gives the Broker and Lend the
// King's Arm (Consecrate became any hero's order in B-09d). The turn's four resolvers and the order form's list (actionsFor) both ask these two checks, so
// a creed or a king's mark planted wrong in a row moves both sides of the parity test (the-player-portals-copies-agree-
// with-the-engine, "the order list offers a hero exactly the orders the turn lets him give …") alike: these cases
// write each order's creed and mark out as the books state them, and go red. The file imports only the content, so
// the test imports it as it is, with no engine loaded.
// Each kind of king's order is given once a turn (R-256, B-09a): the check of a realm's record of the turn each was last
// given, and the king's orders the form's once-a-turn list names.
// Level 1 (unit): three functions of a row and a creed, a rank or a realm's record, and the form's names.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import { KC_ALIGNMENTS } from '../../src/content/kingdoms-call-data.ts';
import { THE_ALIGNMENT_ORDERS } from '../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import {
  aHeroMayGiveTheAlignmentOrderAsKingOrNot,
  aRealmOfThisCreedMayGiveTheAlignmentOrder,
  aKingsOrderOfThisKindWasGivenThisTurn,
  theAlignmentOrdersByTheNameTheFormWrites,
  theNameTheFormWritesOfTheAlignmentOrder,
  theNamesTheFormWritesOfTheKingsOrders,
} from '../../src/engine/rules-on-plain-values/the-alignment-orders-the-names-the-form-writes-and-who-may-give-each.ts';

const slugs = Object.keys(THE_ALIGNMENT_ORDERS) as (keyof typeof THE_ALIGNMENT_ORDERS)[];

test('a realm of the order’s creed alone may give it, and a realm of no known creed none', () => {
  const mayGive = Object.fromEntries(
    slugs.map((slug) => [
      slug,
      KC_ALIGNMENTS.filter((creed) => aRealmOfThisCreedMayGiveTheAlignmentOrder(THE_ALIGNMENT_ORDERS[slug], creed)),
    ]),
  );
  expect(mayGive).toEqual({
    consecrate: ['Divine'],
    broker: ['Neutral'],
    embargo: ['Neutral'],
    'trade-pact': ['Neutral'],
    'perform-rite': ['Pagan'],
    'swear-a-vow': ['Good'],
    'lend-the-kings-arm': ['Good'],
    'proclaim-crusade': ['Divine'],
    'end-crusade': ['Divine'],
    'spread-dread': ['Evil'],
    'night-attack': ['Evil'],
    'bind-the-bones': ['Undead'],
    'blight-the-land': ['Undead'],
    'hidden-paths': ['Druidic'],
    'grow-the-wild': ['Druidic'],
    'call-the-mist': ['Pagan'],
  });
  for (const slug of slugs)
    expect(aRealmOfThisCreedMayGiveTheAlignmentOrder(THE_ALIGNMENT_ORDERS[slug], undefined)).toBe(false);
});

test('the king alone gives the Broker, Embargo (B-09k), Lend the King’s Arm, Proclaim Crusade, End Crusade, Night Attack (B-09f), Bind the Bones (B-09g), Hidden Paths (B-09i) and Call the Mist (B-09j); any hero the other seven, Consecrate among them (B-09d), Spread Dread (B-09f), Blight the Land (B-09h), Grow the Wild (B-09i) and Trade Pact (B-09l)', () => {
  const whoMayGive = (isKing: boolean | null | undefined) =>
    slugs.filter((slug) => aHeroMayGiveTheAlignmentOrderAsKingOrNot(THE_ALIGNMENT_ORDERS[slug], isKing));
  expect(whoMayGive(true)).toEqual([
    'consecrate',
    'broker',
    'embargo',
    'trade-pact',
    'perform-rite',
    'swear-a-vow',
    'lend-the-kings-arm',
    'proclaim-crusade',
    'end-crusade',
    'spread-dread',
    'night-attack',
    'bind-the-bones',
    'blight-the-land',
    'hidden-paths',
    'grow-the-wild',
    'call-the-mist',
  ]);
  // a hero who isn't the king, and one the order form holds no rank for (a card with no hero, or none read)
  for (const isKing of [false, null, undefined])
    expect(whoMayGive(isKing)).toEqual([
      'consecrate',
      'trade-pact',
      'perform-rite',
      'swear-a-vow',
      'spread-dread',
      'blight-the-land',
      'grow-the-wild',
    ]);
});

test('the names the order form writes: each by its slug, and the orders by their names, in the rows’ order', () => {
  expect(slugs.map((slug) => theNameTheFormWritesOfTheAlignmentOrder(slug))).toEqual([
    'Consecrate',
    'Broker',
    'Embargo',
    'Trade Pact',
    'Perform Rite',
    'Swear a Vow',
    "Lend the King's Arm",
    'Proclaim Crusade',
    'End Crusade',
    'Spread Dread',
    'Night Attack',
    'Bind the Bones',
    'Blight the Land',
    'Hidden Paths',
    'Grow the Wild',
    'Call the Mist',
  ]);
  const byName = theAlignmentOrdersByTheNameTheFormWrites();
  expect(
    Object.entries(byName).map(([name, order]) => [
      name,
      order.key,
      order.alignment,
      order.howItIsUsed === "a king's order",
    ]),
  ).toEqual([
    ['Consecrate', 'consecrate', 'Divine', false],
    ['Broker', 'broker', 'Neutral', true],
    ['Embargo', 'embargo', 'Neutral', true],
    ['Trade Pact', 'trade_pact', 'Neutral', false],
    ['Perform Rite', 'rite', 'Pagan', false],
    ['Swear a Vow', 'swear_vow', 'Good', false],
    ["Lend the King's Arm", 'lend_arm', 'Good', true],
    ['Proclaim Crusade', 'proclaim_crusade', 'Divine', true],
    ['End Crusade', 'end_crusade', 'Divine', true],
    ['Spread Dread', 'spread_dread', 'Evil', false],
    ['Night Attack', 'night_attack', 'Evil', true],
    ['Bind the Bones', 'bind_bones', 'Undead', true],
    ['Blight the Land', 'blight_land', 'Undead', false],
    ['Hidden Paths', 'hidden_paths', 'Druidic', true],
    ['Grow the Wild', 'grow_wild', 'Druidic', false],
    ['Call the Mist', 'call_mist', 'Pagan', true],
  ]);
  // a new table each time: a caller that changes its own leaves the next one as the rows are
  delete byName['Broker'];
  expect(Object.keys(theAlignmentOrdersByTheNameTheFormWrites())).toContain('Broker');
});

test("each kind of king's order is given once a turn (R-256): one given this turn is refused, one given last turn or another kind is not, and a hero's order never", () => {
  const given = { broker: 7, lend_arm: 6, consecrate: 7 };
  const refusedOnTurn7 = slugs.filter((slug) =>
    aKingsOrderOfThisKindWasGivenThisTurn(THE_ALIGNMENT_ORDERS[slug], given, 7),
  );
  expect(refusedOnTurn7).toEqual(['broker']);
  // a realm that has given none yet
  expect(
    slugs.filter((slug) => aKingsOrderOfThisKindWasGivenThisTurn(THE_ALIGNMENT_ORDERS[slug], undefined, 7)),
  ).toEqual([]);
  // a hero's order, though its key were recorded, is never limited so
  expect(aKingsOrderOfThisKindWasGivenThisTurn(THE_ALIGNMENT_ORDERS['perform-rite'], { rite: 7 }, 7)).toBe(false);
});

test("the order form's once-a-turn list names the king's orders: Broker, Embargo, Lend the King's Arm, the crusade's two, Night Attack, Bind the Bones, Hidden Paths and Call the Mist", () => {
  expect(theNamesTheFormWritesOfTheKingsOrders()).toEqual([
    'Broker',
    'Embargo',
    "Lend the King's Arm",
    'Proclaim Crusade',
    'End Crusade',
    'Night Attack',
    'Bind the Bones',
    'Hidden Paths',
    'Call the Mist',
  ]);
});
