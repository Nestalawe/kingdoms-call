// The telemetry's record of a realm's orders (telOrdersFor, src/engine/turn/log-line-helpers.ts), which the turn's
// start writes for every realm (its `orders` rows): each living hero of the realm, by id, with his name, whether he is
// the king, and his five phases. A phase keeps its action in lower case (a blank or missing one as the default kind),
// and only the marks it holds: its target, its extra and its description cut to their lengths, the pinned mark (an
// order a player pinned to its phase) and the phase it is unified with. A hero of another realm, or a fallen one, is
// left out; the extras handed in are kept, but for an empty one.
//
// Level 1 (unit): a plain function on a staged state. No game reaches the pinned mark: no bot or scripted realm pins
// an order, and the tests of the turn's start stand this function in.
import '../lib/the-whole-engine.ts';
import { expect, test } from 'vitest';
import { telOrdersFor } from '../../src/engine/turn/log-line-helpers.ts';
import { THE_KIND_A_BLANK_OR_UNKNOWN_ORDER_READS_AS } from '../../src/content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';

const blank = { a: THE_KIND_A_BLANK_OR_UNKNOWN_ORDER_READS_AS };
const state = {
  characters: [
    { id: 1, name: 'Made-up Aldric', player: 0, alive: true, maxHp: 10, isKing: true },
    { id: 2, name: 'Made-up Brisa', player: 0, alive: true, maxHp: 10 },
    { id: 3, name: 'Made-up Cole', player: 1, alive: true, maxHp: 10 },
    { id: 4, name: 'Made-up Dunmore', player: 0, alive: false, maxHp: 10 },
  ],
  turnOrders: {
    1: [
      { action: 'Move', target: 'prov:12', _pinned: true },
      { action: 'Defend', extra: 'hold', desc: 'Hold the ford' },
      null,
      { action: '', _unifiedWith: 1 },
      { action: 'Recruit', target: '', extra: '' },
    ],
    3: [{ action: 'Rest', _pinned: true }],
  },
};

test("each living hero of the realm, his five phases, and each phase's marks: the pinned mark among them", () => {
  expect(telOrdersFor(state, 0, null)).toEqual({
    chars: {
      1: {
        name: 'Made-up Aldric',
        king: true,
        ph: [
          { a: 'move', t: 'prov:12', pinned: 1 },
          { a: 'defend', x: 'hold', d: 'Hold the ford' },
          blank,
          { ...blank, unified: 1 },
          { a: 'recruit' },
        ],
      },
      2: { name: 'Made-up Brisa', king: false, ph: [blank, blank, blank, blank, blank] },
    },
  });
});

test('the extras handed in are kept, but for an empty one', () => {
  expect(telOrdersFor(state, 1, { war: [2], none: [], nothing: {}, gone: null, peace: { 0: 1 } })).toEqual({
    chars: { 3: { name: 'Made-up Cole', king: false, ph: [{ a: 'rest', pinned: 1 }, blank, blank, blank, blank] } },
    war: [2],
    peace: { 0: 1 },
  });
});
